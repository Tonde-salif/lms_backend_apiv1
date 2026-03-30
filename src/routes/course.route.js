import { Router } from 'express';
import { createCourse, getCourses, getCourseById, updateCourse, deleteCourse } from '../controllers/course.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { createCourseSchema, updateCourseSchema, courseIdParamSchema } from '../validators/course.validator.js';

const courseRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course management (tenant-scoped)
 */

/**
 * @swagger
 * /{slug}/courses:
 *   post:
 *     summary: Create a new course
 *     tags: [Courses]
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
 *             required: [title]
 *             properties:
 *               title:       { type: string, example: "Intro to Node.js" }
 *               description: { type: string }
 *               isPublished: { type: boolean, default: false }
 *     responses:
 *       201:
 *         description: Course created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 course:  { $ref: '#/components/schemas/Course' }
 *       400: { description: Validation error }
 *       403: { description: Forbidden }
 *   get:
 *     summary: List courses (role-filtered)
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: published
 *         schema: { type: boolean }
 *         description: Filter by published status (ADMIN only)
 *     responses:
 *       200:
 *         description: Paginated list of courses
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Pagination'
 *                 - type: object
 *                   properties:
 *                     courses:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/Course' }
 */
courseRouter.post('/:slug/courses', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(createCourseSchema), createCourse);
courseRouter.get('/:slug/courses', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), getCourses);

/**
 * @swagger
 * /{slug}/courses/{id}:
 *   get:
 *     summary: Get a course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Course details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 course:  { $ref: '#/components/schemas/Course' }
 *       404: { description: Course not found }
 *   put:
 *     summary: Update a course
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               isPublished: { type: boolean }
 *     responses:
 *       200: { description: Course updated }
 *       403: { description: Forbidden }
 *       404: { description: Course not found }
 *   delete:
 *     summary: Delete (soft) a course
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Course deleted }
 *       403: { description: Forbidden }
 *       404: { description: Course not found }
 */
courseRouter.get('/:slug/courses/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), validateRequest(courseIdParamSchema), getCourseById);
courseRouter.put('/:slug/courses/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(updateCourseSchema), updateCourse);
courseRouter.delete('/:slug/courses/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(courseIdParamSchema), deleteCourse);

export default courseRouter;
