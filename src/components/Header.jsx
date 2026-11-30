import { useEffect, useState } from 'react';
import { to } from '../lib/router.js';

// Barra superior mínima: solo el logo y un acceso a Contacto.
// Los capítulos del recorrido aparecen en letra pequeña entre ambos (ver home/Home.jsx).
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <div className="header__inner">
        <a href={to('inicio')} className="header__brand" aria-label="Accexuri, ir al inicio">
          <img src="marca/logo-accexuri-negativo.svg" alt="" width="150" height="17" />
        </a>
        <a href={to('contacto')} className="header__cta">Ser distribuidor <span aria-hidden="true">→</span></a>
      </div>
    </header>
  );
}
