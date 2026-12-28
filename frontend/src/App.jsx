import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Home from './pages/Home';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cotizacion from './components/Cotizacion';
import ScrollToTop from './components/ScrollToTop';
import { CotizacionProvider } from './lib/cotizacion';

const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Products = lazy(() => import('./pages/Products'));
const Services = lazy(() => import('./pages/Services'));

/** Ola de color que se retira al cambiar de página. */
function Marea() {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="marea" aria-hidden="true">
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none">
        <path d="M0 0H1440V70C1260 150 1110 160 930 96 720 22 560 22 380 92 240 146 110 140 0 80Z" />
      </svg>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CotizacionProvider>
        <BrowserRouter>
          <a className="saltar" href="#contenido">Saltar al contenido</a>
          <ScrollToTop />
          <Navbar />
          <main id="contenido" tabIndex={-1}>
            <Suspense fallback={<div className="cargando" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/products" element={<Products />} />
                <Route path="/services" element={<Services />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <Cotizacion />
          <Marea />
        </BrowserRouter>
      </CotizacionProvider>
    </MotionConfig>
  );
}
