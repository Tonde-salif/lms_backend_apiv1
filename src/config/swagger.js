import swaggerJsdoc from 'swagger-jsdoc';
import { PORT } from './env.js';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LMS Multi-Tenant API',
      version: '1.0.0',
      description:
        'RESTful API for a multi-tenant Learning Management System (LMS). ' +
        'Each request is scoped to a tenant via the `:slug` path parameter. ' +
        'Authentication uses Bearer JWT tokens.'
    },
    servers: [
      {
        url: `http://localhost:${PORT || 3000}/api/v1`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            total: { type: 'integer', example: 100 },
            totalPages: { type: 'integer', example: 10 }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            email: { type: 'string', format: 'email' },
            isActive: { type: 'boolean' },
            roles: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Course: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            tenantId: { type: 'string', format: 'uuid' },
            instructorId: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            description: { type: 'string' },
            isPublished: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Lesson: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            courseId: { type: 'string', format: 'uuid' },
            tenantId: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            content: { type: 'string' },
            order: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Assessment: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            courseId: { type: 'string', format: 'uuid' },
            tenantId: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            type: { type: 'string', enum: ['QUIZ', 'EXAM', 'ASSIGNMENT'] },
            totalMarks: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Enrollment: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            courseId: { type: 'string', format: 'uuid' },
            enrolledAt: { type: 'string', format: 'date-time' }
          }
        },
        Progress: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            lessonId: { type: 'string', format: 'uuid' },
            completed: { type: 'boolean' },
            completedAt: { type: 'string', format: 'date-time', nullable: true }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./src/routes/*.js']
};

export const swaggerSpec = swaggerJsdoc(options);
