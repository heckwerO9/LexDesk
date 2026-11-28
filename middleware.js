'use strict';

/** Authentication / authorization and view helpers. */

function requireAuth(req, res, next) {
  // If session user exists, they're authenticated
  if (req.session && req.session.user) return next();
  // If cookie-based user exists (Vercel serverless), they're authenticated
  if (req.cookies && req.cookies.lexdesk_auth) {
    // Cookie auth is handled by viewLocals setting res.locals.user
    // but we still need to redirect if no session and no valid cookie
    const cookieUser = req.cookies.lexdesk_auth;
    try {
      JSON.parse(cookieUser);
      // Valid cookie — user is authenticated client-side
      // but we still need to set up the session or redirect
      // For now, just continue (the page will use res.locals.user from viewLocals)
      return next();
    } catch (e) {
      // Invalid cookie
    }
  }
  // No session and no valid cookie — redirect to login
  req.session.returnTo = req.originalUrl;
  return res.redirect('/login');
}

function requireRole(...roles) {
  return (req, res, next) => {
    // Check session user first
    if (req.session && req.session.user) {
      if (!roles.includes(req.session.user.role)) {
        return res.status(403).render('error', {
          title: 'Access denied',
          status: 403,
          message: 'You do not have permission to perform this action.',
          user: req.session.user
        });
      }
      return next();
    }
    // Fall back to cookie-based auth user (from res.locals.user set by viewLocals)
    if (req.cookies && req.cookies.lexdesk_auth && res.locals.user) {
      if (!roles.includes(res.locals.user.role)) {
        return res.redirect('/login'); // or render access-denied page
      }
      return next();
    }
    // No session and no valid cookie-based auth — redirect to login
    return res.redirect('/login');
  };
}

function flash(req, res, next) {
  // Safely handle missing session (Vercel serverless)
  if (req.session) {
    req.flash = (type, message) => {
      req.session.flash = { type, message };
    };
    res.locals.flash = req.session.flash || null;
    if (req.session.flash) delete req.session.flash;
  } else {
    // No session — clear any existing locals flash and set null
    res.locals.flash = null;
  }
  next();
}

function viewLocals(req, res, next) {
  // Safely get user from cookie-based auth (Vercel serverless compatible)
  let cookieUser = null;
  if (req.cookies && req.cookies.lexdesk_auth) {
    try {
      cookieUser = JSON.parse(req.cookies.lexdesk_auth);
    } catch (e) {
      // Malformed cookie — ignore and fall through to null
      cookieUser = null;
    }
  }
  res.locals.user = cookieUser || (req.session ? req.session.user || null : null);
  res.locals.currentPath = req.path;
  // Only check session-based role if session actually exists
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
