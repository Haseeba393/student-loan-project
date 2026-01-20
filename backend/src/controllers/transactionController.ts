import { Response, NextFunction } from 'express';
import { TransactionModel } from '../models/Transaction';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export const getMyTransactions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return sendError(res, 'Student access required', 403);
    }

    const transactions = await TransactionModel.findByUserId(req.user.id);
    return sendSuccess(res, transactions, 'Transactions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getTransactionById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    const { id } = req.params;
    const transaction = await TransactionModel.findById(parseInt(id));

    if (!transaction) {
      return sendError(res, 'Transaction not found', 404);
    }

    // Check if user has access (student can only see their own, admin can see all)
    if (req.user.role === 'student' && transaction.user_id !== req.user.id) {
      return sendError(res, 'Access denied', 403);
    }

    return sendSuccess(res, transaction, 'Transaction retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getAllTransactions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { limit = 100, offset = 0 } = req.query;
    const transactions = await TransactionModel.findAll(
      parseInt(limit as string),
      parseInt(offset as string)
    );

    return sendSuccess(res, transactions, 'Transactions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const createTransaction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { loan_application_id, user_id, amount, transaction_type, description } = req.body;

    if (!loan_application_id || !user_id || !amount || !transaction_type) {
      return sendError(res, 'Missing required fields', 400);
    }

    const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const transaction = await TransactionModel.create({
      transaction_id: transactionId,
      loan_application_id: parseInt(loan_application_id),
      user_id: parseInt(user_id),
      amount: parseFloat(amount),
      transaction_type,
      description: description || null,
      status: 'completed',
      processed_by: req.user.id,
      processed_at: new Date(),
    });

    return sendSuccess(res, transaction, 'Transaction created successfully', 201);
  } catch (error) {
    next(error);
  }
};
