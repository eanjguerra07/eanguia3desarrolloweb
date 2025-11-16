<?php
// index.php
session_start();

// Contador de visitas simple: la API visits.php maneja la lógica via AJAX.
// Si el usuario está logueado, puedes mostrar nombre:
$username = $_SESSION['username'] ?? null;
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>EcoTrack Lite - Dinámico</title>

  <!-- Estilos -->
  <link href="public/css/ecoTrack.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">

  <!-- Leaflet CSS -->
  <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
  <!-- Puedes mover el script de Leaflet al final si prefieres -->
  <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>

  <style>
    /* Ajuste rápido para el mapa */
    #map { height: 420px; border-radius: 8px; border: 1px solid #e6e9ee; }
  </style>
</head>
<body>
  <header class="p-3 bg-success text-white">
    <div class="container d-flex justify-content-between align-items-center">
      <div>
        <h1 class="h4 mb-0">EcoTrack Lite</h1>
        <small>Control de hábitos sostenibles</small>
      </div>
      <div>
        <?php if ($username): ?>
          <span>Hola, <?=htmlspecialchars($username)?></span>
          <button id="logoutBtn" class="btn btn-outline-light btn-sm ms-2">Salir</button>
        <?php else: ?>
          <a href="#" id="showLogin" class="btn btn-outline-light btn-sm">Iniciar sesión</a>
          <a href="#" id="showRegister" class="btn btn-light btn-sm text-success">Registrarme</a>
        <?php endif; ?>
      </div>
    </div>
  </header>

  <main class="container my-4">
    <div id="alerts"></div>

    <div class="row g-4">
      <div class="col-lg-6">
        <!-- Formulario registro / login -->
        <div id="authForms" class="card p-3">
          <h5>Autenticación</h5>
          <div id="registerBox" style="display:none;">
            <form id="registerForm">
              <div class="mb-2"><input name="username" class="form-control" placeholder="Usuario" required></div>
              <div class="mb-2"><input name="email" type="email" class="form-control" placeholder="Correo" required></div>
              <div class="mb-2"><input name="password" type="password" class="form-control" placeholder="Contraseña" required></div>
              <button class="btn btn-success">Registrarme</button>
            </form>
          </div>

          <div id="loginBox" style="display:none;">
            <form id="loginForm">
              <div class="mb-2"><input name="email" type="email" class="form-control" placeholder="Correo" required></div>
              <div class="mb-2"><input name="password" type="password" class="form-control" placeholder="Contraseña" required></div>
              <button class="btn btn-primary">Iniciar sesión</button>
            </form>
          </div>

          <div id="guestActions" style="display:<?= $username ? 'none' : 'block' ?>;">
            <p class="text-muted">Inicia sesión para guardar tus hábitos y acceder a la libreta de direcciones.</p>
          </div>
        </div>

        <!-- Formulario para registrar hábito -->
        <div id="habitFormBox" class="card p-3 mt-3">
          <h5>Registrar hábito</h5>
          <form id="habitForm">
            <input name="actividad" class="form-control mb-2" placeholder="Actividad (p.ej. Reciclaje)" required>
            <select name="frecuencia" class="form-select mb-2" required>
              <option value="">Frecuencia</option>
              <option value="Diaria">Diaria</option>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
            </select>
            <input name="cantidad" type="number" min="0" class="form-control mb-2" placeholder="Cantidad (kg/unidades)" required>
            <input name="fecha" type="date" class="form-control mb-2" required>
            <textarea name="comentarios" class="form-control mb-2" placeholder="Comentarios (opcional)"></textarea>
            <button class="btn btn-eco">Agregar</button>
          </form>
        </div>
      </div>

      <div class="col-lg-6">
        <!-- Progreso / tabla -->
        <div class="card p-3">
          <h5>Hábitos registrados</h5>
          <div id="habitsContainer">
            <table class="table" id="habitsTable">
              <thead><tr><th>Actividad</th><th>Cantidad</th><th>Fecha</th><th>Acción</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

        <!-- Libreta de direcciones -->
        <div class="card p-3 mt-3">
          <h5>Libreta de direcciones</h5>
          <form id="addressForm">
            <input name="nombre" class="form-control mb-2" placeholder="Nombre" required>
            <input name="telefono" class="form-control mb-2" placeholder="Teléfono">
            <input name="direccion" class="form-control mb-2" placeholder="Dirección">
            <input name="email" type="email" class="form-control mb-2" placeholder="Correo">
            <textarea name="notas" class="form-control mb-2" placeholder="Notas"></textarea>
            <button class="btn btn-outline-success">Agregar contacto</button>
          </form>

          <div class="mt-3">
            <table class="table" id="addressTable">
              <thead><tr><th>Nombre</th><th>Tel</th><th>Dirección</th><th>Acción</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

      </div>
    </div>

    <!-- ========== Sección del Mashup: Localizador de Puntos de Reciclaje ========== -->
    <section id="mapSection" class="card p-3 mt-4">
      <h5>Localizador de puntos de reciclaje</h5>

      <div class="row g-2 mb-3">
        <div class="col-md-8">
          <input id="addressInput" class="form-control" placeholder="Ingresa dirección o ciudad (p. ej. Bogotá, Colombia)">
        </div>
        <div class="col-md-4 d-flex gap-2">
          <button id="searchBtn" class="btn btn-primary">Buscar</button>
          <button id="geoBtn" class="btn btn-outline-primary">Usar ubicación</button>
        </div>
      </div>

      <div id="map"></div>
      <div class="mt-2">
        <small id="mapInfo" class="text-muted">Ingrese una dirección y presione Buscar, o use su ubicación.</small>
      </div>
    </section>
    <!-- ========== fin mapSection ========== -->

  </main>

  <footer class="text-center p-3 border-top">
    <small id="visitsFooter">© 2025 EcoTrack Lite</small>
  </footer>

  <!-- Script principal -->
  <script src="public/js/script.js"></script>
</body>
</html>
