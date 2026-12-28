// Trapeador impreso en puntos: WebGL2 sin librerías.
// 1) la malla se dibuja en baja resolución (luz + material)  2) se imprime a dos tintas con trama de Bayer.

const ESCALA = 5.2;
const MAX_BURBUJAS = 36;

const V_MALLA = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aO; layout(location=3) in vec2 aU; layout(location=4) in float aM;
uniform vec4 uCam; uniform vec3 uGiro; uniform vec3 uLag; uniform float uX,uY,uPalo,uAsp;
out vec3 vN; out float vO; out vec2 vU; out float vM; out float vY;
void main(){
 vec3 p=aP*${ESCALA.toFixed(1)}, n=aN; float s=aM<.5?aU.x:0.;
 if(aM>1.5) p.y=p.y>4.99?uPalo+(p.y-5.):min(p.y,uPalo);
 float k=s*sqrt(s);
 float g=uLag.y*k*1.3; mat2 R=mat2(cos(g),-sin(g),sin(g),cos(g)); p.xz=R*p.xz; n.xz=R*n.xz;
 float y=uGiro.x; R=mat2(cos(y),-sin(y),sin(y),cos(y)); p.xz=R*p.xz; n.xz=R*n.xz;
 float az=.75+.5*fract(aU.y*7.31);
 p.x-=uLag.x*k*az; p.y+=abs(uLag.x)*k*k*.16+uLag.z*k*az;
 float t=uGiro.y; vec2 q=p.xy-vec2(0.,-1.); R=mat2(cos(t),sin(t),-sin(t),cos(t)); p.xy=R*q+vec2(0.,-1.); n.xy=R*n.xy;
 p.x+=uX; p.y+=uY;
 float c=uGiro.z; q=p.yz; p.yz=vec2(cos(c)*q.x-sin(c)*q.y,sin(c)*q.x+cos(c)*q.y); q=n.yz; n.yz=vec2(cos(c)*q.x-sin(c)*q.y,sin(c)*q.x+cos(c)*q.y);
 float w=uCam.x-p.z;
 gl_Position=vec4(p.x*uCam.y/uAsp+uCam.z*w,p.y*uCam.y+uCam.w*w,(1.-(w-4.)/5.)*-w,w);
 vN=n; vO=aO; vU=aU; vM=aM; vY=p.y;
}`;

const F_MALLA = `#version 300 es
precision highp float;
in vec3 vN; in float vO; in vec2 vU; in float vM; in float vY; uniform vec3 uLuz; out vec4 o;
void main(){
 vec3 n=normalize(vN); float ao=pow(clamp(vO*1.25,0.,1.),.62);
 float d=max(dot(n,uLuz),0.); float r=pow(1.-max(n.z,0.),3.);
 float l=.1+.86*d; 
 if(vM<.5){ float a=vU.y*6.2832; float g=sin(a*2.+vU.x*150.); l*=.86+.2*g; l*=mix(.3,1.12,ao); l+=.06*r; }
 else { float sp=pow(max(reflect(-uLuz,n).z,0.),18.); l=l*mix(.55,1.,ao)+sp*.6; }
 o=vec4(clamp(l,0.,1.),vM>1.5?1.:0.,0.,1.);
}`;

export const V_BURBUJA = `#version 300 es
precision highp float; layout(location=0) in vec4 aB; uniform vec2 uRes; out float vV;
void main(){gl_Position=vec4(aB.x/uRes.x*2.-1.,1.-aB.y/uRes.y*2.,-.99,1.);gl_PointSize=aB.z*2.;vV=aB.w;}`;
const F_BURBUJA = `#version 300 es
precision highp float; in float vV; out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);float luz=1.-smoothstep(.1,.26,length(q-vec2(-.38,-.4)));
 if(d>1.||(d<.68&&luz<.4))discard; o=vec4(luz>.4?1.:.86-.2*q.y,0.,0.,1.);}`;

export const V_PLANO = `#version 300 es
layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
export const F_IMPRESION = `#version 300 es
precision highp float;
uniform sampler2D uT; uniform vec2 uRes,uPiso; uniform float uCelda,uTime,uEsc,uCharco; uniform vec3 uTinta,uSombra,uAcento,uAgua; out vec4 o;
float bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return (float(v)+.5)/64.;}
void main(){
 vec2 c=floor(gl_FragCoord.xy/uCelda); vec2 px=(c+.5)*uCelda; vec4 t=texture(uT,px/uRes); float b=bayer(ivec2(c));
 vec4 r=vec4(0.);
 vec2 q=(px-uPiso)/uEsc; q.y*=3.4; float d=length(q)+.05*sin(atan(q.y,q.x)*5.+uTime*.4);
 float cae=(1.-smoothstep(.7,2.5,d))*uCharco;
 float ola=pow(.5+.5*sin(d*11.-uTime*2.),3.)*cae*.75+cae*.10;
 if(ola>b) r=vec4(uAgua,1.);
 float som=(1.-smoothstep(.35,1.35,length(q-vec2(.25,-.1))))*.85*uCharco; if(som>b) r=vec4(uSombra,1.);
 if(t.a>.5){float l=t.r/t.a; l=clamp((l-.06)*1.28,0.,1.); r=vec4(l>b*.94+.03?(t.g/t.a>.5?uAcento:uTinta):uSombra,1.);}
 o=r;
}`;

