import { z } from 'zod';

export const enrollmentParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
    courseId: z.string().uuid()
  }).passthrough()
});

export const progressSchema = z.object({
  body: z.object({
    lessonId: z.string().uuid()
  }),
  params: z.object({
    slug: z.string().min(1)
  }).passthrough()
});
