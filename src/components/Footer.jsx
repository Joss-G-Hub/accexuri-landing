import { CONTACT, WHATSAPP } from '../data/content.js';

// Cierre de la página como los créditos de un video: una sola línea, sin columnas de enlaces.
export default function Footer() {
  const wa = `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(WHATSAPP.message)}`;
  return (
    <footer className="footer">
      <div className="footer__row">
        <img src="marca/logo-accexuri-negativo.svg" alt="Accexuri" width="120" height="14" loading="lazy" />
        <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.phone}</a>
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <span>{CONTACT.country}</span>
        <span className="footer__legal">© 2026 Accexuri · Una marca de Xuri Group<span className="footer__credit"> · By: Joselyn Granda</span></span>
      </div>
    </footer>
  );
}
