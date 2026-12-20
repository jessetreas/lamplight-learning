# Paints the storybook watercolor backgrounds for Whitlee's Game.
# Usage: python3 art/paint.py  -> assets/bg/*.jpg  (2048x1536, iPad landscape 4:3)
import numpy as np, os, math, random
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

W, H = 2048, 1536
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'bg')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(5)

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255

def noise(scale, seed=None):
    r = np.random.default_rng(seed).random((H // 4 + 2, W // 4 + 2)).astype(np.float32)
    n = gaussian_filter(r, scale / 4)
    n = (n - n.min()) / (n.max() - n.min() + 1e-6)
    return np.array(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255

GRAIN = noise(2, 1) * 0.6 + noise(12, 2) * 0.4
WARP_X, WARP_Y = (noise(40, 3) - 0.5) * 26, (noise(40, 4) - 0.5) * 26
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def paper():
    base = hexc('#fffaf3')[None, None, :] * np.ones((H, W, 3), np.float32)
    fib = noise(1.2, 9)
    return base * (0.955 + 0.045 * fib[..., None])

def mask_from(draw_fn, blur=2.5):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); draw_fn(d)
    m = np.array(im, np.float32) / 255
    # wobble the edges like wet paint
    m = map_coordinates(m, [YY + WARP_Y * 0.6, XX + WARP_X * 0.6], order=1)
    return gaussian_filter(m, blur)

def wash(img, m, color, opacity=0.8, edge=0.55, gran=0.2):
    c = hexc(color)
    a = m * opacity * (1 - gran + gran * GRAIN)
    # pigment pools at the edge of a wash
    a = np.clip(a, 0, 1)[..., None]
    out = img * (1 - a) + c[None, None, :] * a          # transparent-ish color layer
    # pigment pools at the edge of a wash: a slightly darker rim
    rim = (np.clip(m - gaussian_filter(m, 12), 0, 1) * edge * 1.6 * opacity)[..., None]
    return out * (1 - rim) + out * (c * 0.78)[None, None, :] * rim

def glaze(img, m, color, opacity=0.6):  # opaque-ish light paint (white highlights, gold)
    a = (m * opacity * (0.85 + 0.15 * GRAIN))[..., None]
    return img * (1 - a) + hexc(color)[None, None, :] * a

def vgrad(top, bottom, y0=0, y1=H):
    t = np.clip((YY - y0) / (y1 - y0), 0, 1)[..., None]
    return hexc(top)[None, None] * (1 - t) + hexc(bottom)[None, None] * t

def ink(img, draw_fn, color='#7a4a78', width=5, opacity=0.55):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); draw_fn(d, width)
    m = np.array(im, np.float32) / 255
    m = map_coordinates(m, [YY + WARP_Y * 0.25, XX + WARP_X * 0.25], order=1)
    m = gaussian_filter(m, 1.1) * (0.75 + 0.25 * noise(3, 11))
    a = (m * opacity)[..., None]
    return img * (1 - a) + hexc(color)[None, None] * a

def blob(d, cx, cy, r, n=9, jitter=0.25, seed=0):
    rr = random.Random(seed); pts = []
    for i in range(n * 4):
        t = 2 * math.pi * i / (n * 4)
        k = 1 + jitter * math.sin(t * rr.randint(2, 4) + rr.random() * 6) * 0.6
        pts.append((cx + r * k * math.cos(t), cy + r * 0.62 * k * math.sin(t)))
    d.polygon(pts, fill=255)

def cloud(img, cx, cy, s, seed):
    rr = random.Random(seed)
    def f(d):
        for i in range(6):
            blob(d, cx + (i - 2.5) * s * 0.42 + rr.uniform(-20, 20), cy + rr.uniform(-s * 0.2, s * 0.15), s * rr.uniform(0.38, 0.55), seed=seed + i)
        d.rectangle([cx - s * 1.3, cy, cx + s * 1.3, cy + s * 0.25], fill=255)
    m = mask_from(f, 6)
    img = glaze(img, m, '#ffffff', 0.85)
    return wash(img, np.clip(m - gaussian_filter(m, 22) * 0.9, 0, 1), '#e7d6f5', 0.5, edge=0.2)

def hills(img, y, amp, color, freq, seed, opacity=0.85, edge=0.5):
    rr = random.Random(seed); ph = rr.random() * 6
    def f(d):
        pts = [(x, y + amp * math.sin(x / W * freq * math.pi + ph) + amp * 0.35 * math.sin(x / W * freq * 2.7 * math.pi + ph * 2)) for x in range(0, W + 41, 40)]
        d.polygon(pts + [(W, H), (0, H)], fill=255)
    return wash(img, mask_from(f, 3), color, opacity, edge)

def sparkles(img, n, area, seed, color='#ffffff'):
    rr = random.Random(seed)
    def f(d):
        for _ in range(n):
            x, y, s = rr.uniform(*area[0]), rr.uniform(*area[1]), rr.uniform(6, 16)
            d.polygon([(x, y - s), (x + s * 0.25, y - s * 0.25), (x + s, y), (x + s * 0.25, y + s * 0.25), (x, y + s), (x - s * 0.25, y + s * 0.25), (x - s, y), (x - s * 0.25, y - s * 0.25)], fill=255)
    return glaze(img, mask_from(f, 0.8), color, 0.95)

def flowers(img, n, y0, y1, seed, palette=('#ff8fc4', '#ffd166', '#c39bff', '#ff9e7a', '#ffffff')):
    rr = random.Random(seed)
    for c in palette:
        def f(d, c=c):
            for _ in range(n // len(palette)):
                x, y = rr.uniform(0, W), rr.uniform(y0, y1); s = 6 + (y - y0) / (y1 - y0 + 1) * 14
                for k in range(5):
                    t = k * 2 * math.pi / 5
                    d.ellipse([x + math.cos(t) * s - s * 0.7, y + math.sin(t) * s - s * 0.7, x + math.cos(t) * s + s * 0.7, y + math.sin(t) * s + s * 0.7], fill=255)
        img = wash(img, mask_from(f, 1.2), c, 0.95, edge=0.4, gran=0.15)
    return img

def castle(img, cx, base, s, wall='#ffe9f2', roof='#f27bb5', roof2='#a983e8'):
    # towers: (x offset, width, height, roof color)
    towers = [(-1.55, 0.42, 1.55, roof2), (-0.85, 0.5, 2.15, roof), (0, 0.62, 2.75, roof), (0.85, 0.5, 2.15, roof), (1.55, 0.42, 1.55, roof2)]
    def body(d):
        d.rectangle([cx - 1.45 * s, base - 1.05 * s, cx + 1.45 * s, base], fill=255)
        for ox, w, h, _ in towers:
            d.rectangle([cx + (ox - w / 2) * s, base - h * s, cx + (ox + w / 2) * s, base], fill=255)
        for i in range(-7, 8):  # battlements
            if i % 2 == 0: d.rectangle([cx + i * 0.19 * s - 0.08 * s, base - 1.18 * s, cx + i * 0.19 * s + 0.08 * s, base - 1.0 * s], fill=255)
    m = mask_from(body, 2)
    img = glaze(img, m, wall, 0.92)
    img = wash(img, m * np.clip((YY - (base - 2.8 * s)) / (2.8 * s), 0, 1) ** 2, '#f3c6dd', 0.45, edge=0.15)
    for ox, w, h, rc in towers:
        def rf(d, ox=ox, w=w, h=h):
            x0, x1, y = cx + (ox - w / 2 - 0.07) * s, cx + (ox + w / 2 + 0.07) * s, base - h * s
            d.polygon([(x0, y), (x1, y), (cx + ox * s, y - w * 1.6 * s)], fill=255)
        img = wash(img, mask_from(rf, 1.6), rc, 0.9, edge=0.5)
    def win(d):
        for ox, w, h, _ in towers:
            for k in range(int(h * 1.3)):
                y = base - h * s + 0.35 * s + k * 0.55 * s
                if y > base - 0.6 * s: break
                x = cx + ox * s; ww = 0.09 * s
                d.rectangle([x - ww, y, x + ww, y + 0.22 * s], fill=255); d.ellipse([x - ww, y - ww, x + ww, y + ww], fill=255)
        d.rectangle([cx - 0.2 * s, base - 0.55 * s, cx + 0.2 * s, base], fill=255); d.ellipse([cx - 0.2 * s, base - 0.75 * s, cx + 0.2 * s, base - 0.35 * s], fill=255)
    img = wash(img, mask_from(win, 1.2), '#8a6bd1', 0.75, edge=0.3)
    def flags(d):
        for ox, w, h, _ in towers:
            x, y = cx + ox * s, base - h * s - w * 1.6 * s
            d.line([(x, y), (x, y - 0.35 * s)], fill=255, width=4)
            d.polygon([(x, y - 0.35 * s), (x + 0.3 * s, y - 0.27 * s), (x, y - 0.19 * s)], fill=255)
    img = wash(img, mask_from(flags, 1), '#ffcf4a', 0.95, edge=0.3)
    def outline(d, wd):
        d.rectangle([cx - 1.45 * s, base - 1.05 * s, cx + 1.45 * s, base], outline=255, width=wd)
        for ox, w, h, _ in towers:
            d.rectangle([cx + (ox - w / 2) * s, base - h * s, cx + (ox + w / 2) * s, base], outline=255, width=wd)
            x0, x1, y = cx + (ox - w / 2 - 0.07) * s, cx + (ox + w / 2 + 0.07) * s, base - h * s
            d.line([(x0, y), (cx + ox * s, y - w * 1.6 * s), (x1, y), (x0, y)], fill=255, width=wd)
    return ink(img, outline, '#9b5a8e', 4, 0.45)

def sun(img, x, y, r, color='#fff1b8'):
    g = np.exp(-((XX - x) ** 2 + (YY - y) ** 2) / (2 * (r * 2.2) ** 2))
    img = glaze(img, g, color, 0.55)
    m = mask_from(lambda d: d.ellipse([x - r, y - r, x + r, y + r], fill=255), 3)
    return glaze(img, m, '#fffbe6', 0.9)

def rainbow(img, cx, cy, r, w):
    cols = ['#ff9aa2', '#ffc38a', '#ffe68a', '#b5ead7', '#a8d8ff', '#c7b3ff']
    for i, c in enumerate(cols):
        rr = r - i * w
        m = mask_from(lambda d, rr=rr: (d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=255), d.ellipse([cx - rr + w, cy - rr + w, cx + rr - w, cy + rr - w], fill=0)), 4)
        img = wash(img, m * np.clip((cy - YY) / 200 + 0.2, 0, 1), c, 0.7, edge=0.25)
    return img

def tree(img, x, y, s, seed, leaf='#8fd6a8', fruit='#ff8fb1'):
    rr = random.Random(seed)
    img = wash(img, mask_from(lambda d: d.polygon([(x - s * 0.09, y), (x + s * 0.09, y), (x + s * 0.05, y - s * 0.9), (x - s * 0.05, y - s * 0.9)], fill=255), 2), '#c99a7a', 0.85)
    def crown(d):
        for i in range(7): blob(d, x + rr.uniform(-0.45, 0.45) * s, y - s * 1.05 + rr.uniform(-0.3, 0.25) * s, s * rr.uniform(0.35, 0.5), seed=seed + i)
    m = mask_from(crown, 3)
    img = wash(img, m, leaf, 0.98, edge=0.6)
    def fr(d):
        for i in range(9):
            fx, fy = x + rr.uniform(-0.55, 0.55) * s, y - s * 1.05 + rr.uniform(-0.4, 0.35) * s; d.ellipse([fx - 11, fy - 11, fx + 11, fy + 11], fill=255)
    return wash(img, mask_from(fr, 1) * (m > 0.5), fruit, 0.9, edge=0.2)

def finish(img, name, vignette='#c9a4d9'):
    v = ((XX / W - 0.5) ** 2 + (YY / H - 0.5) ** 2) ** 1.2 * 2.2
    img = wash(img, np.clip(v, 0, 1), vignette, 0.35, edge=0, gran=0.5)
    img = img * (0.97 + 0.03 * GRAIN[..., None])
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, name + '.jpg'), quality=84, optimize=True)
    print('painted', name)

