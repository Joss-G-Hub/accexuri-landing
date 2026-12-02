import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// Sorpresa escondida: con la tecla X (o tocando tres veces seguidas el logo en el celular)
// la pantalla hace un "cambio de luces" como una moto y aparece la X de la marca.
export default function HighBeam() {
  const [shot, setShot] = useState(0);
  useEffect(() => {
    const fire = () => setShot(Date.now());
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'x' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return; // no al escribir
      fire();
    };
    let taps = [];
    const onTap = (e) => {
      if (!e.target.closest?.('.header__brand')) return;
      const now = Date.now();
      taps = [...taps.filter((t) => now - t < 700), now];
      if (taps.length >= 3) { taps = []; fire(); }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onTap);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onTap); };
  }, []);
  useEffect(() => {
    if (!shot) return undefined;
    const t = setTimeout(() => setShot(0), 1600);
    return () => clearTimeout(t);
  }, [shot]);
  if (!shot) return null;
  return createPortal(
    <div className="hb" key={shot} aria-hidden="true">
      <img src="marca/isotipo-x.svg" alt="" />
    </div>,
    document.body,
  );
}
