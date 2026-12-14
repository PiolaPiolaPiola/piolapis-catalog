import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { getEnv } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { pool } from './db/connection.js';
import { projectsRouter } from './routes/projects.routes.js';
import { apisRouter } from './routes/apis.routes.js';
import { endpointsRouter } from './routes/endpoints.routes.js';
import { standardsRouter } from './routes/standards.routes.js';
import { auditRouter } from './routes/audit.routes.js';
import { exportRouter } from './routes/export.routes.js';

const env = getEnv();

export function createApp() {
  const app = express();

  // Middleware: Request ID for tracing
  app.use((req: Request, res: Response, next: NextFunction) => {
    req.id = uuidv4();
    res.setHeader('X-Request-ID', req.id);
    next();
  });

  // Middleware: Logging
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const level = res.statusCode >= 500 ? '❌' : res.statusCode >= 400 ? '⚠️' : '✅';
      console.log(
        `${level} [${req.id}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`
      );
    });
    next();
  });

  // Middleware: CORS
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );

  // Middleware: Body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ limit: '1mb', extended: true }));

  // Routes: Health check (no auth required)
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      requestId: req.id,
    });
  });

  // Routes: Ready check (health + dependencies)
  // Routes: Ready check (API and database)
  app.get('/ready', async (req: Request, res: Response) => {
    try {
      await pool.query('SELECT 1');
      res.json({
        status: 'ready',
        database: 'ok',
        timestamp: new Date().toISOString(),
        requestId: req.id,
      });
    } catch {
      res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'La base de datos no está disponible.',
          requestId: req.id,
        },
      });
    }
  });

  // Routes: Placeholder for future API routes
  app.use('/projects', projectsRouter);
  app.use('/', apisRouter);
  app.use('/', endpointsRouter);
  app.use('/standards', standardsRouter);
  app.use('/', auditRouter);
  app.use('/', exportRouter);
  // app.use('/apis', apisRouter);
  // app.use('/endpoints', endpointsRouter);

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: `Route ${req.method} ${req.path} not found`,
        requestId: req.id,
      },
    });
  });

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}

// Extend Express Request type to include requestId
declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}
