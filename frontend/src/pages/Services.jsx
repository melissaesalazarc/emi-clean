import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll } from 'framer-motion';
import Figura from '../components/Figura';
import Mapa from '../components/Mapa';
import Titulo from '../components/Titulo';
import { SALUDO, waLink } from '../data/empresa';
import { entra } from '../lib/entra';
import { CUBETA } from '../lib/modelos';
import { esMovil } from '../lib/pantalla';

const encuadre = (w, h) => (!esMovil()
  ? { ppu: Math.min((h - 76) * 0.262, w * 0.17), cx: w * 0.735, cy: 76 + (h - 76) * 0.6 }
  : { ppu: Math.min((h - 60) * 0.252, w * 0.3), cx: w * 0.5, cy: 60 + (h - 60) * 0.62 });

const servicios = [
  ['Atención personalizada', 'Te asesoramos para elegir el producto correcto según lo que vas a limpiar.', <a key="a" className="enlace" href={waLink(SALUDO)} target="_blank" rel="noopener noreferrer">Pedir asesoría</a>],
  ['Cotización rápida', 'Respuesta ágil, con transparencia y precios competitivos. Arma tu lista y mándala por WhatsApp.', <Link key="b" className="enlace" to="/products">Armar mi lista</Link>],
  ['Entrega inmediata', 'Logística eficiente para que nunca te quedes sin producto.'],
  ['Cobertura regional', 'Atendemos Monterrey, Saltillo y Ciudad de México, con disponibilidad en cada zona.'],
];

export default function Services() {
  const escena = useRef(null);
  const { scrollYProgress } = useScroll({ target: escena, offset: ['start start', 'end end'] });

  return (
    <>
      <section ref={escena} className="escena" data-portada>
        <div className="escena-carril"><div className="escena-fija">
          <Figura figura="cubeta" url={CUBETA} encuadre={encuadre} avance={scrollYProgress} etiqueta="Cubeta en 3D impresa en puntos que se llena de agua y espuma al bajar" />
        </div></div>
        <div className="escena-textos">
          <header>
            <h1>Te surtimos, te asesoramos y te lo llevamos</h1>
          </header>
          {servicios.map(([t, d, accion]) => (
            <motion.article key={t} initial={{ opacity: 0.25 }} whileInView={{ opacity: 1 }} viewport={{ margin: '-30% 0px -25% 0px' }} transition={{ duration: 0.5 }}>
              <h2>{t}</h2>
              <p>{d}</p>
              {accion}
            </motion.article>
          ))}
        </div>
      </section>

      <section className="hace">
        <div className="hace-in">
          <Titulo>Por qué nos eligen</Titulo>
          <dl>
            <motion.div className="ochenta" {...entra(0)}>
              <dt><b>+80%</b> de nuestros clientes vuelve a comprar</dt>
            </motion.div>
            <motion.div {...entra(1)}><dt>Calidad revisada</dt><dd>Nuestros productos pasan por controles para asegurar rendimiento y durabilidad.</dd></motion.div>
            <motion.div {...entra(2)}><dt>Enfoque ecológico</dt><dd>Desarrollamos fórmulas que combinan eficacia y sostenibilidad.</dd></motion.div>
          </dl>
        </div>
      </section>

      <section className="cierre cobertura">
        <div>
          <Titulo>Hasta dónde llegamos</Titulo>
          <p>¿Estás en otra zona? Escríbenos y lo vemos.</p>
          <Link className="btn btn-teal" to="/contact">Pregunta por tu zona</Link>
        </div>
        <Mapa />
      </section>
    </>
  );
}
