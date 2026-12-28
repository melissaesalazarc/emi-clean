import { useEffect, useRef } from 'react';
import { useReducedMotion, useScroll } from 'framer-motion';
import { programa, rgb, V_PLANO } from '../lib/trapeador3d';

const F_MURAL = `#version 300 es
precision highp float;
uniform sampler2D uT; uniform vec2 uRes,uCubre,uCursor; uniform float uCelda,uVer,uRadio,uZoom; uniform vec3 uTinta,uSombra,uFondo; out vec4 o;
float bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return (float(v)+.5)/64.;}
vec3 foto(vec2 f){vec2 u=(f/uRes-.5)*uCubre/uZoom+.5;return texture(uT,vec2(u.x,1.-u.y)).rgb;}
void main(){
 vec2 c=floor(gl_FragCoord.xy/uCelda),px=(c+.5)*uCelda; float b=bayer(ivec2(c));
 float ver=max(uVer,uRadio>0.?1.-smoothstep(uRadio*.55,uRadio,distance(px,uCursor)):0.);
 if(ver>=b+.01){o=vec4(foto(gl_FragCoord.xy),1.);return;}
 vec3 t=foto(px); float l=clamp((dot(t,vec3(.3,.59,.11))-.2)*1.55,0.,1.);
 o=vec4(l>.42?((l-.42)/.5>b?uTinta:uFondo):(l/.42>b?uFondo:uSombra),1.);
}`;

/** El mural de Tulipanes impreso en puntos: toma su color al bajar y alrededor del cursor. */
export default function MuralPuntos({ src, alt }) {
  const quieto = useReducedMotion();
  const caja = useRef(null);
  const lienzo = useRef(null);
  const { scrollYProgress } = useScroll({ target: caja, offset: ['start end', 'end start'] });

  useEffect(() => {
    const cv = lienzo.current;
    const gl = !quieto && cv.getContext('webgl2', { alpha: true, antialias: false });
    if (!gl) return undefined;
    let raf = 0; let visible = false; let lista = false; let vivo = true;
    let p;
    try { p = programa(gl, V_PLANO, F_MURAL); } catch (e) { console.error('Mural:', e); return undefined; }
    const img = new Image();
    const cur = { x: 0, y: 0, r: 0, meta: 0 };
    let dpr = 1;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pintar = () => {
      raf = 0;
      if (!lista || !vivo) return;
      const { width: w, height: h } = cv;
      const a = w / h; const ai = img.naturalWidth / img.naturalHeight;
      const s = scrollYProgress.get();
      cur.r += (cur.meta - cur.r) * 0.14;
      gl.viewport(0, 0, w, h);
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, w, h);
      gl.uniform2f(p.u.uCubre, a > ai ? 1 : a / ai, a > ai ? ai / a : 1);
      gl.uniform2f(p.u.uCursor, cur.x * dpr, h - cur.y * dpr);
      gl.uniform1f(p.u.uRadio, cur.r * dpr);
      gl.uniform1f(p.u.uCelda, Math.max(2, Math.round((cv.clientWidth < 700 ? 2 : 3) * dpr)));
      gl.uniform1f(p.u.uVer, Math.min(1.05, window.scrollY / (cv.clientHeight * 0.55)));
      gl.uniform1f(p.u.uZoom, 1.02 + s * 0.16);
      gl.uniform3fv(p.u.uTinta, rgb('#f1f8f7')); gl.uniform3fv(p.u.uSombra, rgb('#083037')); gl.uniform3fv(p.u.uFondo, rgb('#0e6470'));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (Math.abs(cur.meta - cur.r) > 0.5) pide();
    };
    function pide() { if (!raf && visible) raf = requestAnimationFrame(pintar); }
    const ro = new ResizeObserver(() => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr);
      pide();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pide(); });
    io.observe(cv);
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      lista = true;
      pide();
    };
    img.src = src;
    const deja = scrollYProgress.on('change', pide);
    const mueve = (e) => {
      if (e.pointerType === 'touch') return;
      const r = cv.getBoundingClientRect();
      cur.x = e.clientX - r.left; cur.y = e.clientY - r.top; cur.meta = 190;
      pide();
    };
    const sale = () => { cur.meta = 0; pide(); };
    const c = caja.current;
    c.addEventListener('pointermove', mueve);
    c.addEventListener('pointerleave', sale);
    return () => {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); deja();
      c.removeEventListener('pointermove', mueve); c.removeEventListener('pointerleave', sale);
    };
  }, [src, quieto, scrollYProgress]);

  return (
    <div ref={caja} className="mural">
      <img src={src} alt={alt} width="1599" height="899" />
      {!quieto && <canvas ref={lienzo} aria-hidden="true" />}
    </div>
  );
}
