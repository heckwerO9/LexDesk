'use strict';

/** Authentication / authorization and view helpers. */

function parseAuthCookie(req) {
  if (!req || !req.cookies || !req.cookies.lexdesk_auth) return null;
  try {
    var parsed = JSON.parse(req.cookies.lexdesk_auth);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function sessionUser(req) {
  return req && req.session && req.session.user ? req.session.user : null;
}

function requireAuth(req, res, next) {
  if (sessionUser(req) || parseAuthCookie(req)) return next();
  return res.redirect('/login');
}

function requireRole() {
  var roles = Array.prototype.slice.call(arguments);
  return function (req, res, next) {
    var user = sessionUser(req) || res.locals.user || parseAuthCookie(req);
    if (!user) return res.redirect('/login');
    if (roles.length && roles.indexOf(user.role) === -1) {
      return res.status(403).render('error', {
        title: 'Access denied',
        status: 403,
        message: 'You do not have permission to perform this action.',
        user: user
      });
    }
    return next();
  };
}

function flash(req, res, next) {
  if (req.session) {
    req.flash = function (type, message) {
      req.session.flash = { type: type, message: message };
    };
    res.locals.flash = req.session.flash || null;
    if (req.session.flash) delete req.session.flash;
  } else {
    res.locals.flash = null;
  }
  next();
}

function viewLocals(req, res, next) {
  var cookieUser = null;
  if (req && req.cookies && req.cookies.lexdesk_auth) {
    cookieUser = parseAuthCookie(req);
    if (!cookieUser) res.clearCookie('lexdesk_auth', { path: '/' });
  }

  var user = cookieUser || sessionUser(req);
  res.locals.user = user || null;
  res.locals.currentPath = req ? req.path : '';
  res.locals.canDelete = !!(user && (user.role === 'ADMIN' || user.role === 'ADVOCATE'));

  res.locals.formatDate = function (value) {
    if (!value) return '—';
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  res.locals.formatDateTime = function (value) {
    if (!value) return '—';
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  res.locals.formatBytes = function (bytes) {
    var n = Number(bytes) || 0;
    if (n <= 0) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  };

  res.locals.statusClass = function (status) {
    var value = String(status || '').toUpperCase();
    var map = {
      ACTIVE: 'badge badge-active',
      PENDING: 'badge badge-pending',
      HEARING: 'badge badge-hearing',
      CLOSED: 'badge badge-closed',
      DISMISSED: 'badge badge-dismissed',
      'UNDER REVIEW': 'badge badge-review',
      UPCOMING: 'badge badge-hearing',
      COMPLETED: 'badge badge-closed'
    };
    return map[value] || 'badge';
  };

  next();
}

module.exports = { parseAuthCookie, requireAuth, requireRole, flash, viewLocals };
