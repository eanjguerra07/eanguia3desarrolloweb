// public/js/script.js (versión corregida y a prueba de elementos faltantes)

const apiBase = 'api';

document.addEventListener('DOMContentLoaded', () => {
  // Bindings seguros (solo cuando el elemento exista)
  bindAuthButtons();

  // Cargar contenido dinámico (funciones comprueban internamente si el usuario está autorizado)
  loadHabits();
  loadAddresses();
  updateVisits();

  // Inicializar handlers adicionales que estaban fuera
  safeAddListener('#logoutBtn', 'click', async () => {
    await fetch(`${apiBase}/logout.php`);
    window.location.href = 'index.php';
  });
});

// Helper: añade listener sólo si el selector existe
function safeAddListener(selectorOrEl, event, handler) {
  let el = null;
  if (typeof selectorOrEl === 'string') el = document.querySelector(selectorOrEl);
  else el = selectorOrEl;
  if (el) el.addEventListener(event, handler);
}

// Define bindAuthButtons para evitar error "is not defined"
function bindAuthButtons() {
  // Mostrar formulario de registro/login
  safeAddListener('#showRegister', 'click', (e) => {
    e.preventDefault();
    toggleAuthBoxes('register');
  });
  safeAddListener('#showLogin', 'click', (e) => {
    e.preventDefault();
    toggleAuthBoxes('login');
  });

  // Registro
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(registerForm);
      try {
        const res = await fetch(`${apiBase}/register.php`, { method:'POST', body: fd });
        const json = await res.json();
        if (json.status == 1) {
          showAlert(json.message, 'success');
          window.location.reload();
        } else showAlert(json.message, 'danger');
      } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
    });
  }

  // Login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(loginForm);
      try {
        const res = await fetch(`${apiBase}/login.php`, { method:'POST', body: fd });
        const json = await res.json();
        if (json.status == 1) {
          showAlert(json.message, 'success');
          window.location.reload();
        } else showAlert(json.message, 'danger');
      } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
    });
  }

  // Habits form
  const habitForm = document.getElementById('habitForm');
  if (habitForm) {
    habitForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(habitForm);
      try {
        const res = await fetch(`${apiBase}/habits.php`, { method:'POST', body: fd });
        const json = await res.json();
        if (json.status == 1) {
          showAlert('Hábito agregado', 'success');
          habitForm.reset();
          loadHabits();
        } else showAlert(json.message, 'danger');
      } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
    });
  }

  // Address form
  const addressForm = document.getElementById('addressForm');
  if (addressForm) {
    addressForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(addressForm);
      try {
        const res = await fetch(`${apiBase}/address.php`, { method:'POST', body: fd });
        const json = await res.json();
        if (json.status == 1) {
          showAlert('Contacto agregado', 'success');
          addressForm.reset();
          loadAddresses();
        } else showAlert(json.message, 'danger');
      } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
    });
  }
}

// Mostrar/ocultar cajas de auth
function toggleAuthBoxes(which) {
  const reg = document.getElementById('registerBox');
  const log = document.getElementById('loginBox');
  if (which === 'register') {
    if (reg) reg.style.display = 'block';
    if (log) log.style.display = 'none';
  } else if (which === 'login') {
    if (log) log.style.display = 'block';
    if (reg) reg.style.display = 'none';
  }
}

// Mensajes
function showAlert(msg, type='success') {
  const a = document.getElementById('alerts');
  if (!a) return;
  a.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
  setTimeout(()=> { if (a) a.innerHTML = ''; }, 4000);
}

