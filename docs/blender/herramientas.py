"""Cubeta, cepillo y atomizador de Baemi para las páginas internas. Uso:
Blender -b --factory-startup -P herramientas.py -- <cubeta|cepillo|atomizador> <carpeta de salida> <vista.png>
Exporta un binario: vértices, índices; posición int16, normal int8x4, oclusión, material y parte (uint8).
Materiales: 0 mate, 1 brillante, 2 amarillo, 3 agua. Partes: 0 cuerpo, 1 móvil (asa o gatillo), 2 agua, 3 espuma.
"""
import bpy, sys, math, struct
import numpy as np
from mathutils import Vector
CUAL, SALIDA, PNG = sys.argv[sys.argv.index('--') + 1:]
rng = np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
PISO = -1.0
objs = []

def pon(nombre, v, c, mat, parte, liso=True):
    m = bpy.data.meshes.new(nombre); m.from_pydata([tuple(x) for x in v], [], c); m.update()
    m.polygons.foreach_set('use_smooth', [liso] * len(m.polygons))
    o = bpy.data.objects.new(nombre, m); bpy.context.collection.objects.link(o)
    objs.append((o, mat, parte)); return o

def torno(perfil, lados=64, ex=1, ey=1):
    v = [(r * ex * math.cos(2 * math.pi * q / lados), r * ey * math.sin(2 * math.pi * q / lados), z) for r, z in perfil for q in range(lados)]
    c = [(i * lados + q, i * lados + (q + 1) % lados, (i + 1) * lados + (q + 1) % lados, (i + 1) * lados + q) for i in range(len(perfil) - 1) for q in range(lados)]
    return v, c

def tubo(eje, g, lados=12):
    eje = np.array(eje, float); g = np.broadcast_to(g, len(eje))
    t = np.gradient(eje, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)
    n = np.cross(t[0], [0.31, 0.9, 0.12]); n /= np.linalg.norm(n); v = []
    for i in range(len(eje)):
        n = n - t[i] * n.dot(t[i]); n /= np.linalg.norm(n); b = np.cross(t[i], n)
        v += [eje[i] + (n * math.cos(a) + b * math.sin(a)) * g[i] for a in 2 * np.pi * np.arange(lados) / lados]
    c = [(i * lados + q, i * lados + (q + 1) % lados, (i + 1) * lados + (q + 1) % lados, (i + 1) * lados + q) for i in range(len(eje) - 1) for q in range(lados)]
    return v, c + [tuple(range(lados))[::-1], tuple(range(len(v) - lados, len(v)))]

def placa(nombre, puntos, grueso, canto, mat, parte):
    """Silueta en XZ con grosor en Y y cantos redondeados."""
    n = len(puntos)
    v = [(x, -grueso / 2, z) for x, z in puntos] + [(x, grueso / 2, z) for x, z in puntos]
    o = pon(nombre, v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], mat, parte)
    m = o.modifiers.new('b', 'BEVEL'); m.width = canto; m.segments = 4; m.limit_method = 'ANGLE'; m.angle_limit = 0.5
    o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o

def suave(pts, pasos=7):
    """Curva cerrada Catmull-Rom."""
    P = np.array(pts, float); n = len(P); out = []
    for i in range(n):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
        for t in np.arange(pasos) / pasos:
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return out

