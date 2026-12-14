/**
 * TrailerModal.jsx – YouTube trailer modal
 *
 * Covers (syllabus): Components · Props · Conditional Rendering · Event Handling
 */
import React, { useEffect } from 'react';

export default function TrailerModal({ trailerKey, title, description, year, genre, rating, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>{title}</h3>
            <p className="modal-meta">{genre} · {year} · ⭐ {rating}/10</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-video">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
            title={`${title} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {description && (
          <div className="modal-description">
            <p>{description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
