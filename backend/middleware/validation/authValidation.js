const { body, param, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Invalid input',
      errors: errors.array()
    });
  }
  next();
};

const validateLoginBody = [
  body('email')
    .isEmail()
    .withMessage('Email must be a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  validateRequest
];

const validateRegisterBody = [
  body('first_name')
    .notEmpty()
    .withMessage('First name is required')
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage('First name must be between 1 and 150 characters'),
  body('last_name')
    .notEmpty()
    .withMessage('Last name is required')
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage('Last name must be between 1 and 150 characters'),
  body('email')
    .isEmail()
    .withMessage('Email must be a valid email address')
    .normalizeEmail()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Email must not exceed 255 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone must not exceed 20 characters'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  validateRequest
];

const validateUUID = [
  param('id')
    .isUUID(4)
    .withMessage('Invalid UUID format'),
  validateRequest
];

module.exports = {
  validateLoginBody,
  validateRegisterBody,
  validateUUID,
  validateRequest
};

