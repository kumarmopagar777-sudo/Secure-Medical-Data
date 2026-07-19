const PatientRecord = require('../models/PatientRecord');

/* ─────────────────────────────────────────────────────────────
   GET /api/v1/patients
   Returns all patient records (doctor access only)
───────────────────────────────────────────────────────────── */
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await PatientRecord.find({ isActive: true })
      .select('-auditLog -currentMedications -grantedDoctors')
      .sort({ updatedAt: -1 });
    res.json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   GET /api/v1/patients/:wallet
   Returns one patient's full record
───────────────────────────────────────────────────────────── */
exports.getPatientByWallet = async (req, res) => {
  try {
    const patient = await PatientRecord.findOne({
      walletAddress: req.params.wallet.toLowerCase(),
    });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   POST /api/v1/patients
   Create or update patient profile (upsert by walletAddress)
───────────────────────────────────────────────────────────── */
exports.upsertPatient = async (req, res) => {
  try {
    const { walletAddress, ...rest } = req.body;
    if (!walletAddress) return res.status(400).json({ success: false, message: 'walletAddress is required' });

    const patient = await PatientRecord.findOneAndUpdate(
      { walletAddress: walletAddress.toLowerCase() },
      { $set: { walletAddress: walletAddress.toLowerCase(), ...rest } },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   POST /api/v1/patients/:wallet/records
   Add a medical record (IPFS CID) to a patient
───────────────────────────────────────────────────────────── */
exports.addMedicalRecord = async (req, res) => {
  try {
    const { fileName, fileType, fileSize, ipfsCid, description } = req.body;
    if (!ipfsCid) return res.status(400).json({ success: false, message: 'ipfsCid is required' });

    const patient = await PatientRecord.findOneAndUpdate(
      { walletAddress: req.params.wallet.toLowerCase() },
      {
        $push: { medicalRecords: { fileName, fileType, fileSize, ipfsCid, description, uploadedAt: new Date() } },
        $set:  { lastVisit: new Date() },
      },
      { new: true }
    );
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient.medicalRecords });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   POST /api/v1/patients/:wallet/access
   Grant a doctor access to a patient's records
───────────────────────────────────────────────────────────── */
exports.grantAccess = async (req, res) => {
  try {
    const { doctorWallet, doctorName } = req.body;
    if (!doctorWallet) return res.status(400).json({ success: false, message: 'doctorWallet is required' });

    // Avoid duplicates
    const patient = await PatientRecord.findOne({ walletAddress: req.params.wallet.toLowerCase() });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const alreadyGranted = patient.grantedDoctors.some(d => d.doctorWallet === doctorWallet.toLowerCase());
    if (!alreadyGranted) {
      patient.grantedDoctors.push({ doctorWallet: doctorWallet.toLowerCase(), doctorName, grantedAt: new Date() });
      patient.auditLog.push({ action: 'Access Granted', target: doctorName, txHash: '0x' + Math.random().toString(16).substr(2, 8), timestamp: new Date() });
      await patient.save();
    }
    res.json({ success: true, data: patient.grantedDoctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   DELETE /api/v1/patients/:wallet/access/:doctorWallet
   Revoke a doctor's access
───────────────────────────────────────────────────────────── */
exports.revokeAccess = async (req, res) => {
  try {
    const patient = await PatientRecord.findOneAndUpdate(
      { walletAddress: req.params.wallet.toLowerCase() },
      {
        $pull: { grantedDoctors: { doctorWallet: req.params.doctorWallet.toLowerCase() } },
        $push: { auditLog: { action: 'Access Revoked', target: req.params.doctorWallet, txHash: '0x' + Math.random().toString(16).substr(2, 8), timestamp: new Date() } },
      },
      { new: true }
    );
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient.grantedDoctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────────────────────
   GET /api/v1/patients/:wallet/audit
   Returns the full audit log for a patient
───────────────────────────────────────────────────────────── */
exports.getAuditLog = async (req, res) => {
  try {
    const patient = await PatientRecord.findOne(
      { walletAddress: req.params.wallet.toLowerCase() },
      { auditLog: 1 }
    );
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient.auditLog.reverse() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
