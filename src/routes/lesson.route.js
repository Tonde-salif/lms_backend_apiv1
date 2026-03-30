import { Router } from 'express';
import { createLesson, getLessons, getLessonById, updateLesson, deleteLesson } from '../controllers/lesson.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { createLessonSchema, updateLessonSchema, lessonIdParamSchema } from '../validators/lesson.validator.js';

const lessonRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Lessons
 *   description: Lesson management within a course
 */

/**
 * @swagger
 * /{slug}/courses/{courseId}/lessons:
 *   post:
 *     summary: Create a lesson in a course
 *     tags: [Lessons]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, order]
 *             properties:
 *               title:   { type: string, example: "Variables and Types" }
 *               content: { type: string }
 *               order:   { type: integer, example: 1 }
 *     responses:
 *       201: { description: Lesson created }
 *       404: { description: Course not found }
 *       409: { description: Order already taken }
 *   get:
 *     summary: List all lessons in a course
 *     tags: [Lessons]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of lessons ordered by position
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 lessons:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Lesson' }
 */
lessonRouter.post('/:slug/courses/:courseId/lessons', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(createLessonSchema), createLesson);
lessonRouter.get('/:slug/courses/:courseId/lessons', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), getLessons);

/**
 * @swagger
 * /{slug}/courses/{courseId}/lessons/{id}:
 *   get:
 *     summary: Get a lesson by ID
 *     tags: [Lessons]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Lesson details }
 *       404: { description: Lesson not found }
 *   put:
 *     summary: Update a lesson
 *     tags: [Lessons]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:   { type: string }
 *               content: { type: string }
 *               order:   { type: integer }
 *     responses:
 *       200: { description: Lesson updated }
 *       404: { description: Lesson not found }
 *       409: { description: Order conflict }
 *   delete:
 *     summary: Delete (soft) a lesson
 *     tags: [Lessons]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Lesson deleted }
 *       404: { description: Lesson not found }
 */
lessonRouter.get('/:slug/courses/:courseId/lessons/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), validateRequest(lessonIdParamSchema), getLessonById);
lessonRouter.put('/:slug/courses/:courseId/lessons/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(updateLessonSchema), updateLesson);
lessonRouter.delete('/:slug/courses/:courseId/lessons/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(lessonIdParamSchema), deleteLesson);

export default lessonRouter;
