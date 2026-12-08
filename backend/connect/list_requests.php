<?php

// Monique Machioudi
// Yun Lei Lin

// Lists the Pending requests sent to you
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';

//Returns the people who've asked to connect with you. 

$stmt = $conn->prepare(
    "SELECT f.sender_id, p.firstname, p.lastname, p.program_major, f.created_at
     FROM friends f
     LEFT JOIN profile p ON p.student_id = f.sender_id
     WHERE f.receiver_id = ? AND f.status = 'Pending'
     ORDER BY f.created_at DESC");
$stmt->bind_param('i', $studentId);
$stmt->execute();
$rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

$requests = array_map(fn($r) => [
    'student_id' => (int)$r['sender_id'],
    'firstname'  => $r['firstname'] ?? 'Student',
    'lastname'   => $r['lastname'] ?? (string)$r['sender_id'],
    'major'      => $r['program_major'],
    'sent_at'    => $r['created_at'],
], $rows);

echo json_encode(['requests' => $requests]);