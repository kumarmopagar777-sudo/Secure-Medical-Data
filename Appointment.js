const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patientAddress: {
        type: String,
        required: true,
        lowercase: true,
    },
    doctorAddress: {
        type: String,
        required: true,
        lowercase: true,
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    notes: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Appointment', appointmentSchema);
