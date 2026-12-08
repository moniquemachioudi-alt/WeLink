// Anastasia Burtovyy
import React, { useState, useEffect, useMemo } from 'react';
import './Marketplace.css';
import Navbar from '../components/Navbar';
import MarketplaceMap from '../components/MarketplaceMap';
import NearMeBar from '../components/NearMeBar';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');        // one-time message, e.g. "posted without a map pin"

  // ----- where am I, and how far do I want to look? -----
  const [location, setLocation] = useState(null);       // { postal_code, latitude, longitude, source } or null
  const [locationReady, setLocationReady] = useState(false); // true once the server has answered
  const [radius, setRadius] = useState('10');            // km, '' = any distance

  // ----- filters (changing any of these reloads the grid + the map) -----
  const [view, setView] = useState('browse');      // 'browse' | 'mine' | 'saved'
  const [category, setCategory] = useState('');    // '' = all categories
  const [searchText, setSearchText] = useState(''); // what is typed in the box
  const [q, setQ] = useState('');                  // what was actually searched (after pressing Enter)
  const [sort, setSort] = useState('newest');
  const [refreshKey, setRefreshKey] = useState(0); // bump to force a reload

  // ----- pop-ups -----
  const [selected, setSelected] = useState(null);  // listing open in the details pop-up
  const [showCreate, setShowCreate] = useState(false);
  const [focusId, setFocusId] = useState(null);    // listing the map should zoom to (the one just created)

  const refresh = () => setRefreshKey((k) => k + 1);

  // The distance only applies once we know where the student is
  const effectiveKm = location ? radius : '';
  const locationKey = location ? `${location.latitude},${location.longitude}` : '';

  // memo: the map redraws only when the location really changes
  const origin = useMemo(
    () => (location ? { lat: Number(location.latitude), lng: Number(location.longitude) } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locationKey]
  );

  // ===== 1. Once, when the page opens: where am I? =====
  useEffect(() => {
    market.getMyLocation()
      .then((d) => setLocation(d.location))
      .catch((err) => setError(err.message))
      .finally(() => setLocationReady(true));
  }, []);

  // ===== 2. Today's Picks: new random picks on every page load / refresh (and when the area changes) =====
  useEffect(() => {
    if (!locationReady) return;
    let ignore = false;
    market.getTodaysPicks({ max_km: effectiveKm })
      .then((d) => { if (!ignore) setPicks(d.listings); })
      .catch((e) => console.error(e));
    return () => { ignore = true; };
  }, [locationReady, effectiveKm, locationKey]);

  // ===== 3. Whenever a filter changes: reload the grid and the map pins =====
  useEffect(() => {
    if (!locationReady) return;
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
            market.getListings({ q, category, sort, max_km: effectiveKm }),
            market.getPins({ q, category, max_km: effectiveKm }),
          ]);
          if (ignore) return;
          setListings(data.listings);
          setPins(pinData.listings);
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
  }, [locationReady, view, category, q, sort, effectiveKm, locationKey, refreshKey]);

  // ===== sidebar actions =====
  const goBrowseAll = () => {
    setView('browse'); setCategory(''); setQ(''); setSearchText(''); setSort('newest');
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

  // ===== location actions (used by the bar at the top) =====
  const reloadLocation = async () => {
    const d = await market.getMyLocation();
    setLocation(d.location);
  };

  const handleSavePostal = async (postal) => {
    const normalized = market.normalizePostalCode(postal);
    if (!normalized) throw new Error('Please enter a valid Canadian postal code, like H3A 0G4');
    const spot = await market.lookupPostalCode(normalized); // the browser looks the code up; null if nobody knows it
    await market.setMyLocation({ postal_code: normalized, ...(spot || {}) });
    await reloadLocation();
  };

  const handleUseGps = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Your browser cannot share its location'));
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await market.setMyLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            await reloadLocation();
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        () => reject(new Error('Location permission was denied. Type your postal code instead.'))
      );
    });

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
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      await market.deleteListing(listing.listing_id);
      setPicks((prev) => prev.filter((l) => l.listing_id !== listing.listing_id));
      setSelected(null);
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreated = (res) => {
    setShowCreate(false);
    setView('mine'); // show the student their new listing...
    setFocusId(res?.listing?.listing_id ?? null); // ...and zoom the map to its new pin
    setNotice(res?.warning || '');
    refresh();
  };

  const reshufflePicks = () => market.getTodaysPicks({ max_km: effectiveKm }).then((d) => setPicks(d.listings));

  const title =
    view === 'mine' ? 'My listings' :
    view === 'saved' ? 'Saved' :
    q ? `Results for “${q}”` :
    category ? category : 'Browse all';

  const nearText = location && effectiveKm && view === 'browse' ? ` within ${effectiveKm} km` : '';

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
          {/* ----- WHERE AM I + HOW FAR TO LOOK ----- */}
          {locationReady && (
            <NearMeBar
              location={location}
              radius={radius}
              onRadiusChange={setRadius}
              onSavePostal={handleSavePostal}
              onUseGps={handleUseGps}
            />
          )}

          {notice && (
            <div className="mk-notice">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button>
            </div>
          )}

          {/* ----- MAP AT THE TOP: pins + the search radius ----- */}
          <MarketplaceMap
            pins={pins}
            origin={origin}
            radiusKm={view === 'browse' && location && radius ? Number(radius) : null}
            focusId={focusId}
            onSelectPin={(id) => {
              const found = listings.find((l) => l.listing_id === id) || picks.find((l) => l.listing_id === id);
              if (found) setSelected(found);
            }}
          />

          {/* ----- TODAY'S PICKS (new random picks on every page refresh) ----- */}
          {view === 'browse' && !category && !q && (
            <section>
              <div className="mk-section-head">
                <h2>Today’s Picks{nearText}</h2>
                <button type="button" className="mk-link" onClick={reshufflePicks}>↻ Shuffle</button>
              </div>
              {picks.length === 0 ? (
                <p className="mk-empty">No picks here yet. Try a bigger distance, or create a listing!</p>
              ) : (
                <div className="mk-grid">
                  {picks.map((l) => (
                    <ListingCard key={l.listing_id} listing={l} onOpen={setSelected} onToggleSave={handleToggleSave} onDelete={handleDelete} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ----- RESULTS ----- */}
          <section>
            <div className="mk-section-head">
              <h2>{title}{view === 'browse' ? nearText : ''}</h2>
              {view === 'browse' && (
                <div className="mk-filters">
                  <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                    <option value="distance" disabled={!location}>Nearest first</option>
                  </select>
                </div>
              )}
            </div>

            {error && <p className="mk-error">{error}</p>}
            {loading ? (
              <p className="mk-empty">Loading…</p>
            ) : listings.length === 0 ? (
              <p className="mk-empty">
                {view === 'mine' ? 'You have no listings yet.' :
                 view === 'saved' ? 'Nothing saved yet.' :
                 'No listings found here. Try a bigger distance.'}
              </p>
            ) : (
              <div className="mk-grid">
                {listings.map((l) => (
                  <ListingCard key={l.listing_id} listing={l} onOpen={setSelected} onToggleSave={handleToggleSave} onDelete={handleDelete} />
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
