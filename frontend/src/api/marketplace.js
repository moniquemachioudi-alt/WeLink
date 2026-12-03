// Fetch helpers for the Marketplace page. Import in Marketplace.jsx:
//   import * as market from '../api/marketplace';
//   const { listings } = await market.getListings({ category: 'Housing' });
//
// Show a photo with:  <img src={market.imageSrc(listing.image_url)} />

// On the course server set VITE_API_URL in frontend/.env before `npm run build` (see README). Locally it falls back to PHP's dev server.
const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const BASE = `${API}/marketplace`;

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

const get = (file, params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
  ).toString();
  return fetch(`${BASE}/${file}${qs ? `?${qs}` : ''}`, { credentials: 'include', cache: 'no-store' }).then(handle);
};

const post = (file, body) =>
  fetch(`${BASE}/${file}`, {
    method: 'POST',
    credentials: 'include',
    // FormData (needed when uploading a photo): do NOT set Content-Type, the browser does it
    ...(body instanceof FormData
      ? { body }
      : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  }).then(handle);

export const imageSrc = (imageUrl) => (imageUrl ? `${API}/${imageUrl}` : null);

export const CATEGORIES = ['Class material', 'Electronics', 'Housing', 'Furniture'];
export const CATEGORY_ICONS = { 'Class material': '📚', Electronics: '💻', Housing: '🏠', Furniture: '🛋️' };

// Housing is a monthly rent, everything else is a one-time price
export const formatPrice = (l) => (l.price === 0 ? 'Free' : `$${l.price}${l.category === 'Housing' ? '/month' : ''}`);

// used by the "Link with seller" button (existing Connect endpoint: sends a link request)
export const linkWithSeller = (student_id) =>
  fetch(`${API}/connect/link_student.php`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ student_id }),
  }).then(handle);

// ---------- browsing ----------
// params: { q, category, min_price, max_price, sort, max_km, lat, lng, exclude_mine, limit, offset }
// sort: 'newest' | 'price_asc' | 'price_desc' | 'distance'. Answer: { listings, origin }
export const getListings = (params) => get('get_listings.php', params);
// A NEW random selection every call, so calling it when the page loads = picks refresh on every page refresh
export const getTodaysPicks = () => get('get_listings.php', { picks: 1 });
// Pins for the map at the top of the page: same filters as getListings (q, category, prices, max_km...)
export const getPins = (params) => get('get_listings.php', { pins: 1, ...params });
export const getListing = (listing_id) => get('get_listing.php', { listing_id });
export const getMyListings = () => get('my_listings.php');
export const getSaved = () => get('get_saved.php');

// ---------- selling ----------
// Create: pass a plain object, or a FormData if there is a photo (field name "image").
// Required: title, price, category, postal_code. The server turns the postal code into the map pin.
export const createListing = (data) => post('create_listing.php', data);
export const updateListing = (listing_id, changes) =>
  changes instanceof FormData
    ? (changes.set('listing_id', listing_id), post('update_listing.php', changes))
    : post('update_listing.php', { listing_id, ...changes });
export const markSold = (listing_id) => updateListing(listing_id, { status: 'Sold' });
export const deleteListing = (listing_id) => post('delete_listing.php', { listing_id });
export const toggleSaved = (listing_id) => post('toggle_saved.php', { listing_id });

// ---------- where am I ----------
export const getMyLocation = () => get('get_location.php');            // { location: {...} | null }
export const setMyLocation = (body) => post('set_location.php', body); // { latitude, longitude } | { postal_code } | { source: 'ip' }

// Call ONCE right after a successful login (e.g. in LandingPage.jsx before navigate('/connect')).
// 1) asks the browser for the real position (the browser shows a permission pop-up)
// 2) if the student says no, guesses from the IP address
// Resolves to the saved location, or null if both failed: then ask the student for their postal code and call
// setMyLocation({ postal_code }).  Don't await it before redirecting, it can take a few seconds.
export async function saveLocationAfterLogin() {
  try {
    const pos = await new Promise((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 10 * 60 * 1000 })
    );
    return await setMyLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
  } catch {
    try {
      return await setMyLocation({ source: 'ip' });
    } catch {
      return null;
    }
  }
}
