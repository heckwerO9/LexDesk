'use strict';

// ============================================================
// LexDesk Legal Case Management — Client-Side (localStorage)
// ============================================================

// ===localStorage keys===
const LS_USERS = 'lexdesk_users';
const LS_CLIENTS = 'lexdesk_clients';
const LS_CASES = 'lexdesk_cases';
const LS_HEARINGS = 'lexdesk_hearings';
const LS_DOCUMENTS = 'lexdesk_documents';
const LS_CURRENT_USER = 'lexdesk_currentUser';

// ===Demo user data (preserved from original)===
const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' },
  { id: 2, username: 'advocate', password: 'advocate123', fullName: 'Advocate User', role: 'ADVOCATE' },
  { id: 3, username: 'staff', password: 'staff123', fullName: 'Staff User', role: 'STAFF' }
];

// ===Initialisation===
function initStorage() {
  // Seed users if first run
  if (!localStorage.getItem(LS_USERS)) {
    localStorage.setItem(LS_USERS, JSON.stringify(DEMO_USERS));
  }
  // Seed sample data if first run (optional — uncomment to seed)
  // seedSampleData();
}

// === Authentication ===

/**
 * Attempt login. On success, sets currentUser in localStorage.
 * @param {string} username
 * @param {string} password
 * @returns {{success: boolean, user: object|null, error: string|null}}
 */
function login(username, password) {
  const users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    localStorage.setItem(LS_CURRENT_USER, JSON.stringify(user));
    return { success: true, user, error: null };
  }
  return { success: false, user: null, error: 'Invalid username or password.' };
}

/**
 * Logout — clears currentUser from localStorage
 */
function logout() {
  localStorage.removeItem(LS_CURRENT_USER);
}

// === Data getters (read from localStorage) ===

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(LS_CURRENT_USER) || 'null');
}

function isLoggedIn() {
  return !!getCurrentUser();
}

function getUsers() {
  return JSON.parse(localStorage.getItem(LS_USERS) || '[]');
}

function getClients() {
  return JSON.parse(localStorage.getItem(LS_CLIENTS) || '[]');
}

function getCases() {
  return JSON.parse(localStorage.getItem(LS_CASES) || '[]');
}

function getHearings() {
  return JSON.parse(localStorage.getItem(LS_HEARINGS) || '[]');
}

function getDocuments() {
  return JSON.parse(localStorage.getItem(LS_DOCUMENTS) || '[]');
}

// === CRUD: Clients ===

/**
 * Add a client.
 * @param {object} formData { full_name, email, phone, address, client_type, notes }
 * @returns {object} created client with id
 */
function addClient(formData) {
  const clients = getClients();
  const client = {
    id: Date.now(), // simple unique id
    full_name: formData.full_name,
    email: formData.email || null,
    phone: formData.phone || null,
    address: formData.address || null,
    client_type: formData.client_type || 'Individual',
    notes: formData.notes || null,
    case_count: 0
  };
  clients.push(client);
  localStorage.setItem(LS_CLIENTS, JSON.stringify(clients));
  return client;
}

/**
 * Update a client by id.
 * @param {number} id
 * @param {object} formData
 * @returns {boolean}
 */
function updateClient(id, formData) {
  const clients = getClients();
  const idx = clients.findIndex(c => c.id === Number(id));
  if (idx === -1) return false;
  clients[idx] = { ...clients[idx], ...formData, id: Number(id) };
  localStorage.setItem(LS_CLIENTS, JSON.stringify(clients));
  return true;
}

/**
 * Delete a client by id.
 * @param {number} id
 * @returns {boolean}
 */
function deleteClient(id) {
  const clients = getClients().filter(c => c.id !== Number(id));
  localStorage.setItem(LS_CLIENTS, JSON.stringify(clients));
  // Also remove associated cases
  const cases = getCases().filter(c => c.client_id !== Number(id));
  localStorage.setItem(LS_CASES, JSON.stringify(cases));
  return true;
}

// === CRUD: Cases ===

/**
 * Add a case.
 * @param {object} formData
 * @returns {object} created case
 */
function addCase(formData) {
  const cases = getCases();
  const caseNum = generateCaseNumber();
  const caseObj = {
    id: Date.now(),
    case_number: caseNum,
    case_title: formData.case_title,
    case_type: formData.case_type || 'Civil',
    client_id: formData.client_id,
    opponent_name: formData.opponent_name || null,
    court_name: formData.court_name || null,
    judge_name: formData.judge_name || null,
    assigned_advocate: formData.assigned_advocate || '',
    filing_date: formData.filing_date,
    next_hearing_date: formData.next_hearing_date || 'PENDING',
    case_status: formData.case_status || 'PENDING',
    description: formData.description || '',
    created_at: new Date().toISOString()
  };
  cases.push(caseObj);
  localStorage.setItem(LS_CASES, JSON.stringify(cases));
  return caseObj;
}

/**
 * Generate a case number: CASE-YEAR-XXXX
 */
function generateCaseNumber() {
  const year = new Date().getFullYear();
  const prefix = `CASE-${year}-`;
  const cases = getCases();
  let maxSeq = 0;
  for (const c of cases) {
    const m = c.case_number.match(/^CASE-\d{4}-\d{4}$/);
    if (m) {
      const seq = Number(c.case_number.substring(11));
      if (seq > maxSeq) maxSeq = seq;
    }
  }
  const next = maxSeq + 1;
  return prefix + String(next).padStart(4, '0');
}

/**
 * Update a case by id.
 * @param {number} id
 * @param {object} formData
 * @returns {boolean}
 */
