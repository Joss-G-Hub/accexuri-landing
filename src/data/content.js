import { photo } from './photos.js';

// Todos los textos de la landing. Fuente: MANUAL ACCEXURI 2026 (brandbook).
// Para cambiar un texto o un dato de contacto, edita solo este archivo.

// Capítulos del recorrido (el sitio es una sola página que se recorre bajando).
// Los enlaces #/nosotros, #/productos… llevan directo a cada escena.
export const NAV = [
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'lineas', label: 'Líneas' },
  { id: 'productos', label: 'Productos' },
  { id: 'rider', label: 'Rider' },
  { id: 'comunidad', label: 'Comunidad' },
  { id: 'contacto', label: 'Contacto' },
];

// Misión y visión del manual (escena Nosotros).
export const ABOUT = {
  mission: 'Democratizar el estilo en el mundo de las motos con accesorios accesibles, funcionales y con identidad.',
  vision: 'Llegar a más ciudades sin perder nuestra esencia: diseño con actitud y precios justos.',
};

// Arquitectura de producto: tres líneas oficiales de la marca matriz.
// image: se muestra si el navegador no puede dibujar el manubrio 3D.
export const LINES = {
  image: 'img/lineas.webp',
  items: [
    {
      key: 'estandar',
      name: 'Estándar',
      tag: 'Empaque verde lima',
      text: 'Diseñada para el día a día: soluciones prácticas que combinan funcionalidad, comodidad y un estilo accesible, con una excelente relación calidad-precio.',
    },
    {
      key: 'pro',
      name: 'PRO',
      tag: 'Empaque naranja',
      text: 'Para usuarios exigentes que requieren un rendimiento superior: materiales técnicos y diseño de ingeniería avanzada que optimizan la durabilidad en uso urbano frecuente.',
    },
    {
      key: 'xtreme',
      name: 'XTREME',
      tag: 'Empaque turquesa',
      text: 'El tope de gama: máxima innovación técnica para ofrecer protección superior y resistencia total frente al clima y el asfalto.',
    },
  ],
};

// Vitrina giratoria de la escena Productos: repuestos de Xuri Premium y Xuri Racing.
// card: true → foto con fondo blanco, se muestra en una tarjeta.
export const PRODUCTS = {
  items: [
    { photo: photo('discoDorado'), title: 'Disco de freno', line: 'Xuri Premium' },
    { photo: photo('carburador'), title: 'Carburador PWK 28', line: 'Xuri Racing', card: true },
    { photo: photo('cabezote'), title: 'Cabezote CG', line: 'Xuri Premium' },
    { photo: photo('kitManija'), title: 'Kit manija CG250', line: 'Xuri Racing', card: true },
    { photo: photo('bobinaCampo'), title: 'Bobina de campo', line: 'Xuri Premium' },
    { photo: photo('cdi'), title: 'CDI Performance', line: 'Xuri Racing', card: true },
    { photo: photo('barraLeva'), title: 'Barra de levas', line: 'Xuri Premium' },
    { photo: photo('amortiguador'), title: 'Amortiguador', line: 'Xuri Racing', card: true },
    { photo: photo('discoNegro'), title: 'Disco ondulado', line: 'Xuri Premium' },
  ],
};

// Datos de contacto tomados del sitio oficial de Xuri (xurisa.com).
export const CONTACT = {
  email: 'comercioxurisa@gmail.com',
  phone: '+593 97 878 6285',
  phoneHref: 'tel:+593978786285',
  country: 'Ecuador',
};

// Dirección a la que se envía el formulario (por ejemplo un endpoint de Formspree,
// Getform o el backend de la empresa). Mientras esté vacía, el formulario funciona
// en modo demostración: valida los datos y muestra el mensaje de éxito sin enviar nada.
export const FORM_ENDPOINT = '';

// ---------- Botón flotante de WhatsApp ----------
// Número tomado del sitio de Xuri (xurisa.com). Cambiar si Accexuri tiene uno propio.
export const WHATSAPP = {
  number: '593978786285',
  message: 'Hola Accexuri, quiero información sobre sus accesorios.',
};

// Comparación de líneas (escena Líneas): datos y nivel del 1 al 3 para Estándar, PRO y XTREME.
// Basado en la descripción de cada línea del manual.
export const COMPARE = {
  rows: [
    { label: 'Enfoque', values: ['Día a día', 'Rendimiento superior', 'Tope de gama'] },
    { label: 'Ideal para', values: ['Uso diario urbano', 'Uso urbano intensivo', 'Clima y asfalto exigentes'] },
    { label: 'Materiales', values: ['Funcionales y cómodos', 'Técnicos', 'Máxima innovación'] },
    { label: 'Rendimiento', type: 'level', values: [1, 2, 3] },
    { label: 'Durabilidad', type: 'level', values: [1, 2, 3] },
    { label: 'Protección', type: 'level', values: [1, 2, 3] },
  ],
};

// Pantalla 404 (dirección que no existe).
export const NOT_FOUND = {
  eyebrow: 'Error 404',
  title: 'Te saliste de la ruta.',
  text: 'La página que buscas no existe o cambió de dirección. Vuelve a la vía principal y sigue rodando.',
};

