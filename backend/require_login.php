<?php

//Loads cors.php, sets the JSON, starts the header and teh session
require __DIR__ . '/cors.php';
header('Content-Type: application/json');
session_start();

// DEV ONLY: fake login until the real one is merged. Delete this block then.
if (!isset($_SESSION['student_id'])) {
    $_SESSION['student_id'] = 111;
}

// The real check (it only triggers once the fake block above is gone)
if (!isset($_SESSION['student_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$studentId = $_SESSION['student_id'];