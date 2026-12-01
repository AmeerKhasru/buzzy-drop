import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { getAvailableRides, updateAvailability } from './driver.controller';
import { updateAvailabilitySchema } from './driver.validation';

const router = Router();

router.patch(
  '/availability',
  authenticate,
  authorizeRoles('driver'),
  validateBody(updateAvailabilitySchema),
  updateAvailability
);

router.get(
  '/available-rides',
  authenticate,
  authorizeRoles('driver'),
  getAvailableRides
);

export default router;