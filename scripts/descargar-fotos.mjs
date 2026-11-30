// Descarga las fotos provisionales (src/data/photos.js) a public/img/xuri/
// para que la página no dependa de otras webs. Uso:  npm run fotos
import { mkdir, writeFile, access } from 'node:fs/promises';
import { PHOTOS, localName } from '../src/data/photos.js';

const dir = new URL('../public/img/xuri/', import.meta.url);
await mkdir(dir, { recursive: true });

let ok = 0;
for (const [key, url] of Object.entries(PHOTOS)) {
  const file = new URL(localName(key, url), dir);
  try {
    await access(file);
    console.log(`✓ ya existe  ${key}`);
    ok += 1;
    continue;
  } catch { /* no existe: se descarga */ }
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    console.log(`↓ descargada ${key}`);
    ok += 1;
  } catch (e) {
    console.log(`✗ no se pudo ${key}: ${e.message}`);
  }
}
console.log(`\n${ok} de ${Object.keys(PHOTOS).length} fotos en public/img/xuri/`);
