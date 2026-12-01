export type RideStatus =
  | 'requested'
  | 'assigned'
  | 'in_transit'
  | 'completed'
  | 'cancelled';

export type DriverAvailabilityStatus =
  | 'offline'
  | 'available'
  | 'assigned'
  | 'in_transit';

const RIDE_TRANSITIONS: Record<RideStatus, RideStatus[]> = {
  requested: ['assigned', 'cancelled'],
  assigned: ['in_transit', 'cancelled'],
  in_transit: ['completed'],
  completed: [],
  cancelled: [],
};

const DRIVER_MANUAL_TRANSITIONS: Record<
  DriverAvailabilityStatus,
  DriverAvailabilityStatus[]
> = {
  offline: ['available'],
  available: ['offline'],
  assigned: [],
  in_transit: [],
};

export const canTransitionRide = (
  currentStatus: RideStatus,
  nextStatus: RideStatus
): boolean => {
  return RIDE_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
};

export const canDriverManuallyTransition = (
  currentStatus: DriverAvailabilityStatus,
  nextStatus: DriverAvailabilityStatus
): boolean => {
  return DRIVER_MANUAL_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
};

export const getNextDriverStatusForRide = (
  nextRideStatus: RideStatus
): DriverAvailabilityStatus | null => {
  switch (nextRideStatus) {
    case 'assigned':
      return 'assigned';
    case 'in_transit':
      return 'in_transit';
    case 'completed':
    case 'cancelled':
      return 'available';
    default:
      return null;
  }
};