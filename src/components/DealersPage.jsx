import { useEffect, useState } from 'react';
import { to } from '../lib/router.js';
import { goContact } from '../lib/contact.js';
import { PROVINCIAS, LIMITE_DIARIO } from '../data/distribuidores.js';
import { useDistribuidores } from '../lib/distribuidoresApi.js';

// Página "Dónde comprar" (#/donde-comprar): buscador de distribuidores oficiales.
// 3 pasos (producto, provincia → ciudad, términos) y un límite de búsquedas por día.
// Los resultados vienen de la API (public/api/distribuidores.php); si no responde, de src/data/distribuidores.js.

const XPATH = 'M711.89 434H707.88L704.83 436.13L702.64 437.66L697.01 441.64H701.18ZM699.79 434L702.44 436.89L704.3 435.62L703.69 434.95H705.3L706.71 434ZM709.38 441.64L706.74 438.67L704.87 439.97L705.49 440.66H703.88L702.47 441.64Z';
const DISTRIBUIDOR = {
  perfil: 'Distribuidor',
  mensaje: 'Hola, me interesa ser distribuidor de Accexuri en mi ciudad. ¿Me pueden enviar información sobre precios y condiciones?',
};

// Búsquedas usadas hoy: se guardan en el navegador de la persona (se reinician cada día).
const KEY = 'accexuri-busquedas';
const hoy = () => new Date().toISOString().slice(0, 10);
function leerUsadas() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return v.dia === hoy() ? v.n : 0;
  } catch { return 0; }
}
function guardarUsadas(n) {
  try { localStorage.setItem(KEY, JSON.stringify({ dia: hoy(), n })); } catch { /* sin almacenamiento: no pasa nada */ }
}

const wa = (tel, prod) => `https://wa.me/${tel}?text=${encodeURIComponent(`Hola, vi su local en la página de Accexuri. Busco: ${prod}`)}`;
const maps = (d) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.nombre}, ${d.direccion}, ${d.ciudad}, Ecuador`)}`;

export default function DealersPage() {
  const [prod, setProd] = useState('');
  const [prov, setProv] = useState('');
  const [city, setCity] = useState('');
  const [ok, setOk] = useState(false);
  const [usadas, setUsadas] = useState(leerUsadas);
  const [res, setRes] = useState(null); // { ciudad, producto, lista }
  const distribuidores = useDistribuidores();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const quedan = Math.max(0, LIMITE_DIARIO - usadas);
  const listo = prod.trim() && prov && city && ok && quedan > 0;

  const buscar = (e) => {
    e.preventDefault();
    if (!listo) return;
    const n = usadas + 1;
    setUsadas(n); guardarUsadas(n);
    setRes({ ciudad: city, producto: prod.trim(), lista: distribuidores.filter((d) => d.activo && d.ciudad === city) });
  };

  return (
    <div className="dp">
      <div className="dp__head">
        <a className="dp__back" href={to('inicio')}>← Volver al inicio</a>
        <p className="dp__kick">Red oficial Accexuri</p>
        <h1 className="dp__title">Encuentra tu <em>distribuidor.</em></h1>
        <p className="dp__lead">Busca por producto y ciudad. Te mostramos los locales oficiales con respaldo directo de la importadora.</p>
      </div>

      <div className="dp__grid">
        <form className="dp__card" onSubmit={buscar} noValidate>
          <div className="dp__quota">
            Búsquedas disponibles hoy
            <span className="dp__dots" aria-hidden="true">
              {Array.from({ length: LIMITE_DIARIO }, (_, i) => <i key={i} className={i < quedan ? '' : 'is-used'} />)}
            </span>
            <b>{quedan} de {LIMITE_DIARIO}</b>
          </div>

          <div className="dp__step"><span className="dp__n">1</span><div>
            <label htmlFor="dp-prod">¿Qué producto te interesa?</label>
            <input id="dp-prod" value={prod} onChange={(e) => setProd(e.target.value)} placeholder="Ej: casco, kit de arrastre" />
          </div></div>

          <div className="dp__step"><span className="dp__n">2</span><div>
            <label htmlFor="dp-prov">¿En qué ciudad?</label>
            <div className="dp__row">
              <select id="dp-prov" value={prov} onChange={(e) => { setProv(e.target.value); setCity(''); }}>
                <option value="">Provincia</option>
                {Object.keys(PROVINCIAS).map((p) => <option key={p}>{p}</option>)}
              </select>
              <select aria-label="Ciudad" value={city} disabled={!prov} onChange={(e) => setCity(e.target.value)}>
                <option value="">Ciudad</option>
                {(PROVINCIAS[prov] || []).map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div></div>

          <div className="dp__step"><span className="dp__n">3</span><div>
            <label className="dp__chk">
              <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
              Acepto los términos y autorizo el uso de mis datos solo para contactarme con distribuidores autorizados.
            </label>
          </div></div>

          <button className="dp__go" type="submit" disabled={!listo}>
            {quedan > 0 ? 'Buscar distribuidores' : 'Llegaste al límite de hoy'}
          </button>
        </form>

        <div className="dp__res" aria-live="polite">
          {!res && (
            <div className="dp__empty">
              <svg viewBox="696.71 433.70 15.48 8.24" aria-hidden="true"><path d={XPATH} /></svg>
              <b>Tu distribuidor aparecerá aquí</b>
              Completa los 3 pasos para ver los locales oficiales de tu ciudad.
            </div>
          )}
          {res && (
            <>
              <h2 className="dp__found">
                {res.lista.length ? `${res.lista.length} en ${res.ciudad}` : `Aún no hay en ${res.ciudad}`}
              </h2>
              {res.lista.length ? (
                <div className="dp__list">
                  {res.lista.map((d) => (
                    <article className="dp__dl" key={d.nombre}>
                      <div>
                        <b>{d.nombre}</b>
                        <p>{d.direccion} · {d.ciudad}</p>
                        <p>{d.lineas.join(' · ')}</p>
                      </div>
                      <div className="dp__acts">
                        <a className="dp__wa" href={wa(d.telefono, res.producto)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                        <a className="dp__map" href={maps(d)} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="dp__none">
                  <p>Escríbenos por WhatsApp y te ayudamos a conseguir <b>{res.producto}</b>, o busca en una ciudad cercana.</p>
                  <a className="dp__wa" href={wa('593978786285', res.producto)} target="_blank" rel="noopener noreferrer">Escribir a Accexuri</a>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="dp__join">
        <b>¿Tienes un local?</b>
        <p>Vende Accexuri en tu ciudad. Déjanos tus datos y te contactamos con precios y condiciones.</p>
        <a href={to('contacto')} onClick={(e) => { e.preventDefault(); goContact(DISTRIBUIDOR); }}>Quiero ser distribuidor →</a>
      </div>
    </div>
  );
}
