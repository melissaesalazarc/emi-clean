import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** Vidrio empañado sobre el mural de Tulipanes. Una pasada lo abre; la visita sigue limpiando. */
export default function Vaho() {
  const quieto = useReducedMotion();
  const caja = useRef(null);
  const lienzo = useRef(null);
  const jalador = useRef(null);
  const [estado, setEstado] = useState('empanado'); // empanado | tocado | limpio

  useEffect(() => {
    if (quieto) return undefined;
    const cont = caja.current;
    const cv = lienzo.current;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const S = { w: 0, h: 0, ult: null, ang: 0, raf: 0, t0: null, k: 0, demo: true, fin: false, n: 0 };
    let espera = 0;

    const empanar = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, S.w, S.h);
      ctx.fillStyle = '#d3e7e6';
      ctx.fillRect(0, 0, S.w, S.h);
      if (vaho.complete && vaho.naturalWidth) {
        // misma lógica que object-fit: cover
        const e = Math.max(S.w / vaho.naturalWidth, S.h / vaho.naturalHeight);
        const w = vaho.naturalWidth * e;
        const h = vaho.naturalHeight * e;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(vaho, (S.w - w) / 2, (S.h - h) / 2, w, h);
        ctx.fillStyle = 'rgba(232,244,243,.66)';
        ctx.fillRect(0, 0, S.w, S.h);
      }
    };

    const pasar = (x, y, largo) => {
      const a = S.ult ?? { x, y };
      const dx = x - a.x;
      const dy = y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 1.5) {
        // la hoja es simétrica: de regreso no da la vuelta completa
        S.ang += Math.atan(Math.tan(Math.atan2(dy, dx) - S.ang)) * Math.min(0.35, d / 80);
      }
      ctx.globalCompositeOperation = 'destination-out';
      const pasos = Math.max(1, Math.ceil(d / 5));
      for (let n = 1; n <= pasos; n += 1) {
        ctx.save();
        ctx.translate(a.x + (dx * n) / pasos, a.y + (dy * n) / pasos);
        ctx.rotate(S.ang);
        ctx.fillRect(-8, -largo / 2, 16, largo);
        ctx.restore();
      }
      S.ult = { x, y };
      jalador.current.style.transform = `translate(${x}px,${y}px) rotate(${S.ang}rad)`;
      jalador.current.style.setProperty('--l', `${largo}px`);
    };

    const cuadro = (ahora) => {
      S.raf = 0;
      S.t0 ??= ahora;
      const meta = Math.min(1, (ahora - S.t0) / 1700);
      while (S.k < meta) {
        S.k = Math.min(meta, S.k + 0.008);
        const e = S.k * S.k * (3 - 2 * S.k);
        pasar(S.w * (-0.08 + e * 1.18), S.h * (0.4 - Math.sin(e * Math.PI) * 0.07), S.h * 0.44);
      }
      if (meta < 1) S.raf = requestAnimationFrame(cuadro);
      else { S.demo = false; S.ult = null; cont.classList.remove('demo'); }
    };

    const revisar = () => {
      const datos = ctx.getImageData(0, 0, S.w, S.h).data;
      let libres = 0;
      let suma = 0;
      for (let y = 8; y < S.h; y += 22) {
        for (let x = 8; x < S.w; x += 22) {
          suma += 1;
          if (datos[(y * S.w + x) * 4 + 3] < 40) libres += 1;
        }
      }
      if (libres / suma > 0.86) { S.fin = true; setEstado('limpio'); }
    };

    const medir = () => {
      const w = cont.clientWidth;
      const h = cont.clientHeight;
      if (!w || (w === S.w && Math.abs(h - S.h) < 90)) return;
      S.w = w; S.h = h;
      cv.width = w; cv.height = h;
      S.ult = null;
      if (S.fin) return;
      empanar();
      if (!S.demo) { S.ang = 0; S.k = 0; pasar(-S.w * 0.08, S.h * 0.4, S.h * 0.44); pasar(S.w * 1.1, S.h * 0.4, S.h * 0.44); S.ult = null; }
    };

    const vaho = new Image();
    vaho.onload = () => { if (S.k === 0 && S.demo) empanar(); };
    vaho.src = '/images/about/mural-vaho.webp';
    const ro = new ResizeObserver(medir);
    ro.observe(cont);
    medir();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      espera = setTimeout(() => {
        cont.classList.add('demo');
        S.raf = requestAnimationFrame(cuadro);
      }, 250);
    }, { threshold: 0.55 });
    io.observe(cont);

    const mover = (e) => {
      if (S.fin || S.demo) return;
      const r = cont.getBoundingClientRect();
      pasar(e.clientX - r.left, e.clientY - r.top, Math.max(90, S.h * 0.27));
      S.n += 1;
      if (S.n === 12) setEstado('tocado');
      if (S.n % 20 === 0) revisar();
    };
    const soltar = () => { S.ult = null; };
    cont.addEventListener('pointermove', mover);
    cont.addEventListener('pointerleave', soltar);
    cont.addEventListener('pointerdown', soltar);
    return () => {
      clearTimeout(espera);
      cancelAnimationFrame(S.raf);
      ro.disconnect();
      io.disconnect();
      cont.removeEventListener('pointermove', mover);
      cont.removeEventListener('pointerleave', soltar);
      cont.removeEventListener('pointerdown', soltar);
    };
  }, [quieto]);

  return (
    <div ref={caja} className={`vaho ${quieto ? 'limpio' : estado}`}>
      <img src="/images/about/mural-ola.webp" alt="Mural de olas con el nombre Baemi Group, en la sucursal Tulipanes de Saltillo" loading="lazy" width="1800" height="978" />
      {!quieto && (
        <>
          <canvas ref={lienzo} aria-hidden="true" />
          <div ref={jalador} className="jalador" aria-hidden="true"><i /><b /></div>
          <p className="vaho-pista" aria-hidden="true">
            <span className="con-mouse">Pasa el cursor para limpiar</span>
            <span className="con-dedo">Pasa el dedo para limpiar</span>
          </p>
        </>
      )}
    </div>
  );
}
