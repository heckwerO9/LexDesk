(function () {
  'use strict';

  var Demo = (typeof window !== 'undefined' && window.LexDeskDemo)
    ? window.LexDeskDemo
    : (typeof require === 'function' ? require('./demo-data.js') : null);

  var LS_USERS = 'lexdesk_users';
  var LS_CLIENTS = 'lexdesk_clients';
  var LS_CASES = 'lexdesk_cases';
  var LS_HEARINGS = 'lexdesk_hearings';
  var LS_DOCUMENTS = 'lexdesk_documents';
  var LS_CURRENT_USER = 'lexdesk_currentUser';

  function safeParse(raw, fallback) {
    if (raw === null || raw === undefined || raw === '') return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function readArray(key) {
    var value = safeParse(localStorage.getItem(key), []);
    return Array.isArray(value) ? value : [];
  }

  function writeArray(key, rows) {
    localStorage.setItem(key, JSON.stringify(Array.isArray(rows) ? rows : []));
  }

  function seedIfEmpty(key, rows) {
    var existing = safeParse(localStorage.getItem(key), null);
    if (!Array.isArray(existing) || existing.length === 0) {
      writeArray(key, rows);
    }
  }

  function initStorage() {
    var demo = Demo && typeof Demo.buildDemoData === 'function'
      ? Demo.buildDemoData()
      : { users: [], clients: [], cases: [], hearings: [], documents: [] };

    seedIfEmpty(LS_USERS, demo.users);
    seedIfEmpty(LS_CLIENTS, demo.clients);
    seedIfEmpty(LS_CASES, demo.cases);
    seedIfEmpty(LS_HEARINGS, demo.hearings);
    seedIfEmpty(LS_DOCUMENTS, demo.documents);
    return demo;
  }

  function seedSampleData() {
    var demo = Demo && typeof Demo.buildDemoData === 'function'
      ? Demo.buildDemoData()
      : { users: [], clients: [], cases: [], hearings: [], documents: [] };

    writeArray(LS_USERS, demo.users);
    writeArray(LS_CLIENTS, demo.clients);
    writeArray(LS_CASES, demo.cases);
    writeArray(LS_HEARINGS, demo.hearings);
    writeArray(LS_DOCUMENTS, demo.documents);
    return demo;
  }

  function getUsers() { return readArray(LS_USERS); }
  function getClients() { return readArray(LS_CLIENTS); }
  function getCases() { return readArray(LS_CASES); }
  function getHearings() { return readArray(LS_HEARINGS); }
  function getDocuments() { return readArray(LS_DOCUMENTS); }
  function getCurrentUser() { return safeParse(localStorage.getItem(LS_CURRENT_USER), null); }
  function setCurrentUser(user) {
    if (user) localStorage.setItem(LS_CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(LS_CURRENT_USER);
  }
  function isLoggedIn() { return !!getCurrentUser(); }

  function login(username, password) {
    var user = getUsers().find(function (u) {
      return u.username === username && u.password === password;
    });
    if (user) {
      setCurrentUser(user);
      return { success: true, user: user, error: null };
    }
    return { success: false, user: null, error: 'Invalid username or password.' };
  }

  function logout() { setCurrentUser(null); }

  function nextId(rows) {
    if (!rows.length) return Date.now();
    var max = rows.reduce(function (acc, row) {
      var id = Number(row && row.id);
      return Number.isFinite(id) && id > acc ? id : acc;
    }, 0);
    return Math.max(max + 1, Date.now());
  }

  function addClient(formData) {
    var rows = getClients();
    var row = {
      id: nextId(rows),
      full_name: formData.full_name || '',
      email: formData.email || '',
      phone: formData.phone || '',
      address: formData.address || '',
      client_type: formData.client_type || 'Individual',
      notes: formData.notes || '',
      created_at: new Date().toISOString()
    };
    rows.push(row);
    writeArray(LS_CLIENTS, rows);
    return row;
  }

  function updateClient(id, formData) {
    var rows = getClients();
    var idx = rows.findIndex(function (row) { return Number(row.id) === Number(id); });
    if (idx === -1) return false;
    rows[idx] = Object.assign({}, rows[idx], formData, { id: Number(id) });
    writeArray(LS_CLIENTS, rows);
    return true;
  }

  function deleteClient(id) {
    var clientId = Number(id);
    writeArray(LS_CLIENTS, getClients().filter(function (row) { return Number(row.id) !== clientId; }));

    var removedCaseIds = getCases()
      .filter(function (row) { return Number(row.client_id) === clientId; })
      .map(function (row) { return Number(row.id); });

    writeArray(LS_CASES, getCases().filter(function (row) {
      return Number(row.client_id) !== clientId;
    }));
    writeArray(LS_HEARINGS, getHearings().filter(function (row) {
      return removedCaseIds.indexOf(Number(row.case_id)) === -1 && Number(row.client_id) !== clientId;
    }));
    writeArray(LS_DOCUMENTS, getDocuments().filter(function (row) {
      return removedCaseIds.indexOf(Number(row.case_id)) === -1 && Number(row.client_id) !== clientId;
    }));
    return true;
  }

  function generateCaseNumber() {
    var year = new Date().getFullYear();
    var prefix = 'CASE-' + year + '-';
    var max = getCases().reduce(function (acc, row) {
      var match = String(row.case_number || '').match(/^CASE-\d{4}-(\d{4})$/);
      if (!match) return acc;
      return Math.max(acc, Number(match[1]));
    }, 0);
    return prefix + String(max + 1).padStart(4, '0');
  }

  function addCase(formData) {
    var rows = getCases();
    var row = {
      id: nextId(rows),
      case_number: formData.case_number || generateCaseNumber(),
      case_title: formData.case_title || '',
      case_type: formData.case_type || 'Civil',
      client_id: Number(formData.client_id),
      opponent_name: formData.opponent_name || '',
      court_name: formData.court_name || '',
      judge_name: formData.judge_name || '',
      assigned_advocate: formData.assigned_advocate || '',
      filing_date: formData.filing_date || new Date().toISOString().slice(0, 10),
      next_hearing_date: formData.next_hearing_date || '',
      case_status: formData.case_status || 'PENDING',
      description: formData.description || '',
      created_at: new Date().toISOString()
    };
    rows.push(row);
    writeArray(LS_CASES, rows);
    return row;
  }

  function updateCase(id, formData) {
    var rows = getCases();
    var idx = rows.findIndex(function (row) { return Number(row.id) === Number(id); });
    if (idx === -1) return false;
    rows[idx] = Object.assign({}, rows[idx], formData, {
      id: Number(id),
      client_id: Number(formData.client_id === undefined ? rows[idx].client_id : formData.client_id)
    });
    writeArray(LS_CASES, rows);
    return true;
  }

  function deleteCase(id) {
    var caseId = Number(id);
    writeArray(LS_CASES, getCases().filter(function (row) { return Number(row.id) !== caseId; }));
    writeArray(LS_HEARINGS, getHearings().filter(function (row) { return Number(row.case_id) !== caseId; }));
    writeArray(LS_DOCUMENTS, getDocuments().filter(function (row) { return Number(row.case_id) !== caseId; }));
    return true;
  }

  function updateCaseNextHearing(caseId, hearingDate) {
    if (!caseId || !hearingDate) return;
    var rows = getCases();
    var idx = rows.findIndex(function (row) { return Number(row.id) === Number(caseId); });
    if (idx === -1) return;
    var current = rows[idx].next_hearing_date || '';
    if (!current || String(hearingDate) >= String(current)) {
      rows[idx].next_hearing_date = hearingDate;
      writeArray(LS_CASES, rows);
    }
  }

  function addHearing(formData) {
    var rows = getHearings();
    var relatedCase = getCases().find(function (row) { return Number(row.id) === Number(formData.case_id); });
    var relatedClient = relatedCase
      ? getClients().find(function (row) { return Number(row.id) === Number(relatedCase.client_id); })
      : null;
    var row = {
      id: nextId(rows),
      case_id: Number(formData.case_id),
      case_number: relatedCase ? relatedCase.case_number : '',
      client_name: relatedClient ? relatedClient.full_name : '',
      hearing_date: formData.hearing_date || '',
      hearing_time: formData.hearing_time || '10:00',
      court_room: formData.court_room || '',
      judge: formData.judge || (relatedCase ? relatedCase.judge_name : ''),
      purpose: formData.purpose || '',
      status: formData.status || (isFutureDate(formData.hearing_date) ? 'Upcoming' : 'Completed'),
      notes: formData.notes || '',
      outcome: formData.outcome || '',
      created_at: new Date().toISOString()
    };
    rows.push(row);
    writeArray(LS_HEARINGS, rows);
    updateCaseNextHearing(row.case_id, row.hearing_date);
    return row;
  }

  function updateHearing(id, formData) {
    var rows = getHearings();
    var idx = rows.findIndex(function (row) { return Number(row.id) === Number(id); });
    if (idx === -1) return false;
    var merged = Object.assign({}, rows[idx], formData, {
      id: Number(id),
      case_id: Number(formData.case_id === undefined ? rows[idx].case_id : formData.case_id)
    });
    var relatedCase = getCases().find(function (row) { return Number(row.id) === merged.case_id; });
    var relatedClient = relatedCase
      ? getClients().find(function (row) { return Number(row.id) === Number(relatedCase.client_id); })
      : null;
    merged.case_number = relatedCase ? relatedCase.case_number : '';
    merged.client_name = relatedClient ? relatedClient.full_name : '';
    rows[idx] = merged;
    writeArray(LS_HEARINGS, rows);
    updateCaseNextHearing(merged.case_id, merged.hearing_date);
    return true;
  }

  function deleteHearing(id) {
    writeArray(LS_HEARINGS, getHearings().filter(function (row) { return Number(row.id) !== Number(id); }));
    return true;
  }

  function addDocument(formData) {
    var rows = getDocuments();
    var row = {
      id: nextId(rows),
      case_id: Number(formData.case_id),
      client_id: formData.client_id ? Number(formData.client_id) : null,
      original_name: formData.original_name || 'document',
      mime_type: formData.mime_type || 'application/octet-stream',
      file_size: Number(formData.file_size) || 0,
      uploaded_by: formData.uploaded_by || 'Admin User',
      uploaded_at: new Date().toISOString(),
      sample_file: formData.sample_file || '',
      data_url: formData.data_url || '',
      description: formData.description || ''
    };
    rows.push(row);
    writeArray(LS_DOCUMENTS, rows);
    return row;
  }

  function addDocumentFromFile(caseId, file, uploadedBy) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('Choose a file first.'));
      if (file.size > 1024 * 1024) {
        return reject(new Error('Demo uploads are limited to 1 MB so localStorage is not exceeded.'));
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read the selected file.')); };
      reader.onload = function () {
        var relatedCase = getCases().find(function (row) { return Number(row.id) === Number(caseId); });
        resolve(addDocument({
          case_id: caseId,
          client_id: relatedCase ? relatedCase.client_id : null,
          original_name: file.name,
          mime_type: file.type || 'application/octet-stream',
          file_size: file.size,
          uploaded_by: uploadedBy || 'Admin User',
          data_url: String(reader.result)
        }));
      };
      reader.readAsDataURL(file);
    });
  }

  function updateDocument(id, formData) {
    var rows = getDocuments();
    var idx = rows.findIndex(function (row) { return Number(row.id) === Number(id); });
    if (idx === -1) return false;
    rows[idx] = Object.assign({}, rows[idx], formData, { id: Number(id) });
    writeArray(LS_DOCUMENTS, rows);
    return true;
  }

  function deleteDocument(id) {
    writeArray(LS_DOCUMENTS, getDocuments().filter(function (row) { return Number(row.id) !== Number(id); }));
    return true;
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function formatDate(value) {
    if (!value || value === 'PENDING') return '—';
    var date = new Date(String(value).length === 10 ? value + 'T00:00:00' : value);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return date.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n <= 0) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function statusClass(status) {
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
  }

  function badge(status) {
    return '<span class="' + statusClass(status) + '">' + escapeHtml(status || '—') + '</span>';
  }

  function isFutureDate(value) {
    if (!value) return false;
    var date = new Date(String(value).length === 10 ? value + 'T23:59:59' : value);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return !Number.isNaN(date.getTime()) && date >= today;
  }

  function isUpcoming(hearing) {
    var status = String(hearing.status || '').toLowerCase();
    if (status === 'completed' || status === 'cancelled') return false;
    return isFutureDate(hearing.hearing_date);
  }

  function enrichCase(row) {
    var client = getClients().find(function (item) { return Number(item.id) === Number(row.client_id); });
    return Object.assign({}, row, {
      client_name: client ? client.full_name : 'Unknown client',
      client_email: client ? client.email : '',
      client_phone: client ? client.phone : '',
      client_address: client ? client.address : ''
    });
  }

  function enrichHearing(row) {
    var relatedCase = getCases().find(function (item) { return Number(item.id) === Number(row.case_id); });
    var client = relatedCase
      ? getClients().find(function (item) { return Number(item.id) === Number(relatedCase.client_id); })
      : null;
    return Object.assign({}, row, {
      case_number: row.case_number || (relatedCase ? relatedCase.case_number : ''),
      case_title: row.case_title || (relatedCase ? relatedCase.case_title : 'Unknown case'),
      client_name: row.client_name || (client ? client.full_name : 'Unknown client')
    });
  }

  function enrichDocument(row) {
    var relatedCase = getCases().find(function (item) { return Number(item.id) === Number(row.case_id); });
    var client = relatedCase
      ? getClients().find(function (item) { return Number(item.id) === Number(relatedCase.client_id); })
      : null;
    return Object.assign({}, row, {
      case_number: relatedCase ? relatedCase.case_number : '',
      case_title: relatedCase ? relatedCase.case_title : '',
      client_name: client ? client.full_name : '',
      download_url: row.data_url || row.sample_file || ''
    });
  }

  function getCaseById(id) {
    var row = getCases().find(function (item) { return Number(item.id) === Number(id); });
    return row ? enrichCase(row) : null;
  }

  function getClientById(id) {
    return getClients().find(function (item) { return Number(item.id) === Number(id); }) || null;
  }

  function getHearingById(id) {
    var row = getHearings().find(function (item) { return Number(item.id) === Number(id); });
    return row ? enrichHearing(row) : null;
  }

  function getDocumentById(id) {
    var row = getDocuments().find(function (item) { return Number(item.id) === Number(id); });
    return row ? enrichDocument(row) : null;
  }

  function canDelete() {
    return document.body && document.body.dataset.canDelete === 'true';
  }

  function pageName() {
    return document.body && document.body.dataset.page ? document.body.dataset.page : '';
  }

  function param(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }

  function byId(id) { return document.getElementById(id); }
  function setText(selector, value) {
    var element = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (element) element.textContent = String(value);
  }
  function setHtml(selector, value) {
    var element = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (element) element.innerHTML = value;
  }
  function showMessage(message, isError) {
    var box = byId('lexdeskMessage');
    if (!box) {
      box = document.createElement('div');
      box.id = 'lexdeskMessage';
      box.className = 'flash';
      var content = document.querySelector('.content');
      if (content) content.prepend(box);
    }
    box.className = 'flash ' + (isError ? 'flash-error' : 'flash-success');
    box.textContent = message;
    box.style.display = 'block';
  }
  function emptyRow(message, colspan) {
    return '<tr><td colspan="' + colspan + '"><div class="empty-state">' + escapeHtml(message) + '</div></td></tr>';
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('') || '?';
  }

  function caseActions(row) {
    return '<div class="actions" style="justify-content:flex-end;">' +
      '<a class="btn btn-secondary btn-sm" href="/cases/' + row.id + '">View</a>' +
      '<a class="btn btn-secondary btn-sm" href="/cases/' + row.id + '/edit">Edit</a>' +
      (canDelete() ? '<button type="button" class="btn btn-danger btn-sm" data-action="delete-case" data-id="' + row.id + '">Delete</button>' : '') +
      '</div>';
  }

  function clientActions(row) {
    return '<div class="actions" style="justify-content:flex-end;">' +
      '<a class="btn btn-secondary btn-sm" href="/clients/' + row.id + '">View</a>' +
      '<a class="btn btn-secondary btn-sm" href="/clients/' + row.id + '/edit">Edit</a>' +
      (canDelete() ? '<button type="button" class="btn btn-danger btn-sm" data-action="delete-client" data-id="' + row.id + '">Delete</button>' : '') +
      '</div>';
  }

  function hearingActions(row) {
    return '<div class="actions" style="justify-content:flex-end;">' +
      '<a class="btn btn-secondary btn-sm" href="/hearings/' + row.id + '/edit">Edit</a>' +
      (canDelete() ? '<button type="button" class="btn btn-danger btn-sm" data-action="delete-hearing" data-id="' + row.id + '">Delete</button>' : '') +
      '</div>';
  }

  function documentActions(row) {
    var url = row.download_url;
    var links = url
      ? '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(url) + '" target="_blank" rel="noopener">Preview</a>' +
        '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(url) + '" download="' + escapeHtml(row.original_name) + '">Download</a>'
      : '';
    return '<div class="actions" style="justify-content:flex-end;">' +
      '<a class="btn btn-secondary btn-sm" href="/documents/' + row.id + '">Details</a>' + links +
      (canDelete() ? '<button type="button" class="btn btn-danger btn-sm" data-action="delete-document" data-id="' + row.id + '">Delete</button>' : '') +
      '</div>';
  }

  function computeStats() {
    var clients = getClients();
    var cases = getCases();
    var hearings = getHearings();
    var statusCounts = {};
    ['ACTIVE', 'PENDING', 'HEARING', 'CLOSED', 'UNDER REVIEW', 'DISMISSED'].forEach(function (status) {
      statusCounts[status] = cases.filter(function (row) {
        return String(row.case_status || '').toUpperCase() === status;
      }).length;
    });

    var monthlyMap = {};
    cases.forEach(function (row) {
      if (!row.filing_date) return;
      var d = new Date(String(row.filing_date).length === 10 ? row.filing_date + 'T00:00:00' : row.filing_date);
      if (Number.isNaN(d.getTime())) return;
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      monthlyMap[key] = (monthlyMap[key] || 0) + 1;
    });
    var monthly = Object.keys(monthlyMap).sort().slice(-6).map(function (key) {
      return { ym: key, count: monthlyMap[key] };
    });

    var activities = [];
    cases.forEach(function (row) {
      activities.push({ date: row.created_at || row.filing_date, label: 'Case filed', detail: row.case_number + ' - ' + row.case_title, href: '/cases/' + row.id });
    });
    hearings.forEach(function (row) {
      activities.push({ date: row.created_at || row.hearing_date, label: 'Hearing recorded', detail: (row.case_number || '') + ' - ' + (row.purpose || 'Court hearing'), href: '/hearings' });
    });
    getDocuments().forEach(function (row) {
      activities.push({ date: row.uploaded_at, label: 'Document added', detail: row.original_name, href: '/documents/' + row.id });
    });
    activities.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });

    return {
      clients: clients.length,
      cases: cases.length,
      active: statusCounts.ACTIVE,
      pending: statusCounts.PENDING,
      closed: statusCounts.CLOSED,
      documents: getDocuments().length,
      upcomingHearings: hearings.filter(isUpcoming).length,
      statusCounts: statusCounts,
      monthly: monthly,
      recentCases: cases.slice().sort(function (a, b) {
        return String(b.filing_date || '').localeCompare(String(a.filing_date || ''));
      }).slice(0, 5).map(enrichCase),
      upcoming: hearings.filter(isUpcoming).sort(function (a, b) {
        return String(a.hearing_date || '').localeCompare(String(b.hearing_date || ''));
      }).slice(0, 5).map(enrichHearing),
      activities: activities.slice(0, 6)
    };
  }

  function renderDashboard() {
    var stats = computeStats();
    setText('[data-stat="totalCases"]', stats.cases);
    setText('[data-stat="activeCases"]', stats.active);
    setText('[data-stat="pendingCases"]', stats.pending);
    setText('[data-stat="closedCases"]', stats.closed);
    setText('[data-stat="totalClients"]', stats.clients);
    setText('[data-stat="upcomingHearings"]', stats.upcomingHearings);
    setText('[data-stat="totalDocuments"]', stats.documents);
    setText('[data-stat="myCases"]', stats.cases);

    var statusHtml = Object.keys(stats.statusCounts).map(function (status) {
      var count = stats.statusCounts[status];
      var pct = stats.cases ? Math.round((count / stats.cases) * 100) : 0;
      return '<div class="chart-row"><div class="chart-label">' + escapeHtml(status) + '</div>' +
        '<div class="chart-track"><div class="chart-fill" style="width:' + Math.max(pct, 2) + '%"></div></div>' +
        '<div class="chart-count">' + count + '</div></div>';
    }).join('');
    setHtml('#statusChart', statusHtml);

    var recentHtml = stats.recentCases.length
      ? stats.recentCases.map(function (row) {
          return '<tr><td><div class="cell-main"><a href="/cases/' + row.id + '">' + escapeHtml(row.case_title) + '</a></div>' +
            '<div class="cell-sub mono">' + escapeHtml(row.case_number) + '</div></td>' +
            '<td>' + escapeHtml(row.client_name) + '</td><td>' + badge(row.case_status) + '</td>' +
            '<td class="cell-nowrap">' + escapeHtml(formatDate(row.filing_date)) + '</td>' +
            '<td class="text-right"><a class="btn btn-secondary btn-sm" href="/cases/' + row.id + '">Open</a></td></tr>';
        }).join('')
      : emptyRow('No cases yet. <a href="/cases/new">Create the first case</a>.', 5);
    // The empty-state helper escapes HTML, so replace the escaped link with a real link.
    if (!stats.recentCases.length) {
      recentHtml = '<tr><td colspan="5"><div class="empty-state">No cases yet. <a href="/cases/new">Create the first case</a>.</div></td></tr>';
    }
    setHtml('#recentCasesBody', recentHtml);

    var upcomingHtml = stats.upcoming.length
      ? stats.upcoming.map(function (row) {
          var d = new Date(String(row.hearing_date) + 'T00:00:00');
          return '<div class="hearing-item"><div class="hearing-date"><div class="d">' +
            String(d.getDate()).padStart(2, '0') + '</div><div class="m">' +
            d.toLocaleDateString('en-GB', { month: 'short' }) + '</div></div>' +
            '<div class="hearing-info"><div class="hearing-title">' + escapeHtml(row.case_title) + '</div>' +
            '<div class="hearing-meta mono">' + escapeHtml(row.case_number) + ' · ' + escapeHtml(row.client_name) + ' · ' + escapeHtml(row.hearing_time) + '</div></div></div>';
        }).join('')
      : '<div class="empty-state">No upcoming hearings scheduled.</div>';
    setHtml('#upcomingHearings', upcomingHtml);

    var monthHtml = stats.monthly.length
      ? '<div class="chart-columns">' + stats.monthly.map(function (row) {
          var d = new Date(row.ym + '-01T00:00:00');
          var pct = stats.cases ? Math.round((row.count / stats.cases) * 100) : 0;
          return '<div class="chart-col"><div class="chart-col-value">' + row.count + '</div>' +
            '<div class="chart-col-bar" style="height:' + Math.max(pct, 6) + '%"></div>' +
            '<div class="chart-col-label">' + d.toLocaleDateString('en-GB', { month: 'short' }) + '</div></div>';
        }).join('') + '</div>'
      : '<div class="empty-state">No filing data available.</div>';
    setHtml('#filingsChart', monthHtml);

    var activityHtml = stats.activities.length
      ? stats.activities.map(function (row) {
          return '<li><span class="activity-dot"></span><div><div class="activity-title">' + escapeHtml(row.label) +
            ': <a href="' + escapeHtml(row.href) + '">' + escapeHtml(row.detail) + '</a></div>' +
            '<div class="activity-time">' + escapeHtml(formatDateTime(row.date)) + '</div></div></li>';
        }).join('')
      : '<li><div class="empty-state">No recent activity.</div></li>';
    setHtml('#recentActivity', activityHtml);
  }

  function renderClients() {
    var term = param('search').toLowerCase();
    if (byId('search')) byId('search').value = param('search');
    var clients = getClients().filter(function (row) {
      return !term || [row.full_name, row.email, row.phone, row.client_type, row.address]
        .some(function (value) { return String(value || '').toLowerCase().includes(term); });
    });
    setText('[data-count="clients"]', clients.length + (clients.length === 1 ? ' client shown' : ' clients shown'));
    var cases = getCases();
    var html = clients.length ? clients.map(function (row) {
      var caseCount = cases.filter(function (item) { return Number(item.client_id) === Number(row.id); }).length;
      return '<tr><td><div class="cell-main"><a href="/clients/' + row.id + '">' + escapeHtml(row.full_name) + '</a></div>' +
        '<div class="cell-sub">' + escapeHtml(row.address || 'No address on file') + '</div></td>' +
        '<td><div>' + escapeHtml(row.email || '—') + '</div><div class="cell-sub">' + escapeHtml(row.phone || '—') + '</div></td>' +
        '<td>' + escapeHtml(row.client_type || '—') + '</td><td><span class="badge badge-role">' + caseCount + '</span></td>' +
        '<td class="text-right">' + clientActions(row) + '</td></tr>';
    }).join('') : emptyRow('No clients found. <a href="/clients/new">Add a client</a>.', 5);
    if (!clients.length) {
      html = '<tr><td colspan="5"><div class="empty-state">No clients found. <a href="/clients/new">Add a client</a>.</div></td></tr>';
    }
    setHtml('#clientsBody', html);
  }

  function renderCases() {
    var term = param('search').toLowerCase();
    var status = param('status');
    var category = param('category');
    var cases = getCases().map(enrichCase).filter(function (row) {
      var matchesTerm = !term || [row.case_number, row.case_title, row.client_name, row.court_name, row.assigned_advocate]
        .some(function (value) { return String(value || '').toLowerCase().includes(term); });
      var matchesStatus = !status || String(row.case_status || '').toUpperCase() === status.toUpperCase();
      var matchesCategory = !category || row.case_type === category;
      return matchesTerm && matchesStatus && matchesCategory;
    });
    setText('[data-count="cases"]', cases.length + (cases.length === 1 ? ' case on record' : ' cases on record'));
    if (byId('filterStatus')) byId('filterStatus').value = status;
    if (byId('filterCategory')) byId('filterCategory').value = category;

    var html = cases.length ? cases.map(function (row) {
      return '<tr><td><div class="cell-main"><a href="/cases/' + row.id + '">' + escapeHtml(row.case_title) + '</a></div>' +
        '<div class="cell-sub mono">' + escapeHtml(row.case_number) + '</div></td>' +
        '<td>' + escapeHtml(row.client_name) + '</td><td>' + escapeHtml(row.case_type || '—') + '</td>' +
        '<td>' + escapeHtml(row.court_name || '—') + '</td><td>' + escapeHtml(row.assigned_advocate || '—') + '</td>' +
        '<td class="cell-nowrap">' + escapeHtml(formatDate(row.filing_date)) + '</td><td>' + badge(row.case_status) + '</td>' +
        '<td class="text-right">' + caseActions(row) + '</td></tr>';
    }).join('') : '<tr><td colspan="8"><div class="empty-state">No cases match your filters. <a href="/cases">Clear filters</a> or <a href="/cases/new">create a new case</a>.</div></td></tr>';
    setHtml('#casesBody', html);
  }

  function renderHearings() {
    var scope = document.body.dataset.scope || param('scope') || 'upcoming';
    var hearings = getHearings().map(enrichHearing).filter(function (row) {
      if (scope === 'upcoming') return isUpcoming(row);
      if (scope === 'completed') return String(row.status || '').toLowerCase() === 'completed';
      return true;
    }).sort(function (a, b) {
      return String(a.hearing_date || '').localeCompare(String(b.hearing_date || ''));
    });
    var label = scope === 'upcoming' ? ' upcoming' : scope === 'completed' ? ' completed' : '';
    setText('[data-count="hearings"]', hearings.length + (hearings.length === 1 ? ' hearing' : ' hearings') + label);

    var html = hearings.length ? hearings.map(function (row) {
      return '<tr><td class="cell-nowrap">' + escapeHtml(formatDate(row.hearing_date)) + '</td>' +
        '<td class="cell-nowrap">' + escapeHtml(row.hearing_time || '—') + '</td>' +
        '<td><div class="cell-main"><a href="/cases/' + row.case_id + '">' + escapeHtml(row.case_title) + '</a></div>' +
        '<div class="cell-sub mono">' + escapeHtml(row.case_number) + ' · ' + escapeHtml(row.client_name) + '</div></td>' +
        '<td><div>' + escapeHtml(row.court_room || '—') + '</div><div class="cell-sub">' + escapeHtml(row.judge || '—') + '</div></td>' +
        '<td>' + escapeHtml(row.purpose || '—') + '</td><td>' + badge(row.status) + '</td>' +
        '<td class="text-right">' + hearingActions(row) + '</td></tr>';
    }).join('') : '<tr><td colspan="7"><div class="empty-state">No hearings found. <a href="/hearings/new">Schedule one</a>.</div></td></tr>';
    setHtml('#hearingsBody', html);

    ['all', 'upcoming', 'completed'].forEach(function (value) {
      var link = byId('scope-' + value);
      if (link) link.classList.toggle('active', value === scope);
    });
  }

  function fillCaseSelect(select, selectedId, includeBlank) {
    if (!select) return;
    var cases = getCases();
    select.innerHTML = (includeBlank ? '<option value="">All cases</option>' : '<option value="">Select a case…</option>') +
      cases.map(function (row) {
        var selected = Number(selectedId) === Number(row.id) ? ' selected' : '';
        return '<option value="' + row.id + '"' + selected + '>' + escapeHtml(row.case_number) + ' — ' + escapeHtml(row.case_title) + '</option>';
      }).join('');
  }

  function renderDocuments() {
    var term = param('search').toLowerCase();
    var caseId = param('case_id');
    var documents = getDocuments().map(enrichDocument).filter(function (row) {
      var matchesTerm = !term || [row.original_name, row.case_number, row.case_title, row.client_name, row.uploaded_by]
        .some(function (value) { return String(value || '').toLowerCase().includes(term); });
      var matchesCase = !caseId || Number(row.case_id) === Number(caseId);
      return matchesTerm && matchesCase;
    });
    setText('[data-count="documents"]', documents.length + (documents.length === 1 ? ' document' : ' documents'));
    fillCaseSelect(byId('uploadCase'), param('case_id') || (getCases()[0] || {}).id, false);
    fillCaseSelect(byId('caseFilter'), caseId, true);
    if (byId('documentSearch')) byId('documentSearch').value = param('search');

    var html = documents.length ? documents.map(function (row) {
      return '<tr><td><div class="cell-main">' + escapeHtml(row.original_name) + '</div>' +
        '<div class="cell-sub">' + escapeHtml(row.mime_type || 'unknown type') + '</div></td>' +
        '<td><a href="/cases/' + row.case_id + '">' + escapeHtml(row.case_number || '—') + '</a>' +
        '<div class="cell-sub">' + escapeHtml(row.case_title || 'Unlinked') + '</div>' +
        '<div class="cell-sub">' + escapeHtml(row.client_name || '') + '</div></td>' +
        '<td class="cell-nowrap">' + escapeHtml(formatBytes(row.file_size)) + '</td>' +
        '<td>' + escapeHtml(row.uploaded_by || '—') + '</td>' +
        '<td class="cell-nowrap">' + escapeHtml(formatDateTime(row.uploaded_at)) + '</td>' +
        '<td class="text-right">' + documentActions(row) + '</td></tr>';
    }).join('') : '<tr><td colspan="6"><div class="empty-state">No documents found. Add one with the form above.</div></td></tr>';
    setHtml('#documentsBody', html);
  }

  function renderSearch() {
    var q = param('q').trim();
    if (byId('q')) byId('q').value = q;
    var lower = q.toLowerCase();
    var cases = [];
    var clients = [];
    if (q) {
      cases = getCases().map(enrichCase).filter(function (row) {
        return [row.case_number, row.case_title, row.client_name, row.client_email, row.client_phone]
          .some(function (value) { return String(value || '').toLowerCase().includes(lower); });
      });
      clients = getClients().filter(function (row) {
        return [row.full_name, row.email, row.phone, row.client_type]
          .some(function (value) { return String(value || '').toLowerCase().includes(lower); });
      });
    }
    setText('[data-stat="totalResults"]', cases.length + clients.length);
    setHtml('#searchSummary', q
      ? (cases.length + clients.length) + ' result' + ((cases.length + clients.length) === 1 ? '' : 's') + ' for "' + q + '"'
      : 'Search across case numbers, titles, client names, emails and phone numbers');

    var caseHtml = !q
      ? '<tr><td colspan="4"><div class="empty-state">Enter a search term above to find cases and clients.</div></td></tr>'
      : cases.length ? cases.map(function (row) {
          return '<tr><td><div class="cell-main"><a href="/cases/' + row.id + '">' + escapeHtml(row.case_title) + '</a></div>' +
            '<div class="cell-sub mono">' + escapeHtml(row.case_number) + '</div></td>' +
            '<td>' + escapeHtml(row.client_name) + '</td><td>' + badge(row.case_status) + '</td>' +
            '<td class="text-right"><a class="btn btn-secondary btn-sm" href="/cases/' + row.id + '">Open</a></td></tr>';
        }).join('')
      : '<tr><td colspan="4"><div class="empty-state">No matching cases.</div></td></tr>';
    setHtml('#searchCasesBody', caseHtml);
    setText('[data-count="searchCases"]', cases.length + (cases.length === 1 ? ' matching case' : ' matching cases'));

    var clientHtml = !q
      ? '<tr><td colspan="5"><div class="empty-state">Enter a search term above.</div></td></tr>'
      : clients.length ? clients.map(function (row) {
          var caseCount = getCases().filter(function (item) { return Number(item.client_id) === Number(row.id); }).length;
          return '<tr><td><div class="cell-main"><a href="/clients/' + row.id + '">' + escapeHtml(row.full_name) + '</a></div>' +
            '<div class="cell-sub">' + escapeHtml(row.client_type || '') + '</div></td>' +
            '<td>' + escapeHtml(row.email || '—') + '</td><td>' + escapeHtml(row.phone || '—') + '</td>' +
            '<td><span class="badge badge-role">' + caseCount + '</span></td>' +
            '<td class="text-right"><a class="btn btn-secondary btn-sm" href="/clients/' + row.id + '">Open</a></td></tr>';
        }).join('')
      : '<tr><td colspan="5"><div class="empty-state">No matching clients.</div></td></tr>';
    setHtml('#searchClientsBody', clientHtml);
    setText('[data-count="searchClients"]', clients.length + (clients.length === 1 ? ' matching client' : ' matching clients'));
  }

  function fillFormFields(prefix, row) {
    if (!row) return;
    Object.keys(row).forEach(function (key) {
      var field = byId(prefix + '-' + key);
      if (field && row[key] !== null && row[key] !== undefined) field.value = row[key];
    });
  }

  function renderClientForm() {
    var mode = document.body.dataset.mode || 'create';
    var id = document.body.dataset.id;
    var row = mode === 'edit' && id ? getClientById(id) : null;
    if (mode === 'edit' && !row) {
      showMessage('Client not found in browser storage.', true);
      return;
    }
    fillFormFields('client', row || {});
    var form = byId('clientForm');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = {
          full_name: byId('client-full_name').value.trim(),
          email: byId('client-email').value.trim(),
          phone: byId('client-phone').value.trim(),
          address: byId('client-address').value.trim(),
          client_type: byId('client-client_type').value,
          notes: byId('client-notes').value.trim()
        };
        if (!data.full_name) return showMessage('Full name is required.', true);
        var saved = row ? (updateClient(row.id, data), row) : addClient(data);
        window.location.href = '/clients/' + saved.id;
      });
    }
    if (row) {
      var cases = getCases().filter(function (item) { return Number(item.client_id) === Number(row.id); });
      var html = cases.length ? cases.map(function (item) {
        return '<tr><td><div class="cell-main"><a href="/cases/' + item.id + '">' + escapeHtml(item.case_title) + '</a></div>' +
          '<div class="cell-sub mono">' + escapeHtml(item.case_number) + '</div></td><td>' + badge(item.case_status) + '</td></tr>';
      }).join('') : '<tr><td colspan="2"><div class="empty-state">No cases linked to this client.</div></td></tr>';
      setHtml('#linkedCasesBody', html);
    }
  }

  function renderCaseForm() {
    var mode = document.body.dataset.mode || 'create';
    var id = document.body.dataset.id;
    var row = mode === 'edit' && id ? getCaseById(id) : null;
    if (mode === 'edit' && !row) {
      showMessage('Case not found in browser storage.', true);
      return;
    }
    var clientSelect = byId('case-client_id');
    if (clientSelect) {
      clientSelect.innerHTML = '<option value="">Select a client…</option>' + getClients().map(function (client) {
        var selected = row && Number(row.client_id) === Number(client.id) ? ' selected' : '';
        return '<option value="' + client.id + '"' + selected + '>' + escapeHtml(client.full_name) + '</option>';
      }).join('');
    }
    var caseNumber = row ? row.case_number : generateCaseNumber();
    var values = row || {
      case_number: caseNumber,
      case_title: '',
      case_type: 'Property',
      client_id: '',
      opponent_name: '',
      court_name: '',
      judge_name: '',
      assigned_advocate: '',
      filing_date: new Date().toISOString().slice(0, 10),
      next_hearing_date: '',
      case_status: 'PENDING',
      description: ''
    };
    fillFormFields('case', values);
    ['case_type', 'case_status'].forEach(function (name) {
      if (byId('case-' + name)) byId('case-' + name).value = values[name];
    });

    var form = byId('caseForm');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = {
          case_number: byId('case-case_number').value.trim() || caseNumber,
          case_title: byId('case-case_title').value.trim(),
          case_type: byId('case-case_type').value,
          client_id: byId('case-client_id').value,
          opponent_name: byId('case-opponent_name').value.trim(),
          court_name: byId('case-court_name').value.trim(),
          judge_name: byId('case-judge_name').value.trim(),
          assigned_advocate: byId('case-assigned_advocate').value.trim(),
          filing_date: byId('case-filing_date').value,
          next_hearing_date: byId('case-next_hearing_date').value,
          case_status: byId('case-case_status').value,
          description: byId('case-description').value.trim()
        };
        if (!data.case_title || !data.client_id) return showMessage('Case title and client are required.', true);
        var saved = row ? (updateCase(row.id, data), row) : addCase(data);
        window.location.href = '/cases/' + saved.id;
      });
    }
  }

  function renderHearingForm() {
    var mode = document.body.dataset.mode || 'create';
    var id = document.body.dataset.id;
    var row = mode === 'edit' && id ? getHearingById(id) : null;
    if (mode === 'edit' && !row) {
      showMessage('Hearing not found in browser storage.', true);
      return;
    }
    var caseSelect = byId('hearing-case_id');
    var presetCaseId = row ? row.case_id : param('case_id');
    if (caseSelect) {
      caseSelect.innerHTML = '<option value="">Select a case…</option>' + getCases().map(function (item) {
        var selected = Number(presetCaseId) === Number(item.id) ? ' selected' : '';
        return '<option value="' + item.id + '"' + selected + '>' + escapeHtml(item.case_number) + ' — ' + escapeHtml(item.case_title) + '</option>';
      }).join('');
    }
    var values = row || {
      case_id: presetCaseId || '',
      hearing_date: new Date().toISOString().slice(0, 10),
      hearing_time: '10:00',
      court_room: '',
      judge: '',
      purpose: '',
      status: 'Upcoming',
      notes: '',
      outcome: ''
    };
    fillFormFields('hearing', values);
    var form = byId('hearingForm');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = {
          case_id: byId('hearing-case_id').value,
          hearing_date: byId('hearing-hearing_date').value,
          hearing_time: byId('hearing-hearing_time').value,
          court_room: byId('hearing-court_room').value.trim(),
          judge: byId('hearing-judge').value.trim(),
          purpose: byId('hearing-purpose').value.trim(),
          status: byId('hearing-status').value,
          notes: byId('hearing-notes').value.trim(),
          outcome: byId('hearing-outcome') ? byId('hearing-outcome').value.trim() : ''
        };
        if (!data.case_id || !data.hearing_date) return showMessage('Case and hearing date are required.', true);
        var saved = row ? (updateHearing(row.id, data), row) : addHearing(data);
        window.location.href = '/hearings';
      });
    }
  }

  function fillDetails(row) {
    if (!row) return;
    document.querySelectorAll('[data-detail]').forEach(function (element) {
      var key = element.dataset.detail;
      if (row[key] === undefined || row[key] === null) return;
      element.textContent = key.indexOf('date') !== -1 || key.indexOf('at') !== -1
        ? formatDate(row[key])
        : String(row[key]);
    });
  }

  function renderCaseDetail() {
    var row = getCaseById(document.body.dataset.id);
    if (!row) {
      showMessage('Case not found in browser storage.', true);
      return;
    }
    fillDetails(row);
    setHtml('#caseStatusBadge', badge(row.case_status));
    setText('#clientInitials', initials(row.client_name));
    var clientLink = byId('clientEditLink');
    if (clientLink) clientLink.href = '/clients/' + row.client_id + '/edit';

    var hearings = getHearings().filter(function (item) { return Number(item.case_id) === Number(row.id); });
    setHtml('#caseHearingsBody', hearings.length ? hearings.map(function (item) {
      return '<tr><td class="cell-nowrap">' + escapeHtml(formatDate(item.hearing_date)) + '</td>' +
        '<td>' + escapeHtml(item.hearing_time || '—') + '</td><td>' + escapeHtml(item.court_room || '—') + '</td>' +
        '<td>' + escapeHtml(item.purpose || '—') + '</td><td>' + badge(item.status) + '</td>' +
        '<td class="text-right">' + hearingActions(item) + '</td></tr>';
    }).join('') : '<tr><td colspan="6"><div class="empty-state">No hearings scheduled for this case.</div></td></tr>');

    var documents = getDocuments().filter(function (item) { return Number(item.case_id) === Number(row.id); }).map(enrichDocument);
    setHtml('#caseDocumentsBody', documents.length ? documents.map(function (item) {
      return '<tr><td>' + escapeHtml(item.original_name) + '<div class="cell-sub">' + escapeHtml(formatDateTime(item.uploaded_at)) + '</div></td>' +
        '<td class="cell-nowrap">' + escapeHtml(formatBytes(item.file_size)) + '</td>' +
        '<td class="text-right">' + documentActions(item) + '</td></tr>';
    }).join('') : '<tr><td colspan="3"><div class="empty-state">No documents uploaded.</div></td></tr>');
  }

  function renderClientDetail() {
    var row = getClientById(document.body.dataset.id);
    if (!row) {
      showMessage('Client not found in browser storage.', true);
      return;
    }
    fillDetails(row);
    setText('#clientDetailInitials', initials(row.full_name));
    var cases = getCases().filter(function (item) { return Number(item.client_id) === Number(row.id); }).map(enrichCase);
    setHtml('#clientCasesBody', cases.length ? cases.map(function (item) {
      return '<tr><td><div class="cell-main"><a href="/cases/' + item.id + '">' + escapeHtml(item.case_title) + '</a></div>' +
        '<div class="cell-sub mono">' + escapeHtml(item.case_number) + '</div></td>' +
        '<td>' + badge(item.case_status) + '</td><td class="cell-nowrap">' + escapeHtml(formatDate(item.filing_date)) + '</td>' +
        '<td class="text-right"><a class="btn btn-secondary btn-sm" href="/cases/' + item.id + '">Open</a></td></tr>';
    }).join('') : '<tr><td colspan="4"><div class="empty-state">No cases linked to this client.</div></td></tr>');
  }

  function renderDocumentDetail() {
    var row = getDocumentById(document.body.dataset.id);
    if (!row) {
      showMessage('Document not found in browser storage.', true);
      return;
    }
    fillDetails(row);
    setText('#documentDetailSize', formatBytes(row.file_size));
    setText('#documentDetailUploaded', formatDateTime(row.uploaded_at));
    setHtml('#documentStatusBadge', row.download_url ? '<span class="badge badge-active">Available</span>' : '<span class="badge badge-pending">No file attached</span>');
    if (row.download_url) {
      ['#documentPreviewLink', '#documentDownloadLink'].forEach(function (selector) {
        var link = document.querySelector(selector);
        if (link) {
          link.href = row.download_url;
          link.removeAttribute('hidden');
        }
      });
      var preview = byId('documentPreview');
      var previewEmpty = byId('documentPreviewEmpty');
      if (preview && row.mime_type === 'application/pdf') {
        preview.src = row.download_url;
        preview.hidden = false;
        if (previewEmpty) previewEmpty.hidden = true;
      }
    }
  }

  function handleDelete(action, id) {
    var handlers = {
      'delete-client': deleteClient,
      'delete-case': deleteCase,
      'delete-hearing': deleteHearing,
      'delete-document': deleteDocument
    };
    var handler = handlers[action];
    if (!handler || !window.confirm('Delete this record? This cannot be undone.')) return;
    handler(id);
    var redirect = {
      'delete-client': '/clients',
      'delete-case': '/cases',
      'delete-document': '/documents'
    }[action];
    if (redirect && (pageName() === 'case-detail' || pageName() === 'client-detail' || pageName() === 'document-detail')) {
      window.location.href = redirect;
      return;
    }
    var renderers = {
      clients: renderClients,
      cases: renderCases,
      hearings: renderHearings,
      documents: renderDocuments
    };
    if (renderers[pageName()]) renderers[pageName()]();
    showMessage('Record deleted.');
  }

  function setupEvents() {
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-action]');
      if (target) {
        event.preventDefault();
        handleDelete(target.dataset.action, target.dataset.id);
      }
      var menu = byId('menuBtn');
      if (menu && (event.target === menu || menu.contains(event.target))) {
        document.body.classList.toggle('sidebar-open');
      }
    });

    var docForm = byId('documentUploadForm');
    if (docForm) {
      docForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var caseId = byId('uploadCase').value;
        var file = byId('uploadFile').files[0];
        var user = getCurrentUser();
        if (!caseId) return showMessage('Select a case first.', true);
        addDocumentFromFile(caseId, file, user ? user.fullName : 'Admin User').then(function () {
          showMessage('Document added.');
          docForm.reset();
          renderDocuments();
        }).catch(function (error) {
          showMessage(error.message || 'Could not add the document.', true);
        });
      });
    }

    var caseUpload = byId('caseUploadForm');
    if (caseUpload) {
      caseUpload.addEventListener('submit', function (event) {
        event.preventDefault();
        var caseId = document.body.dataset.id;
        var file = byId('caseUploadFile').files[0];
        var user = getCurrentUser();
        addDocumentFromFile(caseId, file, user ? user.fullName : 'Admin User').then(function () {
          showMessage('Document added.');
          caseUpload.reset();
          renderCaseDetail();
        }).catch(function (error) {
          showMessage(error.message || 'Could not add the document.', true);
        });
      });
    }
  }

  function boot() {
    initStorage();
    var user = getCurrentUser();
    if (user && !localStorage.getItem(LS_CURRENT_USER)) setCurrentUser(user);
    setupEvents();

    var renderers = {
      dashboard: renderDashboard,
      clients: renderClients,
      cases: renderCases,
      hearings: renderHearings,
      documents: renderDocuments,
      search: renderSearch,
      'client-form': renderClientForm,
      'case-form': renderCaseForm,
      'hearing-form': renderHearingForm,
      'case-detail': renderCaseDetail,
      'client-detail': renderClientDetail,
      'document-detail': renderDocumentDetail
    };
    var renderer = renderers[pageName()];
    if (renderer) renderer();
  }

  window.LexDesk = {
    initStorage: initStorage,
    seedSampleData: seedSampleData,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    isLoggedIn: isLoggedIn,
    getUsers: getUsers,
    getClients: getClients,
    getCases: getCases,
    getHearings: getHearings,
    getDocuments: getDocuments,
    addClient: addClient,
    updateClient: updateClient,
    deleteClient: deleteClient,
    addCase: addCase,
    updateCase: updateCase,
    deleteCase: deleteCase,
    generateCaseNumber: generateCaseNumber,
    addHearing: addHearing,
    updateHearing: updateHearing,
    deleteHearing: deleteHearing,
    addDocument: addDocument,
    addDocumentFromFile: addDocumentFromFile,
    updateDocument: updateDocument,
    deleteDocument: deleteDocument,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    formatBytes: formatBytes,
    statusClass: statusClass,
    escapeHtml: escapeHtml
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
