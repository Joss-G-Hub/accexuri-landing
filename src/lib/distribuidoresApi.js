import { useEffect, useState } from 'react';
import { DISTRIBUIDORES } from '../data/distribuidores.js';

// Distribuidores desde nuestra API (public/api/distribuidores.php → base MySQL).
// · Se pide una sola vez por visita; la página, el mapa y el contador reusan la misma respuesta.
// · Si la API no responde (sin base, sin PHP, vista previa), se usa la lista de src/data/distribuidores.js,
//   así la página nunca queda vacía.
// · La dirección se puede cambiar con VITE_API_URL en un archivo .env (por defecto ./api).

const BASE = ((import.meta.env && import.meta.env.VITE_API_URL) || './api').replace(/\/$/, '');
const URL_DISTRIBUIDORES = `${BASE}/distribuidores.php`;

const LOCAL = DISTRIBUIDORES.filter((d) => d.activo);
let pedido = null; // promesa compartida
let cache = null; // lista ya recibida

// Acepta solo lo esperado y con el tipo correcto (lo que llega de la red no se da por bueno).
const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
function limpiar(d) {
  return {
    nombre: texto(d.nombre, 120),
    provincia: texto(d.provincia, 60),
    ciudad: texto(d.ciudad, 60),
    direccion: texto(d.direccion, 200),
    telefono: texto(d.telefono, 15).replace(/\D/g, ''),
    lineas: Array.isArray(d.lineas) ? d.lineas.map((l) => texto(l, 40)).filter(Boolean) : [],
    activo: true,
  };
}

export function cargarDistribuidores() {
  if (cache) return Promise.resolve(cache);
  if (!pedido) {
    pedido = fetch(URL_DISTRIBUIDORES, { headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json) => {
        if (!Array.isArray(json?.distribuidores)) throw new Error('Respuesta inesperada');
        cache = json.distribuidores.map(limpiar).filter((d) => d.nombre && d.ciudad);
        return cache;
      })
      .catch((err) => {
        console.warn('[Accexuri] API de distribuidores no disponible; se usa la lista local.', err.message);
        pedido = null; // se vuelve a intentar en la próxima visita a la sección
        return LOCAL;
      });
  }
  return pedido;
}

// Para los componentes: devuelve la lista (empieza con la local y se reemplaza al llegar la de la API).
export function useDistribuidores() {
  const [lista, setLista] = useState(cache || LOCAL);
  useEffect(() => {
    let vivo = true;
    cargarDistribuidores().then((l) => { if (vivo) setLista(l); });
    return () => { vivo = false; };
  }, []);
  return lista;
}
