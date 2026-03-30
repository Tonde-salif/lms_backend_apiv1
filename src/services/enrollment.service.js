import { prisma } from '../lib/prisma.js';

/**
 * Enrolls a student in a published course within the tenant.
 */
export const enrollService = async ({ tenantId, userId, courseId }) => {
  return prisma.$transaction(async (tx) => {
    const course = await tx.course.findFirst({
      where: { id: courseId, tenantId, deletedAt: null }
    });

    if (!course) {
      const err = new Error('Course not found or access denied');
      err.status = 404;
      throw err;
    }

    if (!course.isPublished) {
      const err = new Error('Cannot enroll in an unpublished course');
      err.status = 400;
      throw err;
    }

    const existing = await tx.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } }
    });

    if (existing) {
      const err = new Error('Already enrolled in this course');
      err.status = 409;
      throw err;
    }

    return tx.enrollment.create({
      data: { tenantId, userId, courseId }
    });
  });
};

/**
 * Lists all enrollments for a course (INSTRUCTOR / ADMIN).
 */
export const getCourseEnrollmentsService = async ({ tenantId, courseId, userId, roles }) => {
  const where = { id: courseId, tenantId, deletedAt: null };
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;

  const course = await prisma.course.findFirst({ where });
  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.enrollment.findMany({
    where: { courseId, tenantId, deletedAt: null },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } }
    },
    orderBy: { enrolledAt: 'desc' }
  });
};

/**
 * Soft-deletes an enrollment (unenroll a student).
 */
export const unenrollService = async ({ enrollmentId, tenantId, userId, roles }) => {
  const enrollment = await prisma.enrollment.findFirst({
    where: { id: enrollmentId, tenantId, deletedAt: null }
  });

  if (!enrollment) {
    const err = new Error('Enrollment not found');
    err.status = 404;
    throw err;
  }

  const isAdmin = roles.includes('ADMIN');
  const isSelf = enrollment.userId === userId;

  if (!isAdmin && !isSelf) {
    const err = new Error('Forbidden: you cannot remove this enrollment');
    err.status = 403;
    throw err;
  }

  return prisma.enrollment.update({
    where: { id: enrollmentId },
    data: { deletedAt: new Date() }
  });
};
