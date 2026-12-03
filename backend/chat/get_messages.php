<?php

//Loads the history between you and one student

// authentication 
require __DIR__ . '/../require_login.php'; 
require __DIR__ . '/../db.php'; 

//only allow GET requests for laoding chat history
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'GET only']);
    exit;
}

// read and validate the selected chat partner's student_id from the query string
$otherId = filter_var($_GET['student_id'] ?? null, FILTER_VALIDATE_INT);
if (!$otherId || $otherId === $studentId) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid student']);
    exit;
}

// load messages in both directions between the logged-in user and the selected student
$stmt = $conn->prepare(
    "SELECT
        m.message_id,
        m.sender_id,
        m.receiver_id,
        m.content,
        m.sent_at
     FROM messages m
     -- I want to check for both the sender and receiver for both directions
     WHERE (m.sender_id = ? AND m.receiver_id = ?)
        OR (m.sender_id = ? AND m.receiver_id = ?)
     ORDER BY m.sent_at ASC, m.message_id ASC"
);
$stmt->bind_param('iiii', $studentId, $otherId, $otherId, $studentId);
$stmt->execute();
$result = $stmt->get_result();

// collect messages in chronological order for the chat feed
$messages = [];
while ($row = $result->fetch_assoc()) {
    $messages[] = $row;
}

echo json_encode([
    'success'         => true,
    'current_user_id' => $studentId,
    'messages'        => $messages
]);



?>