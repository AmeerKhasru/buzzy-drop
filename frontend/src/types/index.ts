export type UserRole = 'customer' | 'driver' | 'admin';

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

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Ride {
  id: number;
  customer_id: number;
  driver_id: number | null;
  customer_name?: string;
  driver_name?: string;
  vehicle_type?: string;
  vehicle_plate?: string;
  service_type: 'ride' | 'delivery';
  pickup_location: string;
  dropoff_location: string;
  package_note: string | null;
  fare: string;
  status: RideStatus;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface RideLog {
  id: number;
  ride_id: number;
  from_status: RideStatus | null;
  to_status: RideStatus;
  changed_by: number;
  changed_by_name: string;
  changed_by_role: UserRole;
  created_at: string;
}