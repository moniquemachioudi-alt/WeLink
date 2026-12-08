<?php
//Kayla Nguyen 261241747

session_start();

session_unset();

session_destroy();

header("Location: /");
exit();

?>