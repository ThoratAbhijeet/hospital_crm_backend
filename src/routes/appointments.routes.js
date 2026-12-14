const express = require('express');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

const DEFAULT_APPOINTMENTS = [
  {
    id: 'APT-001',
    patientType: 'Old',
    uhid: 'MGDC-2026-001',
    patientName: 'Ramesh Shankar Joshi',
    mobileNumber: '9823112233',
    source: 'Phone Call',
    visitPurpose: 'Maintenance Hemodialysis',
    assignedDoctor: 'Dr. Priya Deshmukh',
    appointmentDateTime: '2026-12-10T08:30',
    stepStatus: 'Booked',
    notes: 'Morning slot requested via call',
    createdBy: 'Sneha Patil',
    createdAt: new Date().toISOString()
  },
  {
    id: 'APT-002',
    patientType: 'New',
    uhid: '',
    patientName: 'Suresh Madhukar Kale',
    mobileNumber: '9850123456',
    source: 'Doctor Referral',
    visitPurpose: 'Initial Nephrology Consultation',
    assignedDoctor: 'Dr. Priya Deshmukh',
    appointmentDateTime: '2026-12-10T10:30',
    stepStatus: 'Checked-In',
    notes: 'Referred for CKD Stage 5 evaluation',
    createdBy: 'Sneha Patil',
    createdAt: new Date().toISOString()
  }
];

function ensureAppointments(db) {
  if (!Array.isArray(db.appointments)) {
    db.appointments = [...DEFAULT_APPOINTMENTS];
    writeDb(db);
  }
  return db.appointments;
}

router.get('/', (req, res) => {
  const db = readDb();
  let list = [...ensureAppointments(db)];

  // Doctor sees only appointments assigned to them
  if (req.user.role === 'doctor') {
    const docName = (req.user.name || '').trim().toLowerCase();
    list = list.filter(
      (a) =>
        (a.assignedDoctorId && a.assignedDoctorId === req.user.id) ||
        ((a.assignedDoctor || '').trim().toLowerCase() === docName)
    );
  }

  const { status, source, patientType, q } = req.query;
  if (status) list = list.filter((a) => a.stepStatus === status);
  if (source) list = list.filter((a) => a.source === source);
  if (patientType) list = list.filter((a) => a.patientType === patientType);
  if (q) {
    const query = String(q).trim().toLowerCase();
    list = list.filter(
      (a) =>
        (a.patientName || '').toLowerCase().includes(query) ||
        (a.uhid || '').toLowerCase().includes(query) ||
        (a.mobileNumber || '').includes(query)
    );
  }

  list.sort((a, b) =>
    new Date(b.createdAt || b.appointmentDateTime || 0) - new Date(a.createdAt || a.appointmentDateTime || 0)
  );
  list = [...list].sort(
    (a, b) => new Date(b.createdAt || b.mtsUpdatedAt || 0) - new Date(a.createdAt || a.mtsUpdatedAt || 0)
  );
  return res.json(list);
});

router.post('/', (req, res) => {
  const {
    patientType,
    uhid,
    patientName,
    mobileNumber,
    source,
    sourceDetails,
    visitPurpose,
    assignedDoctorId,
    assignedDoctor,
    appointmentDateTime,
    serviceName,
    initialCharge,
    notes
  } = req.body;

  if (!patientName || !mobileNumber || !source || !appointmentDateTime) {
    return res.status(400).json({
      message: 'Patient Name, Mobile Number, Source, and Appointment Date & Time are required'
    });
  }

  const db = readDb();
  const list = ensureAppointments(db);
  const matchedDoc = (db.users || []).find(
    (u) => u.id === assignedDoctorId || u.name === assignedDoctor
  );

  const newAppointment = {
    id: `APT-${String(Date.now()).slice(-5)}`,
    patientType: patientType || (uhid ? 'Old' : 'New'),
    uhid: uhid || '',
    patientName: patientName.trim(),
    mobileNumber: mobileNumber.trim(),
    source,
    sourceDetails: sourceDetails || '',
    visitPurpose: visitPurpose || 'Dialysis Session',
    assignedDoctorId: matchedDoc ? matchedDoc.id : assignedDoctorId || '',
    assignedDoctor: matchedDoc ? matchedDoc.name : assignedDoctor || 'Dr. Priya Deshmukh',
    appointmentDateTime,
    serviceName: serviceName || '',
    initialCharge: Number(initialCharge || 0),
    stepStatus: 'Booked',
    notes: notes || '',
    createdBy: req.user.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  list.unshift(newAppointment);
  db.appointments = list;
  writeDb(db);

  return res.status(201).json(newAppointment);
});

router.put('/:id', (req, res) => {
  const db = readDb();
  const list = ensureAppointments(db);
  const idx = list.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  list[idx] = {
    ...list[idx],
    ...req.body,
    id: list[idx].id,
    updatedBy: req.user.name,
    mtsUpdatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.appointments = list;
  writeDb(db);
  return res.json(list[idx]);
});

router.delete('/:id', authorizeRoles('admin', 'receptionist'), (req, res) => {
  const db = readDb();
  const list = ensureAppointments(db);
  const idx = list.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Appointment not found' });
  }
  list.splice(idx, 1);
  db.appointments = list;
  writeDb(db);
  return res.json({ message: 'Appointment deleted' });
});

module.exports = router;
