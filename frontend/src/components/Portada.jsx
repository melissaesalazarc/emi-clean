import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { montarTrapeador } from '../lib/trapeador3d';
import { esAcostado, esMovil } from '../lib/pantalla';
import { SALUDO, sucursales, waLink } from '../data/empresa';
import { productos } from '../data/productosData';

const MODELO = '/modelos/trapeador.bin';
const categorias = new Set(productos.map((p) => p.categoria)).size;

// Cada dato señala un punto del trapeador (coordenadas del modelo)
const datos = [
  { id: 'a', cifra: productos.length, texto: 'productos', punto: [0.24, 1.02, 0.1] },
  { id: 'b', cifra: categorias, texto: 'categorías', punto: [0.62, -0.1, 0.3] },
  { id: 'c', cifra: sucursales.length, texto: 'sucursales', punto: [-0.6, 0.1, 0.3] },
];

// Escala y lugar del trapeador según la pantalla
const encuadre = (w, h, z) => {
  if (esMovil()) {
    // Cabe entre el título y el texto aunque la pantalla sea bajita
    const techo = z.querySelector('h1').offsetTop + z.querySelector('h1').offsetHeight * 0.86;
    const piso = z.querySelector('.portada-texto').offsetTop - 14;
    const ppu = Math.min((h - 66) * 0.168, w * 0.33, (piso - techo) / 3.25);
    return { ppu, cx: w * 0.5, cy: Math.min(66 + (h - 66) * (w > 560 ? 0.56 : 0.505), piso - ppu * 1.37), palo: 1.8, vaiven: 0.3, incl: -0.09 };
  }
  if (esAcostado()) {
    const ppu = (h - 78) / 3.3;
    return { ppu, cx: w * 0.76, cy: h - 12 - ppu * 1.37, palo: 1.8, vaiven: 0.2, incl: -0.05 };
  }
  return { ppu: Math.min((h - 76) * 0.292, w * 0.17), cx: w / 2, cy: 76 + (h - 76) * 0.6, palo: 5, vaiven: 0.13, incl: 0 };
};

export default function Portada() {
  const quieto = useReducedMotion();
  const zona = useRef(null);
  const lienzo = useRef(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const corta = new AbortController();
    let soltar = () => {};
    const z = zona.current;
    const etiquetas = datos.map((d) => ({ ...d, el: z.querySelector(`[data-dato=${d.id}]`), linea: z.querySelector(`[data-linea=${d.id}]`) }));
    const alCuadro = (proyecta) => {
      if (esMovil() || esAcostado()) return;
      etiquetas.forEach(({ el, linea, punto }) => {
        const [x, y] = proyecta(...punto);
        const izq = el.offsetLeft + el.offsetWidth < x;
        const ex = izq ? el.offsetLeft + el.offsetWidth + 14 : el.offsetLeft - 14;
        const ey = el.offsetTop + el.offsetHeight / 2;
        linea.setAttribute('points', `${ex},${ey} ${ex + (izq ? 34 : -34)},${ey} ${x.toFixed(1)},${y.toFixed(1)}`);
      });
    };
    montarTrapeador(lienzo.current, { url: MODELO, quieto, encuadre: (w, h) => encuadre(w, h, z), alCuadro, senal: corta.signal })
      .then((fin) => { if (corta.signal.aborted) fin(); else { soltar = fin; setListo(true); } })
      .catch((e) => console.error('Trapeador 3D:', e));
    return () => { corta.abort(); soltar(); };
  }, [quieto]);

  return (
    <section ref={zona} className={`portada ${listo ? 'montada' : ''}`} data-portada>
      <h1><span><i>Todo para</i></span> <span><i>la limpieza</i></span></h1>
      <canvas ref={lienzo} role="img" aria-label="Trapeador en 3D impreso en puntos que se mece con el cursor" />
      <svg className="portada-lineas" aria-hidden="true">
        {datos.map((d) => <polyline key={d.id} data-linea={d.id} />)}
      </svg>
      <ul className="portada-datos">
        {datos.map((d) => <li key={d.id} data-dato={d.id}><b>{d.cifra}</b> {d.texto}</li>)}
      </ul>
      <div className="portada-texto">
        <p>Fabricamos y surtimos productos de limpieza para tu casa, tu negocio y tu auto, en Saltillo y Ciudad de México.</p>
        <div className="acciones">
          <Link className="btn btn-claro" to="/products">Ver productos</Link>
          <a className="enlace" href={waLink(SALUDO)} target="_blank" rel="noopener noreferrer">Cotizar por WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
