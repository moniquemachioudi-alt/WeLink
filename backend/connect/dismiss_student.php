<?php

// Monique Machioudi
// Yun Lei Lin

// Adds a Dismissed row so the card never returns
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST only']);
    exit;
}

$input   = json_decode(file_get_contents('php://input'), true);
$otherId = filter_var($input['student_id'] ?? null, FILTER_VALIDATE_INT);

if (!$otherId || $otherId === $studentId) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid student']);
    exit;
}

// the other student must exist
$stmt = $conn->prepare("SELECT 1 FROM users WHERE student_id = ?");
$stmt->bind_param('i', $otherId);
$stmt->execute();
if ($stmt->get_result()->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'No such student']);
    exit;
}

// only dismiss if there's no row between us yet, in either direction
$stmt = $conn->prepare(
    "SELECT 1 FROM friends
     WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)");
$stmt->bind_param('iiii', $studentId, $otherId, $otherId, $studentId);
$stmt->execute();

if ($stmt->get_result()->num_rows === 0) {
    $ins = $conn->prepare(
        "INSERT IGNORE INTO friends (sender_id, receiver_id, status) VALUES (?, ?, 'Dismissed')");
    $ins->bind_param('ii', $studentId, $otherId);
    $ins->execute();
}

echo json_encode(['success' => true]);