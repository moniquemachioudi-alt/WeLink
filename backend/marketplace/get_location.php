<?php
// Anastasia Burtovyy
// GET /marketplace/get_location.php
// My saved location, or { "location": null } if none yet (then ask for geolocation / postal code).
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('GET');

$r = query_rows($conn,
    'SELECT latitude, longitude, postal_code, source, updated_at FROM student_locations WHERE student_id = ?',
    'i', [$studentId]);

echo json_encode(['location' => $r ? [
    'latitude'    => (float)$r[0]['latitude'],
    'longitude'   => (float)$r[0]['longitude'],
    'postal_code' => $r[0]['postal_code'],
    'source'      => $r[0]['source'],
    'updated_at'  => $r[0]['updated_at'],
] : null]);
