/**
 * controllers/uploadController.js
 *
 * Business logic for file upload endpoint.
 */

'use strict';

// ── POST /api/upload/poster ───────────────────────────────────────────────────
exports.uploadPoster = (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.status(201).json({
    message:      'Poster uploaded',
    url:          `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
    size:         req.file.size,
  });
};
