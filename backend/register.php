<?php
session_start();
include 'db_connect.php';

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Invalid request method.");
}

$studentId = (int) ($_POST['studentId'] ?? 0);
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($studentId <= 0 || empty($email) || empty($password)) {
    http_response_code(400);
    exit("Please fill in all fields.");
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users
        (student_id, school_email, password_hash)
        VALUES (?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("iss", $studentId, $email, $passwordHash);

try {
    if ($stmt->execute()) {
        session_regenerate_id(true);
        $_SESSION['student_id'] = $studentId;
        $_SESSION['school_email'] = $email;
        header("Location: /#/profile");
        exit();
    }
} catch (mysqli_sql_exception $e) {
    if ($e->getCode() === 1062) {
        echo "<h2>Student ID or email already exists.</h2>";
    } else {
        echo "<h2>Registration failed.</h2>";
    }
    echo '<a href="/"><button>Back to Landing Page</button></a>';
}

$stmt->close();
$conn->close();
?>
