# Landing Accexuri — Accessories World

Landing page de **Accexuri**, marca de accesorios para motocicletas, desarrollada en **React + Vite** siguiendo el Manual Accexuri 2026.

## Cómo correrla

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173

## Fotos

Todas las fotos ya están dentro del proyecto, en `public/img/` y `public/img/xuri/`, optimizadas en `.webp` y recortadas sin fondo. No hace falta descargar nada: basta con `npm install` y `npm run dev`.

Las fotos de productos son provisionales: vienen de las páginas de Xuri Premium y Xuri Racing (la lista con sus enlaces originales está en `src/data/photos.js`). Cuando Accexuri tenga sus fotos oficiales, se reemplaza el `.webp` con el mismo nombre.

## Cómo está armada

El sitio es **una sola página que se recorre bajando, como un video**: sin menú de pestañas ni páginas internas. Los enlaces `#/nosotros`, `#/lineas`, `#/productos`, `#/rider`, `#/comunidad` y `#/contacto` llevan directo a su escena. Aparte solo están la pantalla de "Gracias" (después del formulario) y la 404.

## El recorrido

0. **Intro:** el faro de una moto se enciende y la luz abre la página.
1. **La calle:** la foto de la ciudad en gris y una X gigante que deja ver la escena a color; al bajar, la X crece y entras a la foto.
2. **Nosotros:** título con marcador neón, fotos dentro de espejos retrovisores y tarjetas de misión y visión que giran.
3. **Líneas:** aro de magnesio y cigüeñal reales que giran y se iluminan con el color de la línea (Estándar, PRO, XTREME), con sus datos y niveles.
4. **Productos:** vitrina 3D de repuestos Xuri Premium y Xuri Racing (en celular, carrusel) y una película horizontal de fotos.
5. **Rider:** título relleno de foto y una franja de equipamiento que corre sin fin.
6. **Comunidad:** eventos del grupo Xuri.
7. **Contacto:** letrero 3D de la X y formulario con validación.
8. **Cierre:** las luces de la calle forman el logo de Accexuri.

Entre escenas hay **túneles** con el nombre de la siguiente, cada uno con su propio fondo y su propia animación de letras. Arriba hay un indicador de capítulos y un tacómetro que marca cuánto llevas recorrido.

Todo el movimiento está hecho sin librerías (CSS, canvas y WebGL). Si el sistema tiene activado "reducir movimiento", la página se muestra quieta y completa.

## Imágenes

- `public/img/` — productos y uniformes de Accexuri.
- `public/img/xuri/` — fotos provisionales del grupo Xuri, ya optimizadas (`.webp`), hasta tener las fotos propias de Accexuri. La lista y su origen están en `src/data/photos.js`.
- `public/og-image.jpg` — imagen que aparece al compartir el enlace (WhatsApp, Facebook…). Cuando el sitio tenga dominio, en `index.html` cambia `./og-image.jpg` por la dirección completa.

Para volver a descargar las fotos originales de xurisa.com:

```bash
npm run fotos
```

## Estructura

```
public/            logos, imágenes y og-image.jpg
src/
  App.jsx          arma la página
  components/      barra superior, carga, pie, gracias y 404
    home/          las escenas, la intro del faro, títulos animados y efectos
  data/            textos (content.js) y fotos (photos.js)
  lib/             navegación y animaciones con el scroll
  styles.css       estilos generales
```
