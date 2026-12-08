<?php
// Anastasia Burtovyy
// POST /marketplace/update_listing.php   (only the seller can edit)
// Body: JSON or multipart/form-data. listing_id* plus any fields to change:
//   title, description, price, category, postal_code (moves the map pin), location_text,
//   lease_start, lease_end, bedrooms
//   status = Active | Sold          (mark as sold, or re-activate)
//   image (file)                    replaces the photo
//   remove_image = 1                deletes the photo
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('POST');

$in = read_input();
$id = filter_var($in['listing_id'] ?? null, FILTER_VALIDATE_INT);
if (!$id) fail(400, 'listing_id is required');

$listing = find_listing($conn, $id);
if (!$listing || $listing['status'] === 'Removed') fail(404, 'Listing not found');
if ((int)$listing['seller_id'] !== $studentId) fail(403, 'You can only edit your own listings');

$fields = validate_listing_fields($in, true);

// new postal code -> new map pin (listing is still saved without a pin if the lookup fails)
$warning = null;
if (isset($fields['postal_code'])) {
    $coords = hint_coords($in) ?? geocode_or_null($conn, $fields['postal_code']);
    $fields['latitude']  = $coords ? $coords[0] : null;
    $fields['longitude'] = $coords ? $coords[1] : null;
    if (!$coords) {
        $warning = "Saved, but we couldn't place that postal code on the map.";
    }
}

if (array_key_exists('status', $in)) {
    if (!in_array($in['status'], ['Active', 'Sold'], true)) {
        fail(400, "status must be Active or Sold (use delete_listing.php to remove)");
    }
    $fields['status'] = $in['status'];
}

$newImage = save_listing_image();
if ($newImage !== null) {
    $fields['image_path'] = $newImage;
} elseif (!empty($in['remove_image'])) {
    $fields['image_path'] = null;
}

if (!$fields) fail(400, 'Nothing to update');

$set    = implode(', ', array_map(fn($c) => "$c = ?", array_keys($fields)));
$types  = implode('', array_map(fn($c) => LISTING_COLUMN_TYPES[$c], array_keys($fields))) . 'ii';
$params = array_merge(array_values($fields), [$id, $studentId]);

try {
    run_query($conn, "UPDATE listings SET $set WHERE listing_id = ? AND seller_id = ?", $types, $params);
} catch (Exception $e) {
    delete_listing_image($newImage);
    throw $e;
}

// the old photo is no longer used
if (array_key_exists('image_path', $fields)) {
    delete_listing_image($listing['image_path']);
}

$rows = query_rows($conn, listing_select(viewer_origin($conn, $studentId)) . ' WHERE l.listing_id = ?', 'ii', [$studentId, $id]);
echo json_encode(['success' => true, 'listing' => format_listing($rows[0], $studentId), 'warning' => $warning]);
