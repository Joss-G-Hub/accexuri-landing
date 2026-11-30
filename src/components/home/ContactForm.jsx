import { useRef, useState } from 'react';
import { FORM_ENDPOINT } from '../../data/content.js';
import { to } from '../../lib/router.js';
import { setThanksName } from '../../lib/thanks.js';

// Formulario de contacto con validación. Al enviarse lleva a la página de Gracias.
const EMPTY = { nombre: '', perfil: '', ciudad: '', correo: '', mensaje: '' };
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
  const [status, setStatus] = useState('idle'); // idle | sending | error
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
      setThanksName(values.nombre);
      setValues(EMPTY);
      setStatus('idle');
      window.location.hash = to('gracias');
    } catch {
      setStatus('error');
    }
  };

  return (
    <form ref={formRef} className="form ch-join__form" onSubmit={onSubmit} noValidate>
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
      <button type="submit" className="btn btn--neon btn--lg" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : 'Enviar mensaje'}
      </button>
    </form>
  );
}
