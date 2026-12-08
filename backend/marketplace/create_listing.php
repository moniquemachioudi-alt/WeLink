<?php
// Anastasia Burtovyy
// POST /marketplace/create_listing.php
// Body: JSON or multipart/form-data (use multipart to include a photo in field "image").
//   title*, price*, category*, postal_code*   (category: Class material | Electronics | Housing | Furniture)
//   description, location_text
//   latitude, longitude  (optional: the browser's lookup of the postal code; if missing the server looks it up)
//   lease_start, lease_end (YYYY-MM-DD), bedrooms   (for Housing)
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('POST');

$in = read_input();
$fields = validate_listing_fields($in, false);

// postal code -> map pin. Order: coordinates the browser already looked up, then this server's own lookup.
// If neither works the listing is still saved, just without a pin (the student gets a warning).
$coords = hint_coords($in) ?? geocode_or_null($conn, $fields['postal_code']);
$fields['latitude']  = $coords ? $coords[0] : null;
$fields['longitude'] = $coords ? $coords[1] : null;

// validate the file BEFORE saving anything; save_listing_image() only writes if it is valid
$image = save_listing_image();
if ($image !== null) {
    $fields['image_path'] = $image;
}

$cols = array_keys($fields);
$sql  = 'INSERT INTO listings (seller_id, ' . implode(', ', $cols) . ') VALUES (?, '
      . implode(', ', array_fill(0, count($cols), '?')) . ')';
$types  = 'i' . implode('', array_map(fn($c) => LISTING_COLUMN_TYPES[$c], $cols));
$params = array_merge([$studentId], array_values($fields));

try {
    $stmt = run_query($conn, $sql, $types, $params);
} catch (Exception $e) {
    delete_listing_image($image);   // don't leave an orphan file behind
    throw $e;
}

$newId = $conn->insert_id;
$rows = query_rows($conn, listing_select(viewer_origin($conn, $studentId)) . ' WHERE l.listing_id = ?', 'ii', [$studentId, $newId]);

http_response_code(201);
echo json_encode([
    'success' => true,
    'listing' => format_listing($rows[0], $studentId),
    'warning' => $coords ? null : "Your listing was posted, but we couldn't place that postal code on the map.",
]);
