/**
 * fetchTrailers.js  –  Fetch YouTube trailer keys from TMDB for all movies
 *
 * Usage:  node src/fetchTrailers.js
 * Requires MONGO_URI and TMDB_API_KEY in .env
 */

'use strict';

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

require('dotenv').config();

const https    = require('https');
const mongoose = require('mongoose');
const Movie    = require('./models/Movie');
const logger   = require('./utils/logger');

const TMDB_KEY = process.env.TMDB_API_KEY;
const sleep    = ms => new Promise(r => setTimeout(r, ms));

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'MovieMania/1.0' } }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

async function getTrailerKey(title, year) {
  try {
    // Search TMDB for the movie to get its TMDB id
    const q    = encodeURIComponent(title);
    const search = await httpsGet(
      `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${q}&year=${year}`
    );
    const hit  = search.results && search.results[0];
    if (!hit) return '';

    // Fetch videos for that movie
    const videos = await httpsGet(
      `https://api.themoviedb.org/3/movie/${hit.id}/videos?api_key=${TMDB_KEY}&language=en-US`
    );

    // Pick the first YouTube trailer
    const trailer = (videos.results || []).find(
      v => v.site === 'YouTube' && v.type === 'Trailer'
    ) || (videos.results || []).find(
      v => v.site === 'YouTube'
    );

    return trailer ? trailer.key : '';
  } catch (_) { return ''; }
}

async function run() {
  if (!TMDB_KEY)              { logger.error('TMDB_API_KEY not set'); process.exit(1); }
  if (!process.env.MONGO_URI) { logger.error('MONGO_URI not set');    process.exit(1); }

  logger.info('Connecting to MongoDB…');
  await mongoose.connect(process.env.MONGO_URI);
  logger.info('Connected.');

  const movies = await Movie.find({
    $or: [{ trailerKey: '' }, { trailerKey: { $exists: false } }]
  }).select('_id title year');
  logger.info(`Fetching trailers for ${movies.length} movies…`);

  let found = 0, missing = 0;

  for (let i = 0; i < movies.length; i++) {
    const m   = movies[i];
    const key = await getTrailerKey(m.title, m.year);

    if (key) {
      await Movie.findByIdAndUpdate(m._id, { trailerKey: key });
      found++;
    } else {
      missing++;
    }

    if ((i + 1) % 50 === 0) {
      logger.info(`  ${i + 1}/${movies.length} — ${found} trailers found, ${missing} missing`);
    }

    await sleep(260); // respect TMDB rate limit
  }

  logger.info(`Done. ${found} trailers saved, ${missing} movies had no trailer.`);
  await mongoose.connection.close();
}

run().catch(err => { logger.error('fetchTrailers failed:', err.message); process.exit(1); });
