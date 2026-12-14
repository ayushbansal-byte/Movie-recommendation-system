/**
 * controllers/movieController.js
 *
 * Business logic for all movie endpoints.
 * Routes define the URL + middleware; controllers do the actual work.
 * This follows the MVC pattern: Model → Controller → Route (View = React frontend).
 */

'use strict';

const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

function getModel() {
  if (mongoose.connection.readyState === 1) return require('../models/Movie');
  return null;
}
function getStore() { return require('../data/movies'); }

// ── GET /api/movies/stats ─────────────────────────────────────────────────────
exports.getStats = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (!Movie) {
      const all = getStore().getAll();
      const map = {};
      all.forEach(m => {
        if (!map[m.genre]) map[m.genre] = { genre: m.genre, count: 0, total: 0 };
        map[m.genre].count++;
        map[m.genre].total += m.rating;
      });
      return res.json(Object.values(map).map(g => ({
        genre: g.genre, count: g.count, avgRating: +(g.total / g.count).toFixed(1),
      })));
    }
    res.json(await Movie.getGenreStats());
  } catch (err) { next(err); }
};

// ── GET /api/movies/top ───────────────────────────────────────────────────────
exports.getTopRated = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 5, 20);
    const Movie = getModel();
    if (!Movie) return res.json(getStore().getAll().slice(0, limit));
    res.json(await Movie.getTopRated(limit));
  } catch (err) { next(err); }
};

// ── GET /api/movies ───────────────────────────────────────────────────────────
exports.getMovies = async (req, res, next) => {
  try {
    const { genre, year, minRating = 0, search, sort = '-rating' } = req.query;
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip  = (page - 1) * limit;

    const Movie = getModel();
    if (Movie) {
      const filter = {};
      if (genre)                filter.genre  = genre;
      if (year)                 filter.year   = Number(year);
      if (Number(minRating) > 0) filter.rating = { $gte: Number(minRating) };
      if (search)               filter.$text  = { $search: search };

      const sortObj = sort.startsWith('-') ? { [sort.slice(1)]: -1 } : { [sort]: 1 };

      const [movies, total] = await Promise.all([
        Movie.find(filter).sort(sortObj).skip(skip).limit(limit)
          .populate('addedBy', 'name email')
          .lean(),
        Movie.countDocuments(filter),
      ]);

      return res.json({ count: movies.length, total, page, totalPages: Math.ceil(total / limit), movies });
    }

    const all    = getStore().getAll({ genre, year, minRating, search });
    const total  = all.length;
    const movies = all.slice(skip, skip + limit);
    res.json({ count: movies.length, total, page, totalPages: Math.ceil(total / limit), movies });
  } catch (err) { next(err); }
};

// ── GET /api/movies/:id ───────────────────────────────────────────────────────
exports.getMovie = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (Movie) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id))
        return next(new AppError('Invalid movie ID', 400));
      const movie = await Movie.findById(req.params.id)
        .populate('addedBy', 'name email').populate('reviews.user', 'name');
      if (!movie) return next(new AppError('Movie not found', 404));
      return res.json(movie);
    }
    const movie = getStore().getById(req.params.id);
    if (!movie) return next(new AppError('Movie not found', 404));
    res.json(movie);
  } catch (err) { next(err); }
};

// ── POST /api/movies ──────────────────────────────────────────────────────────
exports.createMovie = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (Movie) {
      const movie = await Movie.create({ ...req.body, addedBy: req.user.id });
      return res.status(201).json(movie);
    }
    res.status(201).json(getStore().create({ ...req.body, addedBy: req.user.id }));
  } catch (err) { next(err); }
};

// ── PUT /api/movies/:id ───────────────────────────────────────────────────────
exports.replaceMovie = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (Movie) {
      const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!movie) return next(new AppError('Movie not found', 404));
      return res.json(movie);
    }
    const movie = getStore().update(req.params.id, req.body);
    if (!movie) return next(new AppError('Movie not found', 404));
    res.json(movie);
  } catch (err) { next(err); }
};

// ── PATCH /api/movies/:id ─────────────────────────────────────────────────────
exports.updateMovie = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (Movie) {
      const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!movie) return next(new AppError('Movie not found', 404));
      return res.json(movie);
    }
    const movie = getStore().update(req.params.id, req.body);
    if (!movie) return next(new AppError('Movie not found', 404));
    res.json(movie);
  } catch (err) { next(err); }
};

// ── DELETE /api/movies/:id ────────────────────────────────────────────────────
exports.deleteMovie = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (Movie) {
      const movie = await Movie.findByIdAndDelete(req.params.id);
      if (!movie) return next(new AppError('Movie not found', 404));
      return res.json({ message: 'Movie deleted' });
    }
    if (!getStore().remove(req.params.id)) return next(new AppError('Movie not found', 404));
    res.json({ message: 'Movie deleted' });
  } catch (err) { next(err); }
};

// ── POST /api/movies/:id/reviews ──────────────────────────────────────────────
exports.addReview = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (!Movie) return next(new AppError('Reviews require database connection', 503));

    const movie = await Movie.findById(req.params.id);
    if (!movie) return next(new AppError('Movie not found', 404));

    if (movie.reviews.find(r => r.user.toString() === req.user.id))
      return next(new AppError('You have already reviewed this movie', 409));

    movie.reviews.push({ user: req.user.id, userName: req.user.email, rating: req.body.rating, comment: req.body.comment || '' });
    await movie.save();
    res.status(201).json({ message: 'Review added', reviews: movie.reviews });
  } catch (err) { next(err); }
};

// ── DELETE /api/movies/:id/reviews/:rid ───────────────────────────────────────
exports.deleteReview = async (req, res, next) => {
  try {
    const Movie = getModel();
    if (!Movie) return next(new AppError('Reviews require database connection', 503));

    const movie = await Movie.findById(req.params.id);
    if (!movie) return next(new AppError('Movie not found', 404));

    const review = movie.reviews.id(req.params.rid);
    if (!review) return next(new AppError('Review not found', 404));

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin')
      return next(new AppError('Not authorised to delete this review', 403));

    review.deleteOne();
    await movie.save();
    res.json({ message: 'Review deleted' });
  } catch (err) { next(err); }
};
