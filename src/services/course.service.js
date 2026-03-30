import { prisma } from '../lib/prisma.js';

/**
 * Creates a course for a tenant, scoped to the instructor.
 */
export const createCourseService = async ({ tenantId, instructorId, title, description, isPublished }) => {
  return prisma.course.create({
    data: {
      tenantId,
      instructorId,
      title,
      description: description ?? '',
      isPublished: isPublished ?? false
    }
  });
};

/**
 * Returns paginated courses, filtered by role-based visibility rules.
 */
export const getCoursesService = async ({ tenantId, userId, roles, page, limit, published }) => {
  const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(parseInt(limit, 10) || 10, 100);
  const skip = (pageNumber - 1) * pageSize;

  const where = { tenantId, deletedAt: null };

  if (roles.includes('STUDENT')) where.isPublished = true;
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;
  if (roles.includes('ADMIN') && published !== undefined) where.isPublished = published === 'true';

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { lessons: true, enrollments: true } }
      }
    }),
    prisma.course.count({ where })
  ]);

  return { page: pageNumber, limit: pageSize, total, totalPages: Math.ceil(total / pageSize), courses };
};

/**
 * Returns a single course by ID, scoped to tenant.
 */
export const getCourseByIdService = async ({ id, tenantId, roles, userId }) => {
  const where = { id, tenantId, deletedAt: null };
  if (roles.includes('STUDENT')) where.isPublished = true;
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;

  const course = await prisma.course.findFirst({
    where,
    include: {
      instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
      lessons: { where: { deletedAt: null }, orderBy: { order: 'asc' } },
      _count: { select: { enrollments: true } }
    }
  });

  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return course;
};

/**
 * Updates a course. Only the instructor who owns it or an ADMIN can update.
 */
export const updateCourseService = async ({ id, tenantId, userId, roles, data }) => {
  const where = { id, tenantId, deletedAt: null };
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;

  const existing = await prisma.course.findFirst({ where });
  if (!existing) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.course.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.isPublished !== undefined && { isPublished: data.isPublished })
    }
  });
};

/**
 * Soft-deletes a course. Only the instructor who owns it or an ADMIN can delete.
 */
export const deleteCourseService = async ({ id, tenantId, userId, roles }) => {
  const where = { id, tenantId, deletedAt: null };
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;

  const existing = await prisma.course.findFirst({ where });
  if (!existing) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.course.update({ where: { id }, data: { deletedAt: new Date() } });
};
