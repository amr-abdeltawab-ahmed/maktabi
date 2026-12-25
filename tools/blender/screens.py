"""The three neutral screens on the display stands (900x600). They show no project, so no project
change ever touches the model, the light maps or the office pictures.
use() swaps them in, in memory, for the drawings in the .blend (which is only read).
"""
import bpy
import numpy as np

W, H = 900, 600
GROUND, BAR, BLOCK, LINE = '151b27', '29344a', '2f3b52', '4a566c'   # the site's night tokens, globals.css
AMBER, TEAL, WHITE = 'f4a95b', '6ccfc8', 'f1ebe1'
y, x = np.mgrid[0:H, 0:W] + .5

def paint(px, distance, color):
    """Fills where the signed distance (in pixels, from the top left) is negative, with a soft edge."""
    a = np.clip(.5 - distance, 0, 1)[..., None]
    px += a * (np.array([int(color[i:i + 2], 16) / 255 for i in (0, 2, 4)]) - px)

def box(px, left, top, w, h, color, r=16):
    dx = np.abs(x - left - w / 2) - w / 2 + r
    dy = np.abs(y - top - h / 2) - h / 2 + r
    paint(px, np.hypot(dx.clip(0), dy.clip(0)) + np.minimum(np.maximum(dx, dy), 0) - r, color)

def stroke(px, points, width, color):
    d = np.full((H, W), np.inf)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        t = (((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)).clip(0, 1)
        d = np.minimum(d, np.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    paint(px, d - width / 2, color)

def browser(px):
    box(px, 60, 150, 780, 190, AMBER)
    for top, w in ((390, 460), (450, 340)): box(px, 60, top, w, 34, WHITE, 17)
    box(px, 620, 390, 220, 94, TEAL)

def code(px):
    stroke(px, [(270, 210), (130, 345), (270, 480)], 56, TEAL)
    stroke(px, [(510, 185), (390, 505)], 56, AMBER)
    stroke(px, [(630, 210), (770, 345), (630, 480)], 56, TEAL)

def blocks(px):
    for left, color in ((60, TEAL), (330, AMBER), (600, WHITE)):
        box(px, left, 150, 240, 250, BLOCK)
        box(px, left + 50, 195, 140, 140, color, 28)
    box(px, 60, 450, 780, 80, BLOCK)
    box(px, 90, 475, 430, 30, TEAL, 15)

def draw(motif):
    px = np.empty((H, W, 3)); px[:] = [int(GROUND[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    box(px, 0, 0, W, 90, BAR, 0)
    for i, color in enumerate((AMBER, TEAL, LINE)): box(px, 40 + i * 60, 27, 36, 36, color, 18)
    motif(px)
    return px

def use():
    for name, motif in (('atlas.png', browser), ('shop.png', code), ('students.png', blocks)):
        img = bpy.data.images.new(f'screen-{motif.__name__}.png', W, H, alpha=True)
        rgba = np.ones((H, W, 4), np.float32); rgba[..., :3] = draw(motif)
        img.pixels.foreach_set(rgba[::-1].ravel()); img.pack()
        bpy.data.images[name].user_remap(img)
    # A dark screen shows the lamps in its gloss, unevenly from stand to stand.
    for name in ('scratlas0.9', 'scrshop0.9', 'scrstudents0.9'):
        next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = .08
