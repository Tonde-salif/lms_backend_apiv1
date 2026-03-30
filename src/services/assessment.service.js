import { prisma } from '../lib/prisma.js';

/**
 * Creates an assessment under a course for a tenant.
 */
export const createAssessmentService = async ({ tenantId, courseId, userId, roles, title, type, totalMarks }) => {
  const where = { id: courseId, tenantId, deletedAt: null };
  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) where.instructorId = userId;

  const course = await prisma.course.findFirst({ where });
  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.assessment.create({
    data: { tenantId, courseId, title, type, totalMarks }
  });
};

/**
 * Returns all assessments for a course, scoped to tenant.
 */
export const getAssessmentsService = async ({ tenantId, courseId }) => {
  const course = await prisma.course.findFirst({ where: { id: courseId, tenantId, deletedAt: null } });
  if (!course) {
    const err = new Error('Course not found or access denied');
    err.status = 404;
    throw err;
  }

  return prisma.assessment.findMany({
    where: { courseId, tenantId, deletedAt: null },
    orderBy: { createdAt: 'asc' }
  });
};

/**
 * Returns a single assessment by ID, scoped to tenant.
 */
export const getAssessmentByIdService = async ({ id, tenantId }) => {
  const assessment = await prisma.assessment.findFirst({
    where: { id, tenantId, deletedAt: null },
    include: { course: { select: { id: true, title: true } } }
  });
  if (!assessment) {
    const err = new Error('Assessment not found');
    err.status = 404;
    throw err;
  }
  return assessment;
};

/**
 * Updates an assessment. Instructor must own the parent course.
 */
export const updateAssessmentService = async ({ id, tenantId, userId, roles, data }) => {
  const assessment = await prisma.assessment.findFirst({
    where: { id, tenantId, deletedAt: null },
    include: { course: true }
  });
  if (!assessment) {
    const err = new Error('Assessment not found');
    err.status = 404;
    throw err;
  }

  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) {
    if (assessment.course.instructorId !== userId) {
      const err = new Error('Access denied: you do not own this course');
      err.status = 403;
      throw err;
    }
  }

  return prisma.assessment.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.totalMarks !== undefined && { totalMarks: data.totalMarks })
    }
  });
};

/**
 * Soft-deletes an assessment.
 */
export const deleteAssessmentService = async ({ id, tenantId, userId, roles }) => {
  const assessment = await prisma.assessment.findFirst({
    where: { id, tenantId, deletedAt: null },
    include: { course: true }
  });
  if (!assessment) {
    const err = new Error('Assessment not found');
    err.status = 404;
    throw err;
  }

  if (roles.includes('INSTRUCTOR') && !roles.includes('ADMIN')) {
    if (assessment.course.instructorId !== userId) {
      const err = new Error('Access denied: you do not own this course');
      err.status = 403;
      throw err;
    }
  }

  return prisma.assessment.update({ where: { id }, data: { deletedAt: new Date() } });
};

/**
 * Submits an assessment result for a student.
 */
export const submitAssessmentService = async ({ assessmentId, tenantId, userId, score }) => {
  return prisma.$transaction(async (tx) => {
    const assessment = await tx.assessment.findFirst({
      where: { id: assessmentId, tenantId, deletedAt: null }
    });
    if (!assessment) {
      const err = new Error('Assessment not found or access denied');
      err.status = 404;
      throw err;
    }

    const existing = await tx.assessmentResult.findUnique({
      where: { assessmentId_userId: { assessmentId, userId } }
    });
    if (existing) {
      const err = new Error('Assessment already submitted');
      err.status = 409;
      throw err;
    }

    const passed = score >= assessment.totalMarks * 0.5;

    return tx.assessmentResult.create({
      data: { tenantId, assessmentId, userId, score, passed }
    });
  });
};

/**
 * Returns all results for an assessment (INSTRUCTOR / ADMIN).
 */
export const getAssessmentResultsService = async ({ assessmentId, tenantId }) => {
  const assessment = await prisma.assessment.findFirst({
    where: { id: assessmentId, tenantId, deletedAt: null }
  });
  if (!assessment) {
    const err = new Error('Assessment not found');
    err.status = 404;
    throw err;
  }

  return prisma.assessmentResult.findMany({
    where: { assessmentId, tenantId, deletedAt: null },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } }
    },
    orderBy: { submittedAt: 'desc' }
  });
};
