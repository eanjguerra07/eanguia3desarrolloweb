<?php
// api/visits.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';

// usamos cookie para evitar duplicados en 12 horas
$cookieName = 'ecotrack_visit';
$today = date('Y-m-d');

if (empty($_COOKIE[$cookieName])) {
    // incrementar o insertar registro de hoy
    $stmt = $pdo->prepare("INSERT INTO visits (visit_date,count) VALUES (?,1) ON DUPLICATE KEY UPDATE count=count+1");
    $stmt->execute([$today]);

    // set cookie 12 horas
    setcookie($cookieName, '1', time() + 60*60*12, "/");
}

$stmt = $pdo->prepare("SELECT count FROM visits WHERE visit_date = ?");
$stmt->execute([$today]);
$row = $stmt->fetch();
$total = $row ? intval($row['count']) : 0;

echo json_encode(['status'=>1,'today'=>$today,'count'=>$total]);
