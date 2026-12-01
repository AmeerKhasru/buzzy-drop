
import { AppError } from '../../utils/AppError';
import {
  canDriverManuallyTransition,
  DriverAvailabilityStatus,
} from '../../utils/stateMachine';
import {
  findAvailableRides,
  findDriverByUserId,
  updateDriverAvailability,
} from './driver.repository';

export const changeDriverAvailability = async (
  userId: number,
  nextStatus: DriverAvailabilityStatus
) => {
  const driver = await findDriverByUserId(userId);
  if (!driver) {
    throw new AppError(404, 'Driver profile not found');
  }

  if (driver.availability_status === nextStatus) {
    return driver;
  }

  if (!canDriverManuallyTransition(driver.availability_status, nextStatus)) {
    throw new AppError(
      400,
      `Cannot change availability from '${driver.availability_status}' to '${nextStatus}' while on an active trip`
    );
  }

  const updated = await updateDriverAvailability(
    driver.id,
    nextStatus,
    driver.version
  );

  if (!updated) {
    throw new AppError(
      409,
      'Driver status was updated concurrently. Please try again.'
    );
  }

  return updated;
};

export const getOpenRidesForDrivers = async (userId: number) => {
  const driver = await findDriverByUserId(userId);
  if (!driver) {
    throw new AppError(404, 'Driver profile not found');
  }

  return findAvailableRides();
};