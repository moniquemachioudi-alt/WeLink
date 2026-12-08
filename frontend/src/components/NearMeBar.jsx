// Anastasia Burtovyy
import React, { useState } from 'react';
import { RADIUS_OPTIONS } from '../api/marketplace';

// The bar at the top of the Marketplace: where am I, and how far around me do I want to look?
//   location        : { postal_code, source, ... } or null
//   radius          : '10' (km) or '' for any distance
//   onRadiusChange  : (value) => ...
//   onSavePostal    : async (postalCode) => ...   (throw an Error to show a message)
//   onUseGps        : async () => ...
function NearMeBar({ location, radius, onRadiusChange, onSavePostal, onUseGps }) {
  const [editing, setEditing] = useState(false);
  const [postal, setPostal] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const showForm = !location || editing; // no location yet: ask for it straight away

  const run = async (action) => {
    setError('');
    setBusy(true);
    try {
      await action();
      setEditing(false);
      setPostal('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const where =
    location?.source === 'postal_code' && location.postal_code ? location.postal_code :
    location?.source === 'ip' ? 'your approximate location' :
    'your current location';

  return (
    <div className="mk-nearbar">
      {showForm ? (
        <form className="mk-near-form" onSubmit={(e) => { e.preventDefault(); run(() => onSavePostal(postal)); }}>
          <strong>{location ? 'Change your location' : 'Where are you?'}</strong>
          {!location && <span>Enter your postal code to see what is near you.</span>}
          <input
            value={postal}
            onChange={(e) => setPostal(e.target.value)}
            placeholder="Postal code, e.g. H3A 0G4"
            maxLength={7}
            aria-label="Postal code"
          />
          <button type="submit" className="mk-btn small" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          <button type="button" className="mk-btn small ghost" disabled={busy} onClick={() => run(onUseGps)}>
            Use my current location
          </button>
          {location && (
            <button type="button" className="mk-link" onClick={() => { setEditing(false); setError(''); }}>Cancel</button>
          )}
        </form>
      ) : (
        <div className="mk-near-row">
          <span>📍 Near <strong>{where}</strong></span>
          <button type="button" className="mk-link" onClick={() => setEditing(true)}>Change</button>
          <label className="mk-near-radius">
            Show listings within
            <select value={radius} onChange={(e) => onRadiusChange(e.target.value)} aria-label="Distance">
              {RADIUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        </div>
      )}
      {error && <p className="mk-error">{error}</p>}
    </div>
  );
}

export default NearMeBar;
