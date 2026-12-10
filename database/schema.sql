-- Base de datos de Accexuri (MySQL / DB).
-- Cómo usarla en Laragon: abre HeidiSQL (botón "Base de datos"), menú Archivo → Ejecutar archivo SQL…
-- y elige este archivo. Crea la base "accexuri" y la tabla de distribuidores con los datos de ejemplo.

CREATE DATABASE IF NOT EXISTS accexuri CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE accexuri;

-- Distribuidores oficiales que muestra la página (Dónde comprar, mapa y contador).
CREATE TABLE IF NOT EXISTS distribuidores (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(120) NOT NULL,
  provincia   VARCHAR(60)  NOT NULL,
  ciudad      VARCHAR(60)  NOT NULL,
  direccion   VARCHAR(200) NOT NULL,
  telefono    VARCHAR(15)  NOT NULL COMMENT 'con código de país y sin espacios, ej. 593991234567',
  lineas      VARCHAR(200) NOT NULL DEFAULT '' COMMENT 'separadas por coma',
  activo      TINYINT(1)   NOT NULL DEFAULT 1 COMMENT '0 = pausado: no se muestra en la página',
  creado      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ciudad (activo, ciudad)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de ejemplo (los mismos de src/data/distribuidores.js). Bórralos cuando cargues los reales.
INSERT INTO distribuidores (nombre, provincia, ciudad, direccion, telefono, lineas, activo) VALUES
  ('Moto Center Guayaquil', 'Guayas', 'Guayaquil', 'Av. Quito y Padre Solano', '593991234567', 'Xuri Racing, Xuri Premium', 1),
  ('Repuestos El Piloto', 'Guayas', 'Guayaquil', 'Cdla. La Garzota, Mz. 12', '593987654321', 'Xuri Premium', 1),
  ('Accesorios Sur Motos', 'Guayas', 'Guayaquil', 'Av. 25 de Julio, km 2', '593972223344', 'Horux', 1),
  ('Durán Motos', 'Guayas', 'Durán', 'Av. Nicolás Lapentti', '593990001111', 'Xuri Racing', 1),
  ('Quito Moto Parts', 'Pichincha', 'Quito', 'Av. América N34-12', '593998881122', 'Xuri Racing, Horux', 1),
  ('Moto Andes', 'Pichincha', 'Quito', 'Av. Maldonado S12-80', '593985556677', 'Xuri Premium', 1),
  ('Cuenca Racing', 'Azuay', 'Cuenca', 'Av. España y Turuhuayco', '593994448899', 'Xuri Racing', 1),
  ('Manta Motos', 'Manabí', 'Manta', 'Av. 4 de Noviembre', '593973331100', 'Xuri Premium', 1),
  ('Machala Moto Shop', 'El Oro', 'Machala', 'Av. 25 de Junio', '593967772211', 'Xuri Racing', 1),
  ('Ambato Moto Repuestos', 'Tungurahua', 'Ambato', 'Av. Cevallos y Quito', '593980002222', 'Xuri Premium', 1),
  ('Loja Motor', 'Loja', 'Loja', 'Av. Universitaria', '593980003333', 'Horux', 1),
  ('Quevedo Motos', 'Los Ríos', 'Quevedo', 'Av. 7 de Octubre', '593980004444', 'Xuri Racing', 1),
  ('Tsáchila Moto Parts', 'Santo Domingo', 'Santo Domingo', 'Av. Quito y Tulcán', '593980005555', 'Xuri Premium', 1);
