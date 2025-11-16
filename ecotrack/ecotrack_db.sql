-- Crear DB
CREATE DATABASE IF NOT EXISTS ecotrack_lite CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE ecotrack_lite;

-- users: registro/inicio de sesión
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- habits: registros de hábitos
CREATE TABLE habits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  actividad VARCHAR(150) NOT NULL,
  frecuencia VARCHAR(50),
  cantidad DECIMAL(10,2) DEFAULT 0,
  fecha DATE,
  comentarios TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- address_book: libreta de direcciones por usuario
CREATE TABLE address_book (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  telefono VARCHAR(50),
  direccion VARCHAR(255),
  email VARCHAR(150),
  notas TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- visits: contador diario de visitas
CREATE TABLE visits (
  visit_date DATE PRIMARY KEY,
  count INT DEFAULT 0
);
