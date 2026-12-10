import { COORDS } from '../../data/distribuidores.js';

// Mapa del Ecuador continental (contorno simplificado) con un punto neón por cada ciudad
// que tiene distribuidores activos. El número junto a la ciudad es cuántos hay.
// Las coordenadas son longitud/latitud; P() las pasa a la escala del dibujo.
const OUTLINE = [
  [-78.8, 1.45], [-78.0, 0.85], [-77.4, 0.8], [-76.4, 0.4], [-75.3, -0.15], [-75.2, -0.95], [-75.6, -1.55],
  [-76.6, -2.6], [-77.8, -3.0], [-78.4, -3.6], [-78.9, -4.6], [-79.3, -4.95], [-80.0, -4.5], [-80.45, -4.4],
  [-80.3, -3.4], [-79.95, -3.15], [-79.85, -2.65], [-80.25, -2.75], [-80.6, -2.45], [-80.95, -2.2],
  [-80.75, -1.6], [-80.9, -1.0], [-80.45, -0.45], [-80.1, 0.0], [-80.0, 0.4], [-79.6, 0.95], [-79.0, 1.2],
];
// ciudades muy juntas: su nombre va a otro lado del punto para que no se monten
const LABEL = { 'Santo Domingo': 'left', Durán: 'below', Quevedo: 'below', Milagro: 'below', Latacunga: 'left', Babahoyo: 'left' };
const P = ([lon, lat]) => [Math.round((lon + 81.2) * 100), Math.round((1.7 - lat) * 100)];
const PATH = `M${OUTLINE.map((c) => P(c).join(' ')).join(' L')}Z`;

// cuántos distribuidores activos hay en cada ciudad (la lista viene de la API: useDistribuidores)
export function porCiudad(lista) {
  const m = new Map();
  lista.filter((d) => d.activo).forEach((d) => m.set(d.ciudad, (m.get(d.ciudad) || 0) + 1));
  return m;
}

export default function EcuadorMap({ lista }) {
  const cities = [...porCiudad(lista)].filter(([c]) => COORDS[c]);
  return (
    <svg className="ecmap" viewBox="0 0 640 680" role="img" aria-label="Mapa del Ecuador con las ciudades que tienen distribuidores Accexuri">
      <defs>
        <pattern id="ecmap-grid" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M14 0H0V14" fill="none" stroke="#DDDE00" strokeOpacity=".07" />
        </pattern>
      </defs>
      <path className="ecmap__land" d={PATH} />
      <path d={PATH} fill="url(#ecmap-grid)" />
      {cities.map(([c, n], i) => {
        const [x, y] = P(COORDS[c]);
        return (
          <g key={c} className="ecmap__pt" style={{ '--d': `${(i * 0.14).toFixed(2)}s` }}>
            <circle className="ecmap__ring" cx={x} cy={y} r="10" />
            <circle className="ecmap__dot" cx={x} cy={y} r={Math.min(5 + n, 11)} />
            <text
              x={LABEL[c] === 'left' ? x - 14 : LABEL[c] === 'below' ? x : x + 14}
              y={LABEL[c] === 'below' ? y + 26 : y + 5}
              textAnchor={LABEL[c] === 'left' ? 'end' : LABEL[c] === 'below' ? 'middle' : 'start'}
            >{c.toUpperCase()} · {n}</text>
          </g>
        );
      })}
    </svg>
  );
}
