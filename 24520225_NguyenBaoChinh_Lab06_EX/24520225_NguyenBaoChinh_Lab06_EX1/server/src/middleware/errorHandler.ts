import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

export function globalErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    res.status(400).json({
      error: `Multer upload error: ${err.message}`,
      code: err.code,
    });
    return;
  }

  const statusCode =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode: number }).statusCode)
      : 500;

  const message =
    err instanceof Error ? err.message : 'Internal Server Error';

  res.status(statusCode).json({ error: message });
}
