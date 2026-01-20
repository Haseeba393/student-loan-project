import { Request, Response, NextFunction } from 'express';
import { QueryModel } from '../models/Query';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

const generateQueryId = () => {
  return `QUERY-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
};

export const createQuery = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return sendError(res, 'All fields are required', 400);
    }

    const queryId = generateQueryId();
    const query = await QueryModel.create({
      query_id: queryId,
      name,
      email,
      subject,
      message,
      status: 'new',
    });

    return sendSuccess(res, query, 'Query submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const getAllQueries = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { status, limit = 100, offset = 0 } = req.query;
    const queries = await QueryModel.findAll(
      parseInt(limit as string),
      parseInt(offset as string),
      status as string | undefined
    );

    return sendSuccess(res, queries, 'Queries retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getQueryById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const query = await QueryModel.findById(parseInt(id));

    if (!query) {
      return sendError(res, 'Query not found', 404);
    }

    // Mark as read if status is new
    if (query.status === 'new') {
      await QueryModel.update(parseInt(id), { status: 'read' });
      query.status = 'read';
    }

    return sendSuccess(res, query, 'Query retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const replyToQuery = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const { reply_message } = req.body;

    if (!reply_message) {
      return sendError(res, 'Reply message is required', 400);
    }

    const query = await QueryModel.findById(parseInt(id));
    if (!query) {
      return sendError(res, 'Query not found', 404);
    }

    await QueryModel.update(parseInt(id), {
      status: 'replied',
      reply_message,
      replied_by: req.user.id,
      replied_at: new Date(),
    });

    const updatedQuery = await QueryModel.findById(parseInt(id));
    return sendSuccess(res, updatedQuery, 'Reply sent successfully');
  } catch (error) {
    next(error);
  }
};

export const updateQueryStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Admin access required', 403);
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['new', 'read', 'replied', 'closed'].includes(status)) {
      return sendError(res, 'Valid status is required', 400);
    }

    const query = await QueryModel.findById(parseInt(id));
    if (!query) {
      return sendError(res, 'Query not found', 404);
    }

    await QueryModel.update(parseInt(id), { status });
    const updatedQuery = await QueryModel.findById(parseInt(id));

    return sendSuccess(res, updatedQuery, 'Query status updated successfully');
  } catch (error) {
    next(error);
  }
};
