const nodemailer = require('nodemailer');
const { readDb, writeDb } = require('../data/store');

async function sendAndLogEmail({ to, subject, body, uhid = null, sentBy = 'System' }) {
  if (!to) return null;

  let status = 'Logged (SMTP not configured)';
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
          <h3 style="color:#222950;margin-top:0;">Hospital CRM Notification</h3>
          <p>${String(body).replace(/\n/g, '<br>')}</p>
          <hr style="border:none;border-top:1px solid #eee;">
          <small style="color:#6b7280;">Hospital Dialysis CRM</small>
        </div>`
      });
      status = 'Sent via SMTP';
    } catch (err) {
      status = `SMTP Error: ${err.message}`;
    }
  }

  const db = readDb();
  if (!Array.isArray(db.emailLogs)) db.emailLogs = [];
  const logEntry = {
    id: `EML-${String(Date.now()).slice(-6)}-${Math.floor(Math.random() * 100)}`,
    recipientEmail: to,
    subject,
    messageBody: body,
    uhid,
    sentBy,
    status,
    createdAt: new Date().toISOString()
  };
  db.emailLogs.unshift(logEntry);
  writeDb(db);
  return logEntry;
}

module.exports = { sendAndLogEmail };
