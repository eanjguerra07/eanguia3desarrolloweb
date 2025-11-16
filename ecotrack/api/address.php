<?php
// api/address.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';
session_start();

$user_id = $_SESSION['user_id'] ?? null;
if (!$user_id) { echo json_encode(['status'=>0,'message'=>'No autorizado']); exit; }

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT id,nombre,telefono,direccion,email,notas FROM address_book WHERE user_id = ? ORDER BY nombre");
    $stmt->execute([$user_id]);
    echo json_encode(['status'=>1,'data'=>$stmt->fetchAll()]); exit;
}

if ($method === 'POST') {
    $nombre = trim($_POST['nombre'] ?? '');
    $telefono = $_POST['telefono'] ?? '';
    $direccion = $_POST['direccion'] ?? '';
    $email = $_POST['email'] ?? '';
    $notas = $_POST['notas'] ?? '';

    if ($nombre === '') { echo json_encode(['status'=>0,'message'=>'Nombre requerido']); exit; }

    $stmt = $pdo->prepare("INSERT INTO address_book (user_id,nombre,telefono,direccion,email,notas) VALUES (?,?,?,?,?,?)");
    $stmt->execute([$user_id,$nombre,$telefono,$direccion,$email,$notas]);
    echo json_encode(['status'=>1,'message'=>'Contacto agregado','id'=>$pdo->lastInsertId()]); exit;
}

if ($method === 'POST' && isset($_POST['_method']) && $_POST['_method']==='DELETE') {
    $id = intval($_POST['id'] ?? 0);
    $stmt = $pdo->prepare("DELETE FROM address_book WHERE id = ? AND user_id = ?");
    $stmt->execute([$id,$user_id]);
    echo json_encode(['status'=>1,'message'=>'Eliminado']); exit;
}

echo json_encode(['status'=>0,'message'=>'Método no soportado']);
