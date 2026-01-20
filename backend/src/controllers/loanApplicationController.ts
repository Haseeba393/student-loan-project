import { Response, NextFunction } from 'express';
import { LoanApplicationModel } from '../models/LoanApplication';
import { TransactionModel } from '../models/Transaction';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

const generateApplicationId = () => {
  return `LOAN-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
};

export const createLoanApplication = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return sendError(res, 'Student access required', 403);
    }

    const { amount, purpose, documents } = req.body;

    if (!amount || !purpose) {
      return sendError(res, 'Amount and purpose are required', 400);
    }

    if (amount <= 0) {
      return sendError(res, 'Amount must be greater than 0', 400);
    }

    const applicationId = generateApplicationId();
    const loanApplicationId = await LoanApplicationModel.create({
      user_id: req.user.id,
      application_id: applicationId,
      amount: parseFloat(amount),
      purpose,
      status: 'pending',
    });

    // Add documents if provided
    if (documents && Array.isArray(documents)) {
      for (const doc of documents) {
        await LoanApplicationModel.addDocument({
          loan_application_id: loanApplicationId,
          name: doc.name,
          type: doc.type,
          size: doc.size,
          file_path: doc.file_path,
        });
      }
    }

    const application = await LoanApplicationModel.findById(loanApplicationId);
    return sendSuccess(res, application, 'Loan application submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return sendError(res, 'Student access required', 403);
    }

    const userId = typeof req.user.id === 'number' ? req.user.id : parseInt(String(req.user.id), 10);
    if (isNaN(userId)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    const applications = await LoanApplicationModel.findByUserId(userId);

    // Get documents and transaction for each application
    const applicationsWithDocuments = await Promise.all(
      applications.map(async (app) => {
        // Ensure app.id is a valid number
        const appId = typeof app.id === 'number' ? app.id : parseInt(String(app.id), 10);
        if (!isNaN(appId)) {
          const documents = await LoanApplicationModel.getDocuments(appId);
          const transaction = await TransactionModel.findByLoanApplicationId(appId);
          return { ...app, documents, transaction: transaction || null };
        }
        return { ...app, documents: [], transaction: null };
      })
    );

    return sendSuccess(res, applicationsWithDocuments, 'Applications retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    const { id } = req.params;
    const application = await LoanApplicationModel.findById(parseInt(id));

    if (!application) {
      return sendError(res, 'Application not found', 404);
    }

    // Check if user has access (student can only see their own, admin can see all)
    if (req.user.role === 'student' && application.user_id !== req.user.id) {
      return sendError(res, 'Access denied', 403);
    }

    const documents = await LoanApplicationModel.getDocuments(application.id);
    return sendSuccess(res, { ...application, documents }, 'Application retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getAllApplications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { status, limit, offset } = req.query;
    const limitNum = limit ? parseInt(limit as string, 10) : 100;
    const offsetNum = offset ? parseInt(offset as string, 10) : 0;
    
    const applications = await LoanApplicationModel.findAll(
      isNaN(limitNum) ? 100 : limitNum,
      isNaN(offsetNum) ? 0 : offsetNum,
      status as string | undefined
    );

    // Get documents and transaction for each application
    const applicationsWithDocuments = await Promise.all(
      applications.map(async (app) => {
        const documents = await LoanApplicationModel.getDocuments(app.id);
        const transaction = await TransactionModel.findByLoanApplicationId(app.id);
        return { ...app, documents, transaction: transaction || null };
      })
    );

    return sendSuccess(res, applicationsWithDocuments, 'Applications retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const approveApplication = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const { admin_notes } = req.body;

    const application = await LoanApplicationModel.findById(parseInt(id));
    if (!application) {
      return sendError(res, 'Application not found', 404);
    }

    if (application.status !== 'pending') {
      return sendError(res, 'Application is not pending', 400);
    }

    // Update application status
    await LoanApplicationModel.update(parseInt(id), {
      status: 'approved',
      reviewed_by: req.user.id,
      admin_notes: admin_notes || null,
      reviewed_at: new Date(),
    });

    // Note: Transaction will be created separately when admin dispatches the amount

    const updatedApplication = await LoanApplicationModel.findById(parseInt(id));
    return sendSuccess(res, updatedApplication, 'Application approved successfully');
  } catch (error) {
    next(error);
  }
};

export const rejectApplication = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const { rejection_reason, admin_notes } = req.body;

    if (!rejection_reason) {
      return sendError(res, 'Rejection reason is required', 400);
    }

    const application = await LoanApplicationModel.findById(parseInt(id));
    if (!application) {
      return sendError(res, 'Application not found', 404);
    }

    if (application.status !== 'pending') {
      return sendError(res, 'Application is not pending', 400);
    }

    await LoanApplicationModel.update(parseInt(id), {
      status: 'rejected',
      rejection_reason,
      reviewed_by: req.user.id,
      admin_notes: admin_notes || null,
      reviewed_at: new Date(),
    });

    const updatedApplication = await LoanApplicationModel.findById(parseInt(id));
    return sendSuccess(res, updatedApplication, 'Application rejected successfully');
  } catch (error) {
    next(error);
  }
};

export const dispatchLoan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;

    const application = await LoanApplicationModel.findById(parseInt(id));
    if (!application) {
      return sendError(res, 'Application not found', 404);
    }

    if (application.status !== 'approved') {
      return sendError(res, 'Only approved applications can be dispatched', 400);
    }

    // Check if transaction already exists for this application
    const existingTransaction = await TransactionModel.findByLoanApplicationId(application.id);
    if (existingTransaction) {
      return sendError(res, 'Transaction already exists for this application', 400);
    }

    // Create transaction for disbursement
    const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const transaction = await TransactionModel.create({
      transaction_id: transactionId,
      loan_application_id: application.id,
      user_id: application.user_id,
      amount: application.amount,
      transaction_type: 'disbursement',
      description: `Loan disbursement for application ${application.application_id}`,
      status: 'completed',
      processed_by: req.user.id,
      processed_at: new Date(),
    });

    return sendSuccess(res, transaction, 'Loan amount dispatched successfully', 201);
  } catch (error) {
    next(error);
  }
};
