import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TITULOS = {
  '/': 'Baemi Group | Productos de limpieza en Saltillo y CDMX',
  '/about': 'Nosotros | Baemi Group',
  '/products': 'Productos | Baemi Group',
  '/services': 'Servicios | Baemi Group',
  '/contact': 'Contacto | Baemi Group',
};

export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = TITULOS[pathname] ?? TITULOS['/'];
  }, [pathname]);
  return null;
}
