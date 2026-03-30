import {
  enrollService,
  getCourseEnrollmentsService,
  unenrollService
} from '../services/enrollment.service.js';

export const courseEnrollment = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const enrollment = await enrollService({
      tenantId: req.user.tenantId,
      userId: req.user.id,
      courseId
    });
    res.status(201).json({ success: true, message: 'Enrolled successfully', enrollment });
  } catch (error) {
    next(error);
  }
};

export const getCourseEnrollments = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const enrollments = await getCourseEnrollmentsService({
      tenantId: req.user.tenantId,
      courseId,
      userId: req.user.id,
      roles: req.user.roles
    });
    res.status(200).json({ success: true, enrollments });
  } catch (error) {
    next(error);
  }
};

export const unenroll = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    await unenrollService({
      enrollmentId,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles
    });
    res.status(200).json({ success: true, message: 'Unenrolled successfully' });
  } catch (error) {
    next(error);
  }
};
