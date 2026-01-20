import { Response, NextFunction } from 'express';
import { UserModel } from '../models/User';
import { LoanApplicationModel } from '../models/LoanApplication';
import { TransactionModel } from '../models/Transaction';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { limit = 100, offset = 0 } = req.query;
    const users = await UserModel.findAll(
      parseInt(limit as string),
      parseInt(offset as string)
    );

    // Get stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const applications = await LoanApplicationModel.findByUserId(user.id);
        const transactions = await TransactionModel.findByUserId(user.id);
        
        const totalApplications = applications.length;
        const pendingApplications = applications.filter((app) => app.status === 'pending').length;
        const approvedApplications = applications.filter((app) => app.status === 'approved').length;
        const rejectedApplications = applications.filter((app) => app.status === 'rejected').length;
        const totalLoans = applications
          .filter((app) => app.status === 'approved')
          .reduce((sum, app) => sum + app.amount, 0);
        const totalPaid = transactions
          .filter((t) => t.status === 'completed' && t.transaction_type === 'payment')
          .reduce((sum, t) => sum + t.amount, 0);
        const outstandingBalance = totalLoans - totalPaid;

        return {
          ...user,
          totalApplications,
          pendingApplications,
          approvedApplications,
          rejectedApplications,
          totalLoans,
          totalPaid,
          outstandingBalance,
        };
      })
    );

    return sendSuccess(res, usersWithStats, 'Users retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const user = await UserModel.findById(parseInt(id));

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Get user stats
    const applications = await LoanApplicationModel.findByUserId(user.id);
    const transactions = await TransactionModel.findByUserId(user.id);

    const totalApplications = applications.length;
    const pendingApplications = applications.filter((app) => app.status === 'pending').length;
    const approvedApplications = applications.filter((app) => app.status === 'approved').length;
    const rejectedApplications = applications.filter((app) => app.status === 'rejected').length;
    const totalLoans = applications
      .filter((app) => app.status === 'approved')
      .reduce((sum, app) => sum + app.amount, 0);
    const totalPaid = transactions
      .filter((t) => t.status === 'completed' && t.transaction_type === 'payment')
      .reduce((sum, t) => sum + t.amount, 0);
    const outstandingBalance = totalLoans - totalPaid;

    // Get recent loans
    const recentLoans = applications
      .slice(0, 5)
      .map((app) => ({
        id: app.application_id,
        amount: app.amount,
        status: app.status,
        date: app.created_at.toISOString().split('T')[0],
      }));

    const { password: _, ...userWithoutPassword } = user;

    return sendSuccess(
      res,
      {
        ...userWithoutPassword,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalLoans,
        totalPaid,
        outstandingBalance,
        recentLoans,
      },
      'User retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const { name, program, semester, phone, cnic, address, cgpa, status } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (program) updateData.program = program;
    if (semester) updateData.semester = semester;
    if (phone) updateData.phone = phone;
    if (cnic) updateData.cnic = cnic;
    if (address) updateData.address = address;
    if (cgpa) updateData.cgpa = parseFloat(cgpa);
    if (status) updateData.status = status;

    const updated = await UserModel.update(parseInt(id), updateData);
    if (!updated) {
      return sendError(res, 'Failed to update user', 500);
    }

    const user = await UserModel.findById(parseInt(id));
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};
