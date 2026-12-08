// Anastasia Burtovyy
import { useEffect, useRef, useState } from 'react';

// Map with one red pin per listing, a blue "you are here" pin and (optionally) the search radius.
//
// <MarketplaceMap pins={pins} origin={origin} radiusKm={10} focusId={newListingId} onSelectPin={(id) => ...} />
//   pins     : listings from market.getPins()  (need latitude / longitude)
//   origin   : { lat, lng } = where the student is (null if unknown). Keep it stable with useMemo!
//   radiusKm : number -> draws the circle and zooms the map to fit it; null -> zoom to fit all pins
//   focusId  : listing_id to zoom to and open (used right after a listing is created)
//
// Uses Leaflet + OpenStreetMap: NO API key, NO billing, NO npm package. Leaflet is loaded
// from a CDN the first time the map appears (so the computer needs internet).

const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
const LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
const MCGILL = [45.5048, -73.5772];

let loader; // load Leaflet only once
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!loader) {
    const cssLoaded = new Promise((resolve) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = LEAFLET_CSS;
      css.onload = resolve;
      css.onerror = resolve; // the script's own error handling reports problems
      document.head.appendChild(css);
    });

    const scriptLoaded = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = LEAFLET_JS;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => {
        loader = null; // allow a retry later
        reject(new Error('The map could not be loaded. Check your internet connection.'));
      };
      document.head.appendChild(s);
    });

    loader = Promise.all([cssLoaded, scriptLoaded]).then(() => window.L);
  }
  return loader;
}

// Listings with the same postal code share the same spot, so nudge each pin by a tiny, fixed amount
// (about 50 m). Pins no longer hide each other, and nobody's exact address is shown.
function nudge(id, k) {
  const x = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 0.001;
}

// popup built with DOM nodes (not HTML strings) so a listing title can't inject code
function popupContent(p, onView) {
  const box = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = p.title;
  const line = document.createElement('div');
  line.textContent = `$${p.price}${p.category === 'Housing' ? '/month' : ''}${
    p.distance_km != null ? ` · ${p.distance_km} km away` : ''
  }`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'View details';
  btn.className = 'mk-map-btn';
  btn.addEventListener('click', () => onView?.(p.listing_id));
  box.append(title, line, btn);
  return box;
}

export default function MarketplaceMap({
  pins = [], origin = null, radiusKm = null, focusId = null, onSelectPin, height = 340,
}) {
  const divRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const markersRef = useRef({});     // listing_id -> marker
  const handledFocus = useRef(null); // so a focus is applied only once
  const selectRef = useRef(onSelectPin);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  // always call the latest onSelectPin without redrawing the map
  useEffect(() => {
    selectRef.current = onSelectPin;
  });

  // create the map once
  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((L) => {
        if (cancelled || !divRef.current) return;
        const map = L.map(divRef.current).setView(MCGILL, 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        setTimeout(() => map.invalidateSize(), 0); // fixes grey tiles if the box was still resizing
        setReady(true);
      })
      .catch((e) => setError(e.message));

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
  }, []);

  // redraw the pins whenever the listings, my location or the radius change, then re-centre the map
  useEffect(() => {
    if (!ready || !mapRef.current || !layerRef.current) return;
    const L = window.L;
    const map = mapRef.current;
    const group = layerRef.current;
    group.clearLayers();
    markersRef.current = {};

    const points = [];

    pins.forEach((p) => {
      if (p.latitude == null || p.longitude == null) return;
      const pos = [p.latitude + nudge(p.listing_id, 1), p.longitude + nudge(p.listing_id, 2)];
      markersRef.current[p.listing_id] = L.circleMarker(pos, {
        radius: 10,
        color: '#7a1618',
        weight: 2,
        fillColor: '#c62b2d',
        fillOpacity: 0.95,
      })
        .bindPopup(popupContent(p, (id) => selectRef.current?.(id)))
        .addTo(group);
      points.push(pos);
    });

    if (origin) {
      const me = [origin.lat, origin.lng];
      L.circleMarker(me, { radius: 9, color: '#1e3a8a', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
        .bindTooltip('You are here')
        .addTo(group);

      if (radiusKm) {
        // the map frames exactly the area the student asked for
        const circle = L.circle(me, {
          radius: radiusKm * 1000,
          color: '#2563eb',
          weight: 1,
          fillColor: '#2563eb',
          fillOpacity: 0.07,
        }).addTo(group);
        map.fitBounds(circle.getBounds(), { padding: [10, 10] });
        return;
      }
      points.push(me);
    }

    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
    } else if (points.length === 1) {
      map.setView(points[0], 14);
    }
  }, [ready, pins, origin, radiusKm]);

  // zoom to one listing (e.g. the one just created) and open its popup
  useEffect(() => {
    if (!ready || !focusId || handledFocus.current === focusId) return;
    const marker = markersRef.current[focusId];
    if (!marker) return; // its pin has not arrived yet: this runs again when `pins` changes
    handledFocus.current = focusId;
    mapRef.current.setView(marker.getLatLng(), 15);
    marker.openPopup();
  }, [ready, focusId, pins]);

  if (error) return <div className="mk-map-error">{error}</div>;
  return (
    <div className="mk-map-wrap">
      <div ref={divRef} style={{ width: '100%', height }} />
    </div>
  );
}
