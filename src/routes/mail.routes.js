const express = require('express');
const nodemailer = require('nodemailer');
const { readDb, writeDb } = require('../data/store');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/logs', (req, res) => {
  const db = readDb();
  const logs = [...(db.emailLogs || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return res.json(logs);
});

router.post('/send', async (req, res) => {
  const { to, subject, body, uhid } = req.body;
  if (!to || !subject || !body) {
    return res.status(400).json({ message: 'Recipient email, subject, and body are required' });
  }

  let status = 'Logged (SMTP not configured)';
  let mode = 'sandbox';

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        html: `<div style="font-family:Poppins,Arial,sans-serif;padding:16px;border:1px solid #e5e7eb;border-radius:8px;">
          <h3 style="color:#222950;margin-top:0;">MGDC Hospital CRM — Aishh Aura</h3>
          <p>${String(body).replace(/\n/g, '<br>')}</p>
          <hr style="border:none;border-top:1px solid #eee;">
          <small style="color:#6b7280;">Madanlal Gupta Dialysis Center, Karla, Maharashtra</small>
        </div>`
      });
      status = 'Sent via SMTP';
      mode = 'smtp';
    } catch (err) {
      return res.status(500).json({ message: 'SMTP send failed: ' + err.message });
    }
  }

  const db = readDb();
  if (!Array.isArray(db.emailLogs)) db.emailLogs = [];
  const logEntry = {
    id: `EML-${String(Date.now()).slice(-6)}`,
    recipientEmail: to,
    subject,
    messageBody: body,
    uhid: uhid || null,
    sentBy: req.user.name,
    status,
    createdAt: new Date().toISOString()
  };
  db.emailLogs.unshift(logEntry);
  writeDb(db);

  return res.json({ message: `Email ${mode === 'smtp' ? 'sent' : 'logged (configure SMTP in .env for live delivery)'}`, log: logEntry });
});

module.exports = router;
