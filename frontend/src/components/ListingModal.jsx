import React, { useState } from 'react';
import { imageSrc, formatPrice, CATEGORY_ICONS, linkWithSeller } from '../api/marketplace';

// Pop-up with the full listing. Buyers can save it or link with the seller; sellers can mark it sold or delete it.
function ListingModal({ listing, onClose, onToggleSave, onSetStatus, onDelete }) {
  const [linkMsg, setLinkMsg] = useState('');
  const src = imageSrc(listing.image_url);

  const handleLink = async () => {
    try {
      const data = await linkWithSeller(listing.seller_id);
      setLinkMsg(
        data.status === 'Accepted' ? 'You are now linked!' :
        data.status === 'Pending' ? 'Request sent, they will see it in Connect.' :
        `Status: ${data.status}`
      );
    } catch (err) {
      setLinkMsg(err.message);
    }
  };

  return (
    <div className="mk-overlay" onClick={onClose}>
      <div className="mk-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="mk-close" onClick={onClose} aria-label="Close">×</button>

        <div className="mk-modal-img">
          {src ? <img src={src} alt={listing.title} /> : <span className="mk-card-placeholder">{CATEGORY_ICONS[listing.category]}</span>}
        </div>

        <div className="mk-modal-body">
          <h2>{listing.title} {listing.status === 'Sold' && <span className="mk-badge inline">Sold</span>}</h2>
          <div className="mk-modal-price">{formatPrice(listing)}</div>
          <div className="mk-modal-tags">
            <span>{CATEGORY_ICONS[listing.category]} {listing.category}</span>
            <span>📍 {listing.location_text ? `${listing.location_text} · ` : ''}{listing.postal_area}
              {listing.distance_km != null && ` · ${listing.distance_km} km away`}
            </span>
          </div>

          {listing.category === 'Housing' && (listing.lease_start || listing.bedrooms != null) && (
            <div className="mk-modal-lease">
              {listing.bedrooms != null && <span>🛏 {listing.bedrooms} bedroom{listing.bedrooms === 1 ? '' : 's'}</span>}
              {listing.lease_start && <span>📅 {listing.lease_start}{listing.lease_end ? ` → ${listing.lease_end}` : ''}</span>}
            </div>
          )}

          {listing.description && <p className="mk-modal-desc">{listing.description}</p>}
          <div className="mk-modal-seller">Sold by {listing.is_mine ? 'you' : listing.seller_name}</div>

          <div className="mk-modal-actions">
            {listing.is_mine ? (
              <>
                {listing.status === 'Active' ? (
                  <button type="button" className="mk-btn" onClick={() => onSetStatus(listing, 'Sold')}>Mark as sold</button>
                ) : (
                  <button type="button" className="mk-btn" onClick={() => onSetStatus(listing, 'Active')}>Re-activate</button>
                )}
                <button type="button" className="mk-btn danger" onClick={() => onDelete(listing)}>🗑 Delete listing</button>
              </>
            ) : (
              <>
                <button type="button" className="mk-btn" onClick={handleLink}>Link with seller</button>
                <button type="button" className="mk-btn ghost" onClick={() => onToggleSave(listing)}>
                  {listing.saved ? '♥ Saved' : '♡ Save'}
                </button>
              </>
            )}
          </div>
          {linkMsg && <p className="mk-note">{linkMsg}</p>}
        </div>
      </div>
    </div>
  );
}

export default ListingModal;
