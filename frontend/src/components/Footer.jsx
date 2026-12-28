import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { navegacion, sucursales, waLink, SALUDO, HORARIO } from '../data/empresa';

export default function Footer() {
  return (
    <footer className="pie">
      <svg className="pie-ola" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="o1" d="M0 70C180 0 330 6 520 60 720 118 880 128 1070 66 1220 18 1340 20 1440 56V160H0Z" />
        <path className="o2" d="M0 104C200 40 360 52 560 98 760 142 930 140 1110 92 1250 56 1360 60 1440 88V160H0Z" />
      </svg>
      <div className="pie-in">
        <div className="pie-cta">
          <p className="fuerte">¿Qué vas a dejar limpio?</p>
          <a className="btn btn-claro" href={waLink(SALUDO)} target="_blank" rel="noopener noreferrer">
            <FaWhatsapp aria-hidden="true" /> Cotizar por WhatsApp
          </a>
        </div>
        <div className="pie-suc">
          <span className="pie-logo" role="img" aria-label="Comercializadora Baemi Group" />
          {sucursales.map((s) => (
            <address key={s.id}>
              <strong>{s.nombre}</strong>
              <a href={s.mapa} target="_blank" rel="noopener noreferrer">{s.direccion}</a>
              <a href={`mailto:${s.email}`}>{s.email}</a>
            </address>
          ))}
          <nav aria-label="Pie de página">
            <strong>Sitio</strong>
            {navegacion.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
          </nav>
        </div>
        <div className="pie-fin">
          <p>© {new Date().getFullYear()} Baemi Group</p>
          <p>Abierto de {HORARIO}</p>
        </div>
      </div>
    </footer>
  );
}
