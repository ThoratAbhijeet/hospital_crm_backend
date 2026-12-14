const express = require('express');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

const DEFAULT_BILLS = [
  {
    id: 'BIL-001',
    billNumber: 'MGDC-BILL-001',
    uhid: 'MGDC-2026-001',
    patientName: 'Ramesh Shankar Joshi',
    appointmentId: 'APT-001',
    payerCategory: 'PMJAY',
    rateType: 'Scheme',
    items: [
      { serviceName: 'Hemodialysis Session (4 hrs)', qty: 1, rate: 1500, gstPercent: 0, gstAmount: 0, total: 1500 },
      { serviceName: 'Dialyzer & Tubing Kit (FX60)', qty: 1, rate: 800, gstPercent: 5, gstAmount: 40, total: 840 }
    ],
    subtotal: 2300,
    discountPercent: 0,
    discountAmount: 0,
    gstAmount: 40,
    netAmount: 2340,
    paidAmount: 2340,
    paymentMode: 'PMJAY / Scheme',
    billDate: '2026-12-08',
    notes: 'Settled under PMJAY scheme',
    status: 1,
    createdBy: 'Sneha Patil',
    createdAt: '2026-12-08T13:00:00.000Z',
    mtsUpdatedAt: '2026-12-08T13:00:00.000Z'
  }
];

function ensureBills(db) {
  if (!Array.isArray(db.bills)) {
    db.bills = [...DEFAULT_BILLS];
    writeDb(db);
  }
  return db.bills;
}

router.get('/', (req, res) => {
  const db = readDb();
  let list = ensureBills(db);
  const { q, paymentMode, fromDate, toDate } = req.query;

  if (q) {
    const query = String(q).trim().toLowerCase();
    list = list.filter(
      (b) =>
        (b.billNumber || '').toLowerCase().includes(query) ||
        (b.uhid || '').toLowerCase().includes(query) ||
        (b.patientName || '').toLowerCase().includes(query)
    );
  }
  if (paymentMode) {
    list = list.filter((b) => b.paymentMode === paymentMode);
  }
  if (fromDate) {
    list = list.filter((b) => (b.billDate || '') >= fromDate);
  }
  if (toDate) {
    list = list.filter((b) => (b.billDate || '') <= toDate);
  }

  list = [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return res.json(list);
});

router.post('/', (req, res) => {
  const db = readDb();
  const list = ensureBills(db);
  const payload = req.body || {};

  const items = Array.isArray(payload.items) ? payload.items : [];
  const subtotal = Number(payload.subtotal || items.reduce((s, i) => s + Number(i.rate || 0) * Number(i.qty || 1), 0));
  const discountPercent = Number(payload.discountPercent || 0);
  const discountAmount = Number(
    payload.discountAmount !== undefined ? payload.discountAmount : (subtotal * discountPercent) / 100
  );
  const gstAmount = Number(
    payload.gstAmount !== undefined
      ? payload.gstAmount
      : items.reduce((s, i) => s + ((Number(i.rate || 0) * Number(i.qty || 1)) * Number(i.gstPercent || 0)) / 100, 0)
  );
  const netAmount = Math.max(0, Number((subtotal - discountAmount + gstAmount).toFixed(2)));
  const now = new Date().toISOString();

  const newBill = {
    id: `BIL-${String(Date.now()).slice(-5)}`,
    billNumber: payload.billNumber || `MGDC-BILL-${String(list.length + 1).padStart(3, '0')}`,
    uhid: payload.uhid || '',
    patientName: payload.patientName || 'Walk-in Patient',
    appointmentId: payload.appointmentId || '',
    payerCategory: payload.payerCategory || 'Self-pay',
    rateType: payload.rateType || 'Without Scheme',
    items,
    subtotal: Number(subtotal.toFixed(2)),
    discountPercent,
    discountAmount: Number(discountAmount.toFixed(2)),
    gstAmount: Number(gstAmount.toFixed(2)),
    netAmount,
    paidAmount: Number(payload.paidAmount !== undefined ? payload.paidAmount : netAmount),
    paymentMode: payload.paymentMode || 'Cash',
    billDate: payload.billDate || now.slice(0, 10),
    notes: payload.notes || '',
    status: 1,
    createdBy: req.user.name,
    createdAt: now,
    updatedBy: req.user.name,
    mtsUpdatedAt: now
  };

  list.unshift(newBill);
  db.bills = list;
  writeDb(db);
  return res.status(201).json(newBill);
});

router.delete('/:id', authorizeRoles('admin', 'receptionist'), (req, res) => {
  const db = readDb();
  const list = ensureBills(db);
  const idx = list.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Bill not found' });
  list.splice(idx, 1);
  db.bills = list;
  writeDb(db);
  return res.json({ message: 'Bill deleted' });
});

module.exports = router;
