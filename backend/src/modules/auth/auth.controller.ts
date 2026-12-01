
import { NextFunction, Request, Response } from 'express';
import { sendResponse } from '../../utils/apiResponse';
import { loginUser, registerUser } from './auth.service';

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await registerUser(req.body);
    sendResponse(res, 201, 'User registered successfully', result);
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await loginUser(req.body);
    sendResponse(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};