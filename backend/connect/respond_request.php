<?php

// Monique Machioudi
// Yun Lei Lin

//accept or decline a pending request
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';

// To accept or decline 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST only']);
    exit;
}

$input    = json_decode(file_get_contents('php://input'), true);
$senderId = filter_var($input['student_id'] ?? null, FILTER_VALIDATE_INT);
$action   = $input['action'] ?? '';

$newStatus = ['accept' => 'Accepted', 'decline' => 'Declined'][$action] ?? null;

if (!$senderId || !$newStatus) {
    http_response_code(400);
    echo json_encode(['error' => 'Send student_id and action ("accept" or "decline")']);
    exit;
}

// the receiver is always the logged-in student, and only Pending rows can change
$stmt = $conn->prepare(
    "UPDATE friends SET status = ?
     WHERE sender_id = ? AND receiver_id = ? AND status = 'Pending'");
$stmt->bind_param('sii', $newStatus, $senderId, $studentId);
$stmt->execute();

if ($stmt->affected_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'No pending request from that student']);
    exit;
}

echo json_encode(['success' => true, 'status' => $newStatus]);