<?php

// a GET fro all and selcted courses for teh current term.
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// the necessities fo rthe code to run, need sto be a loggged in session
// connected to the database and have a term and year selected. 

require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../term.php';


$all = $conn->query("SELECT name FROM courses ORDER BY name")
        -> fetch_all(MYSQLI_ASSOC);

$stmt = $conn-> prepare(
    "SELECT c.name FROM student_courses sc
     JOIN courses c ON c.courses_id = sc.courses_id 
     WHERE sc.student_id = ? AND sc.season = ? AND sc.year = ?");

$stmt ->bind_param('isi', $studentId, $season, $year);
$stmt ->execute();
$mine = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

echo json_encode ([
    'all' => array_column($all, 'name'),
    'selected' => array_column ($mine, 'name'),
]);


?>