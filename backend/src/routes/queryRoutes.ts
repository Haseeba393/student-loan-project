import express from 'express';
import * as queryController from '../controllers/queryController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Public route (contact form)
router.post('/', queryController.createQuery);

// Admin routes
router.get('/', authenticate, requireAdmin, queryController.getAllQueries);
router.get('/:id', authenticate, requireAdmin, queryController.getQueryById);
router.post('/:id/reply', authenticate, requireAdmin, queryController.replyToQuery);
router.patch('/:id/status', authenticate, requireAdmin, queryController.updateQueryStatus);

export default router;
