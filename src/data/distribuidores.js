// Distribuidores oficiales.
// ⚠ DATOS DE EJEMPLO: reemplazar con la lista real de Xuri.
// La lista real viene de la base de datos (public/api/distribuidores.php, se maneja desde el panel).
// Esta lista solo se usa si la API no responde (sin base, sin PHP o en la vista previa).
//
// Cada distribuidor:
//   nombre, provincia, ciudad, direccion, telefono (con código de país, sin espacios para WhatsApp),
//   lineas (las que vende), activo (false = no aparece en la página).

export const DISTRIBUIDORES = [
  { nombre: 'Moto Center Guayaquil', provincia: 'Guayas', ciudad: 'Guayaquil', direccion: 'Av. Quito y Padre Solano', telefono: '593991234567', lineas: ['Xuri Racing', 'Xuri Premium'], activo: true },
  { nombre: 'Repuestos El Piloto', provincia: 'Guayas', ciudad: 'Guayaquil', direccion: 'Cdla. La Garzota, Mz. 12', telefono: '593987654321', lineas: ['Xuri Premium'], activo: true },
  { nombre: 'Accesorios Sur Motos', provincia: 'Guayas', ciudad: 'Guayaquil', direccion: 'Av. 25 de Julio, km 2', telefono: '593972223344', lineas: ['Horux'], activo: true },
  { nombre: 'Durán Motos', provincia: 'Guayas', ciudad: 'Durán', direccion: 'Av. Nicolás Lapentti', telefono: '593990001111', lineas: ['Xuri Racing'], activo: true },
  { nombre: 'Quito Moto Parts', provincia: 'Pichincha', ciudad: 'Quito', direccion: 'Av. América N34-12', telefono: '593998881122', lineas: ['Xuri Racing', 'Horux'], activo: true },
  { nombre: 'Moto Andes', provincia: 'Pichincha', ciudad: 'Quito', direccion: 'Av. Maldonado S12-80', telefono: '593985556677', lineas: ['Xuri Premium'], activo: true },
  { nombre: 'Cuenca Racing', provincia: 'Azuay', ciudad: 'Cuenca', direccion: 'Av. España y Turuhuayco', telefono: '593994448899', lineas: ['Xuri Racing'], activo: true },
  { nombre: 'Manta Motos', provincia: 'Manabí', ciudad: 'Manta', direccion: 'Av. 4 de Noviembre', telefono: '593973331100', lineas: ['Xuri Premium'], activo: true },
  { nombre: 'Machala Moto Shop', provincia: 'El Oro', ciudad: 'Machala', direccion: 'Av. 25 de Junio', telefono: '593967772211', lineas: ['Xuri Racing'], activo: true },
  { nombre: 'Ambato Moto Repuestos', provincia: 'Tungurahua', ciudad: 'Ambato', direccion: 'Av. Cevallos y Quito', telefono: '593980002222', lineas: ['Xuri Premium'], activo: true },
  { nombre: 'Loja Motor', provincia: 'Loja', ciudad: 'Loja', direccion: 'Av. Universitaria', telefono: '593980003333', lineas: ['Horux'], activo: true },
  { nombre: 'Quevedo Motos', provincia: 'Los Ríos', ciudad: 'Quevedo', direccion: 'Av. 7 de Octubre', telefono: '593980004444', lineas: ['Xuri Racing'], activo: true },
  { nombre: 'Tsáchila Moto Parts', provincia: 'Santo Domingo', ciudad: 'Santo Domingo', direccion: 'Av. Quito y Tulcán', telefono: '593980005555', lineas: ['Xuri Premium'], activo: true },
];

// Provincias y ciudades que se pueden elegir en el buscador (las 24 provincias del Ecuador).
export const PROVINCIAS = {
  'Azuay': ['Cuenca', 'Gualaceo', 'Paute'],
  'Bolívar': ['Guaranda'],
  'Cañar': ['Azogues', 'La Troncal'],
  'Carchi': ['Tulcán'],
  'Chimborazo': ['Riobamba'],
  'Cotopaxi': ['Latacunga'],
  'El Oro': ['Machala', 'Pasaje', 'Huaquillas', 'Santa Rosa'],
  'Esmeraldas': ['Esmeraldas', 'Quinindé'],
  'Galápagos': ['Puerto Ayora'],
  'Guayas': ['Guayaquil', 'Durán', 'Milagro', 'Daule', 'Samborondón'],
  'Imbabura': ['Ibarra', 'Otavalo'],
  'Loja': ['Loja'],
  'Los Ríos': ['Babahoyo', 'Quevedo', 'Ventanas'],
  'Manabí': ['Manta', 'Portoviejo', 'Chone'],
  'Morona Santiago': ['Macas'],
  'Napo': ['Tena'],
  'Orellana': ['El Coca'],
  'Pastaza': ['Puyo'],
  'Pichincha': ['Quito', 'Sangolquí', 'Cayambe'],
  'Santa Elena': ['Santa Elena', 'La Libertad', 'Salinas'],
  'Santo Domingo': ['Santo Domingo'],
  'Sucumbíos': ['Lago Agrio'],
  'Tungurahua': ['Ambato', 'Baños'],
  'Zamora Chinchipe': ['Zamora'],
};

// Posición aproximada de cada ciudad (longitud, latitud) para los puntos del mapa.
export const COORDS = {
  Quito: [-78.5, -0.22], Guayaquil: [-79.9, -2.19], Durán: [-79.83, -2.17], Cuenca: [-79.0, -2.9], Manta: [-80.72, -0.95],
  Machala: [-79.96, -3.26], Ambato: [-78.62, -1.24], Loja: [-79.2, -4.0], Quevedo: [-79.46, -1.02],
  'Santo Domingo': [-79.17, -0.25], Esmeraldas: [-79.65, 0.96], Ibarra: [-78.12, 0.35], Riobamba: [-78.65, -1.67],
  Babahoyo: [-79.53, -1.8], Portoviejo: [-80.45, -1.05], Milagro: [-79.59, -2.13], Latacunga: [-78.62, -0.93],
  Tulcán: [-77.72, 0.81], Puyo: [-78.0, -1.49], Tena: [-77.81, -0.99], 'Lago Agrio': [-76.88, 0.08], Azogues: [-78.85, -2.74],
  'La Troncal': [-79.34, -2.42], 'Santa Elena': [-80.86, -2.23], 'La Libertad': [-80.9, -2.23], Salinas: [-80.96, -2.21],
  Macas: [-78.12, -2.3], Zamora: [-78.95, -4.07], Guaranda: [-79.0, -1.59], 'El Coca': [-76.99, -0.46],
};

// Límite de búsquedas por persona y por día (como la página de Xuri).
export const LIMITE_DIARIO = 2;
