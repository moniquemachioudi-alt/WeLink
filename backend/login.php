<?php
//Kayla Nguyen 261241747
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

    header("Location: /#/profile");
    exit();
} else {
    http_response_code(401);
}

$stmt->close();
$conn->close();
?>

//make the login error page pretty
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Login Failed</title>
    <style>
        body {
            background-color: #fbe9e8;
            font-family: Garamond, Georgia, serif;
            text-align: center;
            padding-top: 150px;
        }

        h2 {
            color: #bd2b26;
            font-size: 2rem;
        }

        p {
            color: #555;
            font-size: 1.1rem;
        }

        a {
            display: inline-block;
            margin-top: 15px;
            padding: 11px 28px;
            background-color: #bd2b26;
            color: white;
            text-decoration: none;
            border-radius: 999px;
            font-size: 1.1rem;
        }

        a:hover {
            background-color: #9e221e;
        }
    </style>
</head>
<body>
    <h2>Login Unsuccessful</h2>
    <p>Invalid student ID, email or password. Please try again.</p>
    <a href="/">Back to Login</a>
</body>
</html>
