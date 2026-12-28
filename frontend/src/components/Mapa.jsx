import { COLUMNAS, RENGLONES, zonas } from '../data/mapa';

const ANCHO = COLUMNAS - 2;

// Un solo trazo con todos los puntos
const puntos = RENGLONES.flatMap((r, y) => r.split(' ').filter(Boolean).flatMap((t) => {
  const [x, n] = t.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => `M${x + i + 0.17} ${y + 0.17}h.66v.66h-.66z`);
})).join('');

/** México en puntos con las zonas que atiende Baemi. */
export default function Mapa() {
  return (
    <div className="mapa">
      <svg viewBox={`-1 0 ${ANCHO} ${RENGLONES.length}`} aria-hidden="true">
        <path d={puntos} />
        {zonas.map((z, n) => (
          <g key={z.nombre} style={{ '--n': n }}>
            <circle className="onda" cx={z.x} cy={z.y} r="1.5" />
            <circle className="pin" cx={z.x} cy={z.y} r="1.5" />
          </g>
        ))}
      </svg>
      <ul>
        {zonas.map((z) => (
          <li key={z.nombre} className={z.lado < 0 ? 'izq' : ''} style={{ left: `${((z.x + 1) / (ANCHO)) * 100}%`, top: `${(z.y / RENGLONES.length) * 100}%` }}>{z.nombre}</li>
        ))}
      </ul>
    </div>
  );
}
