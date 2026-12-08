<?php
// Anastasia Burtovyy
// ONE place that connects the marketplace endpoints to the team's login and database.
// Every endpoint starts with:  require __DIR__ . '/bootstrap.php';
// If the login or database setup changes, only this file needs editing.

// 1. login: starts the session, sets the CORS + JSON headers, and sets $studentId
//    (same file the connect/ and profile/ endpoints use)
require __DIR__ . '/../require_login.php';

// 2. database connection. The repo now has db_connect.php; older copies used a local db.php.
//    CHANGE THIS LINE if the endpoints in connect/ (line 3 of connect/get_matches.php) use a different file.
$dbFile = file_exists(__DIR__ . '/../db_connect.php') ? '/../db_connect.php' : '/../db.php';
require __DIR__ . $dbFile;

// the endpoints expect the mysqli connection to be called $conn; accept the usual alternatives
if (!isset($conn)) {
    foreach (['mysqli', 'db', 'connection'] as $name) {
        if (isset($$name) && $$name instanceof mysqli) {
            $conn = $$name;
            break;
        }
    }
}
if (!isset($conn) || !($conn instanceof mysqli)) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection not found: check marketplace/bootstrap.php']);
    exit;
}

// 3. who is logged in
if (!isset($studentId) && isset($_SESSION['student_id'])) {
    $studentId = $_SESSION['student_id'];
}
if (!isset($studentId)) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}
$studentId = (int)$studentId;

// 4. marketplace helpers (validation, geocoding, shared SQL)
require __DIR__ . '/helpers.php';
