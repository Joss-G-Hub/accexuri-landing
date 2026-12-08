import { LEGAL } from '../data/content.js';
import { to } from '../lib/router.js';
import { openCookies } from './CookieBanner.jsx';

// Páginas legales: #/privacidad y #/cookies (textos en LEGAL, src/data/content.js).
export default function LegalPage({ id }) {
  const d = LEGAL[id];
  return (
    <section className="legal">
      <div className="container legal__inner">
        <a className="legal__back" href={to('inicio')}>← Volver al inicio</a>
        <p className="legal__eyebrow">Legal · Actualizado: {LEGAL.updated}</p>
        <h1 className="legal__title">{d.title}</h1>
        <p className="legal__intro">{d.intro}</p>
        {d.sections.map((s) => (
          <section className="legal__sec" key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
        <div className="legal__links">
          {id === 'cookies'
            ? <><button type="button" className="btn btn--neon" onClick={openCookies}>Configurar cookies</button><a className="ch-link" href={to('privacidad')}>Política de Privacidad →</a></>
            : <a className="ch-link" href={to('cookies')}>Política de Cookies →</a>}
        </div>
      </div>
    </section>
  );
}
