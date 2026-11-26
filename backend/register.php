<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
echo "Step 1: PHP started<br>";

include 'db_connect.php';

echo "Step 2: Database connected<br>";

$studentId = $_POST['studentId'];
$email = $_POST['email'];
$password = $_POST['password'];

echo "Step 3: Data received<br>";

echo "Student ID: " . htmlspecialchars($studentId) . "<br>";
echo "Email: " . htmlspecialchars($email) . "<br>";

echo "Step 4: Hashing password<br>";

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

echo "Step 5: Password hashed<br>";

$sql = "INSERT INTO users
        (student_id, school_email, password_hash)
        VALUES (?, ?, ?)";

echo "Step 6: Preparing SQL<br>";

$stmt = $conn->prepare($sql);

echo "Step 7: SQL prepared<br>";

$stmt->bind_param("sss", $studentId, $email, $passwordHash);

echo "Step 8: Parameters bound<br>";

try {
    $stmt->execute();
    echo "Registration successful!";
} catch (mysqli_sql_exception $e) {
    echo "Registration failed: " . $e->getMessage();
}

$stmt->close();
$conn->close();

?>