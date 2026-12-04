// Lleva al formulario de Contacto con algunos campos ya llenos (perfil, mensaje).
// Lo usan "Ser distribuidor" (barra de arriba) y "Lo quiero" (ficha de producto).
// Si el formulario aún no está en pantalla (p. ej. desde la 404), el dato queda guardado
// y el formulario lo toma al aparecer.
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function goContact(prefill) {
  window.__contactPrefill = prefill;
  window.dispatchEvent(new CustomEvent('contact:prefill', { detail: prefill }));
  const form = document.querySelector('.ch-join');
  if (!form) { window.location.hash = '#/contacto'; return; }
  if (window.location.hash !== '#/contacto') window.history.replaceState(null, '', '#/contacto');
  const y = form.getBoundingClientRect().top + window.scrollY - 109;
  window.scrollTo({ top: y, behavior: reduce() ? 'instant' : 'smooth' });
}

export function takePrefill() {
  const p = window.__contactPrefill;
  window.__contactPrefill = null;
  return p;
}
