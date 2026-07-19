const express = require('express');
const multer  = require('multer');
const router  = express.Router();

const authController        = require('../controllers/authController');
const recordController      = require('../controllers/recordController');
const appointmentController = require('../controllers/appointmentController');
const patientController     = require('../controllers/patientController');
const { requireAuth }       = require('../middleware/requireAuth');

const upload = multer({ storage: multer.memoryStorage() });

/* ── Auth ── */
router.post('/login',    authController.login);
router.post('/register', authController.register);
router.get('/me',        requireAuth, authController.getCurrentUser);

/* ── Users (get list by role) ── */
router.get('/users/:role', requireAuth, appointmentController.getUsersByRole);

/* ── Patient Records (CRUD) ── */
router.get('/patients',                              requireAuth, patientController.getAllPatients);
router.get('/patients/:wallet',                      requireAuth, patientController.getPatientByWallet);
router.post('/patients',                             requireAuth, patientController.upsertPatient);
router.post('/patients/:wallet/records',             requireAuth, patientController.addMedicalRecord);
router.post('/patients/:wallet/access',              requireAuth, patientController.grantAccess);
router.delete('/patients/:wallet/access/:doctorWallet', requireAuth, patientController.revokeAccess);
router.get('/patients/:wallet/audit',                requireAuth, patientController.getAuditLog);

/* ── IPFS Upload ── */
router.post('/upload', requireAuth, upload.single('file'), recordController.uploadMedicalRecord);

/* ── Appointments ── */
router.post('/appointments',             requireAuth, appointmentController.createAppointment);
router.get('/appointments',              requireAuth, appointmentController.getAppointments);
router.put('/appointments/:id/status',   requireAuth, appointmentController.updateAppointmentStatus);

module.exports = router;
