"""Turns virtual-office.blend into one mesh per zone with a shared bake UV layout.
Writes work.blend (input of bake.py), raw.glb and public/models/manifest.json.
The source virtual-office.blend is not included in the repository.
Usage: blender -b --disable-autoexec virtual-office.blend -P prepare.py -- WORK_DIR MODELS_DIR
"""
import bpy, bmesh, json, math, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

WORK, MODELS = sys.argv[sys.argv.index('--') + 1:]
scene = bpy.context.scene

# Last o.NNN number of each run of objects that belongs to a zone (names are stable in the source file).
RUNS = [(246, 'Room'), (590, 'Bookshelf'), (603, 'Whiteboard'), (782, 'Workshop'), (783, 'Room'),
        (832, 'MeetingRoom'), (859, 'Room'), (883, 'Achievements'), (932, 'Coffee'), (933, 'Room'),
        (1020, 'Workstation'), (1045, 'PersonalDesk'), (1047, 'Room'), (1072, 'Lounge'), (1089, 'Room'),
        (1093, 'Stand_1'), (1097, 'Stand_2'), (1101, 'Stand_3'), (1139, 'Contact'), (1253, 'Room')]
ANCHORS = {'e': 'MeetingRoom', 'e.001': 'MeetingRoom', 'e.002': 'MeetingRoom', 'e.003': 'MeetingRoom',
           'e.004': 'MeetingRoom', 'e.005': 'Workstation', 'e.006': 'Workstation', 'e.007': 'Workstation',
           'e.008': 'Stand_1', 'e.009': 'Stand_2', 'e.010': 'Stand_3', 'e.011': 'Contact', 'e.012': 'Contact',
           'e.013': 'Amr_Chair', 'hd': 'Amr_Head', 'av': 'Amr_Body'}
CURVES = {'u': 'Bookshelf', 'u.001': 'Bookshelf', 'u.002': 'Workshop', 'u.003': 'Workshop', 'u.009': 'Cat',
          **{f'u.00{i}': 'Coffee' for i in range(4, 9)}}
ATLAS0 = {'Room', 'Whiteboard'}  # the rest use atlas 1
PIVOTS = {'Amr_Head': (4.96, 4.27, 1.56), 'Amr_Chair': (4.95, 4.22, 0.0)}           # neck, chair column

def zone_of(o):
    mats = {s.material.name for s in o.material_slots if s.material}
    if 'glass' in mats: return 'Glass'
    if mats & {'cat', 'cato'}: return 'Cat'
    if o.name in ('o.1032', 'o.1033', 'o.1034', 'o.1035', 'o.1036', 'o.1037'): return 'Robot'
    p = o.parent
    while p:
        if p.name in ANCHORS: return ANCHORS[p.name]
        p = p.parent
    if o.name in CURVES: return CURVES[o.name]
    n = int(o.name.split('.')[1]) if '.' in o.name else 0
    return next(z for last, z in RUNS if n <= last)

# --- real meshes with modifiers applied, in world space ---
geo = [o for o in scene.objects if o.type in ('MESH', 'CURVE', 'FONT')]
zones = {o.name: zone_of(o) for o in geo}
for o in geo:
    for m in [m for m in o.modifiers if m.type == 'WEIGHTED_NORMAL']: o.modifiers.remove(m)
dg = bpy.context.evaluated_depsgraph_get()
meshes = {o.name: bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg) for o in geo}
worlds = {o.name: o.matrix_world.copy() for o in scene.objects}
for o in [o for o in scene.objects if o.type == 'LIGHT']:
    o.parent = None; o.matrix_world = worlds[o.name]
for o in [o for o in scene.objects if o.type in ('MESH', 'CURVE', 'FONT', 'EMPTY')]:
    bpy.data.objects.remove(o)
objs = {}
for name, me in meshes.items():
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); objs[name] = o

# --- triangle reduction ---
def tris(me): return sum(len(p.vertices) - 2 for p in me.polygons)

def as_box(me):
    """A slightly bevelled box (188 triangles) becomes a plain one (12). Round cushions are kept."""
    if (len(me.vertices), len(me.polygons)) != (96, 98): return False
    lo = [min(v.co[i] for v in me.vertices) for i in range(3)]
    hi = [max(v.co[i] for v in me.vertices) for i in range(3)]
    face = max((p for p in me.polygons if abs(p.normal.x) > .99), key=lambda p: p.area, default=None)
    if face is None or hi[1] - max(me.vertices[i].co.y for i in face.vertices) > .025: return False
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = [hi[i] if v.co[i] > 0 else lo[i] for i in range(3)]
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    return True

