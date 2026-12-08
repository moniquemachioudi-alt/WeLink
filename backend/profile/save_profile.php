<?php

// Monique Machioudi
// Yun Lei Lin

// POST profile updates into the backend and database
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db_connect.php';
require_once __DIR__ . '/../require_login.php';

header('Content-Type: application/json');
$studentId = (int) $_SESSION['student_id'];
$data = json_decode(file_get_contents('php://input'), true);

$firstname = trim($data['firstname'] ?? '');
$lastname  = trim($data['lastname'] ?? '');
$major     = trim($data['program_major'] ?? '');
$minor     = trim($data['program_minor'] ?? '');
$instagram = trim($data['instagram'] ?? '');
$linkedin  = trim($data['linkedin'] ?? '');

if ($firstname === '' || $lastname === '') {
    http_response_code(400);
    echo json_encode(['error' => 'First name and last name are required.']);
    exit;
}

$sql = "
    INSERT INTO profile (student_id, firstname, lastname, program_major, program_minor, instagram, linkedin)
    VALUES (?, ?, ?, NULLIF(?, ''), NULLIF(?, ''), NULLIF(?, ''), NULLIF(?, ''))
    ON DUPLICATE KEY UPDATE
        firstname     = VALUES(firstname),
        lastname      = VALUES(lastname),
        program_major = VALUES(program_major),
        program_minor = VALUES(program_minor),
        instagram     = VALUES(instagram),
        linkedin      = VALUES(linkedin)
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("issssss", $studentId, $firstname, $lastname, $major, $minor, $instagram, $linkedin);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to save profile: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>