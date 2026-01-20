import { Response, NextFunction } from 'express';
import { UserModel } from '../models/User';
import { LoanApplicationModel } from '../models/LoanApplication';
import { TransactionModel } from '../models/Transaction';
import { QueryModel } from '../models/Query';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export const getAdminDashboard = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const [userStats, applicationStats, transactionStats, queryStats] = await Promise.all([
      UserModel.getStats(),
      LoanApplicationModel.getStats(),
      TransactionModel.getStats(),
      QueryModel.getStats(),
    ]);

    return sendSuccess(res, {
      users: userStats,
      applications: applicationStats,
      transactions: transactionStats,
      queries: queryStats,
    }, 'Dashboard stats retrieved successfully');
  } catch (error) {
    next(error);
  }
};
