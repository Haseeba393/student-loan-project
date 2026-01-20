import express from 'express';
import * as dashboardController from '../controllers/dashboardController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticate, requireAdmin, dashboardController.getAdminDashboard);

export default router;
