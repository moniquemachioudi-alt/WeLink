
<?php

$conn = new mysqli("localhost", "cs307-user", "vOMlIN9qHLOaFwSP47ib", "comp-307-db");


if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");

?>
