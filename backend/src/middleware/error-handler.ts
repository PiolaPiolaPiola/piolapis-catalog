import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500,
    public details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  error: Error | AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  // Zod validation error
  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa los campos marcados.',
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
        requestId: req.id,
      },
    });
    return;
  }

  // App error
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId: req.id,
      },
    });
    return;
  }

  // Body parser errors come from the client: malformed JSON or a body over the limit.
  const parserError = error as { type?: string };
  if (parserError.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es JSON válido.', requestId: req.id } });
    return;
  }
  if (parserError.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'El envío es demasiado grande (máximo 1 MB).', requestId: req.id } });
    return;
  }

  // Only unexpected errors are logged; client errors are normal responses.
  console.error(`❌ Unexpected error [${req.id}]:`, error);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error inesperado. Intenta de nuevo.',
      requestId: req.id,
    },
  });
}
