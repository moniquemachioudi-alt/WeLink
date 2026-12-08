<?php

// Monique Machioudi
// Yun Lei Lin

// <!-- POST of hobbies, makes sure its only a maximum of 3 hobbies for the students picks -->

require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST only']);
    exit;
}

//Read the JSON body: { "hobbies": ["GAMING", "READING"] }
$input = json_decode(file_get_contents('php://input'), true);
$names = $input['hobbies'] ?? null;

if (!is_array($names)) {
    http_response_code(400);
    echo json_encode(['error' => 'hobbies must be a list']);
    exit;
}

// Clean it, then enforce the max of 3 on the server
$names = array_values(array_unique(array_map('strval', $names)));

if (count($names) > 3) {
    http_response_code(400);
    echo json_encode(['error' => 'You can pick at most 3 hobbies']);
    exit;
}

//Replace the old picks with the new ones, all or nothing
try {
    $conn->begin_transaction();

    $del = $conn->prepare("DELETE FROM student_hobbies WHERE student_id = ?");
    $del->bind_param('i', $studentId);
    $del->execute();

    $ins = $conn->prepare(
        "INSERT INTO student_hobbies (student_id, hobby_id)
         SELECT ?, hobby_id FROM hobbies WHERE name = ?"
    );
    foreach ($names as $name) {
        $ins->bind_param('is', $studentId, $name);
        $ins->execute();
        if ($ins->affected_rows !== 1) {   // name isn't in the pick-list
            throw new Exception('Unknown hobby');
        }
    }

    $conn->commit();
    echo json_encode(['success' => true]);

} catch (Exception $e) {
    $conn->rollback();
    if ($e->getMessage() === 'Unknown hobby') {
        http_response_code(400);
        echo json_encode(['error' => 'Unknown hobby']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Could not save hobbies']);
    }
}