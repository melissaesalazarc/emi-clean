import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { navegacion } from '../data/empresa';
import { useCotizacion } from '../lib/cotizacion';

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const { items, setAbierto: abrirLista } = useCotizacion();

  useEffect(() => setAbierto(false), [pathname]);

  // Todas las páginas abren sobre teal: ahí el menú toma ese color
  const [oscura, setOscura] = useState(true);
  const [bajo, setBajo] = useState(false);
  useEffect(() => {
    const ver = () => {
      setBajo(window.scrollY > 12);
      const p = document.querySelector('[data-portada]');
      setOscura((!p || p.getBoundingClientRect().bottom > 80));
    };
    ver();
    window.addEventListener('scroll', ver, { passive: true });
    return () => window.removeEventListener('scroll', ver);
  }, [pathname]);

  useEffect(() => {
    if (!abierto) return undefined;
    const tecla = (e) => e.key === 'Escape' && setAbierto(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  return (
    <header className={`nav ${oscura && !abierto ? 'nav-oscura' : ''} ${bajo ? 'nav-bajo' : ''}`}>
      <div className="nav-fila">
        <Link to="/" className="marca" aria-label="Baemi Group, inicio">
          <img src="/favicon.svg" alt="" width="44" height="44" />
          <span><small>Comercializadora</small>BAEMI GROUP</span>
        </Link>
        <nav className="nav-links" aria-label="Principal">
          {navegacion.map((l) => (
            <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
          ))}
        </nav>
        <button type="button" className="nav-lista" onClick={() => abrirLista(true)}>
          <span><span className="mi">Mi </span>lista</span>
          <span className="cuenta" key={items.length} aria-label={`${items.length} ${items.length === 1 ? 'producto' : 'productos'}`}>{items.length}</span>
        </button>
        <button
          type="button"
          className={`hamb ${abierto ? 'on' : ''}`}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((v) => !v)}
        >
          <i /><i />
        </button>
      </div>
      <nav id="menu-movil" className={`menu ${abierto ? 'on' : ''}`} inert={!abierto} aria-label="Menú">
        {[{ to: '/', label: 'Inicio' }, ...navegacion].map((l) => (
          <NavLink key={l.to} to={l.to} end>{l.label}</NavLink>
        ))}
      </nav>
    </header>
  );
}
