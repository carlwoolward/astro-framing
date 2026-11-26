import math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 150
RES = 300
yy, xx = (np.mgrid[0:RES, 0:RES].astype(np.float32) + 0.5) * (S / RES)

def G(img, x, y, sx, sy, col, a, ang=0.0):
    c, s = math.cos(ang), math.sin(ang)
    dx, dy = xx - x, yy - y
    u = (dx * c + dy * s) / sx
    v = (-dx * s + dy * c) / sy
    g = a * np.exp(-0.5 * (u * u + v * v))
    for k in range(3):
        img[:, :, k] += g * col[k]

def stars(img, rng, n=60, bright=0.9):
    for _ in range(n):
        x, y = rng.uniform(0, S, 2)
        b = rng.uniform(0.15, bright) ** 2
        G(img, x, y, 0.45, 0.45, (1, 0.97, 0.9), b * 2.2)

def cloud(img, rng, cx, cy, rx, ry, col, n=40, amp=0.25, ang=0.0, size=(6, 16)):
    c, s = math.cos(ang), math.sin(ang)
    for _ in range(n):
        r = math.sqrt(rng.uniform(0, 1)); t = rng.uniform(0, 2 * math.pi)
        u, v = r * rx * math.cos(t), r * ry * math.sin(t)
        x, y = cx + u * c - v * s, cy + u * s + v * c
        sz = rng.uniform(*size)
        G(img, x, y, sz, sz * rng.uniform(0.6, 1.4), col, amp * rng.uniform(0.4, 1), rng.uniform(0, 3))

def dark(img, cx, cy, sx, sy, a=0.8, ang=0.0):
    m = np.zeros((RES, RES, 3), np.float32)
    G(m, cx, cy, sx, sy, (1, 1, 1), a, ang)
    img *= (1 - np.clip(m, 0, 0.95))

def arc(img, rng, cx, cy, r, t0, t1, col, w=3, amp=0.5, n=40, jitter=2):
    for i in range(n):
        t = t0 + (t1 - t0) * i / (n - 1)
        rr = r + rng.normal(0, jitter)
        G(img, cx + rr * math.cos(t), cy + rr * math.sin(t), w, w, col, amp * rng.uniform(0.5, 1))

def galaxy(img, rng, cx, cy, R, incl=1.0, ang=0.0, arms=2, armcol=(0.55, 0.7, 1), core=(1, 0.85, 0.6), tight=0.35, coreamp=1.4, edge=False):
    c, s = math.cos(ang), math.sin(ang)
    G(img, cx, cy, R * 0.55, R * 0.55 * incl, (0.8, 0.8, 0.85), 0.35, ang)
    G(img, cx, cy, R * 0.14, R * 0.14 * max(incl, 0.35), core, coreamp, ang)
    if edge:
        G(img, cx, cy, R * 0.9, R * 0.06, (0.85, 0.85, 0.9), 0.5, ang)
        return
    for a in range(arms):
        base = 2 * math.pi * a / arms
        for i in range(70):
            t = i / 69 * 3.2
            r = R * 0.12 * math.exp(tight * t * 1.6)
            if r > R: break
            th = base + t
            u, v = r * math.cos(th), r * math.sin(th) * incl
            x, y = cx + u * c - v * s, cy + u * s + v * c
            G(img, x, y, 2.2, 2.2, armcol, 0.35 * rng.uniform(0.5, 1))

def cluster(img, rng, cx, cy, sp, n, col=(1, 0.95, 0.85), b=1.5, conc=1.0):
    for _ in range(n):
        r = abs(rng.normal(0, sp)) ** conc * (sp ** (1 - conc)); t = rng.uniform(0, 6.283)
        G(img, cx + r * math.cos(t), cy + r * math.sin(t), 0.8, 0.8, col, b * rng.uniform(0.3, 1))

HA = (1.0, 0.25, 0.3); PINK = (1, 0.45, 0.6); OIII = (0.3, 0.85, 0.9); BLUE = (0.45, 0.6, 1.0); ORANGE = (1, 0.6, 0.3)