/* ========== HABITS ========== */
async function loadHabits() {
  try {
    const res = await fetch(`${apiBase}/habits.php`);
    const json = await res.json();
    const tbody = document.querySelector('#habitsTable tbody');
    if (!tbody) return;
    if (json.status != 1) {
      tbody.innerHTML = `<tr><td colspan="4">${escapeHtml(json.message || 'No autorizado')}</td></tr>`;
      return;
    }
    const rows = json.data || [];
    tbody.innerHTML = '';
    for (let r of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHtml(r.actividad)}</td><td>${r.cantidad}</td><td>${r.fecha}</td><td><button class="btn btn-sm btn-danger" data-id="${r.id}">Eliminar</button></td>`;
      tbody.appendChild(tr);
    }
    // attach delete handlers
    tbody.querySelectorAll('button[data-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const fd = new FormData();
        fd.append('_method','DELETE'); fd.append('id', id);
        try {
          const res = await fetch(`${apiBase}/habits.php`, { method:'POST', body: fd });
          const j = await res.json();
          if (j.status == 1) { showAlert('Eliminado', 'success'); loadHabits(); } else showAlert(j.message, 'danger');
        } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
      });
    });
  } catch (err) { console.error(err); }
}

/* ========== ADDRESS ========== */
async function loadAddresses() {
  try {
    const res = await fetch(`${apiBase}/address.php`);
    const json = await res.json();
    const tbody = document.querySelector('#addressTable tbody');
    if (!tbody) return;
    if (json.status != 1) {
      tbody.innerHTML = `<tr><td colspan="4">${escapeHtml(json.message || 'No autorizado')}</td></tr>`;
      return;
    }
    tbody.innerHTML = '';
    for (let r of json.data) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHtml(r.nombre)}</td><td>${escapeHtml(r.telefono)}</td><td>${escapeHtml(r.direccion)}</td><td><button class="btn btn-sm btn-danger del-addr" data-id="${r.id}">Eliminar</button></td>`;
      tbody.appendChild(tr);
    }
    tbody.querySelectorAll('.del-addr').forEach(btn => {
      btn.addEventListener('click', async () => {
        const fd = new FormData(); fd.append('_method','DELETE'); fd.append('id', btn.dataset.id);
        try {
          const res = await fetch(`${apiBase}/address.php`, { method:'POST', body: fd });
          const j = await res.json();
          if (j.status == 1) { showAlert('Eliminado', 'success'); loadAddresses(); } else showAlert(j.message, 'danger');
        } catch (err) { console.error(err); showAlert('Error de red', 'danger'); }
      });
    });
  } catch (err) { console.error(err); }
}

/* ========== VISITS ========== */
async function updateVisits() {
  try {
    const res = await fetch(`${apiBase}/visits.php`);
    const j = await res.json();
    if (j.status == 1) {
      // si quieres mostrarlo en el footer:
      // document.querySelector('footer small').textContent = `Visitas hoy: ${j.count}`;
      console.log('Visitas hoy:', j.count);
    }
  } catch (err) { console.error(err); }
}

