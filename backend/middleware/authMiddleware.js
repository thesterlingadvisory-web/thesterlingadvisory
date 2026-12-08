const { createClient } = require('@supabase/supabase-js');

let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  try {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  } catch (err) {
    console.error('Supabase auth client init failed:', err.message);
  }
}

const ALLOWED_ADMIN_ROLES = new Set(['SUPER_ADMIN', 'ADMIN']);

function getAllowlistedAdminEmails() {
  return new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

exports.protectAdmin = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]?.trim();
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access denied: No authentication token provided.' });
  }

  if (!supabase) {
    return res.status(503).json({ success: false, error: 'Authentication service is not configured.' });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ success: false, error: 'Access denied: Invalid or expired session token.' });
    }

    // Verify explicit administrator authorization via profiles.role or ADMIN_EMAILS allowlist
    let isAuthorizedAdmin = false;
    let adminRole = null;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profileError && profile && ALLOWED_ADMIN_ROLES.has(profile.role)) {
      isAuthorizedAdmin = true;
      adminRole = profile.role;
    }

    if (!isAuthorizedAdmin) {
      const allowlist = getAllowlistedAdminEmails();
      if (user.email && allowlist.has(user.email.toLowerCase())) {
        isAuthorizedAdmin = true;
        adminRole = 'ADMIN';
      }
    }

    if (!isAuthorizedAdmin) {
      return res.status(403).json({ success: false, error: 'Forbidden: Administrator privileges required.' });
    }

    req.adminUser = { id: user.id, email: user.email, role: adminRole };
    return next();
  } catch (err) {
    console.warn('Supabase token check error:', err.message);
    return res.status(401).json({ success: false, error: 'Access denied: Token verification failed.' });
  }
};
