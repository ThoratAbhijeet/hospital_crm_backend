const express = require('express');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

function sortLatestFirst(arr) {
  return [...(arr || [])].sort(
    (a, b) => new Date(b.createdAt || b.mtsUpdatedAt || 0) - new Date(a.createdAt || a.mtsUpdatedAt || 0)
  );
}

router.get('/dashboard/analytics', (req, res) => {
  const db = readDb();
  const period = (req.query.period || 'today').toString().toLowerCase();
  const isDoctor = req.user.role === 'doctor';
  const docName = (req.user.name || '').trim().toLowerCase();

  let appointments = db.appointments || [];
  let patients = db.patients || [];

  if (isDoctor) {
    appointments = appointments.filter(
      (a) =>
        (a.assignedDoctorId && a.assignedDoctorId === req.user.id) ||
        ((a.assignedDoctor || '').trim().toLowerCase() === docName)
    );
    const assignedUhids = new Set(appointments.map((a) => (a.uhid || '').toLowerCase()).filter(Boolean));
    patients = patients.filter(
      (p) =>
        assignedUhids.has((p.uhid || '').toLowerCase()) ||
        (p.referringPhysician || '').trim().toLowerCase() === docName
    );
  }

  const sessions = [...(db.forms?.mgdc02 || []), ...(db.forms?.mgdc04 || [])];
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const labels = [];
  const primaryData = [];
  const secondaryData = [];

  if (period === 'week') {
    // This Week: last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayStr = d.toISOString().slice(0, 10);
      labels.push(d.toLocaleString('en-US', { weekday: 'short', day: '2-digit' }));

      primaryData.push(
        appointments.filter((a) => (a.appointmentDateTime || a.createdAt || '').slice(0, 10) === dayStr).length
      );
      secondaryData.push(
        (isDoctor ? sessions : patients).filter(
          (item) => (item.dateOfRegistration || item.dateOfAssessment || item.date || item.createdAt || '').slice(0, 10) === dayStr
        ).length
      );
    }
  } else if (period === 'month') {
    // Current Month ONLY: Week 1..Week 5 of current month
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

    for (let startDay = 1, wk = 1; startDay <= daysInMonth; startDay += 7, wk++) {
      const endDay = Math.min(startDay + 6, daysInMonth);
      const sStr = `${monthPrefix}-${String(startDay).padStart(2, '0')}`;
      const eStr = `${monthPrefix}-${String(endDay).padStart(2, '0')}`;
      labels.push(`Wk ${wk} (${startDay}-${endDay})`);

      primaryData.push(
        appointments.filter((a) => {
          const d = (a.appointmentDateTime || a.createdAt || '').slice(0, 10);
          return d >= sStr && d <= eStr;
        }).length
      );
      secondaryData.push(
        (isDoctor ? sessions : patients).filter((item) => {
          const d = (item.dateOfRegistration || item.dateOfAssessment || item.date || item.createdAt || '').slice(0, 10);
          return d >= sStr && d <= eStr;
        }).length
      );
    }
  } else {
    // Today: Morning (06-12), Afternoon (12-17), Evening (17-23)
    const slots = [
      { label: 'Morning (06-12)', min: 0, max: 11 },
      { label: 'Afternoon (12-17)', min: 12, max: 16 },
      { label: 'Evening (17-23)', min: 17, max: 23 }
    ];
    for (const slot of slots) {
      labels.push(slot.label);
      primaryData.push(
        appointments.filter((a) => {
          const dt = a.appointmentDateTime || a.createdAt || '';
          if (dt.slice(0, 10) !== todayStr) return false;
          const hr = Number(dt.slice(11, 13) || 9);
          return hr >= slot.min && hr <= slot.max;
        }).length
      );
      secondaryData.push(
        (isDoctor ? sessions : patients).filter((item) => {
          const dt = item.createdAt || '';
          if (dt.slice(0, 10) !== todayStr) return false;
          const hr = Number(dt.slice(11, 13) || 9);
          return hr >= slot.min && hr <= slot.max;
        }).length
      );
    }
  }

  const todayAppointmentsCount = appointments.filter(
    (a) => (a.appointmentDateTime || a.createdAt || '').slice(0, 10) === todayStr
  ).length;

  return res.json({
    period,
    labels,
    datasets: {
      primaryLabel: isDoctor ? 'Assigned Appointments' : 'Appointments',
      primaryData,
      secondaryLabel: isDoctor ? 'Assessments & Sessions' : 'Registered Patients',
      secondaryData
    },
    totals: {
      todayAppointments: todayAppointmentsCount,
      appointments: appointments.length,
      booked: appointments.filter((a) => a.stepStatus === 'Booked').length,
      completed: appointments.filter((a) => a.stepStatus === 'Completed').length,
      secondaryTotal: isDoctor ? sessions.length : patients.length
    }
  });
});

