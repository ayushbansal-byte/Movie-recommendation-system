/**
 * MovieCard.jsx – Reusable movie card with like button and trailer
 *
 * Covers (syllabus): Components · Props · useState · Event Handling · Conditional Rendering
 */
import React, { useState } from 'react';
import { useWatchlist } from '../context/WatchlistContext';
import { useAuth } from '../context/AuthContext';
import TrailerModal from './TrailerModal';

export default function MovieCard({ movie }) {
  const [imgError,      setImgError]      = useState(false);
  const [showTrailer,   setShowTrailer]   = useState(false);
  const { isLiked, toggleLike } = useWatchlist();
  const { isAuth } = useAuth();

  const movieId = movie._id || movie.id;
  const liked   = isLiked(movieId);

  return (
    <>
      <article className="movie-card">
        <div className={`poster${imgError ? ' no-poster' : ''}`}>
          <span className="poster-fallback">
            {movie.title}
            <small>Poster unavailable</small>
          </span>
          {!imgError && movie.poster && (
            <img
              src={movie.poster}
              alt={`${movie.title} poster`}
              onError={() => setImgError(true)}
            />
          )}

          {/* Trailer button */}
          {movie.trailerKey && (
            <button
              className="trailer-btn"
              onClick={() => setShowTrailer(true)}
              aria-label="Watch trailer"
              title="Watch trailer"
            >
              ▶
            </button>
          )}

          {/* Like button */}
          {isAuth && (
            <button
              className={`like-btn${liked ? ' liked' : ''}`}
              onClick={() => toggleLike(movie)}
              aria-label={liked ? 'Unlike' : 'Like'}
              title={liked ? 'Remove from likes' : 'Add to likes'}
            >
              {liked ? '❤️' : '🤍'}
            </button>
          )}
        </div>
        <h2>{movie.title}</h2>
        <p>{movie.genre} · {movie.year} · {movie.audio}</p>
        <p>⭐ {movie.rating}/10</p>
      </article>

      {/* Trailer modal */}
      {showTrailer && (
        <TrailerModal
          trailerKey={movie.trailerKey}
          title={movie.title}
          description={movie.description}
          year={movie.year}
          genre={movie.genre}
          rating={movie.rating}
          onClose={() => setShowTrailer(false)}
        />
      )}
    </>
  );
}