/* Util */
function escapeHtml(s) { if (!s && s !== 0) return ''; return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'); }

/* ------------------------
   MASHUP: mapa + geocoding + Overpass + clima
   Pegar al final de public/js/script.js
   ------------------------ */

   const OPENWEATHER_KEY = "TU_OPENWEATHER_KEY_AQUI"; // <- reemplaza aquí

   // Endpoints
   const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";
   const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
   
   let map; 
   let markersGroup;
   
   // Inicializa el mapa (si ya existe, no lo reinicia)
   function initMapIfNeeded() {
     if (map) return;
     const mapEl = document.getElementById('map');
     if (!mapEl) return; // no hay mapa en la página
     map = L.map('map').setView([4.61, -74.08], 11); // centro por defecto (Bogotá)
     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
       attribution: '&copy; OpenStreetMap contributors'
     }).addTo(map);
     markersGroup = L.layerGroup().addTo(map);
   }
   
   // Geocoding con Nominatim -> retorna {lat, lon, display_name}
   async function geocode(address) {
     const url = `${NOMINATIM_BASE}?format=json&q=${encodeURIComponent(address)}&limit=1`;
     const res = await fetch(url, { headers: { "Accept": "application/json" }});
     if (!res.ok) throw new Error("Error en geocoding");
     const data = await res.json();
     if (!data || data.length === 0) throw new Error("Dirección no encontrada");
     return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon), display_name: data[0].display_name };
   }
   
   // Buscar puntos de reciclaje con Overpass alrededor de lat/lon (radius en metros)
   async function buscarPuntosReciclaje(lat, lon, radius = 3000) {
     const query = `
       [out:json][timeout:25];
       (
         node["amenity"="recycling"](around:${radius},${lat},${lon});
         way["amenity"="recycling"](around:${radius},${lat},${lon});
         relation["amenity"="recycling"](around:${radius},${lat},${lon});
       );
       out center;`;
     const res = await fetch(OVERPASS_URL, {
       method: "POST",
       headers: { "Content-Type": "application/x-www-form-urlencoded" },
       body: `data=${encodeURIComponent(query)}`
     });
     if (!res.ok) throw new Error("Error en Overpass");
     const json = await res.json();
     const features = (json.elements || []).map(el => {
       const latC = el.lat ?? (el.center && el.center.lat);
       const lonC = el.lon ?? (el.center && el.center.lon);
       return { id: el.id, lat: latC, lon: lonC, tags: el.tags || {} };
     }).filter(f => f.lat && f.lon);
     return features;
   }
   
   // Obtener clima por coordenadas (OpenWeatherMap)
   async function obtenerClima(lat, lon) {
     if (!OPENWEATHER_KEY || OPENWEATHER_KEY === "TU_OPENWEATHER_KEY_AQUI") {
       throw new Error("Coloca tu OPENWEATHER_KEY en el script");
     }
     const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_KEY}&lang=es`;
     const res = await fetch(url);
     if (!res.ok) throw new Error("No se pudo obtener clima");
     return await res.json();
   }
   
   // Función principal: geocodifica, busca puntos, obtiene clima y actualiza mapa/UI
   async function localizarYMostrar(address) {
     try {
       initMapIfNeeded();
       document.getElementById('mapInfo') && (document.getElementById('mapInfo').textContent = 'Buscando...');
       const g = await geocode(address);
       map.setView([g.lat, g.lon], 13);
   
       markersGroup.clearLayers();
       L.marker([g.lat, g.lon]).addTo(markersGroup).bindPopup(`Búsqueda: ${g.display_name}`).openPopup();
   
       const puntos = await buscarPuntosReciclaje(g.lat, g.lon, 5000);
       puntos.forEach(p => {
         const popup = `<strong>${p.tags.name || 'Punto de reciclaje'}</strong><br>
                        ${p.tags.recycling_type ? 'Tipo: ' + p.tags.recycling_type + '<br>' : ''}
                        ${p.tags.operator ? 'Operador: ' + p.tags.operator + '<br>' : ''}`;
         L.marker([p.lat, p.lon], {
           icon: L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/2917/2917993.png', iconSize:[28,28] })
         }).addTo(markersGroup).bindPopup(popup);
       });
   
       const clima = await obtenerClima(g.lat, g.lon);
       const infoText = `Clima: ${clima.weather[0].description}, ${clima.main.temp}°C — Puntos encontrados: ${puntos.length}`;
       document.getElementById('mapInfo') && (document.getElementById('mapInfo').textContent = infoText);
   
     } catch (err) {
       console.error(err);
       document.getElementById('mapInfo') && (document.getElementById('mapInfo').textContent = 'No se encontraron resultados o hubo un error.');
       alert('Error: ' + err.message);
     }
   }
   
   // Usar ubicación del navegador
   function usarUbicacion() {
     initMapIfNeeded();
     if (!navigator.geolocation) { alert('Geolocalización no soportada'); return; }
     navigator.geolocation.getCurrentPosition(async pos => {
       const lat = pos.coords.latitude, lon = pos.coords.longitude;
       markersGroup.clearLayers();
       map.setView([lat, lon], 13);
       L.marker([lat, lon]).addTo(markersGroup).bindPopup('Ubicación actual').openPopup();
       try {
         const puntos = await buscarPuntosReciclaje(lat, lon, 4000);
         puntos.forEach(p => {
           const popup = `<strong>${p.tags.name || 'Punto de reciclaje'}</strong><br>${p.tags.recycling_type || ''}`;
           L.marker([p.lat, p.lon]).addTo(markersGroup).bindPopup(popup);
         });
         const clima = await obtenerClima(lat, lon);
         document.getElementById('mapInfo') && (document.getElementById('mapInfo').textContent = `Clima: ${clima.weather[0].description}, ${clima.main.temp}°C — ${puntos.length} puntos.`);
       } catch (e) { console.error(e); alert('Error al buscar puntos o clima: ' + e.message); }
     }, err => { alert('Permiso denegado o fallo de ubicación: ' + err.message); });
   }
   
   // Conectar botones (si existen) — se ejecuta ahora
   document.addEventListener('DOMContentLoaded', () => {
     initMapIfNeeded();
     const searchBtn = document.getElementById('searchBtn');
     if (searchBtn) {
       searchBtn.addEventListener('click', (e) => {
         const addr = document.getElementById('addressInput')?.value?.trim();
         if (!addr) { alert('Ingresa una dirección'); return; }
         localizarYMostrar(addr);
       });
     }
     const geoBtn = document.getElementById('geoBtn');
     if (geoBtn) geoBtn.addEventListener('click', usarUbicacion);
   });
   