'use strict';

/** Authentication / authorization and view helpers. */

function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  req.session.returnTo = req.originalUrl;
  return res.redirect('/login');
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) return res.redirect('/login');
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('error', {
        title: 'Access denied',
        status: 403,
        message: 'You do not have permission to perform this action.',
        user: req.session.user
      });
    }
    return next();
  };
}

function flash(req, res, next) {
  req.flash = (type, message) => {
    req.session.flash = { type, message };
  };
  res.locals.flash = req.session.flash || null;
  if (req.session.flash) delete req.session.flash;
  next();
}

function viewLocals(req, res, next) {
  // Use cookie-based auth user if session is not available (Vercel serverless)
  const cookieUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : null;
  res.locals.user = cookieUser || (req.session ? req.session.user || null : null);
  res.locals.currentPath = req.path;
  res.locals.canDelete = typeof req.session !== 'undefined' && req.session && req.session.user && req.session.user.role === 'ADMIN';
  res.locals.formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  res.locals.formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };
  res.locals.formatBytes = (bytes) => {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  };
  res.locals.statusClass = (status) => {
    switch (status) {
      case 'ACTIVE': return 'badge badge-active';
      case 'PENDING': return 'badge badge-pending';
      case 'HEARING': return 'badge badge-hearing';
      case 'CLOSED': return 'badge badge-closed';
      case 'DISMISSED': return 'badge badge-dismissed';
      default: return 'badge';
    }
  };
  next();
}

module.exports = { requireAuth, requireRole, flash, viewLocals };
