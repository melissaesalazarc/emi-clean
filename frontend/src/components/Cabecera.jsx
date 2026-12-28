import Figura from './Figura';

/** Arranque de las páginas internas: campo teal, título y una herramienta en puntos. */
export default function Cabecera({ titulo, children, className = '', ...figura }) {
  return (
    <section className={`cabecera ${className}`} data-portada>
      <Figura {...figura} />
      <div className="cabecera-t">
        <h1>{titulo}</h1>
        {children}
      </div>
    </section>
  );
}
