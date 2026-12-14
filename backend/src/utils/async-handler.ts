import type { NextFunction, Request, Response } from 'express';

// Express 4 does not catch rejected promises from async handlers; this forwards them to the error handler.
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
