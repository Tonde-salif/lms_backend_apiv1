import { z } from 'zod';

export const updateUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(50).optional(),
    lastName: z.string().min(1).max(50).optional(),
    email: z.string().email().optional(),
    isActive: z.boolean().optional()
  }),
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});

export const userIdParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});
