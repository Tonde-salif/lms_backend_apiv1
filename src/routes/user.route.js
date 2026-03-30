import { Router } from 'express';
import { getCurrentUser, getAllUsers, getUserById, updateUser, deleteUser } from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validateRequest.middleware.js';
import { updateUserSchema, userIdParamSchema } from '../validators/user.validator.js';

const userRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (tenant-scoped)
 */

/**
 * @swagger
 * /{slug}/me:
 *   get:
 *     summary: Get the currently authenticated user's profile
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Current user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 user:    { $ref: '#/components/schemas/User' }
 *       401: { description: Unauthorized }
 */
userRouter.get('/:slug/me', authenticate, getCurrentUser);

/**
 * @swagger
 * /{slug}/users:
 *   get:
 *     summary: List all users in a tenant (ADMIN only)
 *     tags: [Users]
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
 *         name: role
 *         schema: { type: string, enum: [ADMIN, INSTRUCTOR, STUDENT] }
 *         description: Filter by role
 *     responses:
 *       200:
 *         description: Paginated user list
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Pagination'
 *                 - type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/User' }
 *       403: { description: Forbidden }
 */
userRouter.get('/:slug/users', authenticate, authorize('ADMIN'), getAllUsers);

/**
 * @swagger
 * /{slug}/users/{id}:
 *   get:
 *     summary: Get a user by ID (ADMIN only)
 *     tags: [Users]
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
 *         description: User profile with enrollments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 user:    { $ref: '#/components/schemas/User' }
 *       404: { description: User not found }
 *   put:
 *     summary: Update a user profile (self or ADMIN)
 *     tags: [Users]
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
 *               firstName: { type: string }
 *               lastName:  { type: string }
 *               email:     { type: string, format: email }
 *               isActive:  { type: boolean, description: "ADMIN only" }
 *     responses:
 *       200: { description: User updated }
 *       403: { description: Forbidden }
 *       404: { description: User not found }
 *   delete:
 *     summary: Deactivate a user (ADMIN only)
 *     tags: [Users]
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
 *       200: { description: User deactivated }
 *       400: { description: Cannot delete yourself }
 *       404: { description: User not found }
 */
userRouter.get('/:slug/users/:id', authenticate, authorize('ADMIN'), validateRequest(userIdParamSchema), getUserById);
userRouter.put('/:slug/users/:id', authenticate, validateRequest(updateUserSchema), updateUser);
userRouter.delete('/:slug/users/:id', authenticate, authorize('ADMIN'), validateRequest(userIdParamSchema), deleteUser);

export default userRouter;