// Pantalla de Gracias (después de enviar el formulario).
export const THANKS = {
  eyebrow: 'Mensaje enviado',
  title: '¡Gracias por escribirnos!',
  text: 'Ya estás en la ruta. Recibimos tu mensaje y te responderemos al correo que nos dejaste.',
  demo: 'Modo demostración: el formulario aún no está conectado a un correo, así que no se envió nada.',
  steps: [
    { title: 'Revisamos tu mensaje', text: 'Vemos qué accesorios y qué línea te interesan.' },
    { title: 'Preparamos tu respuesta', text: 'Disponibilidad, precios y la línea que mejor va con tu moto.' },
    { title: 'Te escribimos', text: 'Te contactamos para resolver dudas y cerrar tu pedido.' },
  ],
};

// ---------- El recorrido: 7 escenas ----------
// La portada se recorre como un viaje en moto por la ciudad (manual: territorio urbano,
// rutina diaria, uso real). Cada capítulo tiene una forma distinta para no repetir bloques.
// IMÁGENES PROVISIONALES: fotos del grupo Xuri (ver data/photos.js) mientras la empresa
// entrega las fotos, videos y modelos 3D propios de Accexuri. Ninguna imagen se repite.
// fx: efecto con el que aparece el título en su túnel (cada uno es distinto).
// sky: color de luz del túnel que lleva a ese capítulo (tomado de la paleta secundaria del manual).
export const HOME = {
  street: {
    id: 'inicio', label: 'La calle',
    title: ['El estilo', 'no debe ser', 'un privilegio.'],
    text: 'Accesorios para motos que combinan estética, funcionalidad y precio justo. Para quienes viven la moto todos los días.',
    primary: { label: 'Ver productos', to: 'productos' },
    secondary: { label: 'Dónde comprar', to: 'contacto' },
    image: photo('calleNoche'),
    // cascos que aparecen iluminados por el faro en la portada
    helmets: [
      { photo: photo('cascoGris'), alt: 'Casco gris con visor dorado' },
      { photo: photo('cascoMetal'), alt: 'Casco negro con textura metálica' },
      { photo: photo('cascoNegro'), alt: 'Casco negro visto desde atrás' },
    ],
  },
  about: {
    id: 'nosotros', label: 'Nosotros', fx: 'drop', sky: '#153C4A',
    title: 'Tu moto dice quién eres. No cuánto pagaste por ella.',
    pillars: ['Estética', 'Funcionalidad', 'Precio justo'],
    // fotos dentro de espejos retrovisores (la primera es la grande)
    mirrors: [
      { photo: photo('intercom'), alt: 'Intercomunicador para casco', label: 'Conectado' },
      { photo: photo('cascoVision'), alt: 'Motociclista con casco de visor rojo', label: 'Actitud' },
      { photo: photo('zapatas'), alt: 'Zapatas de freno para moto', label: 'Frenado' },
    ],
  },
  levels: {
    id: 'lineas', label: 'Líneas', fx: 'tricolor', sky: '#55585A',
    title: 'Una marca, tres niveles.',
    hint: 'Arrastra para girar',
    // color del puño en 3D (RGB de 0 a 1) — tomados de la paleta del manual
    colors: { estandar: [0.867, 0.871, 0], pro: [0.918, 0.576, 0.204], xtreme: [0.455, 0.808, 0.792] },
  },
  products: {
    id: 'productos', label: 'Productos', fx: 'boxes', sky: '#DDDE00',
    title: 'Repuestos que mueven la ciudad.',
  },
  // Película horizontal (dentro de Productos): fotos grandes que pasan de lado al bajar.
  film: {
    title: 'Hecho para rodar.',
    items: [
      { photo: photo('cascos'), title: 'Protección', cutout: true },
      { photo: photo('taller'), title: 'Taller' },
      { photo: photo('escape'), title: 'Escape', light: true },
      { photo: photo('repuestos'), title: 'Detalles' },
      { photo: photo('cajaCambios'), title: 'Transmisión' },
    ],
  },
  rider: {
    id: 'rider', label: 'Rider', fx: 'speed', sky: '#74CECA',
    title: ['Equipados', 'para la', 'jornada.'],
    photo: 'img/rider.webp',
    items: [
      { src: 'img/manga.webp', name: 'Manga protectora' },
      { src: 'img/canguro.webp', name: 'Bolsa canguro' },
      { src: 'img/uniforme-vestido.webp', name: 'Uniforme deportivo' },
      { src: 'img/tomatodo.webp', name: 'Tomatodo' },
      { src: 'img/uniforme-polo.webp', name: 'Polo oficial' },
    ],
  },
  community: {
    id: 'comunidad', label: 'Comunidad', fx: 'scatter', sky: '#EA9334',
    title: 'La calle también es comunidad.',
    events: [
      { title: 'Copa Nacional de Velocidad 2024', place: 'Ecuador', href: 'https://huicheng-global.com/2025/04/24/copa-nacional-ecuador-2024/', photo: photo('eventoCopa') },
      { title: 'Rodada con Skull Riders MG', place: 'La Troncal', href: 'https://huicheng-global.com/2025/04/24/skull-riders-mg-la-troncal-ecuador/', photo: photo('eventoSkull') },
      { title: 'Campeonato de Motocross', place: 'La Troncal', href: 'https://huicheng-global.com/2025/04/03/campeonato-motocross-latroncal/', photo: photo('eventoMotocross') },
    ],
  },
  contact: {
    id: 'contacto', label: 'Contacto', fx: 'neon', sky: '#2D1D79',
    title: ['Tu moto,', 'tu estilo.'],
    text: 'Motociclista, tienda o distribuidor: escríbenos.',
  },
  // Cierre: las luces de la calle vuelven y forman el logo.
  finale: {
    line: 'El estilo no debe ser un privilegio.',
    button: 'Volver a empezar',
  },
};
