import express from 'express';
import { createService, getAllServices, updateService, deleteService } from '../controllers/serviceController.js';
import { requireRole } from '../utilities/auth.js';

const router = express.Router();

// Public - anyone can view services
router.get('/', getAllServices);

// Admin only - managing services
router.post('/', requireRole('admin'), createService);
router.put('/:id', requireRole('admin'), updateService);
router.delete('/:id', requireRole('admin'), deleteService);

export default router;
