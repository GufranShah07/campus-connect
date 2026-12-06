const path = require('path');
const express = require('express');

const logger = require('./middleware/logger');
const securityHeaders = require('./middleware/securityHeaders');
const { notFound, errorHandler } = require('./middleware/errorHandlers');

const pageRoutes = require('./routes/pages');
const registrationRoutes = require('./routes/registrations');
const apiRoutes = require('./routes/api');

const app = express();

// ---- View engine ----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// ---- Application-level middleware (order matters) ----
app.use(logger);                                   // custom: logs method, url, status, time
app.use(securityHeaders);                          // custom: basic security headers
app.use(express.urlencoded({ extended: false }));  // built-in: parses HTML form bodies
app.use(express.json());                           // built-in: parses JSON bodies
app.use(express.static(path.join(__dirname, 'public'))); // static files (css, js, images)

// Make the current path available to every view (for nav highlighting)
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

// ---- Routes ----
app.use('/', pageRoutes);
app.use('/registrations', registrationRoutes);
app.use('/api', apiRoutes);

// ---- Error handling (must be last) ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
