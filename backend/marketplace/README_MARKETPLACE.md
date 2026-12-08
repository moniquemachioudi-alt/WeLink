# Marketplace backend (PHP + MySQL)

Same style as `connect/` and `profile/`: one PHP file per endpoint, `mysqli` prepared statements,
session login through `require_login.php`, JSON in / JSON out, `credentials: 'include'` on every fetch.

## Where the files go
    backend/marketplace/*.php, marketplace.sql, marketplace_seed.sql, geo_config.example.php
    frontend/src/api/marketplace.js     (fetch helpers)
    frontend/src/components/MarketplaceMap.jsx   (map with pins)

## Paths (no hardcoded localhost)
The frontend calls `/backend/...` (relative), the same way the other pages do.
- **Common server:** `https://fall2026-comp307-group16.cs.mcgill.ca/backend/marketplace/...` (same origin as the site, so no CORS).
- **My laptop:** `vite.config.js` forwards `/backend` to `php -S localhost:8000`, so run both `npm run dev` (frontend/) and `php -S localhost:8000` (backend/).

Add to `.gitignore`:

    /backend/uploads/
    /backend/marketplace/geo_config.php

## Setup
    cd backend && bash reset_db.sh      # DEV ONLY: drops and rebuilds the whole database
    php -S localhost:8000               # from backend/, same as the other endpoints
    cd ../frontend && npm run dev       # open http://localhost:5173 (the proxy sends /backend to port 8000)

Photos are saved in `backend/uploads/listings/` and served at `/backend/uploads/listings/<file>`.

### Postal codes -> map pins (geocoding)
Creating a listing requires a Canadian postal code. The server turns it into coordinates and saves them
(each code is cached in `postal_code_cache`, so it is only looked up once). It tries, in order: Google (only if
you put a key in `geo_config.php`), OpenStreetMap Nominatim, then Zippopotam. **If every service is down or the code
isn't found, the listing is still saved, just without a pin, and the student sees a warning.**
Pins sit on the postal code's area, not the seller's door (and are nudged ~50 m so stacked pins stay visible).
Other students only see the first 3 characters (`postal_area`, e.g. H3A). The full code goes only to the seller.

**"SSL certificate problem" (XAMPP on Windows).** The window running `php -S` prints the real reason when a lookup
fails. If it says `SSL certificate problem: unable to get local issuer certificate`, PHP has no list of trusted
certificates. Proper fix: download https://curl.se/ca/cacert.pem to `C:\xampp\php\extras\ssl\cacert.pem`, then in
`C:\xampp\php\php.ini` set `curl.cainfo="C:\xampp\php\extras\ssl\cacert.pem"` and
`openssl.cafile="C:\xampp\php\extras\ssl\cacert.pem"`, and restart `php -S`. Quick fix for your own computer only:
copy `geo_config.example.php` to `geo_config.php` and set `GEO_SSL_VERIFY` to `false`.

### Photos
Max 5 MB, JPG/PNG/WebP. The browser shrinks big photos (over 1 MB) to 1600 px before uploading. The server checks the
real file type, saves it in `backend/uploads/listings/` and serves it at `/backend/uploads/listings/<file>`
(so locally `php -S` must be started from inside `backend/`). If uploads are refused as too large, raise `upload_max_filesize`
and `post_max_size` in php.ini (XAMPP's defaults are fine). On the course server `backend/uploads` must be writable.

### Map in React
Leaflet + OpenStreetMap, loaded from a CDN: no API key, no billing, no npm install. It only needs internet.

## Endpoints (base: /backend/marketplace/)
| Method | File | What it does |
|---|---|---|
| POST | set_location.php | save where I am: `{latitude, longitude}` or `{postal_code}` or `{source:"ip"}` |
| GET  | get_location.php | my saved location or `{location: null}` |
| GET  | get_listings.php | browse/search. Params: `q`, `category`, `min_price`, `max_price`, `sort` (newest/price_asc/price_desc/**distance**), `max_km`, `lat`+`lng`, `exclude_mine`, `limit`, `offset` |
| GET  | get_listings.php?picks=1 | **Today's Picks: a new random set on every call** (every page refresh) |
| GET  | get_listings.php?pins=1 | **map pins**: slim objects with coordinates, up to 200. Accepts the same filters, plus `north`,`south`,`east`,`west` (map box) |
| GET  | get_listing.php?listing_id=3 | one listing |
| GET  | my_listings.php | my Active + Sold listings |
| GET  | get_saved.php | my saved listings |
| POST | create_listing.php | `title`, `price`, `category`, **`postal_code`** required; optional `description`, `location_text`, `lease_start`, `lease_end`, `bedrooms`, file `image` (use FormData) |
| POST | update_listing.php | `listing_id` + any fields (a new `postal_code` moves the pin); `status` = Active/Sold; new `image` or `remove_image=1`. Seller only |
| POST | delete_listing.php | `{listing_id}`. Seller only, soft delete |
| POST | toggle_saved.php | `{listing_id}` -> `{saved: true/false}`. Can't save your own |

Categories: `Class material`, `Electronics`, `Housing`, `Furniture`. For Housing, `price` is the monthly rent.
List endpoints answer `{ listings: [...], origin: {lat, lng} | null }`. A listing looks like:

    { listing_id, seller_id, seller_name, is_mine, title, description, price, category,
      postal_area, postal_code (only if mine), location_text, latitude, longitude, distance_km,
      image_url, lease_start, lease_end, bedrooms, status, saved, created_at }

`distance_km` is null when the student has no saved location. Errors are `{ "error": "..." }` with
400 / 403 / 404 / 405 / 422 (postal code not found) / 503 (geocoding service down) / 500.

## How the location pieces fit together (for Yun Lei)
1. **At login:** call `saveLocationAfterLogin()` from `api/marketplace.js` once the login succeeds. The browser asks
   permission; if the student refuses it falls back to the IP address. If both fail it returns `null`:
   show a postal code box and call `setMyLocation({ postal_code })`.
2. **Marketplace page load:** one `useEffect` with `[]` runs on every refresh, so the picks change every time:

       const [picks, setPicks] = useState([]);
       const [pins, setPins] = useState([]);
       const [origin, setOrigin] = useState(null);
       useEffect(() => {
         market.getTodaysPicks().then((d) => setPicks(d.listings));
         market.getPins().then((d) => { setPins(d.listings); setOrigin(d.origin); });
       }, []);

       <MarketplaceMap pins={pins} origin={origin} onSelectPin={(id) => ...} />

3. **Filters:** when the category or search changes, call `getPins({ category, q })` again so the map matches the grid.
4. **Create listing form:** add a required Postal code input; send it as `postal_code`. Don't send latitude/longitude.
5. **Nearest first:** `getListings({ sort: 'distance', max_km: 5 })` (only works once the student has a location).

## Good to know
- Browser location needs HTTPS (or localhost). The deployed course server is https, so it works there.
- IP location is city-level at best and is wrong on VPN: that is why it is only the last fallback.
- If the course server blocks outgoing connections, postal-code lookups will answer 503. Listings already in
  `postal_code_cache` still work. Test this once deployed.
- `require_login.php` uses the real login (session `student_id`), so you must be logged in. Otherwise every endpoint answers 401.
- Needs PHP 7.4+ with `fileinfo` and `curl` (normally enabled).

## Quick tests
The easiest way is the browser: log in, open the Marketplace, and watch DevTools > Network. Requests go to
`/backend/marketplace/...` and should answer 200 with JSON (401 = not logged in, 404 = `/backend` is not served there).

## Troubleshooting
- **"Can't reach the server"** on my laptop: is `php -S localhost:8000` running from inside `backend/`, and did I start the
  frontend with `npm run dev` (the `/backend` proxy only exists in dev mode)?
- **401 "Not logged in"**: log in again on the landing page (sessions are PHP cookies).
- **404 on `/backend/...` on the common server**: the backend folder is not deployed at that path.
- **Photo upload fails on the server**: `backend/uploads/listings/` must be writable by the web server (chmod 775).
- **Postal code not placed on the map**: the app looks it up in the browser first, so a failing server-side lookup no longer
  blocks anything. The listing is still saved, just without a pin.

## Location bar and distance
On entering the Marketplace the student is asked for a postal code (or "Use my current location"). Afterwards a bar shows
`Near H2T 1S6 · Change · Show listings within [10 km]`. The distance filters Today's Picks, the grid and the map pins, and
the map zooms to exactly that circle. "Any distance" shows everything.
