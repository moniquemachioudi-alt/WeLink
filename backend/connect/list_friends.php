<?php

// Monique Machioudi
// Yun Lei Lin

//authetication 
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';


// The statement 
$stmt = $conn->prepare(
    "SELECT
        u.student_id,
        COALESCE(p.firstname, 'Student') AS firstname,
        COALESCE(p.lastname, CAST(u.student_id AS CHAR)) AS lastname,
        p.program_major AS major
     FROM friends f
     JOIN users u
       ON u.student_id = CASE WHEN f.sender_id = ? THEN f.receiver_id ELSE f.sender_id END
     LEFT JOIN profile p ON p.student_id = u.student_id
     WHERE (f.sender_id = ? OR f.receiver_id = ?)
       AND f.status = 'Accepted'
     ORDER BY firstname, lastname"
);

$stmt->bind_param('iii', $studentId, $studentId, $studentId);
$stmt->execute();
$friends = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

foreach ($friends as &$f) {
    $f['student_id'] = (int)$f['student_id'];
}

echo json_encode(['friends' => $friends]);