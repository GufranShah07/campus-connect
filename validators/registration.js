// Server-side validation rules (express-validator).
// Used by BOTH the HTML form route and the JSON API so rules live in one place.
const { body } = require('express-validator');
const store = require('../models/store');

const YEARS = ['FY', 'SY', 'TY', 'Final Year'];
const EVENT_IDS = store.EVENTS.map((e) => e.id);

const registrationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters')
    .matches(/^[A-Za-z][A-Za-z .'-]*$/).withMessage('Name may contain only letters, spaces, . \' and -'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Enter a valid email address')
    .bail() // stop here on failure so the user's input is shown back unchanged
    .normalizeEmail(),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),

  body('year')
    .trim()
    .isIn(YEARS).withMessage(`Year must be one of: ${YEARS.join(', ')}`),

  body('event')
    .trim()
    .isIn(EVENT_IDS).withMessage('Please choose a valid event')
    .bail()
    // custom validator: block duplicate registrations for the same event
    .custom((value, { req }) => {
      if (store.exists(req.body.email, value)) {
        throw new Error('This email is already registered for the selected event');
      }
      return true;
    }),

  body('message')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 }).withMessage('Message cannot exceed 200 characters'),
  // (no .escape() here: EJS's <%= %> already HTML-escapes on output)

  body('terms')
    .custom((v) => v === 'on' || v === 'true' || v === true)
    .withMessage('You must accept the terms to register')
];

module.exports = { registrationRules, YEARS };
