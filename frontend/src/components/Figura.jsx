import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { montarFigura } from '../lib/figura3d';

/** Lienzo con una figura en puntos. `avance` (MotionValue opcional) llena la cubeta. */
export default function Figura({ figura, url, encuadre, avance, etiqueta }) {
  const quieto = useReducedMotion();
  const lienzo = useRef(null);

  useEffect(() => {
    const corta = new AbortController();
    const vivo = { current: avance?.get() ?? 0 };
    let f = null;
    const deja = avance?.on('change', (v) => { vivo.current = v; if (quieto) f?.pintar(); });
    montarFigura(lienzo.current, { figura, url, quieto, encuadre, vivo, senal: corta.signal })
      .then((r) => { if (corta.signal.aborted) r.soltar(); else f = r; })
      .catch((e) => console.error('Figura 3D:', e));
    return () => { corta.abort(); deja?.(); f?.soltar(); };
  }, [figura, url, encuadre, avance, quieto]);

  return <canvas ref={lienzo} className="figura" role="img" aria-label={etiqueta} />;
}
