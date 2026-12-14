require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./src/routes/auth.routes');
const usersRoutes = require('./src/routes/users.routes');
const patientsRoutes = require('./src/routes/patients.routes');
const formsRoutes = require('./src/routes/forms.routes');
const mastersRoutes = require('./src/routes/masters.routes');
const mailRoutes = require('./src/routes/mail.routes');
const appointmentsRoutes = require('./src/routes/appointments.routes');
const billingRoutes = require('./src/routes/billing.routes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'MGDC Hospital CRM Backend',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/forms', formsRoutes);
app.use('/api/masters', mastersRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/billing', billingRoutes);

app.listen(PORT, () => {
  console.log(`MGDC Hospital CRM Backend running on http://localhost:${PORT}`);
});
