import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FaWhatsapp, FaPause, FaPlay } from 'react-icons/fa';
import Liquido from './Liquido';
import { liquidos, waLink } from '../data/empresa';

const CADA = 6500;

export default function Tanque() {
  const quieto = useReducedMotion();
  const [i, setI] = useState(0);
  const [corre, setCorre] = useState(!quieto);
  const seccion = useRef(null);
  const actual = liquidos[i];

  const mx = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 14 });
  const giro = useTransform(sx, [-1, 1], [-7, 7]);
  const mueve = useTransform(sx, [-1, 1], [-26, 26]);
  const contra = useTransform(sx, [-1, 1], [18, -18]);

  useEffect(() => {
    liquidos.forEach((l) => { new Image().src = `/images/hero/${l.id}.webp`; });
  }, []);

  useEffect(() => {
    if (!corre) return undefined;
    const id = setInterval(() => {
      const r = seccion.current?.getBoundingClientRect();
      if (!document.hidden && r && r.bottom > 200) setI((x) => (x + 1) % liquidos.length);
    }, CADA);
    return () => clearInterval(id);
  }, [corre]);

  const elegir = (n) => {
    setI(n);
    setCorre(false);
  };

  return (
    <section
      ref={seccion}
      className="tanque"
      style={{ '--tinta': actual.tinta, '--fondo': actual.fondo, '--luz': actual.luz }}
      onPointerMove={(e) => mx.set((e.clientX / window.innerWidth) * 2 - 1)}
    >
      <Liquido color={actual} nivel={0.83} />

      <motion.div className="palabra" aria-hidden="true" style={{ x: contra }}>
        <AnimatePresence initial={false}>
          <motion.span key={actual.id} exit={{ opacity: 0, y: -60, transition: { duration: 0.35 } }}>
            {[...actual.palabra].map((l, n) => (
              <motion.span
                key={n}
                initial={{ y: '70%', opacity: 0, rotate: 8 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 90, damping: 13, delay: 0.25 + n * 0.05 }}
              >
                {l}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      <motion.div className="botella" style={{ rotate: giro, x: mueve }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={actual.id}
            className="botella-cae"
            initial={{ y: '-125%', rotate: -16 }}
            animate={{ y: 0, rotate: 0 }}
            exit={{ y: '125%', rotate: 14, transition: { duration: 0.6, ease: [0.6, 0, 0.9, 0.4] } }}
            transition={{ type: 'spring', stiffness: 58, damping: 11, delay: 0.18 }}
          >
            <img className="flota" src={`/images/hero/${actual.id}.webp`} alt={`Botella de ${actual.nombre} Baemi de 1 litro`} />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="tanque-texto">
        <h1>Fabricamos y comercializamos todo para la limpieza.</h1>
        <div className="acciones">
          <Link className="btn btn-tinta" to="/products">Ver productos</Link>
          <a
            className="btn btn-linea"
            href={waLink(`Hola, me interesa cotizar ${actual.nombre} con Baemi Group.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp aria-hidden="true" /> Cotizar
          </a>
        </div>
      </div>

      <div className="selector" role="group" aria-label="Elige un producto">
        {liquidos.map((l, n) => (
          <button key={l.id} type="button" aria-pressed={n === i} onClick={() => elegir(n)} style={{ '--punto': l.medio }}>
            <i aria-hidden="true" />
            <span>{l.nombre}</span>
          </button>
        ))}
        {!quieto && (
          <button type="button" className="pausa" onClick={() => setCorre((v) => !v)}>
            {corre ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
            <span>{corre ? 'Pausar' : 'Reproducir'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
