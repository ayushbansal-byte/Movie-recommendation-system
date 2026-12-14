/**
 * routes/users.js  –  User routes
 *
 * Only defines URL patterns + middleware chains.
 * All business logic lives in controllers/userController.js (MVC pattern).
 */

'use strict';

const express      = require('express');
const { body }     = require('express-validator');
const authenticate = require('../middleware/authenticate');
const authorize    = require('../middleware/authorize');
const validate     = require('../middleware/validate');
const ctrl         = require('../controllers/userController');

const router = express.Router();

router.get('/',   authenticate, authorize('admin'), ctrl.getAllUsers);
router.get('/:id', authenticate, ctrl.getUser);

router.patch('/:id/watchlist', authenticate, [
  body('action').isIn(['add', 'remove']).withMessage('Action must be add or remove'),
  body('movieId').notEmpty().withMessage('movieId is required'),
], validate, ctrl.updateWatchlist);

module.exports = router;
