import { Router } from 'express';
import { loginUser, registerTenant, registerInstructor, registerStudent } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { registerTenantSchema, loginSchema, registerUserSchema } from '../validators/auth.validator.js';

const authRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and user registration
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new tenant organization with an admin user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [companyName, firstName, lastName, email, password]
 *             properties:
 *               companyName: { type: string, example: "Acme Corp" }
 *               firstName:   { type: string, example: "Jane" }
 *               lastName:    { type: string, example: "Doe" }
 *               email:       { type: string, format: email }
 *               password:    { type: string, minLength: 8 }
 *     responses:
 *       201:
 *         description: Tenant registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 token:   { type: string }
 *                 slug:    { type: string }
 *       400: { description: Validation error }
 */
authRouter.post('/register', validateRequest(registerTenantSchema), registerTenant);

/**
 * @swagger
 * /auth/{slug}/{role}/login:
 *   post:
 *     summary: Login as a specific role (ADMIN, INSTRUCTOR, STUDENT)
 *     tags: [Auth]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *         description: Tenant slug
 *       - in: path
 *         name: role
 *         required: true
 *         schema: { type: string, enum: [ADMIN, INSTRUCTOR, STUDENT] }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 token:   { type: string }
 *                 user:    { $ref: '#/components/schemas/User' }
 *       401: { description: Invalid credentials }
 *       403: { description: Access denied for requested role }
 *       404: { description: Tenant not found }
 */
authRouter.post('/:slug/:role/login', validateRequest(loginSchema), loginUser);

/**
 * @swagger
 * /auth/{slug}/register-instructor:
 *   post:
 *     summary: Register a new instructor for a tenant (ADMIN only)
 *     tags: [Auth]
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
 *             required: [firstName, lastName, email, password]
 *             properties:
 *               firstName: { type: string }
 *               lastName:  { type: string }
 *               email:     { type: string, format: email }
 *               password:  { type: string, minLength: 8 }
 *     responses:
 *       201: { description: Instructor registered }
 *       409: { description: User already exists }
 */
authRouter.post('/:slug/register-instructor', authenticate, validateRequest(registerUserSchema), registerInstructor);

/**
 * @swagger
 * /auth/{slug}/register-student:
 *   post:
 *     summary: Register a new student for a tenant
 *     tags: [Auth]
 *     security: []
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
 *             required: [firstName, lastName, email, password]
 *             properties:
 *               firstName: { type: string }
 *               lastName:  { type: string }
 *               email:     { type: string, format: email }
 *               password:  { type: string, minLength: 8 }
 *     responses:
 *       201: { description: Student registered }
 *       409: { description: User already exists }
 */
authRouter.post('/:slug/register-student', validateRequest(registerUserSchema), registerStudent);

export default authRouter;
