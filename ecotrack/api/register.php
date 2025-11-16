<?php
// api/register.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status'=>0,'message'=>'Método inválido']);
    exit;
}

// Validaciones básicas
$username = trim($_POST['username'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($username === '' || $email === '' || $password === '') {
    echo json_encode(['status'=>0,'message'=>'Complete todos los campos']);
    exit;
}

// Comprueba unicidad
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1");
$stmt->execute([$email, $username]);
if ($stmt->fetch()) {
    echo json_encode(['status'=>0,'message'=>'Usuario o correo ya registrado']);
    exit;
}

// Hashear contraseña
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO users (username,email,password) VALUES (?,?,?)");
$stmt->execute([$username, $email, $hash]);

// Auto-login
$userId = $pdo->lastInsertId();
$_SESSION['user_id'] = $userId;
$_SESSION['username'] = $username;

echo json_encode(['status'=>1,'message'=>'Registro exitoso','user'=>['id'=>$userId,'username'=>$username]]);
