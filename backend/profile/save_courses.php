<?php

// Monique Machioudi
// Yun Lei Lin

// Replaces the student's picks for the current term 
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';
require __DIR__ . '/../term.php';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST only']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$names = $input['courses'] ?? null;

if (!is_array($names)) {
    http_response_code(400);
    echo json_encode(['error' => 'courses must be a list']);
    exit;
}
$names = array_values(array_unique(array_map('strval', $names)));

try {
    $conn->begin_transaction();

    $del = $conn->prepare(
        "DELETE FROM student_courses WHERE student_id = ? AND season = ? AND year = ?");
    $del->bind_param('isi', $studentId, $season, $year);
    $del->execute();

    $ins = $conn->prepare(
        "INSERT INTO student_courses (student_id, courses_id, season, year)
         SELECT ?, courses_id, ?, ? FROM courses WHERE name = ?");
    foreach ($names as $name) {
        $ins->bind_param('isis', $studentId, $season, $year, $name);
        $ins->execute();
        if ($ins->affected_rows !== 1) {
            throw new Exception('Unknown course');
        }
    }

    $conn->commit();
    echo json_encode(['success' => true]);

} catch (Exception $e) {
    $conn->rollback();
    if ($e->getMessage() === 'Unknown course') {
        http_response_code(400);
        echo json_encode(['error' => 'Unknown course']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Could not save courses']);
    }
}