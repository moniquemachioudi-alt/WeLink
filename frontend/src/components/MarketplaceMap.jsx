import { useEffect, useRef, useState } from 'react';

// Google Map with one pin per listing + a blue "you are here" pin.
//
// <MarketplaceMap pins={pins} origin={origin} onSelectPin={(listingId) => ...} />
//   pins   : listings from market.getPins()  (need latitude / longitude)
//   origin : { lat, lng } from the same answer (null if the student has no saved location)
//
// Needs frontend/.env:  VITE_GOOGLE_MAPS_API_KEY=...   (Maps JavaScript API, restricted to your site)

const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'; // advanced markers need a map id
const MCGILL = { lat: 45.5048, lng: -73.5772 };

let loader; // load the Google script only once
function loadGoogleMaps() {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${KEY}&loading=async&v=weekly`;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Google Maps failed to load'));
      document.head.appendChild(s);
    });
  }
  return loader;
}

// popup content built with DOM nodes (not HTML strings) so a listing title can't inject code
function popupContent(p) {
  const box = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = p.title;
  const line = document.createElement('div');
  line.textContent = `$${p.price}${p.distance_km != null ? ` · ${p.distance_km} km away` : ''}`;
  box.append(title, line);
  return box;
}

export default function MarketplaceMap({ pins = [], origin = null, onSelectPin, height = 320 }) {
  const divRef = useRef(null);
  const mapRef = useRef(null);
  const libsRef = useRef(null);
  const markersRef = useRef([]);
  const infoRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(KEY ? '' : 'Add VITE_GOOGLE_MAPS_API_KEY to frontend/.env to show the map.');

  // create the map once
  useEffect(() => {
    if (!KEY) return;
    let cancelled = false;
    loadGoogleMaps()
      .then(async () => {
        const { Map, InfoWindow } = await window.google.maps.importLibrary('maps');
        const marker = await window.google.maps.importLibrary('marker');
        if (cancelled || !divRef.current) return;
        mapRef.current = new Map(divRef.current, {
          center: MCGILL,
          zoom: 13,
          mapId: MAP_ID,
          mapTypeControl: false,
          streetViewControl: false,
        });
        infoRef.current = new InfoWindow();
        libsRef.current = marker;
        setReady(true);
      })
      .catch((e) => setError(e.message));
    return () => { cancelled = true; };
  }, []);

  // redraw the pins whenever the listings (or my location) change
  useEffect(() => {
    if (!ready) return;
    const { AdvancedMarkerElement, PinElement } = libsRef.current;
    markersRef.current.forEach((m) => { m.map = null; });
    markersRef.current = [];

    const bounds = new window.google.maps.LatLngBounds();

    pins.forEach((p) => {
      if (p.latitude == null || p.longitude == null) return;
      const position = { lat: p.latitude, lng: p.longitude };
      const pin = new PinElement({ background: '#c62b2d', borderColor: '#7a1618', glyphColor: '#ffffff' });
      const m = new AdvancedMarkerElement({
        map: mapRef.current,
        position,
        title: p.title,
        content: pin.element ?? pin,
      });
      m.addListener('click', () => {
        infoRef.current.setContent(popupContent(p));
        infoRef.current.open({ map: mapRef.current, anchor: m });
        onSelectPin?.(p.listing_id);
      });
      markersRef.current.push(m);
      bounds.extend(position);
    });

    if (origin) {
      const me = new PinElement({ background: '#2563eb', borderColor: '#1e3a8a', glyphColor: '#ffffff' });
      markersRef.current.push(
        new AdvancedMarkerElement({
          map: mapRef.current,
          position: origin,
          title: 'You are here',
          content: me.element ?? me,
        })
      );
      bounds.extend(origin);
    }

    if (markersRef.current.length > 1) {
      mapRef.current.fitBounds(bounds, 48);
    } else if (markersRef.current.length === 1) {
      mapRef.current.setCenter(origin || { lat: pins[0].latitude, lng: pins[0].longitude });
    }
  }, [ready, pins, origin, onSelectPin]);

  if (error) return <div style={{ padding: 16, background: '#f5e1e1', borderRadius: 8 }}>{error}</div>;
  return <div ref={divRef} style={{ width: '100%', height, borderRadius: 8 }} />;
}