# ---------- scenes ----------
def home():
    img = paper()
    img = wash(img, np.ones((H, W)), '#ffffff', 0, 0)
    sky = vgrad('#ffd6e8', '#ffeede', 0, H * 0.62)
    img = img * sky
    img = sun(img, 1600, 330, 110)
    for i, (x, y, s) in enumerate([(380, 260, 170), (1150, 190, 120), (1780, 520, 140), (760, 470, 100)]): img = cloud(img, x, y, s, 20 + i)
    img = hills(img, 900, 70, '#d8c2f2', 2.2, 1, 0.75)
    img = hills(img, 1010, 50, '#c5b0ee', 3.1, 2, 0.55)
    img = castle(img, 1030, 1060, 190)
    img = hills(img, 1080, 55, '#bfe8c6', 1.6, 3, 0.95)
    img = hills(img, 1230, 60, '#a3dfb4', 2.4, 4, 0.9)
    img = tree(img, 200, 1240, 260, 31); img = tree(img, 1860, 1260, 230, 32, fruit='#ffd166')
    img = hills(img, 1390, 45, '#8fd4a5', 1.9, 5, 0.9)
    img = flowers(img, 160, 1150, 1500, 6)
    img = sparkles(img, 40, ((0, W), (40, 800)), 7)
    finish(img, 'home')

