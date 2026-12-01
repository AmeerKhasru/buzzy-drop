import { NextFunction, Request, Response } from 'express';
import { sendResponse } from '../../utils/apiResponse';
import {
  changeDriverAvailability,
  getOpenRidesForDrivers,
} from './driver.service';

export const updateAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { availability_status } = req.body;
    const result = await changeDriverAvailability(userId, availability_status);
    sendResponse(res, 200, 'Driver availability updated successfully', result);
  } catch (error) {
    next(error);
  }
};

export const getAvailableRides = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const rides = await getOpenRidesForDrivers(userId);
    sendResponse(res, 200, 'Available rides retrieved successfully', rides);
  } catch (error) {
    next(error);
  }
};