<?php

// Monique Machioudi
// Yun Lei Lin

require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST only']);
    exit;
}

$input      = json_decode(file_get_contents('php://input'), true);
$receiverId = filter_var($input['student_id'] ?? null, FILTER_VALIDATE_INT);

if (!$receiverId) {
    http_response_code(400);
    echo json_encode(['error' => 'Send student_id']);
    exit;
}

// the sender is always the logged-in student, and only Pending rows can be cancelled
$stmt = $conn->prepare(
    "DELETE FROM friends
     WHERE sender_id = ? AND receiver_id = ? AND status = 'Pending'");
$stmt->bind_param('ii', $studentId, $receiverId);
$stmt->execute();

if ($stmt->affected_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'No pending request to that student']);
    exit;
}

echo json_encode(['success' => true]);