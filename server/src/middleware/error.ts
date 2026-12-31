import type { Request, Response, NextFunction } from 'express'
import { HttpError } from '../lib/httpError.js'

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Route not found'))
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const maybeBodyParseError = err as { type?: string; status?: number; message?: string }
  const isBodyParseError =
    maybeBodyParseError?.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && (err as SyntaxError & { status?: number }).status === 400)
  if (isBodyParseError) {
    return res.status(400).json({
      error: {
        message: 'Invalid JSON request body',
        details: { field: 'body' },
      },
    })
  }

  const isHttpError = err instanceof HttpError
  const status = isHttpError ? err.status : 500
  const message = isHttpError ? err.message : 'Internal server error'

  if (!isHttpError) {
    console.error('Unhandled error:', err instanceof Error ? err.message : 'Unknown error')
  }

  res.status(status).json({
    error: {
      message,
      ...(isHttpError && err.details ? { details: err.details } : {}),
    },
  })
}
