import { prisma } from '../lib/prisma.js';

/**
 * Creates a lesson under a course, auto-assigning order if not provided.
 */
export const createLessonService = async ({ tenantId, courseId, title, content, order }) => {
  const course = await prisma.course.findFirst({
    where: { id: courseId, tenantId, deletedAt: null }
  });
  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  let lessonOrder = order;
  if (!lessonOrder) {
    const last = await prisma.lesson.findFirst({
      where: { courseId, deletedAt: null },
      orderBy: { order: 'desc' }
    });
    lessonOrder = last ? last.order + 1 : 1;
  }

  const existing = await prisma.lesson.findUnique({ where: { courseId_order: { courseId, order: lessonOrder } } });
  if (existing) {
    const err = new Error(`A lesson with order ${lessonOrder} already exists in this course`);
    err.status = 409;
    throw err;
  }

  return prisma.lesson.create({
    data: { courseId, tenantId, title, content: content ?? '', order: lessonOrder }
  });
};

/**
 * Returns all lessons for a course, sorted by order.
 */
export const getLessonsService = async ({ tenantId, courseId }) => {
  const course = await prisma.course.findFirst({
    where: { id: courseId, tenantId, deletedAt: null }
  });
  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.lesson.findMany({
    where: { courseId, tenantId, deletedAt: null },
    orderBy: { order: 'asc' }
  });
};

/**
 * Returns a single lesson by ID within a course and tenant.
 */
export const getLessonByIdService = async ({ id, courseId, tenantId }) => {
  const lesson = await prisma.lesson.findFirst({
    where: { id, courseId, tenantId, deletedAt: null }
  });
  if (!lesson) {
    const err = new Error('Lesson not found');
    err.status = 404;
    throw err;
  }
  return lesson;
};

/**
 * Updates a lesson. Validates order uniqueness if order is changed.
 */
export const updateLessonService = async ({ id, courseId, tenantId, data }) => {
  const existing = await prisma.lesson.findFirst({
    where: { id, courseId, tenantId, deletedAt: null }
  });
  if (!existing) {
    const err = new Error('Lesson not found');
    err.status = 404;
    throw err;
  }

  if (data.order && data.order !== existing.order) {
    const conflict = await prisma.lesson.findUnique({
      where: { courseId_order: { courseId, order: data.order } }
    });
    if (conflict && conflict.id !== id) {
      const err = new Error(`Order ${data.order} is already taken in this course`);
      err.status = 409;
      throw err;
    }
  }

  return prisma.lesson.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.order !== undefined && { order: data.order })
    }
  });
};

/**
 * Soft-deletes a lesson.
 */
export const deleteLessonService = async ({ id, courseId, tenantId }) => {
  const existing = await prisma.lesson.findFirst({
    where: { id, courseId, tenantId, deletedAt: null }
  });
  if (!existing) {
    const err = new Error('Lesson not found');
    err.status = 404;
    throw err;
  }
  return prisma.lesson.update({ where: { id }, data: { deletedAt: new Date() } });
};
