const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { sendAndLogEmail } = require('../utils/mailer');

const router = express.Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const db = readDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
  );

  if (!user || !user.active) {
    return res.status(401).json({ message: 'Invalid credentials or inactive account' });
  }

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    designation: user.designation
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

  return res.json({
    message: 'Login successful',
    token,
    user: payload
  });
});

router.get('/me', authenticateToken, (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  const { password, ...safeUser } = user;
  return res.json(safeUser);
});

router.post('/change-password', authenticateToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Valid current password and new password (min 6 chars) required' });
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!bcrypt.compareSync(currentPassword, db.users[idx].password)) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  db.users[idx].password = bcrypt.hashSync(newPassword, 10);
  writeDb(db);
  return res.json({ message: 'Password updated successfully' });
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required' });
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'No staff account found with this email address' });
  }

  const resetCode = String(Math.floor(100000 + Math.random() * 900000));
  db.users[idx].resetCode = resetCode;
  db.users[idx].resetCodeExpires = Date.now() + 15 * 60 * 1000;
  writeDb(db);

  await sendAndLogEmail({
    to: db.users[idx].email,
    subject: 'Hospital CRM - Password Reset Code',
    body: `Hello ${db.users[idx].name},\n\nYour password reset code is: ${resetCode}\nThis code expires in 15 minutes.`,
    sentBy: 'System Auth'
  });

  const isSmtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  return res.json({
    message: isSmtpConfigured
      ? 'Password reset code sent to your email.'
      : `Reset code generated (SMTP not configured, dev code: ${resetCode}).`,
    devResetCode: isSmtpConfigured ? undefined : resetCode
  });
});

router.post('/reset-password', (req, res) => {
  const { email, resetCode, newPassword } = req.body;
  if (!email || !resetCode || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Email, reset code, and new password (min 6 chars) are required' });
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  const user = db.users[idx];
  if (!user.resetCode || user.resetCode !== String(resetCode).trim() || Date.now() > (user.resetCodeExpires || 0)) {
    return res.status(400).json({ message: 'Invalid or expired reset code' });
  }

  db.users[idx].password = bcrypt.hashSync(newPassword, 10);
  delete db.users[idx].resetCode;
  delete db.users[idx].resetCodeExpires;
  writeDb(db);

  return res.json({ message: 'Password has been reset successfully. You can now log in.' });
});

module.exports = router;
