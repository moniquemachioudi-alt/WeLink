<?php
//Kayla Nguyen 261241747
session_start();
include 'db_connect.php';

//only alllows POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Invalid request method.");
}

$studentId = (int) ($_POST['studentId'] ?? 0);
$confirmStudentId = (int) ($_POST['confirmStudentId'] ?? 0);
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

$errorMessage = '';

if ($studentId <= 0 || empty($email) || empty($password)) {
    
    $errorMessage = "Please fill in all fields.";

} elseif ($studentId !== $confirmStudentId) {
    
    $errorMessage = "Your student IDs do not match. Please try again.";

} elseif (!str_ends_with($email, '@mail.mcgill.ca')) {
    
    $errorMessage = "Please use your McGill student email.";

} else {

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $sql = "INSERT INTO users
        (student_id, school_email, password_hash)
        VALUES (?, ?, ?)";


try {
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("iss", $studentId, $email, $passwordHash);
    
    if ($stmt->execute()) {
        
        $_SESSION['student_id'] = $studentId;
        $_SESSION['school_email'] = $email;

        $stmt->close();
        $conn->close();

        session_regenerate_id(true);
        header("Location: /#/profile");
        exit();
    }
} catch (mysqli_sql_exception $e) {
    
    if ($e->getCode() === 1062) {
        $errorMessage = "Student ID or email already exists. Please try again.";
    } else {
        $errorMessage = "Registration failed. Please try again.";
    }
}
if (isset($stmt)) {
        $stmt->close();
    }
}
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Registration Failed</title>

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
    <h2>Registration Unsuccessful</h2>
    <p><?php echo htmlspecialchars($errorMessage); ?></p>
    <a href="/">Back to Registration</a>
</body>
</html>
