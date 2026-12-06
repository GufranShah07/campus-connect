// Error-handling middleware: 404 handler + central error handler.
// API clients (/api/*) get JSON; browsers get a rendered HTML page.

function wantsJson(req) {
  return req.originalUrl.startsWith('/api') || req.accepts(['html', 'json']) === 'json';
}

function notFound(req, res, next) {
  const err = new Error(`Page not found: ${req.originalUrl}`);
  err.status = 404;
  next(err); // forward to errorHandler
}

// Express recognises error handlers by their 4 arguments.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const isProd = process.env.NODE_ENV === 'production';
  // Never leak internals for 500s in production
  const message = status === 500 && isProd ? 'Something went wrong on the server.' : err.message;

  if (status >= 500) console.error(err);

  // Malformed JSON body from body-parser
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (wantsJson(req)) {
    return res.status(status).json({ error: message });
  }

  res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    message,
    stack: !isProd && status === 500 ? err.stack : null
  });
}

module.exports = { notFound, errorHandler };
