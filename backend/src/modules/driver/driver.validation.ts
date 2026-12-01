import { z } from 'zod';

export const updateAvailabilitySchema = z.object({
  availability_status: z.enum(['available', 'offline'], {
    error: () => ({
      message: "availability_status must be either 'available' or 'offline'",
    }),
  }),
});

export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>;