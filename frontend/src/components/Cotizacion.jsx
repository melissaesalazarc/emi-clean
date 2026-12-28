import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { useCotizacion } from '../lib/cotizacion';
import { waLink } from '../data/empresa';

export default function Cotizacion() {
  const { items, abierto, setAbierto, cantidad, alternar, vaciar } = useCotizacion();
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  const mensaje = [
    'Hola, me interesa cotizar estos productos con Baemi Group:',
    ...items.map((i) => `• ${i.cantidad} x ${i.nombre}`),
  ].join('\n');

  return (
    <dialog
      ref={ref}
      className="lista"
      aria-labelledby="lista-t"
      onClose={() => setAbierto(false)}
      onClick={(e) => e.target === ref.current && setAbierto(false)}
    >
      <div className="lista-caja">
        <div className="lista-top">
          <h2 id="lista-t">Tu lista</h2>
          <button type="button" className="cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar lista">×</button>
        </div>
        {items.length === 0 ? (
          <div className="lista-vacia">
            <p>Agrega productos del catálogo y mándanos todo en un solo mensaje.</p>
            <Link to="/products" className="btn btn-teal" onClick={() => setAbierto(false)}>Ver productos</Link>
          </div>
        ) : (
          <>
            <ul>
              {items.map((i) => (
                <li key={i.id}>
                  <span>{i.nombre}</span>
                  <div className="paso">
                    <button type="button" onClick={() => cantidad(i.id, i.cantidad - 1)} disabled={i.cantidad === 1} aria-label={`Quitar uno de ${i.nombre}`}>−</button>
                    <b aria-live="polite">{i.cantidad}</b>
                    <button type="button" onClick={() => cantidad(i.id, i.cantidad + 1)} aria-label={`Agregar uno de ${i.nombre}`}>+</button>
                  </div>
                  <button type="button" className="quitar" onClick={() => alternar(i)}>Quitar</button>
                </li>
              ))}
            </ul>
            <a className="btn btn-teal" href={waLink(mensaje)} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp aria-hidden="true" /> Cotizar por WhatsApp
            </a>
            <button type="button" className="vaciar" onClick={vaciar}>Vaciar lista</button>
          </>
        )}
      </div>
    </dialog>
  );
}