def reading():
    img = paper() * vgrad('#dff1ff', '#fff2f7', 0, H * 0.7)
    img = sun(img, 300, 260, 90)
    img = rainbow(img, 1100, 1250, 900, 46)
    for i, (x, y, s) in enumerate([(1650, 260, 150), (600, 420, 110), (1300, 560, 90)]): img = cloud(img, x, y, s, 40 + i)
    img = hills(img, 1050, 60, '#cdbdf5', 2.0, 11, 0.6)
    img = hills(img, 1150, 55, '#bfe8c6', 1.4, 12, 0.95)
    img = tree(img, 1780, 1180, 300, 33, leaf='#9ddcb4', fruit='#ff8fc4')
    img = hills(img, 1320, 55, '#a3dfb4', 2.6, 13, 0.9)
    img = flowers(img, 180, 1200, 1500, 14)
    img = sparkles(img, 30, ((0, W), (40, 700)), 15)
    finish(img, 'reading')

def math_scene():
    img = paper() * vgrad('#fff0d9', '#ffe3f0', 0, H * 0.7)
    img = sun(img, 1750, 300, 120, '#ffe7a8')
    for i, (x, y, s) in enumerate([(350, 300, 160), (1050, 220, 110), (1500, 560, 100)]): img = cloud(img, x, y, s, 60 + i)
    img = hills(img, 980, 80, '#ffc7d9', 2.4, 21, 0.6)
    img = castle(img, 330, 1060, 110, roof='#ff9e7a', roof2='#ffc14d')
    img = hills(img, 1100, 50, '#c8ecd0', 1.8, 22, 0.95)
    # candy lollipop trees
    for i, x in enumerate([760, 1240, 1620]):
        img = wash(img, mask_from(lambda d, x=x: d.rectangle([x - 8, 900, x + 8, 1140], fill=255), 1.5), '#ffffff', 0, 0)
        img = glaze(img, mask_from(lambda d, x=x: d.rectangle([x - 8, 900, x + 8, 1140], fill=255), 1.5), '#fff6ea', 0.95)
        img = wash(img, mask_from(lambda d, x=x: d.ellipse([x - 85, 760, x + 85, 930], fill=255), 2), ['#ff8fc4', '#a8d8ff', '#ffd166'][i], 0.85, edge=0.6)
        img = glaze(img, mask_from(lambda d, x=x: d.arc([x - 55, 790, x + 55, 900], 200, 520, fill=255, width=14), 1.5), '#ffffff', 0.7)
    img = hills(img, 1300, 55, '#a3dfb4', 2.2, 23, 0.9)
    img = flowers(img, 160, 1180, 1500, 24)
    img = sparkles(img, 30, ((0, W), (40, 700)), 25)
    finish(img, 'math', '#f2b6a0')

