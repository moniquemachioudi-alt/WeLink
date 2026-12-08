// Anastasia Burtovyy
// Fetch helpers for the Marketplace page. Import in Marketplace.jsx:
//   import * as market from '../api/marketplace';
//   const { listings } = await market.getListings({ category: 'Housing' });
//
// Show a photo with:  <img src={market.imageSrc(listing.image_url)} />

// Relative path = same address as the site, so it works on the common server
// (https://fall2026-comp307-group16.cs.mcgill.ca/backend/...) with no hardcoded host.
// On my laptop, vite.config.js forwards /backend to the local PHP server (php -S localhost:8000).
const API = '/backend';
const BASE = `${API}/marketplace`;

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// fetch() only REJECTS when the browser could not talk to the server at all (the dreaded "Failed to fetch")
const request = (url, options) =>
  fetch(url, options).then(handle, () => {
    throw new Error("Can't reach the server. Check your connection and try again.");
  });

const get = (file, params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
  ).toString();
  return request(`${BASE}/${file}${qs ? `?${qs}` : ''}`, { credentials: 'include', cache: 'no-store' });
};

const post = (file, body) =>
  request(`${BASE}/${file}`, {
    method: 'POST',
    credentials: 'include',
    // FormData (needed when uploading a photo): do NOT set Content-Type, the browser does it
    ...(body instanceof FormData
      ? { body }
      : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });

export const imageSrc = (imageUrl) => (imageUrl ? `${API}/${imageUrl}` : null);

export const CATEGORIES = ['Class material', 'Electronics', 'Housing', 'Furniture'];
export const CATEGORY_ICONS = { 'Class material': '📚', Electronics: '💻', Housing: '🏠', Furniture: '🛋️' };

// distances offered next to "Show listings within"
export const RADIUS_OPTIONS = [
  { value: '1', label: '1 km' },
  { value: '2', label: '2 km' },
  { value: '5', label: '5 km' },
  { value: '10', label: '10 km' },
  { value: '25', label: '25 km' },
  { value: '50', label: '50 km' },
  { value: '', label: 'Any distance' },
];

// Housing is a monthly rent, everything else is a one-time price
export const formatPrice = (l) => (l.price === 0 ? 'Free' : `$${l.price}${l.category === 'Housing' ? '/month' : ''}`);

// used by the "Link with seller" button (existing Connect endpoint: sends a link request)
export const linkWithSeller = (student_id) =>
  request(`${API}/connect/link_student.php`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ student_id }),
  });

// ---------- browsing ----------
// params: { q, category, min_price, max_price, sort, max_km, lat, lng, exclude_mine, limit, offset }
// sort: 'newest' | 'price_asc' | 'price_desc' | 'distance'. Answer: { listings, origin }
export const getListings = (params) => get('get_listings.php', params);
// A NEW random selection every call, so calling it when the page loads = picks refresh on every page refresh.
// params: { max_km } keeps the picks inside the chosen distance
export const getTodaysPicks = (params) => get('get_listings.php', { picks: 1, ...params });
// Pins for the map at the top of the page: same filters as getListings (q, category, prices, max_km...)
export const getPins = (params) => get('get_listings.php', { pins: 1, ...params });
export const getListing = (listing_id) => get('get_listing.php', { listing_id });
export const getMyListings = () => get('my_listings.php');
export const getSaved = () => get('get_saved.php');

// ---------- selling ----------
// Create: pass a plain object, or a FormData if there is a photo (field name "image").
// Required: title, price, category, postal_code. Add latitude + longitude (from lookupPostalCode) for the map pin.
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
export const setMyLocation = (body) => post('set_location.php', body); // { latitude, longitude } | { postal_code, latitude?, longitude? } | { source: 'ip' }

// 'h2t1s6' -> 'H2T 1S6'. Returns null if it is not a valid Canadian postal code.
export function normalizePostalCode(raw) {
  const p = String(raw || '').toUpperCase().replace(/[\s-]+/g, '');
  return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(p) ? `${p.slice(0, 3)} ${p.slice(3)}` : null;
}

async function fetchJson(url, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Turns a postal code into { latitude, longitude } using free services, asked FROM THE BROWSER
// (browsers always trust the certificates, so this works even when the PHP server's lookup does not).
// Returns null if nobody knows the code; the server then tries on its own.
export async function lookupPostalCode(raw) {
  const postal = normalizePostalCode(raw);
  if (!postal) return null;

  // Zippopotam knows the first 3 characters: precise enough for a pin and a radius
  const zip = await fetchJson(`https://api.zippopotam.us/ca/${postal.slice(0, 3)}`);
  const place = zip?.places?.[0];
  if (place && !Number.isNaN(Number(place.latitude))) {
    return { latitude: Number(place.latitude), longitude: Number(place.longitude) };
  }

  const osm = await fetchJson(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&country=Canada&postalcode=${encodeURIComponent(postal)}`
  );
  if (osm?.[0]) return { latitude: Number(osm[0].lat), longitude: Number(osm[0].lon) };
  return null;
}

// Call ONCE right after a successful login (e.g. in LandingPage.jsx before navigate('/profile')).
// 1) asks the browser for the real position (the browser shows a permission pop-up)
// 2) if the student says no, guesses from the IP address
// Resolves to the saved location, or null if both failed: then the Marketplace asks for a postal code.
// Don't await it before redirecting, it can take a few seconds.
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
