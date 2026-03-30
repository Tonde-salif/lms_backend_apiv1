import { z } from 'zod';

export const registerTenantSchema = z.object({
  body: z.object({
    companyName: z.string().min(2).max(100),
    firstName: z.string().min(1).max(50),
    lastName: z.string().min(1).max(50),
    email: z.string().email(),
    password: z.string().min(8).max(128)
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  }),
  params: z.object({
    slug: z.string().min(1)
  }).passthrough()
});

export const registerUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(50),
    lastName: z.string().min(1).max(50),
    email: z.string().email(),
    password: z.string().min(8).max(128)
  }),
  params: z.object({
    slug: z.string().min(1)
  }).passthrough()
});
