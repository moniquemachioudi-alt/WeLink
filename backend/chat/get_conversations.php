<?php
//Lists your threads with the other student's name and the last message

// authetication 
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db.php'; 

// only allow GET requests for fetching conversations
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'GET only']);
    exit;
}

// fetch conversations involving $studentId using your exact column names (user_1, user_2, last_message_at)
$stmt = $conn->prepare(
    "SELECT
        c.conversation_id,
        c.last_message_at,
        u.student_id AS other_student_id,
        COALESCE(p.firstname, 'Student') AS firstname,
        COALESCE(p.lastname, CAST(u.student_id AS CHAR)) AS lastname,
        m.content AS last_message,
        m.sender_id AS last_sender_id
     FROM conversations c
     JOIN users u
       ON u.student_id = CASE WHEN c.user_1 = ? THEN c.user_2 ELSE c.user_1 END
     LEFT JOIN profile p ON p.student_id = u.student_id
     LEFT JOIN messages m ON m.message_id = c.last_message_id
     WHERE c.user_1 = ? OR c.user_2 = ?
     ORDER BY c.last_message_at DESC"
);
$stmt->bind_param('iii', $studentId, $studentId, $studentId);
$stmt->execute();
$result = $stmt->get_result();

// collect all rows into an array for JSON output
$conversations = [];
while ($row = $result->fetch_assoc()) {
    $conversations[] = $row;
}

echo json_encode(['success' => true, 'conversations' => $conversations]);


?> 