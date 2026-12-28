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

// Los colores salen del líquido de cada botella.
// tinta: color del texto que se lee sobre ese líquido.
export const liquidos = [
  { id: 'autoSB', palabra: 'Espuma', nombre: 'Auto Shampoo', categoria: 'Lavado Automotriz', luz: '#9d8fe0', medio: '#5b49b4', fondo: '#2b1f70', tinta: '#ffffff' },
  { id: 'LavatrastesB', palabra: 'Trastes', nombre: 'Lavatrastes', categoria: 'Líquidos para el Hogar', luz: '#6fd35c', medio: '#1f8a2c', fondo: '#0b4a1c', tinta: '#ffffff' },
  { id: 'shampooManosB', palabra: 'Manos', nombre: 'Shampoo para Manos', categoria: 'Líquidos para el Hogar', luz: '#ff7a5c', medio: '#cf2a1b', fondo: '#7a0d10', tinta: '#ffffff' },
  { id: 'abrillantadorB', palabra: 'Brillo', nombre: 'Abrillantador para Llantas', categoria: 'Lavado Automotriz', luz: '#4f9bf0', medio: '#0f4fb8', fondo: '#06246b', tinta: '#ffffff' },
  { id: 'AromatizanteB', palabra: 'Aroma', nombre: 'Aromatizante', categoria: 'Líquidos para el Hogar', luz: '#ffe978', medio: '#f5cb1f', fondo: '#dba400', tinta: '#2c2100' },
  { id: 'suavizanteB', palabra: 'Suave', nombre: 'Suavizante', categoria: 'Líquidos para el Hogar', luz: '#fbf8d6', medio: '#eee8a8', fondo: '#d8cf7c', tinta: '#0b3f45' },
];

export const pasillo = [
  { categoria: 'Trapeadores', color: '#cfeae6', piezas: ['t_microfirba', 't_pabilo30', 't_magitel'] },
  { categoria: 'Escobas', color: '#fbe9a4', piezas: ['e_penolera', 'e_premium', 'e_cepillo'] },
  { categoria: 'Recogedores, Cubetas y Más', color: '#f8d2c9', piezas: ['r_economico', 'cubeta20', 'plumero'] },
  { categoria: 'Cepillos', color: '#d5edc6', piezas: ['c_plancha_italianaG', 'c_manualitoG', 'c_plancha_italiana'] },
  { categoria: 'Papel y Despachadores', color: '#cfe0f5', piezas: ['toalla_scott', 'DP_jumbo', 'toalla_rolloB'] },
  { categoria: 'Botes, Cestos y Más', color: '#e0d9f5', piezas: ['cesto_ropa', 'bote_colores', 'bote12'] },
  { categoria: 'Equipo de Seguridad', color: '#fbdfb8', piezas: ['chaleco', 'orejeras', 'calzdo'] },
];
