import { z } from 'zod';

export const createLessonSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    content: z.string().max(10000).optional(),
    order: z.number().int().positive()
  }),
  params: z.object({
    slug: z.string().min(1),
    courseId: z.string().uuid()
  }).passthrough()
});

export const updateLessonSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    content: z.string().max(10000).optional(),
    order: z.number().int().positive().optional()
  }),
  params: z.object({
    slug: z.string().min(1),
    courseId: z.string().uuid(),
    id: z.string().uuid()
  }).passthrough()
});

export const lessonIdParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
    courseId: z.string().uuid(),
    id: z.string().uuid()
  }).passthrough()
});
