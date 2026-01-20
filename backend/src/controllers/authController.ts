import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { sendSuccess, sendError } from '../utils/response';
import { AppError } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, student_id, program, semester, phone, cnic, address, cgpa } = req.body;

    // Validate email domain
    if (!email.endsWith('@gcuf.edu.pk')) {
      return sendError(res, 'Only GCUF student emails are allowed (@gcuf.edu.pk)', 400);
    }

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      return sendError(res, 'User with this email already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate student ID if not provided
    const finalStudentId = student_id || `GCUF-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

    // Create user
    const userId = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      student_id: finalStudentId,
      role: 'student',
      program: program || null,
      semester: semester || null,
      phone: phone || null,
      cnic: cnic || null,
      address: address || null,
      cgpa: cgpa ? parseFloat(cgpa) : null,
      status: 'active',
    });

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new AppError('Failed to create user', 500);
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return sendSuccess(
      res,
      { user: userWithoutPassword, token },
      'User registered successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Email and password are required', 400);
    }

    // Validate email domain for students
    if (!email.endsWith('@gcuf.edu.pk')) {
      return sendError(res, 'Only GCUF emails are allowed (@gcuf.edu.pk)', 400);
    }

    // Find user
    const user = await UserModel.findByEmail(email);
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password!);
    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Check if user is active
    if (user.status !== 'active') {
      return sendError(res, 'Account is inactive', 403);
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return sendSuccess(
      res,
      { user: userWithoutPassword, token },
      'Login successful'
    );
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'Profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    const { name, program, semester, phone, cnic, address, cgpa } = req.body;
    const updateData: any = {};

    if (name) updateData.name = name;
    if (program) updateData.program = program;
    if (semester) updateData.semester = semester;
    if (phone) updateData.phone = phone;
    if (cnic) updateData.cnic = cnic;
    if (address) updateData.address = address;
    if (cgpa) updateData.cgpa = parseFloat(cgpa);

    const updated = await UserModel.update(req.user.id, updateData);
    if (!updated) {
      return sendError(res, 'Failed to update profile', 500);
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

export const verifyToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return sendError(res, 'Invalid token', 401);
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'Token is valid');
  } catch (error) {
    next(error);
  }
};
