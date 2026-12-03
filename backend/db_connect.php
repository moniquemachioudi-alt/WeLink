
<?php
$passFile = '/home/cs307-user/mysqlpass.txt';

if (file_exists($passFile)) {
    // Course Server (fall2026-comp307-group16)
    $host = '127.0.0.1';
    $user = 'cs307-user';
    $pass = trim(file_get_contents($passFile));
    $db   = 'comp-307-db';
} else {
    // Local Mac / Windows Dev
    $host = '127.0.0.1';
    $user = 'root';
    $pass = '';
    $db   = 'welink';
}

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(['error' => 'DB connection failed']));
}




// $conn = new mysqli("127.0.0.1", "root", "", "welink");
// // $conn = new mysqli("localhost", "root", "", "welink");


$conn = new mysqli("localhost", "root", "", "welink");

if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");

?>
