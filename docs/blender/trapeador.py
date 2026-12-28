"""Trapeador de Baemi. Uso:
Blender -b --factory-startup -P trapeador.py -- <salida.bin> <salida.blend> <vista.png>
Modela mechas, casquillo y palo; hornea la oclusión en los vértices y exporta un binario compacto para la portada.
"""
import bpy, sys, math, struct
import numpy as np

BIN, BLEND, PNG = sys.argv[sys.argv.index('--') + 1:]
rng = np.random.default_rng(7)
MECHAS, ANILLOS, LADOS, PISO = 228, 46, 7, -1.0
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def mecha(k):
    """Eje de una mecha; z hacia arriba. Se agrupan en rizos que comparten la onda."""
    rizos = 19
    j = k % rizos
    capa = (k // rizos + rng.random()) / (MECHAS / rizos)           # 0 adentro, 1 afuera
    fi = 2 * math.pi * (j + 0.5 * (k // rizos % 2)) / rizos + rng.normal(0, 0.075)
    r0 = np.random.default_rng(100 + j)
    fase, frec, amp = r0.random() * 6.28, r0.uniform(1.1, 1.75), r0.uniform(0.13, 0.27)
    s = np.linspace(0, 1, ANILLOS)
    largo = rng.uniform(1.78, 2.3) * (0.92 + 0.12 * capa)
    r = 0.085 + 0.37 * capa * sm(0, 0.22, s) + (0.16 + 0.42 * capa) * s ** 1.5
    z = 0.86 + 0.10 * capa * np.sin(np.pi * np.clip(s / 0.17, 0, 1)) - largo * s ** 1.06
    r = r + 0.055 * (0.4 + capa) * np.sin(6.28 * frec * 1.25 * s + fase * 1.7) * sm(0.1, 0.5, s)
    f = fi + amp * np.sin(6.28 * frec * s + fase) * sm(0.08, 0.6, s) + rng.normal(0, 0.03) * s
    g = 0.040 * (0.72 + 0.28 * sm(0, 0.15, s)) * np.where(s > 0.999, 0.04, np.where(s > 0.97, 0.8, 1))
    base = PISO + 0.04 + 0.07 * rng.random()
    sobra = np.maximum(0, base - z)                                 # lo que toca el piso se extiende
    z = np.maximum(z, base)
    r = r + sobra * 0.85
    f = f + sobra * 0.6 * math.sin(fase)
    return np.stack([r * np.cos(f), r * np.sin(f), z], 1), g

def tubo(eje, g):
    t = np.gradient(eje, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)
    n = np.cross(t[0], [0.3, 0.9, 0.1]); n /= np.linalg.norm(n)
    P, N = [], []
    for i in range(len(eje)):
        n = n - t[i] * n.dot(t[i]); n /= np.linalg.norm(n)
        b = np.cross(t[i], n)
        for q in range(LADOS + 1):                                  # la costura se repite para el trenzado
            a = 2 * math.pi * q / LADOS
            d = n * math.cos(a) + b * math.sin(a)
            P.append(eje[i] + d * g[i]); N.append(d)
    return P, N

P, N = [], []
for k in range(MECHAS):
    p, n = tubo(*mecha(k)); P += p; N += n
P, N = np.array(P), np.array(N)
w = LADOS + 1
caras = [(o + i * w + q, o + i * w + q + 1, o + (i + 1) * w + q + 1, o + (i + 1) * w + q)
         for o in range(0, len(P), ANILLOS * w) for i in range(ANILLOS - 1) for q in range(LADOS)]

bpy.ops.wm.read_factory_settings(use_empty=True)
def objeto(nombre, v, c):
    m = bpy.data.meshes.new(nombre); m.from_pydata([tuple(x) for x in v], [], c); m.update()
    o = bpy.data.objects.new(nombre, m); bpy.context.collection.objects.link(o)
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); return o
mechas = objeto('Mechas', P, caras)

# Casquillo y palo: perfiles torneados con cantos suaves (radio, altura)
def torno(perfil, lados=40):
    v = [(r * math.cos(2 * math.pi * q / lados), r * math.sin(2 * math.pi * q / lados), z) for r, z in perfil for q in range(lados)]
    c = [(i * lados + q, i * lados + (q + 1) % lados, (i + 1) * lados + (q + 1) % lados, (i + 1) * lados + q) for i in range(len(perfil) - 1) for q in range(lados)]
    return v, c
casq = [(0.02, .80), (.20, .80), (.235, .82), (.245, .85), (.245, .90), (.225, .925), (.225, .95), (.245, .97), (.25, 1.0), (.25, 1.05), (.235, 1.075),
        (.19, 1.12), (.15, 1.2), (.135, 1.29), (.135, 1.33), (.15, 1.34), (.155, 1.36), (.155, 1.39), (.145, 1.405), (.09, 1.41)]
palo = [(.088, 1.36), (.088, 1.42)] + [(.088, z) for z in np.linspace(1.5, 5.0, 36)] + [(.08, 5.035), (.055, 5.06), (.0, 5.07)]
partes = [('Casquillo', *torno(casq), 1), ('Palo', *torno(palo, 24), 2)]
duros = [(objeto(n, v, c), m) for n, v, c, m in partes]

# Oclusión ambiental horneada en vértices
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
w0 = bpy.data.worlds.new('w'); sc.world = w0; w0.light_settings.distance = 0.55
piso = objeto('Piso', [(-4, -4, PISO), (4, -4, PISO), (4, 4, PISO), (-4, 4, PISO)], [(0, 1, 2, 3)])
mat = bpy.data.materials.new('Marmol')
for o in [mechas, piso] + [d[0] for d in duros]:
    o.data.materials.append(mat)
def hornear(o):
    at = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = at
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    b = np.empty(len(at.data) * 4, 'f4'); o.data.color_attributes['ao'].data.foreach_get('color', b)
    return b.reshape(-1, 4)[:, 0]

ESC = 32767 / 5.2
def empaca(p, n, ao):
    y = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)          # z arriba -> y arriba
    return (np.round(y(p) * ESC).astype('<i2').tobytes(), np.round(y(n) * 127).astype('i1').tobytes(),
            np.round(np.clip(ao, 0, 1) * 255).astype('u1').tobytes())
ao = hornear(mechas)
print('AO mechas', ao.min(), ao.mean(), ao.max())
a, b, c = empaca(P, N, ao)
VP, VN, VA, VM, IX = [], [], [], [], []
off = 0
for o, m in duros:
    me = o.data
    VP.append(np.array([v.co[:] for v in me.vertices])); VN.append(np.array([v.normal[:] for v in me.vertices])); VA.append(hornear(o))
    VM.append(np.full(len(me.vertices), m, 'u1'))
    me.calc_loop_triangles(); IX.append(np.array([t.vertices[:] for t in me.loop_triangles]) + off); off += len(me.vertices)
d, e, f = empaca(np.concatenate(VP), np.concatenate(VN), np.concatenate(VA))
ix = np.concatenate(IX).astype('<u2')
with open(BIN, 'wb') as fh:
    fh.write(struct.pack('<6I', MECHAS, ANILLOS, w, off, ix.size, 0))
    for x in (a, d, ix.tobytes(), b, e, c, f, np.concatenate(VM).tobytes()): fh.write(x)
print('vertices', len(P) + off)

# Archivo .blend con luz y cámara, y vista de control
nt = mat; nt.use_nodes = True
bs = next(n for n in nt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.86, .93, .9, 1); bs.inputs['Roughness'].default_value = .55
lu = bpy.data.lights.new('Sol', 'AREA'); lu.energy = 420; lu.size = 2; lo = bpy.data.objects.new('Sol', lu); lo.location = (-3.2, -3.4, 4); lo.rotation_euler = (math.radians(48), 0, math.radians(-43)); bpy.context.collection.objects.link(lo)
ca = bpy.data.cameras.new('Camara'); ca.lens = 50; co = bpy.data.objects.new('Camara', ca); co.location = (0, -7.2, 1.1); co.rotation_euler = (math.radians(84), 0, 0); bpy.context.collection.objects.link(co); sc.camera = co
sc.render.resolution_x = 900; sc.render.resolution_y = 900; sc.cycles.samples = 24; sc.render.filepath = PNG
bpy.ops.wm.save_as_mainfile(filepath=BLEND); bpy.ops.render.render(write_still=True)
