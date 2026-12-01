import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

type UserRole = 'customer' | 'driver' | 'admin';

export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized: Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, 'Forbidden: You do not have permission to perform this action')
      );
    }

    next();
  };
};