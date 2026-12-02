# Marketplace backend (PHP + MySQL)

Same style as `connect/` and `profile/`: one PHP file per endpoint, `mysqli` prepared statements,
session login through `require_login.php`, JSON in / JSON out, `credentials: 'include'` on every fetch.

## Where the files go
    backend/marketplace/*.php, marketplace.sql, marketplace_seed.sql, geo_config.example.php   (new folder)
    backend/reset_db.sh                 (2 lines added at the end: marketplace tables + seed)
    frontend/src/api/marketplace.js     (fetch helpers)
    frontend/src/components/MarketplaceMap.jsx   (map with pins)
    frontend/.env.example

Add to `.gitignore`:

    /backend/uploads/
    /backend/marketplace/geo_config.php

## Setup
    cd backend && bash reset_db.sh      # DEV ONLY: drops and rebuilds the whole database
    php -S localhost:8000               # from backend/, same as the other endpoints

Photos are saved in `backend/uploads/listings/` and served at `http://localhost:8000/uploads/listings/<file>`.

### Postal codes -> map pins (geocoding)
Creating a listing requires a Canadian postal code. The server turns it into coordinates and saves them
(each code is cached in `postal_code_cache`, so it is only looked up once).
- **With a Google key (recommended, matches the plan):** copy `geo_config.example.php` to `geo_config.php`,
  paste a Google key with the **Geocoding API** enabled. This is a *server* key, separate from the browser key.
- **Without a key:** it falls back to OpenStreetMap Nominatim (free, less precise for full postal codes).
Pins sit on the postal code's location, not the seller's door, and other students only see the first 3
characters (`postal_area`, e.g. H3A). The full code is only returned to the seller.

### Map in React
    cp frontend/.env.example frontend/.env    # then paste VITE_GOOGLE_MAPS_API_KEY (Maps JavaScript API)

## Endpoints (base: http://localhost:8000/marketplace/)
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
- `require_login.php` still has the fake login (student 111): remove it once real login is merged.
- Needs PHP 7.4+ with `fileinfo` and `curl` (normally enabled).

## Quick tests (fake login = student 111, so use a cookie jar)
    curl -c jar -b jar "localhost:8000/marketplace/get_listings.php?picks=1"       # run twice: different order
    curl -c jar -b jar "localhost:8000/marketplace/get_listings.php?pins=1"
    curl -c jar -b jar "localhost:8000/marketplace/get_listings.php?sort=distance&max_km=3"
    curl -c jar -b jar -X POST localhost:8000/marketplace/set_location.php \
      -H "Content-Type: application/json" -d '{"postal_code":"H3A 0G4"}'
    curl -c jar -b jar -X POST localhost:8000/marketplace/create_listing.php \
      -H "Content-Type: application/json" \
      -d '{"title":"Lab coat","price":15,"category":"Class material","postal_code":"H2T 1S6"}'
