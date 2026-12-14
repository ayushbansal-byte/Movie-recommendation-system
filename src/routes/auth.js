/**
 * routes/auth.js  –  Auth routes
 *
 * Only defines URL patterns + middleware chains.
 * All business logic lives in controllers/authController.js (MVC pattern).
 */

'use strict';

const express      = require('express');
const { body }     = require('express-validator');
const authenticate = require('../middleware/authenticate');
const validate     = require('../middleware/validate');
const ctrl         = require('../controllers/authController');

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('At least 8 characters')
    .matches(/[A-Z]/).withMessage('One uppercase letter required')
    .matches(/[a-z]/).withMessage('One lowercase letter required')
    .matches(/[0-9]/).withMessage('One number required')
    .matches(/[^A-Za-z0-9]/).withMessage('One special character required'),
  body('role').optional().isIn(['user', 'admin']),
], validate, ctrl.register);

router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
], validate, ctrl.login);

router.post('/logout', authenticate, ctrl.logout);
router.get('/me',      authenticate, ctrl.getMe);

module.exports = router;
