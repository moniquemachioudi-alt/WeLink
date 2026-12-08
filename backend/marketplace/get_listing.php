<?php
// Anastasia Burtovyy
// GET /marketplace/get_listing.php?listing_id=3
// One listing (for a details view). Removed listings are only visible to their seller.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('GET');

$id = filter_var($_GET['listing_id'] ?? null, FILTER_VALIDATE_INT);
if (!$id) fail(400, 'listing_id is required');

$rows = query_rows($conn, listing_select(viewer_origin($conn, $studentId)) . ' WHERE l.listing_id = ?', 'ii', [$studentId, $id]);
if (!$rows || ($rows[0]['status'] === 'Removed' && (int)$rows[0]['seller_id'] !== $studentId)) {
    fail(404, 'Listing not found');
}

echo json_encode(['listing' => format_listing($rows[0], $studentId)]);
