import { z } from 'zod';

export const createRideSchema = z.object({
  service_type: z.enum(['ride', 'delivery']).default('delivery'),
  pickup_location: z.string().trim().min(3, 'Pickup location is required'),
  dropoff_location: z.string().trim().min(3, 'Dropoff location is required'),
  package_note: z.string().trim().max(500).optional(),
  fare: z.number().nonnegative('Fare must be zero or positive'),
});

export const updateRideStatusSchema = z.object({
  status: z.enum(['in_transit', 'completed', 'cancelled'], {
    error: () => ({
      message: "Status must be one of 'in_transit', 'completed', or 'cancelled'",
    }),
  }),
  version: z.number().int().positive().optional(),
});

export type CreateRideInput = z.infer<typeof createRideSchema>;
export type UpdateRideStatusInput = z.infer<typeof updateRideStatusSchema>;