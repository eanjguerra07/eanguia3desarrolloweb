<?php
// api/habits.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';
session_start();

$user_id = $_SESSION['user_id'] ?? null;
if (!$user_id) { echo json_encode(['status'=>0,'message'=>'No autorizado']); exit; }

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // listar hábitos del usuario
    $stmt = $pdo->prepare("SELECT id,actividad,frecuencia,cantidad,fecha,comentarios FROM habits WHERE user_id = ? ORDER BY fecha DESC");
    $stmt->execute([$user_id]);
    $rows = $stmt->fetchAll();
    echo json_encode(['status'=>1,'data'=>$rows]); exit;
}

if ($method === 'POST') {
    // crear hábito
    $actividad = trim($_POST['actividad'] ?? '');
    $frecuencia = $_POST['frecuencia'] ?? '';
    $cantidad = floatval($_POST['cantidad'] ?? 0);
    $fecha = $_POST['fecha'] ?? null;
    $comentarios = $_POST['comentarios'] ?? '';

    if ($actividad === '' || !$fecha) { echo json_encode(['status'=>0,'message'=>'Campos requeridos']); exit; }

    $stmt = $pdo->prepare("INSERT INTO habits (user_id,actividad,frecuencia,cantidad,fecha,comentarios) VALUES (?,?,?,?,?,?)");
    $stmt->execute([$user_id,$actividad,$frecuencia,$cantidad,$fecha,$comentarios]);
    $id = $pdo->lastInsertId();
    echo json_encode(['status'=>1,'message'=>'Creado','id'=>$id]); exit;
}

if ($method === 'POST' && isset($_POST['_method']) && $_POST['_method']==='DELETE') {
    // delete via POST with _method=DELETE
    $id = intval($_POST['id'] ?? 0);
    $stmt = $pdo->prepare("DELETE FROM habits WHERE id = ? AND user_id = ?");
    $stmt->execute([$id,$user_id]);
    echo json_encode(['status'=>1,'message'=>'Eliminado']); exit;
}

// fallback
echo json_encode(['status'=>0,'message'=>'Método no soportado']);
