<?php
// Copy this file to geo_config.php (it is gitignored). Every line is OPTIONAL.
// With no geo_config.php at all, postal codes are looked up for free through OpenStreetMap / Zippopotam.

// Only if you have a Google "Geocoding API" key (server key, NOT a browser key). Leave '' to use the free services.
define('GOOGLE_GEOCODING_KEY', '');

// LOCAL TESTING ONLY. If the PHP window shows "SSL certificate problem" when you create a listing,
// XAMPP does not trust any certificates yet. Setting this to false skips the check on your own computer.
// Never put false on the course server. The proper fix is in README_MARKETPLACE.md ("SSL certificate problem").
define('GEO_SSL_VERIFY', true);