if CUAL == 'cubeta':
    R0, R1, H = 0.70, 1.0, 1.72                        # radio abajo, arriba y altura
    r = lambda z: R0 + (R1 - R0) * (z - PISO) / H
    ext = [(0, PISO + .05), (R0 - .1, PISO + .05), (R0 - .06, PISO), (R0, PISO), (R0 + .012, PISO + .03)]
    for z in np.linspace(PISO + .1, PISO + H - .3, 14): ext.append((r(z), z))
    for z0 in (PISO + H - .27, PISO + H - .15):        # dos costillas
        ext += [(r(z0) + .0, z0 - .02), (r(z0) + .045, z0 - .005), (r(z0) + .045, z0 + .035), (r(z0), z0 + .05)]
    t = PISO + H
    ext += [(R1 + .0, t - .06), (R1 + .075, t - .05), (R1 + .09, t - .02), (R1 + .075, t + .02), (R1 + .02, t + .035), (R1 - .035, t + .015), (R1 - .05, t - .03)]
    for z in np.linspace(t - .1, PISO + .1, 16): ext.append((r(z) - .05, z))
    ext += [(0, PISO + .1)]
    pon('Cubeta', *torno(ext, 96), 0, 0)
    ze = t - .13
    for s in (-1, 1):
        v, c = tubo([(s * (r(ze) - .01), 0, ze), (s * (r(ze) + .06), 0, ze), (s * (r(ze) + .12), 0, ze), (s * (r(ze) + .13), 0, ze)], [.15, .15, .13, .06], 24)
        pon('Oreja', v, c, 1, 0)
    a = np.linspace(0, math.pi, 60); ra = r(ze) + .09
    pon('Asa', *tubo(np.stack([ra * np.cos(a), 0 * a, ze + 1.18 * np.sin(a) ** .8], 1), .034), 1, 1)
    am = a[(a > 1.18) & (a < math.pi - 1.18)]
    pon('Mango', *tubo(np.stack([ra * np.cos(am), 0 * am, ze + 1.18 * np.sin(am) ** .8], 1), .088, 18), 2, 1)
    # superficie de agua en radio 1 y z 0: el sombreador le da nivel
    ra = np.linspace(0, 1, 26); pon('Agua', *torno([(x, 0) for x in ra], 72), 3, 2)
    for i in range(34):
        d = math.sqrt((i + .5) / 34) * .82; f = i * 2.39996
        rad = rng.uniform(.17, .29) * (1.12 - .35 * d)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=rad, location=(d * math.cos(f), d * math.sin(f), .22 * (1 - d * d) + rng.uniform(-.02, .05)))
        o = bpy.context.object; o.name = 'Espuma'; bpy.ops.object.shade_smooth(); bpy.ops.object.transform_apply(); objs.append((o, 1, 3))

if CUAL == 'cepillo':
    # base en forma de plancha: largo en X, punta a la derecha
    N = 72; f = 2 * np.pi * np.arange(N) / N
    cx = np.cos(f); sx = np.sin(f)
    L = 1.5 * np.sign(cx) * np.abs(cx) ** .8
    W = .66 * np.sign(sx) * np.abs(sx) ** .75 * np.where(L > 0, 1 - .42 * (np.abs(L) / 1.5) ** 2, 1 - .1 * (np.abs(L) / 1.5) ** 2)
    capas = [(.0, -.21), (.93, -.21), (.985, -.19), (1.0, -.14), (1.0, .02), (.985, .08), (.94, .12), (.80, .155), (.0, .175)]
    v = [(L[q] * k, W[q] * k, z) for k, z in capas for q in range(N)]
    pon('Base', v, [(i * N + q, i * N + (q + 1) % N, (i + 1) * N + (q + 1) % N, (i + 1) * N + q) for i in range(len(capas) - 1) for q in range(N)], 1, 0)
    e = [(-1.05, .05), (-1.06, .32), (-.98, .62), (-.74, .80), (-.35, .85), (.1, .83), (.5, .74), (.78, .52), (.9, .25), (.93, .05)]
    e = np.array(e); u = np.linspace(0, len(e) - 1, 70)
    e = np.stack([np.interp(u, range(len(e)), e[:, 0]), np.interp(u, range(len(e)), e[:, 1])], 1)
    for _ in range(14): e[1:-1] = (e[:-2] + 2 * e[1:-1] + e[2:]) / 4
    v, c = tubo(np.stack([e[:, 0], 0 * u, e[:, 1]], 1), .15 + .05 * np.sin(np.linspace(0, math.pi, 70)) ** 2, 20)
    pon('Mango', v, c, 2, 0)
    # cerdas: penachos que se abren hacia afuera
    V, C = [], []
    for ix in np.linspace(-.92, .92, 17):
        for iy in np.linspace(-.82, .82, 7):
            x = ix * 1.42; ancho = np.interp(abs(x), [0, 1.1, 1.5], [.62, .5, .2]) * (1 - .3 * max(0, x) / 1.5); y = iy * ancho
            for k in range(7):
                q = rng.uniform(0, 6.28); d = rng.uniform(.015, .05); ab = .16
                p0 = np.array([x + d * math.cos(q), y + d * math.sin(q), -.2])
                p1 = np.array([x * (1 + ab * .9) + 2.2 * d * math.cos(q) + rng.normal(0, .018), y * (1 + ab * 2.4) + 2.2 * d * math.sin(q) + rng.normal(0, .018), PISO + .02 + rng.uniform(0, .05)])
                m = (p0 + p1) / 2 + np.array([x * .02, y * .1, .02])
                tt = np.linspace(0, 1, 6)[:, None]
                v, c = tubo((1 - tt) ** 2 * p0 + 2 * tt * (1 - tt) * m + tt ** 2 * p1, [.024, .024, .024, .023, .022, .012], 5)
                o0 = len(V); V += list(v); C += [tuple(i + o0 for i in cc) for cc in c]
    pon('Cerdas', V, C, 0, 0)

