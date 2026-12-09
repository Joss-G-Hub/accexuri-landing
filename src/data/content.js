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
  { id: 'distribuidores', label: 'Distribuidores' },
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
// Todas recortadas sin fondo (las de fondo blanco se recortaron al optimizarlas).
export const PRODUCTS = {
  items: [
    { photo: photo('discoDorado'), title: 'Disco de freno', line: 'Xuri Premium', text: 'Frenado firme y parejo para el día a día en la ciudad.' },
    { photo: photo('carburador'), title: 'Carburador PWK 28', line: 'Xuri Racing', text: 'Mezcla precisa para una respuesta rápida del acelerador.' },
    { photo: photo('cabezote'), title: 'Cabezote CG', line: 'Xuri Premium', text: 'Pieza clave del motor para motos tipo CG.' },
    { photo: photo('kitManija'), title: 'Kit manija CG250', line: 'Xuri Racing', text: 'Manijas de control con acabado deportivo.' },
    { photo: photo('bobinaCampo'), title: 'Bobina de campo', line: 'Xuri Premium', text: 'Genera la corriente que alimenta el encendido y las luces.' },
    { photo: photo('cdi'), title: 'CDI Performance', line: 'Xuri Racing', text: 'Controla el encendido para una chispa más eficiente.' },
    { photo: photo('barraLeva'), title: 'Barra de levas', line: 'Xuri Premium', text: 'Sincroniza la apertura de válvulas para un motor parejo.' },
    { photo: photo('amortiguador'), title: 'Amortiguador', line: 'Xuri Racing', text: 'Absorbe los baches para una conducción más estable.' },
    { photo: photo('discoNegro'), title: 'Disco ondulado', line: 'Xuri Premium', text: 'Diseño ondulado que ayuda a disipar el calor al frenar.' },
  ],
};

// Datos de contacto tomados del sitio oficial de Xuri (xurisa.com).
export const CONTACT = {
  email: 'comercioxurisa@gmail.com',
  phone: '+593 97 878 6285',
  phoneHref: 'tel:+593978786285',
  country: 'Ecuador',
};

// ---------- Footer ----------
// Redes sociales de Accexuri: pega aquí el enlace de cada una. Mientras esté vacío, el ícono se ve pero no lleva a ningún lado.
export const SOCIAL = [
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/xuri_ecuador' },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/ImportadoraXuriMotos' },
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@xuri.ec' },
];
// Página de la empresa (enlace "Una marca de XuriSA" del footer).
export const XURISA_URL = 'https://xurisa.com/';
// Menú del footer: escenas del inicio + Dónde comprar.
export const FOOTER_NAV = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'productos', label: 'Productos' },
  { id: 'comunidad', label: 'Comunidad' },
  { id: 'donde-comprar', label: 'Dónde comprar' },
  { id: 'contacto', label: 'Contacto' },
];

