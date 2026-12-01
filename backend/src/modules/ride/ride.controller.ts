import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { sendResponse } from '../../utils/apiResponse';
import {
  acceptRideRequest,
  createRideRequest,
  fetchRideHistory,
  fetchRideLogs,
  transitionRideStatus,
} from './ride.service';

const parseRideId = (rawId: string | string[] | undefined): number => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Invalid ride ID');
  }
  return id;
};

export const createRide = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ride = await createRideRequest(req.user!.id, req.body);
    sendResponse(res, 201, 'Ride/delivery request created successfully', ride);
  } catch (error) {
    next(error);
  }
};

export const acceptRide = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rideId = parseRideId(req.params.id);
    const ride = await acceptRideRequest(rideId, req.user!.id);
    sendResponse(res, 200, 'Ride accepted successfully', ride);
  } catch (error) {
    next(error);
  }
};

export const updateRideStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rideId = parseRideId(req.params.id);
    const ride = await transitionRideStatus(rideId, req.user!, req.body);
    sendResponse(res, 200, 'Ride status updated successfully', ride);
  } catch (error) {
    next(error);
  }
};

export const getRideHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rides = await fetchRideHistory(req.user!);
    sendResponse(res, 200, 'Ride history retrieved successfully', rides);
  } catch (error) {
    next(error);
  }
};

export const getRideLogs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rideId = parseRideId(req.params.id);
    const logs = await fetchRideLogs(rideId, req.user!);
    sendResponse(res, 200, 'Ride audit logs retrieved successfully', logs);
  } catch (error) {
    next(error);
  }
};