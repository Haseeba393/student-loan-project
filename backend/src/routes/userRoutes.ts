import express from 'express';
import * as userController from '../controllers/userController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// All routes require admin access
router.get('/', authenticate, requireAdmin, userController.getAllUsers);
router.get('/:id', authenticate, requireAdmin, userController.getUserById);
router.put('/:id', authenticate, requireAdmin, userController.updateUser);

export default router;
