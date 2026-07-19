const mongoose = require('mongoose');

/**
 * PatientRecord – full medical profile stored in MongoDB.
 * Linked to a User account via walletAddress (blockchain identity).
 */
const patientRecordSchema = new mongoose.Schema(
  {
    /* ── Identity ── */
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
      default: 'Unknown',
    },

    /* ── Address ── */
    address: {
      street:  { type: String, trim: true },
      city:    { type: String, trim: true },
      state:   { type: String, trim: true },
      pincode: { type: String, trim: true },
      country: { type: String, trim: true, default: 'India' },
    },

    /* ── Medical profile ── */
    primaryCondition: {
      type: String,
      trim: true,
    },
    allergies: [{ type: String, trim: true }],
    currentMedications: [
      {
        name:   { type: String, trim: true },
        dosage: { type: String, trim: true },
        since:  { type: Date },
      },
    ],
    emergencyContact: {
      name:         { type: String, trim: true },
      relationship: { type: String, trim: true },
      phone:        { type: String, trim: true },
    },

    /* ── IPFS medical records (CIDs stored on-chain, mirrored here) ── */
    medicalRecords: [
      {
        fileName:    { type: String, trim: true },
        fileType:    { type: String, trim: true },
        fileSize:    { type: String, trim: true },
        ipfsCid:     { type: String, trim: true },
        uploadedAt:  { type: Date, default: Date.now },
        description: { type: String, trim: true },
      },
    ],

    /* ── Access control (which doctors have been granted access) ── */
    grantedDoctors: [
      {
        doctorWallet: { type: String, lowercase: true, trim: true },
        doctorName:   { type: String, trim: true },
        grantedAt:    { type: Date, default: Date.now },
      },
    ],

    /* ── Audit log (mirrored from blockchain for quick lookup) ── */
    auditLog: [
      {
        action:    { type: String, trim: true },
        target:    { type: String, trim: true },
        txHash:    { type: String, trim: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],

    lastVisit: { type: Date },
    isActive:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* ── Indexes for fast lookup ── */
patientRecordSchema.index({ walletAddress: 1 });
patientRecordSchema.index({ fullName: 'text', email: 'text' });

module.exports = mongoose.model('PatientRecord', patientRecordSchema);
