"""Bakes full colour (light, emission, textures) of work.blend into the two atlases, night and day.
Usage: blender -b --disable-autoexec work.blend -P bake.py -- WORK_DIR MODELS_DIR [--times night,day]
       [--size 2048] [--samples 32] [--preview] [--develop] [--phone DIR] [--pictures DIR]
       [--atlases 0,1]
--preview renders the office camera instead of baking. --develop only redoes denoise and colour from the
baked .exr files in WORK_DIR, which is enough after changing EXPOSURE.
--phone renders the phone office still from the original .blend into DIR (1170 and 585 wide).
--pictures writes the approved office pictures into DIR with the stand screens of screens.py: only those three
faces are rendered (from the original .blend) and pasted over the picture, matched to its colours.
The source virtual-office.blend and the original office pictures (design-src/) are not included in the repository.
"""
import argparse, math, sys, time
from pathlib import Path
import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.append(str(Path(__file__).parent))
import screens

ap = argparse.ArgumentParser()
ap.add_argument('work'); ap.add_argument('models')
ap.add_argument('--times', default='night,day'); ap.add_argument('--size', type=int, default=2048)
ap.add_argument('--samples', type=int, default=32); ap.add_argument('--preview', action='store_true')
ap.add_argument('--develop', action='store_true')
ap.add_argument('--phone'); ap.add_argument('--pictures')
ap.add_argument('--atlases', default='0,1')   # the stands are in atlas 1
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
ATLAS0 = {'Room', 'Whiteboard'}   # as in prepare.py
ATLASES = [int(i) for i in args.atlases.split(',')]
EXPOSURE = {'night': .35, 'day': .5}   # matched to the approved office pictures
BACKGROUND = {'night': '11151e', 'day': 'dde4e6'}
scene = bpy.context.scene
NIGHT_LAMPS_AT_DAY = {'bulb': 1.0, 'lsh': .8, 'cube': .3, 'lant': .5}   # emission strength by day

