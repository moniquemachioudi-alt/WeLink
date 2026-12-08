<?php
// Anastasia Burtovyy
// GET /marketplace/get_saved.php
// My saved listings, most recently saved first. Sold ones stay visible (status says 'Sold'); removed ones are hidden.
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('GET');

$rows = query_rows($conn,
    listing_select(viewer_origin($conn, $studentId)) . " WHERE s.student_id IS NOT NULL AND l.status <> 'Removed'
                       ORDER BY s.saved_at DESC",
    'i', [$studentId]);

echo json_encode(['listings' => array_map(fn($r) => format_listing($r, $studentId), $rows)]);
