import express from 'express';
import * as transactionController from '../controllers/transactionController';
import { authenticate, requireStudent, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Student routes
router.get('/my-transactions', authenticate, requireStudent, transactionController.getMyTransactions);
router.get('/:id', authenticate, transactionController.getTransactionById);

// Admin routes
router.get('/', authenticate, requireAdmin, transactionController.getAllTransactions);
router.post('/', authenticate, requireAdmin, transactionController.createTransaction);

export default router;