def draw(key, seed):
    rng = np.random.default_rng(seed)
    img = np.zeros((RES, RES, 3), np.float32)
    c = S / 2
    if key == 'heartsoul':
        cloud(img, rng, 45, 70, 30, 34, HA, 60, 0.22); dark(img, 45, 75, 10, 12, 0.5)
        cloud(img, rng, 110, 80, 28, 32, HA, 60, 0.22); dark(img, 110, 80, 9, 10, 0.5)
    elif key == 'sadr':
        cloud(img, rng, c, c, 65, 55, HA, 110, 0.18, size=(6, 20)); dark(img, 60, 90, 25, 8, 0.6, 0.6)
        G(img, 80, 60, 2.5, 2.5, (1, 1, 0.9), 3)
    elif key == 'orionbelt':
        for x, y in [(38, 22), (55, 35), (72, 48)]: G(img, x, y, 2.5, 2.5, (0.8, 0.85, 1), 3)
        cloud(img, rng, 45, 50, 8, 20, ORANGE, 15, 0.3)
        cloud(img, rng, 30, 45, 6, 22, HA, 20, 0.25); dark(img, 27, 48, 3, 4, 0.9)
        cloud(img, rng, 95, 115, 18, 22, PINK, 40, 0.35); G(img, 95, 115, 6, 6, (1, 0.9, 0.85), 1.2)
        cloud(img, rng, 97, 92, 10, 8, BLUE, 12, 0.2)
    elif key == 'm31':
        galaxy(img, rng, c, c, 68, 0.3, 0.6, 2, tight=0.25)
        G(img, c + 30, c - 30, 5, 3, (1, 0.9, 0.8), 0.6); G(img, c - 32, c + 35, 4, 4, (1, 0.9, 0.8), 0.9)
    elif key == 'veil':
        arc(img, rng, c, c, 58, 2.6, 3.9, OIII, 3, 0.45, 50, 3); arc(img, rng, c, c, 56, 2.7, 3.8, HA, 2, 0.4, 40, 3)
        arc(img, rng, c, c, 55, -0.7, 0.8, OIII, 3, 0.45, 50, 3); arc(img, rng, c, c, 53, -0.6, 0.7, HA, 2, 0.4, 40, 3)
        arc(img, rng, c, c - 10, 30, 3.7, 4.6, OIII, 2, 0.25, 20, 4)
    elif key == 'spaghetti':
        for r in [55, 48, 40]:
            arc(img, rng, c, c, r, 0, 6.28, HA, 1.6, 0.25, 90, 5)
    elif key == 'na':
        cloud(img, rng, 60, 75, 45, 50, HA, 80, 0.2); dark(img, 85, 85, 12, 30, 0.7, 0.3)
        cloud(img, rng, 122, 80, 20, 30, HA, 30, 0.18)
    elif key == 'witch':
        cloud(img, rng, 70, 80, 25, 55, BLUE, 50, 0.16, ang=0.4, size=(4, 10)); G(img, 120, 20, 3, 3, (0.85, 0.9, 1), 4)
    elif key == 'ic1396':
        cloud(img, rng, c, c, 55, 52, HA, 90, 0.2); dark(img, 50, 70, 5, 18, 0.85, -0.4); G(img, 80, 68, 2, 2, (1, 0.8, 0.6), 3)
    elif key == 'eagleomega':
        cloud(img, rng, 45, 50, 18, 18, HA, 30, 0.3); dark(img, 45, 52, 2, 8, 0.8)
        cloud(img, rng, 105, 105, 20, 10, PINK, 30, 0.35, ang=0.5)
    elif key == 'heart':
        cloud(img, rng, c, c, 55, 55, HA, 70, 0.2); dark(img, c, c + 5, 22, 20, 0.6); cluster(img, rng, c, c - 10, 6, 12)
    elif key == 'california':
        cloud(img, rng, c, c, 68, 16, HA, 70, 0.28, ang=-0.4, size=(4, 10))
    elif key == 'lagoon':
        cloud(img, rng, 70, 95, 45, 25, PINK, 60, 0.28); dark(img, 70, 95, 4, 18, 0.6, 0.8)
        cloud(img, rng, 105, 35, 15, 15, PINK, 20, 0.3); cloud(img, rng, 105, 22, 12, 8, BLUE, 10, 0.25); dark(img, 105, 35, 1.5, 12, 0.8)
    elif key == 'ic405':
        cloud(img, rng, 50, 60, 30, 28, (1, 0.35, 0.4), 40, 0.22); cloud(img, rng, 48, 62, 15, 15, BLUE, 10, 0.15)
        cloud(img, rng, 110, 95, 22, 22, HA, 35, 0.25)
    elif key == 'seagull':
        arc(img, rng, c, 150, 90, 3.6, 5.8, HA, 6, 0.25, 60, 5); cloud(img, rng, 45, 55, 15, 15, HA, 20, 0.3)
    elif key == 'm45':
        cloud(img, rng, c, c, 45, 40, BLUE, 40, 0.12, size=(8, 18))
        for x, y in [(60, 60), (80, 55), (90, 75), (70, 85), (100, 90), (55, 80), (85, 40)]: G(img, x, y, 2.5, 2.5, (0.8, 0.88, 1), 3.5)
    elif key == 'm44':
        cluster(img, rng, c, c, 35, 50, b=2.5)
    elif key == 'markarian':
        for i in range(8):
            t = i / 7; x = 20 + t * 110; y = 100 - 60 * math.sin(t * 2.6)
            G(img, x, y, 5, 3.5, (1, 0.9, 0.75), 0.8, rng.uniform(0, 3)); G(img, x, y, 1.5, 1.5, (1, 0.95, 0.85), 1.2)
    elif key == 'm42':
        cloud(img, rng, c, 90, 35, 35, PINK, 60, 0.35); G(img, c, 92, 6, 6, (1, 0.95, 0.9), 1.6); dark(img, c - 15, 75, 8, 5, 0.6)
        cloud(img, rng, c, 30, 18, 14, BLUE, 15, 0.25); dark(img, c, 30, 3, 8, 0.6)
    elif key == 'rosette':
        cloud(img, rng, c, c, 62, 62, HA, 120, 0.2, size=(5, 12)); dark(img, c, c, 20, 20, 0.85); cluster(img, rng, c, c, 8, 10)
    elif key == 'm33':
        galaxy(img, rng, c, c, 55, 0.65, 0.3, 2, tight=0.4, coreamp=0.9)
        for _ in range(8): G(img, c + rng.normal(0, 20), c + rng.normal(0, 14), 1.5, 1.5, (1, 0.4, 0.5), 0.6)
    elif key == 'dbl':
        cluster(img, rng, 50, 75, 12, 40, (0.85, 0.9, 1), 2); cluster(img, rng, 105, 75, 12, 40, (0.85, 0.9, 1), 2)
    elif key == 'm8182':
        galaxy(img, rng, 55, 95, 32, 0.5, 0.6, 2, tight=0.3)
        galaxy(img, rng, 110, 40, 22, 0.2, -0.3, edge=True); G(img, 110, 40, 3, 6, HA, 0.6, -0.3)
    elif key == 'cone':
        cloud(img, rng, c, c, 55, 55, HA, 70, 0.18); dark(img, 70, 120, 4, 15, 0.9, 0.1)
        G(img, 75, 30, 2.5, 2.5, (0.85, 0.9, 1), 3); cloud(img, rng, 45, 60, 12, 10, BLUE, 10, 0.18)
    elif key == 'ic443':
        arc(img, rng, 80, 80, 50, 3.4, 5.6, HA, 4, 0.3, 50, 4); arc(img, rng, 80, 80, 45, 3.6, 5.2, OIII, 2, 0.15, 30, 4)
        cloud(img, rng, 90, 95, 25, 20, HA, 25, 0.1)
    elif key == 'cave':
        cloud(img, rng, c, c, 50, 35, HA, 60, 0.22); dark(img, 60, 85, 18, 10, 0.8, 0.2)
    elif key == 'leo':
        galaxy(img, rng, 45, 95, 18, 0.4, 1.4, 2, tight=0.3); galaxy(img, rng, 70, 50, 16, 0.4, 1.6, 2, tight=0.3)
        galaxy(img, rng, 115, 75, 26, 0.15, 0.6, edge=True); dark(img, 115, 75, 22, 1.5, 0.6, 0.6)
    elif key == 'm101':
        galaxy(img, rng, c, c, 60, 0.95, 0, 4, tight=0.32, coreamp=1.0)
    elif key == 'ngc253':
        galaxy(img, rng, c, c, 66, 0.22, 0.5, 2, tight=0.3)
        for _ in range(6): dark(img, c + rng.normal(0, 18), c + rng.normal(0, 8), 5, 2, 0.4, 0.5)
    elif key == 'helix':
        cloud(img, rng, c, c, 50, 50, HA, 60, 0.18); dark(img, c, c, 30, 30, 0.6); G(img, c, c, 22, 22, OIII, 0.35)
        G(img, c, c, 1.5, 1.5, (0.8, 0.85, 1), 2)
    elif key == 'm13':
        cluster(img, rng, c, c, 14, 400, (1, 0.95, 0.85), 0.9, 1.0); G(img, c, c, 10, 10, (1, 0.95, 0.85), 0.5)
    elif key == 'crescent':
        arc(img, rng, c, c, 40, 0.8, 4.6, HA, 5, 0.35, 50, 3); G(img, c, c, 22, 18, OIII, 0.18); G(img, c - 5, c, 2, 2, (1, 1, 1), 2)
    elif key == 'iris':
        cloud(img, rng, c, c, 45, 45, BLUE, 50, 0.14, size=(5, 12)); G(img, c, c, 3, 3, (1, 1, 1), 4)
        for _ in range(5): dark(img, c + rng.normal(0, 40), c + rng.normal(0, 40), 15, 6, 0.6, rng.uniform(0, 3))
    elif key == 'needle':
        galaxy(img, rng, c, c, 70, 0.08, -0.5, edge=True); dark(img, c, c, 60, 1.2, 0.7, -0.5)
    elif key == 'thor':
        arc(img, rng, c, c, 35, 0, 6.28, OIII, 4, 0.3, 50, 6); cloud(img, rng, c, c, 55, 18, PINK, 30, 0.2, ang=0.3)
    elif key == 'ngc891':
        galaxy(img, rng, c, c, 70, 0.1, 0.4, edge=True); dark(img, c, c, 60, 1.6, 0.85, 0.4)
    elif key == 'm51':
        galaxy(img, rng, 70, 85, 50, 0.85, 0, 2, tight=0.35); G(img, 110, 30, 9, 8, (1, 0.85, 0.6), 1.0)
    elif key == 'ngc7331':
        galaxy(img, rng, c, c, 62, 0.38, -1.0, 2, tight=0.25)
    elif key == 'm27':
        G(img, c, c, 38, 50, HA, 0.35); G(img, c, c - 22, 20, 18, OIII, 0.5); G(img, c, c + 22, 20, 18, OIII, 0.5); dark(img, c - 38, c, 16, 14, 0.95); dark(img, c + 38, c, 16, 14, 0.95); G(img, c, c, 1.5, 1.5, (1,1,1), 1.5)
    elif key == 'm1':
        G(img, c, c, 42, 30, (0.6, 0.7, 1), 0.3, 0.5)
        for _ in range(60):
            t = rng.uniform(0, 6.28); r = rng.uniform(5, 45)
            G(img, c + r * math.cos(t), c + r * 0.7 * math.sin(t), 2, 6, ORANGE, 0.3, t)
    elif key == 'm97':
        G(img, c, c, 45, 45, OIII, 0.5); dark(img, c - 15, c - 5, 10, 10, 0.7); dark(img, c + 15, c + 5, 10, 10, 0.7)
    elif key == 'bubble':
        cloud(img, rng, c + 20, c + 20, 50, 50, HA, 50, 0.18); arc(img, rng, c - 10, c - 5, 28, 0, 6.28, (0.6, 0.8, 1), 2, 0.3, 60, 1)
        G(img, c - 20, c - 5, 2, 2, (1, 1, 1), 3)
    elif key == 'm57':
        arc(img, rng, c, c, 32, 0, 6.28, HA, 6, 0.35, 70, 1); G(img, c, c, 22, 18, OIII, 0.45); G(img, c, c, 1.5, 1.5, (1, 1, 1), 1)
    elif key == 'catseye':
        arc(img, rng, c, c, 30, 0, 6.28, OIII, 3, 0.3, 60, 4); G(img, c, c, 14, 22, (0.4, 0.9, 0.8), 0.6, 0.5); G(img, c, c, 2, 2, (1, 1, 1), 2)
    if key == 'ell': ellip(img, rng, c, c, 60, 0.75, 0.4)
    elif key == 'glob': cluster(img, rng, c, c, 16, 500, (1, 0.93, 0.8), 0.8); G(img, c, c, 11, 11, (1, 0.93, 0.8), 0.6)
    elif key == 'oc': cluster(img, rng, c, c, 30, 45, (0.85, 0.9, 1), 2.2)
    elif key == 'starcloud': cluster(img, rng, c, c, 60, 900, (1, 0.9, 0.75), 0.5); dark(img, 50, 60, 14, 6, 0.6, 0.6)
    elif key == 'pn_small': G(img, c, c, 14, 11, OIII, 0.8); G(img, c, c, 2, 2, (1,1,1), 2)
    stars(img, rng, 40, 0.8)
    out = 1 - np.exp(-img * 1.6)
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    return im


def ellip(img, rng, cx, cy, R, q=0.7, ang=0.3):
    G(img, cx, cy, R*0.5, R*0.5*q, (1,0.88,0.7), 0.6, ang); G(img, cx, cy, R*0.12, R*0.12*q, (1,0.92,0.8), 1.4, ang)
