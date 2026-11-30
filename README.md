# Landing Accexuri — Accessories World

Landing page de **Accexuri**, marca de accesorios para motocicletas, desarrollada en **React + Vite** siguiendo el Manual Accexuri 2026.

## Cómo correrla

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173

## Fotos provisionales

Las fotos del grupo Xuri están listadas en `src/data/photos.js`. Para guardarlas dentro del proyecto (así no dependen de otras páginas), ejecuta una vez:

```bash
npm run fotos
```

Se descargan en `public/img/xuri/`. La página usa las versiones optimizadas `.webp` de esa misma carpeta (mucho más livianas); si falta alguna, usa el original descargado y, si tampoco está, la carga desde su web original.

## Cómo está armada

El sitio es **una sola experiencia que se recorre bajando**, sin páginas ni pestañas. Los enlaces `#/nosotros`, `#/lineas`, `#/productos`, `#/rider`, `#/comunidad` y `#/contacto` llevan directo a su escena. Aparte solo están la pantalla de "Gracias" (después del formulario) y la 404.

## Las 7 escenas

- **01 La calle:** luces de la ciudad que viajan a 35° y forman la X del logo en 3D, con reflejo en el asfalto mojado.
- **02 Nosotros:** manifiesto que se ilumina con el scroll, productos dentro de espejos retrovisores, misión y visión.
- **03 Líneas:** manubrio en 3D (WebGL) que se gira y cambia de color según la línea, con medidor de nivel.
- **04 Productos:** vitrina 3D donde los empaques y productos dan la vuelta mientras bajas.
- **05 Rider:** equipamiento para la jornada.
- **06 Comunidad:** eventos y rodadas.
- **07 Contacto:** letrero 3D de la X que se enciende y formulario con validación.

Además:

- **Intro "Enciende la moto":** el faro parpadea al encender y revela la X.
- **Túnel entre capítulos:** luces que pasan a los lados y el nombre del capítulo gigante en 3D.
- **Tacómetro 3D:** su aguja sube según cuánto llevas recorrido de la página.
- **Capítulos arriba:** en letra pequeña, para saltar a cada escena.
- **Asfalto mojado:** textura de asfalto y grano de película.

El 3D está hecho sin librerías externas. Algunas imágenes son provisionales (del grupo Xuri) hasta tener las fotos propias de Accexuri.

## Características

- Diseño fiel al manual de marca (paleta neón, cortes a 35°, logos).
- Una sola página dinámica: sin menú de pestañas, solo el logo y los capítulos arriba.
- 3D hecho sin librerías: partículas, manubrio WebGL, vitrina giratoria y letreros extruidos.
- Botones de WhatsApp y "volver arriba".
- Pantalla de "Gracias" y página 404 personalizadas.
- Respeta la opción "reducir movimiento" del sistema.
- Diseño responsive para computadora, tablet y celular.

## Estructura

```
public/          logos e imágenes
src/
  components/    piezas comunes (barra, carga, gracias, 404…)
    home/        las 7 escenas y el 3D
  data/          textos y datos de contacto
  lib/           navegación y animaciones
  styles.css     estilos
```
