import {
  createLessonService,
  getLessonsService,
  getLessonByIdService,
  updateLessonService,
  deleteLessonService
} from '../services/lesson.service.js';

export const createLesson = async (req, res, next) => {
  try {
    const { title, content, order } = req.body;
    const { courseId } = req.params;
    const lesson = await createLessonService({
      tenantId: req.user.tenantId,
      courseId,
      title,
      content,
      order
    });
    res.status(201).json({ success: true, message: 'Lesson created', lesson });
  } catch (error) {
    next(error);
  }
};

export const getLessons = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const lessons = await getLessonsService({ tenantId: req.user.tenantId, courseId });
    res.status(200).json({ success: true, lessons });
  } catch (error) {
    next(error);
  }
};

export const getLessonById = async (req, res, next) => {
  try {
    const { courseId, id } = req.params;
    const lesson = await getLessonByIdService({ id, courseId, tenantId: req.user.tenantId });
    res.status(200).json({ success: true, lesson });
  } catch (error) {
    next(error);
  }
};

export const updateLesson = async (req, res, next) => {
  try {
    const { courseId, id } = req.params;
    const lesson = await updateLessonService({
      id,
      courseId,
      tenantId: req.user.tenantId,
      data: req.body
    });
    res.status(200).json({ success: true, message: 'Lesson updated', lesson });
  } catch (error) {
    next(error);
  }
};

export const deleteLesson = async (req, res, next) => {
  try {
    const { courseId, id } = req.params;
    await deleteLessonService({ id, courseId, tenantId: req.user.tenantId });
    res.status(200).json({ success: true, message: 'Lesson deleted' });
  } catch (error) {
    next(error);
  }
};
