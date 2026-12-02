import { useEffect, useState } from 'react';

// Aviso de "mensaje recibido": sube desde abajo con un rebote, el check se dibuja, una
// barra neón se vacía y a los 6 segundos baja solo. También se cierra con la X.
const LIFE = 6000;
export default function SentToast({ demo, onClose }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), LIFE);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!leaving) return undefined;
    const t = setTimeout(onClose, 450); // espera a que termine de bajar
    return () => clearTimeout(t);
  }, [leaving, onClose]);
  return (
    <div className={`sent${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite">
      <svg className="sent__ic" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" pathLength="100" />
        <path d="M14 25 L21 32 L34 17" pathLength="100" />
      </svg>
      <div className="sent__txt">
        <b>¡Mensaje recibido!</b>
        <p>Muy pronto un asesor de Accexuri se pondrá en contacto contigo.</p>
        {demo && <small>Modo demostración: el formulario aún no está conectado a un correo.</small>}
      </div>
      <button type="button" className="sent__x" onClick={() => setLeaving(true)} aria-label="Cerrar aviso">×</button>
      <span className="sent__bar" style={{ animationDuration: `${LIFE}ms` }} aria-hidden="true" />
    </div>
  );
}
