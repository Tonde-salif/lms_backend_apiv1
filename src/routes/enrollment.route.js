import { Router } from 'express';
import { courseEnrollment, getCourseEnrollments, unenroll } from '../controllers/enrollment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { enrollmentParamSchema } from '../validators/enrollment.validator.js';

const enrollRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: Student course enrollments
 */

/**
 * @swagger
 * /{slug}/courses/{courseId}/enrollments:
 *   post:
 *     summary: Enroll the authenticated student in a course
 *     tags: [Enrollments]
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
 *       201: { description: Enrolled successfully }
 *       400: { description: Course is not published }
 *       404: { description: Course not found }
 *       409: { description: Already enrolled }
 *   get:
 *     summary: List all enrollments for a course (ADMIN / INSTRUCTOR)
 *     tags: [Enrollments]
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
 *         description: List of enrollments with user info
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 enrollments:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Enrollment' }
 *       403: { description: Forbidden }
 */
enrollRouter.post('/:slug/courses/:courseId/enrollments', authenticate, authorize('STUDENT'), validateRequest(enrollmentParamSchema), courseEnrollment);
enrollRouter.get('/:slug/courses/:courseId/enrollments', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(enrollmentParamSchema), getCourseEnrollments);

/**
 * @swagger
 * /{slug}/enrollments/{enrollmentId}:
 *   delete:
 *     summary: Unenroll from a course (self or ADMIN)
 *     tags: [Enrollments]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: enrollmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Unenrolled successfully }
 *       403: { description: Forbidden }
 *       404: { description: Enrollment not found }
 */
enrollRouter.delete('/:slug/enrollments/:enrollmentId', authenticate, unenroll);

export default enrollRouter;
