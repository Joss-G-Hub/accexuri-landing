import { useEffect, useState } from 'react';
import { to } from '../lib/router.js';

// Aviso de cookies: sale la primera vez que alguien entra. La elección se guarda en el navegador
// ('accexuri-cookies' = 'todas' o 'necesarias'). Las cookies de estadística solo deben cargarse
// si la elección es 'todas' (usa cookiesOk() antes de poner Google Analytics u otra herramienta).
const KEY = 'accexuri-cookies';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const cookiesOk = () => read() === 'todas';
export const openCookies = () => window.dispatchEvent(new Event('accexuri:cookies'));

export default function CookieBanner() {
  const [open, setOpen] = useState(() => (read() ? false : 'nuevo')); // 'nuevo' = primera visita · 'config' = abierto desde "Configurar cookies"
  useEffect(() => {
    const show = () => setOpen('config');
    window.addEventListener('accexuri:cookies', show);
    return () => window.removeEventListener('accexuri:cookies', show);
  }, []);
  const choose = (v) => { try { localStorage.setItem(KEY, v); } catch { /* sin almacenamiento */ } setOpen(false); };
  if (!open) return null;
  const actual = read();
  const config = open === 'config';
  return (
    <div className={`cookies${config ? ' is-config' : ''}`} role="dialog" aria-live="polite" aria-label={config ? 'Configurar cookies' : 'Aviso de cookies'}>
      <p className="cookies__t">{config ? 'Configurar cookies' : 'Usamos cookies'}</p>
      <p>Usamos cookies necesarias para que la página funcione y, si aceptas, otras para entender cómo la usas.{' '}
        {config
          ? <>Ahora tienes: <b>{actual === 'todas' ? 'todas aceptadas' : actual === 'necesarias' ? 'solo las necesarias' : 'sin elegir'}</b>.</>
          : <a href={to('cookies')}>Ver Política de Cookies</a>}
      </p>
      <div className="cookies__bt">
        <button type="button" className={`cookies__ok${actual === 'todas' ? ' is-on' : ''}`} onClick={() => choose('todas')}>Aceptar todas</button>
        <button type="button" className={actual === 'necesarias' ? 'is-on' : ''} onClick={() => choose('necesarias')}>Solo necesarias</button>
        {config && <button type="button" className="cookies__x" onClick={() => setOpen(false)} aria-label="Cerrar">×</button>}
      </div>
    </div>
  );
}
