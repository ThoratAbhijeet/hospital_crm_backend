const express = require('express');
const bcrypt = require('bcryptjs');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// Accessible by Admin, Receptionist, Doctor for Assign-to-Doctor dropdown
router.get('/doctors', (req, res) => {
  const db = readDb();
  const doctors = (db.users || [])
    .filter((u) => u.role === 'doctor' && (u.active !== false && Number(u.status) !== 0))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .map(({ id, name, email, designation }) => ({ id, name, email, designation }));
  return res.json(doctors);
});

router.get('/', authorizeRoles('admin'), (req, res) => {
  const db = readDb();
  const safeUsers = db.users
    .map(({ password, ...rest }) => rest)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return res.json(safeUsers);
});

router.post('/', authorizeRoles('admin'), (req, res) => {
  const { name, email, password, role, designation, phone } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Name, email, password and role are required' });
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(409).json({ message: 'User with this email already exists' });
  }

  const newUser = {
    id: `USR-${String(db.users.length + 1).padStart(3, '0')}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    role,
    designation: designation || role,
    phone: phone || '',
    active: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  const { password: _, ...safeUser } = newUser;
  return res.status(201).json(safeUser);
});

router.put('/:id', authorizeRoles('admin'), (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { name, role, designation, phone, active, password } = req.body;
  if (name !== undefined) db.users[idx].name = name;
  if (role !== undefined) db.users[idx].role = role;
  if (designation !== undefined) db.users[idx].designation = designation;
  if (phone !== undefined) db.users[idx].phone = phone;
  if (active !== undefined) db.users[idx].active = active;
  if (password && password.length >= 6) {
    db.users[idx].password = bcrypt.hashSync(password, 10);
  }

  writeDb(db);
  const { password: _, ...safeUser } = db.users[idx];
  return res.json(safeUser);
});

router.delete('/:id', authorizeRoles('admin'), (req, res) => {
  const db = readDb();
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'Cannot delete currently logged-in admin' });
  }
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  db.users.splice(idx, 1);
  writeDb(db);
  return res.json({ message: 'User deleted successfully' });
});

module.exports = router;
