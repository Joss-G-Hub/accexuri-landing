import { useEffect, useState } from 'react';
import { to } from '../lib/router.js';

// Aviso de cookies: sale la primera vez que alguien entra. La elección se guarda en el navegador
// ('accexuri-cookies' = 'todas' o 'necesarias'). Las cookies de estadística solo deben cargarse
// si la elección es 'todas' (usa cookiesOk() antes de poner Google Analytics u otra herramienta).
// "Personalizar" muestra cada tipo de cookie con su interruptor; "Configurar cookies" (Política de Cookies) abre esa lista.
const KEY = 'accexuri-cookies';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const cookiesOk = () => read() === 'todas';
export const openCookies = () => window.dispatchEvent(new Event('accexuri:cookies'));

// Tipos de cookies que usa la página (si se agrega publicidad, sumar aquí uno nuevo).
const TIPOS = [
  { id: 'necesarias', nombre: 'Necesarias', fija: true, texto: 'Hacen que la página funcione: recuerdan tu elección de cookies y el límite de búsquedas de distribuidores. No se pueden desactivar.' },
  { id: 'estadistica', nombre: 'Estadística', texto: 'Nos dicen qué partes de la página se visitan más para mejorarla. No te identifican.' },
];

export default function CookieBanner() {
  const [open, setOpen] = useState(() => (read() ? false : 'nuevo')); // 'nuevo' = primera visita · 'lista' = personalizar
  const [estadistica, setEstadistica] = useState(() => read() === 'todas');
  useEffect(() => {
    const show = () => { setEstadistica(read() === 'todas'); setOpen('lista'); };
    window.addEventListener('accexuri:cookies', show);
    return () => window.removeEventListener('accexuri:cookies', show);
  }, []);
  const choose = (v) => { try { localStorage.setItem(KEY, v); } catch { /* sin almacenamiento */ } setOpen(false); };
  if (!open) return null;

  if (open === 'lista') {
    const on = { necesarias: true, estadistica };
    return (
      <div className="cookies is-config" role="dialog" aria-label="Personalizar cookies">
        <div className="cookies__head">
          <p className="cookies__t">Personalizar cookies</p>
          <button type="button" className="cookies__x" onClick={() => setOpen(read() ? false : 'nuevo')} aria-label="Cerrar">×</button>
        </div>
        <p>Elige qué cookies aceptas. Puedes cambiarlo cuando quieras. <a href={to('cookies')}>Ver Política de Cookies</a></p>
        <ul className="cookies__list">
          {TIPOS.map((t) => (
            <li key={t.id}>
              <label className={`cookies__sw${t.fija ? ' is-fija' : ''}`}>
                <span><b>{t.nombre}</b>{t.fija && <small>Siempre activas</small>}</span>
                <input type="checkbox" role="switch" checked={on[t.id]} disabled={t.fija}
                  onChange={(e) => setEstadistica(e.target.checked)} />
                <i aria-hidden="true" />
              </label>
              <p>{t.texto}</p>
            </li>
          ))}
        </ul>
        <div className="cookies__bt">
          <button type="button" className="cookies__ok" onClick={() => choose(estadistica ? 'todas' : 'necesarias')}>Guardar mi elección</button>
          <button type="button" onClick={() => choose('todas')}>Aceptar todas</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cookies" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
      <p className="cookies__t">Usamos cookies</p>
      <p>Usamos cookies necesarias para que la página funcione y, si aceptas, otras para entender cómo la usas.{' '}
        <a href={to('cookies')}>Ver Política de Cookies</a>
      </p>
      <div className="cookies__bt">
        <button type="button" className="cookies__ok" onClick={() => choose('todas')}>Aceptar todas</button>
        <button type="button" onClick={() => choose('necesarias')}>Solo necesarias</button>
        <button type="button" className="cookies__more" onClick={() => setOpen('lista')}>Personalizar</button>
      </div>
    </div>
  );
}
