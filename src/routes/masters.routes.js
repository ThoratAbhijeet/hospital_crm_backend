const express = require('express');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

const TABLE_MAP = {
  payer_category: 'payer_category_master',
  vascular_access: 'vascular_access_master',
  dialyzer_type: 'dialyzer_type_master',
  machine_id: 'dialysis_machine_master',
  investigation_param: 'investigation_parameter_master',
  appointment_source: 'appointment_source_master',
  service: 'service_master'
};

const SEED_MASTERS = {
  payer_category_master: [
    { id: 'PAY-001', category: 'payer_category', label: 'Self-pay', value: 'Self-pay', description: 'Direct patient payment', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'PAY-002', category: 'payer_category', label: 'PMJAY', value: 'PMJAY', description: 'PMJAY / MJPJAY Scheme', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'PAY-003', category: 'payer_category', label: 'CGHS', value: 'CGHS', description: 'Central Government Health Scheme', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'PAY-004', category: 'payer_category', label: 'ESIC', value: 'ESIC', description: 'Employees State Insurance', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'PAY-005', category: 'payer_category', label: 'Insurance', value: 'Insurance', description: 'Private Mediclaim / TPA', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  vascular_access_master: [
    { id: 'ACC-001', category: 'vascular_access', label: 'AVF', value: 'AVF', description: 'Arteriovenous Fistula', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'ACC-002', category: 'vascular_access', label: 'AVG', value: 'AVG', description: 'Arteriovenous Graft', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'ACC-003', category: 'vascular_access', label: 'CVC', value: 'CVC', description: 'Central Venous Catheter', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  dialyzer_type_master: [
    { id: 'DIA-001', category: 'dialyzer_type', label: 'Fresenius FX60', value: 'Fresenius FX60', description: 'High-flux polysulfone', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'DIA-002', category: 'dialyzer_type', label: 'Fresenius F6', value: 'Fresenius F6', description: 'Low-flux standard', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  dialysis_machine_master: [
    { id: 'MCH-001', category: 'machine_id', label: 'HD-MCH-01', value: 'HD-MCH-01', description: 'Bay 1 Machine', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'MCH-002', category: 'machine_id', label: 'HD-MCH-02', value: 'HD-MCH-02', description: 'Bay 2 Machine', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  investigation_parameter_master: [
    { id: 'INV-001', category: 'investigation_param', label: 'Hemoglobin (Hb)', value: 'Hemoglobin (Hb)', description: 'g/dL', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'INV-002', category: 'investigation_param', label: 'Serum Creatinine', value: 'Serum Creatinine', description: 'mg/dL', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'INV-003', category: 'investigation_param', label: 'Serum Potassium', value: 'Serum Potassium', description: 'mEq/L', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  appointment_source_master: [
    { id: 'SRC-001', category: 'appointment_source', label: 'Phone Call', value: 'Phone Call', description: 'Booked via inbound phone call', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRC-002', category: 'appointment_source', label: 'Walk-in', value: 'Walk-in', description: 'Direct front-desk visit', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRC-003', category: 'appointment_source', label: 'WhatsApp', value: 'WhatsApp', description: 'Booked via WhatsApp', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRC-004', category: 'appointment_source', label: 'Doctor Referral', value: 'Doctor Referral', description: 'Referred by external physician', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRC-005', category: 'appointment_source', label: 'Website', value: 'Website', description: 'Online booking inquiry', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRC-006', category: 'appointment_source', label: 'Health Camp', value: 'Health Camp', description: 'Dialysis awareness camp lead', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ],
  service_master: [
    { id: 'SRV-001', category: 'service', label: 'Hemodialysis Session (4 hrs)', value: 'Hemodialysis Session (4 hrs)', schemeCharge: 1500, withoutSchemeCharge: 2500, gstPercent: 0, description: 'Standard 4-hour dialysis session', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRV-002', category: 'service', label: 'Dialyzer & Tubing Kit (FX60)', value: 'Dialyzer & Tubing Kit (FX60)', schemeCharge: 800, withoutSchemeCharge: 1200, gstPercent: 5, description: 'Single-use dialyzer & bloodline consumables', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRV-003', category: 'service', label: 'Initial Nephrology Consultation', value: 'Initial Nephrology Consultation', schemeCharge: 300, withoutSchemeCharge: 600, gstPercent: 0, description: 'Specialist doctor consultation', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRV-004', category: 'service', label: 'AVF Cannulation & Dressing', value: 'AVF Cannulation & Dressing', schemeCharge: 200, withoutSchemeCharge: 350, gstPercent: 5, description: 'Vascular access dressing & care', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'SRV-005', category: 'service', label: 'Monthly Dialysis Lab Package', value: 'Monthly Dialysis Lab Package', schemeCharge: 900, withoutSchemeCharge: 1400, gstPercent: 5, description: 'Hb, Creatinine, Electrolytes panel', status: 1, createdBy: 'Rajesh Kulkarni', createdAt: '2026-12-01T09:00:00.000Z', mtsUpdatedAt: '2026-12-01T09:00:00.000Z' }
  ]
};

function ensureMasterTables(db) {
  if (!db.masterTables || typeof db.masterTables !== 'object') {
    db.masterTables = JSON.parse(JSON.stringify(SEED_MASTERS));
    writeDb(db);
  } else if (!Array.isArray(db.masterTables.service_master)) {
    db.masterTables.service_master = JSON.parse(JSON.stringify(SEED_MASTERS.service_master));
    writeDb(db);
  }
  return db.masterTables;
}

router.get('/', (req, res) => {
  const db = readDb();
  const tables = ensureMasterTables(db);
  const { category, activeOnly } = req.query;

  let result = [];
  if (category && TABLE_MAP[category]) {
    const tableName = TABLE_MAP[category];
    result = (tables[tableName] || []).map((r) => ({ ...r, tableName, category }));
  } else {
    result = Object.entries(TABLE_MAP).flatMap(([cat, tableName]) =>
      (tables[tableName] || []).map((r) => ({ ...r, tableName, category: cat }))
    );
  }

  if (activeOnly === 'true') {
    result = result.filter((m) => Number(m.status) === 1);
  }
  // Keep list order tied to creation time so status edits do not move records.
  result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return res.json(result);
});

router.post('/', authorizeRoles('admin'), (req, res) => {
  const { category, label, value, description, status } = req.body;
  const tableName = TABLE_MAP[category];
  if (!tableName || !label) {
    return res.status(400).json({ message: 'Valid master category and label are required' });
  }

  const db = readDb();
  const tables = ensureMasterTables(db);
  const now = new Date().toISOString();
  const prefix = tableName.slice(0, 3).toUpperCase();

  const newItem = {
    id: `${prefix}-${String(Date.now()).slice(-5)}`,
    category,
    tableName,
    label: label.trim(),
    value: (value || label).trim(),
    schemeCharge: Number(req.body.schemeCharge || 0),
    withoutSchemeCharge: Number(req.body.withoutSchemeCharge || 0),
    gstPercent: Number(req.body.gstPercent || 0),
    description: description || '',
    status: status === 0 || status === '0' || status === false ? 0 : 1,
    createdBy: req.user.name,
    createdAt: now,
    updatedBy: req.user.name,
    mtsUpdatedAt: now
  };

  tables[tableName] = tables[tableName] || [];
  tables[tableName].push(newItem);
  writeDb(db);
  return res.status(201).json(newItem);
});

router.put('/:id', authorizeRoles('admin'), (req, res) => {
  const db = readDb();
  const tables = ensureMasterTables(db);
  const now = new Date().toISOString();

  for (const [cat, tableName] of Object.entries(TABLE_MAP)) {
    const list = tables[tableName] || [];
    const idx = list.findIndex((m) => m.id === req.params.id);
    if (idx !== -1) {
      const nextStatus =
        req.body.status !== undefined
          ? Number(req.body.status) === 1 || req.body.status === true ? 1 : 0
          : list[idx].status;

      list[idx] = {
        ...list[idx],
        ...req.body,
        id: list[idx].id,
        category: cat,
        tableName,
        status: nextStatus,
        updatedBy: req.user.name,
        mtsUpdatedAt: now
      };
      writeDb(db);
      return res.json(list[idx]);
    }
  }

  return res.status(404).json({ message: 'Master record not found' });
});

router.delete('/:id', authorizeRoles('admin'), (req, res) => {
  const db = readDb();
  const tables = ensureMasterTables(db);

  for (const tableName of Object.values(TABLE_MAP)) {
    const list = tables[tableName] || [];
    const idx = list.findIndex((m) => m.id === req.params.id);
    if (idx !== -1) {
      list.splice(idx, 1);
      writeDb(db);
      return res.json({ message: 'Master record deleted' });
    }
  }

  return res.status(404).json({ message: 'Master record not found' });
});

module.exports = router;