def ratio(mat, n):
    if mat == 'beard': return .11
    if mat == 'hair': return .18 if n > 1000 else .4
    if mat in ('hood', 'jean'): return .28
    if mat == 'cat': return .3
    return .5 if n >= 300 else 1

before = sum(tris(o.data) for o in objs.values())
for name, o in objs.items():
    if as_box(o.data): continue
    mat = o.data.materials[0].name if o.data.materials else ''
    r = ratio(mat, tris(o.data))
    if r < 1:
        o.modifiers.new('d', 'DECIMATE').ratio = r
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear(); o.data = me
print('TRIS', before, '->', sum(tris(o.data) for o in objs.values()))

# Leaves are single-sided strips, many wound away from the viewer: turn each face towards the office camera.
CAMERA = Vector((25.78, -15.58, 19.76))
for name, o in objs.items():
    if not (o.data.materials and o.data.materials[0].name.startswith('leaf')): continue
    w = worlds[name]; rot = w.to_3x3()
    for p in o.data.polygons:
        if (rot @ p.normal).dot(CAMERA - w @ p.center) < 0: p.flip()

# Wood grain uses object coordinates, which joining would change: keep them in an attribute.
for name, o in objs.items():
    me = o.data
    a = me.attributes.new('oco', 'FLOAT_VECTOR', 'POINT')
    for i, v in enumerate(me.vertices): a.data[i].vector = v.co
    if 'UVMap' not in me.uv_layers: me.uv_layers.new(name='UVMap')
    me.transform(worlds[name])
    if worlds[name].determinant() < 0: me.flip_normals()
for mat in bpy.data.materials:
    if not mat.node_tree: continue
    nt = mat.node_tree
    for link in [l for l in nt.links if l.from_node.type == 'TEX_COORD' and l.from_socket.name == 'Object']:
        attr = nt.nodes.new('ShaderNodeAttribute'); attr.attribute_name = 'oco'
        nt.links.new(attr.outputs['Vector'], link.to_socket)

# --- one object per zone ---
joined = {}
for zone in sorted(set(zones.values())):
    group = [objs[n] for n in sorted(objs) if zones[n] == zone]
    with bpy.context.temp_override(active_object=group[0], object=group[0], selected_objects=group, selected_editable_objects=group):
        if len(group) > 1: bpy.ops.object.join()
    o = group[0]; o.name = o.data.name = zone; joined[zone] = o

# --- bake UVs: unwrap each atlas together, then give visible things more texels ---
MAT_WEIGHT = {'boardm': 2.4, 'cert': 2.0, 'citynight': 1.8, 'neonA': 3.0, 'neonT': 3.0, 'hair': .5, 'beard': .5, 'soil': .5}

# Faces pressed against something else (floor under planks, backs of books) need almost no texels.
verts, faces = [], []
for z, o in joined.items():
    if z == 'Glass': continue
    faces += [[len(verts) + i for i in p.vertices] for p in o.data.polygons]
    verts += [v.co.copy() for v in o.data.vertices]
solid = BVHTree.FromPolygons(verts, faces)

def covered(face):
    c, n = face.calc_center_median(), face.normal
    return all(solid.ray_cast(p + n * 2e-4, n, .045)[0] is not None for p in [c] + [c.lerp(v.co, .85) for v in face.verts])

def weight(face, mats):
    if covered(face): return .12
    n, c = face.normal, face.calc_center_median()
    name = mats[face.material_index].name if mats else ''
    if n.z < -.7 or (c.x < -.15 and n.x < -.7) or (c.y > 9.15 and n.y > .7): return .12   # never seen
    if n.y > .7 or n.x < -.7: return .35                                                   # faces away from every camera
    if name.startswith('scr'): return 1.8
    return MAT_WEIGHT.get(name, 1.0)

def islands(bm, uv):
    """Faces connected through shared UV coordinates."""
    seen = set()
    for start in bm.faces:
        if start in seen: continue
        stack, island = [start], []
        seen.add(start)
        while stack:
            f = stack.pop(); island.append(f)
            for loop in f.loops:
                other = loop.link_loop_radial_next
                g = other.face
                if g not in seen and (loop[uv].uv - other.link_loop_next[uv].uv).length < 1e-5 \
                        and (loop.link_loop_next[uv].uv - other[uv].uv).length < 1e-5:
                    seen.add(g); stack.append(g)
        yield island

