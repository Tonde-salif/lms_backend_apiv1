import { markLessonCompletedService, getMyProgressService } from '../services/progress.service.js';

export const markLessonCompleted = async (req, res, next) => {
  try {
    const { lessonId } = req.body;
    const progress = await markLessonCompletedService({
      tenantId: req.user.tenantId,
      userId: req.user.id,
      lessonId
    });
    res.status(201).json({ success: true, message: 'Lesson completed', progress });
  } catch (error) {
    next(error);
  }
};

export const getMyProgress = async (req, res, next) => {
  try {
    const { courseId } = req.query;
    const progress = await getMyProgressService({
      tenantId: req.user.tenantId,
      userId: req.user.id,
      courseId
    });
    res.status(200).json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};
