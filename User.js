const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    publicAddress: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    role: {
        type: String,
        enum: ['patient', 'doctor'],
        required: true
    },
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: false,
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);
