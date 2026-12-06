const express = require('express');
const { validationResult, matchedData } = require('express-validator');
const store = require('../models/store');
const { registrationRules, YEARS } = require('../validators/registration');

const router = express.Router();

// Route-level middleware: validates the :id param and loads the record.
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) {
    const err = new Error('Registration id must be a number');
    err.status = 400;
    return next(err);
  }
  const record = store.find(Number(id));
  if (!record) {
    const err = new Error(`Registration #${id} not found`);
    err.status = 404;
    return next(err);
  }
  req.registration = record;
  next();
});

// GET /registrations/new  -> show form
router.get('/new', (req, res) => {
  res.render('register', {
    title: 'Register',
    events: store.EVENTS,
    years: YEARS,
    errors: {},
    old: { event: req.query.event || '' }
  });
});

// POST /registrations  -> process form
router.post('/', registrationRules, (req, res) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    // Re-render the form with messages + previously entered values
    return res.status(422).render('register', {
      title: 'Register',
      events: store.EVENTS,
      years: YEARS,
      errors: result.mapped(),
      old: req.body
    });
  }

  const data = matchedData(req);
  delete data.terms;
  const record = store.add(data);
  res.redirect(303, `/registrations/${record.id}?created=1`); // Post/Redirect/Get
});

// GET /registrations?event=hackathon  -> list (with optional query filter)
router.get('/', (req, res) => {
  const filter = req.query.event;
  const list = filter ? store.byEvent(filter) : store.all();
  res.render('list', {
    title: 'Registrations',
    registrations: list,
    events: store.EVENTS,
    filter: filter || '',
    getEvent: store.getEvent
  });
});

// GET /registrations/:id  -> single record / confirmation
router.get('/:id', (req, res) => {
  res.render('detail', {
    title: `Registration #${req.registration.id}`,
    r: req.registration,
    event: store.getEvent(req.registration.event),
    created: req.query.created === '1'
  });
});

// POST /registrations/:id/delete  -> cancel registration
router.post('/:id/delete', (req, res) => {
  store.remove(req.registration.id);
  res.redirect(303, '/registrations');
});

module.exports = router;
