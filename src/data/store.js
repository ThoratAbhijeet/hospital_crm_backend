const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'db.json');

function createSeedData() {
  const passwordHash = bcrypt.hashSync('123456', 10);
  const now = new Date().toISOString();

  return {
    users: [
      {
        id: 'USR-001',
        name: 'Rajesh Kulkarni',
        email: 'admin@mgdc.in',
        password: passwordHash,
        role: 'admin',
        designation: 'Centre Manager',
        phone: '9822011223',
        active: true,
        createdAt: now
      },
      {
        id: 'USR-002',
        name: 'Dr. Priya Deshmukh',
        email: 'doctor@mgdc.in',
        password: passwordHash,
        role: 'doctor',
        designation: 'Consultant Nephrologist',
        phone: '9822044556',
        active: true,
        createdAt: now
      },
      {
        id: 'USR-003',
        name: 'Sneha Patil',
        email: 'reception@mgdc.in',
        password: passwordHash,
        role: 'receptionist',
        designation: 'Front Office Executive',
        phone: '9822077889',
        active: true,
        createdAt: now
      }
    ],
    patients: [
      {
        uhid: 'MGDC-2026-001',
        fullName: 'Ramesh Shankar Joshi',
        ageDob: '58 / 1968-04-12',
        gender: 'Male',
        address: 'Karla Phata, Tal. Maval, Pune, Maharashtra',
        mobileNumber: '9823112233',
        emergencyContactNameRelation: 'Sunita Joshi (Wife)',
        emergencyContactNumber: '9823112234',
        idTypeNumber: 'Aadhaar - XXXX-XXXX-4512',
        payerCategory: 'PMJAY',
        referringPhysician: 'Dr. S. V. Kulkarni',
        dateOfRegistration: '2026-12-01',
        vascularAccessType: 'AVF',
        accessSite: 'Left Radiocephalic',
        status: 'Active',
        createdAt: '2026-12-01T09:30:00.000Z'
      },
      {
        uhid: 'MGDC-2026-002',
        fullName: 'Meena Ashok Pawar',
        ageDob: '52 / 1974-08-22',
        gender: 'Female',
        address: 'Lonavala Bazaar, Pune, Maharashtra',
        mobileNumber: '9765443322',
        emergencyContactNameRelation: 'Ashok Pawar (Husband)',
        emergencyContactNumber: '9765443321',
        idTypeNumber: 'Aadhaar - XXXX-XXXX-7890',
        payerCategory: 'Self-pay',
        referringPhysician: 'Dr. Priya Deshmukh',
        dateOfRegistration: '2026-12-03',
        vascularAccessType: 'CVC',
        accessSite: 'Right Internal Jugular',
        status: 'Active',
        createdAt: '2026-12-03T10:15:00.000Z'
      },
      {
        uhid: 'MGDC-2026-003',
        fullName: 'Vilas Ganpat Shinde',
        ageDob: '64 / 1962-01-15',
        gender: 'Male',
        address: 'Kamshet, Tal. Maval, Pune, Maharashtra',
        mobileNumber: '9922334455',
        emergencyContactNameRelation: 'Rohit Shinde (Son)',
        emergencyContactNumber: '9922334456',
        idTypeNumber: 'CGHS - 882910',
        payerCategory: 'CGHS',
        referringPhysician: 'Dr. A. K. Gokhale',
        dateOfRegistration: '2026-12-05',
        vascularAccessType: 'AVG',
        accessSite: 'Left Brachiocephalic',
        status: 'Active',
        createdAt: '2026-12-05T11:00:00.000Z'
      }
    ],
    forms: {
      mgdc01: [
        {
          id: 'F01-001',
          formCode: 'FORM-MGDC-01',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          dateOfRegistration: '2026-12-01',
          referringPhysician: 'Dr. S. V. Kulkarni',
          fullName: 'Ramesh Shankar Joshi',
          ageDob: '58 / 1968-04-12',
          gender: 'Male',
          address: 'Karla Phata, Tal. Maval, Pune, Maharashtra',
          mobileNumber: '9823112233',
          emergencyContactNameRelation: 'Sunita Joshi (Wife)',
          emergencyContactNumber: '9823112234',
          idTypeNumber: 'Aadhaar - XXXX-XXXX-4512',
          payerCategory: 'PMJAY',
          presentingComplaint: 'Generalized weakness, pedal edema, decreased urine output',
          historyOfPresentingIllness: 'Known CKD Stage 5 on maintenance hemodialysis 3x/week for 1 year',
          knownComorbidities: 'Diabetes, Hypertension',
          currentMedications: 'Tab. Amlodipine 5mg OD, Inj. Erythropoietin 4000 IU SC',
          knownAllergies: 'No known drug allergies',
          vascularAccessType: 'AVF',
          accessSite: 'Left Radiocephalic',
          financialCounsellingDone: true,
          insurancePmjayCghsVerified: true,
          financialNotApplicable: false,
          frontOfficeSignature: 'Sneha Patil (2026-12-01)',
          centreManagerSignature: 'Rajesh Kulkarni (2026-12-01)',
          status: 'Verified',
          createdBy: 'Sneha Patil',
          createdAt: '2026-12-01T09:30:00.000Z'
        }
      ],
      mgdc02: [
        {
          id: 'F02-001',
          formCode: 'FORM-MGDC-02',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          dateOfAssessment: '2026-12-01',
          assessedBy: 'Dr. Priya Deshmukh',
          causeOfRenalFailure: 'Diabetic Nephropathy',
          durationOfIllness: '6 years',
          priorDialysisHistory: 'Maintenance HD since Dec 2025 at Pune',
          comorbidities: 'Type 2 Diabetes Mellitus, Hypertension',
          currentMedications: 'Amlodipine 5mg, Metoprolol 25mg, Sevelamer 400mg',
          psychosocialFactors: 'Lives with wife and son; good family support',
          dryWeight: '62.5 kg',
          currentWeight: '65.0 kg',
          height: '168 cm',
          bpPulse: '150/90 mmHg / 82 bpm',
          generalExaminationFindings: 'Mild pallor, bilateral pedal edema +',
          vascularAccessAssessment: 'Left AVF thrill and bruit present, good flow',
          systemicExamination: 'CVS: S1 S2 normal; RS: Bilateral air entry clear',
          baselineInvestigations: [
            { investigation: 'Hemoglobin (Hb)', result: '9.8 g/dL', date: '2026-12-01' },
            { investigation: 'Serum Creatinine', result: '7.4 mg/dL', date: '2026-12-01' },
            { investigation: 'Serum Potassium', result: '5.1 mEq/L', date: '2026-12-01' }
          ],
          dialysisPrescription: '3x/week | 4 hrs | F6 Dialyzer | Qb 300 mL/min | UF Target 2.5 L',
          dietaryAdvice: 'Low potassium, low sodium, fluid restriction 1L/day, high biological value protein',
          referralsPlanned: 'Ophthalmology review for diabetic retinopathy',
          nephrologistSignature: 'Dr. Priya Deshmukh (2026-12-01)',
          status: 'Completed',
          createdBy: 'Dr. Priya Deshmukh',
          createdAt: '2026-12-01T11:00:00.000Z'
        }
      ],
      mgdc03: [
        {
          id: 'F03-001',
          formCode: 'FORM-MGDC-03',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          date: '2026-12-08',
          machineId: 'HD-MCH-02',
          dialyzerLotBatch: 'FX60-LOT-9921',
          sessionStartTime: '08:30',
          machineDisinfected: true,
          internalDisinfectionCompleted: true,
          roWaterQualityWithinRange: true,
          dialysateConcentrateConnected: true,
          bloodLinesPrimed: true,
          alarmSystemsTested: true,
          emergencyEquipmentAccessible: true,
          patientIdentityVerified: true,
          preDialysisWeightRecorded: true,
          preDialysisVitalsRecorded: true,
          vascularAccessInspected: true,
          fallRiskScreeningCompleted: true,
          patientInformedOfPlan: true,
          weightKg: '64.8',
          bp: '146/88',
          pulse: '80',
          spo2Temp: '98% / 98.4 F',
          interdialyticWeightGain: '2.3 kg',
          dryWeightTarget: '62.5 kg',
          dutyTechnicianSignature: 'Amol Jadhav',
          staffNurseSignature: 'Kavita More',
          status: 'Completed',
          createdBy: 'Sneha Patil',
          createdAt: '2026-12-08T08:25:00.000Z'
        }
      ],
      mgdc04: [
        {
          id: 'F04-001',
          formCode: 'FORM-MGDC-04',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          date: '2026-12-08',
          dialyzerType: 'Fresenius FX60',
          accessType: 'AVF (Left Radiocephalic)',
          bloodFlowQb: '300 mL/min',
          dialysateFlowQd: '500 mL/min',
          ufTargetL: '2.3',
          sessionDurationHrs: '4.0',
          anticoagulantDose: 'Heparin 2000 IU bolus + 1000 IU/hr',
          monitoringRows: [
            { time: '08:30', bp: '146/88', pulse: '80', ufRate: '0.6 L/hr', venousPressure: '140', arterialPressure: '-130', symptomsRemarks: 'Session started smoothly', initials: 'KM' },
            { time: '09:30', bp: '140/84', pulse: '78', ufRate: '0.6 L/hr', venousPressure: '145', arterialPressure: '-135', symptomsRemarks: 'Comfortable, no complaints', initials: 'KM' },
            { time: '10:30', bp: '136/82', pulse: '76', ufRate: '0.6 L/hr', venousPressure: '142', arterialPressure: '-132', symptomsRemarks: 'Vitals stable', initials: 'KM' },
            { time: '11:30', bp: '132/80', pulse: '78', ufRate: '0.5 L/hr', venousPressure: '138', arterialPressure: '-128', symptomsRemarks: 'No cramps', initials: 'KM' }
          ],
          postDialysisWeight: '62.6 kg',
          postDialysisBp: '130/80 mmHg',
          postDialysisPulse: '76 bpm',
          totalUfAchieved: '2.2 L',
          complicationsDuringSession: 'None',
          accessSitePostSessionStatus: 'Intact, hemostasis achieved',
          staffNurseSignatureTimeOff: 'Kavita More | 12:30',
          physicianCountersignature: '',
          status: 'Completed',
          createdBy: 'Dr. Priya Deshmukh',
          createdAt: '2026-12-08T12:35:00.000Z'
        }
      ],
      mgdc05: [
        {
          id: 'F05-001',
          formCode: 'FORM-MGDC-05',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          date: '2026-12-08',
          treatmentGiven: '4-hour Maintenance Hemodialysis via Left AVF, UF 2.2 L achieved',
          vitalsAtDischarge: '130/80 mmHg | 76 bpm | 98.2 F',
          medicationChanges: 'Continue same antihypertensives',
          dietFluidAdvice: 'Fluid intake max 1000 mL/day; avoid banana, coconut water',
          dischargeInstructionsExplained: true,
          writtenInstructionsProvided: true,
          warningSignsExplained: true,
          emergencyContactProvided: true,
          nextDialysisDateTime: '2026-12-10 08:30 AM',
          nextPhysicianReviewDate: '2026-12-15',
          medicalOfficerNurseSignature: 'Dr. Priya Deshmukh',
          patientAttendantAcknowledgement: 'Ramesh Joshi',
          status: 'Completed',
          createdBy: 'Dr. Priya Deshmukh',
          createdAt: '2026-12-08T12:45:00.000Z'
        }
      ],
      mgdc06: [
        {
          id: 'F06-001',
          formCode: 'FORM-MGDC-06',
          uhid: 'MGDC-2026-001',
          patientName: 'Ramesh Shankar Joshi',
          date: '2026-12-08',
          newSymptomsHospitalisation: 'No hospitalisation in past month; mild fatigue post-session',
          interdialyticWeightGainTrend: 'Average 2.0 - 2.4 kg between sessions',
          vascularAccessStatus: 'Left AVF functioning well, good thrill',
          investigationTrends: [
            { parameter: 'Hemoglobin (g/dL)', thisMonth: '9.8', lastMonth: '9.2', trend: 'Improving' },
            { parameter: 'Serum Potassium (mEq/L)', thisMonth: '5.1', lastMonth: '5.4', trend: 'Improving' },
            { parameter: 'Serum Creatinine (mg/dL)', thisMonth: '7.4', lastMonth: '7.8', trend: 'Stable' }
          ],
          dialysisPrescriptionChange: 'No change; continue 3x/week 4 hrs',
          medicationChange: 'Continue Erythropoietin 4000 IU twice weekly',
          dietaryAdviceUpdate: 'Reinforced low-potassium diet',
          referralFollowUpPlanned: 'Routine monthly labs in Jan 2027',
          nephrologistSignatureDate: 'Dr. Priya Deshmukh (2026-12-08)',
          status: 'Completed',
          createdBy: 'Dr. Priya Deshmukh',
          createdAt: '2026-12-08T13:00:00.000Z'
        }
      ]
    }
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { readDb, writeDb };
