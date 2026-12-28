import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import Portada from '../components/Portada';
import Titulo from '../components/Titulo';
import Vaho from '../components/Vaho';
import { destacados } from '../data/empresa';
import { productos } from '../data/productosData';
import { entra } from '../lib/entra';
import marca1 from '../images/home/marca1.webp';
import marca2 from '../images/home/marca2.webp';
import marca3 from '../images/home/marca3.webp';
import marca4 from '../images/home/marca4.webp';
import marca5 from '../images/home/marca5.webp';
import marca6 from '../images/home/marca6.webp';
import marca7 from '../images/home/marca7.webp';

const hacemos = [
  ['Fabricamos', 'Químicos de limpieza para autos, hogar, industria, hoteles y restaurantes.'],
  ['Distribuimos', 'Jarcería específica para cada área de trabajo.'],
  ['Instalamos', 'El equipo que necesitas para tenerlo todo a la mano.'],
  ['Limpiamos', 'Tus espacios, con servicio propio.'],
];
const marcas = [
  ['Pinol', marca1], ['Fabuloso', marca2], ['Febreze', marca3], ['Cloralex', marca4],
  ['Zote', marca5], ['Axion', marca6], ['Y más marcas: Lysol, Ajax, Glade y Mr. Músculo', marca7],
];
const cuantos = (c) => productos.filter((p) => p.categoria === c).length;

/** Avance de 0 a 1 mientras el elemento cruza la pantalla, suavizado. */
function useCruce(ref, offset = ['start end', 'end start']) {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
}

function Mural() {
  const quieto = useReducedMotion();
  const ref = useRef(null);
  const v = useCruce(ref, ['start end', 'start 0.25']);
  const clipPath = useTransform(v, (k) => `inset(${(1 - k) * 12}% ${(1 - k) * 14}% 0% ${(1 - k) * 14}%)`);
  return <motion.div ref={ref} className="mural-abre" style={quieto ? undefined : { clipPath }}><Vaho /></motion.div>;
}

function Pieza({ d, n }) {
  const quieto = useReducedMotion();
  const ref = useRef(null);
  const v = useCruce(ref);
  const y = useTransform(v, [0, 1], [36 + n * 10, -36 - n * 10]);
  return (
    <motion.li {...entra(n)} style={{ '--c': d.color }}>
      <Link ref={ref} to={`/products?category=${encodeURIComponent(d.categoria)}`}>
        <span className="surtido-foto">
          <motion.span style={quieto ? undefined : { y }}><img src={`/images/pasillo/${d.pieza}.webp`} alt="" loading="lazy" /></motion.span>
        </span>
        <h3>{d.nombre}</h3>
        <p>{cuantos(d.categoria)} productos</p>
      </Link>
    </motion.li>
  );
}

function Marcas() {
  return (
    <section className="linea">
      <div className="linea-t">
        <Titulo>También las marcas que ya usas</Titulo>
        <Link className="enlace" to="/products?category=Productos%20de%20L%C3%ADnea">Ver productos de línea</Link>
      </div>
      <ul>
        {marcas.map(([nombre, foto], n) => (
          <motion.li key={nombre} {...entra(n % 4)}>
            <img src={foto} alt={nombre} width="500" height="500" loading="lazy" />
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Portada />

      <section className="hace">
        <div className="hace-in">
          <Titulo>Qué hacemos</Titulo>
          <dl>
            {hacemos.map(([v, d], n) => (
              <motion.div key={v} {...entra(n)}><dt>{v}</dt><dd>{d}</dd></motion.div>
            ))}
          </dl>
        </div>
        <Mural />
      </section>

      <section className="surtido">
        <Titulo>Encuentra lo que te falta</Titulo>
        <div className="surtido-todo"><Link className="enlace" to="/products">Ver las 22 categorías</Link></div>
        <ul>{destacados.map((d, n) => <Pieza key={d.categoria} d={d} n={n} />)}</ul>
      </section>

      <Marcas />
    </>
  );
}
