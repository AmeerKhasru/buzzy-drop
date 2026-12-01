import { z } from 'zod';

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Invalid email address').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['customer', 'driver', 'admin']).optional().default('customer'),
    vehicle_type: z.enum(['bike', 'cycle', 'car', 'mini_van']).optional(),
    vehicle_plate: z.string().trim().min(3, 'Vehicle plate is required').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'driver') {
      if (!data.vehicle_type) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['vehicle_type'],
          message: 'vehicle_type is required when role is driver',
        });
      }
      if (!data.vehicle_plate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['vehicle_plate'],
          message: 'vehicle_plate is required when role is driver',
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;