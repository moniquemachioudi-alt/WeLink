
<?php
require_once 'cors.php';
session_start();

ini_set('display_errors', 1);
error_reporting(E_ALL);

include 'db_connect.php';

$studentId = $_POST['studentId'];
$email = $_POST['email'];
$password = $_POST['password'];

$sql = "SELECT password_hash FROM users
        WHERE student_id = ? AND school_email = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param("is", $studentId, $email);

$stmt->execute();

$stmt->bind_result($passwordHash);

if ($stmt->fetch() && password_verify($password, $passwordHash)) {
    if (session_status() === PHP_SESSION_ACTIVE) {
    session_regenerate_id(true);
}

    $_SESSION['student_id'] = $studentId;
    $_SESSION['email'] = $email;

    header("Location: http://localhost:5173/profile");
    exit();
} else {
    echo "Invalid student ID, email or password.";
}

$stmt->close();
$conn->close();
?>
