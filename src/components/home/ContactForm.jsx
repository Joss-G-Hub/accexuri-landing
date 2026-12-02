import { useRef, useState } from 'react';
import { FORM_ENDPOINT } from '../../data/content.js';
import { createPortal } from 'react-dom';
import SentToast from './SentToast.jsx';

// Formulario de contacto con validación. Al enviarse lleva a la página de Gracias.
const EMPTY = { nombre: '', perfil: '', ciudad: '', correo: '', mensaje: '' };
const DASH = [
  { k: 'nombre', label: 'Nombre', icon: '●' },
  { k: 'perfil', label: 'Perfil', icon: '◆' },
  { k: 'ciudad', label: 'Ciudad', icon: '▲' },
  { k: 'correo', label: 'Correo', icon: '✉' },
  { k: 'mensaje', label: 'Mensaje', icon: '✎' },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v) {
  const e = {};
  if (!v.nombre.trim()) e.nombre = 'Escribe tu nombre.';
  if (!v.perfil) e.perfil = 'Elige una opción.';
  if (!v.ciudad.trim()) e.ciudad = 'Indica tu ciudad.';
  if (!v.correo.trim()) e.correo = 'Escribe tu correo.';
  else if (!EMAIL_RE.test(v.correo.trim())) e.correo = 'Revisa el formato del correo (ej. nombre@empresa.com).';
  if (v.mensaje.trim().length < 10) e.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).';
  return e;
}

function Field({ id, label, error, as = 'input', children, ...rest }) {
  const Tag = as;
  return (
    <div className={`field${as === 'textarea' ? ' field--full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={id} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest}>{children}</Tag>
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | started | error
  const [sent, setSent] = useState(0); // al enviar: muestra el aviso de mensaje recibido
  const formRef = useRef(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { formRef.current?.querySelector(`[name="${first}"]`)?.focus(); return; }
    setStatus('sending');
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        await new Promise((r) => setTimeout(r, 700)); // modo demostración: no se envía nada
      }
      setStatus('started'); // el tablero "arranca" y luego aparece el aviso de mensaje recibido
      await new Promise((r) => setTimeout(r, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1300));
      setValues(EMPTY);
      setStatus('idle');
      setSent(Date.now());
    } catch {
      setStatus('error');
    }
  };

  // Tablero: cada dato bien escrito enciende una luz; la aguja sube con el avance.
  const ok = validate(values);
  const lights = DASH.map((l) => ({ ...l, on: !ok[l.k] }));
  const done = lights.filter((l) => l.on).length / lights.length;
  return (
    <form ref={formRef} className={`form ch-join__form${status === 'started' ? ' is-started' : ''}`} onSubmit={onSubmit} noValidate>
      <div className="dash" style={{ '--d': done }} aria-hidden="true">
        <div className="dash__gauge"><i /><span>{Math.round(done * 100)}%</span></div>
        <ul className="dash__lights">
          {lights.map((l) => <li key={l.k} className={l.on ? 'is-on' : ''}><b>{l.icon}</b>{l.label}</li>)}
        </ul>
        <p className="dash__msg">{status === 'started' ? '¡Motor encendido!' : done === 1 ? 'Listo para arrancar' : 'Completa el tablero'}</p>
      </div>
      <Field id="nombre" label="Nombre" autoComplete="name" value={values.nombre} onChange={onChange} error={errors.nombre} />
      <Field id="perfil" label="Soy…" as="select" value={values.perfil} onChange={onChange} error={errors.perfil}>
        <option value="">Elige una opción</option>
        <option>Motociclista</option>
        <option>Tienda o taller</option>
        <option>Distribuidor</option>
      </Field>
      <Field id="ciudad" label="Ciudad" autoComplete="address-level2" value={values.ciudad} onChange={onChange} error={errors.ciudad} />
      <Field id="correo" label="Correo" type="email" autoComplete="email" value={values.correo} onChange={onChange} error={errors.correo} />
      <Field id="mensaje" label="¿Qué accesorios te interesan?" as="textarea" rows={4} value={values.mensaje} onChange={onChange} error={errors.mensaje} />
      {status === 'error' && <p className="form__alert" role="alert">No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos.</p>}
      <button type="submit" className="btn btn--neon btn--lg" disabled={status === 'sending' || status === 'started'}>
        {status === 'sending' ? 'Enviando…' : status === 'started' ? '¡Arrancando!' : 'Enviar mensaje'}
      </button>
      {sent > 0 && createPortal(<SentToast key={sent} demo={!FORM_ENDPOINT} onClose={() => setSent(0)} />, document.body)}
    </form>
  );
}
