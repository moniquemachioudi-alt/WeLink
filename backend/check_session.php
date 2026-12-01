
<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

session_start();

if (isset($_SESSION['student_id'])) {
    echo json_encode([
        "loggedIn" => true,
        "studentId" => $_SESSION['student_id']
    ]);
} else {
    http_response_code(401);

    echo json_encode([
        "loggedIn" => false,
        "message" => "Please log in."
    ]);
}

?>
