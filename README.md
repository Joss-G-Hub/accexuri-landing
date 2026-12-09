# Landing Accexuri — Accessories World

Landing page de **Accexuri**, marca de accesorios para motocicletas de Importadora Xuri S.A., hecha en **React + Vite** siguiendo el Manual Accexuri 2026 (neón #DDDE00, negro, blanco y gris asfalto).

## Cómo correrla

Requiere Node.js 20.19 o superior (Vite 7 no funciona con versiones anteriores). Para ver tu versión: `node -v`.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173. Para publicar: `npm run build` (queda en `dist/`).

## Cómo está armada

Es **una sola página que se recorre bajando, como un video**. Los enlaces `#/nosotros`, `#/productos`, `#/contacto`, etc. llevan a cada escena. Aparte hay 4 pantallas: **Dónde comprar** (`#/donde-comprar`), **Política de Privacidad** (`#/privacidad`), **Política de Cookies** (`#/cookies`) y la 404.

Recorrido: intro con el faro → portada (la modelo y los puños reaccionan al mouse) → Nosotros → Líneas → Productos → escena de la moto (cruza sola la avenida de noche) → Rider → Comunidad → Distribuidores → Contacto → cierre con el logo.

Todo el movimiento está hecho sin librerías (CSS y canvas). Si el sistema tiene activado "reducir movimiento", la página se muestra quieta.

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
