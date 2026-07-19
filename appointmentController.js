const Appointment = require('../models/Appointment');
const User = require('../models/User');

exports.createAppointment = async (req, res) => {
    try {
        const { doctorAddress, date, notes } = req.body;
        const patientAddress = req.user.payload;

        const newAppt = new Appointment({
            patientAddress: patientAddress.toLowerCase(),
            doctorAddress: doctorAddress.toLowerCase(),
            date,
            notes
        });

        await newAppt.save();
        res.status(201).json({ success: true, appointment: newAppt });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create appointment', details: err.message });
    }
};

exports.getAppointments = async (req, res) => {
    try {
        const address = req.user.payload.toLowerCase();
        
        // Find appointments where the user is either the patient or the doctor
        const appointments = await Appointment.find({
            $or: [
                { patientAddress: address },
                { doctorAddress: address }
            ]
        }).sort({ date: 1 });

        // Populate names manually since they are not ObjectIds but strings
        const result = await Promise.all(appointments.map(async (app) => {
            const patient = await User.findOne({ publicAddress: app.patientAddress });
            const doctor = await User.findOne({ publicAddress: app.doctorAddress });
            
            return {
                ...app.toObject(),
                patientName: patient ? patient.fullName : 'Unknown Patient',
                doctorName: doctor ? doctor.fullName : 'Unknown Doctor'
            };
        }));

        res.json({ success: true, appointments: result });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch appointments', details: err.message });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const doctorAddress = req.user.payload.toLowerCase();

        const appointment = await Appointment.findById(id);
        if (!appointment) return res.status(404).json({ error: 'Not found' });

        if (appointment.doctorAddress !== doctorAddress) {
            return res.status(403).json({ error: 'Unauthorized to update this appointment' });
        }

        appointment.status = status;
        await appointment.save();

        res.json({ success: true, appointment });
    } catch (err) {
         res.status(500).json({ error: 'Failed to update appointment', details: err.message });
    }
};

exports.getUsersByRole = async (req, res) => {
    try {
        const { role } = req.params;
        const users = await User.find({ role }).select('-__v');
        res.json({ success: true, users });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch users', details: err.message });
    }
};
