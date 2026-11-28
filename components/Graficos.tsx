// Dibujos de ejemplo (mapa, perfil, fotos, montañas) portados del prototipo.
// Cuando haya GPX y fotos reales, el mapa y el perfil saldrán de los datos de verdad.
import type { Actividad } from "@/lib/datos";
import { aleatorio, km, num } from "@/lib/formato";

type DatosRuta = Pick<Actividad, "id" | "semilla" | "altura" | "desnivel" | "km" | "cumbre">;

function perfil(a: DatosRuta, n = 40) {
  const r = aleatorio(a.semilla);
  const base = a.altura - a.desnivel;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const forma = f < 0.55 ? Math.sin(((f / 0.55) * Math.PI) / 2) : Math.cos((((f - 0.55) / 0.45) * Math.PI) / 2);
    out.push(base + a.desnivel * Math.pow(Math.max(0, forma), 0.9) + (r() - 0.5) * a.desnivel * 0.06);
  }
  return out;
}

function trazado(a: DatosRuta) {
  const r = aleatorio(a.semilla + 3);
  let x = 0.12, y = 0.82, ang = -0.9;
  const pts: [number, number][] = [];
  for (let i = 0; i < 22; i++) {
    pts.push([x, y]);
    ang += (r() - 0.5) * 0.9;
    x += Math.cos(ang) * 0.04 + 0.012;
    y += Math.sin(ang) * 0.045 - 0.012;
    x = Math.min(0.9, Math.max(0.08, x));
    y = Math.min(0.9, Math.max(0.1, y));
  }
  const vuelta = pts.slice(0, -1).reverse().map(([px, py], i) => [px + 0.05 * Math.sin(i), py + 0.04] as [number, number]);
  return pts.concat(vuelta);
}

export function MapaRuta({ a, alto }: { a: DatosRuta; alto?: number }) {
  const p = trazado(a), W = 300, H = 170, cima = p[21];
  const r = aleatorio(a.semilla + 9);
  const anillos = [5, 4, 3, 2, 1].map((k) => (
    <ellipse key={k} cx={cima[0] * W} cy={cima[1] * H} rx={k * 30 + r() * 8} ry={k * 22 + r() * 6}
      fill="none" stroke="currentColor" strokeOpacity=".16" />
  ));
  return (
    <svg className="map" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-label="Mapa de la ruta"
      style={{ color: "var(--slate2)", ...(alto ? { display: "block", width: "100%", height: alto } : {}) }}>
      {anillos}
      <polyline points={p.map(([x, y]) => `${(x * W).toFixed(1)},${(y * H).toFixed(1)}`).join(" ")}
        fill="none" stroke="#e0432f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={p[0][0] * W} cy={p[0][1] * H} r="5" fill="#fff" stroke="#24333b" strokeWidth="2.5" />
      <path d={`M${cima[0] * W} ${cima[1] * H}v-16h10l-3 3 3 3h-10`} fill="#e0432f" stroke="#24333b" strokeWidth="1.5" />
    </svg>
  );
}

export function PerfilDesnivel({ a, grande = false, ancho = 900 }: { a: DatosRuta; grande?: boolean; ancho?: number }) {
  const W = grande ? Math.max(ancho, 200) : 420, H = grande ? 300 : 170;
  const e = perfil(a), mn = Math.min(...e), mx = Math.max(...e);
  const pl = grande ? 48 : 10, pr = 10, pt = grande ? 30 : 22, pb = grande ? 30 : 12;
  const X = (i: number) => pl + (i / (e.length - 1)) * (W - pl - pr);
  const Y = (v: number) => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
  const linea = e.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const im = e.indexOf(mx);
  const gid = `g${a.id}${grande ? "b" : ""}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Perfil de desnivel"
      style={grande ? { display: "block", width: "100%", height: 300 } : undefined}>
      {grande && (
        <>
          {[0, 1, 2, 3].map((k) => {
            const v = mn + ((mx - mn) * k) / 3;
            return (
              <g key={k}>
                <line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeOpacity=".12" />
                <text x={pl - 6} y={Y(v) + 4} textAnchor="end" fontSize="12" fill="currentColor" opacity=".7">{num(Math.round(v / 10) * 10)}</text>
              </g>
            );
          })}
          <text x={pl} y={H - 8} fontSize="12" fill="currentColor" opacity=".7">0 km</text>
          <text x={W - pr} y={H - 8} textAnchor="end" fontSize="12" fill="currentColor" opacity=".7">{km(a.km)} km</text>
        </>
      )}
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0432f" stopOpacity=".35" />
          <stop offset="1" stopColor="#e0432f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${pl},${H - pb} ${linea} ${W - pr},${H - pb}`} fill={`url(#${gid})`} />
      <polyline points={linea} fill="none" stroke="#e0432f" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <text x={Math.min(Math.max(X(im), 60), W - 60)} y={Y(mx) - 8} textAnchor="middle" fontSize={grande ? 14 : 12} fontWeight="600" fill="currentColor">
        {a.cumbre} {num(a.altura)} m
      </text>
    </svg>
  );
}

