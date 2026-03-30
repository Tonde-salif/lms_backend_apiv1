import { z } from 'zod';

export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    description: z.string().max(2000).optional(),
    isPublished: z.boolean().optional()
  }),
  params: z.object({ slug: z.string().min(1) }).passthrough()
});

export const updateCourseSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    description: z.string().max(2000).optional(),
    isPublished: z.boolean().optional()
  }),
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});

export const courseIdParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});
