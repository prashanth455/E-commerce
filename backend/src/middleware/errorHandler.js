function errorHandler(err, req, res, _next) {
  console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err.message);

  // Map common Oracle constraint/integrity errors to user-friendly HTTP statuses
  if (err.errorNum === 1) {
    return res.status(409).json({
      error: 'A record with this unique value already exists (UNIQUE constraint violation).',
      code: 'ORA-00001',
    });
  }
  if (err.errorNum === 2290) {
    return res.status(400).json({
      error: 'Input value failed a database CHECK constraint rule.',
      code: 'ORA-02290',
    });
  }
  if (err.errorNum === 2291) {
    return res.status(400).json({
      error: 'Referenced parent record does not exist (FOREIGN KEY constraint violation).',
      code: 'ORA-02291',
    });
  }
  if (err.errorNum === 2292) {
    return res.status(409).json({
      error: 'Cannot delete this record because related child records exist in the database.',
      code: 'ORA-02292',
    });
  }
  if (err.errorNum === 1400) {
    return res.status(400).json({
      error: 'A required field is missing (NOT NULL constraint violation).',
      code: 'ORA-01400',
    });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: err.expose ? err.message : err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && err.errorNum ? { oracleError: err.errorNum } : {}),
  });
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

module.exports = { errorHandler, httpError };
