import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import {
  acceptRide,
  createRide,
  getRideHistory,
  getRideLogs,
  updateRideStatus,
} from './ride.controller';
import { createRideSchema, updateRideStatusSchema } from './ride.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  authorizeRoles('customer'),
  validateBody(createRideSchema),
  createRide
);

router.get('/history', authenticate, getRideHistory);

router.get('/:id/logs', authenticate, getRideLogs);

router.patch(
  '/:id/accept',
  authenticate,
  authorizeRoles('driver'),
  acceptRide
);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('customer', 'driver', 'admin'),
  validateBody(updateRideStatusSchema),
  updateRideStatus
);

export default router;