if CUAL == 'atomizador':
    perfil = [(0, -1.0), (.50, -1.0), (.56, -.97), (.58, -.9), (.585, -.5), (.57, -.05), (.53, .16), (.44, .34), (.33, .47), (.25, .56), (.22, .62), (.22, .74)]
    e = np.array(perfil); u = np.linspace(0, len(e) - 1, 60)
    e = np.stack([np.interp(u, range(len(e)), e[:, 0]), np.interp(u, range(len(e)), e[:, 1])], 1)
    for _ in range(12): e[1:-1] = (e[:-2] + 2 * e[1:-1] + e[2:]) / 4
    pon('Botella', *torno([tuple(x) for x in e], 72, 1, .78), 0, 0)
    pon('Etiqueta', *torno([(.588, -.78), (.602, -.77), (.602, -.18), (.588, -.17)], 72, 1, .78), 1, 0)
    # tapa estriada
    L = 96; V = []; tp = [(.0, .62), (.265, .62), (.29, .64), (.29, .86), (.27, .885), (.0, .89)]
    for rr, z in tp: V += [((rr + (.012 if q % 4 < 2 and rr > .28 else 0)) * math.cos(2 * math.pi * q / L), (rr + (.012 if q % 4 < 2 and rr > .28 else 0)) * math.sin(2 * math.pi * q / L), z) for q in range(L)]
    pon('Tapa', V, [(i * L + q, i * L + (q + 1) % L, (i + 1) * L + (q + 1) % L, (i + 1) * L + q) for i in range(len(tp) - 1) for q in range(L)], 2, 0)
    # cabezal: boquilla hacia la izquierda, lomo hacia atrás
    placa('Cabezal', suave([(-.72, 1.40), (-.74, 1.23), (-.45, 1.17), (-.22, 1.10), (-.17, .95), (-.16, .87), (.17, .87), (.2, 1.0), (.36, 1.12), (.62, 1.16), (.68, 1.27), (.5, 1.42), (.1, 1.52), (-.35, 1.49)]), .36, .085, 1, 0)
    v, c = tubo([(-.66, 0, 1.31), (-.70, 0, 1.31), (-.88, 0, 1.31), (-.93, 0, 1.31), (-.935, 0, 1.31)], [.12, .15, .15, .13, .05], 24)
    pon('Boquilla', v, c, 2, 0)
    placa('Gatillo', suave([(-.30, 1.18), (-.47, 1.18), (-.50, 1.0), (-.56, .80), (-.70, .58), (-.80, .50), (-.76, .44), (-.62, .50), (-.46, .70), (-.38, .92)]), .2, .05, 2, 1)

