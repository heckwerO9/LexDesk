(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LexDeskDemo = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function dateFromToday(offsetDays) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function dateTimeFromToday(offsetDays, time) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    var parts = String(time || '10:00').split(':');
    d.setHours(Number(parts[0]) || 10, Number(parts[1]) || 0, 0, 0);
    return d.toISOString();
  }

  function buildDemoData() {
    return {
      users: [
        { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' },
        { id: 2, username: 'advocate', password: 'advocate123', fullName: 'Advocate User', role: 'ADVOCATE' },
        { id: 3, username: 'staff', password: 'staff123', fullName: 'Staff User', role: 'STAFF' }
      ],
      clients: [
        { id: 1, full_name: 'Rahul Sharma', email: 'rahul.sharma@example.com', phone: '+91 98765 43210', address: '12 MG Road, Bengaluru, Karnataka', client_type: 'Property Dispute', notes: 'Preferred contact: email.', created_at: dateTimeFromToday(-180, '10:00') },
        { id: 2, full_name: 'Priya Verma', email: 'priya.verma@example.com', phone: '+91 98765 43211', address: '45 Commercial Street, Bengaluru, Karnataka', client_type: 'Family Law', notes: 'Confidential family matter.', created_at: dateTimeFromToday(-160, '11:00') },
        { id: 3, full_name: 'Amit Patel', email: 'amit.patel@example.com', phone: '+91 98765 43212', address: '78 Jayanagar, Bengaluru, Karnataka', client_type: 'Contract Dispute', notes: 'Corporate client.', created_at: dateTimeFromToday(-145, '12:00') },
        { id: 4, full_name: 'Neha Singh', email: 'neha.singh@example.com', phone: '+91 98765 43213', address: '12 Koramangala, Bengaluru, Karnataka', client_type: 'Criminal Law', notes: 'Requires regular updates.', created_at: dateTimeFromToday(-130, '13:00') },
        { id: 5, full_name: 'Arjun Mehta', email: 'arjun.mehta@example.com', phone: '+91 98765 43214', address: '34 Whitefield, Bengaluru, Karnataka', client_type: 'Civil Litigation', notes: 'Property documentation complete.', created_at: dateTimeFromToday(-115, '14:00') },
        { id: 6, full_name: 'Sneha Gupta', email: 'sneha.gupta@example.com', phone: '+91 98765 43215', address: '56 Electronic City, Bengaluru, Karnataka', client_type: 'Corporate Law', notes: 'Matter handled by corporate team.', created_at: dateTimeFromToday(-100, '15:00') }
      ],
      cases: [
        { id: 1, case_number: 'CASE-2024-001', case_title: 'Property Dispute - Sunita Villa', case_type: 'Property', client_id: 1, opponent_name: 'M/s Constructors Pvt. Ltd.', court_name: 'High Court of Karnataka', judge_name: 'Hon. Justice K. Reddy', assigned_advocate: 'Adv. Mehta', filing_date: dateFromToday(-170), next_hearing_date: dateFromToday(5), case_status: 'ACTIVE', description: 'Dispute over ownership of a commercial property on MG Road, Bengaluru.' },
        { id: 2, case_number: 'CASE-2024-002', case_title: 'Custody Battle - Minors A & B', case_type: 'Family Law', client_id: 2, opponent_name: 'Raj Verma', court_name: 'Family Court, Bengaluru', judge_name: 'Mrs. S. Iyer', assigned_advocate: 'Adv. Verma', filing_date: dateFromToday(-150), next_hearing_date: dateFromToday(12), case_status: 'PENDING', description: 'Child custody proceedings involving two minor children.' },
        { id: 3, case_number: 'CASE-2024-003', case_title: 'Contract Breach - Tech Ltd.', case_type: 'Contract', client_id: 3, opponent_name: 'Tech Solutions Pvt. Ltd.', court_name: 'Commercial Court, Bengaluru', judge_name: 'Hon. Judge Desai', assigned_advocate: 'Adv. Patel', filing_date: dateFromToday(-130), next_hearing_date: dateFromToday(20), case_status: 'ACTIVE', description: 'Breach of a software development agreement for an enterprise platform.' },
        { id: 4, case_number: 'CASE-2024-004', case_title: 'Assault Case - State vs. Ravi', case_type: 'Criminal', client_id: 4, opponent_name: 'State of Karnataka', court_name: 'Session Court, Bengaluru', judge_name: 'Hon. Judge Kumar', assigned_advocate: 'Adv. Singh', filing_date: dateFromToday(-120), next_hearing_date: dateFromToday(8), case_status: 'HEARING', description: 'Criminal matter under IPC Section 323.' },
        { id: 5, case_number: 'CASE-2024-005', case_title: 'Civil Suit - Partition Property', case_type: 'Civil', client_id: 5, opponent_name: 'Sunita Mehta', court_name: 'Civil Court, Bengaluru', judge_name: 'Hon. Judge Rao', assigned_advocate: 'Adv. Mehta', filing_date: dateFromToday(-110), next_hearing_date: dateFromToday(25), case_status: 'UNDER REVIEW', description: 'Suit for partition of inherited ancestral property.' },
        { id: 6, case_number: 'CASE-2024-006', case_title: 'Corporate Merger - ABC Corp.', case_type: 'Corporate', client_id: 6, opponent_name: 'XYZ Corp.', court_name: 'National Company Law Tribunal', judge_name: 'Hon. Judge B. Singh', assigned_advocate: 'Adv. Gupta', filing_date: dateFromToday(-95), next_hearing_date: dateFromToday(30), case_status: 'CLOSED', description: 'Regulatory review of a proposed corporate merger.' },
        { id: 7, case_number: 'CASE-2024-007', case_title: 'Divorce Proceedings - Aisha Khan', case_type: 'Family Law', client_id: 2, opponent_name: 'Imran Khan', court_name: 'Family Court, Bengaluru', judge_name: 'Mrs. S. Iyer', assigned_advocate: 'Adv. Verma', filing_date: dateFromToday(-85), next_hearing_date: dateFromToday(16), case_status: 'UNDER REVIEW', description: 'Divorce, alimony and asset division proceedings.' },
        { id: 8, case_number: 'CASE-2024-008', case_title: 'Injury Claim - Two-Wheeler Accident', case_type: 'Personal Injury', client_id: 1, opponent_name: 'Insurance Co. of India', court_name: 'Motor Accidents Claims Tribunal', judge_name: 'Hon. Judge Desai', assigned_advocate: 'Adv. Mehta', filing_date: dateFromToday(-70), next_hearing_date: dateFromToday(11), case_status: 'PENDING', description: 'Claim for personal injury following a road accident on Outer Ring Road.' }
      ],
      hearings: [
        { id: 1, case_id: 1, case_number: 'CASE-2024-001', client_name: 'Rahul Sharma', hearing_date: dateFromToday(5), hearing_time: '10:30', court_room: 'Courtroom A, High Court', judge: 'Hon. Justice K. Reddy', purpose: 'Pre-trial hearing', status: 'Upcoming', notes: 'Bring original title documents.', outcome: '' },
        { id: 2, case_id: 2, case_number: 'CASE-2024-002', client_name: 'Priya Verma', hearing_date: dateFromToday(12), hearing_time: '09:30', court_room: 'Family Court Room 2', judge: 'Mrs. S. Iyer', purpose: 'Custody assessment', status: 'Upcoming', notes: 'Counsellor report expected.', outcome: '' },
        { id: 3, case_id: 4, case_number: 'CASE-2024-004', client_name: 'Neha Singh', hearing_date: dateFromToday(8), hearing_time: '14:00', court_room: 'Session Court Room 1', judge: 'Hon. Judge Kumar', purpose: 'Arguments', status: 'Upcoming', notes: 'Witness list to be filed.', outcome: '' },
        { id: 4, case_id: 1, case_number: 'CASE-2024-001', client_name: 'Rahul Sharma', hearing_date: dateFromToday(-20), hearing_time: '11:00', court_room: 'High Court Courtroom A', judge: 'Hon. Justice K. Reddy', purpose: 'Document verification', status: 'Completed', notes: 'Title deed verified.', outcome: 'Adjurned for arguments.' },
        { id: 5, case_id: 2, case_number: 'CASE-2024-002', client_name: 'Priya Verma', hearing_date: dateFromToday(-35), hearing_time: '10:30', court_room: 'Family Court Room 2', judge: 'Mrs. S. Iyer', purpose: 'Interim order', status: 'Completed', notes: 'Interim custody order recorded.', outcome: 'Interim order granted.' },
        { id: 6, case_id: 5, case_number: 'CASE-2024-005', client_name: 'Arjun Mehta', hearing_date: dateFromToday(-50), hearing_time: '14:30', court_room: 'Civil Court Room 3', judge: 'Hon. Judge Rao', purpose: 'Preliminary hearing', status: 'Completed', notes: 'Pleadings completed.', outcome: 'Case taken under review.' }
      ],
      documents: [
        { id: 1, case_id: 1, client_id: 1, original_name: 'Petition.pdf', mime_type: 'application/pdf', file_size: 2048, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-168, '10:30'), sample_file: '/samples/Petition.pdf', description: 'Filed petition with supporting facts.' },
        { id: 2, case_id: 1, client_id: 1, original_name: 'Affidavit.pdf', mime_type: 'application/pdf', file_size: 1536, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-160, '14:00'), sample_file: '/samples/Affidavit.pdf', description: 'Sworn affidavit of the petitioner.' },
        { id: 3, case_id: 2, client_id: 2, original_name: 'Evidence_Report.pdf', mime_type: 'application/pdf', file_size: 3072, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-140, '11:00'), sample_file: '/samples/Evidence_Report.pdf', description: 'Evidence bundle index and notes.' },
        { id: 4, case_id: 3, client_id: 3, original_name: 'Court_Order.pdf', mime_type: 'application/pdf', file_size: 1280, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-120, '09:30'), sample_file: '/samples/Court_Order.pdf', description: 'Certified copy of the court order.' },
        { id: 5, case_id: 4, client_id: 4, original_name: 'Legal_Notice.pdf', mime_type: 'application/pdf', file_size: 1024, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-115, '16:00'), sample_file: '/samples/Legal_Notice.pdf', description: 'Legal notice issued to the opposing party.' },
        { id: 6, case_id: 5, client_id: 5, original_name: 'Contract_Agreement.pdf', mime_type: 'application/pdf', file_size: 2560, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-100, '15:00'), sample_file: '/samples/Contract_Agreement.pdf', description: 'Copy of the underlying agreement.' },
        { id: 7, case_id: 3, client_id: 3, original_name: 'Case_Summary.pdf', mime_type: 'application/pdf', file_size: 1792, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-80, '12:00'), sample_file: '/samples/Case_Summary.pdf', description: 'Internal case summary for review.' },
        { id: 8, case_id: 1, client_id: 1, original_name: 'Identity_Proof.pdf', mime_type: 'application/pdf', file_size: 896, uploaded_by: 'Admin User', uploaded_at: dateTimeFromToday(-75, '16:30'), sample_file: '/samples/Identity_Proof.pdf', description: 'Client identity proof (fictional demo document).' }
      ]
    };
  }

  return { buildDemoData: buildDemoData, dateFromToday: dateFromToday, dateTimeFromToday: dateTimeFromToday };
});
