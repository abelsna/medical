import { Router } from 'express';
import { 
    getProductReviews, 
    createReview, 
    updateReview, 
    deleteReview, 
    getPendingReviews, 
    approveReview, 
    getReviewStats 
} from '../controllers/reviewController.js';
import { requireAuth, requireRole } from '../utilities/auth.js';

const router = Router();

// Public routes
router.get('/products/:productId/reviews', getProductReviews);
router.get('/products/:productId/reviews/stats', getReviewStats);

// Admin only routes (must come before /:id to avoid route conflicts)
router.get('/admin/reviews/pending', requireAuth, requireRole('admin'), getPendingReviews);
router.put('/admin/reviews/:id/approve', requireAuth, requireRole('admin'), approveReview);

// User routes
router.post('/products/:productId/reviews', requireAuth, createReview);
router.put('/:id', requireAuth, updateReview);
router.delete('/:id', requireAuth, deleteReview);

export default router;