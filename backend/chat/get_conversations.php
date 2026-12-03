<?php

// authetication 
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php'; 

// only allow GET requests for fetching conversations
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'GET only']);
    exit;
}

// // fetch conversations involving $studentId using your exact column names (user_1, user_2, last_message_at)
// $stmt = $conn->prepare(
//     "SELECT
//         c.conversation_id,
//         c.last_message_at,
//         u.student_id AS other_student_id,
//         COALESCE(p.firstname, 'Student') AS firstname,
//         COALESCE(p.lastname, CAST(u.student_id AS CHAR)) AS lastname,
//         m.content AS last_message,
//         m.sender_id AS last_sender_id
//      FROM conversations c
//      JOIN users u
//        ON u.student_id = CASE WHEN c.user_1 = ? THEN c.user_2 ELSE c.user_1 END
//      LEFT JOIN profile p ON p.student_id = u.student_id
//      LEFT JOIN messages m ON m.message_id = c.last_message_id
//      WHERE c.user_1 = ? OR c.user_2 = ?
//      ORDER BY c.last_message_at DESC"
// );

// Fetch all Accepted friends in either direction, plus their latest chat message (if any)
// Instead of looking at the "conversations" table, which only gets a row after someone sends a message
// isntead we look at "friends" table for everyone that actually "Accepted" status
$stmt = $conn->prepare(
    "SELECT
        c.conversation_id,
        COALESCE(c.last_message_at, f.created_at) AS last_message_at,
        u.student_id AS other_student_id,
        COALESCE(p.firstname, 'Student') AS firstname,
        COALESCE(p.lastname, CAST(u.student_id AS CHAR)) AS lastname,
        COALESCE(m.content, 'Say hi!') AS last_message,
        m.sender_id AS last_sender_id
     FROM friends f
     JOIN users u
       ON u.student_id = CASE WHEN f.sender_id = ? THEN f.receiver_id ELSE f.sender_id END
     LEFT JOIN profile p ON p.student_id = u.student_id
     LEFT JOIN conversations c
       ON c.user_1 = LEAST(f.sender_id, f.receiver_id)
      AND c.user_2 = GREATEST(f.sender_id, f.receiver_id)
     LEFT JOIN messages m ON m.message_id = c.last_message_id
     WHERE (f.sender_id = ? OR f.receiver_id = ?)
       AND f.status = 'Accepted'
     ORDER BY last_message_at DESC"
);


$stmt->bind_param('iii', $studentId, $studentId, $studentId);
$stmt->execute();
$result = $stmt->get_result();

// collect all rows into an array for JSON output
$conversations = [];
while ($row = $result->fetch_assoc()) {
    $conversations[] = $row;
}

// echo json_encode(['success' => true, 'conversations' => $conversations]);
echo json_encode([
    'success'         => true,
    'current_user_id' => $studentId,
    'conversations'   => $conversations
]);

?> 