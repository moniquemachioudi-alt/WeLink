<?php
// DEV ONLY. Open this in the browser to see what is wrong when something "fails to fetch":
//   http://localhost:8000/marketplace/diagnose.php
//   http://localhost:8000/marketplace/diagnose.php?postal=H2T1S6      (also tests the postal code lookup)
// It only answers requests that come from your own computer. Delete it before the final demo if you like.
require __DIR__ . '/../cors.php';
header('Content-Type: application/json');

if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    echo json_encode(['error' => 'Local access only']);
    exit;
}

$report = [
    'php_version'  => PHP_VERSION,
    'php_ini_file' => php_ini_loaded_file() ?: 'NONE LOADED (limits below are PHP defaults)',
    'extensions'   => [
        'mysqli'  => extension_loaded('mysqli'),
        'curl'    => extension_loaded('curl'),
        'openssl' => extension_loaded('openssl'),
        'mbstring' => extension_loaded('mbstring'),
    ],
    'upload_limits' => [
        'upload_max_filesize' => ini_get('upload_max_filesize'),
        'post_max_size'       => ini_get('post_max_size'),
    ],
    'uploads_folder' => [
        'path'     => realpath(__DIR__ . '/..') . DIRECTORY_SEPARATOR . 'uploads',
        'exists'   => is_dir(__DIR__ . '/../uploads/listings'),
        'writable' => is_writable(is_dir(__DIR__ . '/../uploads') ? __DIR__ . '/../uploads' : __DIR__ . '/..'),
    ],
];

try {
    $dbFile = file_exists(__DIR__ . '/../db_connect.php') ? 'db_connect.php' : 'db.php';
    $report['database_file'] = $dbFile;
    require __DIR__ . '/../' . $dbFile;
    if (!isset($conn) || !($conn instanceof mysqli)) {
        $report['database'] = 'FAILED: the file did not create a mysqli $conn';
    } else {
        $report['database'] = 'connected';
        foreach (['listings', 'saved_listings', 'student_locations', 'postal_code_cache'] as $t) {
            $report['tables'][$t] = $conn->query("SHOW TABLES LIKE '$t'")->num_rows > 0 ? 'ok' : 'MISSING: run marketplace.sql';
        }
    }
} catch (Throwable $e) {
    $report['database'] = 'FAILED: ' . $e->getMessage();
}

if (!empty($_GET['postal'])) {
    try {
        require __DIR__ . '/helpers.php';
        $postal = normalize_postal_code($_GET['postal']);
        if ($postal === null) {
            $report['postal_lookup'] = 'not a valid Canadian postal code';
        } else {
            $coords = geocode_with_provider($postal);
            $report['postal_lookup'] = $coords
                ? ['postal_code' => $postal, 'latitude' => $coords[0], 'longitude' => $coords[1]]
                : 'services answered but did not know that code';
        }
    } catch (Throwable $e) {
        $report['postal_lookup'] = 'FAILED: ' . $e->getMessage();
        $report['hint'] = 'If this says "SSL certificate problem", see README_MARKETPLACE.md. The app still works: the browser does the lookup itself.';
    }
}

echo json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
