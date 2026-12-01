// Fotos provisionales del grupo Xuri (xurisa.com y huicheng-global.com).
// Cada foto se busca en este orden:
//   1) public/img/xuri/<nombre>.webp  → versión optimizada (liviana) que ya viene en el proyecto
//   2) public/img/xuri/<nombre>.png/.jpg → original descargado con:  npm run fotos
//   3) la página original (xurisa.com / huicheng-global.com)
// Cuando Accexuri tenga sus propias fotos, cambia solo este archivo.

export const PHOTOS = {
  calleNoche: 'https://xurisa.com/wp-content/uploads/2025/07/WEBWEBWEB-1.png',
  cascos: 'https://xurisa.com/wp-content/uploads/2025/06/COMPOSICION-CASCOS-HORUX-2048x1041.png',
  intercom: 'https://xurisa.com/wp-content/uploads/2025/09/INTERCOMUNICADOR-2-scaled.png',
  cascoVision: 'https://xurisa.com/wp-content/uploads/2025/06/CASCO-VISION-ROJO-650x650.png',
  zapatas: 'https://xurisa.com/wp-content/uploads/2025/09/ZAPATAS-DE-FRENO-3-RETOCADO-scaled.png',
  taller: 'https://xurisa.com/wp-content/uploads/2025/09/BOBINA-DE-CAMPO-RETOCADO-scaled.png',
  repuestos: 'https://xurisa.com/wp-content/uploads/2025/09/freepik_edit-scaled.png',
  escape: 'https://xurisa.com/wp-content/uploads/2025/08/17419000104235055.jpg',
  cajaCambios: 'https://xurisa.com/wp-content/uploads/2025/09/CAJA-DE-CAMBIOS.jpeg',
  // productos de Xuri Premium (xurisa.com/repuestos-xuri-premium) — recortados, sin fondo
  discoDorado: 'https://xurisa.com/wp-content/uploads/2025/06/DISCO-DE-FRENO-1536x1162.png',
  cabezote: 'https://xurisa.com/wp-content/uploads/2025/06/CABEZOTE-CG-1536x1024.png',
  bobinaCampo: 'https://xurisa.com/wp-content/uploads/2025/06/BOBINA-DE-CAMPO-1-2048x1376.png',
  barraLeva: 'https://xurisa.com/wp-content/uploads/2025/09/BARRA-LEVA.png',
  discoNegro: 'https://xurisa.com/wp-content/uploads/2025/06/Mesa-de-trabajo-1-copia-2-1.png',
  aroMagnesio: 'https://xurisa.com/wp-content/uploads/2025/08/17289152270352421.jpg',
  ciguenal: 'https://xurisa.com/wp-content/uploads/2025/08/17302962465002546.jpg',
  bateria: 'https://xurisa.com/wp-content/uploads/2025/08/17448489905527994.jpg',
  bobinaBujia: 'https://xurisa.com/wp-content/uploads/2025/08/17353296572747054.jpg',
  motorArranque: 'https://xurisa.com/wp-content/uploads/2025/08/17487004395077439.jpg',
  cilindro: 'https://xurisa.com/wp-content/uploads/2025/08/17349638534532859.jpg',
  // productos de Xuri Racing (xurisa.com/xuri-racing) — foto con fondo blanco
  carburador: 'https://xurisa.com/wp-content/uploads/2025/08/17383456899645970.jpg',
  kitManija: 'https://xurisa.com/wp-content/uploads/2025/08/1704894594450502.jpg',
  cdi: 'https://xurisa.com/wp-content/uploads/2025/08/17515615406245316.jpg',
  amortiguador: 'https://xurisa.com/wp-content/uploads/2025/08/17487075751516900.jpg',
  eventoCopa: 'https://huicheng-global.com/wp-content/uploads/2025/04/479158338_639042941970598_1595961188341604722_n.jpg',
  eventoSkull: 'https://huicheng-global.com/wp-content/uploads/2025/04/475992137_631047369436822_7501765668414887416_n-1024x1024.jpg',
  eventoMotocross: 'https://huicheng-global.com/wp-content/uploads/2025/04/BANNER_WEB_0001__DSC6030-1024x682.jpg',
};

// Nombre del archivo dentro de public/img/xuri/
export const localName = (key, url) => `${key}${url.slice(url.lastIndexOf('.'))}`;

// Direcciones de una foto: optimizada, original guardado y página original.
export const photo = (key) => ({
  src: `img/xuri/${key}.webp`,
  local: `img/xuri/${localName(key, PHOTOS[key])}`,
  remote: PHOTOS[key],
});
