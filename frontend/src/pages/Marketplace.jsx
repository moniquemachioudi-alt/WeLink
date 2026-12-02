import React, { useState, useEffect } from 'react';
import './Marketplace.css';
import Navbar from '../components/Navbar';
import MarketplaceMap from '../components/MarketplaceMap';
import ListingCard from '../components/ListingCard';
import ListingModal from '../components/ListingModal';
import CreateListingModal from '../components/CreateListingModal';
import * as market from '../api/marketplace';

import mcgillBanner from '../images/banner1.png';

function Marketplace() {
  const [avatarUrl] = useState(null);

  // ----- what is shown -----
  const [picks, setPicks] = useState([]);          // "Today's Picks"
  const [listings, setListings] = useState([]);    // the grid under the picks
  const [pins, setPins] = useState([]);            // markers on the map
  const [origin, setOrigin] = useState(null);      // where I am (blue pin), null if unknown
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ----- filters (changing any of these reloads the grid + the map) -----
  const [view, setView] = useState('browse');      // 'browse' | 'mine' | 'saved'
  const [category, setCategory] = useState('');    // '' = all categories
  const [searchText, setSearchText] = useState(''); // what is typed in the box
  const [q, setQ] = useState('');                  // what was actually searched (after pressing Enter)
  const [sort, setSort] = useState('newest');
  const [maxKm, setMaxKm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0); // bump to force a reload

  // ----- pop-ups -----
  const [selected, setSelected] = useState(null);  // listing open in the details pop-up
  const [showCreate, setShowCreate] = useState(false);

  // ----- location -----
  const [hasLocation, setHasLocation] = useState(null); // null = still checking
  const [postalInput, setPostalInput] = useState('');
  const [locationError, setLocationError] = useState('');

  const refresh = () => setRefreshKey((k) => k + 1);

  // ===== 1. Runs ONCE each time the page loads or is refreshed: new random picks + do we know where I am? =====
  useEffect(() => {
    market.getTodaysPicks().then((d) => setPicks(d.listings)).catch((e) => console.error(e));
    market.getMyLocation().then((d) => setHasLocation(!!d.location)).catch(() => setHasLocation(false));
  }, []);

  // ===== 2. Runs whenever a filter changes: reload the grid and the map pins =====
  useEffect(() => {
    let ignore = false; // if the filters change again before this answer arrives, throw this answer away

    async function load() {
      try {
        if (view === 'mine' || view === 'saved') {
          const data = view === 'mine' ? await market.getMyListings() : await market.getSaved();
          if (ignore) return;
          setListings(data.listings);
          setPins(data.listings.filter((l) => l.latitude != null));
        } else {
          const [data, pinData] = await Promise.all([
            market.getListings({ q, category, sort, max_km: maxKm }),
            market.getPins({ q, category, max_km: maxKm }),
          ]);
          if (ignore) return;
          setListings(data.listings);
          setPins(pinData.listings);
          setOrigin(pinData.origin);
        }
        setError('');
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => { ignore = true; };
  }, [view, category, q, sort, maxKm, refreshKey, hasLocation]);

  // ===== sidebar actions =====
  const goBrowseAll = () => {
    setView('browse'); setCategory(''); setQ(''); setSearchText(''); setSort('newest'); setMaxKm('');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setView('browse');
    setQ(searchText.trim());
  };

  const pickCategory = (c) => {
    setView('browse');
    setCategory(c === category ? '' : c); // clicking the active category again clears it
  };

  // ===== listing actions =====
  // change one listing everywhere it appears (picks, grid, open pop-up) without reloading
  const patchListing = (id, changes) => {
    const patch = (l) => (l.listing_id === id ? { ...l, ...changes } : l);
    setPicks((prev) => prev.map(patch));
    setListings((prev) => prev.map(patch));
    setSelected((prev) => (prev ? patch(prev) : prev));
  };

  const handleToggleSave = async (listing) => {
    try {
      const data = await market.toggleSaved(listing.listing_id);
      patchListing(listing.listing_id, { saved: data.saved });
      if (view === 'saved') refresh(); // it should disappear from the Saved list
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSetStatus = async (listing, status) => {
    try {
      await market.updateListing(listing.listing_id, { status });
      patchListing(listing.listing_id, { status });
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (listing) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await market.deleteListing(listing.listing_id);
      setPicks((prev) => prev.filter((l) => l.listing_id !== listing.listing_id));
      setSelected(null);
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreated = () => {
    setShowCreate(false);
    setView('mine'); // show the student their new listing
    refresh();
  };

  // ===== location actions =====
  const savePostalCode = async (e) => {
    e.preventDefault();
    setLocationError('');
    try {
      await market.setMyLocation({ postal_code: postalInput });
      setHasLocation(true);
    } catch (err) {
      setLocationError(err.message);
    }
  };

  const useMyPosition = () => {
    setLocationError('');
    if (!navigator.geolocation) return setLocationError('Your browser cannot share its location');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await market.setMyLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          setHasLocation(true);
        } catch (err) {
          setLocationError(err.message);
        }
      },
      () => setLocationError('Location permission was denied. Type your postal code instead.')
    );
  };

  const reshufflePicks = () => market.getTodaysPicks().then((d) => setPicks(d.listings));

  const title =
    view === 'mine' ? 'My listings' :
    view === 'saved' ? 'Saved' :
    q ? `Results for “${q}”` :
    category ? category : 'Browse all';

  return (
    <>
      <Navbar avatarUrl={avatarUrl} />
      <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />

      <div className="mk-page">
        {/* ================ SIDEBAR ================ */}
        <aside className="mk-sidebar">
          <h2>Marketplace</h2>
          <form className="mk-search" onSubmit={handleSearch}>
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search Marketplace"
              aria-label="Search Marketplace"
            />
            <button type="submit" aria-label="Search">🔍</button>
          </form>

          <button type="button" className={`mk-side-btn ${view === 'browse' && !category && !q ? 'active' : ''}`} onClick={goBrowseAll}>
            🏪 Browse All
          </button>
          <button type="button" className={`mk-side-btn ${view === 'mine' ? 'active' : ''}`} onClick={() => setView('mine')}>
            🧑 My listings
          </button>
          <button type="button" className={`mk-side-btn ${view === 'saved' ? 'active' : ''}`} onClick={() => setView('saved')}>
            ♥ Saved
          </button>
          <button type="button" className="mk-create" onClick={() => setShowCreate(true)}>
            + Create new listing
          </button>

          <h3>Categories</h3>
          {market.CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`mk-side-btn ${view === 'browse' && category === c ? 'active' : ''}`}
              onClick={() => pickCategory(c)}
            >
              {market.CATEGORY_ICONS[c]} {c}
            </button>
          ))}
        </aside>

        {/* ================ MAIN ================ */}
        <main className="mk-main">
          {hasLocation === false && (
            <div className="mk-location-box">
              <strong>Where are you?</strong> We use it to show what is near you.
              <form onSubmit={savePostalCode}>
                <input
                  value={postalInput}
                  onChange={(e) => setPostalInput(e.target.value)}
                  placeholder="Postal code, e.g. H3A 0G4"
                  maxLength={7}
                />
                <button type="submit" className="mk-btn small">Save</button>
                <button type="button" className="mk-btn small ghost" onClick={useMyPosition}>Use my current location</button>
              </form>
              {locationError && <p className="mk-error">{locationError}</p>}
            </div>
          )}

          {/* ----- MAP AT THE TOP ----- */}
          <MarketplaceMap pins={pins} origin={origin} onSelectPin={(id) => {
            const found = listings.find((l) => l.listing_id === id) || picks.find((l) => l.listing_id === id);
            if (found) setSelected(found);
          }} />

          {/* ----- TODAY'S PICKS (new random picks on every page refresh) ----- */}
          {view === 'browse' && !category && !q && (
            <section>
              <div className="mk-section-head">
                <h2>Today’s Picks</h2>
                <button type="button" className="mk-link" onClick={reshufflePicks}>↻ Shuffle</button>
              </div>
              {picks.length === 0 ? (
                <p className="mk-empty">No picks yet. Be the first to create a listing!</p>
              ) : (
                <div className="mk-grid">
                  {picks.map((l) => (
                    <ListingCard key={l.listing_id} listing={l} onOpen={setSelected} onToggleSave={handleToggleSave} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ----- RESULTS ----- */}
          <section>
            <div className="mk-section-head">
              <h2>{title}</h2>
              {view === 'browse' && (
                <div className="mk-filters">
                  <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                    <option value="distance" disabled={!hasLocation}>Nearest first</option>
                  </select>
                  <select value={maxKm} onChange={(e) => setMaxKm(e.target.value)} aria-label="Distance" disabled={!hasLocation}>
                    <option value="">Any distance</option>
                    <option value="2">Within 2 km</option>
                    <option value="5">Within 5 km</option>
                    <option value="10">Within 10 km</option>
                  </select>
                </div>
              )}
            </div>

            {error && <p className="mk-error">{error}</p>}
            {loading ? (
              <p className="mk-empty">Loading…</p>
            ) : listings.length === 0 ? (
              <p className="mk-empty">
                {view === 'mine' ? 'You have no listings yet.' : view === 'saved' ? 'Nothing saved yet.' : 'No listings found.'}
              </p>
            ) : (
              <div className="mk-grid">
                {listings.map((l) => (
                  <ListingCard key={l.listing_id} listing={l} onOpen={setSelected} onToggleSave={handleToggleSave} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {selected && (
        <ListingModal
          listing={selected}
          onClose={() => setSelected(null)}
          onToggleSave={handleToggleSave}
          onSetStatus={handleSetStatus}
          onDelete={handleDelete}
        />
      )}
      {showCreate && <CreateListingModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />}
    </>
  );
}

export default Marketplace;
