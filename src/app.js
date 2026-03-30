import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { CLIENT_URL, NODE_ENV } from './config/env.js';
import { swaggerSpec } from './config/swagger.js';
import authRouter from './routes/auth.route.js';
import userRouter from './routes/user.route.js';
import courseRouter from './routes/course.route.js';
import lessonRouter from './routes/lesson.route.js';
import enrollRouter from './routes/enrollment.route.js';
import progressRouter from './routes/progress.route.js';
import assessmentRouter from './routes/assessment.route.js';

const app = express();

// Core Middlewares
app.use(helmet());
app.use(cors({
  origin: CLIENT_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1', userRouter);
app.use('/api/v1', courseRouter);
app.use('/api/v1', lessonRouter);
app.use('/api/v1', enrollRouter);
app.use('/api/v1', progressRouter);
app.use('/api/v1', assessmentRouter);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

export default app;