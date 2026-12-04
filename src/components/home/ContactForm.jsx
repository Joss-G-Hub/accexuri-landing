import { useEffect, useRef, useState } from 'react';
import { takePrefill } from '../../lib/contact.js';
import { FORM_ENDPOINT } from '../../data/content.js';
import { createPortal } from 'react-dom';
import SentToast from './SentToast.jsx';

// Formulario de contacto con validación. Al enviarse muestra el aviso de mensaje recibido.
// "Ser distribuidor" y "Lo quiero" pueden dejarle campos ya llenos (ver lib/contact.js).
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

function Field({ id, label, error, hl, as = 'input', children, ...rest }) {
  const Tag = as;
  return (
    <div className={`field${as === 'textarea' ? ' field--full' : ''}${hl ? ' field--filled' : ''}`}>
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
  const [filled, setFilled] = useState([]); // campos que se llenaron solos: se resaltan un momento
  // Lo que se llenó solo. Si la persona sale del formulario sin enviarlo, esos campos se
  // vacían (solo si nadie los cambió), para que la próxima vez el formulario empiece limpio.
  const auto = useRef(null);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  useEffect(() => {
    const el = formRef.current;
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { seen = true; return; }
      if (!seen || !auto.current) return;
      const a = auto.current;
      auto.current = null;
      setValues((v) => {
        const next = { ...v };
        Object.keys(a).forEach((k) => { if (v[k] === a[k]) next[k] = ''; });
        return next;
      });
      setErrors({});
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const apply = (p) => {
      if (!p) return;
      auto.current = p;
      setValues((v) => ({ ...v, ...p }));
      setErrors({});
      setFilled(Object.keys(p));
      setTimeout(() => setFilled([]), 2600);
      // al llegar, el cursor queda en el primer campo vacío (sin mover la página)
      setTimeout(() => {
        const f = formRef.current;
        const empty = f && [...f.querySelectorAll('input, select, textarea')].find((el) => !el.value);
        empty?.focus({ preventScroll: true });
      }, 900);
    };
    apply(takePrefill());
    const on = (e) => { takePrefill(); apply(e.detail); };
    window.addEventListener('contact:prefill', on);
    return () => window.removeEventListener('contact:prefill', on);
  }, []);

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
      auto.current = null;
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
      <Field id="nombre" hl={filled.includes('nombre')} label="Nombre" autoComplete="name" value={values.nombre} onChange={onChange} error={errors.nombre} />
      <Field id="perfil" hl={filled.includes('perfil')} label="Soy…" as="select" value={values.perfil} onChange={onChange} error={errors.perfil}>
        <option value="">Elige una opción</option>
        <option>Motociclista</option>
        <option>Tienda o taller</option>
        <option>Distribuidor</option>
      </Field>
      <Field id="ciudad" hl={filled.includes('ciudad')} label="Ciudad" autoComplete="address-level2" value={values.ciudad} onChange={onChange} error={errors.ciudad} />
      <Field id="correo" hl={filled.includes('correo')} label="Correo" type="email" autoComplete="email" value={values.correo} onChange={onChange} error={errors.correo} />
      <Field id="mensaje" hl={filled.includes('mensaje')} label="¿Qué accesorios te interesan?" as="textarea" rows={4} value={values.mensaje} onChange={onChange} error={errors.mensaje} />
      {status === 'error' && <p className="form__alert" role="alert">No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos.</p>}
      <button type="submit" className="btn btn--neon btn--lg" disabled={status === 'sending' || status === 'started'}>
        {status === 'sending' ? 'Enviando…' : status === 'started' ? '¡Arrancando!' : 'Enviar mensaje'}
      </button>
      {sent > 0 && createPortal(<SentToast key={sent} demo={!FORM_ENDPOINT} onClose={() => setSent(0)} />, document.body)}
    </form>
  );
}
