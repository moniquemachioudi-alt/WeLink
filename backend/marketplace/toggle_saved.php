<?php
// Anastasia Burtovyy
// POST /marketplace/toggle_saved.php   Body: { "listing_id": 3 }
// Saves the listing if it isn't saved yet, un-saves it if it is. Returns { saved: true|false }.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('POST');

$in = read_input();
$id = filter_var($in['listing_id'] ?? null, FILTER_VALIDATE_INT);
if (!$id) fail(400, 'listing_id is required');

$listing = find_listing($conn, $id);
if (!$listing || $listing['status'] === 'Removed') fail(404, 'Listing not found');
if ((int)$listing['seller_id'] === $studentId) fail(400, "You can't save your own listing");

$del = run_query($conn, 'DELETE FROM saved_listings WHERE student_id = ? AND listing_id = ?',
                 'ii', [$studentId, $id]);
if ($del->affected_rows > 0) {
    echo json_encode(['success' => true, 'saved' => false]);
    exit;
}

run_query($conn, 'INSERT IGNORE INTO saved_listings (student_id, listing_id) VALUES (?, ?)',
          'ii', [$studentId, $id]);
echo json_encode(['success' => true, 'saved' => true]);