function updateCase(id, formData) {
  const cases = getCases();
  const idx = cases.findIndex(c => c.id === Number(id));
  if (idx === -1) return false;
  cases[idx] = { ...cases[idx], ...formData, id: Number(id) };
  localStorage.setItem(LS_CASES, JSON.stringify(cases));
  return true;
}

/**
 * Delete a case by id.
 * @param {number} id
 * @returns {boolean}
 */
function deleteCase(id) {
  return removeCasesRelatedToClient(id) || getCases().filter(c => c.id !== Number(id)) && localStorage.setItem(LS_CASES, JSON.stringify(getCases()));
}

// Helper: remove cases by client_id
function removeCasesByClientId(clientId) {
  const cases = getCases().filter(c => c.client_id !== Number(clientId));
  localStorage.setItem(LS_CASES, JSON.stringify(cases));
  return true;
}

// === CRUD: Hearings ===

/**
 * Add a hearing.
 * @param {object} formData
 * @returns {object} created hearing
 */
function addHearing(formData) {
  const hearings = getHearings();
  const hearing = {
    id: Date.now(),
    case_id: formData.case_id,
    hearing_date: formData.hearing_date,
    hearing_time: formData.hearing_time || '10:00',
    court_room: formData.court_room || null,
    judge: formData.judge || null,
    purpose: formData.purpose || null,
    notes: formData.notes || null,
    outcome: null,
    created_at: new Date().toISOString()
  };
  hearings.push(hearing);
  localStorage.setItem(LS_HEARINGS, JSON.stringify(hearings));
  return hearing;
}

/**
 * Update a hearing by id.
 * @param {number} id
 * @param {object} formData
 * @returns {boolean}
 */
function updateHearing(id, formData) {
  const hearings = getHearings();
  const idx = hearings.findIndex(h => h.id === Number(id));
  if (idx === -1) return false;
  hearings[idx] = { ...hearings[idx], ...formData, id: Number(id) };
  localStorage.setItem(LS_HEARINGS, JSON.stringify(hearings));
  return true;
}

/**
 * Delete a hearing by id.
 * @param {number} id
 * @returns {boolean}
 */
function deleteHearing(id) {
  const hearings = getHearings().filter(h => h.id !== Number(id));
  localStorage.setItem(LS_HEARINGS, JSON.stringify(hearings));
  return true;
}

// === CRUD: Documents ===

/**
 * Add a document reference (stores filename, metadata, not the binary file).
 * Browsers have localStorage limits (~5MB per domain, ~10MB recommended).
 * Actual file uploads are handled via the File API + FormData, stored as references.
 * @param {object} formData { case_id, fileName, fileType, fileSize, uploadedBy }
 * @returns {object} created document reference
 */
function addDocument(formData) {
  const documents = getDocuments();
  const doc = {
    id: Date.now(),
    case_id: formData.case_id,
    original_name: formData.fileName,
    mime_type: formData.fileType,
    file_size: formData.fileSize,
    stored_name: `${Date.now()}-${formData.storedName || 'doc'}${pathExt(formData.fileName)}`,
    uploaded_by: formData.uploadedBy || 'currentUser',
    uploaded_at: new Date().toISOString()
  };
  documents.push(doc);
  localStorage.setItem(LS_DOCUMENTS, JSON.stringify(documents));
  return doc;
}

// Helper: get file extension
function pathExt(filename) {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

/**
 * Update a document by id.
 * @param {number} id
 * @param {object} formData
 * @returns {boolean}
 */
function updateDocument(id, formData) {
  const documents = getDocuments();
  const idx = documents.findIndex(d => d.id === Number(id));
  if (idx === -1) return false;
  documents[idx] = { ...documents[idx], ...formData, id: Number(id) };
  localStorage.setItem(LS_DOCUMENTS, JSON.stringify(documents));
  return true;
}

/**
 * Delete a document by id.
 * @param {number} id
 * @returns {boolean}
 */
function deleteDocument(id) {
  const documents = getDocuments().filter(d => d.id !== Number(id));
  localStorage.setItem(LS_DOCUMENTS, JSON.stringify(documents));
  return true;
}

// === Helpers for UI rendering ===

/**
 * Format a date string to ISO display format.
 * @param {string|Date} d
 * @returns {string}
 */
function formatDate(d) {
  if (!d) return '';
  const date = d instanceof Date ? d : new Date(d);
  return date.toISOString().slice(0, 10);
}

/**
 * Format a datetime string.
 * @param {string|Date} d
 * @returns {string}
 */
function formatDateTime(d) {
  if (!d) return '';
  const date = d instanceof Date ? d : new Date(d);
  return date.toLocaleString();
}

/**
 * Format file size in human readable form.
 * @param {number} bytes
 * @returns {string}
 */
function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Status class for badge coloring.
 * @param {string} status
 * @returns {string}
 */
function statusClass(status) {
  const map = { PENDING: 'pending', ACTIVE: 'green', HEARING: 'cyan', CLOSED: 'gray', DISMISSED: 'red' };
  return map[status] || 'gray';
}

// === Export for browser use ===
// When browsed as module (type="module"), expose globally for EJS compatibility
window.LexDesk = {
  initStorage,
  login,
  logout,
  isLoggedIn,
  getCurrentUser,
  getUsers,
  getClients,
  getCases,
  getHearings,
  getDocuments,
  addClient,
  updateClient,
  deleteClient,
  addCase,
  updateCase,
  deleteCase,
  generateCaseNumber,
  addHearing,
  updateHearing,
  deleteHearing,
  addDocument,
  updateDocument,
  deleteDocument,
  formatDate,
  formatDateTime,
  formatBytes,
  statusClass
};