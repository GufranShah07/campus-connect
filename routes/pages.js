const express = require('express');
const store = require('../models/store');

const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Home', events: store.EVENTS, total: store.count() });
});

router.get('/about', (req, res) => {
  res.render('about', { title: 'About' });
});

// Deliberately throws, to demonstrate the central error handler (screenshot for your report).
router.get('/trigger-error', (req, res, next) => {
  next(new Error('Demo: an unexpected server error occurred'));
});

module.exports = router;
