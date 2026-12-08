<?php

// Monique Machioudi
// Yun Lei Lin

// Adds a pending request, or accpeted it they had already asked you 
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

// is there already a row between the two of us, in either direction?
$stmt = $conn->prepare(
    "SELECT sender_id, status FROM friends
     WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)");
$stmt->bind_param('iiii', $studentId, $otherId, $otherId, $studentId);
$stmt->execute();
$existing = $stmt->get_result()->fetch_assoc();

if ($existing) {
    // they already asked me and it's still pending: both sides said yes
    if ((int)$existing['sender_id'] === $otherId && $existing['status'] === 'Pending') {
        $upd = $conn->prepare(
            "UPDATE friends SET status = 'Accepted' WHERE sender_id = ? AND receiver_id = ?");
        $upd->bind_param('ii', $otherId, $studentId);
        $upd->execute();
        echo json_encode(['success' => true, 'status' => 'Accepted']);
    } else {
        // nothing to change, just report where it stands
        echo json_encode(['success' => true, 'status' => $existing['status']]);
    }
    exit;
}

// no row yet: I send a request
$ins = $conn->prepare(
    "INSERT IGNORE INTO friends (sender_id, receiver_id, status) VALUES (?, ?, 'Pending')");
$ins->bind_param('ii', $studentId, $otherId);
$ins->execute();
echo json_encode(['success' => true, 'status' => 'Pending']);