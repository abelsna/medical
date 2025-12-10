import express from 'express';
import { createMedicalRecord, getMedicalRecords } from '../controllers/medicalRecordController.js';
import { requireAuth } from '../utilities/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', createMedicalRecord);
router.get('/', getMedicalRecords);

export default router;
