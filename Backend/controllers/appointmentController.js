import models from '../models/index.js';

const { Appointment, User, Service, DoctorProfile, UserAddress } = models;

export const createAppointment = async (req, res) => {
    try {
        const { patient_id, doctor_id, service_id, appointment_date, notes, address_id } = req.body;

        // Basic validation could go here

        const appointment = await Appointment.create({
            patient_id,
            doctor_id,
            service_id,
            appointment_date,
            notes,
            address_id,
            status: 'pending'
        });

        res.status(201).json({
            message: "Appointment created successfully",
            appointment
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to create appointment",
            error: error.message
        });
    }
};

export const getAppointments = async (req, res) => {
    try {
        // Filter based on user role/id from token (middleware should attach user)
        // For now, assuming admin sees all, or query params
        const { id: user_id, role } = req.user || {};

        let whereClause = {};
        if (role === 'patient') {
            whereClause.patient_id = user_id;
        } else if (role === 'doctor') {
            whereClause.doctor_id = user_id;
        }
        // Admin sees all, or can filter by query params if implemented

        const appointments = await Appointment.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'patient', attributes: ['id', 'first_name', 'last_name', 'email'] },
                { model: User, as: 'doctor', attributes: ['id', 'first_name', 'last_name', 'email'] },
                { model: Service, as: 'service' },
                { model: UserAddress, as: 'address' }
            ]
        });
        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch appointments",
            error: error.message
        });
    }
};

export const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const appointment = await Appointment.findByPk(id);
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        appointment.status = status;
        await appointment.save();

        res.status(200).json({
            message: "Appointment status updated",
            appointment
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update appointment",
            error: error.message
        });
    }
};
