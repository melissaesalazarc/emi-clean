// Cubeta, cepillo y atomizador impresos en puntos, con el mismo proceso que el trapeador de la portada.
import { programa, rgb, F_IMPRESION, V_BURBUJA, V_PLANO } from './trapeador3d';

const D = 9; // distancia de cámara
const MAX_GOTAS = 150;
const PISO_CUBETA = -0.9;
const ALTO_CUBETA = 1.6;

// Cómo se mueve cada figura. pivote/eje: parte móvil (asa o gatillo)
const FIGURAS = {
  cubeta: { picado: 0.5, giro: 0.35, vaiven: 0.45, pivote: [0, 0.59, 0], eje: 0, movil: 0.42 },
  cepillo: { picado: 0.36, giro: 0.5, vaiven: 0.5, pivote: [0, 0, 0], eje: 0, movil: 0 },
  atomizador: { picado: 0.14, giro: 0.3, vaiven: 0.45, pivote: [-0.38, 1.15, 0], eje: 1, movil: 0 },
};

const V_FIGURA = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aO; layout(location=3) in float aM; layout(location=4) in float aQ;
uniform vec4 uCam; uniform vec3 uGiro,uPivote; uniform float uX,uY,uAsp,uMovil,uEje,uNivel,uEspuma,uCerdas,uTime;
out vec3 vN; out float vO; out float vM;
void main(){
 vec3 p=aP*2.6, n=aN; vO=aO; vM=aM;
 if(aQ>.5&&aQ<1.5){ vec3 q=p-uPivote; float c=cos(uMovil),s=sin(uMovil);
  if(uEje<.5){q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
  else{q.xy=vec2(c*q.x-s*q.y,s*q.x+c*q.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);}
  p=q+uPivote; }
 float r=.65+.3*(uNivel+1.)/1.72;
 if(aQ>1.5&&aQ<2.5){ float d=length(p.xz); vec2 k=normalize(p.xz+1e-4);
  float f=d*13.-uTime*2.4; p.xz*=r; p.y=uNivel+.014*sin(f)+.012*sin(p.x*5.+uTime*1.7);
  n=normalize(vec3(-k.x*.3*cos(f),1.,-k.y*.3*cos(f)-.12*cos(p.z*6.+uTime))); vO=.55+.45*smoothstep(1.,.75,d); }
 if(aQ>2.5){ p.xz*=r*mix(.8,.97,uEspuma); p.y=uNivel-.3+(p.y*.95+.32)*uEspuma; }
 if(uCerdas!=0.&&p.y<-.2){ float k=(-.2-p.y)/.8; p.x-=uCerdas*k*k*.34; }
 float y=uGiro.x,c=cos(y),s=sin(y); p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z); n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);
 c=cos(uGiro.y);s=sin(uGiro.y); vec2 q=p.xy+vec2(0.,1.); p.xy=vec2(c*q.x-s*q.y,s*q.x+c*q.y-1.); n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);
 p.x+=uX; p.y+=uY;
 c=cos(uGiro.z);s=sin(uGiro.z); p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z); n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);
 float w=uCam.x-p.z;
 gl_Position=vec4(p.x*uCam.y/uAsp+uCam.z*w,p.y*uCam.y+uCam.w*w,(1.-(w-4.)/5.)*-w,w);
 vN=n;
}`;

const F_FIGURA = `#version 300 es
precision highp float;
in vec3 vN; in float vO,vM; uniform vec3 uLuz; out vec4 o;
void main(){
 vec3 n=normalize(vN); float ao=pow(clamp(vO*1.2,0.,1.),.7);
 float d=max(dot(n,uLuz),0.), sp=pow(max(reflect(-uLuz,n).z,0.),20.);
 float l=(.13+.84*d)*mix(.32,1.,ao);
 if(vM>.5) l+=sp*.45*ao;
 float m=0.;
 if(vM>2.5){ m=.5; l=(.38+.42*d+sp*.7)*vO; } else if(vM>1.5) m=1.;
 o=vec4(clamp(l,0.,1.),m,0.,1.);
}`;

const F_GOTA = `#version 300 es
precision highp float; in float vV; out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);float luz=1.-smoothstep(.1,.26,length(q-vec2(-.38,-.4)));
 if(d>1.||(vV>0.&&d<.68&&luz<.4))discard; o=vec4(1.,0.,0.,1.);}`;

// El color se lee del punto exacto para que dos materiales no se mezclen en la orilla
const F_TINTAS = F_IMPRESION
  .replace('uniform vec3 uTinta', 'uniform vec3 uLiquido,uTinta')
  .replace('(t.g/t.a>.5?uAcento:uTinta)', '(mat>.75?uAcento:mat>.25?uLiquido:uTinta)')
  .replace('if(t.a>.5){', 'float mat=texelFetch(uT,ivec2(px/uRes*vec2(textureSize(uT,0))),0).g; if(t.a>.5){');

const COLORES = { uTinta: rgb('#f1f8f7'), uSombra: rgb('#083037'), uAcento: rgb('#ffd95a'), uAgua: rgb('#3b98a0'), uLiquido: rgb('#6fd0cf') };
const limita = (v, a, b) => Math.max(a, Math.min(b, v));

function leer(buf) {
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  let o = 8;
  const toma = (T, n) => { const a = new T(buf, o, n); o += a.byteLength; return a; };
  return { ni, idx: toma(Uint32Array, ni), nor: toma(Int8Array, nv * 4), pos: toma(Int16Array, nv * 3), ao: toma(Uint8Array, nv), mat: toma(Uint8Array, nv), parte: toma(Uint8Array, nv) };
}

/**
 * Monta una figura en `canvas`.
 * vivo.current (0 a 1) es el avance que llena la cubeta. Devuelve { soltar, pintar }.
 */
export async function montarFigura(canvas, { figura, url, quieto, encuadre, vivo, senal }) {
  const nada = { soltar() {}, pintar() {} };
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return nada;
  const M = leer(await (await fetch(url)).arrayBuffer());
  if (senal.aborted) return nada;
  const C = FIGURAS[figura];

  const cuerpo = programa(gl, V_FIGURA, F_FIGURA);
  const gota = programa(gl, V_BURBUJA, F_GOTA);
  const imp = programa(gl, V_PLANO, F_TINTAS);

  const atributo = (loc, datos, n, tipo, norma, paso = 0) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, datos, loc === 9 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, tipo, norma, paso, 0);
    return b;
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  atributo(0, M.pos, 3, gl.SHORT, true);
  atributo(1, M.nor, 3, gl.BYTE, true, 4);
  atributo(2, M.ao, 1, gl.UNSIGNED_BYTE, true);
  atributo(3, M.mat, 1, gl.UNSIGNED_BYTE, false);
  atributo(4, M.parte, 1, gl.UNSIGNED_BYTE, false);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.idx, gl.STATIC_DRAW);
  const vaoG = gl.createVertexArray();
  gl.bindVertexArray(vaoG);
  const datosG = new Float32Array(MAX_GOTAS * 4);
  const bufG = atributo(0, datosG, 4, gl.FLOAT, false);
  const vaoP = gl.createVertexArray();
  gl.bindVertexArray(vaoP);
  atributo(0, new Float32Array([-1, -1, 3, -1, -1, 3]), 2, gl.FLOAT, false);

  const tex = gl.createTexture();
  const prof = gl.createRenderbuffer();
  const fbo = gl.createFramebuffer();
  const T = { w: 1, h: 1, dpr: 1, celda: 3, bw: 1, bh: 1 };
  let F = null;
  const medir = () => {
    T.w = canvas.clientWidth || 1; T.h = canvas.clientHeight || 1;
    T.dpr = Math.min(devicePixelRatio || 1, 2);
    T.celda = Math.max(2, Math.round((T.w < 700 ? 2 : 2.5) * T.dpr));
    canvas.width = Math.round(T.w * T.dpr); canvas.height = Math.round(T.h * T.dpr);
    T.bw = Math.ceil((canvas.width / T.celda) * 2); T.bh = Math.ceil((canvas.height / T.celda) * 2);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, T.bw, T.bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    gl.bindRenderbuffer(gl.RENDERBUFFER, prof);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, T.bw, T.bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
    F = encuadre(T.w, T.h);
  };

  const E = { t: 0, x: 0, vx: 0, y: quieto ? 0 : 2.6, vy: 0, giro: C.giro, vg: 0, incl: 0, movil: C.movil, vm: 0, cerdas: 0, charco: quieto ? 1 : 0, avance: 0, tiro: 2.2 };
  const cursor = { x: 0, y: 0, dentro: false, ult: -9, px: null, py: null };
  const gotas = [];

  const proyecta = (x, y, z) => {
    const cy = Math.cos(E.giro); const sy = Math.sin(E.giro);
    const X = cy * x + sy * z + E.x; const z1 = -sy * x + cy * z; const y1 = y + E.y;
    const cc = Math.cos(C.picado); const sc = Math.sin(C.picado);
    const k = (F.ppu * D) / (D - (sc * y1 + cc * z1));
    return [F.cx + X * k, F.cy - (cc * y1 - sc * z1) * k];
  };
  const burbuja = (x, y, r, vx = 0) => gotas.length < MAX_GOTAS && gotas.push({ x, y, r, vx, vy: -20 - Math.random() * 34, vida: 1.1 + Math.random() * 1.8, f: Math.random() * 6, aro: 1 });
  const rocia = () => {
    const [x, y] = proyecta(-0.95, 1.31, 0);
    const [xa, ya] = proyecta(-0.6, 1.31, 0);
    const a = Math.atan2(y - ya, x - xa);
    for (let i = 0; i < 46; i += 1) {
      const b = a + (Math.random() - 0.5) * 0.62; const v = (2.2 + Math.random() * 3.6) * F.ppu;
      gotas.push({ x, y, r: 1.6 + Math.random() * 2.2, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vida: 0.5 + Math.random() * 0.75, f: 0, aro: 0 });
    }
    if (gotas.length > MAX_GOTAS) gotas.splice(0, gotas.length - MAX_GOTAS);
  };
  const res = (v, x, meta, k, c, dt) => v + ((meta - x) * k - v * c) * dt;

  const avanzar = (dt) => {
    E.t += dt;
    const libre = !cursor.dentro || E.t - cursor.ult > 3.5;
    const s = Math.sin(E.t * 0.8);
    E.avance += ((vivo?.current ?? 0) - E.avance) * Math.min(1, dt * 5);
    const metaG = C.giro + (libre ? s * 0.5 : cursor.x) * C.vaiven + (figura === 'cubeta' ? E.avance * 0.7 : 0);
    // el cepillo talla: corto y rápido, con pausas
    const talla = libre ? Math.sin(E.t * 4.6) * 0.2 * Math.max(0, Math.sin(E.t * 0.9)) : cursor.x * 0.42;
    const metaX = figura === 'cepillo' ? talla : 0;
    E.vx = res(E.vx, E.x, metaX, 60, 12, dt); E.x += E.vx * dt;
    E.vg = res(E.vg, E.giro, metaG, 16, 6.5, dt); E.giro += E.vg * dt;
    E.incl += (-E.vx * 0.02 - E.incl) * Math.min(1, dt * 8);
    E.cerdas += (limita(E.vx * 0.55, -0.8, 0.8) - E.cerdas) * Math.min(1, dt * 10);
    if (E.y > 0 || E.vy > 0) {
      E.vy -= 13 * dt; E.y += E.vy * dt;
      if (E.y <= 0) {
        E.y = 0;
        if (E.vy < -1.4) for (let n = 0; n < 8; n += 1) { const [bx, by] = proyecta((Math.random() - 0.5) * 1.8, -0.95, 0.6); burbuja(bx, by, 5 + Math.random() * 10, (Math.random() - 0.5) * 90); }
        E.vm += figura === 'cubeta' ? E.vy * 0.9 : 0;
        E.vy = E.vy < -1.4 ? -E.vy * 0.16 : 0;
      }
    } else E.charco = Math.min(1, E.charco + dt * 0.9);

    if (figura === 'cubeta') {
      E.vm = res(E.vm, E.movil, C.movil + E.vg * 0.18, 38, 3.4, dt); E.movil += E.vm * dt;
      if (Math.random() < dt * (0.6 + E.avance * 5)) { const [bx, by] = proyecta((Math.random() - 0.5) * 1.5, 0.75, (Math.random() - 0.5) * 1.2); burbuja(bx, by, 5 + Math.random() * 12); }
    } else if (figura === 'cepillo') {
      if (Math.random() < dt * (0.5 + Math.abs(E.vx) * 7)) { const [bx, by] = proyecta((Math.random() - 0.5) * 2.8, -0.95, 0.7); burbuja(bx, by, 5 + Math.random() * 12, E.vx * 30); }
    } else {
      E.tiro -= dt;
      const aprieta = E.tiro < 0.16 && E.tiro > -0.12;
      if (E.tiro <= 0 && !E.salio) { rocia(); E.salio = true; }
      if (E.tiro < -0.3) { E.tiro = 3.6; E.salio = false; }
      E.movil += ((aprieta ? 0.36 : 0) - E.movil) * Math.min(1, dt * 18);
    }
    for (let i = gotas.length - 1; i >= 0; i -= 1) {
      const b = gotas[i];
      b.vida -= dt;
      if (b.aro) { b.vx *= 1 - dt * 1.6; b.x += (b.vx + Math.sin(E.t * 2.4 + b.f) * 12) * dt; b.y += b.vy * dt; } else { b.vx *= 1 - dt * 3.2; b.vy = b.vy * (1 - dt * 3.2) + 130 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      if (b.vida <= 0) gotas.splice(i, 1);
    }
  };

  const pintar = () => {
    if (quieto) E.avance = vivo?.current ?? 0;
    const u = cuerpo.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, T.bw, T.bh);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(cuerpo.p);
    gl.uniform4f(u.uCam, D, (2 * D * F.ppu) / T.h, (F.cx / T.w) * 2 - 1, 1 - (F.cy / T.h) * 2);
    gl.uniform3f(u.uGiro, E.giro, E.incl, C.picado);
    gl.uniform3fv(u.uPivote, C.pivote);
    gl.uniform1f(u.uX, E.x); gl.uniform1f(u.uY, E.y); gl.uniform1f(u.uAsp, T.w / T.h);
    gl.uniform1f(u.uMovil, E.movil); gl.uniform1f(u.uEje, C.eje); gl.uniform1f(u.uTime, E.t);
    gl.uniform1f(u.uCerdas, E.cerdas);
    gl.uniform1f(u.uNivel, PISO_CUBETA + ALTO_CUBETA * (0.42 + 0.46 * Math.min(1, E.avance * 1.25)));
    const esp = limita((E.avance - 0.45) / 0.5, 0, 1);
    gl.uniform1f(u.uEspuma, esp * esp * (3 - 2 * esp));
    const lx = -0.55 + cursor.x * 0.25; const l = Math.hypot(lx, 0.6, 0.72);
    gl.uniform3f(u.uLuz, lx / l, 0.6 / l, 0.72 / l);
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, M.ni, gl.UNSIGNED_INT, 0);
    if (gotas.length) {
      gotas.forEach((b, i) => datosG.set([b.x, b.y, (b.r * Math.min(1, b.vida * 5) * T.bw) / T.w, b.aro], i * 4));
      gl.useProgram(gota.p);
      gl.uniform2f(gota.u.uRes, T.w, T.h);
      gl.bindVertexArray(vaoG);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufG);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, datosG);
      gl.drawArrays(gl.POINTS, 0, gotas.length);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(imp.p);
    gl.uniform2f(imp.u.uRes, canvas.width, canvas.height);
    gl.uniform1f(imp.u.uCelda, T.celda); gl.uniform1f(imp.u.uTime, E.t);
    gl.uniform1f(imp.u.uEsc, F.ppu * T.dpr); gl.uniform1f(imp.u.uCharco, E.charco);
    const alto = E.y; E.y = 0;
    const [px, py] = proyecta(0, -1, 0);
    E.y = alto;
    gl.uniform2f(imp.u.uPiso, px * T.dpr, canvas.height - py * T.dpr);
    Object.entries(COLORES).forEach(([k, c]) => gl.uniform3fv(imp.u[k], c));
    gl.bindVertexArray(vaoP);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0; let visible = true; let previo = performance.now();
  const cuadro = (ahora) => {
    let dt = Math.min(0.1, (ahora - previo) / 1000);
    previo = ahora;
    while (dt > 0) { avanzar(Math.min(dt, 0.016)); dt -= 0.016; }
    pintar();
    raf = visible ? requestAnimationFrame(cuadro) : 0;
  };
  const alMedir = () => { medir(); pintar(); };
  const ro = new ResizeObserver(alMedir);
  ro.observe(canvas);
  alMedir();

  const mover = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left; const y = e.clientY - r.top;
    cursor.dentro = y >= 0 && y <= r.height;
    if (!cursor.dentro) return;
    cursor.x = (x / r.width) * 2 - 1; cursor.y = (y / r.height) * 2 - 1; cursor.ult = E.t;
    const paso = cursor.px === null ? 0 : Math.hypot(x - cursor.px, y - cursor.py);
    if (cursor.px === null || paso > 60) {
      if (paso) burbuja(x, y, 5 + Math.random() * 11, (x - cursor.px) * 0.4);
      cursor.px = x; cursor.py = y;
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { previo = performance.now(); raf = requestAnimationFrame(cuadro); }
  });
  if (!quieto) { io.observe(canvas); window.addEventListener('pointermove', mover, { passive: true }); }

  return {
    pintar,
    soltar() {
      visible = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', mover);
    },
  };
}
