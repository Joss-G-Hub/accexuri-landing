// Moto de la escena "Avenida" (entre Productos y la película): moto de motocross dibujada, sin piloto.
// Plásticos en neón, llantas de tacos, horquilla dorada, número 45 y faro en la placa delantera.
// Las dos ruedas (.wh) giran con el scroll desde el CSS (rotate según --p).
export default function RideMoto() {
  return (
    <svg className="ride__moto" viewBox="0 0 520 300" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="dm-plast" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2f36a"/><stop offset=".45" stopColor="#DDDE00"/><stop offset="1" stopColor="#8f9000"/></linearGradient>
        <linearGradient id="dm-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3d42"/><stop offset="1" stopColor="#0b0c0e"/></linearGradient>
        <linearGradient id="dm-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7d8186"/><stop offset=".35" stopColor="#f4f5f6"/><stop offset=".6" stopColor="#a9adb2"/><stop offset="1" stopColor="#5b5f64"/></linearGradient>
        <linearGradient id="dm-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6a1c"/><stop offset=".4" stopColor="#f0cf6a"/><stop offset="1" stopColor="#7a5b14"/></linearGradient>
        <linearGradient id="dm-pipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8e9eb"/><stop offset=".5" stopColor="#9a9ea3"/><stop offset="1" stopColor="#4d5156"/></linearGradient>
        <radialGradient id="dm-tire" cx=".5" cy=".5" r=".5"><stop offset=".78" stopColor="#1a1b1e"/><stop offset=".9" stopColor="#2a2c30"/><stop offset="1" stopColor="#0d0e10"/></radialGradient>
        <radialGradient id="dm-hl"><stop offset="0" stopColor="#fff"/><stop offset=".5" stopColor="#fffbe0"/><stop offset="1" stopColor="#b9b47a"/></radialGradient>
      </defs>

      {/* llanta trasera (tacos) */}
      <g className="wh" style={{ transformOrigin: '112px 222px' }}>
        <circle cx="112" cy="222" r="64" fill="url(#dm-tire)" />
        <circle cx="112" cy="222" r="66" fill="none" stroke="#141518" strokeWidth="7" strokeDasharray="7 5" />
        <circle cx="112" cy="222" r="47" fill="#0b0c0e" stroke="url(#dm-chrome)" strokeWidth="4" />
        <g stroke="#9ea2a7" strokeWidth="1.2">
          <path d="M112 175V269M65 222H159M79 189L145 255M145 189L79 255M94 179L130 265M130 179L94 265M69 204L155 240M155 204L69 240" />
        </g>
        <circle cx="112" cy="222" r="10" fill="url(#dm-chrome)" stroke="#3a3d42" strokeWidth="2" />
        <circle cx="112" cy="222" r="17" fill="none" stroke="#55585A" strokeWidth="5" strokeDasharray="4 3" />
      </g>
      {/* llanta delantera (tacos) con disco */}
      <g className="wh" style={{ transformOrigin: '414px 222px' }}>
        <circle cx="414" cy="222" r="64" fill="url(#dm-tire)" />
        <circle cx="414" cy="222" r="66" fill="none" stroke="#141518" strokeWidth="7" strokeDasharray="7 5" />
        <circle cx="414" cy="222" r="47" fill="#0b0c0e" stroke="url(#dm-chrome)" strokeWidth="4" />
        <g stroke="#9ea2a7" strokeWidth="1.2">
          <path d="M414 175V269M367 222H461M381 189L447 255M447 189L381 255M396 179L432 265M432 179L396 265M371 204L457 240M457 204L371 240" />
        </g>
        <circle cx="414" cy="222" r="22" fill="none" stroke="#b7babe" strokeWidth="6" strokeDasharray="3 2" />
        <circle cx="414" cy="222" r="9" fill="url(#dm-chrome)" stroke="#3a3d42" strokeWidth="2" />
      </g>

      {/* basculante, cadena y amortiguador */}
      <path d="M108 216L246 190L252 204L114 230Z" fill="url(#dm-chrome)" stroke="#3a3d42" strokeWidth="1.5" />
      <path d="M112 212C150 200 205 190 246 184M116 234C160 222 210 210 250 204" fill="none" stroke="#2b2d31" strokeWidth="3" strokeDasharray="3 2" />
      <circle cx="246" cy="196" r="13" fill="#2b2d31" stroke="#55585A" strokeWidth="3" />
      <path d="M206 122L222 186" stroke="url(#dm-gold)" strokeWidth="10" strokeLinecap="round" />
      <path d="M207 132L219 178" stroke="#DDDE00" strokeWidth="13" strokeDasharray="2.5 3" />

      {/* chasis */}
      <path d="M232 104L318 98L296 206L250 198Z" fill="none" stroke="#55585A" strokeWidth="7" strokeLinejoin="round" />
      {/* motor monocilíndrico */}
      <path d="M248 150L300 142L318 168L312 214L262 220L244 196Z" fill="url(#dm-dark)" stroke="#0b0c0e" strokeWidth="2" />
      <path d="M262 112L298 108L304 146L266 152Z" fill="#2b2d31" stroke="#0b0c0e" strokeWidth="2" />
      <g stroke="#55585A" strokeWidth="3"><path d="M264 120H300M264 128H301M265 136H302M265 144H303" /></g>
      <circle cx="282" cy="190" r="15" fill="#1d1f22" stroke="url(#dm-chrome)" strokeWidth="4" />
      <circle cx="282" cy="190" r="5" fill="#8a8d91" />
      <path d="M300 200L318 212" stroke="#8a8d91" strokeWidth="5" strokeLinecap="round" />
      {/* escape alto (cámara y silenciador) */}
      <path d="M302 116C330 112 330 146 306 150C284 156 250 150 226 132L196 116" fill="none" stroke="url(#dm-pipe)" strokeWidth="11" strokeLinecap="round" />
      <path d="M120 102L206 116L202 136L118 122Z" fill="url(#dm-pipe)" stroke="#4d5156" strokeWidth="1.5" />
      <path d="M120 102L118 122" stroke="#1d1f22" strokeWidth="6" />
      <path d="M150 112L196 120" stroke="#0b0c0e" strokeWidth="2" />

      {/* colín y guardabarros trasero */}
      <path d="M48 86L190 96L200 112L80 108Z" fill="url(#dm-plast)" stroke="#6d6e00" strokeWidth="1.5" />
      <path d="M48 86L62 90" stroke="#0b0c0e" strokeWidth="5" strokeLinecap="round" />
      {/* tapa lateral con número */}
      <path d="M150 100L226 104L232 146L176 150Z" fill="url(#dm-plast)" stroke="#6d6e00" strokeWidth="1.5" />
      <path d="M164 108L222 111L225 140L180 142Z" fill="#f4f5f6" />
      <text x="200" y="137" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="30" fill="#0b0c0e" transform="skewX(-10)" style={{ letterSpacing: '1px' }}>45</text>
      {/* asiento largo y plano */}
      <path d="M120 84L298 76C306 76 308 84 300 88L130 96C118 96 114 86 120 84Z" fill="url(#dm-dark)" />
      <path d="M130 82L296 76" stroke="#55585A" strokeWidth="1.5" />

      {/* radiador */}
      <path d="M318 112L344 108L338 150L316 150Z" fill="#2b2d31" />
      <g stroke="#55585A" strokeWidth="1"><path d="M321 118L342 115M320 126L341 123M319 134L340 131M318 142L339 139" /></g>

      {/* tanque y cubre-radiador con gráfica */}
      <path d="M286 80C300 64 336 62 356 72L366 110L334 150L300 148L292 112Z" fill="url(#dm-plast)" stroke="#6d6e00" strokeWidth="1.5" />
      <path d="M300 118L348 86L358 98L312 132Z" fill="#0b0c0e" />
      <path d="M314 138L358 106L362 114L322 144Z" fill="#0b0c0e" opacity=".85" />
      <text x="330" y="108" textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight="900" fontStyle="italic" fontSize="9" fill="#DDDE00" transform="rotate(-33 328 108)">ACCEXURI</text>
      <path d="M296 84C312 72 334 70 352 76" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" />
      {/* horquilla invertida dorada */}
      <path d="M360 72L410 214" stroke="url(#dm-chrome)" strokeWidth="10" strokeLinecap="round" />
      <path d="M366 92L396 176" stroke="url(#dm-gold)" strokeWidth="15" strokeLinecap="round" />
      <path d="M352 64L376 60L382 76L358 82Z" fill="#2b2d31" />
      {/* guardabarros delantero alto */}
      <path d="M350 156C384 132 438 132 476 150L478 160C440 146 392 148 356 166Z" fill="url(#dm-plast)" stroke="#6d6e00" strokeWidth="1.5" />
      {/* placa delantera con faro */}
      <path d="M368 78L398 70L410 112L382 124Z" fill="url(#dm-plast)" stroke="#6d6e00" strokeWidth="1.5" />
      <circle className="hl" cx="394" cy="96" r="9" fill="url(#dm-hl)" />
      {/* manubrio, puños y palancas */}
      <path d="M344 52L384 46" stroke="#1d1f22" strokeWidth="6" strokeLinecap="round" />
      <path d="M342 54L352 52" stroke="#DDDE00" strokeWidth="8" strokeLinecap="round" />
      <path d="M366 50L360 62" stroke="#55585A" strokeWidth="4" />
      <path d="M372 48L398 58" stroke="#8a8d91" strokeWidth="2.5" strokeLinecap="round" />
      {/* pedalín y freno */}
      <path d="M262 222L290 222" stroke="#8a8d91" strokeWidth="6" strokeLinecap="round" />
      <path d="M268 222L274 214" stroke="#55585A" strokeWidth="4" />
    </svg>
  );
}
