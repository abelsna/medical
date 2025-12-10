import models from '../models/index.js';

const { MedicalRecord, Appointment, User } = models;

export const createMedicalRecord = async (req, res) => {
    try {
        const { appointment_id, diagnosis, prescription, treatment_notes } = req.body;

        // Fetch appointment to get patient and doctor details
        const appointment = await Appointment.findByPk(appointment_id);
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        const record = await MedicalRecord.create({
            appointment_id,
            patient_id: appointment.patient_id,
            doctor_id: appointment.doctor_id,
            diagnosis,
            prescription,
            treatment_notes
        });

        // Optionally update appointment status to completed
        appointment.status = 'completed';
        await appointment.save();

        res.status(201).json({
            message: "Medical record created successfully",
            record
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to create medical record",
            error: error.message
        });
    }
};

export const getMedicalRecords = async (req, res) => {
    try {
        const { id: user_id, role } = req.user || {};

        let whereClause = {};
        if (role === 'patient') {
            whereClause.patient_id = user_id;
        } else if (role === 'doctor') {
            whereClause.doctor_id = user_id;
        }

        const records = await MedicalRecord.findAll({
            where: whereClause,
            include: [
                { model: Appointment, as: 'appointment' },
                { model: User, as: 'patient', attributes: ['id', 'first_name', 'last_name'] },
                { model: User, as: 'doctor', attributes: ['id', 'first_name', 'last_name'] }
            ]
        });
        res.status(200).json(records);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch medical records",
            error: error.message
        });
    }
};