# ---------------- day ----------------
def linear(hexcol):
    c = [int(hexcol[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def day_backdrop():
    """Recolours the night window picture: blue sky with clouds, sand pyramids, pale city, green palms."""
    img = bpy.data.images['night.png']
    w, h = img.size
    px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)[::-1]
    rgb = np.round(px[..., :3] * 255)
    y, x = np.mgrid[0:h, 0:w]
    t = (y / h)[..., None]
    out = np.array([150, 190, 222]) * (1 - t) + np.array([233, 232, 222]) * t          # sky
    for cx, cy, rx in [(.16, .18, .09), (.20, .16, .06), (.50, .30, .11), (.55, .28, .06), (.82, .12, .10)]:
        out[((x / w - cx) / rx) ** 2 + ((y / h - cy) / (rx * .42)) ** 2 < 1] = (244, 246, 247)
    def near(col, tol): return (np.abs(rgb - col).max(axis=-1) <= tol) & (y > h * .5)
    out[near((80, 58, 78), 7)] = (214, 191, 150)                                        # pyramids
    out[near((62, 48, 74), 6)] = (190, 165, 128)
    out[near((28, 30, 56), 5)] = (176, 184, 190)                                        # far buildings
    out[near((16, 18, 36), 5)] = (205, 206, 204)                                        # near buildings
    windows = (y > h * .6) & (((rgb[..., 0] > 200) & (rgb[..., 1] > 140)) | ((rgb[..., 1] > 170) & (rgb[..., 0] < 160)))
    out[windows] = (140, 158, 176)
    out[near((8, 10, 23), 5)] = (72, 122, 78)                                           # palms
    day = bpy.data.images.new('day.png', w, h, alpha=True)
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = out / 255
    day.pixels.foreach_set(rgba[::-1].ravel()); day.pack()
    return day

def principled(name): return next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

def set_day():
    for o in scene.objects:
        if o.type == 'LIGHT': o.hide_render = True
    for name, strength in NIGHT_LAMPS_AT_DAY.items():
        principled(name).inputs['Emission Strength'].default_value = strength
    for name, col in [('wall', 'bcc7ce'), ('wall2', 'b4c0c9'), ('slab', '7d909c')]:
        principled(name).inputs['Base Color'].default_value = linear(col)
    # The sun's reflection washes out floors and table tops in the baked day picture.
    for name in ('fl0', 'fl1', 'fl2', 'fl3', 'wood', 'wdark'):
        principled(name).inputs['Specular IOR Level'].default_value = .08
    backdrop = day_backdrop()
    for n in bpy.data.materials['citynight'].node_tree.nodes:
        if n.type == 'TEX_IMAGE': n.image = backdrop
    principled('citynight').inputs['Emission Strength'].default_value = 1.1
    principled('citynight').inputs['Base Color'].default_value = (0, 0, 0, 1)
    for link in list(principled('citynight').inputs['Base Color'].links):
        bpy.data.materials['citynight'].node_tree.links.remove(link)
    bg = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = linear('cfdcea'); bg.inputs['Strength'].default_value = .75
    # Low sun from the window side; the room has no ceiling, so it lights the floor and leaves long shadows.
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.6; sun.color = (1, .87, .68); sun.angle = math.radians(2)
    o = bpy.data.objects.new('sun', sun); scene.collection.objects.link(o)
    o.rotation_euler = Vector((.70, -.38, -.60)).to_track_quat('-Z', 'Y').to_euler()

# ---------------- render and bake ----------------
def cycles():
    scene.render.engine = 'CYCLES'
    c = scene.cycles
    c.device = 'CPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 6; c.sample_clamp_indirect = 8
    scene.render.film_transparent = True
    scene.camera = bpy.data.objects['c']

def develop(exr, out):
    """Denoise the linear bake, then apply the scene's view transform, as a render would."""
    post = bpy.data.scenes.new('post')
    for k in ('view_transform', 'look', 'exposure', 'gamma'):
        setattr(post.view_settings, k, getattr(scene.view_settings, k))
    tree = bpy.data.node_groups.new('post', 'CompositorNodeTree')
    tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    src = tree.nodes.new('CompositorNodeImage'); src.image = bpy.data.images.load(exr)
    denoise = tree.nodes.new('CompositorNodeDenoise'); end = tree.nodes.new('NodeGroupOutput')
    tree.links.new(src.outputs['Image'], denoise.inputs['Image'])
    tree.links.new(denoise.outputs['Image'], end.inputs['Image'])
    post.compositing_node_group = tree
    r = post.render
    r.resolution_x = r.resolution_y = args.size
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGB'; r.image_settings.quality = 82
    r.filepath = out
    bpy.ops.render.render(write_still=True, scene=post.name)
    bpy.data.scenes.remove(post)

def bake(when):
    targets = []
    for mat in bpy.data.materials:
        if mat.node_tree:
            node = mat.node_tree.nodes.new('ShaderNodeTexImage'); mat.node_tree.nodes.active = node; targets.append(node)
    meshes = [o for o in scene.objects if o.type == 'MESH' and o.name != 'Glass']
    # One object per atlas bakes much faster than many. work.blend is not saved.
    by_name = {o.name: o for o in meshes}
    groups = []
    for names in (ATLAS0, set(by_name) - ATLAS0):
        group = [by_name[n] for n in sorted(names)]
        with bpy.context.temp_override(active_object=group[0], selected_editable_objects=group):
            if len(group) > 1: bpy.ops.object.join()
        groups.append(group[0])
    for i in ATLASES:
        target, t = groups[i], time.time()
        img = bpy.data.images.new(f'{when}{i}', args.size, args.size, float_buffer=True)
        for n in targets: n.image = img
        bpy.ops.object.select_all(action='DESELECT')
        target.select_set(True); bpy.context.view_layer.objects.active = target
        bpy.ops.object.bake(type='COMBINED', margin=8, margin_type='ADJACENT_FACES', use_clear=True)
        exr = f'{args.work}/{when}-{i}.exr'
        img.filepath_raw = exr; img.file_format = 'OPEN_EXR'; img.save()
        develop(exr, f'{args.models}/office-{when}-{i}.webp')
        print(f'BAKED {when} {i} in {time.time() - t:.0f} s', flush=True)

def phone(when):
    """The phone office: its own camera, without the stands and most plants, on the page background."""
    for o in scene.objects:
        n = int(o.name[2:]) if o.name.startswith('o.') else 0
        if 1090 <= n <= 1101 or 1140 <= n <= 1253 or (o.parent and o.parent.name in ('e.008', 'e.009', 'e.010')):
            o.hide_render = True
    cam = bpy.data.cameras.new('phone'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(23.4)
    o = bpy.data.objects.new('phone', cam); scene.collection.objects.link(o)
    o.location = (24.35, -14.05, 21.88)
    o.rotation_euler = (Vector((5.40, 4.90, .95)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = o
    scene.render.resolution_x, scene.render.resolution_y = 1170, 1400
    scene.render.filepath = f'{args.work}/phone-{when}.png'
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(scene.render.filepath)
    px = np.empty(1170 * 1400 * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(-1, 4)
    back = np.array([int(BACKGROUND[when][i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
    px[:, :3] = px[:, :3] * px[:, 3:] + back * (1 - px[:, 3:]); px[:, 3] = 1
    img.pixels.foreach_set(px.ravel())
    for width in (1170, 585):
        img.scale(width, width * 1400 // 1170)
        img.file_format = 'WEBP'; img.save(filepath=f'{args.phone}/phone-{when}-{width}.webp', quality=82)

def stand_screens(when):
    """Replaces the three screen faces in the approved office picture and leaves every other pixel alone."""
    source = {'night': 'bb90d8d1ec52c6f3fc4a8e4770454d17', 'day': 'ec473686a41f42c0b57081707de97b2f'}[when]
    w, h = 1920, 1200
    def pixels(path):
        img = bpy.data.images.load(str(path), check_existing=False)
        px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px)
        return px.reshape(h, w, 4)[::-1, :, :3]
    picture = pixels(Path(__file__).resolve().parents[2] / f'design-src/Virtual Office Portfolio-project/assets/{source}.jpg')

    # Each screen's corners in picture pixels, and how far every nearby pixel is inside it.
    y, x = np.mgrid[0:h, 0:w] + .5
    inside = np.full((h, w), -np.inf)
    for name in ('o.1093', 'o.1097', 'o.1101'):
        o = bpy.data.objects[name]
        pts = [world_to_camera_view(scene, scene.camera, o.matrix_world @ o.data.vertices[i].co) for i in o.data.polygons[0].vertices]
        pts = [(p.x * w, (1 - p.y) * h) for p in pts]
        turn = np.sign(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])))
        edges = [turn * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / np.hypot(b[0] - a[0], b[1] - a[1])
                 for a, b in zip(pts, pts[1:] + pts[:1])]
        inside = np.maximum(inside, np.minimum.reduce(edges))
    rows, cols = np.nonzero(inside > -8)

    r = scene.render
    r.resolution_x, r.resolution_y = w, h
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x = cols.min() / w, (cols.max() + 1) / w
    r.border_min_y, r.border_max_y = 1 - (rows.max() + 1) / h, 1 - rows.min() / h
    scene.cycles.use_denoising = True
    def render(tag):
        r.filepath = f'{args.work}/stands-{when}-{tag}.png'
        bpy.ops.render.render(write_still=True)
        return pixels(r.filepath)
    def plain(value):   # all three screens in one flat colour
        img = bpy.data.images.new('plain', 4, 4)
        img.pixels.foreach_set([value, value, value, 1] * 16); img.pack()
        for name in ('scratlas0.9', 'scrshop0.9', 'scrstudents0.9'):
            for n in bpy.data.materials[name].node_tree.nodes:
                if n.type == 'TEX_IMAGE': n.image = img
    old = render('old'); screens.use(); new = render('new')
    plain(1); white = render('white'); plain(0); black = render('black')

    # The picture was rendered with another engine: map our colours to its colours, measured on the old screens.
    core = inside > 2
    for c in range(3):
        order = np.argsort(old[..., c][core])
        bins = np.array_split(order, 48)
        at = [np.median(old[..., c][core][b]) for b in bins]
        to = np.maximum.accumulate([np.median(picture[..., c][core][b]) for b in bins])
        new[..., c] = np.interp(new[..., c], [0, *at, 1], [0, *to, 1])
    # What the camera really sees of a screen changes between white and black (parts sit behind the stand).
    seen = (white - black).mean(axis=-1)
    seen = np.clip((seen / np.median(seen[core]) - .4) / .4, 0, 1) * (inside > -2)
    grown = np.max([np.roll(seen, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)], axis=0)
    mask = grown[..., None]   # a pixel past the edge, so no old colour is left
    out = np.ones((h, w, 4), np.float32); out[..., :3] = picture * (1 - mask) + new * mask
    img = bpy.data.images.new(f'picture-{when}', w, h, alpha=True)
    img.pixels.foreach_set(out[::-1].ravel())
    img.file_format = 'PNG'; img.save(filepath=f'{args.pictures}/office-{when}.png')

times = args.times.split(',')
for when in times:
    original = Path(__file__).resolve().parents[2] / 'design-src/virtual-office.blend'
    bpy.ops.wm.open_mainfile(filepath=str(original) if args.phone or args.pictures else f'{args.work}/work.blend')
    scene = bpy.context.scene
    if not args.pictures: screens.use()
    cycles()
    scene.view_settings.exposure = EXPOSURE[when]
    if args.develop:
        for i in ATLASES: develop(f'{args.work}/{when}-{i}.exr', f'{args.models}/office-{when}-{i}.webp')
        continue
    if when == 'day': set_day()
    if args.pictures: stand_screens(when)
    elif args.phone: phone(when)
    elif args.preview:
        scene.render.resolution_x, scene.render.resolution_y = 960, 600
        scene.render.filepath = f'{args.work}/preview-{when}.png'
        bpy.ops.render.render(write_still=True)
    else:
        scene.render.bake.view_from = 'ACTIVE_CAMERA'
        bake(when)