const CIELOS = [["#f6b98a", "#7d9bb0"], ["#9cc3dc", "#e8eef2"], ["#5b6f80", "#c9d3d9"], ["#f2d1a8", "#9a6f8e"]];

/** Foto de ejemplo dibujada. Se sustituirá por las fotos que suba la gente. */
export function FotoEjemplo({ semilla, llena = false }: { semilla: number; llena?: boolean }) {
  const r = aleatorio(semilla * 7 + 1);
  const cielo = CIELOS[semilla % 4];
  const y1 = 60 + r() * 30, y2 = 90 + r() * 25, pk = 40 + r() * 120;
  const a = 20 + r() * 20, b = 45 + r() * 10, c2 = 20 + r() * 5, d = 42 + r() * 8;
  return (
    <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={llena ? { height: "100%" } : undefined}>
      <defs>
        <linearGradient id={`ps${semilla}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cielo[1]} />
          <stop offset="1" stopColor={cielo[0]} />
        </linearGradient>
      </defs>
      <rect width="200" height="140" fill={`url(#ps${semilla})`} />
      <path d={`M0 ${y1 + 20} ${pk * 0.5} ${y1} ${pk} ${a} ${pk + 40} ${y1 - 10} 200 ${y1 + 10}V140H0z`} fill="#5f7883" />
      <path d={`M${pk - 14} ${b} ${pk} ${c2} ${pk + 14} ${d} ${pk + 4} 40 ${pk - 4} 46z`} fill="#fff" opacity=".9" />
      <path d={`M0 ${y2} 70 ${y2 - 18} 140 ${y2 + 6} 200 ${y2 - 10}V140H0z`} fill="#34474f" />
    </svg>
  );
}

export function Fotos({ a, grande = false, feed = false }: { a: Actividad; grande?: boolean; feed?: boolean }) {
  const reales = a.imagenes ?? [];
  // Las actividades de ejemplo sin fotos llevan un dibujo; las reales sin fotos, nada.
  const caps = a.fotos.length ? a.fotos : feed && a.dibujo && !reales.length ? [a.cumbre] : [];
  if (!caps.length && !reales.length) return null;
  return (
    <div className={`phs ${grande ? "big" : ""} ${feed ? "feedp" : ""}`} tabIndex={0} aria-label="Fotos">
      {caps.map((cap, i) => (
        <figure key={`e${i}`} style={{ margin: 0 }}>
          <FotoEjemplo semilla={a.semilla + i * 13} />
          <figcaption>{cap}</figcaption>
        </figure>
      ))}
      {reales.map((src, i) => (
        <figure key={src} style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`Foto ${i + 1} de ${a.titulo}`} loading="lazy" />
        </figure>
      ))}
    </div>
  );
}

export function Cordillera() {
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24333b" />
          <stop offset="1" stopColor="#4f6670" />
        </linearGradient>
      </defs>
      <rect width="1200" height="260" fill="url(#sky)" />
      <circle cx="980" cy="70" r="34" fill="#f3c9a8" opacity=".9" />
      <path d="M0 200 160 120 260 170 420 70 560 160 700 90 860 170 1000 110 1200 190V260H0z" fill="#5f7883" />
      <path d="M420 70 455 100 440 98 425 112 405 96 385 102z M700 90 730 115 712 112 698 124 680 108z" fill="#fff" opacity=".9" />
      <path d="M0 230 220 170 380 215 600 150 780 210 960 165 1200 225V260H0z" fill="#34474f" />
    </svg>
  );
}

export function Logo() {
  return (
    <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true">
      <path d="M1 25 11 7l5 8 4-6 9 16z" fill="#fff" />
      <path d="M11 7l3 5-3-1-2 2z" fill="#24333b" />
      <path d="M20 1v8" stroke="#e0432f" strokeWidth="2" />
      <path d="M20 1h6l-2 2 2 2h-6z" fill="#e0432f" />
    </svg>
  );
}
