// Anastasia Burtovyy
import React, { useState } from 'react';
import { imageSrc, formatPrice, CATEGORY_ICONS } from '../api/marketplace';

// Helper to render clickable mailto: / tel: links when a phone or email is detected
function ContactDisplay({ value }) {
  const text = (value || '').trim();
  if (!text) return <span className="mk-contact-value">No contact info provided</span>;

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
  const digits = text.replace(/[^\d+]/g, '');
  const isPhone = !isEmail && /^[+\d][\d\s().-]{6,}$/.test(text) && digits.replace(/\D/g, '').length >= 7;

  if (isEmail) {
    return (
      <a className="mk-contact-link" href={`mailto:${text}`}>
        ✉️ {text}
      </a>
    );
  }
  if (isPhone) {
    return (
      <a className="mk-contact-link" href={`tel:${digits}`}>
        📞 {text}
      </a>
    );
  }
  return <span className="mk-contact-value">💬 {text}</span>;
}

// Pop-up with the full listing. Buyers see the seller's contact info for out-of-app coordination and can save the item.
function ListingModal({ listing, onClose, onToggleSave, onSetStatus, onDelete }) {
  const [copied, setCopied] = useState(false);
  const src = imageSrc(listing.image_url);
  const contact = (listing.contact_info || '').trim();

  const handleCopy = async () => {
    if (!contact) return;
    try {
      await navigator.clipboard.writeText(contact);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors on non-HTTPS origins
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

          <div className="mk-contact-card">
            <div className="mk-contact-label">Contact seller to buy</div>
            <div className="mk-contact-row">
              <ContactDisplay value={contact} />
              {contact && (
                <button type="button" className="mk-copy-btn" onClick={handleCopy}>
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              )}
            </div>
          </div>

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
              <button type="button" className="mk-btn ghost" onClick={() => onToggleSave(listing)}>
                {listing.saved ? '♥ Saved' : '♡ Save'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListingModal;
