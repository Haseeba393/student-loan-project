import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): Response => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  message: string = 'An error occurred',
  statusCode: number = 500,
  error?: any
): Response => {
  let errorMessage = message;
  if (error) {
    if (typeof error === 'string') {
      errorMessage = error;
    } else if (error?.message) {
      errorMessage = error.message;
    } else if (error?.sqlMessage) {
      errorMessage = error.sqlMessage;
    }
  }

  const response: ApiResponse = {
    success: false,
    message: errorMessage,
    error: errorMessage,
  };
  return res.status(statusCode).json(response);
};
