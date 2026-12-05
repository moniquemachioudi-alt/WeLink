<?php

//Opens the MySQL connection 

$conn = new mysqli ('127.0.0.1', 'root', '', 'welink'); 

if ($conn ->connect_error) {
    http_response_code(500);
    die('Database connection failed');
}


?>