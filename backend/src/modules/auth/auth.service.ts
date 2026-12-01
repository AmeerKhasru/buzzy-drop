import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { withTransaction } from '../../config/db';
import { AppError } from '../../utils/AppError';
import { LoginInput, SignupInput } from './auth.validation';
import {
  createDriverProfileWithClient,
  createUserWithClient,
  findUserByEmail,
} from './auth.repository';

const SALT_ROUNDS = 10;

export const registerUser = async (payload: SignupInput) => {
  const existingUser = await findUserByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  return withTransaction(async (client) => {
    const user = await createUserWithClient(client, {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      role: payload.role,
    });

    if (payload.role === 'driver' && payload.vehicle_type && payload.vehicle_plate) {
      const driverProfile = await createDriverProfileWithClient(client, {
        user_id: user.id,
        vehicle_type: payload.vehicle_type,
        vehicle_plate: payload.vehicle_plate,
      });

      return {
        ...user,
        driver: driverProfile,
      };
    }

    return user;
  });
};

export const loginUser = async (payload: LoginInput) => {
  const user = await findUserByEmail(payload.email);
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email or password');
  }

  const signOptions: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  const token = jwt.sign(
    { id: user.id, role: user.role },
    env.JWT_SECRET,
    signOptions
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};