def drawing():
    img = paper() * vgrad('#c9b6f2', '#ffd9ec', 0, H)
    m = mask_from(lambda d: d.ellipse([1640, 160, 1840, 360], fill=255), 2)
    img = glaze(img, np.exp(-((XX - 1740) ** 2 + (YY - 260) ** 2) / (2 * 260 ** 2)), '#fff6d6', 0.45)
    img = glaze(img, m, '#fffbe8', 0.95)
    img = wash(img, mask_from(lambda d: d.ellipse([1690, 150, 1870, 330], fill=255), 2) * m, '#c9b6f2', 0.6)
    img = sparkles(img, 90, ((0, W), (20, 900)), 31, '#fffbe8')
    for i, (x, y, s) in enumerate([(300, 520, 140), (1200, 380, 100)]): img = cloud(img, x, y, s, 70 + i)
    img = hills(img, 1180, 70, '#b39be6', 2.0, 32, 0.6)
    img = castle(img, 1650, 1240, 120, wall='#fbe8ff', roof='#d78ff0', roof2='#9fb4ff')
    img = hills(img, 1300, 50, '#9fd6c0', 1.6, 33, 0.85)
    img = flowers(img, 100, 1330, 1520, 34, ('#ff8fc4', '#c39bff', '#ffffff'))
    finish(img, 'draw', '#8f78d6')

