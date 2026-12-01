import { PoolClient } from 'pg';
import { query } from '../../config/db';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'driver' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface DriverRecord {
  id: number;
  user_id: number;
  vehicle_type: string;
  vehicle_plate: string;
  availability_status: string;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export const findUserByEmail = async (email: string): Promise<UserRecord | null> => {
  const result = await query<UserRecord>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );
  return result.rows[0] || null;
};

export const createUserWithClient = async (
  client: PoolClient,
  data: { name: string; email: string; password: string; role: string }
): Promise<Omit<UserRecord, 'password'>> => {
  const result = await client.query<Omit<UserRecord, 'password'>>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [data.name, data.email, data.password, data.role]
  );
  return result.rows[0];
};

export const createDriverProfileWithClient = async (
  client: PoolClient,
  data: { user_id: number; vehicle_type: string; vehicle_plate: string }
): Promise<DriverRecord> => {
  const result = await client.query<DriverRecord>(
    `INSERT INTO drivers (user_id, vehicle_type, vehicle_plate)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, vehicle_type, vehicle_plate, availability_status, version, created_at, updated_at`,
    [data.user_id, data.vehicle_type, data.vehicle_plate]
  );
  return result.rows[0];
};