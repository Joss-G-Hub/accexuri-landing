import { useEffect, useState } from 'react';

// Pantalla de carga corta (la X de Accexuri) para quien entra directo a una sección.
// En el inicio se muestra en su lugar la intro del faro (home/HeadlightIntro.jsx).
// Solo aparece al abrir el sitio, no al cambiar de página.
export default function Loader() {
  // En el inicio no hace falta: ahí la intro es el faro de la moto encendiéndose.
  const [state, setState] = useState(() => (/^#\/[a-z]/.test(window.location.hash) ? 'on' : 'gone'));

  useEffect(() => {
    if (state === 'gone') return undefined;
    const start = performance.now();
    const minTime = 600;
    let done = false;
    const timers = [];
    const finish = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, minTime - (performance.now() - start));
      timers.push(setTimeout(() => {
        setState('out');
        timers.push(setTimeout(() => setState('gone'), 650));
      }, wait));
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    timers.push(setTimeout(finish, 2200)); // por si alguna imagen tarda demasiado
    return () => {
      window.removeEventListener('load', finish);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (state === 'gone') return null;
  return (
    <div className={`loader${state === 'out' ? ' loader--out' : ''}`} aria-hidden="true">
      <div className="loader__inner">
        <img className="loader__x" src="marca/isotipo-x.svg" alt="" width="124" height="66" />
      </div>
    </div>
  );
}
