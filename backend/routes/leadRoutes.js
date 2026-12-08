const express = require('express');
const router = express.Router();
const { getLeads, createLead, updateLead } = require('../controllers/leadController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { createRateLimiter } = require('../middleware/rateLimitMiddleware');

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;

const leadSubmitLimiter = createRateLimiter({
  windowMs,
  max: Number(process.env.LEAD_RATE_LIMIT_MAX) || 5,
  keyPrefix: 'leads-post',
  message: 'Too many consultation requests from this network. Please wait a few minutes or contact us via WhatsApp.'
});

const adminApiLimiter = createRateLimiter({
  windowMs,
  max: Number(process.env.ADMIN_RATE_LIMIT_MAX) || 120,
  keyPrefix: 'leads-admin',
  message: 'Too many administrative requests. Please slow down.'
});

router.route('/')
  .get(adminApiLimiter, protectAdmin, getLeads)
  .post(leadSubmitLimiter, createLead);

router.route('/:id')
  .patch(adminApiLimiter, protectAdmin, updateLead);

module.exports = router;
