import { FOOTER_NAV, SOCIAL, XURISA_URL } from '../data/content.js';
import { to } from '../lib/router.js';

// la X de la marca (de fondo, translúcida)
const XBOX = '696.71 433.70 15.48 8.24';
const XPATH = 'M711.89 434H707.88L704.83 436.13L702.64 437.66L697.01 441.64H701.18ZM699.79 434L702.44 436.89L704.3 435.62L703.69 434.95H705.3L706.71 434ZM709.38 441.64L706.74 438.67L704.87 439.97L705.49 440.66H703.88L702.47 441.64Z';

const ICONS = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" /></>,
  facebook: <path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21z" />,
  tiktok: <path fill="currentColor" d="M16.6 3c.3 2.1 1.6 3.5 3.7 3.7v3a7 7 0 0 1-3.7-1.2v6.3A5.9 5.9 0 1 1 10.7 9v3.1a2.9 2.9 0 1 0 2.9 2.8V3z" />,
};

// Cierre de la página: frase grande, redes en botones neón, menú en placas inclinadas
// y una franja neón abajo con lo legal (Privacidad, Cookies, XuriSA).
export default function Footer() {
  return (
    <footer className="footer">
      <svg className="footer__x" viewBox={XBOX} aria-hidden="true"><path d={XPATH} /></svg>
      <div className="footer__top">
        <p className="footer__claim">Rueda con<br /><em>estilo.</em></p>
        <ul className="footer__social" aria-label="Redes sociales">
          {SOCIAL.map((s) => (
            <li key={s.id}>
              <a href={s.url || undefined} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[s.id]}</svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <nav className="footer__nav" aria-label="Menú del pie de página">
        {FOOTER_NAV.map((n) => <a key={n.id} href={to(n.id)}>{n.label}</a>)}
      </nav>
      <div className="footer__bar">
        <img src="marca/logo-accexuri-negro.svg" alt="Accexuri" width="100" height="12" loading="lazy" />
        <span>© 2026 Accexuri · Una marca de <a className="footer__xuri" href={XURISA_URL} target="_blank" rel="noopener noreferrer">XuriSA ↗</a></span>
        <a href={to('privacidad')}>Política de Privacidad</a>
        <a href={to('cookies')}>Política de Cookies</a>
        <span className="footer__credit">By: Joselyn Granda</span>
      </div>
    </footer>
  );
}
