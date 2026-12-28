import { sucursales, HORARIO, waLink, SALUDO } from '../data/empresa';

export default function Sucursales() {
  return (
    <div className="sucursales">
      {sucursales.map((s) => (
        <article key={s.id}>
          <div className={`suc-foto ${s.foto ? '' : 'suc-iso'}`}>
            {s.foto ? <img src={s.foto} alt={s.alt} loading="lazy" /> : <span className="iso" aria-hidden="true" />}
          </div>
          <h3>{s.nombre}</h3>
          <p>{s.direccion}</p>
          <dl>
            <div><dt>Horario</dt><dd>{HORARIO}</dd></div>
            <div><dt>Teléfono</dt><dd><a href={`tel:${s.telefono.replace(/\s/g, '')}`}>{s.telefono}</a></dd></div>
            <div><dt>Correo</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
          </dl>
          <div className="suc-acc">
            <a className="btn btn-teal" href={s.mapa} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
            <a className="enlace" href={waLink(SALUDO)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </article>
      ))}
    </div>
  );
}
