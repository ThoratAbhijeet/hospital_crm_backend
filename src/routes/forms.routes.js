const express = require('express');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { sendAndLogEmail } = require('../utils/mailer');

const router = express.Router();
router.use(authenticateToken);

const FORM_CODES = {
  mgdc01: 'FORM-MGDC-01',
  mgdc02: 'FORM-MGDC-02',
  mgdc03: 'FORM-MGDC-03',
  mgdc04: 'FORM-MGDC-04',
  mgdc05: 'FORM-MGDC-05',
  mgdc06: 'FORM-MGDC-06'
};

router.get('/', (req, res) => {
  const db = readDb();
  const { formType, uhid } = req.query;

  if (formType && FORM_CODES[formType]) {
    let list = db.forms[formType] || [];
    if (uhid) {
      list = list.filter((f) => f.uhid.toLowerCase() === uhid.toLowerCase());
    }
    list = [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return res.json(list);
  }

  let all = Object.keys(FORM_CODES).flatMap((key) =>
    (db.forms[key] || []).map((item) => ({ ...item, formType: key }))
  );

  if (uhid) {
    all = all.filter((f) => f.uhid.toLowerCase() === uhid.toLowerCase());
  }

  all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(all);
});

router.get('/:formType/:id', (req, res) => {
  const { formType, id } = req.params;
  if (!FORM_CODES[formType]) {
    return res.status(400).json({ message: 'Invalid form type' });
  }
  const db = readDb();
  const record = (db.forms[formType] || []).find((f) => f.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Form record not found' });
  }
  return res.json(record);
});

const FORM_TITLES = {
  mgdc01: 'Patient Registration & Intake',
  mgdc02: 'Initial Nephrology Assessment',
  mgdc03: 'Pre-Dialysis Safety Checklist',
  mgdc04: 'Dialysis Session Monitoring',
  mgdc05: 'Post-Dialysis Discharge Summary',
  mgdc06: 'Monthly Comprehensive Review'
};

async function notifyStakeholdersOnFormEvent(action, formType, record, actorName) {
  const db = readDb();
  const patient = db.patients.find((p) => p.uhid.toLowerCase() === record.uhid.toLowerCase());
  const patientEmail = record.patientEmail || patient?.email || '';
  const formName = FORM_TITLES[formType] || formType;

  const subject = `[Hospital CRM] ${formName} ${action} - ${record.patientName} (${record.uhid})`;
  const body = `Form: ${formName}\nAction: ${action}\nPatient: ${record.patientName} (UHID: ${record.uhid})\nUpdated By: ${actorName}\nStatus: ${record.status || 'Completed'}`;

  const recipients = new Set();
  if (patientEmail) recipients.add(patientEmail);

  // Notify active Doctors and Receptionists
  (db.users || []).forEach((u) => {
    if (u.active && (u.role === 'doctor' || u.role === 'receptionist') && u.email) {
      recipients.add(u.email);
    }
  });

  for (const email of recipients) {
    await sendAndLogEmail({
      to: email,
      subject,
      body,
      uhid: record.uhid,
      sentBy: actorName
    });
  }
}

router.post('/:formType', async (req, res) => {
  const { formType } = req.params;
  if (!FORM_CODES[formType]) {
    return res.status(400).json({ message: 'Invalid form type' });
  }

  const db = readDb();
  const payload = req.body;

  if (!payload.uhid || !payload.patientName) {
    return res.status(400).json({ message: 'UHID and Patient Name are required' });
  }

  const list = db.forms[formType] || [];
  const prefix = formType.replace('mgdc', 'F');
  const record = {
    ...payload,
    id: `${prefix}-${String(Date.now()).slice(-6)}`,
    formCode: FORM_CODES[formType],
    formType,
    workflowStatus: payload.status || 'Completed',
    status: 1,
    createdBy: req.user.name,
    createdByRole: req.user.role,
    createdAt: new Date().toISOString(),
    updatedBy: req.user.name,
    mtsUpdatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Auto-create/update patient record if FORM-MGDC-01 is submitted
  if (formType === 'mgdc01') {
    const existingIdx = db.patients.findIndex(
      (p) => p.uhid.toLowerCase() === payload.uhid.toLowerCase()
    );
    if (existingIdx === -1) {
      db.patients.unshift({
        uhid: payload.uhid,
        fullName: payload.fullName || payload.patientName,
        ageDob: payload.ageDob || '',
        gender: payload.gender || 'Male',
        address: payload.address || '',
        mobileNumber: payload.mobileNumber || '',
        email: payload.patientEmail || '',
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
      });
    } else if (payload.patientEmail) {
      db.patients[existingIdx].email = payload.patientEmail;
    }
  }

  list.unshift(record);
  db.forms[formType] = list;

  // Strict Sequential Dialysis Flow: advance linked Appointment only upon form completion
  if (payload.appointmentId && Array.isArray(db.appointments)) {
    const aptIdx = db.appointments.findIndex((a) => a.id === payload.appointmentId);
    if (aptIdx !== -1) {
      if (record.uhid) db.appointments[aptIdx].uhid = record.uhid;
      if (formType === 'mgdc01') {
        db.appointments[aptIdx].stepStatus = 'Intake Completed';
      } else if (formType === 'mgdc03') {
        db.appointments[aptIdx].stepStatus = 'Pre-Dialysis Ready';
      } else if (formType === 'mgdc02') {
        db.appointments[aptIdx].stepStatus = 'Assessment Done';
      } else if (formType === 'mgdc04') {
        db.appointments[aptIdx].stepStatus = 'Session Recorded';
      } else if (formType === 'mgdc05') {
        db.appointments[aptIdx].stepStatus = 'Completed';
      }
      db.appointments[aptIdx].updatedBy = req.user.name;
      db.appointments[aptIdx].mtsUpdatedAt = new Date().toISOString();
    }
  }

  // 2nd Appointment Auto-Booking when Discharge Summary includes nextDialysisDateTime
  if (formType === 'mgdc05' && payload.nextDialysisDateTime && payload.autoBookNext !== false) {
    db.appointments = db.appointments || [];
    const nextApt = {
      id: `APT-${String(Date.now()).slice(-5)}`,
      patientType: 'Old',
      uhid: record.uhid,
      patientName: record.patientName,
      mobileNumber:
        db.patients.find((p) => p.uhid.toLowerCase() === record.uhid.toLowerCase())?.mobileNumber || '',
      source: 'Follow-Up Discharge',
      sourceDetails: `Auto-booked from Discharge (${record.id})`,
      visitPurpose: 'Maintenance Hemodialysis',
      assignedDoctor: record.medicalOfficerNurseSignature || req.user.name,
      appointmentDateTime: payload.nextDialysisDateTime,
      stepStatus: 'Booked',
      notes: '2nd / Follow-up dialysis slot scheduled at discharge',
      status: 1,
      createdBy: req.user.name,
      createdAt: new Date().toISOString(),
      updatedBy: req.user.name,
      mtsUpdatedAt: new Date().toISOString()
    };
    db.appointments.unshift(nextApt);
  }

  writeDb(db);

  await notifyStakeholdersOnFormEvent('Created', formType, record, req.user.name);

  return res.status(201).json(record);
});

router.put('/:formType/:id', async (req, res) => {
  const { formType, id } = req.params;
  if (!FORM_CODES[formType]) {
    return res.status(400).json({ message: 'Invalid form type' });
  }

  const db = readDb();
  const idx = (db.forms[formType] || []).findIndex((f) => f.id === id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Form record not found' });
  }

  db.forms[formType][idx] = {
    ...db.forms[formType][idx],
    ...req.body,
    id,
    formCode: FORM_CODES[formType],
    updatedAt: new Date().toISOString()
  };

  writeDb(db);
  await notifyStakeholdersOnFormEvent('Updated', formType, db.forms[formType][idx], req.user.name);
  return res.json(db.forms[formType][idx]);
});

router.delete('/:formType/:id', authorizeRoles('admin'), (req, res) => {
  const { formType, id } = req.params;
  if (!FORM_CODES[formType]) {
    return res.status(400).json({ message: 'Invalid form type' });
  }
  const db = readDb();
  const idx = (db.forms[formType] || []).findIndex((f) => f.id === id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Form record not found' });
  }
  db.forms[formType].splice(idx, 1);
  writeDb(db);
  return res.json({ message: 'Form record deleted' });
});

module.exports = router;