def treasure():
    img = paper() * vgrad('#ffe1ee', '#fff3d6', 0, H)
    # throne room: arches and columns
    def arches(d):
        for i, x in enumerate([260, 1024, 1788]):
            d.rectangle([x - 230, 320, x + 230, 1100], fill=255); d.ellipse([x - 230, 90, x + 230, 550], fill=255)
    m = mask_from(arches, 3)
    img = wash(img, m, '#bfe0ff', 0.55, edge=0.5)
    img = cloud(img, 1024, 520, 120, 81); img = cloud(img, 260, 600, 90, 82); img = cloud(img, 1788, 560, 90, 83)
    img = sparkles(img, 50, ((40, W - 40), (120, 1000)), 84)
    def cols(d):
        for x in [640, 1408]:
            d.rectangle([x - 70, 120, x + 70, 1180], fill=255)
    img = glaze(img, mask_from(cols, 2), '#fff6fb', 0.9)
    img = wash(img, mask_from(cols, 2) * np.clip((XX % 768 - 560) / 140, 0, 1), '#f0b8d6', 0.4)
    # pink carpet and gold steps
    img = wash(img, mask_from(lambda d: d.polygon([(0, 1180), (W, 1180), (W, H), (0, H)], fill=255), 2), '#ffc4dc', 0.75)
    img = wash(img, mask_from(lambda d: d.polygon([(860, 1180), (1188, 1180), (1500, H), (548, H)], fill=255), 2), '#e85a9a', 0.75, edge=0.5)
    img = glaze(img, mask_from(lambda d: d.rectangle([0, 1170, W, 1200], fill=255), 2), '#ffd76a', 0.9)
    # bunting
    def bunt(d):
        for i in range(24):
            x = i * 90 + 20; y = 70 + 40 * math.sin(i / 24 * math.pi * 2) ** 2
            d.polygon([(x, y), (x + 70, y + 4), (x + 34, y + 80)], fill=255)
    img = wash(img, mask_from(bunt, 1.5), '#ff8fc4', 0.8, edge=0.4)
    finish(img, 'treasure', '#e2a7c9')

if __name__ == '__main__':
    import sys
    todo = sys.argv[1:] or ['home', 'reading', 'math', 'drawing', 'treasure']
    for n in todo: {'home': home, 'reading': reading, 'math': math_scene, 'drawing': drawing, 'treasure': treasure}[n]()
