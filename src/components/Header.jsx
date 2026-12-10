import { useEffect, useState } from 'react';
import { to, irArriba } from '../lib/router.js';
import { goContact } from '../lib/contact.js';

// Barra superior mínima: solo el logo y un acceso a Contacto.
// Los capítulos del recorrido aparecen en letra pequeña entre ambos (ver home/Home.jsx).
const DISTRIBUIDOR = {
  perfil: 'Distribuidor',
  mensaje: 'Hola, me interesa ser distribuidor de Accexuri en mi ciudad. ¿Me pueden enviar información sobre precios y condiciones?',
};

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
        <a href={to('inicio')} className="header__brand" aria-label="Accexuri, ir al inicio" onClick={irArriba}>
          <img src="marca/logo-accexuri-negativo.svg" alt="" width="150" height="17" />
        </a>
        {/* página con el buscador de distribuidores */}
        <a href={to('donde-comprar')} className="header__where">Dónde comprar</a>
        {/* lleva al formulario con "Distribuidor" ya elegido y un mensaje de ejemplo */}
        <a href={to('contacto')} className="header__cta" onClick={(e) => { e.preventDefault(); goContact(DISTRIBUIDOR); }}>Ser distribuidor <span aria-hidden="true">→</span></a>
      </div>
    </header>
  );
}
