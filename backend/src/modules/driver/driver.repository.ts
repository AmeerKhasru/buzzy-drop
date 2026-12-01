import { query } from '../../config/db';
import { DriverAvailabilityStatus } from '../../utils/stateMachine';

export interface DriverProfile {
  id: number;
  user_id: number;
  vehicle_type: string;
  vehicle_plate: string;
  availability_status: DriverAvailabilityStatus;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export interface OpenRideRow {
  id: number;
  customer_id: number;
  customer_name: string;
  service_type: string;
  pickup_location: string;
  dropoff_location: string;
  package_note: string | null;
  fare: string;
  status: string;
  version: number;
  created_at: Date;
}

export const findDriverByUserId = async (
  userId: number
): Promise<DriverProfile | null> => {
  const result = await query<DriverProfile>(
    `SELECT id, user_id, vehicle_type, vehicle_plate, availability_status, version, created_at, updated_at
     FROM drivers
     WHERE user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
};

export const updateDriverAvailability = async (
  driverId: number,
  nextStatus: DriverAvailabilityStatus,
  currentVersion: number
): Promise<DriverProfile | null> => {
  const result = await query<DriverProfile>(
    `UPDATE drivers
     SET availability_status = $1,
         version = version + 1
     WHERE id = $2 AND version = $3
     RETURNING id, user_id, vehicle_type, vehicle_plate, availability_status, version, created_at, updated_at`,
    [nextStatus, driverId, currentVersion]
  );
  return result.rows[0] || null;
};

export const findAvailableRides = async (): Promise<OpenRideRow[]> => {
  const result = await query<OpenRideRow>(
    `SELECT
       r.id,
       r.customer_id,
       u.name AS customer_name,
       r.service_type,
       r.pickup_location,
       r.dropoff_location,
       r.package_note,
       r.fare,
       r.status,
       r.version,
       r.created_at
     FROM rides r
     JOIN users u ON r.customer_id = u.id
     WHERE r.status = 'requested'
     ORDER BY r.created_at ASC`
  );
  return result.rows;
};