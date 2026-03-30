import { prisma } from '../lib/prisma.js';

/**
 * Marks a lesson as completed for a student. Tenant-scoped.
 */
export const markLessonCompletedService = async ({ tenantId, userId, lessonId }) => {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.findFirst({
      where: { id: lessonId, tenantId, deletedAt: null },
      include: { course: { select: { id: true } } }
    });

    if (!lesson) {
      const err = new Error('Lesson not found or access denied');
      err.status = 404;
      throw err;
    }

    const enrollment = await tx.enrollment.findFirst({
      where: { userId, courseId: lesson.course.id, tenantId, deletedAt: null }
    });

    if (!enrollment) {
      const err = new Error('You must be enrolled in this course to mark progress');
      err.status = 403;
      throw err;
    }

    const existing = await tx.progress.findUnique({
      where: { userId_lessonId: { userId, lessonId } }
    });

    if (existing) {
      const err = new Error('Lesson already marked as completed');
      err.status = 409;
      throw err;
    }

    return tx.progress.create({
      data: { tenantId, userId, lessonId, completed: true, completedAt: new Date() }
    });
  });
};

/**
 * Returns a student's progress across all lessons in all enrolled courses.
 */
export const getMyProgressService = async ({ tenantId, userId, courseId }) => {
  const where = { tenantId, userId, deletedAt: null };

  if (courseId) {
    where.lesson = { courseId, deletedAt: null };
  }

  return prisma.progress.findMany({
    where,
    include: {
      lesson: { select: { id: true, title: true, order: true, courseId: true } }
    },
    orderBy: { completedAt: 'desc' }
  });
};
