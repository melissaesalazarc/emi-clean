import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import MuralPuntos from '../components/MuralPuntos';
import Sucursales from '../components/Sucursales';
import Titulo from '../components/Titulo';
import { entra } from '../lib/entra';

const valores = [
  ['Sostenibilidad', 'Productos ecológicos que reducen el impacto ambiental.'],
  ['Excelencia', 'Calidad en cada uno de nuestros productos.'],
  ['Compromiso', 'Relaciones a largo plazo basadas en la confianza.'],
];

const MISION = 'Ofrecemos soluciones integrales de limpieza y mantenimiento. Somos aliados de nuestros clientes para conservar sus bienes, activos e instalaciones, con excelencia, confiabilidad y cumplimiento.';

function Palabra({ progreso, rango, children }) {
  const opacity = useTransform(progreso, rango, [0.35, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

export default function About() {
  const mision = useRef(null);
  const { scrollYProgress: pm } = useScroll({ target: mision, offset: ['start 0.85', 'end 0.55'] });
  const palabras = MISION.split(' ');

  return (
    <>
      <section className="nos-hero" data-portada>
        <h1>Hechos de agua y trabajo</h1>
        <svg width="0" height="0" className="sr" aria-hidden="true">
          <clipPath id="ola-mural" clipPathUnits="objectBoundingBox">
            <path d="M0 .09C.14 .02 .28 .02 .44 .06S.76 .13 1 .02V1H0Z" />
          </clipPath>
        </svg>
        <MuralPuntos src="/images/about/mural.webp" alt="Mural de olas en azules con el letrero de Baemi Group, en la sucursal Tulipanes" />
      </section>

      <section className="hace">
        <div className="hace-in mision">
          <Titulo>Nuestra misión</Titulo>
          <p ref={mision}>
            {palabras.map((w, i) => (
              <Palabra key={i} progreso={pm} rango={[i / palabras.length, Math.min(1, (i + 4) / palabras.length)]}>{w}</Palabra>
            ))}
          </p>
          <dl>
            {valores.map(([t, d], n) => <motion.div key={t} {...entra(n)}><dt>{t}</dt><dd>{d}</dd></motion.div>)}
          </dl>
        </div>
      </section>

      <section className="cierre">
        <Titulo>Pásale a cualquiera de nuestras sucursales</Titulo>
        <Sucursales />
      </section>
    </>
  );
}
