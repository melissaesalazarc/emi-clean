export const WHATSAPP = '5218444059196';
export const waLink = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

export const SALUDO = 'Hola, me interesa cotizar productos de limpieza con Baemi Group.';

export const navegacion = [
  { to: '/products', label: 'Productos' },
  { to: '/services', label: 'Servicios' },
  { to: '/about', label: 'Nosotros' },
  { to: '/contact', label: 'Contacto' },
];

export const sucursales = [
  {
    id: 'republica',
    nombre: 'Saltillo República',
    direccion: 'Quintana Roo 931, República Oriente, 25280 Saltillo, Coah.',
    telefono: '+52 1 844 405 9196',
    email: 'baemi.group@gmail.com',
    mapa: 'https://maps.app.goo.gl/Gd4wDdzRhzqfxN417',
    foto: '/images/about/brep.webp',
    alt: 'Fachada de la sucursal República de Baemi en Saltillo',
  },
  {
    id: 'tulipanes',
    nombre: 'Saltillo Tulipanes',
    direccion: 'Local 16, Plaza Tulipanes (Blvd. Eulalio Gutiérrez y Av. Don Juan Saade Murra), Saltillo, Coah.',
    telefono: '+52 1 844 405 9196',
    email: 'baemi.group@gmail.com',
    mapa: 'https://maps.app.goo.gl/kZrFNnKCrTcmpWE28',
    foto: '/images/about/mural.webp',
    alt: 'Mural de olas con el nombre de Baemi Group en la sucursal Tulipanes',
  },
  {
    id: 'cdmx',
    nombre: 'Ciudad de México',
    direccion: 'Calle 22-A no. 77, Santa Rosa, Alcaldía Gustavo A. Madero, CDMX',
    telefono: '+52 1 844 405 9196',
    email: 'baemi.mx@gmail.com',
    mapa: 'https://maps.app.goo.gl/AkAPtBeXzxM2eD4Z9',
    foto: null,
  },
];

export const HORARIO = '9:00 a 18:00';

// Una pieza por categoría para el inicio
export const destacados = [
  { categoria: 'Trapeadores', color: '#bfe3de', nombre: 'Trapeadores', pieza: 't_magitel' },
  { categoria: 'Escobas', color: '#bcd9ee', nombre: 'Escobas', pieza: 'e_premium' },
  { categoria: 'Recogedores, Cubetas y Más', color: '#ffe08a', nombre: 'Cubetas y más', pieza: 'cubeta20' },
  { categoria: 'Cepillos', color: '#d3ecc4', nombre: 'Cepillos', pieza: 'c_plancha_italianaG' },
];
