# Landing Accexuri — Accessories World

Landing page de **Accexuri**, marca de accesorios para motocicletas de Importadora Xuri S.A., hecha en **React + Vite** siguiendo el Manual Accexuri 2026 (neón #DDDE00, negro, blanco y gris asfalto).

## Cómo correrla

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173. Para publicar: `npm run build` (queda en `dist/`).

## Cómo está armada

Es **una sola página que se recorre bajando, como un video**. Los enlaces `#/nosotros`, `#/productos`, `#/contacto`, etc. llevan a cada escena. Aparte hay 4 pantallas: **Dónde comprar** (`#/donde-comprar`), **Política de Privacidad** (`#/privacidad`), **Política de Cookies** (`#/cookies`) y la 404.

Recorrido: intro con el faro → portada (la modelo y los puños reaccionan al mouse) → Nosotros → Líneas → Productos → escena de la moto (cruza sola la avenida de noche) → Rider → Comunidad → Distribuidores → Contacto → cierre con el logo.

Todo el movimiento está hecho sin librerías (CSS y canvas). Si el sistema tiene activado "reducir movimiento", la página se muestra quieta.

## Dónde cambiar las cosas

| Qué | Archivo |
|---|---|
| Textos, redes sociales, WhatsApp, textos legales | `src/data/content.js` |
| Lista de distribuidores y límite de búsquedas | `src/data/distribuidores.js` |
| Escenas del inicio | `src/components/home/Home.jsx` y `home.css` |
| Pie de página | `src/components/Footer.jsx` |
| Imágenes | `public/img/` |

## Pendiente

- Lista real de distribuidores (hoy hay datos de ejemplo).
- Enlaces de redes sociales y número de WhatsApp.
- Revisión de los textos de Privacidad y Cookies por Xuri o su abogado.
- Conectar el formulario de contacto a un correo (hoy está en modo demo).
- Panel de administrador para distribuidores.

## Estructura

```
public/            logos, imágenes, robots.txt y sitemap.xml
src/
  App.jsx          arma la página y las rutas
  components/      barra superior, pie, Dónde comprar, páginas legales, aviso de cookies y 404
    home/          escenas del inicio, intro del faro, títulos y efectos
  data/            textos y datos
  lib/             navegación, animaciones con el scroll y gotas de pintura
  styles.css       estilos generales
```

By: Joselyn Granda
