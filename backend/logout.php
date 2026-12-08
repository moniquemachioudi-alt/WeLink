<?php
//Kayla Nguyen
session_start();

session_unset();

session_destroy();

header("Location: /");
exit();

?>