router.get('/dashboard/stats', (req, res) => {
  const db = readDb();
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAppointments = (db.appointments || []).filter(
    (a) => (a.appointmentDateTime || a.createdAt || '').slice(0, 10) === todayStr
  ).length;
  const formCounts = {
    mgdc01: db.forms.mgdc01.length,
    mgdc02: db.forms.mgdc02.length,
    mgdc03: db.forms.mgdc03.length,
    mgdc04: db.forms.mgdc04.length,
    mgdc05: db.forms.mgdc05.length,
    mgdc06: db.forms.mgdc06.length
  };

  const totalForms = Object.values(formCounts).reduce((a, b) => a + b, 0);

  const payerBreakdown = db.patients.reduce((acc, p) => {
    const key = p.payerCategory || 'Self-pay';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const allForms = [
    ...db.forms.mgdc01,
    ...db.forms.mgdc02,
    ...db.forms.mgdc03,
    ...db.forms.mgdc04,
    ...db.forms.mgdc05,
    ...db.forms.mgdc06
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return res.json({
    totalPatients: db.patients.length,
    todayAppointments,
    totalUsers: db.users.length,
    totalForms,
    sessionsCount: db.forms.mgdc04.length,
    formCounts,
    payerBreakdown,
    recentActivity: allForms.slice(0, 8)
  });
});

router.get('/', (req, res) => {
  const db = readDb();
  const q = (req.query.q || '').toString().trim().toLowerCase();
  let patients = [...db.patients];

  // Doctor sees only patients assigned to them (via appointment or referringPhysician)
  if (req.user.role === 'doctor') {
    const docName = (req.user.name || '').trim().toLowerCase();
    const assignedUhids = new Set(
      (db.appointments || [])
        .filter(
          (a) =>
            (a.assignedDoctorId && a.assignedDoctorId === req.user.id) ||
            ((a.assignedDoctor || '').trim().toLowerCase() === docName)
        )
        .map((a) => (a.uhid || '').toLowerCase())
        .filter(Boolean)
    );
    patients = patients.filter(
      (p) =>
        assignedUhids.has((p.uhid || '').toLowerCase()) ||
        (p.referringPhysician || '').trim().toLowerCase() === docName
    );
  }

  if (q) {
    patients = patients.filter(
      (p) =>
        p.uhid.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        (p.mobileNumber && p.mobileNumber.includes(q))
    );
  }
  patients.sort((a, b) => {
    const aUhid = String(a.uhid || '').match(/^MGDC-(\d{4})-(\d+)$/i);
    const bUhid = String(b.uhid || '').match(/^MGDC-(\d{4})-(\d+)$/i);
    if (aUhid && bUhid) {
      const yearOrder = Number(bUhid[1]) - Number(aUhid[1]);
      if (yearOrder) return yearOrder;
      const sequenceOrder = Number(bUhid[2]) - Number(aUhid[2]);
      if (sequenceOrder) return sequenceOrder;
    }
    return new Date(b.createdAt || b.registrationDate || 0) - new Date(a.createdAt || a.registrationDate || 0);
  });
  return res.json(sortLatestFirst(patients));
});

router.get('/next-uhid', (req, res) => {
  const db = readDb();
  const year = new Date().getFullYear();
  let nextNum = db.patients.length + 1;
  let candidate = `MGDC-${year}-${String(nextNum).padStart(3, '0')}`;
  while (db.patients.some((p) => p.uhid.toLowerCase() === candidate.toLowerCase())) {
    nextNum++;
    candidate = `MGDC-${year}-${String(nextNum).padStart(3, '0')}`;
  }
  return res.json({ uhid: candidate });
});

router.get('/:uhid', (req, res) => {
  const db = readDb();
  const uhid = req.params.uhid;
  const patient = db.patients.find((p) => p.uhid.toLowerCase() === uhid.toLowerCase());
  if (!patient) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  const newestFirst = (list) =>
    list
      .filter((f) => f.uhid.toLowerCase() === uhid.toLowerCase())
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const forms = {
    mgdc01: newestFirst(db.forms.mgdc01),
    mgdc02: newestFirst(db.forms.mgdc02),
    mgdc03: newestFirst(db.forms.mgdc03),
    mgdc04: newestFirst(db.forms.mgdc04),
    mgdc05: newestFirst(db.forms.mgdc05),
    mgdc06: newestFirst(db.forms.mgdc06)
  };

  return res.json({ patient, forms });
});

router.post('/', (req, res) => {
  const db = readDb();
  const payload = req.body;
  if (!payload.fullName) {
    return res.status(400).json({ message: 'Patient full name is required' });
  }

  const uhid =
    payload.uhid && payload.uhid.trim()
      ? payload.uhid.trim()
      : `MGDC-2026-${String(db.patients.length + 1).padStart(3, '0')}`;

  if (db.patients.some((p) => p.uhid.toLowerCase() === uhid.toLowerCase())) {
    return res.status(409).json({ message: `Patient with UHID ${uhid} already exists` });
  }

  const newPatient = {
    uhid,
    fullName: payload.fullName,
    ageDob: payload.ageDob || '',
    gender: payload.gender || 'Male',
    address: payload.address || '',
    mobileNumber: payload.mobileNumber || '',
    emergencyContactNameRelation: payload.emergencyContactNameRelation || '',
    emergencyContactNumber: payload.emergencyContactNumber || '',
    idTypeNumber: payload.idTypeNumber || '',
    payerCategory: payload.payerCategory || 'Self-pay',
    referringPhysician: payload.referringPhysician || '',
    dateOfRegistration: payload.dateOfRegistration || new Date().toISOString().slice(0, 10),
    vascularAccessType: payload.vascularAccessType || 'AVF',
    accessSite: payload.accessSite || '',
    status: 'Active',
    createdAt: new Date().toISOString()
  };

  db.patients.unshift(newPatient);
  writeDb(db);
  return res.status(201).json(newPatient);
});

router.put('/:uhid', (req, res) => {
  const db = readDb();
  const idx = db.patients.findIndex((p) => p.uhid.toLowerCase() === req.params.uhid.toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }
  db.patients[idx] = { ...db.patients[idx], ...req.body, uhid: db.patients[idx].uhid };
  writeDb(db);
  return res.json(db.patients[idx]);
});

router.delete('/:uhid', (req, res) => {
  const db = readDb();
  const idx = db.patients.findIndex((p) => p.uhid.toLowerCase() === req.params.uhid.toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }
  db.patients.splice(idx, 1);
  writeDb(db);
  return res.json({ message: 'Patient deleted successfully' });
});

module.exports = router;
