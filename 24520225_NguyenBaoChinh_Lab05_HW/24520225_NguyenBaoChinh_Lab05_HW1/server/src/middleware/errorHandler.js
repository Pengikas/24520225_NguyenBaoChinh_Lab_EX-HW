export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'DUPLICATE_ENDORSEMENT',
      code: 'E11000',
      message: 'This voterHash has already endorsed this telemetry reel.',
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: 'INVALID_ID',
      message: `Invalid identifier for "${err.path}".`,
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: err.message,
    });
  }

  return res.status(err?.statusCode || 500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: err?.message || 'Unexpected server error',
  });
}
