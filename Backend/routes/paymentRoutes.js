import { Router } from 'express';
import { 
    createPayment, 
    getPaymentById, 
    getOrderPayments, 
    processRefund, 
    getPaymentStats 
} from '../controllers/paymentController.js';
import { requireAuth, requireRole } from '../utilities/auth.js';

const router = Router();

// Admin only routes (must come before /:id to avoid route conflicts)
router.get('/admin/stats', requireAuth, requireRole('admin'), getPaymentStats);

// User payment routes
router.post('/', requireAuth, createPayment);
router.get('/orders/:orderId', requireAuth, getOrderPayments);
router.get('/:id', requireAuth, getPaymentById);
router.put('/:id/refund', requireAuth, requireRole('admin'), processRefund);

export default router;