-- ============================================================================
-- MGDC Hospital CRM - Complete Normalized MySQL Database
-- Separate Master Tables + Audit Columns (created_by, mts_updated_at, status 1/0)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `hospital_crm_mgdc`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `hospital_crm_mgdc`;

DROP TABLE IF EXISTS `email_notification_logs`;
DROP TABLE IF EXISTS `dialysis_bills`;
DROP TABLE IF EXISTS `patient_appointments`;
DROP TABLE IF EXISTS `monthly_reassessment_reviews`;
DROP TABLE IF EXISTS `post_dialysis_discharge_summaries`;
DROP TABLE IF EXISTS `dialysis_session_monitoring_charts`;
DROP TABLE IF EXISTS `pre_dialysis_safety_checklists`;
DROP TABLE IF EXISTS `initial_nephrology_assessments`;
DROP TABLE IF EXISTS `patient_registration_intakes`;
DROP TABLE IF EXISTS `patients`;
DROP TABLE IF EXISTS `service_master`;
DROP TABLE IF EXISTS `appointment_source_master`;
DROP TABLE IF EXISTS `investigation_parameter_master`;
DROP TABLE IF EXISTS `dialysis_machine_master`;
DROP TABLE IF EXISTS `dialyzer_type_master`;
DROP TABLE IF EXISTS `vascular_access_master`;
DROP TABLE IF EXISTS `payer_category_master`;
DROP TABLE IF EXISTS `master_lookup_options`;
DROP TABLE IF EXISTS `staff_users`;

-- ----------------------------------------------------------------------------
-- 1. Staff & User Accounts
-- ----------------------------------------------------------------------------
CREATE TABLE `staff_users` (
  `id` VARCHAR(20) NOT NULL PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'doctor', 'receptionist', 'nurse', 'technician') NOT NULL DEFAULT 'receptionist',
  `designation` VARCHAR(120) DEFAULT NULL,
  `phone` VARCHAR(25) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'System',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Separate Master Tables (status: 1=Active, 0=Deactive, created_by, mts_updated_at)
-- ----------------------------------------------------------------------------
CREATE TABLE `payer_category_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `vascular_access_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `dialyzer_type_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `dialysis_machine_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `investigation_parameter_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `appointment_source_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(120) NOT NULL,
  `value` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `service_master` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `label` VARCHAR(150) NOT NULL,
  `value` VARCHAR(150) NOT NULL,
  `scheme_charge` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `without_scheme_charge` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `gst_percent` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Rajesh Kulkarni',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Patients Master Directory (Indexed by UHID)
