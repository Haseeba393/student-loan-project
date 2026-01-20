import express from 'express';
import * as loanApplicationController from '../controllers/loanApplicationController';
import { authenticate, requireStudent, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Student routes
router.post('/', authenticate, requireStudent, loanApplicationController.createLoanApplication);
router.get('/my-applications', authenticate, requireStudent, loanApplicationController.getMyApplications);
router.get('/:id', authenticate, loanApplicationController.getApplicationById);

// Admin routes
router.get('/', authenticate, requireAdmin, loanApplicationController.getAllApplications);
router.post('/:id/approve', authenticate, requireAdmin, loanApplicationController.approveApplication);
router.post('/:id/reject', authenticate, requireAdmin, loanApplicationController.rejectApplication);
router.post('/:id/dispatch', authenticate, requireAdmin, loanApplicationController.dispatchLoan);

export default router;
