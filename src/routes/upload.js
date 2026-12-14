/**
 * routes/upload.js  –  Upload routes
 *
 * Only defines URL patterns + middleware chains.
 * All business logic lives in controllers/uploadController.js (MVC pattern).
 */

'use strict';

const path     = require('path');
const fs       = require('fs');
const express  = require('express');
const multer   = require('multer');
const authenticate = require('../middleware/authenticate');
const authorize    = require('../middleware/authorize');
const ctrl         = require('../controllers/uploadController');

const router     = express.Router();
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /jpeg|jpg|png|webp/.test(file.mimetype) && /jpeg|jpg|png|webp/.test(path.extname(file.originalname).toLowerCase());
    ok ? cb(null, true) : cb(new Error('Only JPEG, PNG and WebP images are allowed'));
  },
});

router.post('/poster', authenticate, authorize('admin'), upload.single('poster'), ctrl.uploadPoster);

module.exports = router;
