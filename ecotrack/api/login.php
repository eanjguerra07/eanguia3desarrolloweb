<?php
// api/login.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status'=>0,'message'=>'Método inválido']); exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') {
    echo json_encode(['status'=>0,'message'=>'Complete los campos']); exit;
}

$stmt = $pdo->prepare("SELECT id,username,password FROM users WHERE email = ? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    echo json_encode(['status'=>0,'message'=>'Credenciales inválidas']); exit;
}

// Set session and optionally cookie
$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];

// Example cookie: remember (not secure without token)
setcookie('ecotrack_user', $user['username'], time()+60*60*24*7, "/");

echo json_encode(['status'=>1,'message'=>'Login correcto','user'=>['id'=>$user['id'],'username'=>$user['username']]]);