-- ----------------------------------------------------------------------------
CREATE TABLE `patients` (
  `uhid` VARCHAR(40) NOT NULL PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `age_dob` VARCHAR(50) DEFAULT NULL,
  `gender` VARCHAR(20) DEFAULT 'Male',
  `address` TEXT DEFAULT NULL,
  `mobile_number` VARCHAR(25) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `emergency_contact_name_relation` VARCHAR(150) DEFAULT NULL,
  `emergency_contact_number` VARCHAR(25) DEFAULT NULL,
  `id_type_number` VARCHAR(100) DEFAULT NULL,
  `payer_category` VARCHAR(50) DEFAULT 'Self-pay',
  `referring_physician` VARCHAR(120) DEFAULT NULL,
  `date_of_registration` DATE DEFAULT NULL,
  `vascular_access_type` VARCHAR(40) DEFAULT 'AVF',
  `access_site` VARCHAR(120) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Sneha Patil',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Patient Appointments & Dialysis Visit Flow
-- ----------------------------------------------------------------------------
CREATE TABLE `patient_appointments` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `patient_type` ENUM('New', 'Old') NOT NULL DEFAULT 'New',
  `uhid` VARCHAR(40) DEFAULT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `mobile_number` VARCHAR(25) NOT NULL,
  `source` VARCHAR(60) NOT NULL,
  `source_details` VARCHAR(150) DEFAULT NULL,
  `visit_purpose` VARCHAR(120) DEFAULT 'Maintenance Hemodialysis',
  `assigned_doctor` VARCHAR(120) DEFAULT NULL,
  `appointment_date_time` DATETIME NOT NULL,
  `step_status` ENUM('Booked', 'Checked-In', 'Intake Completed', 'Pre-Dialysis Ready', 'In Session', 'Assessment Done', 'Session Recorded', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Booked',
  `notes` TEXT DEFAULT NULL,
  `service_name` VARCHAR(150) DEFAULT NULL,
  `initial_charge` DECIMAL(10,2) DEFAULT 0.00,
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) NOT NULL DEFAULT 'Sneha Patil',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Patient Registration & Intake Records
-- ----------------------------------------------------------------------------
CREATE TABLE `patient_registration_intakes` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-01',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `date_of_registration` DATE DEFAULT NULL,
  `referring_physician` VARCHAR(120) DEFAULT NULL,
  `age_dob` VARCHAR(50) DEFAULT NULL,
  `gender` VARCHAR(20) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `mobile_number` VARCHAR(25) DEFAULT NULL,
  `emergency_contact_name_relation` VARCHAR(150) DEFAULT NULL,
  `emergency_contact_number` VARCHAR(25) DEFAULT NULL,
  `id_type_number` VARCHAR(100) DEFAULT NULL,
  `payer_category` VARCHAR(50) DEFAULT NULL,
  `presenting_complaint` TEXT DEFAULT NULL,
  `history_of_presenting_illness` TEXT DEFAULT NULL,
  `known_comorbidities` VARCHAR(255) DEFAULT NULL,
  `current_medications` TEXT DEFAULT NULL,
  `known_allergies` VARCHAR(255) DEFAULT NULL,
  `vascular_access_type` VARCHAR(40) DEFAULT NULL,
  `access_site` VARCHAR(120) DEFAULT NULL,
  `financial_counselling_done` TINYINT(1) DEFAULT 0,
  `insurance_pmjay_cghs_verified` TINYINT(1) DEFAULT 0,
  `financial_not_applicable` TINYINT(1) DEFAULT 0,
  `front_office_signature` VARCHAR(150) DEFAULT NULL,
  `centre_manager_signature` VARCHAR(150) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_intake_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Initial Nephrology Assessment Records
-- ----------------------------------------------------------------------------
CREATE TABLE `initial_nephrology_assessments` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-02',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `date_of_assessment` DATE DEFAULT NULL,
  `assessed_by` VARCHAR(120) DEFAULT NULL,
  `cause_of_renal_failure` VARCHAR(255) DEFAULT NULL,
  `duration_of_illness` VARCHAR(100) DEFAULT NULL,
  `prior_dialysis_history` TEXT DEFAULT NULL,
  `comorbidities` VARCHAR(255) DEFAULT NULL,
  `current_medications` TEXT DEFAULT NULL,
  `psychosocial_factors` TEXT DEFAULT NULL,
  `dry_weight` VARCHAR(40) DEFAULT NULL,
  `current_weight` VARCHAR(40) DEFAULT NULL,
  `height` VARCHAR(40) DEFAULT NULL,
  `bp_pulse` VARCHAR(80) DEFAULT NULL,
  `general_examination_findings` TEXT DEFAULT NULL,
  `vascular_access_assessment` TEXT DEFAULT NULL,
  `systemic_examination` TEXT DEFAULT NULL,
  `baseline_investigations` JSON DEFAULT NULL,
  `dialysis_prescription` TEXT DEFAULT NULL,
  `dietary_advice` TEXT DEFAULT NULL,
  `referrals_planned` TEXT DEFAULT NULL,
  `nephrologist_signature` VARCHAR(150) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_assessment_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Pre-Dialysis Machine & Patient Safety Checklists
-- ----------------------------------------------------------------------------
CREATE TABLE `pre_dialysis_safety_checklists` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-03',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `session_date` DATE DEFAULT NULL,
  `machine_id` VARCHAR(60) DEFAULT NULL,
  `dialyzer_lot_batch` VARCHAR(80) DEFAULT NULL,
  `session_start_time` VARCHAR(20) DEFAULT NULL,
  `machine_disinfected` TINYINT(1) DEFAULT 0,
  `internal_disinfection_completed` TINYINT(1) DEFAULT 0,
  `ro_water_quality_within_range` TINYINT(1) DEFAULT 0,
  `dialysate_concentrate_connected` TINYINT(1) DEFAULT 0,
  `blood_lines_primed` TINYINT(1) DEFAULT 0,
  `alarm_systems_tested` TINYINT(1) DEFAULT 0,
  `emergency_equipment_accessible` TINYINT(1) DEFAULT 0,
  `patient_identity_verified` TINYINT(1) DEFAULT 0,
  `pre_dialysis_weight_recorded` TINYINT(1) DEFAULT 0,
  `pre_dialysis_vitals_recorded` TINYINT(1) DEFAULT 0,
  `vascular_access_inspected` TINYINT(1) DEFAULT 0,
  `fall_risk_screening_completed` TINYINT(1) DEFAULT 0,
  `patient_informed_of_plan` TINYINT(1) DEFAULT 0,
  `weight_kg` VARCHAR(30) DEFAULT NULL,
  `bp` VARCHAR(40) DEFAULT NULL,
  `pulse` VARCHAR(30) DEFAULT NULL,
  `spo2_temp` VARCHAR(60) DEFAULT NULL,
  `interdialytic_weight_gain` VARCHAR(40) DEFAULT NULL,
  `dry_weight_target` VARCHAR(40) DEFAULT NULL,
  `duty_technician_signature` VARCHAR(120) DEFAULT NULL,
  `staff_nurse_signature` VARCHAR(120) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_checklist_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. Dialysis Session Monitoring Charts
-- ----------------------------------------------------------------------------
CREATE TABLE `dialysis_session_monitoring_charts` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-04',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `session_date` DATE DEFAULT NULL,
  `dialyzer_type` VARCHAR(80) DEFAULT NULL,
  `access_type` VARCHAR(80) DEFAULT NULL,
  `blood_flow_qb` VARCHAR(40) DEFAULT NULL,
  `dialysate_flow_qd` VARCHAR(40) DEFAULT NULL,
  `uf_target_l` VARCHAR(30) DEFAULT NULL,
  `session_duration_hrs` VARCHAR(30) DEFAULT NULL,
  `anticoagulant_dose` VARCHAR(120) DEFAULT NULL,
  `monitoring_rows` JSON DEFAULT NULL,
  `post_dialysis_weight` VARCHAR(40) DEFAULT NULL,
  `post_dialysis_bp` VARCHAR(40) DEFAULT NULL,
  `post_dialysis_pulse` VARCHAR(40) DEFAULT NULL,
  `total_uf_achieved` VARCHAR(40) DEFAULT NULL,
  `complications_during_session` TEXT DEFAULT NULL,
  `access_site_post_session_status` VARCHAR(255) DEFAULT NULL,
  `staff_nurse_signature_time_off` VARCHAR(150) DEFAULT NULL,
  `physician_countersignature` VARCHAR(150) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_session_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. Post-Dialysis Discharge & Session Summaries
-- ----------------------------------------------------------------------------
CREATE TABLE `post_dialysis_discharge_summaries` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-05',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `discharge_date` DATE DEFAULT NULL,
  `treatment_given` TEXT DEFAULT NULL,
  `vitals_at_discharge` VARCHAR(120) DEFAULT NULL,
  `medication_changes` TEXT DEFAULT NULL,
  `diet_fluid_advice` TEXT DEFAULT NULL,
  `discharge_instructions_explained` TINYINT(1) DEFAULT 0,
  `written_instructions_provided` TINYINT(1) DEFAULT 0,
  `warning_signs_explained` TINYINT(1) DEFAULT 0,
  `emergency_contact_provided` TINYINT(1) DEFAULT 0,
  `next_dialysis_date_time` VARCHAR(80) DEFAULT NULL,
  `next_physician_review_date` DATE DEFAULT NULL,
  `medical_officer_nurse_signature` VARCHAR(150) DEFAULT NULL,
  `patient_attendant_acknowledgement` VARCHAR(150) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_discharge_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. Monthly Comprehensive Reassessment Reviews
-- ----------------------------------------------------------------------------
CREATE TABLE `monthly_reassessment_reviews` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `form_code` VARCHAR(20) NOT NULL DEFAULT 'FORM-MGDC-06',
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `reassessment_date` DATE DEFAULT NULL,
  `new_symptoms_hospitalisation` TEXT DEFAULT NULL,
  `interdialytic_weight_gain_trend` VARCHAR(150) DEFAULT NULL,
  `vascular_access_status` VARCHAR(255) DEFAULT NULL,
  `investigation_trends` JSON DEFAULT NULL,
  `dialysis_prescription_change` TEXT DEFAULT NULL,
  `medication_change` TEXT DEFAULT NULL,
  `dietary_advice_update` TEXT DEFAULT NULL,
  `referral_follow_up_planned` TEXT DEFAULT NULL,
  `nephrologist_signature_date` VARCHAR(150) DEFAULT NULL,
  `workflow_status` VARCHAR(40) DEFAULT 'Completed',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 0=Deactive',
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_reassessment_patient` FOREIGN KEY (`uhid`) REFERENCES `patients`(`uhid`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. Dialysis Bills & Invoices
-- ----------------------------------------------------------------------------
CREATE TABLE `dialysis_bills` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `bill_number` VARCHAR(40) NOT NULL,
  `uhid` VARCHAR(40) NOT NULL,
  `patient_name` VARCHAR(150) NOT NULL,
  `appointment_id` VARCHAR(30) DEFAULT NULL,
  `payer_category` VARCHAR(50) DEFAULT 'Self-pay',
  `rate_type` ENUM('Scheme', 'Without Scheme') NOT NULL DEFAULT 'Without Scheme',
  `items_json` JSON DEFAULT NULL,
  `subtotal` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `discount_percent` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `gst_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `net_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `paid_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `payment_mode` VARCHAR(50) DEFAULT 'Cash',
  `bill_date` DATE DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` VARCHAR(120) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` VARCHAR(120) DEFAULT NULL,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. Email Notification Logs
-- ----------------------------------------------------------------------------
CREATE TABLE `email_notification_logs` (
  `id` VARCHAR(30) NOT NULL PRIMARY KEY,
  `recipient_email` VARCHAR(150) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message_body` TEXT DEFAULT NULL,
  `uhid` VARCHAR(40) DEFAULT NULL,
  `created_by` VARCHAR(120) DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `mts_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================================
-- SEED DATA
-- ============================================================================
INSERT INTO `staff_users` (`id`, `name`, `email`, `password`, `role`, `designation`, `phone`, `status`, `created_by`) VALUES
('USR-001', 'Rajesh Kulkarni', 'admin@mgdc.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', 'Centre Manager', '9822011223', 1, 'System'),
('USR-002', 'Dr. Priya Deshmukh', 'doctor@mgdc.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'Consultant Nephrologist', '9822044556', 1, 'Rajesh Kulkarni'),
('USR-003', 'Sneha Patil', 'reception@mgdc.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'receptionist', 'Front Office Executive', '9822077889', 1, 'Rajesh Kulkarni');

INSERT INTO `payer_category_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('PAY-001', 'Self-pay', 'Self-pay', 'Direct patient payment', 1, 'Rajesh Kulkarni'),
('PAY-002', 'PMJAY', 'PMJAY', 'Mahatma Jyotirao Phule / PMJAY Scheme', 1, 'Rajesh Kulkarni'),
('PAY-003', 'CGHS', 'CGHS', 'Central Government Health Scheme', 1, 'Rajesh Kulkarni'),
('PAY-004', 'ESIC', 'ESIC', 'Employees State Insurance Corporation', 1, 'Rajesh Kulkarni'),
('PAY-005', 'Insurance', 'Insurance', 'Private Mediclaim / TPA', 1, 'Rajesh Kulkarni');

INSERT INTO `vascular_access_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('ACC-001', 'AVF', 'AVF', 'Arteriovenous Fistula', 1, 'Rajesh Kulkarni'),
('ACC-002', 'AVG', 'AVG', 'Arteriovenous Graft', 1, 'Rajesh Kulkarni'),
('ACC-003', 'CVC', 'CVC', 'Central Venous Catheter', 1, 'Rajesh Kulkarni');

INSERT INTO `dialyzer_type_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('DIA-001', 'Fresenius FX60', 'Fresenius FX60', 'High-flux polysulfone dialyzer', 1, 'Rajesh Kulkarni'),
('DIA-002', 'Fresenius F6', 'Fresenius F6', 'Low-flux standard dialyzer', 1, 'Rajesh Kulkarni');

INSERT INTO `dialysis_machine_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('MCH-001', 'HD-MCH-01', 'HD-MCH-01', 'Bay 1 Hemodialysis Machine', 1, 'Rajesh Kulkarni'),
('MCH-002', 'HD-MCH-02', 'HD-MCH-02', 'Bay 2 Hemodialysis Machine', 1, 'Rajesh Kulkarni');

INSERT INTO `investigation_parameter_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('INV-001', 'Hemoglobin (Hb)', 'Hemoglobin (Hb)', 'g/dL', 1, 'Rajesh Kulkarni'),
('INV-002', 'Serum Creatinine', 'Serum Creatinine', 'mg/dL', 1, 'Rajesh Kulkarni'),
('INV-003', 'Serum Potassium', 'Serum Potassium', 'mEq/L', 1, 'Rajesh Kulkarni');

INSERT INTO `appointment_source_master` (`id`, `label`, `value`, `description`, `status`, `created_by`) VALUES
('SRC-001', 'Phone Call', 'Phone Call', 'Booked via inbound phone call', 1, 'Rajesh Kulkarni'),
('SRC-002', 'Walk-in', 'Walk-in', 'Direct front-desk visit', 1, 'Rajesh Kulkarni'),
('SRC-003', 'WhatsApp', 'WhatsApp', 'Booked via WhatsApp message', 1, 'Rajesh Kulkarni'),
('SRC-004', 'Doctor Referral', 'Doctor Referral', 'Referred by external physician', 1, 'Rajesh Kulkarni'),
('SRC-005', 'Website', 'Website', 'Online booking inquiry', 1, 'Rajesh Kulkarni'),
('SRC-006', 'Health Camp', 'Health Camp', 'Dialysis awareness camp lead', 1, 'Rajesh Kulkarni');

INSERT INTO `service_master` (`id`, `label`, `value`, `scheme_charge`, `without_scheme_charge`, `gst_percent`, `description`, `status`, `created_by`) VALUES
('SRV-001', 'Hemodialysis Session (4 hrs)', 'Hemodialysis Session (4 hrs)', 1500.00, 2500.00, 0.00, 'Standard 4-hour dialysis session', 1, 'Rajesh Kulkarni'),
('SRV-002', 'Dialyzer & Tubing Kit (FX60)', 'Dialyzer & Tubing Kit (FX60)', 800.00, 1200.00, 5.00, 'Single-use dialyzer & bloodline consumables', 1, 'Rajesh Kulkarni'),
('SRV-003', 'Initial Nephrology Consultation', 'Initial Nephrology Consultation', 300.00, 600.00, 0.00, 'Specialist doctor consultation', 1, 'Rajesh Kulkarni'),
('SRV-004', 'AVF Cannulation & Dressing', 'AVF Cannulation & Dressing', 200.00, 350.00, 5.00, 'Vascular access dressing & care', 1, 'Rajesh Kulkarni'),
('SRV-005', 'Monthly Dialysis Lab Package', 'Monthly Dialysis Lab Package', 900.00, 1400.00, 5.00, 'Hb, Creatinine, Electrolytes panel', 1, 'Rajesh Kulkarni');

INSERT INTO `dialysis_bills` (`id`, `bill_number`, `uhid`, `patient_name`, `appointment_id`, `payer_category`, `rate_type`, `items_json`, `subtotal`, `discount_percent`, `discount_amount`, `gst_amount`, `net_amount`, `paid_amount`, `payment_mode`, `bill_date`, `notes`, `status`, `created_by`) VALUES
('BIL-001', 'MGDC-BILL-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', 'APT-001', 'PMJAY', 'Scheme', '[{"serviceName":"Hemodialysis Session (4 hrs)","qty":1,"rate":1500,"gstPercent":0,"gstAmount":0,"total":1500},{"serviceName":"Dialyzer & Tubing Kit (FX60)","qty":1,"rate":800,"gstPercent":5,"gstAmount":40,"total":840}]', 2300.00, 0.00, 0.00, 40.00, 2340.00, 2340.00, 'PMJAY / Scheme', '2026-12-08', 'Settled under PMJAY scheme', 1, 'Sneha Patil');

INSERT INTO `patients` (`uhid`, `full_name`, `age_dob`, `gender`, `address`, `mobile_number`, `emergency_contact_name_relation`, `emergency_contact_number`, `id_type_number`, `payer_category`, `referring_physician`, `date_of_registration`, `vascular_access_type`, `access_site`, `status`, `created_by`) VALUES
('MGDC-2026-001', 'Ramesh Shankar Joshi', '58 / 1968-04-12', 'Male', 'Karla Phata, Tal. Maval, Pune, Maharashtra', '9823112233', 'Sunita Joshi (Wife)', '9823112234', 'Aadhaar - XXXX-XXXX-4512', 'PMJAY', 'Dr. S. V. Kulkarni', '2026-12-01', 'AVF', 'Left Radiocephalic', 1, 'Sneha Patil'),
('MGDC-2026-002', 'Meena Ashok Pawar', '52 / 1974-08-22', 'Female', 'Lonavala Bazaar, Pune, Maharashtra', '9765443322', 'Ashok Pawar (Husband)', '9765443321', 'Aadhaar - XXXX-XXXX-7890', 'Self-pay', 'Dr. Priya Deshmukh', '2026-12-03', 'CVC', 'Right Internal Jugular', 1, 'Sneha Patil'),
('MGDC-2026-003', 'Vilas Ganpat Shinde', '64 / 1962-01-15', 'Male', 'Kamshet, Tal. Maval, Pune, Maharashtra', '9922334455', 'Rohit Shinde (Son)', '9922334456', 'CGHS - 882910', 'CGHS', 'Dr. A. K. Gokhale', '2026-12-05', 'AVG', 'Left Brachiocephalic', 1, 'Sneha Patil');

INSERT INTO `patient_appointments` (`id`, `patient_type`, `uhid`, `patient_name`, `mobile_number`, `source`, `source_details`, `visit_purpose`, `assigned_doctor`, `appointment_date_time`, `step_status`, `notes`, `status`, `created_by`) VALUES
('APT-001', 'Old', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '9823112233', 'Phone Call', 'Called Front Desk', 'Maintenance Hemodialysis', 'Dr. Priya Deshmukh', '2026-12-10 08:30:00', 'Booked', 'Morning slot requested via call', 1, 'Sneha Patil'),
('APT-002', 'New', '', 'Suresh Madhukar Kale', '9850123456', 'Doctor Referral', 'Dr. Gokhale Clinic', 'Initial Nephrology Consultation', 'Dr. Priya Deshmukh', '2026-12-10 10:30:00', 'Checked-In', 'Referred for CKD Stage 5 evaluation', 1, 'Sneha Patil');

INSERT INTO `patient_registration_intakes` (`id`, `uhid`, `patient_name`, `date_of_registration`, `referring_physician`, `age_dob`, `gender`, `address`, `mobile_number`, `emergency_contact_name_relation`, `emergency_contact_number`, `id_type_number`, `payer_category`, `presenting_complaint`, `history_of_presenting_illness`, `known_comorbidities`, `current_medications`, `known_allergies`, `vascular_access_type`, `access_site`, `financial_counselling_done`, `insurance_pmjay_cghs_verified`, `financial_not_applicable`, `front_office_signature`, `centre_manager_signature`, `workflow_status`, `status`, `created_by`) VALUES
('F01-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-01', 'Dr. S. V. Kulkarni', '58 / 1968-04-12', 'Male', 'Karla Phata, Tal. Maval, Pune, Maharashtra', '9823112233', 'Sunita Joshi (Wife)', '9823112234', 'Aadhaar - XXXX-XXXX-4512', 'PMJAY', 'Generalized weakness, pedal edema, decreased urine output', 'Known CKD Stage 5 on maintenance hemodialysis 3x/week for 1 year', 'Diabetes, Hypertension', 'Tab. Amlodipine 5mg OD, Inj. Erythropoietin 4000 IU SC', 'No known drug allergies', 'AVF', 'Left Radiocephalic', 1, 1, 0, 'Sneha Patil (2026-12-01)', 'Rajesh Kulkarni (2026-12-01)', 'Verified', 1, 'Sneha Patil');

INSERT INTO `initial_nephrology_assessments` (`id`, `uhid`, `patient_name`, `date_of_assessment`, `assessed_by`, `cause_of_renal_failure`, `duration_of_illness`, `prior_dialysis_history`, `comorbidities`, `current_medications`, `psychosocial_factors`, `dry_weight`, `current_weight`, `height`, `bp_pulse`, `general_examination_findings`, `vascular_access_assessment`, `systemic_examination`, `baseline_investigations`, `dialysis_prescription`, `dietary_advice`, `referrals_planned`, `nephrologist_signature`, `workflow_status`, `status`, `created_by`) VALUES
('F02-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-01', 'Dr. Priya Deshmukh', 'Diabetic Nephropathy', '6 years', 'Maintenance HD since Dec 2025 at Pune', 'Type 2 Diabetes Mellitus, Hypertension', 'Amlodipine 5mg, Metoprolol 25mg, Sevelamer 400mg', 'Lives with wife and son; good family support', '62.5 kg', '65.0 kg', '168 cm', '150/90 mmHg / 82 bpm', 'Mild pallor, bilateral pedal edema +', 'Left AVF thrill and bruit present, good flow', 'CVS: S1 S2 normal; RS: Bilateral air entry clear', '[{"investigation":"Hemoglobin (Hb)","result":"9.8 g/dL","date":"2026-12-01"},{"investigation":"Serum Creatinine","result":"7.4 mg/dL","date":"2026-12-01"}]', '3x/week | 4 hrs | F6 Dialyzer | Qb 300 mL/min | UF Target 2.5 L', 'Low potassium, low sodium, fluid restriction 1L/day', 'Ophthalmology review for diabetic retinopathy', 'Dr. Priya Deshmukh (2026-12-01)', 'Completed', 1, 'Dr. Priya Deshmukh');

INSERT INTO `pre_dialysis_safety_checklists` (`id`, `uhid`, `patient_name`, `session_date`, `machine_id`, `dialyzer_lot_batch`, `session_start_time`, `machine_disinfected`, `internal_disinfection_completed`, `ro_water_quality_within_range`, `dialysate_concentrate_connected`, `blood_lines_primed`, `alarm_systems_tested`, `emergency_equipment_accessible`, `patient_identity_verified`, `pre_dialysis_weight_recorded`, `pre_dialysis_vitals_recorded`, `vascular_access_inspected`, `fall_risk_screening_completed`, `patient_informed_of_plan`, `weight_kg`, `bp`, `pulse`, `spo2_temp`, `interdialytic_weight_gain`, `dry_weight_target`, `duty_technician_signature`, `staff_nurse_signature`, `workflow_status`, `status`, `created_by`) VALUES
('F03-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-08', 'HD-MCH-02', 'FX60-LOT-9921', '08:30', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, '64.8', '146/88', '80', '98% / 98.4 F', '2.3 kg', '62.5 kg', 'Amol Jadhav', 'Kavita More', 'Completed', 1, 'Sneha Patil');

INSERT INTO `dialysis_session_monitoring_charts` (`id`, `uhid`, `patient_name`, `session_date`, `dialyzer_type`, `access_type`, `blood_flow_qb`, `dialysate_flow_qd`, `uf_target_l`, `session_duration_hrs`, `anticoagulant_dose`, `monitoring_rows`, `post_dialysis_weight`, `post_dialysis_bp`, `post_dialysis_pulse`, `total_uf_achieved`, `complications_during_session`, `access_site_post_session_status`, `staff_nurse_signature_time_off`, `physician_countersignature`, `workflow_status`, `status`, `created_by`) VALUES
('F04-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-08', 'Fresenius FX60', 'AVF (Left Radiocephalic)', '300 mL/min', '500 mL/min', '2.3', '4.0', 'Heparin 2000 IU bolus + 1000 IU/hr', '[{"time":"08:30","bp":"146/88","pulse":"80","ufRate":"0.6 L/hr","venousPressure":"140","arterialPressure":"-130","symptomsRemarks":"Session started smoothly","initials":"KM"},{"time":"11:30","bp":"132/80","pulse":"78","ufRate":"0.5 L/hr","venousPressure":"138","arterialPressure":"-128","symptomsRemarks":"No cramps","initials":"KM"}]', '62.6 kg', '130/80 mmHg', '76 bpm', '2.2 L', 'None', 'Intact, hemostasis achieved', 'Kavita More | 12:30', '', 'Completed', 1, 'Dr. Priya Deshmukh');

INSERT INTO `post_dialysis_discharge_summaries` (`id`, `uhid`, `patient_name`, `discharge_date`, `treatment_given`, `vitals_at_discharge`, `medication_changes`, `diet_fluid_advice`, `discharge_instructions_explained`, `written_instructions_provided`, `warning_signs_explained`, `emergency_contact_provided`, `next_dialysis_date_time`, `next_physician_review_date`, `medical_officer_nurse_signature`, `patient_attendant_acknowledgement`, `workflow_status`, `status`, `created_by`) VALUES
('F05-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-08', '4-hour Maintenance Hemodialysis via Left AVF, UF 2.2 L achieved', '130/80 mmHg | 76 bpm | 98.2 F', 'Continue same antihypertensives', 'Fluid intake max 1000 mL/day; avoid banana, coconut water', 1, 1, 1, 1, '2026-12-10T08:30', '2026-12-15', 'Dr. Priya Deshmukh', 'Ramesh Joshi', 'Completed', 1, 'Dr. Priya Deshmukh');

INSERT INTO `monthly_reassessment_reviews` (`id`, `uhid`, `patient_name`, `reassessment_date`, `new_symptoms_hospitalisation`, `interdialytic_weight_gain_trend`, `vascular_access_status`, `investigation_trends`, `dialysis_prescription_change`, `medication_change`, `dietary_advice_update`, `referral_follow_up_planned`, `nephrologist_signature_date`, `workflow_status`, `status`, `created_by`) VALUES
('F06-001', 'MGDC-2026-001', 'Ramesh Shankar Joshi', '2026-12-08', 'No hospitalisation in past month; mild fatigue post-session', 'Average 2.0 - 2.4 kg between sessions', 'Left AVF functioning well, good thrill', '[{"parameter":"Hemoglobin (g/dL)","thisMonth":"9.8","lastMonth":"9.2","trend":"Improving"},{"parameter":"Serum Potassium (mEq/L)","thisMonth":"5.1","lastMonth":"5.4","trend":"Improving"}]', 'No change; continue 3x/week 4 hrs', 'Continue Erythropoietin 4000 IU twice weekly', 'Reinforced low-potassium diet', 'Routine monthly labs in Jan 2027', 'Dr. Priya Deshmukh (2026-12-08)', 'Completed', 1, 'Dr. Priya Deshmukh');
