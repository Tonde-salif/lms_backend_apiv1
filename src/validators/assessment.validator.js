import { z } from 'zod';

export const createAssessmentSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    type: z.enum(['QUIZ', 'EXAM', 'ASSIGNMENT']),
    totalMarks: z.number().int().positive()
  }),
  params: z.object({
    slug: z.string().min(1),
    courseId: z.string().uuid()
  }).passthrough()
});

export const updateAssessmentSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    type: z.enum(['QUIZ', 'EXAM', 'ASSIGNMENT']).optional(),
    totalMarks: z.number().int().positive().optional()
  }),
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});

export const submitAssessmentSchema = z.object({
  body: z.object({
    score: z.number().min(0)
  }),
  params: z.object({
    slug: z.string().min(1),
    assessmentId: z.string().uuid()
  }).passthrough()
});

export const assessmentIdParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
    id: z.string().uuid()
  }).passthrough()
});
