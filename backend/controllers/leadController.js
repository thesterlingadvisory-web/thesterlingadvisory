const fs = require('fs');
const path = require('path');
const Joi = require('joi');
const { createClient } = require('@supabase/supabase-js');

const leadsFilePath = path.join(__dirname, '../data/leads.json');
const recentSubmissions = new Map();
const DUPLICATE_WINDOW_MS = 60 * 1000;
const ALLOWED_STATUSES = ['NEW', 'CONTACTED', 'IN_PROGRESS', 'CONVERTED', 'CLOSED'];

// Initialize Supabase if keys exist
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  try {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  } catch (err) {
    console.error('Supabase client init failed:', err.message);
  }
}

const createLeadSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.empty': 'Please enter your full name.',
    'string.min': 'Name must be at least 2 characters.'
  }),
  email: Joi.string().trim().email({ tlds: { allow: false } }).max(254).required().messages({
    'string.empty': 'Please enter your email address.',
    'string.email': 'Please enter a valid email address.'
  }),
  phone: Joi.string().trim().max(24).allow('', null).custom((value, helpers) => {
    if (!value) return value;
    const digits = value.replace(/\D/g, '');
    if (!/^\+?[0-9\s\-().]{7,24}$/.test(value) || digits.length < 7 || digits.length > 15) {
      return helpers.message('Please enter a valid phone or WhatsApp number (7 to 15 digits).');
    }
    return value;
  }),
  company_name: Joi.string().trim().max(150).allow('', null),
  business_type: Joi.string().trim().max(100).allow('', null),
  interested_in: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim().max(120)).max(10),
    Joi.string().trim().max(250)
  ).optional(),
  timeline: Joi.string().trim().max(100).allow('', null),
  message: Joi.string().trim().max(3000).allow('', null),
  requestId: Joi.string().trim().max(128).allow('', null)
});

const updateLeadSchema = Joi.object({
  status: Joi.string().valid(...ALLOWED_STATUSES).optional(),
  notes: Joi.string().trim().max(5000).allow('', null).optional()
}).min(1);

