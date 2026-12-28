import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { pasillo } from '../data/empresa';
import { productos } from '../data/productosData';

const cuantos = (c) => productos.filter((p) => p.categoria === c).length;

export default function Pasillo() {
  const quieto = useReducedMotion();
  const zona = useRef(null);
  const riel = useRef(null);
  const [tramo, setTramo] = useState(0);

  useEffect(() => {
    const medir = () => {
      const fijo = matchMedia('(min-width: 900px) and (pointer: fine)').matches && !quieto;
      setTramo(fijo ? riel.current.scrollWidth - window.innerWidth : 0);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(riel.current);
    window.addEventListener('resize', medir);
    return () => { ro.disconnect(); window.removeEventListener('resize', medir); };
  }, [quieto]);

  const { scrollYProgress } = useScroll({ target: zona, offset: ['start start', 'end end'] });
  const crudo = useTransform(scrollYProgress, [0, 1], [0, -tramo]);
  const x = useSpring(crudo, { stiffness: 220, damping: 40, mass: 0.4 });

  return (
    <section
      ref={zona}
      className={`pasillo ${tramo ? 'fijo' : ''}`}
      style={tramo ? { height: `calc(100svh + ${tramo}px)` } : undefined}
      aria-labelledby="pasillo-t"
    >
      <div className="pasillo-vista">
        <motion.div ref={riel} className="riel" style={tramo ? { x } : undefined}>
          <div className="bahia bahia-intro">
            <h2 id="pasillo-t">Recorre<br />el pasillo</h2>
            <p>{productos.length} productos en 22 categorías. Toca un anaquel para ver todo lo que hay.</p>
          </div>
          {pasillo.map((b) => (
            <Link
              key={b.categoria}
              className="bahia"
              style={{ '--c': b.color }}
              to={`/products?category=${encodeURIComponent(b.categoria)}`}
            >
              <h3>{b.categoria}</h3>
              <div className="anaquel">
                {b.piezas.map((p) => <img key={p} src={`/images/pasillo/${p}.webp`} alt="" loading="lazy" />)}
              </div>
              <div className="repisa"><span>{cuantos(b.categoria)} productos</span><span>Ver anaquel</span></div>
            </Link>
          ))}
          <Link className="bahia bahia-fin" to="/products">
            <span className="bodoni">Y mucho más</span>
            <span className="btn btn-claro">Ver las 22 categorías</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
