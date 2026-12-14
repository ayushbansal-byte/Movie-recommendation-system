/**
 * controllers/userController.js
 *
 * Business logic for user and watchlist endpoints.
 */

'use strict';

const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

function getModel() {
  if (mongoose.connection.readyState === 1) return require('../models/User');
  return null;
}
function getStore() { return require('../data/users'); }

// ── GET /api/users ────────────────────────────────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
  try {
    const Model = getModel();
    if (Model) return res.json(await Model.find().select('-password'));
    res.json(getStore().all());
  } catch (err) { next(err); }
};

// ── GET /api/users/:id ────────────────────────────────────────────────────────
exports.getUser = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id)
      return next(new AppError('Forbidden', 403));

    const Model = getModel();
    if (Model) {
      const user = await Model.findById(req.params.id)
        .populate('watchlist', 'title genre year rating poster audio');
      if (!user) return next(new AppError('User not found', 404));
      return res.json(user);
    }
    const user = getStore().findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    res.json(getStore().safeUser(user));
  } catch (err) { next(err); }
};

// ── PATCH /api/users/:id/watchlist ────────────────────────────────────────────
exports.updateWatchlist = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== 'admin')
      return next(new AppError('Forbidden', 403));

    const Model = getModel();
    if (!Model) return next(new AppError('Watchlist requires database connection', 503));

    const { action, movieId } = req.body;
    const update = action === 'add'
      ? { $addToSet: { watchlist: movieId } }
      : { $pull:    { watchlist: movieId } };

    const user = await Model.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('watchlist', 'title genre year rating poster audio');

    if (!user) return next(new AppError('User not found', 404));
    res.json({ message: `Movie ${action}ed`, watchlist: user.watchlist });
  } catch (err) { next(err); }
};