// Helper: read leads from file
function readLeadsFile() {
  try {
    if (!fs.existsSync(leadsFilePath)) {
      return [];
    }
    const data = fs.readFileSync(leadsFilePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading leads.json:', err.message);
    return [];
  }
}

// Helper: write leads to file
function writeLeadsFile(leads) {
  const dir = path.dirname(leadsFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(leadsFilePath, JSON.stringify(leads, null, 2), 'utf8');
}

function isDuplicateSubmission(email, message) {
  const now = Date.now();
  for (const [key, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp > DUPLICATE_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
  const dedupeKey = `${email.toLowerCase()}::${(message || '').slice(0, 200)}`;
  const lastSeen = recentSubmissions.get(dedupeKey);
  if (lastSeen && now - lastSeen < DUPLICATE_WINDOW_MS) {
    return true;
  }
  recentSubmissions.set(dedupeKey, now);
  return false;
}

// @desc    Get all leads (Supabase authoritative)
// @route   GET /api/leads
exports.getLeads = async (req, res) => {
  try {
    if (supabase) {
      const { data: dbLeads, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getLeads error:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to retrieve leads from database.' });
      }

      const normalized = (dbLeads || []).map((dl) => ({
        id: dl.id,
        name: dl.name,
        email: dl.email,
        phone: dl.phone,
        company_name: dl.company_name,
        business_type: dl.business_type || dl.interested_in?.split(' | ')[0] || 'General Inquiry',
        interested_in: Array.isArray(dl.interested_in)
          ? dl.interested_in
          : (dl.interested_in ? dl.interested_in.split(',').map(s => s.trim()).filter(Boolean) : ['General Consultation']),
        timeline: dl.timeline || 'Standard',
        message: dl.message,
        status: dl.status || 'NEW',
        created_at: dl.created_at,
        notes: dl.notes || ''
      }));

      return res.status(200).json({ success: true, count: normalized.length, data: normalized });
    }

    if (process.env.ALLOW_LOCAL_LEADS_FALLBACK === 'true') {
      const leads = readLeadsFile();
      leads.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return res.status(200).json({ success: true, count: leads.length, data: leads });
    }

    return res.status(503).json({ success: false, error: 'Lead database is not configured.' });
  } catch (error) {
    console.error('getLeads error:', error.message);
    return res.status(500).json({ success: false, error: 'Server Error while fetching leads' });
  }
};

// @desc    Create a new consultation lead (Supabase authoritative + idempotent retry)
// @route   POST /api/leads
exports.createLead = async (req, res) => {
  try {
    const { error: validationError, value } = createLeadSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true
    });

    if (validationError) {
      return res.status(400).json({ success: false, error: validationError.details[0].message });
    }

    const {
      name,
      email,
      phone,
      company_name,
      business_type = 'General Business',
      interested_in = [],
      timeline = 'Exploring',
      message = '',
      requestId
    } = value;

    const idempotencyKey = (req.headers['x-idempotency-key'] || requestId || '').toString().trim().slice(0, 128) || null;

    const normalizedInterests = Array.isArray(interested_in)
      ? interested_in.filter(Boolean)
      : (interested_in ? [interested_in] : []);

    const newLeadRecord = {
      name,
      email: email.toLowerCase(),
      phone: phone || 'Not Provided',
      company_name: company_name || 'Individual / Setup',
      business_type: business_type || 'General Business',
      interested_in: normalizedInterests.join(', '),
      timeline: timeline || 'Exploring',
      message: message || '',
      notes: '',
      request_id: idempotencyKey,
      status: 'NEW',
      created_at: new Date().toISOString()
    };

    if (supabase) {
      // Idempotent retry check: if same request_id already persisted, return existing ticket
      if (idempotencyKey) {
        const { data: existingLead, error: lookupError } = await supabase
          .from('leads')
          .select('id')
          .eq('request_id', idempotencyKey)
          .maybeSingle();

        if (!lookupError && existingLead) {
          return res.status(200).json({
            success: true,
            message: 'Consultation request already recorded.',
            ticketId: existingLead.id,
            idempotent: true
          });
        }
      }

      if (isDuplicateSubmission(email, message)) {
        return res.status(429).json({
          success: false,
          error: 'Your enquiry was just received. Please wait a moment before submitting again.'
        });
      }

      const { data: insertedLead, error: insertError } = await supabase
        .from('leads')
        .insert([newLeadRecord])
        .select('id')
        .single();

      if (insertError || !insertedLead) {
        console.error('Supabase lead insert failed:', insertError?.message || 'No row returned');
        return res.status(500).json({
          success: false,
          error: 'Unable to save your enquiry right now. Please retry or contact us via WhatsApp or email.'
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Consultation request booked successfully.',
        ticketId: insertedLead.id
      });
    }

    if (process.env.ALLOW_LOCAL_LEADS_FALLBACK === 'true') {
      const leads = readLeadsFile();
      if (idempotencyKey) {
        const existingLocal = leads.find((l) => l.request_id === idempotencyKey);
        if (existingLocal) {
          return res.status(200).json({
            success: true,
            message: 'Consultation request already recorded.',
            ticketId: existingLocal.id,
            idempotent: true
          });
        }
      }

      if (isDuplicateSubmission(email, message)) {
        return res.status(429).json({
          success: false,
          error: 'Your enquiry was just received. Please wait a moment before submitting again.'
        });
      }

      const ticketId = `ST-ADV-${Math.floor(1000 + Math.random() * 9000)}`;
      const localLead = {
        id: ticketId,
        ...newLeadRecord,
        interested_in: normalizedInterests
      };
      leads.unshift(localLead);
      writeLeadsFile(leads);

      return res.status(201).json({
        success: true,
        message: 'Consultation request booked successfully.',
        ticketId
      });
    }

    return res.status(503).json({
      success: false,
      error: 'Lead database is not configured. Please contact us via WhatsApp or email.'
    });
  } catch (error) {
    console.error('createLead error:', error.message);
    return res.status(500).json({ success: false, error: 'Server Error while submitting consultation' });
  }
};

// @desc    Update lead status & notes (Supabase authoritative)
// @route   PATCH /api/leads/:id
exports.updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { error: validationError, value } = updateLeadSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true
    });

    if (validationError) {
      return res.status(400).json({ success: false, error: validationError.details[0].message });
    }

    const { status, notes } = value;

    if (supabase) {
      const updates = {};
      if (status !== undefined) updates.status = status;
      if (notes !== undefined) updates.notes = notes;

      const { data: updatedRow, error: updateError } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (updateError) {
        console.error('Supabase lead update failed:', updateError.message);
        return res.status(500).json({ success: false, error: 'Failed to update lead in database.' });
      }
      if (!updatedRow) {
        return res.status(404).json({ success: false, error: `No lead found with id ${id}` });
      }

      return res.status(200).json({
        success: true,
        message: 'Lead updated successfully',
        data: updatedRow
      });
    }

    if (process.env.ALLOW_LOCAL_LEADS_FALLBACK === 'true') {
      const leads = readLeadsFile();
      const leadIndex = leads.findIndex(l => l.id === id);
      if (leadIndex === -1) {
        return res.status(404).json({ success: false, error: `No lead found with id ${id}` });
      }
      if (status !== undefined) leads[leadIndex].status = status;
      if (notes !== undefined) leads[leadIndex].notes = notes;
      writeLeadsFile(leads);
      return res.status(200).json({
        success: true,
        message: 'Lead updated successfully',
        data: leads[leadIndex]
      });
    }

    return res.status(503).json({ success: false, error: 'Lead database is not configured.' });
  } catch (error) {
    console.error('updateLead error:', error.message);
    return res.status(500).json({ success: false, error: 'Server Error while updating lead' });
  }
};
