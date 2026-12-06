// JSON REST API: same validation rules as the web form.
const express = require('express');
const { validationResult, matchedData } = require('express-validator');
const store = require('../models/store');
const { registrationRules } = require('../validators/registration');

const router = express.Router();

// Middleware: POST bodies must be JSON
function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }
  next();
}

router.get('/health', (req, res) => {
  res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()), registrations: store.count() });
});

router.get('/events', (req, res) => res.json(store.EVENTS));

router.get('/registrations', (req, res) => {
  const list = req.query.event ? store.byEvent(req.query.event) : store.all();
  res.json({ count: list.length, data: list });
});

router.get('/registrations/:id', (req, res) => {
  const record = store.find(Number(req.params.id));
  if (!record) return res.status(404).json({ error: 'Registration not found' });
  res.json(record);
});

router.post('/registrations', requireJson, registrationRules, (req, res) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: result.mapped() });
  }
  const data = matchedData(req);
  delete data.terms;
  res.status(201).json(store.add(data));
});

router.delete('/registrations/:id', (req, res) => {
  const ok = store.remove(Number(req.params.id));
  if (!ok) return res.status(404).json({ error: 'Registration not found' });
  res.status(204).end();
});

module.exports = router;
