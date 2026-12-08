<?php
// Anastasia Burtovyy
// GET /marketplace/my_listings.php
// Everything I'm selling (Active and Sold), newest first.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('GET');

$rows = query_rows($conn,
    listing_select(viewer_origin($conn, $studentId)) . " WHERE l.seller_id = ? AND l.status <> 'Removed'
                       ORDER BY l.created_at DESC, l.listing_id DESC",
    'ii', [$studentId, $studentId]);

echo json_encode(['listings' => array_map(fn($r) => format_listing($r, $studentId), $rows)]);
