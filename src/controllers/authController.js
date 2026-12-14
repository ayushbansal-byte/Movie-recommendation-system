/**
 * controllers/authController.js
 *
 * Business logic for authentication endpoints.
 */

'use strict';

const mongoose     = require('mongoose');
const { signToken } = require('../utils/jwt');
const AppError     = require('../utils/AppError');

function getStore() {
  if (mongoose.connection.readyState === 1) return require('../models/User');
  return require('../data/users');
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const Store      = getStore();
    const isMongoose = mongoose.connection.readyState === 1;

    if (isMongoose) {
      const exists = await Store.findOne({ email });
      if (exists) return next(new AppError('Email already registered', 409));
      const user  = await Store.create({ name, email, password, role });
      const token = signToken({ id: user._id, email: user.email, role: user.role });
      return res.status(201).json({ message: 'Account created', token, user });
    }

    const bcrypt = require('bcryptjs');
    if (Store.findByEmail(email)) return next(new AppError('Email already registered', 409));
    const passwordHash = await bcrypt.hash(password, 12);
    const user  = Store.create({ name, email, passwordHash, role });
    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.status(201).json({ message: 'Account created', token, user: Store.safeUser(user) });
  } catch (err) { next(err); }
};

// ── POST /api/auth/login ──────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const Store      = getStore();
    const isMongoose = mongoose.connection.readyState === 1;

    if (isMongoose) {
      const user = await Store.findByEmail(email);
      if (!user || !(await user.comparePassword(password)))
        return next(new AppError('Invalid email or password', 401));
      const token = signToken({ id: user._id, email: user.email, role: user.role });
      user.password = undefined;
      return res.json({ message: 'Signed in', token, user });
    }

    const bcrypt = require('bcryptjs');
    const user   = Store.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return next(new AppError('Invalid email or password', 401));
    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.json({ message: 'Signed in', token, user: Store.safeUser(user) });
  } catch (err) { next(err); }
};

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
exports.logout = (_req, res) => {
  res.json({ message: 'Logged out. Please discard your token on the client.' });
};

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const Store      = getStore();
    const isMongoose = mongoose.connection.readyState === 1;
    if (isMongoose) {
      const user = await Store.findById(req.user.id);
      if (!user) return next(new AppError('User not found', 404));
      return res.json(user);
    }
    const user = Store.findById(req.user.id);
    if (!user) return next(new AppError('User not found', 404));
    res.json(Store.safeUser(user));
  } catch (err) { next(err); }
};
