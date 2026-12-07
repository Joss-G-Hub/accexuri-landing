import { useEffect, useRef, useState } from 'react';

/*
  Intro del inicio: un faro de moto a pantalla completa que se enciende.
  1) parpadea el anillo LED, 2) el proyector titubea y prende, 3) la luz inunda la pantalla
  y se abre hacia la portada. Dura menos de 2 segundos; con un clic o una tecla se salta.
  Se anima con la Web Animations API para que se vea aunque Windows tenga apagadas
  las animaciones (es corta y sin destellos rápidos).
  Solo se muestra una vez por visita.
*/
let played = false;

export const introPending = () => !played;

export default function HeadlightIntro({ onLit, onDone }) {
  // mientras el faro se enciende, la barra de arriba (logo y "Ser distribuidor") no se ve
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('is-intro');
    return () => root.classList.remove('is-intro');
  }, []);
  const [show, setShow] = useState(() => !played);
  const root = useRef(null);

  useEffect(() => {
    if (!show) return undefined;
    played = true;
    const el = root.current;
    const $ = (s) => el.querySelector(s);
    const anims = [];
    const a = (node, frames, opts) => { const an = node.animate(frames, { fill: 'both', easing: 'ease-out', ...opts }); anims.push(an); return an; };
    document.body.classList.add('no-scroll');

    // 1) anillo LED: dos intentos y se queda encendido
    a($('.hi__led'), [
      { opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.1, offset: 0.3 },
      { opacity: 1, offset: 0.5 }, { opacity: 0.2, offset: 0.62 }, { opacity: 1 },
    ], { delay: 80, duration: 550, easing: 'steps(1, end)' });
    // 2) proyector: titubea y prende
    a($('.hi__lens'), [
      { opacity: 0.08, filter: 'brightness(.3)' }, { opacity: 0.08, filter: 'brightness(.3)', offset: 0.35 },
      { opacity: 1, filter: 'brightness(1)', offset: 0.45 }, { opacity: 0.25, filter: 'brightness(.5)', offset: 0.6 },
      { opacity: 1, filter: 'brightness(1.15)' },
    ], { delay: 420, duration: 600, easing: 'steps(1, end)' });
    a($('.hi__glow'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { delay: 950, duration: 350 });
    a($('.hi__word'), [{ opacity: 0, letterSpacing: '.9em' }, { opacity: 1, letterSpacing: '.4em' }], { delay: 700, duration: 450 });
    // 3) la luz inunda la pantalla y se abre
    a($('.hi__flood'), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.6)' }], { delay: 1150, duration: 420, easing: 'cubic-bezier(.7,0,.3,1)' });
    const out = a(el, [{ opacity: 1 }, { opacity: 0 }], { delay: 1450, duration: 380 });

    // la portada empieza mientras la luz inunda la pantalla: así no queda un momento vacío
    const handoff = setTimeout(() => onLit?.(), 1250);
    const end = () => { document.body.classList.remove('no-scroll'); setShow(false); onLit?.(); onDone?.(); };
    out.onfinish = end;
    const skip = () => { anims.forEach((an) => an.finish()); };
    a($('.hi__lamp'), [{ transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 1500, easing: 'ease-out' });
    window.addEventListener('keydown', skip, { once: true });
    el.addEventListener('pointerdown', skip, { once: true });
    return () => {
      clearTimeout(handoff);
      window.removeEventListener('keydown', skip);
      anims.forEach((an) => an.cancel());
      document.body.classList.remove('no-scroll');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  if (!show) return null;
  return (
    <div className="hi" ref={root} aria-hidden="true">
      <div className="hi__lamp">
        <span className="hi__glow" />
        <span className="hi__bezel" />
        <span className="hi__reflector" />
        <span className="hi__led" />
        <span className="hi__lens" />
        {/* centro del faro encendido con la X de la marca en negro, recta y sin estirarse */}
        <span className="hi__xw"><span className="hi__x" /></span>
      </div>
      <p className="hi__word">Enciende tu estilo</p>
      <span className="hi__flood" />
      <span className="hi__skip">Clic para saltar</span>
    </div>
  );
}
