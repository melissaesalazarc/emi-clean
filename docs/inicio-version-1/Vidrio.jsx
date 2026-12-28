import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const QUEHACE = [
  ['Fabricamos', 'químicos de limpieza para autos, hogar, industria, hoteles y restaurantes.'],
  ['Distribuimos', 'jarcería específica para cada área de trabajo.'],
  ['Instalamos', 'el equipo que necesitas para tenerlo todo a la mano.'],
  ['Limpiamos', 'tus espacios, con servicio propio.'],
];

/** Espuma pintada una sola vez; después sólo se borra. */
function enjabonar(ctx, w, h) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, w, h);
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#e4f3f1');
  base.addColorStop(0.5, '#cfe8e6');
  base.addColorStop(1, '#eef7f4');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const total = Math.min(2600, Math.round((w * h) / 520));
  for (let n = 0; n < total; n += 1) {
    const r = 3 + Math.random() ** 3.2 * 46;
    const x = Math.random() * w;
    const y = Math.random() * h;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.55, 'rgba(236,248,247,.5)');
    g.addColorStop(0.88, 'rgba(150,204,206,.3)');
    g.addColorStop(1, 'rgba(255,255,255,.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
}

export default function Vidrio() {
  const quieto = useReducedMotion();
  const caja = useRef(null);
  const lienzo = useRef(null);
  const jalador = useRef(null);
  const api = useRef({});
  const [limpio, setLimpio] = useState(false);

  useEffect(() => {
    if (quieto) return undefined;
    const cv = lienzo.current;
    const cont = caja.current;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const S = { w: 0, h: 0, ult: null, gotas: [], raf: 0, demo: null, visto: false, fin: false, ang: 0, largo: 0, tactil: matchMedia('(pointer: coarse)').matches };

    const ancho = () => S.largo || Math.max(110, Math.min(210, S.w * 0.15));

    const pasar = (x, y) => {
      const a = S.ult ?? { x, y };
      const dx = x - a.x;
      const dy = y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        let dif = Math.atan2(dy, dx) - S.ang;
        // la hoja es simétrica: de regreso no tiene que dar la vuelta completa
        dif = Math.atan(Math.tan(dif));
        S.ang += dif * Math.min(0.35, d / 90);
      }
      const L = ancho();
      ctx.globalCompositeOperation = 'destination-out';
      const pasos = Math.max(1, Math.ceil(d / 5));
      for (let n = 1; n <= pasos; n += 1) {
        ctx.save();
        ctx.translate(a.x + (dx * n) / pasos, a.y + (dy * n) / pasos);
        ctx.rotate(S.ang);
        ctx.fillRect(-10, -L / 2, 20, L);
        ctx.restore();
      }
      if (d > 5 && Math.random() < 0.3 && S.gotas.length < 26) {
        const lado = Math.random() < 0.5 ? -1 : 1;
        S.gotas.push({
          x: x - Math.sin(S.ang) * (L / 2) * lado,
          y: y + Math.cos(S.ang) * (L / 2) * lado,
          v: 0.6 + Math.random() * 1.8, r: 2 + Math.random() * 4, vida: 50 + Math.random() * 130,
        });
      }
      S.ult = { x, y };
      if (jalador.current) {
        jalador.current.style.transform = `translate(${x}px,${y}px) rotate(${S.ang}rad)`;
        jalador.current.style.setProperty('--l', `${L}px`);
      }
    };

    const revisar = () => {
      const datos = ctx.getImageData(0, 0, S.w, S.h).data;
      let libres = 0;
      let suma = 0;
      for (let y = 10; y < S.h; y += 24) {
        for (let x = 10; x < S.w; x += 24) {
          suma += 1;
          if (datos[(y * S.w + x) * 4 + 3] < 40) libres += 1;
        }
      }
      if (libres / suma > 0.62) terminar();
    };

    const terminar = () => {
      if (S.fin) return;
      S.fin = true;
      S.demo = null;
      setLimpio(true);
    };

    // Cada pasada sigue un renglón real de texto
    const filas = () => {
      const top = cont.getBoundingClientRect().top;
      const todas = [...cont.querySelectorAll('dl > div')].map((el) => {
        const r = el.getBoundingClientRect();
        return { y: r.top - top + r.height / 2, h: r.height };
      });
      return S.tactil ? todas : todas.slice(0, 3);
    };
    const ruta = (k) => {
      const v = k * S.demo.filas.length;
      const n = Math.min(S.demo.filas.length - 1, Math.floor(v));
      const f = v - n;
      const e = f * f * (3 - 2 * f);
      return { x: S.w * (-0.12 + (n % 2 === 0 ? e : 1 - e) * 1.24), y: S.demo.filas[n].y + Math.sin(f * 6) * 6, n };
    };

    const cuadro = (ahora) => {
      S.raf = 0;
      if (S.demo) {
        const d = S.demo;
        d.t0 ??= ahora;
        const meta = Math.min(1, (ahora - d.t0) / (850 * d.filas.length));
        // en equipos lentos se recorre la ruta en tramos cortos, no de un salto
        while (d.k < meta) {
          d.k = Math.min(meta, d.k + 0.006);
          const p = ruta(d.k);
          if (p.n !== d.n) { S.ult = null; S.ang = 0; d.n = p.n; }
          S.largo = d.filas[p.n].h * 1.55;
          pasar(p.x, p.y);
        }
        if (meta === 1) {
          S.demo = null;
          S.ult = null;
          S.largo = 0;
          cont.classList.remove('demo');
          if (S.tactil) terminar();
        }
      }
      ctx.globalCompositeOperation = 'destination-out';
      S.gotas = S.gotas.filter((g) => {
        g.y += g.v;
        g.vida -= 1;
        ctx.beginPath();
        ctx.arc(g.x + Math.sin(g.y * 0.05) * 1.5, g.y, g.r, 0, 7);
        ctx.fill();
        return g.vida > 0 && g.y < S.h;
      });
      if ((S.demo || S.gotas.length) && !S.fin) S.raf = requestAnimationFrame(cuadro);
    };
    const animar = () => { if (!S.raf) S.raf = requestAnimationFrame(cuadro); };

    const medir = () => {
      const w = cont.clientWidth;
      const h = cont.clientHeight;
      if (w === S.w && Math.abs(h - S.h) < 120) return;
      S.w = w; S.h = h;
      cv.width = w; cv.height = h;
      S.ult = null;
      if (!S.fin) enjabonar(ctx, w, h);
    };
    const ro = new ResizeObserver(medir);
    ro.observe(cont);
    medir();

    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio > 0.45 && !S.visto) {
        S.visto = true;
        S.demo = { filas: filas(), k: 0, n: 0 };
        cont.classList.add('demo');
        animar();
      }
    }, { threshold: [0, 0.45, 0.6] });
    io.observe(cont);

    const punto = (e) => {
      const r = cont.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    let cuenta = 0;
    const mover = (e) => {
      if (S.fin || S.demo) return;
      const p = punto(e);
      pasar(p.x, p.y);
      animar();
      cuenta += 1;
      if (cuenta % 20 === 0) revisar();
    };
    const salir = () => { S.ult = null; };
    cont.addEventListener('pointermove', mover);
    cont.addEventListener('pointerleave', salir);
    cont.addEventListener('pointerdown', salir);

    api.current = {
      limpiar: terminar,
      ensuciar: () => {
        S.fin = false; S.ult = null; S.gotas = [];
        enjabonar(ctx, S.w, S.h);
        setLimpio(false);
      },
    };
    return () => {
      cancelAnimationFrame(S.raf);
      ro.disconnect();
      io.disconnect();
      cont.removeEventListener('pointermove', mover);
      cont.removeEventListener('pointerleave', salir);
      cont.removeEventListener('pointerdown', salir);
    };
  }, [quieto]);

  const alternar = useCallback(() => {
    if (limpio) api.current.ensuciar(); else api.current.limpiar();
  }, [limpio]);

  return (
    <section ref={caja} className={`vidrio ${limpio || quieto ? 'limpio' : ''}`}>
      <div className="vidrio-in">
        <h2 className="sr">Qué hacemos</h2>
        <dl>
          {QUEHACE.map(([v, d]) => (
            <div key={v}><dt>{v}</dt><dd>{d}</dd></div>
          ))}
        </dl>
      </div>
      {!quieto && (
        <>
          <canvas ref={lienzo} aria-hidden="true" />
          <div ref={jalador} className="jalador" aria-hidden="true"><i /><b /></div>
          <button type="button" className="btn btn-claro vidrio-btn" onClick={alternar}>
            {limpio ? 'Enjabonar otra vez' : 'Limpiar todo'}
          </button>
        </>
      )}
    </section>
  );
}