# --- oclusión y exportación
piso = bpy.data.meshes.new('Piso'); piso.from_pydata([(-5, -5, PISO), (5, -5, PISO), (5, 5, PISO), (-5, 5, PISO)], [], [(0, 1, 2, 3)])
op = bpy.data.objects.new('Piso', piso); bpy.context.collection.objects.link(op)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48
w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .8
mat = bpy.data.materials.new('Marmol'); mat.use_nodes = True
b = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.86, .93, .9, 1); b.inputs['Roughness'].default_value = .5
am = bpy.data.materials.new('Amarillo'); am.use_nodes = True
b = next(n for n in am.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (1, .68, .1, 1)
dg = bpy.context.evaluated_depsgraph_get(); listos = []
for o, m, p in objs:                                    # aplica modificadores
    if o.modifiers:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    o.data.materials.clear(); o.data.materials.append(am if m == 2 else mat); listos.append((o, m, p))
op.data.materials.append(mat)
P, N, A, M, Q, I = [], [], [], [], [], []; off = 0
for o, m, p in listos:                                  # el agua y la espuma no tapan al hornear
    if p >= 2: o.hide_render = True
for o, m, p in listos:
    me = o.data; n = len(me.vertices)
    if p < 2:
        at = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        x = np.empty(n * 4, 'f4'); me.color_attributes['ao'].data.foreach_get('color', x); ao = x.reshape(-1, 4)[:, 0]
    else:
        zs = np.array([v.co.z for v in me.vertices]); ao = np.ones(n) if p == 2 else np.clip(.12 + .62 * np.clip(np.array([v.normal.z for v in me.vertices]) * .75 + .3, 0, 1), 0, 1)
    P += [v.co[:] for v in me.vertices]; N += [v.normal[:] for v in me.vertices]; A.append(ao); M += [m] * n; Q += [p] * n
    me.calc_loop_triangles(); I.append(np.array([t.vertices[:] for t in me.loop_triangles]) + off); off += n
P, N, A, I = np.array(P), np.array(N), np.concatenate(A), np.concatenate(I)
yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
N4 = np.zeros((len(P), 4)); N4[:, :3] = yup(N)
with open(f'{SALIDA}/{CUAL}.bin', 'wb') as fh:
    fh.write(struct.pack('<2I', len(P), I.size)); fh.write(I.astype('<u4').tobytes())
    fh.write(np.round(N4 * 127).astype('i1').tobytes()); fh.write(np.round(yup(P) * 32767 / 2.6).astype('<i2').tobytes())
    for x in (np.clip(A, 0, 1) * 255, np.array(M), np.array(Q)): fh.write(np.round(x).astype('u1').tobytes())
print('LISTO', CUAL, len(P), I.size // 3, 'max', np.abs(P).max().round(2), 'ao', A.mean().round(2))
# vista de control
for o, m, p in listos:
    o.hide_render = False
    if p == 2: o.scale = (.9, .9, 1); o.location.z = .35
    if p == 3: o.scale = (.9, .9, .9); o.location.z = .45
lu = bpy.data.lights.new('Sol', 'AREA'); lu.energy = 420; lu.size = 2; lo = bpy.data.objects.new('Sol', lu); lo.location = (-3.2, -3.4, 4); lo.rotation_euler = (math.radians(48), 0, math.radians(-43)); bpy.context.collection.objects.link(lo)
ca = bpy.data.cameras.new('Camara'); ca.lens = 58; co = bpy.data.objects.new('Camara', ca); co.location = (1.6, -6.6, 3.2); co.rotation_euler = (Vector((0, 0, .15)) - co.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(co); sc.camera = co
sc.render.resolution_x = sc.render.resolution_y = 640; sc.cycles.samples = 24; sc.render.filepath = PNG
bpy.ops.wm.save_as_mainfile(filepath=f'{sys.argv[sys.argv.index("-P") + 1].rsplit("/", 1)[0]}/{CUAL}.blend'); bpy.ops.render.render(write_still=True)
