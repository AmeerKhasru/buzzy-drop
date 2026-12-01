import { withTransaction } from '../../config/db';
import { AppError } from '../../utils/AppError';
import {
  canTransitionRide,
  getNextDriverStatusForRide,
  RideStatus,
} from '../../utils/stateMachine';
import { CreateRideInput, UpdateRideStatusInput } from './ride.validation';
import {
  assignDriverToRideOptimistic,
  getRideAuditLogs,
  getRidesHistoryByRole,
  insertRideStatusLogWithClient,
  insertRideWithClient,
  lockDriverByIdForUpdate,
  lockDriverByUserIdForUpdate,
  lockRideForUpdate,
  updateDriverStatusOptimistic,
  updateRideStatusOptimistic,
} from './ride.repository';

export const createRideRequest = async (
  customerId: number,
  payload: CreateRideInput
) => {
  return withTransaction(async (client) => {
    const ride = await insertRideWithClient(client, {
      customer_id: customerId,
      service_type: payload.service_type,
      pickup_location: payload.pickup_location,
      dropoff_location: payload.dropoff_location,
      package_note: payload.package_note,
      fare: payload.fare,
    });

    await insertRideStatusLogWithClient(client, {
      ride_id: ride.id,
      from_status: null,
      to_status: 'requested',
      changed_by: customerId,
    });

    return ride;
  });
};

export const acceptRideRequest = async (
  rideId: number,
  driverUserId: number
) => {
  return withTransaction(async (client) => {
    // 1. Pessimistic lock on both driver and ride rows
    const driver = await lockDriverByUserIdForUpdate(client, driverUserId);
    if (!driver) {
      throw new AppError(404, 'Driver profile not found');
    }

    if (driver.availability_status !== 'available') {
      throw new AppError(
        409,
        `Driver is currently '${driver.availability_status}' and cannot accept a new ride`
      );
    }

    const ride = await lockRideForUpdate(client, rideId);
    if (!ride) {
      throw new AppError(404, 'Ride request not found');
    }

    if (!canTransitionRide(ride.status, 'assigned')) {
      throw new AppError(
        409,
        `Ride is already '${ride.status}' and cannot be accepted`
      );
    }

    // 2. Optimistic version check update on ride & driver
    const updatedRide = await assignDriverToRideOptimistic(
      client,
      ride.id,
      driver.id,
      ride.version
    );
    if (!updatedRide) {
      throw new AppError(
        409,
        'Ride was already accepted by another driver'
      );
    }

    const updatedDriver = await updateDriverStatusOptimistic(
      client,
      driver.id,
      'assigned',
      driver.version
    );
    if (!updatedDriver) {
      throw new AppError(409, 'Concurrent driver state conflict detected');
    }

    // 3. Audit trail
    await insertRideStatusLogWithClient(client, {
      ride_id: ride.id,
      from_status: ride.status,
      to_status: 'assigned',
      changed_by: driverUserId,
    });

    return updatedRide;
  });
};

export const transitionRideStatus = async (
  rideId: number,
  actor: { id: number; role: 'customer' | 'driver' | 'admin' },
  payload: UpdateRideStatusInput
) => {
  const nextStatus = payload.status as RideStatus;

  return withTransaction(async (client) => {
    const ride = await lockRideForUpdate(client, rideId);
    if (!ride) {
      throw new AppError(404, 'Ride not found');
    }

    if (payload.version !== undefined && ride.version !== payload.version) {
      throw new AppError(
        409,
        'Stale ride version: ride was updated by another request'
      );
    }

    // Role & ownership authorization rules
    if (actor.role === 'customer') {
      if (ride.customer_id !== actor.id) {
        throw new AppError(403, 'Forbidden: You do not own this ride');
      }
      if (nextStatus !== 'cancelled') {
        throw new AppError(403, 'Customers can only cancel a ride');
      }
    } else if (actor.role === 'driver') {
      const driver = await lockDriverByUserIdForUpdate(client, actor.id);
      if (!driver || ride.driver_id !== driver.id) {
        throw new AppError(403, 'Forbidden: You are not assigned to this ride');
      }
      if (!['in_transit', 'completed', 'cancelled'].includes(nextStatus)) {
        throw new AppError(403, 'Invalid status transition for driver');
      }
    }

    // State machine transition check
    if (!canTransitionRide(ride.status, nextStatus)) {
      throw new AppError(
        400,
        `Invalid state transition from '${ride.status}' to '${nextStatus}'`
      );
    }

    const updatedRide = await updateRideStatusOptimistic(
      client,
      ride.id,
      nextStatus,
      ride.version
    );
    if (!updatedRide) {
      throw new AppError(409, 'Concurrent update conflict on ride');
    }

    // Sync assigned driver's availability status if a driver is attached
    if (ride.driver_id) {
      const assignedDriver = await lockDriverByIdForUpdate(
        client,
        ride.driver_id
      );
      const nextDriverStatus = getNextDriverStatusForRide(nextStatus);

      if (assignedDriver && nextDriverStatus) {
        await updateDriverStatusOptimistic(
          client,
          assignedDriver.id,
          nextDriverStatus,
          assignedDriver.version
        );
      }
    }

    await insertRideStatusLogWithClient(client, {
      ride_id: ride.id,
      from_status: ride.status,
      to_status: nextStatus,
      changed_by: actor.id,
    });

    return updatedRide;
  });
};

export const fetchRideHistory = async (actor: {
  id: number;
  role: 'customer' | 'driver' | 'admin';
}) => {
  return getRidesHistoryByRole(actor.id, actor.role);
};

export const fetchRideLogs = async (
  rideId: number,
  actor: { id: number; role: 'customer' | 'driver' | 'admin' }
) => {
  return withTransaction(async (client) => {
    const ride = await lockRideForUpdate(client, rideId);
    if (!ride) {
      throw new AppError(404, 'Ride not found');
    }

    if (actor.role === 'customer' && ride.customer_id !== actor.id) {
      throw new AppError(403, 'Forbidden: Access denied');
    }

    if (actor.role === 'driver') {
      const driver = await lockDriverByUserIdForUpdate(client, actor.id);
      if (!driver || ride.driver_id !== driver.id) {
        throw new AppError(403, 'Forbidden: Access denied');
      }
    }

    return getRideAuditLogs(rideId);
  });
};