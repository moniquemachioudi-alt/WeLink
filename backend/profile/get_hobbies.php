<!-- THIS FILE IS ABOUT ALL THE HOBBIES AND THE SELECTED ONES FROM TEH STUDENT -->

<?php

// Allow my local React app (localhost:5173) to fetch from PHP
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");





require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db.php'; //PHP is not connected due to issues with Mimi 

// header ('Content-Type: application/json');

// Require the User to be Logged in 
if (!isset($_SESSION['student_id'])){
    http_response_code(401);
    echo json_encode(['error' => 'Not Logged in' ]);
    exit;
}

$studentId = $_SESSION['student_id']; 

// Every Hobby, plus a flag for whether the student with the student_id picked it
$all = $conn->query("SELECT name FROM hobbies ORDER BY name")
            ->fetch_all(MYSQLI_ASSOC);

// hobbies picked by student 111
$stmt = $conn->prepare(
  "SELECT h.name FROM student_hobbies sh
   JOIN hobbies h ON h.hobby_id = sh.hobby_id
   WHERE sh.student_id = ?");
$stmt->bind_param('i', $studentId);
$stmt->execute();
$mine = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Output
echo json_encode([
  'all'      => array_column($all, 'name'),   // replaces AVAILABLE_HOBBIES
  'selected' => array_column($mine, 'name'),  // replaces profile.hobbies labels
]);
?>