// ---------- Textos legales ----------
// BORRADOR: base escrita según la Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP).
// Antes de publicar, que Xuri / su abogado los revise y completen los datos de la empresa (RUC, dirección).
export const LEGAL = {
  updated: 'Diciembre de 2026',
  privacidad: {
    title: 'Política de Privacidad',
    intro: 'En Accexuri, marca de Importadora Xuri S.A. (XuriSA), cuidamos los datos que nos compartes. Aquí te contamos qué datos recogemos, para qué los usamos y qué derechos tienes.',
    sections: [
      { h: '1. Responsable de tus datos', p: ['Importadora Xuri S.A. (XuriSA), con domicilio en Ecuador, es la responsable del tratamiento de los datos que se recogen en este sitio.', 'Para cualquier consulta sobre tus datos puedes escribirnos a comercioxurisa@gmail.com.'] },
      { h: '2. Qué datos recogemos', p: ['Formulario de contacto: nombre, correo, teléfono (si lo das) y el mensaje que escribes.', 'Buscador de distribuidores: el producto que buscas y la provincia y ciudad que eliges.', 'Datos de navegación: cookies necesarias para que el sitio funcione y, solo si lo aceptas, cookies para entender cómo se usa la página.'] },
      { h: '3. Para qué los usamos', p: ['Responder tus mensajes y solicitudes.', 'Conectarte con distribuidores autorizados de tu ciudad cuando lo pides.', 'Atender solicitudes de locales que quieren ser distribuidores.', 'Mejorar el sitio con estadísticas de uso, solo si aceptaste esas cookies.'] },
      { h: '4. Base legal', p: ['Usamos tus datos porque nos das tu consentimiento al enviar un formulario o al marcar la casilla de aceptación, y para atender lo que nos pides.'] },
      { h: '5. Con quién los compartimos', p: ['No vendemos tus datos. Solo los compartimos con distribuidores autorizados de Accexuri cuando tú lo solicitas, y con proveedores técnicos que nos ayudan a operar el sitio, que deben protegerlos igual que nosotros.'] },
      { h: '6. Cuánto tiempo los guardamos', p: ['Guardamos tus datos solo el tiempo necesario para atender tu solicitud o mientras lo exija la ley. Después se eliminan o se anonimizan.'] },
      { h: '7. Tus derechos', p: ['Según la LOPDP puedes pedir acceso, rectificación, actualización, eliminación, oposición, portabilidad y suspensión del tratamiento de tus datos, y retirar tu consentimiento en cualquier momento.', 'Para hacerlo, escríbenos a comercioxurisa@gmail.com indicando tu nombre y qué necesitas. También puedes acudir a la Superintendencia de Protección de Datos Personales.'] },
      { h: '8. Seguridad', p: ['Aplicamos medidas técnicas y organizativas razonables para proteger tus datos contra pérdida, acceso no autorizado o mal uso.'] },
      { h: '9. Cambios', p: ['Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de actualización.'] },
    ],
  },
  cookies: {
    title: 'Política de Cookies',
    intro: 'Las cookies son pequeños archivos que el navegador guarda cuando visitas una página. Aquí te explicamos cuáles usamos y cómo puedes controlarlas.',
    sections: [
      { h: '1. Cookies necesarias', p: ['Hacen que el sitio funcione y no se pueden desactivar: por ejemplo, recordar tu elección sobre cookies y el límite diario del buscador de distribuidores. Se guardan en tu propio navegador.'] },
      { h: '2. Cookies de estadística', p: ['Solo se activan si eliges "Aceptar". Nos ayudan a saber qué partes de la página se visitan más para mejorarla. No te identifican personalmente.'] },
      { h: '3. Cómo cambiar tu elección', p: ['Puedes cambiar tu elección cuando quieras con el botón "Configurar cookies" de esta página, o borrar las cookies desde la configuración de tu navegador.'] },
      { h: '4. Más información', p: ['Para saber cómo tratamos tus datos, revisa nuestra Política de Privacidad o escríbenos a comercioxurisa@gmail.com.'] },
    ],
  },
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
  eyebrow: 'Motor encendido',
  title: '¡Gracias por escribirnos!',
  text: 'Tu mensaje llegó. Un asesor de Accexuri te responde pronto.',
  demo: 'Modo demostración: el formulario aún no está conectado a un correo, así que no se envió nada.',
  // luces de estado del tablero: las dos primeras encendidas, la última parpadea (en camino)
  lights: [
    { label: 'Mensaje recibido', on: true },
    { label: 'Asesor asignado', on: true },
    { label: 'Te respondemos pronto', on: false },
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
    text: 'Accesorios para motos que combinan estética, funcionalidad y precio justo.',
    primary: { label: 'Ver productos', to: 'productos' },
    secondary: { label: 'Conócenos', to: 'nosotros' },
    // capas del banner de portada (public/img/portada)
    banner: {
      fondo: 'img/portada/fondo.webp',
      x: 'img/portada/x.webp',
      modelo: 'img/portada/modelo.webp',
      punos: ['img/portada/puno-dorado.webp', 'img/portada/puno-rojo.webp', 'img/portada/puno-verde.webp'],
    },
  },
  about: {
    id: 'nosotros', label: 'Nosotros', fx: 'drop', sky: '#153C4A',
    // la línea del medio lleva el marcador neón
    title: ['Hecho para', 'la calle.', 'Pensado para ti.'],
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
  },
  products: {
    id: 'productos', label: 'Productos', fx: 'boxes', sky: '#DDDE00',
    title: 'Accesorios que mueven la ciudad.',
  },
  // Avenida: puente entre Productos y la película. Una moto sin piloto cruza la avenida mientras bajas;
  // el cielo, las ventanas y los postes cambian según la hora (como la portada).
  ride: {
    street: 'img/avenida-calle.webp', // calle real de noche (generada con IA en Figma)
    moto: 'img/avenida-moto.webp',    // moto real recortada, de lado (generada con IA en Figma)
    grips: ['img/avenida-puno-dorado.webp', 'img/avenida-puno-rojo.webp', 'img/avenida-puno-verde.webp'], // puños que aparecen cuando sale la moto
    title: ['Prende la máquina.', 'Prende la ciudad.'],
    words: ['Enciende', 'Acelera', 'Rueda'],
  },
  // Película horizontal (dentro de Productos): fotos grandes que pasan de lado al bajar.
  film: {
    title: 'Hecho para rodar.',
    items: [
      { photo: photo('cascos'), title: 'Protección', cutout: true, zoom: 1.45 },
      { photo: photo('taller'), title: 'Taller' },
      { photo: photo('escape'), title: 'Escape', cutout: true, zoom: 1.05 },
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
      { src: 'img/gorras.webp', name: 'Gorras' },
      { src: 'img/cubre-palanca.webp', name: 'Cubre palanca' },
      { src: 'img/funda-ziploc.webp', name: 'Funda protectora' },
    ],
  },
  community: {
    id: 'comunidad', label: 'Comunidad', fx: 'scatter', sky: '#DDDE00',
    title: 'La calle también es comunidad.',
    events: [
      { title: 'Copa Nacional de Velocidad 2024', place: 'Ecuador', href: 'https://huicheng-global.com/2025/04/24/copa-nacional-ecuador-2024/', photo: photo('eventoCopa') },
      { title: 'Rodada con Skull Riders MG', place: 'La Troncal', href: 'https://huicheng-global.com/2025/04/24/skull-riders-mg-la-troncal-ecuador/', photo: photo('eventoSkull') },
      { title: 'Campeonato de Motocross', place: 'La Troncal', href: 'https://huicheng-global.com/2025/04/03/campeonato-motocross-latroncal/', photo: photo('eventoMotocross') },
    ],
  },
  // Distribuidores: mapa del Ecuador con los puntos de venta; el botón abre la página "Dónde comprar".
  dealers: {
    id: 'distribuidores', label: 'Distribuidores',
    title: ['Estamos en', 'tu ciudad.'],
    count: 'distribuidores oficiales en Ecuador',
    cta: 'Encuentra el tuyo',
    join: 'Quiero ser distribuidor',
  },
  contact: {
    id: 'contacto', label: 'Contacto', fx: 'neon', sky: '#2D1D79',
    title: ['Tu moto,', 'tu estilo.'],
    text: 'Motociclista, tienda o distribuidor: escríbenos.',
  },
  // Cierre: las luces de la calle vuelven y forman el logo.
  finale: {
    line: 'Rueda con estilo. Rueda con Accexuri.',
    button: 'Volver a empezar',
  },
};