export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function programa(gl, v, f) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([tipo, src]) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i += 1) {
    const { name } = gl.getActiveUniform(p, i);
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

function leer(buf) {
  const [mechas, anillos, lados, nd, ni] = new Uint32Array(buf, 0, 6);
  const nm = mechas * anillos * lados;
  let o = 24;
  const toma = (T, n) => { const a = new T(buf, o, n); o += a.byteLength; return a; };
  const m = { mechas, anillos, lados, nm, nd };
  m.pm = toma(Int16Array, nm * 3); m.pd = toma(Int16Array, nd * 3); m.id = toma(Uint16Array, ni);
  m.nm3 = toma(Int8Array, nm * 3); m.nd3 = toma(Int8Array, nd * 3);
  m.am = toma(Uint8Array, nm); m.ad = toma(Uint8Array, nd); m.md = toma(Uint8Array, nd);
  return m;
}

/** Monta la escena en `canvas`. `alCuadro(proyecta)` corre en cada cuadro para mover las etiquetas. */
export async function montarTrapeador(canvas, { url, quieto, encuadre, alCuadro, senal }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return () => {};
  const M = leer(await (await fetch(url)).arrayBuffer());
  if (senal.aborted) return () => {};

  const malla = programa(gl, V_MALLA, F_MALLA);
  const burb = programa(gl, V_BURBUJA, F_BURBUJA);
  const imp = programa(gl, V_PLANO, F_IMPRESION);

  // Malla única: mechas (rejilla regular) + piezas torneadas
  const total = M.nm + M.nd;
  const junta = (T, a, b) => { const r = new T(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  const uv = new Float32Array(total * 2);
  for (let v = 0; v < M.nm; v += 1) {
    const enMecha = v % (M.anillos * M.lados);
    uv[v * 2] = Math.floor(enMecha / M.lados) / (M.anillos - 1);
    uv[v * 2 + 1] = (enMecha % M.lados) / (M.lados - 1);
  }
  const mat = new Uint8Array(total);
  mat.set(M.md, M.nm);
  const idx = new Uint32Array(M.mechas * (M.anillos - 1) * (M.lados - 1) * 6 + M.id.length);
  let w = 0;
  for (let k = 0; k < M.mechas; k += 1) for (let i = 0; i < M.anillos - 1; i += 1) for (let q = 0; q < M.lados - 1; q += 1) {
    const a = (k * M.anillos + i) * M.lados + q;
    const b = a + M.lados;
    idx[w++] = a; idx[w++] = a + 1; idx[w++] = b + 1; idx[w++] = a; idx[w++] = b + 1; idx[w++] = b;
  }
  M.id.forEach((v) => { idx[w++] = v + M.nm; });

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const atributo = (loc, datos, n, tipo, norma) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, tipo, norma, 0, 0);
  };
  // los normales van a 4 bytes para respetar la alineación
  const nor = new Int8Array(total * 4);
  const n3 = junta(Int8Array, M.nm3, M.nd3);
  for (let v = 0; v < total; v += 1) { nor[v * 4] = n3[v * 3]; nor[v * 4 + 1] = n3[v * 3 + 1]; nor[v * 4 + 2] = n3[v * 3 + 2]; }
  atributo(0, junta(Int16Array, M.pm, M.pd), 3, gl.SHORT, true);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, nor, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0);
  atributo(2, junta(Uint8Array, M.am, M.ad), 1, gl.UNSIGNED_BYTE, true);
  atributo(3, uv, 2, gl.FLOAT, false);
  atributo(4, mat, 1, gl.UNSIGNED_BYTE, false);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const vaoB = gl.createVertexArray();
  const bufB = gl.createBuffer();
  const datosB = new Float32Array(MAX_BURBUJAS * 4);
  gl.bindVertexArray(vaoB);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufB);
  gl.bufferData(gl.ARRAY_BUFFER, datosB, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const vaoP = gl.createVertexArray();
  gl.bindVertexArray(vaoP);
  atributo(0, new Float32Array([-1, -1, 3, -1, -1, 3]), 2, gl.FLOAT, false);

  const tex = gl.createTexture();
  const prof = gl.createRenderbuffer();
  const fbo = gl.createFramebuffer();
  const T = { w: 1, h: 1, dpr: 1, celda: 3, bw: 1, bh: 1 };
  const medir = () => {
    T.w = canvas.clientWidth || 1; T.h = canvas.clientHeight || 1;
    T.dpr = Math.min(devicePixelRatio || 1, 2);
    T.celda = Math.max(2, Math.round((T.w < 700 ? 2 : 2.5) * T.dpr));
    canvas.width = Math.round(T.w * T.dpr); canvas.height = Math.round(T.h * T.dpr);
    // dos muestras por punto de trama en cada eje
    T.bw = Math.ceil((canvas.width / T.celda) * 2); T.bh = Math.ceil((canvas.height / T.celda) * 2);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, T.bw, T.bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    gl.bindRenderbuffer(gl.RENDERBUFFER, prof);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, T.bw, T.bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
  };

  const D = 9;       // distancia de cámara
  const PICADO = 0.16; // la cámara mira un poco hacia abajo
  const E = { x: 0, vx: 0, y: quieto ? 0 : 3.4, vy: 0, giro: -0.5, vg: 0, incl: 0, lag: 0, vl: 0, lg: 0, vlg: 0, lv: quieto ? 0 : 0.5, vlv: 0, charco: quieto ? 1 : 0, t: 0 };
  const cursor = { x: 0, y: 0, dentro: false, ult: 0, px: null, py: null };
  const burbujas = [];
  let F = null; // encuadre del cuadro actual

  const proyecta = (x, y, z) => {
    const cy = Math.cos(E.giro); const sy = Math.sin(E.giro);
    let X = cy * x + sy * z; let Y = y; let Z = -sy * x + cy * z;
    const ct = Math.cos(E.incl); const st = Math.sin(E.incl);
    [X, Y] = [ct * X - st * (Y + 1), st * X + ct * (Y + 1) - 1];
    X += E.x; Y += E.y;
    const cc = Math.cos(PICADO); const sc = Math.sin(PICADO);
    [Y, Z] = [cc * Y - sc * Z, sc * Y + cc * Z];
    const k = (F.ppu * D) / (D - Z);
    return [F.cx + X * k, F.cy - Y * k];
  };

  const burbuja = (x, y, r, vx = 0) => {
    if (burbujas.length < MAX_BURBUJAS) burbujas.push({ x, y, r, vx, vy: -20 - Math.random() * 34, vida: 1.1 + Math.random() * 1.8, f: Math.random() * 6 });
  };

  const avanzar = (dt) => {
    E.t += dt;
    const libre = !cursor.dentro || E.t - cursor.ult > 3.5;
    const mx = libre ? Math.sin(E.t * 0.9) * 0.75 : cursor.x;
    const metaX = mx * F.vaiven;
    const metaG = libre ? Math.sin(E.t * 0.9 - 0.5) * 0.7 : cursor.x * 1.35;
    const res = (v, x, meta, k, c) => v + ((meta - x) * k - v * c) * dt;
    E.vx = res(E.vx, E.x, metaX, 26, 8.5); E.x += E.vx * dt;
    E.vg = res(E.vg, E.giro, metaG, 16, 6.5); E.giro += E.vg * dt;
    E.incl += ((-E.vx * 0.055 + F.incl) - E.incl) * Math.min(1, dt * 6);
    // caída y rebote
    if (E.y > 0 || E.vy > 0) {
      E.vy -= 13 * dt; E.y += E.vy * dt;
      if (E.y <= 0) { E.y = 0; if (E.vy < -1.4) { for (let n = 0; n < 9; n += 1) { const [bx, by] = proyecta((Math.random() - 0.5) * 2, -0.95, 0.5); burbuja(bx, by, 4 + Math.random() * 9, (Math.random() - 0.5) * 90); } E.vlv += 2.2; } E.vy = E.vy < -1.4 ? -E.vy * 0.16 : 0; }
    } else E.charco = Math.min(1, E.charco + dt * 0.9);
    // las mechas llegan tarde a todo
    E.vl = res(E.vl, E.lag, E.vx * 0.34 + (libre ? 0 : cursor.y * 0.04), 42, 4.6); E.lag = Math.max(-0.55, Math.min(0.55, E.lag + E.vl * dt));
    E.vlg = res(E.vlg, E.lg, E.vg * 0.24, 34, 4.2); E.lg += E.vlg * dt;
    E.vlv = res(E.vlv, E.lv, E.y > 0.02 ? Math.min(0.6, -E.vy * 0.12) : 0, 60, 6); E.lv += E.vlv * dt;
    if (Math.random() < dt * 1.1 && E.charco > 0.5) { const [bx, by] = proyecta((Math.random() - 0.5) * 1.7, -0.9, 0.6); burbuja(bx, by, 5 + Math.random() * 11); }
    for (let i = burbujas.length - 1; i >= 0; i -= 1) {
      const b = burbujas[i];
      b.vida -= dt; b.vx *= 1 - dt * 1.6; b.x += (b.vx + Math.sin(E.t * 2.4 + b.f) * 12) * dt; b.y += b.vy * dt;
      if (b.vida <= 0) burbujas.splice(i, 1);
    }
  };

  const colores = { uTinta: rgb('#f1f8f7'), uSombra: rgb('#083037'), uAcento: rgb('#ffd95a'), uAgua: rgb('#3b98a0') };
  const pintar = () => {
    const f = (2 * D * F.ppu) / T.h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, T.bw, T.bh);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(malla.p);
    gl.uniform4f(malla.u.uCam, D, f, (F.cx / T.w) * 2 - 1, 1 - (F.cy / T.h) * 2);
    gl.uniform3f(malla.u.uGiro, E.giro, E.incl, PICADO);
    gl.uniform3f(malla.u.uLag, E.lag, E.lg, E.lv);
    gl.uniform1f(malla.u.uX, E.x); gl.uniform1f(malla.u.uY, E.y);
    gl.uniform1f(malla.u.uPalo, F.palo); gl.uniform1f(malla.u.uAsp, T.w / T.h);
    const lx = -0.55 + cursor.x * 0.25; const l = Math.hypot(lx, 0.5, 0.72);
    gl.uniform3f(malla.u.uLuz, lx / l, 0.5 / l, 0.72 / l);
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    if (burbujas.length) {
      burbujas.forEach((b, i) => { datosB.set([b.x, b.y, (b.r * Math.min(1, b.vida * 5) * T.bw) / T.w, b.vida], i * 4); });
      gl.useProgram(burb.p);
      gl.uniform2f(burb.u.uRes, T.w, T.h);
      gl.bindVertexArray(vaoB);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufB);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, datosB);
      gl.drawArrays(gl.POINTS, 0, burbujas.length);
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
    Object.entries(colores).forEach(([k, c]) => gl.uniform3fv(imp.u[k], c));
    gl.bindVertexArray(vaoP);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    alCuadro?.(proyecta);
  };

  let raf = 0; let visible = true; let previo = performance.now();
  const cuadro = (ahora) => {
    let dt = Math.min(0.1, (ahora - previo) / 1000);
    previo = ahora;
    while (dt > 0) { avanzar(Math.min(dt, 0.016)); dt -= 0.016; }
    pintar();
    raf = visible ? requestAnimationFrame(cuadro) : 0;
  };
  const alMedir = () => { medir(); F = encuadre(T.w, T.h); if (quieto) { E.giro = 0.35; E.incl = F.incl; pintar(); } };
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
    if (cursor.px === null || paso > 46) {
      if (paso) burbuja(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14, 6 + Math.random() * 13, (x - cursor.px) * 0.5);
      cursor.px = x; cursor.py = y;
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !quieto) { previo = performance.now(); raf = requestAnimationFrame(cuadro); }
  });
  if (!quieto) { io.observe(canvas); window.addEventListener('pointermove', mover, { passive: true }); }

  return () => {
    visible = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', mover);
  };
}
