# Landing Accexuri — Accessories World

Landing page de **Accexuri**, marca de accesorios para motocicletas, desarrollada en **React + Vite** siguiendo el Manual Accexuri 2026.

## Cómo correrla

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173

## Cómo está armada

El sitio es **una sola página que se recorre bajando, como un video**: sin menú de pestañas ni páginas internas. Los enlaces `#/nosotros`, `#/lineas`, `#/productos`, `#/rider`, `#/comunidad` y `#/contacto` llevan directo a su escena. Al recargar la página, siempre empieza desde el inicio con el faro. Aparte solo están la pantalla de "Gracias" (después del formulario) y la 404.

## El recorrido

0. **Intro:** el faro de una moto se enciende ("Enciende tu estilo") y la luz abre la página.
1. **La calle:** la ciudad en gris y una X gigante que deja ver la escena a color; al bajar, la X crece y entras a la foto.
2. **Nosotros:** título con marcador neón, escenas dentro de espejos retrovisores y tarjetas de misión y visión que giran.
3. **Líneas:** la escena se queda fija y, al bajar, pasan **Estándar → PRO → XTREME**. Cada línea muestra dos repuestos distintos que giran con su color, su descripción, sus datos y sus niveles. Abajo, unas barras se llenan con el avance y las pestañas llevan a cada línea.
4. **Productos:** el título sube palabra por palabra y "ciudad" brilla en neón. Vitrina 3D giratoria de repuestos (en celular, carrusel): al tocar uno se abre su ficha con el botón "Lo quiero". Después, una película horizontal "Hecho para rodar".
5. **Rider:** título relleno de foto y una franja de equipamiento que se queda fija y da la vuelta completa al bajar, sobre el faro de una moto que se acerca. El producto que pasa por el centro crece y se ilumina.
6. **Comunidad:** eventos del grupo como fotos polaroid que caen y quedan pegadas con cinta.
7. **Contacto:** letrero 3D de la X y formulario con un tablero de moto: cada dato bien escrito enciende una luz y, al enviar, el motor "arranca" y pasa a la pantalla de Gracias.
8. **Cierre:** las luces de la calle forman el logo de Accexuri.

En toda la página:

- Entre escenas hay **túneles** con el nombre de la siguiente, cada uno con su propio fondo y animación de letras, y una **estela de faro** cruza la pantalla con el color de la escena.
- Arriba hay un indicador de capítulos y un **tacómetro** que marca cuánto llevas recorrido. Si bajas rápido, la aguja se dispara y aparecen líneas de velocidad en los bordes.

Todo el movimiento está hecho sin librerías (CSS y canvas) y pensado para que el scroll vaya fluido: las escenas que no se ven pausan sus animaciones. Si el sistema tiene activado "reducir movimiento", la página se muestra quieta y completa.

## Buscadores y vista previa al compartir

`index.html` tiene el título, la descripción, la imagen para compartir por WhatsApp o Facebook y los datos de la marca para Google. Junto con `public/robots.txt` y `public/sitemap.xml`, usan la dirección **accexuri.com**; si la página se publica en otro dominio, hay que cambiarla en esos tres archivos.

## Estructura

```
public/            logos, imágenes, robots.txt y sitemap.xml
src/
  App.jsx          arma la página
  components/      barra superior, carga, pie, gracias y 404
    home/          las escenas, la intro del faro, títulos animados y efectos
  data/            textos y datos de la página
  lib/             navegación y animaciones con el scroll
  styles.css       estilos generales
```
