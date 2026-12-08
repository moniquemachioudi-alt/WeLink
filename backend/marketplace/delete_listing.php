<?php
// Anastasia Burtovyy
// POST /marketplace/delete_listing.php   Body: { "listing_id": 3 }
// Only the seller can delete. It is a soft delete (status = 'Removed') so saved items don't break.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('POST');

$in = read_input();
$id = filter_var($in['listing_id'] ?? null, FILTER_VALIDATE_INT);
if (!$id) fail(400, 'listing_id is required');

$listing = find_listing($conn, $id);
if (!$listing || $listing['status'] === 'Removed') fail(404, 'Listing not found');
if ((int)$listing['seller_id'] !== $studentId) fail(403, 'You can only delete your own listings');

run_query($conn, "UPDATE listings SET status = 'Removed' WHERE listing_id = ? AND seller_id = ?",
          'ii', [$id, $studentId]);
delete_listing_image($listing['image_path']);
run_query($conn, "UPDATE listings SET image_path = NULL WHERE listing_id = ?", 'i', [$id]);

echo json_encode(['success' => true]);
