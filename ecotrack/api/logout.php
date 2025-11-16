<?php
// api/logout.php
session_start();
session_unset();
session_destroy();
setcookie('ecotrack_user', '', time()-3600, "/");
header('Location: ../index.php');
exit;
