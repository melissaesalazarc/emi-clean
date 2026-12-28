import { Link } from 'react-router-dom';
import Tanque from '../components/Tanque';
import Vidrio from '../components/Vidrio';
import Pasillo from '../components/Pasillo';
import marca1 from '../images/home/marca1.webp';
import marca2 from '../images/home/marca2.webp';
import marca3 from '../images/home/marca3.webp';
import marca4 from '../images/home/marca4.webp';
import marca5 from '../images/home/marca5.webp';
import marca6 from '../images/home/marca6.webp';

const marcas = [
  [marca1, 'Pinol'], [marca2, 'Fabuloso'], [marca3, 'Febreze'],
  [marca4, 'Cloralex'], [marca5, 'Zote'], [marca6, 'Axion'],
];

export default function Home() {
  return (
    <>
      <Tanque />
      <Vidrio />
      <Pasillo />
      <section className="marcas">
        <div className="marcas-t">
          <h2>También las marcas que ya usas</h2>
          <p>Junto a lo que fabricamos, surtimos las marcas de siempre para que compres todo en un solo lugar.</p>
          <Link className="enlace" to="/products?category=Productos%20de%20L%C3%ADnea">Ver productos de línea</Link>
        </div>
        <ul className="burbujas">
          {marcas.map(([src, n]) => (
            <li key={n}><span><img src={src} alt={n} loading="lazy" /></span></li>
          ))}
        </ul>
      </section>
    </>
  );
}
