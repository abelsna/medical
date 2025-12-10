import { Router } from 'express';
import { createUser, listUsers, updateUser, Login, deleteUser, getUserProfile } from '../controllers/userController.js';
import { requireAuth, requireRole } from '../utilities/auth.js';

const router = Router();

// Public
router.post('/', createUser);
router.post('/login', Login);

// Admin only
router.get('/', requireAuth, listUsers);
router.delete('/:id', requireRole('admin'), deleteUser);

// Authenticated user
router.get('/profile', requireAuth, getUserProfile);
router.put('/:id', requireAuth, updateUser);

export default router;