for atlas in (0, 1):
    group = [o for z, o in joined.items() if z != 'Glass' and (z in ATLAS0) == (atlas == 0)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:
        uvs = o.data.uv_layers
        uvs.new(name='bake', do_init=False); uvs.active = uvs['bake']; uvs['UVMap'].active_render = True
        o.select_set(True)
    bpy.context.view_layer.objects.active = group[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    for o in group:
        bm = bmesh.from_edit_mesh(o.data); uv = bm.loops.layers.uv['bake']
        bm.normal_update()
        for island in list(islands(bm, uv)):
            w = weight(max(island, key=lambda f: f.calc_area()), o.data.materials)
            loops = [l for f in island for l in f.loops]
            mid = sum((l[uv].uv for l in loops), Vector((0, 0))) / len(loops)
            for l in loops: l[uv].uv = mid + (l[uv].uv - mid) * w
        bmesh.update_edit_mesh(o.data)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=3 / 2048, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    used = area = 0
    big = (0, 0)
    for o in group:
        uv = o.data.uv_layers['bake'].data
        for p in o.data.polygons:
            top = p.normal.z > .9 and p.area > .2
            before_used = used
            pts = [uv[i].uv for i in p.loop_indices]
            used += abs(sum(a.x * b.y - b.x * a.y for a, b in zip(pts, pts[1:] + pts[:1]))) / 2
            area += p.area
            if top and 2048 * math.sqrt((used - before_used) / p.area) > big[0]: big = (2048 * math.sqrt((used - before_used) / p.area), p.area)
    print(f'ATLAS {atlas}: {used:.0%} used, about {big[0]:.0f} px/m on large visible floors and tables')

for zone, pivot in PIVOTS.items():
    o = joined[zone]; o.data.transform(Matrix.Translation(-Vector(pivot))); o.location = pivot
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=f'{WORK}/work.blend', copy=True)

# --- manifest and GLB (one trivial material per atlas, one UV set, no normals) ---
def three(o):
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    r = lambda v: [round(x, 3) for x in v]
    return {'min': r((lo[0], lo[2], -hi[1])), 'max': r((hi[0], hi[2], -lo[1]))}

nodes = {z: {'atlas': None if z == 'Glass' else 0 if z in ATLAS0 else 1, 'triangles': tris(o.data), 'box': three(o)}
         for z, o in joined.items()}
for z, p in PIVOTS.items():
    nodes[z]['pivot'] = [round(p[0], 3), round(p[2], 3), round(-p[1], 3)]
manifest = {
    'atlases': {t: [f'office-{t}-0.webp', f'office-{t}-1.webp'] for t in ('night', 'day')},
    'background': {'night': '#11151E', 'day': '#DDE4E6'},
    'officeViewShiftX': round(bpy.data.objects['c'].data.shift_x, 4),   # lens shift of the office camera
    'glass': {'night': {'color': '#4E6470', 'opacity': 0.12}, 'day': {'color': '#8EA4AE', 'opacity': 0.18}},
    'triangles': sum(n['triangles'] for n in nodes.values()), 'nodeCount': len(nodes), 'nodes': nodes,
}
with open(f'{MODELS}/manifest.json', 'w') as f: json.dump(manifest, f, indent=1)

flat = {name: bpy.data.materials.new(name) for name in ('atlas0', 'atlas1', 'atlasGlass')}
for z, o in joined.items():
    me = o.data
    me.materials.clear()
    me.materials.append(flat['atlasGlass' if z == 'Glass' else 'atlas0' if z in ATLAS0 else 'atlas1'])
    me.polygons.foreach_set('material_index', [0] * len(me.polygons))
    me.attributes.remove(me.attributes['oco'])
    if z != 'Glass': me.uv_layers.remove(me.uv_layers['UVMap'])
    else:
        while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
# Compression rewrites mesh node transforms, so pivot nodes are empties with the mesh as a child.
for z in PIVOTS:
    o = joined[z]; o.name = o.data.name = f'{z}_mesh'
    e = bpy.data.objects.new(z, None); scene.collection.objects.link(e); e.location = o.location
    o.parent = e; o.location = (0, 0, 0)
bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects: o.select_set(o.type in ('MESH', 'EMPTY'))
bpy.ops.export_scene.gltf(filepath=f'{WORK}/raw.glb', export_format='GLB', use_selection=True,
                          export_normals=False, export_materials='EXPORT', export_yup=True)
print('NODES', {z: (n['atlas'], n['triangles']) for z, n in nodes.items()}, manifest['triangles'])
