import { Router } from 'express';
import {
  createAssessment, getAssessments, getAssessmentById,
  updateAssessment, deleteAssessment, submitAssessment, getAssessmentResults
} from '../controllers/assessment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import {
  createAssessmentSchema, updateAssessmentSchema,
  submitAssessmentSchema, assessmentIdParamSchema
} from '../validators/assessment.validator.js';

const assessmentRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Assessments
 *   description: Course assessments (quizzes, exams, assignments)
 */

/**
 * @swagger
 * /{slug}/courses/{courseId}/assessments:
 *   post:
 *     summary: Create an assessment for a course (ADMIN / INSTRUCTOR)
 *     tags: [Assessments]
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
 *             required: [title, type, totalMarks]
 *             properties:
 *               title:      { type: string, example: "Midterm Exam" }
 *               type:       { type: string, enum: [QUIZ, EXAM, ASSIGNMENT] }
 *               totalMarks: { type: integer, example: 100 }
 *     responses:
 *       201: { description: Assessment created }
 *       404: { description: Course not found }
 *   get:
 *     summary: List all assessments for a course
 *     tags: [Assessments]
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
 *         description: List of assessments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 assessments:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Assessment' }
 */
assessmentRouter.post('/:slug/courses/:courseId/assessments', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(createAssessmentSchema), createAssessment);
assessmentRouter.get('/:slug/courses/:courseId/assessments', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), getAssessments);

/**
 * @swagger
 * /{slug}/assessments/{id}:
 *   get:
 *     summary: Get an assessment by ID
 *     tags: [Assessments]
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
 *       200: { description: Assessment details }
 *       404: { description: Assessment not found }
 *   put:
 *     summary: Update an assessment (ADMIN / INSTRUCTOR owner)
 *     tags: [Assessments]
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
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:      { type: string }
 *               type:       { type: string, enum: [QUIZ, EXAM, ASSIGNMENT] }
 *               totalMarks: { type: integer }
 *     responses:
 *       200: { description: Assessment updated }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 *   delete:
 *     summary: Delete (soft) an assessment
 *     tags: [Assessments]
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
 *       200: { description: Assessment deleted }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 */
assessmentRouter.get('/:slug/assessments/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR', 'STUDENT'), validateRequest(assessmentIdParamSchema), getAssessmentById);
assessmentRouter.put('/:slug/assessments/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(updateAssessmentSchema), updateAssessment);
assessmentRouter.delete('/:slug/assessments/:id', authenticate, authorize('ADMIN', 'INSTRUCTOR'), validateRequest(assessmentIdParamSchema), deleteAssessment);

/**
 * @swagger
 * /{slug}/assessments/{assessmentId}/submit:
 *   post:
 *     summary: Submit an assessment result (STUDENT only)
 *     tags: [Assessments]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: assessmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [score]
 *             properties:
 *               score: { type: number, example: 85 }
 *     responses:
 *       201: { description: Result submitted, passed field indicates pass/fail }
 *       404: { description: Assessment not found }
 *       409: { description: Already submitted }
 */
assessmentRouter.post('/:slug/assessments/:assessmentId/submit', authenticate, authorize('STUDENT'), validateRequest(submitAssessmentSchema), submitAssessment);

/**
 * @swagger
 * /{slug}/assessments/{assessmentId}/results:
 *   get:
 *     summary: Get all results for an assessment (ADMIN / INSTRUCTOR)
 *     tags: [Assessments]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: assessmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of student results
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:          { type: string }
 *                       score:       { type: number }
 *                       passed:      { type: boolean }
 *                       submittedAt: { type: string, format: date-time }
 *                       user:        { $ref: '#/components/schemas/User' }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 */
assessmentRouter.get('/:slug/assessments/:assessmentId/results', authenticate, authorize('ADMIN', 'INSTRUCTOR'), getAssessmentResults);

export default assessmentRouter;
