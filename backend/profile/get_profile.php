<?php

// Monique Machioudi
// Yun Lei Lin

require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db_connect.php';
require_once __DIR__ . '/../require_login.php';

header('Content-Type: application/json');
$studentId = (int) $_SESSION['student_id'];

$stmt = $conn->prepare("
    SELECT firstname, lastname, program_major, program_minor, instagram, linkedin
    FROM profile
    WHERE student_id = ?
");
$stmt->bind_param("i", $studentId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

// Count accepted connections
$cStmt = $conn->prepare("
    SELECT COUNT(*) AS cnt FROM friends
    WHERE (sender_id = ? OR receiver_id = ?) AND status = 'Accepted'
");
$cStmt->bind_param("ii", $studentId, $studentId);
$cStmt->execute();
$connections = (int) $cStmt->get_result()->fetch_assoc()['cnt'];
$cStmt->close();

echo json_encode([
    'exists' => (bool) $row,
    'profile' => $row ?: [
        'firstname' => '',
        'lastname' => '',
        'program_major' => '',
        'program_minor' => '',
        'instagram' => '',
        'linkedin' => '',
    ],
    'connections' => $connections
]);
?>