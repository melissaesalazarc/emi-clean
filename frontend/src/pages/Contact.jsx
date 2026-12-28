import { useEffect, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { useMotionValue, useReducedMotion } from 'framer-motion';
import Cabecera from '../components/Cabecera';
import Figura from '../components/Figura';
import Titulo from '../components/Titulo';
import { CUBETA } from '../lib/modelos';
import Sucursales from '../components/Sucursales';
import { waLink, SALUDO, HORARIO } from '../data/empresa';
import { esMovil } from '../lib/pantalla';

const MODELO = '/modelos/atomizador.bin';
const encuadre = (w, h) => (!esMovil()
  ? { ppu: Math.min((h - 76) * 0.3, w * 0.2), cx: w * 0.8, cy: 76 + (h - 76) * 0.6 }
  : { ppu: Math.min(w * 0.27, 112), cx: w * 0.62, cy: h - 142 });

const encuadreCubeta = (w, h) => {
  const ppu = Math.min(h * 0.185, w * 0.25, (h - 150) * 0.27);
  return { ppu, cx: w * 0.56, cy: h - ppu * 1.62 };
};

const VACIO = { name: '', email: '', phone: '', message: '' };

export default function Contact() {
  const [datos, setDatos] = useState(VACIO);
  const quieto = useReducedMotion();
  const [estado, setEstado] = useState('listo');

  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setEstado('enviando');
    try {
      // Firebase se descarga sólo cuando alguien manda el formulario
      const [{ db }, { collection, addDoc }] = await Promise.all([
        import('../firebase/firebaseConfig'),
        import('firebase/firestore'),
      ]);
      await addDoc(collection(db, 'contacts'), datos);
      setDatos(VACIO);
      setEstado('enviado');
    } catch (err) {
      console.error('Error al enviar:', err);
      setEstado('error');
    }
  };

  // La cubeta se llena con cada dato obligatorio
  const lleno = useMotionValue(0);
  const llenos = ['name', 'email', 'message'].filter((k) => datos[k].trim()).length;
  useEffect(() => { lleno.set(estado === 'enviado' ? 1 : llenos / 3); }, [lleno, llenos, estado]);

  const campo = (name, label, props = {}) => (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      {props.rows
        ? <textarea id={name} name={name} value={datos[name]} onChange={cambiar} {...props} />
        : <input id={name} name={name} value={datos[name]} onChange={cambiar} {...props} />}
    </div>
  );

  return (
    <>
      <Cabecera titulo="Cuéntanos qué hay que limpiar" figura="atomizador" url={MODELO} encuadre={encuadre} etiqueta="Atomizador en 3D impreso en puntos que rocía">
        <p>La vía más rápida es WhatsApp. Si prefieres, déjanos tus datos y te buscamos.</p>
        <div className="acciones">
          <a className="btn btn-claro" href={waLink(SALUDO)} target="_blank" rel="noopener noreferrer">
            <FaWhatsapp aria-hidden="true" /> Escribir por WhatsApp
          </a>
          <button type="button" className="enlace" onClick={() => { document.getElementById('name')?.focus({ preventScroll: true }); document.querySelector('.contacto').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); }}>Dejar mis datos</button>
        </div>
      </Cabecera>
      <section className="contacto">
        <div className="contacto-panel">
          <Figura figura="cubeta" url={CUBETA} encuadre={encuadreCubeta} avance={lleno} etiqueta="Cubeta en puntos que se llena con cada dato que escribes" />
          <Titulo>Déjanos tus datos</Titulo>
          <p>Nuestras sucursales abren de {HORARIO}.</p>
        </div>
        <div className="etiqueta">
          {estado === 'enviado' ? (
            <div className="gracias" role="status">
              <p className="fuerte">Listo</p>
              <p>Recibimos tu mensaje. Te contactamos pronto.</p>
              <button type="button" className="enlace" onClick={() => setEstado('listo')}>Enviar otro mensaje</button>
            </div>
          ) : (
            <form onSubmit={enviar}>
              {campo('name', 'Nombre', { required: true, autoComplete: 'name' })}
              {campo('email', 'Correo', { type: 'email', required: true, autoComplete: 'email' })}
              {campo('phone', 'Teléfono (opcional)', { type: 'tel', autoComplete: 'tel' })}
              {campo('message', '¿Qué necesitas?', { rows: 4, required: true })}
              {estado === 'error' && (
                <p className="error" role="alert">No se pudo enviar. Revisa tu conexión e intenta de nuevo, o escríbenos por WhatsApp.</p>
              )}
              <button className="btn btn-teal" disabled={estado === 'enviando'}>
                {estado === 'enviando' ? 'Enviando…' : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>
      </section>
      <section className="cierre">
        <Titulo>O ven a vernos</Titulo>
        <Sucursales />
      </section>
    </>
  );
}
