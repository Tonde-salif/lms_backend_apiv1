import {
  createCourseService,
  getCoursesService,
  getCourseByIdService,
  updateCourseService,
  deleteCourseService
} from '../services/course.service.js';

export const createCourse = async (req, res, next) => {
  try {
    const { title, description, isPublished } = req.body;
    const course = await createCourseService({
      tenantId: req.user.tenantId,
      instructorId: req.user.id,
      title,
      description,
      isPublished
    });
    res.status(201).json({ success: true, message: 'Course created', course });
  } catch (error) {
    next(error);
  }
};

export const getCourses = async (req, res, next) => {
  try {
    const { page, limit, published } = req.query;
    const data = await getCoursesService({
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles,
      page,
      limit,
      published
    });
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
};

export const getCourseById = async (req, res, next) => {
  try {
    const course = await getCourseByIdService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles
    });
    res.status(200).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const course = await updateCourseService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles,
      data: req.body
    });
    res.status(200).json({ success: true, message: 'Course updated', course });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    await deleteCourseService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles
    });
    res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (error) {
    next(error);
  }
};
