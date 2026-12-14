/**
 * routes/movies.js  –  Movie routes
 *
 * Only defines URL patterns + middleware chains.
 * All business logic lives in controllers/movieController.js (MVC pattern).
 */

'use strict';

const express              = require('express');
const { body, query }      = require('express-validator');
const authenticate         = require('../middleware/authenticate');
const authorize            = require('../middleware/authorize');
const validate             = require('../middleware/validate');
const ctrl                 = require('../controllers/movieController');

const router = express.Router();

const movieBody = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('genre').trim().notEmpty().withMessage('Genre is required'),
  body('year').isInt({ min: 1900, max: 2100 }).withMessage('Year 1900–2100'),
  body('rating').isFloat({ min: 0, max: 10 }).withMessage('Rating 0–10'),
  body('audio').trim().notEmpty().withMessage('Audio field is required'),
  body('poster').optional({ checkFalsy: true }).isURL().withMessage('Poster must be a valid URL'),
  body('description').optional().trim(),
];

const listValidators = [
  query('genre').optional().trim(),
  query('year').optional().isInt({ min: 1900, max: 2100 }),
  query('minRating').optional().isFloat({ min: 0, max: 10 }),
  query('search').optional().trim(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('sort').optional().isIn(['rating', '-rating', 'year', '-year', 'title', '-title']),
];

const reviewBody = [
  body('rating').isInt({ min: 1, max: 10 }).withMessage('Rating 1–10'),
  body('comment').optional().trim().isLength({ max: 500 }),
];

router.get('/stats',           ctrl.getStats);
router.get('/top',             ctrl.getTopRated);
router.get('/',                listValidators, validate, ctrl.getMovies);
router.get('/:id',             ctrl.getMovie);
router.post('/',               authenticate, authorize('admin'), movieBody, validate, ctrl.createMovie);
router.put('/:id',             authenticate, authorize('admin'), movieBody, validate, ctrl.replaceMovie);
router.patch('/:id',           authenticate, authorize('admin'), ctrl.updateMovie);
router.delete('/:id',          authenticate, authorize('admin'), ctrl.deleteMovie);
router.post('/:id/reviews',    authenticate, reviewBody, validate, ctrl.addReview);
router.delete('/:id/reviews/:rid', authenticate, ctrl.deleteReview);

module.exports = router;
