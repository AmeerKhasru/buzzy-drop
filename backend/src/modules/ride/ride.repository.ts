import { PoolClient } from 'pg';
import { query } from '../../config/db';
import { DriverAvailabilityStatus, RideStatus } from '../../utils/stateMachine';

export interface RideRecord {
  id: number;
  customer_id: number;
  driver_id: number | null;
  service_type: 'ride' | 'delivery';
  pickup_location: string;
  dropoff_location: string;
  package_note: string | null;
  fare: string;
  status: RideStatus;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export interface LockedDriverRecord {
  id: number;
  user_id: number;
  availability_status: DriverAvailabilityStatus;
  version: number;
}

export const insertRideWithClient = async (
  client: PoolClient,
  data: {
    customer_id: number;
    service_type: 'ride' | 'delivery';
    pickup_location: string;
    dropoff_location: string;
    package_note?: string;
    fare: number;
  }
): Promise<RideRecord> => {
  const result = await client.query<RideRecord>(
    `INSERT INTO rides (
       customer_id, service_type, pickup_location, dropoff_location, package_note, fare, status
     )
     VALUES ($1, $2, $3, $4, $5, $6, 'requested')
     RETURNING *`,
    [
      data.customer_id,
      data.service_type,
      data.pickup_location,
      data.dropoff_location,
      data.package_note || null,
      data.fare,
    ]
  );
  return result.rows[0];
};

export const insertRideStatusLogWithClient = async (
  client: PoolClient,
  data: {
    ride_id: number;
    from_status: RideStatus | null;
    to_status: RideStatus;
    changed_by: number;
  }
): Promise<void> => {
  await client.query(
    `INSERT INTO ride_status_logs (ride_id, from_status, to_status, changed_by)
     VALUES ($1, $2, $3, $4)`,
    [data.ride_id, data.from_status, data.to_status, data.changed_by]
  );
};

export const lockRideForUpdate = async (
  client: PoolClient,
  rideId: number
): Promise<RideRecord | null> => {
  const result = await client.query<RideRecord>(
    `SELECT * FROM rides WHERE id = $1 FOR UPDATE`,
    [rideId]
  );
  return result.rows[0] || null;
};

export const lockDriverByUserIdForUpdate = async (
  client: PoolClient,
  userId: number
): Promise<LockedDriverRecord | null> => {
  const result = await client.query<LockedDriverRecord>(
    `SELECT id, user_id, availability_status, version
     FROM drivers
     WHERE user_id = $1
     FOR UPDATE`,
    [userId]
  );
  return result.rows[0] || null;
};

export const lockDriverByIdForUpdate = async (
  client: PoolClient,
  driverId: number
): Promise<LockedDriverRecord | null> => {
  const result = await client.query<LockedDriverRecord>(
    `SELECT id, user_id, availability_status, version
     FROM drivers
     WHERE id = $1
     FOR UPDATE`,
    [driverId]
  );
  return result.rows[0] || null;
};

export const assignDriverToRideOptimistic = async (
  client: PoolClient,
  rideId: number,
  driverId: number,
  expectedVersion: number
): Promise<RideRecord | null> => {
  const result = await client.query<RideRecord>(
    `UPDATE rides
     SET driver_id = $1,
         status = 'assigned',
         version = version + 1
     WHERE id = $2 AND status = 'requested' AND version = $3
     RETURNING *`,
    [driverId, rideId, expectedVersion]
  );
  return result.rows[0] || null;
};

export const updateRideStatusOptimistic = async (
  client: PoolClient,
  rideId: number,
  nextStatus: RideStatus,
  expectedVersion: number
): Promise<RideRecord | null> => {
  const result = await client.query<RideRecord>(
    `UPDATE rides
     SET status = $1,
         version = version + 1
     WHERE id = $2 AND version = $3
     RETURNING *`,
    [nextStatus, rideId, expectedVersion]
  );
  return result.rows[0] || null;
};

export const updateDriverStatusOptimistic = async (
  client: PoolClient,
  driverId: number,
  nextStatus: DriverAvailabilityStatus,
  expectedVersion: number
): Promise<LockedDriverRecord | null> => {
  const result = await client.query<LockedDriverRecord>(
    `UPDATE drivers
     SET availability_status = $1,
         version = version + 1
     WHERE id = $2 AND version = $3
     RETURNING id, user_id, availability_status, version`,
    [nextStatus, driverId, expectedVersion]
  );
  return result.rows[0] || null;
};

export const getRidesHistoryByRole = async (
  userId: number,
  role: 'customer' | 'driver' | 'admin'
) => {
  if (role === 'customer') {
    const result = await query(
      `SELECT
         r.*,
         du.name AS driver_name,
         d.vehicle_type,
         d.vehicle_plate
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       LEFT JOIN users du ON d.user_id = du.id
       WHERE r.customer_id = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  if (role === 'driver') {
    const result = await query(
      `SELECT
         r.*,
         cu.name AS customer_name
       FROM rides r
       JOIN drivers d ON r.driver_id = d.id
       JOIN users cu ON r.customer_id = cu.id
       WHERE d.user_id = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  const result = await query(
    `SELECT
       r.*,
       cu.name AS customer_name,
       du.name AS driver_name,
       d.vehicle_type,
       d.vehicle_plate
     FROM rides r
     JOIN users cu ON r.customer_id = cu.id
     LEFT JOIN drivers d ON r.driver_id = d.id
     LEFT JOIN users du ON d.user_id = du.id
     ORDER BY r.created_at DESC`
  );
  return result.rows;
};

export const getRideAuditLogs = async (rideId: number) => {
  const result = await query(
    `SELECT
       l.id,
       l.ride_id,
       l.from_status,
       l.to_status,
       l.changed_by,
       u.name AS changed_by_name,
       u.role AS changed_by_role,
       l.created_at
     FROM ride_status_logs l
     JOIN users u ON l.changed_by = u.id
     WHERE l.ride_id = $1
     ORDER BY l.created_at ASC`,
    [rideId]
  );
  return result.rows;
};