import { Router } from 'express';
import { markLessonCompleted, getMyProgress } from '../controllers/progress.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { progressSchema } from '../validators/enrollment.validator.js';

const progressRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Progress
 *   description: Student lesson progress tracking
 */

/**
 * @swagger
 * /{slug}/progress:
 *   post:
 *     summary: Mark a lesson as completed
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [lessonId]
 *             properties:
 *               lessonId: { type: string, format: uuid }
 *     responses:
 *       201: { description: Lesson marked as completed }
 *       403: { description: Not enrolled in this course }
 *       404: { description: Lesson not found }
 *       409: { description: Lesson already completed }
 *   get:
 *     summary: Get current student's progress
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: courseId
 *         schema: { type: string, format: uuid }
 *         description: Filter progress by course
 *     responses:
 *       200:
 *         description: Student progress list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 progress:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Progress' }
 */
progressRouter.post('/:slug/progress', authenticate, authorize('STUDENT'), validateRequest(progressSchema), markLessonCompleted);
progressRouter.get('/:slug/progress', authenticate, authorize('STUDENT'), getMyProgress);

export default progressRouter;
