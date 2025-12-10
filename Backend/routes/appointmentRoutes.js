import express from 'express';
import { createAppointment, getAppointments, updateAppointmentStatus } from '../controllers/appointmentController.js';
import { requireAuth } from '../utilities/auth.js';

const router = express.Router();

// All appointment routes require authentication
router.use(requireAuth);

router.post('/', createAppointment);
router.get('/', getAppointments);
router.put('/:id/status', updateAppointmentStatus);

export default router;
