import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Cabecera from '../components/Cabecera';
import { categorias, productos } from '../data/productosData';
import { useCotizacion } from '../lib/cotizacion';
import { waLink } from '../data/empresa';
import { esMovil } from '../lib/pantalla';

const POR_TANDA = 36;
const MODELO = '/modelos/cepillo.bin';
const encuadre = (w, h) => (!esMovil()
  ? { ppu: Math.min((h - 76) * 0.34, w * 0.118), cx: w * 0.76, cy: 76 + (h - 76) * 0.47 }
  : { ppu: Math.min(w * 0.17, 74), cx: w * 0.63, cy: h - 102 });

// Permite encontrar "jarceria" aunque el producto diga "Jarcería"
const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const indice = productos.map((p) => ({ ...p, texto: plano(`${p.nombre} ${p.categoria}`) }));
const cuenta = productos.reduce((o, p) => ({ ...o, [p.categoria]: (o[p.categoria] ?? 0) + 1 }), {});

function Foto({ p }) {
  const [falla, setFalla] = useState(!p.imagen);
  if (falla) return <span className="sin-foto"><i className="iso" aria-hidden="true" />Foto pendiente</span>;
  return <img src={p.imagen} alt="" loading="lazy" decoding="async" width="400" height="400" onError={() => setFalla(true)} />;
}

export default function Products() {
  const [params, setParams] = useSearchParams();
  const pedida = params.get('category');
  const activa = categorias.some((c) => c.nombre === pedida) ? pedida : 'Todos';
  const [busca, setBusca] = useState('');
  const termino = useDeferredValue(busca);
  const [tope, setTope] = useState(POR_TANDA);
  const { tiene, alternar } = useCotizacion();
  const filtros = useRef(null);

  // En móvil los filtros son una tira: deja a la vista el activo
  useEffect(() => {
    const el = filtros.current;
    const on = el?.querySelector('[aria-pressed=true]');
    if (on) el.scrollTo({ left: on.offsetLeft - 20 });
  }, [activa]);

  useEffect(() => setTope(POR_TANDA), [activa, termino]);

  const lista = useMemo(() => {
    const partes = plano(termino).split(/\s+/).filter(Boolean);
    return indice.filter((p) =>
      (activa === 'Todos' || p.categoria === activa) && partes.every((t) => p.texto.includes(t)));
  }, [activa, termino]);

  const elegir = (nombre) => {
    setParams(nombre === 'Todos' ? {} : { category: nombre }, { preventScrollReset: true });
    const y = document.querySelector('.catalogo').offsetTop - 90;
    if (window.scrollY > y) window.scrollTo({ top: y });
  };

  return (
    <>
      <Cabecera className="cabecera-corta" titulo="¿Qué te hace falta?" figura="cepillo" url={MODELO} encuadre={encuadre} etiqueta="Cepillo en 3D impreso en puntos que talla">
        <div className="buscador">
          <label className="sr" htmlFor="buscar">Buscar productos</label>
          <input id="buscar" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Busca escoba, cloro, guantes…" autoComplete="off" />
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        </div>
      </Cabecera>

      <section className="catalogo">
        <nav ref={filtros} className="filtros" aria-label="Categorías">
          {categorias.map((c) => (
            <button key={c.id} type="button" aria-pressed={activa === c.nombre} onClick={() => elegir(c.nombre)}>
              {c.nombre}<small>{c.nombre === 'Todos' ? productos.length : cuenta[c.nombre] ?? 0}</small>
            </button>
          ))}
        </nav>
        <div>
          <div className="cat-top">
            <h2>{activa === 'Todos' ? 'Todo el catálogo' : activa}</h2>
            <p role="status">{lista.length} {lista.length === 1 ? 'producto' : 'productos'}</p>
          </div>
          {lista.length === 0 ? (
            <div className="nada">
              <p>No encontramos «{termino}» en esta categoría. Pregúntanos, quizá sí lo tenemos.</p>
              <a className="btn btn-teal" href={waLink(`Hola, busco este producto: ${termino}. ¿Lo manejan?`)} target="_blank" rel="noopener noreferrer">Preguntar por WhatsApp</a>
            </div>
          ) : (
            <ul className="productos">
              {lista.slice(0, tope).map((p) => {
                const en = tiene(p.id);
                return (
                  <li key={p.id}>
                    <div className="prod-foto"><Foto p={p} /></div>
                    <h3>{p.nombre}</h3>
                    <button type="button" className={`agregar ${en ? 'on' : ''}`} aria-pressed={en} onClick={() => alternar(p)} aria-label={`${en ? 'Quitar de' : 'Agregar a'} mi lista: ${p.nombre}`}>
                      {en ? 'En tu lista' : 'Agregar'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {lista.length > tope && (
            <button type="button" className="btn btn-teal mas" onClick={() => setTope((t) => t + POR_TANDA)}>
              Ver más ({lista.length - tope})
            </button>
          )}
        </div>
      </section>
    </>
  );
}
