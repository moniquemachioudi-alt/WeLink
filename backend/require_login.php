<?php
//Kayla Nguyen
//needed for testing when we didn't have the common server
require_once __DIR__ . '/cors.php';
header('Content-Type: application/json');
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['student_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$studentId = (int) $_SESSION['student_id'];
