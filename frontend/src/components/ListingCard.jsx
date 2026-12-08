// Anastasia Burtovyy
import React from 'react';
import { imageSrc, formatPrice, CATEGORY_ICONS } from '../api/marketplace';

// One square in the grid. Clicking it opens the details; the heart saves it.
// Your own listings get a visible Delete button.
function ListingCard({ listing, onOpen, onToggleSave, onDelete }) {
  const src = imageSrc(listing.image_url);
  const where = [listing.postal_area, listing.distance_km != null ? `${listing.distance_km} km` : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className="mk-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(listing)}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(listing)}
    >
      <div className="mk-card-img">
        {src ? (
          <img src={src} alt={listing.title} />
        ) : (
          <span className="mk-card-placeholder">{CATEGORY_ICONS[listing.category]}</span>
        )}
        {listing.status === 'Sold' && <span className="mk-badge">Sold</span>}
        {!listing.is_mine && (
          <button
            type="button"
            className={`mk-heart ${listing.saved ? 'saved' : ''}`}
            aria-label={listing.saved ? 'Remove from saved' : 'Save listing'}
            onClick={(e) => {
              e.stopPropagation(); // don't also open the details
              onToggleSave(listing);
            }}
          >
            {listing.saved ? '♥' : '♡'}
          </button>
        )}
      </div>
      <div className="mk-card-body">
        <div className="mk-card-price">{formatPrice(listing)}</div>
        <div className="mk-card-title">{listing.title}</div>
        <div className="mk-card-meta">{where}</div>
      </div>

      {listing.is_mine && onDelete && (
        <div className="mk-card-actions">
          <span className="mk-tag">Your listing</span>
          <button
            type="button"
            className="mk-btn small danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(listing);
            }}
          >
            🗑 Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default ListingCard;
