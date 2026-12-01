import 'express';

export interface JwtUserPayload {
  id: number;
  role: 'customer' | 'driver' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}