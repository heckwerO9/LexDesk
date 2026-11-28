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
  // Seed sample data if first run
  if (!localStorage.getItem(LS_CLIENTS)) {
    seedSampleData();
  }
}

/**
 * Seed realistic demo data for college project demonstration.
 * Runs once on first use; data persists in localStorage.
 */
function seedSampleData() {
  // --- 6 Clients ---
  const clients = [
    {
      id: 1,
      full_name: 'Rahul Sharma',
      email: 'rahul.sharma@lawmail.com',
      phone: '+91-98765 43210',
      address: '12, MG Road, Bangalore',
      client_type: 'Property',
      case_count: 0
    },
    {
      id: 2,
      full_name: 'Priya Verma',
      email: 'priya.verma@lawmail.com',
      phone: '+91-98765 43211',
      address: '45, Commercial Street, Bangalore',
      client_type: 'Family Law',
      case_count: 0
    },
    {
      id: 3,
      full_name: 'Amit Patel',
      email: 'amit.patel@lawmail.com',
      phone: '+91-98765 43212',
      address: '78, Jayanagar, Bangalore',
      client_type: 'Contract',
      case_count: 0
    },
    {
      id: 4,
      full_name: 'Neha Singh',
      email: 'neha.singh@lawmail.com',
      phone: '+91-98765 43213',
      address: '12, Koramangala, Bangalore',
      client_type: 'Criminal',
      case_count: 0
    },
    {
      id: 5,
      full_name: 'Arjun Mehta',
      email: 'arjun.mehta@lawmail.com',
      phone: '+91-98765 43214',
      address: '34, Whitefield, Bangalore',
      client_type: 'Civil',
      case_count: 0
    },
    {
      id: 6,
      full_name: 'Sneha Gupta',
      email: 'sneha.gupta@lawmail.com',
      phone: '+91-98765 43215',
      address: '56, Electronic City, Bangalore',
      client_type: 'Corporate',
      case_count: 0
    }
  ];
  localStorage.setItem(LS_CLIENTS, JSON.stringify(clients));

  // --- 8 Cases ---
  const cases = [
    {
      id: 1,
      case_number: 'CASE-2024-001',
      case_title: 'Property Dispute - Sunita Villa',
      case_type: 'Property',
      client_id: 1,
      opponent_name: 'M/s Constructors Pvt. Ltd.',
      court_name: 'High Court of Karnataka',
      judge_name: 'Hon. Justice K. Reddy',
      assigned_advocate: 'Adv. Mehta',
      filing_date: '2024-01-15',
      next_hearing_date: '2024-03-15',
      case_status: 'ACTIVE',
      description: 'Dispute over ownership of commercial property at MG Road, Bangalore.'
    },
    {
      id: 2,
      case_number: 'CASE-2024-002',
      case_title: 'Custody Battle - Minors A & B',
      case_type: 'Family Law',
      client_id: 2,
      opponent_name: 'Spouse: Raj Verma',
      court_name: 'Family Court, Bangalore',
      judge_name: 'Mrs. S. Iyer',
      assigned_advocate: 'Adv. Verma',
      filing_date: '2024-02-10',
      next_hearing_date: '2024-04-01',
      case_status: 'PENDING',
      description: 'Child custody case involving two minors in a divorce proceeding.'
    },
    {
      id: 3,
      case_number: 'CASE-2024-003',
      case_title: 'Contract Breach - Tech Ltd.',
      case_type: 'Contract',
      client_id: 3,
      opponent_name: 'Tech Solutions Pvt. Ltd.',
      court_name: 'Commercial Court, Bangalore',
      judge_name: 'Hon. Judge Desai',
      assigned_advocate: 'Adv. Patel',
      filing_date: '2024-03-01',
      next_hearing_date: '2024-05-10',
      case_status: 'ACTIVE',
      description: 'Breach of software development contract for enterprise platform.'
    },
    {
      id: 4,
      case_number: 'CASE-2024-004',
      case_title: 'Assault Case - State vs. Ravi',
      case_type: 'Criminal',
      client_id: 4,
      opponent_name: 'State of Karnataka',
      court_name: 'Session Court, Bangalore',
      judge_name: 'Hon. Judge Kumar',
      assigned_advocate: 'Adv. Singh',
      filing_date: '2024-01-20',
      next_hearing_date: '2024-03-20',
      case_status: 'HEARING',
      description: 'Physical assault case under IPC Section 323.'
    },
    {
      id: 5,
      case_number: 'CASE-2024-005',
      case_title: 'Civil Suit - Partition Property',
      case_type: 'Civil',
      client_id: 5,
      opponent_name: 'Sister: Sunita Mehta',
      court_name: 'Civil Court, Bangalore',
      judge_name: 'Hon. Judge Rao',
      assigned_advocate: 'Adv. Mehta',
      filing_date: '2024-02-15',
      next_hearing_date: '2024-04-15',
      case_status: 'Under Review',
      description: 'Suit for partition of inherited ancestral property.'
    },
    {
      id: 6,
      case_number: 'CASE-2024-006',
      case_title: 'Merger Review - ABC Corp.',
      case_type: 'Corporate',
      client_id: 6,
      opponent_name: 'XYZ Corp.',
      court_name: 'National Company Law Tribunal',
      judge_name: 'Hon. Judge B. Singh',
      assigned_advocate: 'Adv. Gupta',
      filing_date: '2024-03-10',
      next_hearing_date: 'PENDING',
      case_status: 'Under Review',
      description: 'Review of proposed merger between ABC and XYZ corporations.'
    },
    {
      id: 7,
      case_number: 'CASE-2024-007',
      case_title: 'Divorce Proceedings - Aisha Khan',
      case_type: 'Family Law',
      client_id: 2,
      opponent_name: 'Spouse: Khan',
      court_name: 'Family Court, Bangalore',
      judge_name: 'Mrs. S. Iyer',
      assigned_advocate: 'Adv. Verma',
      filing_date: '2024-04-01',
      next_hearing_date: '2024-05-01',
      case_status: 'ACTIVE',
      description: 'Divorce alimony and asset division case.'
    },
    {
      id: 8,
      case_number: 'CASE-2024-008',
      case_title: 'Injury Claim - Two-Wheeler Accident',
      case_type: 'Property',
      client_id: 1,
      opponent_name: 'Insurance Co. of India',
      court_name: 'Motor Accidents Claims Tribunal',
      judge_name: 'Hon. Judge Desai',
      assigned_advocate: 'Adv. Mehta',
      filing_date: '2024-05-01',
      next_hearing_date: '2024-06-10',
      case_status: 'PENDING',
      description: 'Claim for personal injury in a two-wheeler accident on Outer Ring Road.'
    }
  ];
  localStorage.setItem(LS_CASES, JSON.stringify(cases));

  // --- 6 Hearings ---
  const hearings = [
    {
      id: 1,
      case_id: 1,
      case_title: 'Property Dispute - Sunita Villa',
      client_name: 'Rahul Sharma',
      hearing_date: '2024-03-15',
      hearing_time: '10:30',
      court_room: 'Courtroom A',
      judge: 'Hon. Justice K. Reddy',
      purpose: 'Pre-trial hearing',
      status: 'Upcoming'
    },
    {
      id: 2,
      case_id: 2,
      case_title: 'Custody Battle - Minors A & B',
      client_name: 'Priya Verma',
      hearing_date: '2024-04-01',
      hearing_time: '09:00',
      court_room: 'Family Court Room 2',
      judge: 'Mrs. S. Iyer',
      purpose: 'Custody assessment',
      status: 'Upcoming'
    },
    {
      id: 3,
      case_id: 4,
      case_title: 'Assault Case - State vs. Ravi',
      client_name: 'Neha Singh',
      hearing_date: '2024-03-25',
      hearing_time: '14:00',
      court_room: 'Session Court Room 1',
      judge: 'Hon. Judge Kumar',
      purpose: 'Arguments',
      status: 'Upcoming'
    },
    {
      id: 4,
      case_id: 1,
      case_title: 'Property Dispute - Sunita Villa',
      client_name: 'Rahul Sharma',
      hearing_date: '2024-01-20',
      hearing_time': '11:00',
      court_room: 'High Court Courtroom A',
      judge: 'Hon. Justice K. Reddy',
      purpose: 'Final arguments',
      status: 'Completed'
    },
    {
      id: 5,
      case_id: 2,
      case_title: 'Custody Battle - Minors A & B',
      client_name: 'Priya Verma',
      hearing_date: '2024-02-15',
      hearing_time: '10:30',
      court_room: 'Family Court Room 2',
      judge: 'Mrs. S. Iyer',
      purpose: 'Interim order',
      status: 'Completed'
    },
    {
      id: 6,
      case_id: 5,
      case_title: 'Civil Suit - Partition Property',
      client_name: 'Arjun Mehta',
      hearing_date: '2024-04-15',
      hearing_time: '02:00',
      court_room: 'Civil Court Room 3',
      judge: 'Hon. Judge Rao',
      purpose: 'Final hearing',
      status: 'Completed'
    }
  ];
  localStorage.setItem(LS_HEARINGS, JSON.stringify(hearings));

  // --- 8 Documents ---
  const documents = [
    {
      id: 1,
      case_id: 1,
      original_name: 'Petition.pdf',
      mime_type: 'application/pdf',
      file_size: 2048,
      stored_name: '1685000000-Petition.pdf',
      uploaded_by: 'Rahul Sharma',
      uploaded_at: '2024-01-20T10:30:00.000Z'
    },
    {
      id: 2,
      case_id: 1,
      original_name: 'Affidavit.pdf',
      mime_type: 'application/pdf',
      file_size: 512,
      stored_name: '1685000001-Affidavit.pdf',
      uploaded_by: 'Rahul Sharma',
      uploaded_at: '2024-01-25T14:00:00.000Z'
    },
    {
      id: 3,
      case_id: 2,
      original_name: 'Evidence_Report.pdf',
      mime_type: 'application/pdf',
      file_size: 1024,
      stored_name: '1685000002-Evidence_Report.pdf',
      uploaded_by: 'Priya Verma',
      uploaded_at: '2024-02-10T11:00:00.000Z'
    },
    {
      id: 4,
      case_id: 3,
      original_name: 'Court_Order.pdf',
      mime_type: 'application/pdf',
      file_size: 750,
      stored_name: '1685000003-Court_Order.pdf',
      uploaded_by: 'Amit Patel',
      uploaded_at: '2024-03-05T09:30:00.000Z'
    },
    {
      id: 5,
      case_id: 4,
      original_name: 'Legal_Notice.pdf',
      mime_type: 'application/pdf',
      file_size: 300,
      stored_name: '1685000004-Legal_Notice.pdf',
      uploaded_by: 'Neha Singh',
      uploaded_at: '2024-01-25T16:00:00.000Z'
    },
    {
      id: 6,
      case_id: 5,
      original_name: 'Contract_Agreement.pdf',
      mime_type: 'application/pdf',
      file_size: 2048,
      stored_name: '1685000005-Contract_Agreement.pdf',
      uploaded_by: 'Arjun Mehta',
      uploaded_at: '2024-03-10T15:00:00.000Z'
    },
    {
      id: 7,
      case_id: 3,
      original_name: 'Case_Summary.pdf',
      mime_type: 'application/pdf',
      file_size: 1500,
      stored_name: '1685000006-Case_Summary.pdf',
      uploaded_by: 'Amit Patel',
      uploaded_at: '2024-03-15T12:00:00.000Z'
    },
    {
      id: 8,
      case_id: 1,
      original_name: 'Identity_Proof.pdf',
      mime_type: 'application/pdf',
      file_size: 250,
      stored_name: '1685000007-Identity_Proof.pdf',
      uploaded_by: 'Rahul Sharma',
      uploaded_at: '2024-01-18T16:00:00.000Z'
    }
  ];
  localStorage.setItem(LS_DOCUMENTS, JSON.stringify(documents));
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