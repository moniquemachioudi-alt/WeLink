<?php
require_once 'cors.php';    // allow cross-talking between diff host
include 'db_connect.php';

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Invalid request method.");
}

$studentId = $_POST['studentId'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($studentId) || empty($email) || empty($password)) {
    http_response_code(400);
    exit("Please fill in all fields.");
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users
        (student_id, school_email, password_hash)
        VALUES (?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sss", $studentId, $email, $passwordHash);

try{
    if ($stmt->execute()) {
        header("Location: http://localhost:5173/profile");
        exit();
    } 
} catch (mysqli_sql_exception $e) {
        if ($e->getCode() === 1062) { // Duplicate user entry
            echo "<h2>Student ID or email already exists.</h2>";
        } else {
            echo "<h2>Registration failed.</h2>";
        }
    
    echo '<a href="http://localhost:5173/">
            <button>Back to Landing Page</button>
          </a>';

}

$stmt->close();
$conn->close();

?>