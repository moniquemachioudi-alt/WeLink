<?php
// Anastasia Burtovyy
// POST /marketplace/set_location.php
// Saves where the logged-in student is. The frontend calls this right after a successful login.
// Send ONE of:
//   { "latitude": 45.50, "longitude": -73.57 }   coordinates from the browser's geolocation (most accurate)
//   { "postal_code": "H3A 0G4" }                 typed by the student (the browser may add latitude + longitude too)
//   { "source": "ip" }                           last resort: guess from the IP address (city-level only)
// The saved location is private: other students never see it, they only see distance_km on listings.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('POST');

$in = read_input();
$postal = null;

if (!blank($in['postal_code'] ?? null)) {
    $postal = normalize_postal_code($in['postal_code']);
    if ($postal === null) fail(400, 'postal_code must be a valid Canadian postal code, like H3A 0G4');
    // coordinates the browser already looked up win; otherwise this server looks the code up
    [$lat, $lng] = hint_coords($in) ?? geocode_or_fail($conn, $postal);
    $source = 'postal_code';

} elseif (!blank($in['latitude'] ?? null) && !blank($in['longitude'] ?? null)) {
    $lat = $in['latitude'];
    $lng = $in['longitude'];
    if (!is_numeric($lat) || !is_numeric($lng) || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
        fail(400, 'latitude/longitude must be valid numbers');
    }
    $lat = (float)$lat;
    $lng = (float)$lng;
    $source = 'browser';

} elseif (($in['source'] ?? '') === 'ip') {
    [$lat, $lng] = ip_to_coords();
    $source = 'ip';

} else {
    fail(400, 'Send latitude + longitude, or a postal_code, or {"source":"ip"}');
}

run_query($conn,
    "INSERT INTO student_locations (student_id, latitude, longitude, postal_code, source)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE latitude = VALUES(latitude), longitude = VALUES(longitude),
                             postal_code = VALUES(postal_code), source = VALUES(source)",
    'iddss', [$studentId, $lat, $lng, $postal, $source]);

echo json_encode([
    'success'  => true,
    'location' => ['latitude' => $lat, 'longitude' => $lng, 'postal_code' => $postal, 'source' => $source],
]);
