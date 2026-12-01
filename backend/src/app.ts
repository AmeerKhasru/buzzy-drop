import express, { Application, Request, Response } from 'express';
import cors from 'cors';
// import authRoutes from './modules/auth/auth.routes';
// import driverRoutes from './modules/driver/driver.routes';
// import rideRoutes from './modules/ride/ride.routes';
// import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

const app: Application = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'BuzzyDrop API is healthy and running',
    data: {
      timestamp: new Date().toISOString(),
    },
  });
});

// API v1 Routes
// app.use('/api/v1/auth', authRoutes);
// app.use('/api/v1/drivers', driverRoutes);
// app.use('/api/v1/rides', rideRoutes);

// // 404 & Centralized Error Handling
// app.use(notFoundHandler);
// app.use(errorHandler);

export default app;