import { Router } from 'express';
import { 
    getUserAddresses, 
    getAddressById, 
    createUserAddress, 
    updateUserAddress, 
    deleteUserAddress, 
    setDefaultAddress 
} from '../controllers/userAddressesController.js';
import { requireAuth} from '../utilities/auth.js';

const router = Router();

// All address routes require authentication
router.get('/', requireAuth, getUserAddresses);
router.get('/:id', requireAuth, getAddressById);
router.post('/', requireAuth, createUserAddress);
router.put('/:id', requireAuth, updateUserAddress);
router.delete('/:id', requireAuth, deleteUserAddress);
router.put('/:id/default', requireAuth, setDefaultAddress);

export default router;