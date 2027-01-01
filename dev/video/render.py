import numpy as np, subprocess, sys, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import flow as F

W, H, FPS, SS = 1280, 720, 30, 2
WW, HH = W * SS, H * SS
BG = (14, 6, 30)
CY, PK, YE, MI, WH, GR, BL = (24, 224, 255), (255, 42, 138), (255, 210, 58), (143, 207, 174), (240, 236, 255), (120, 110, 150), (70, 110, 255)
FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
FX = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
_fc = {}


def font(sz, f=FB):
    k = (sz, f)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(f, int(sz * SS))
    return _fc[k]


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def seg(t, a, b):
    return ease((t - a) / (b - a))


def mix(c1, c2, k):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * k) for i in range(3))


def fade(c, a):
    return mix(BG, c, a)


class Enc:
    def __init__(self, name):
        self.tmp = name + '.part.mp4'
        self.name = name
        self.p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                                   '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', self.tmp], stdin=subprocess.PIPE)

    def put(self, im):
        self.p.stdin.write(im.resize((W, H), Image.LANCZOS if False else Image.BILINEAR).tobytes() if im.size != (W, H) else im.tobytes())

    def close(self):
        self.p.stdin.close()
        if self.p.wait() == 0:
            os.replace(self.tmp, self.name)


def canvas():
    im = Image.new('RGB', (WW, HH), BG)
    return im, ImageDraw.Draw(im, 'RGBA')


def grid(d, a=1):
    c = (40, 22, 70, int(120 * a))
    for x in range(0, WW, 80 * SS):
        d.line([(x, 0), (x, HH)], fill=c, width=SS)
    for y in range(0, HH, 80 * SS):
        d.line([(0, y), (WW, y)], fill=c, width=SS)


def P(x, y):
    return (x * SS, y * SS)


def text(d, s, x, y, sz, col, a=1, anchor='mm', f=FB, stroke=True):
    if a <= 0.01:
        return
    fn = font(sz, f)
    colA = col + (int(255 * a),)
    if stroke:
        d.text(P(x, y), s, font=fn, fill=colA, anchor=anchor, stroke_width=int(4 * SS), stroke_fill=BG + (int(230 * a),))
    else:
        d.text(P(x, y), s, font=fn, fill=colA, anchor=anchor)


def arrow(d, x0, y0, x1, y1, col, w=6, a=1, head=18):
    if a <= 0.01:
        return
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 2:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    h = min(head, L * .6)
    c = col + (int(255 * a),)
    bx, by = x1 - ux * h, y1 - uy * h
    d.line([P(x0, y0), P(bx, by)], fill=c, width=int(w * SS))
    d.polygon([P(x1, y1), P(bx - uy * h * .6, by + ux * h * .6), P(bx + uy * h * .6, by - ux * h * .6)], fill=c)


def dashed(d, x0, y0, x1, y1, col, w=3, a=1, dash=14):
    L = math.hypot(x1 - x0, y1 - y0)
    n = int(L / dash)
    for i in range(0, n, 2):
        t0, t1 = i / n, min(1, (i + 1) / n)
        d.line([P(x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0), P(x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)], fill=col + (int(255 * a),), width=int(w * SS))


def circle(d, x, y, r, col, a=1, width=0, fill=True):
    c = col + (int(255 * a),)
    bb = [P(x - r, y - r), P(x + r, y + r)]
    if fill:
        d.ellipse(bb, fill=c)
    else:
        d.ellipse(bb, outline=c, width=int(width * SS))


def arc_arrow(d, cx, cy, r, a0, a1, col, w=6, a=1):
    """arc de a0 à a1 (degrés, sens écran) avec pointe à a1"""
    if a <= 0.01 or abs(a1 - a0) < 3:
        return
    n = 24
    pts = [P(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    d.line(pts, fill=col + (int(255 * a),), width=int(w * SS), joint='curve')
    th = math.radians(a1)
    s = 1 if a1 > a0 else -1
    tx, ty = -math.sin(th) * s, math.cos(th) * s
    ex, ey = cx + r * math.cos(th), cy + r * math.sin(th)
    arrow(d, ex - tx * 6, ey - ty * 6, ex + tx * 16, ey + ty * 16, col, w, a, head=20)


def wind_label(d, x, y, a=1, ang=0, L=90):
    ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    for k in (-1, 0, 1):
        ox, oy = -uy * k * 22, ux * k * 22
        arrow(d, x + ox - ux * L / 2, y + oy - uy * L / 2, x + ox + ux * L / 2, y + oy + uy * L / 2, CY, 4, a * (0.55 if k else 1), 14)
    text(d, 'VENT', x - uy * 56, y + ux * 56 if ang else y + 56, 18, CY, a)


# ------------------------------------------------------------------ scène : titre
def scene_title(out, dur=3.6):
    e = Enc(out)
    n = int(dur * FPS)
    for i in range(n):
        t = i / FPS
        im, d = canvas()
        a = seg(t, 0, .7) * (1 - seg(t, dur - .5, dur))
        grid(d, a)
        for k in range(14):
            y = 120 + k * 36
            x = ((t * 520 + k * 190) % 1700) - 200
            d.line([P(x, y), P(x + 90 + k % 3 * 40, y)], fill=CY + (int(90 * a),), width=3 * SS)
        # petite planche à voile en silhouette
        cx, cy = 640, 300
        d.polygon([P(cx - 150, cy + 95), P(cx + 150, cy + 95), P(cx + 120, cy + 108), P(cx - 135, cy + 106)], fill=PK + (int(255 * a),))
        d.polygon([P(cx - 20, cy + 92), P(cx - 5, cy - 110), P(cx + 95, cy + 40), P(cx + 10, cy + 85)], fill=CY + (int(200 * a),))
        text(d, 'LA PLANCHE À VOILE', 640, 470, 54, WH, a)
        text(d, 'COMMENT ÇA MARCHE ?', 640, 530, 26, YE, a)
        e.put(im.reduce(SS))
    e.close()


# ------------------------------------------------------------------ écoulement : particules
SC = 135.0                     # px par unité
OX, OY = 600, 360              # centre de la voile à l'écran


def to_scr(zeta, alpha):
    p = zeta * np.exp(-1j * alpha)
    return OX + p.real * SC, OY - p.imag * SC


def from_scr(x, y, alpha):
    p = (x - OX) / SC - 1j * (y - OY) / SC
    return p * np.exp(1j * alpha)


def heat(alpha, G, sep=None, a=1):
    """carte de pression : bleu = aspiration, rose = surpression"""
    gw, gh = 256, 144
    xs = np.linspace(0, W, gw)
    ys = np.linspace(0, H, gh)
    X, Y = np.meshgrid(xs, ys)
    zeta = from_scr(X, Y, alpha)
    v = F.vel_zeta(zeta, alpha, G)
    cp = 1 - np.abs(v) ** 2
    cp = np.clip(cp, -2.2, 1)
    if sep is not None:
        k, xsep = sep
        p = zeta * np.exp(-1j * alpha)
        above = p.imag > sail_y(p.real) - .05
        mask = above & (p.real > xsep)
        damp = np.clip((p.real - xsep) / .6, 0, 1)
        cp = np.where(mask & (cp < 0), cp * (1 - k * damp), cp)
        cp = np.where(above & (cp < 0), cp * (1 - .55 * k), cp)
    neg = np.clip(-cp / 1.6, 0, 1) ** .8
    pos = np.clip(cp / .9, 0, 1) ** .9
    img = np.zeros((gh, gw, 4), np.float32)
    img[..., 0] = BL[0] * neg + PK[0] * pos
    img[..., 1] = BL[1] * neg + PK[1] * pos
    img[..., 2] = BL[2] * neg + PK[2] * pos
    img[..., 3] = np.clip(neg * 200 + pos * 170, 0, 210) * a
    im = Image.fromarray(img.astype(np.uint8), 'RGBA').resize((WW, HH), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6 * SS))
    return im


_sx = np.real(F.sail_pts(400))
_sy = np.imag(F.sail_pts(400))


def sail_y(x):
    return np.interp(x, _sx, _sy)


def draw_sail(d, alpha, a=1, col=WH, w=9):
    z = F.sail_pts(60)
    xs, ys = to_scr(z, alpha)
    d.line([P(x, y) for x, y in zip(xs, ys)], fill=col + (int(255 * a),), width=int(w * SS), joint='curve')
    mx, my = to_scr(np.array([-2 + 0j]), alpha)
    circle(d, mx[0], my[0], 9, col, a)
    return (mx[0], my[0]), to_scr(np.array([2 + 0j]), alpha)


class Particles:
    def __init__(self, n=520, seed=1):
        self.rng = np.random.default_rng(seed)
        self.x = self.rng.uniform(-80, W + 40, n)
        self.y = self.rng.uniform(30, H - 30, n)
        self.side = np.zeros(n)
        self.turb = np.zeros(n)
        self.px, self.py = self.x.copy(), self.y.copy()
        self.n = n

    def step(self, alpha, G, dt, sep=None, vort=()):
        self.px, self.py = self.x.copy(), self.y.copy()
        sub = 4
        for _ in range(sub):
            zeta = from_scr(self.x, self.y, alpha)
            v = F.vel_zeta(zeta, alpha, G) * np.exp(-1j * alpha)
            vx, vy = v.real, -v.imag
            if sep is not None:
                k, xsep = sep
                p = zeta * np.exp(-1j * alpha)
                inwake = (p.imag > sail_y(np.clip(p.real, -2, 2)) - .02) & (p.real > xsep) & (p.imag < sail_y(np.clip(p.real, -2, 2)) + 1.1 + (p.real - xsep) * .35)
                self.turb = np.where(inwake & (k > .15), 1, self.turb * .995)
                tb = self.turb * k
                # tourbillons
                tvx = np.zeros_like(vx)
                tvy = np.zeros_like(vy)
                for (cx, cy, s, r) in vort:
                    dx, dy = self.x - cx, self.y - cy
                    r2 = dx * dx + dy * dy + 300
                    f = s * np.exp(-r2 / (2 * r * r)) / np.sqrt(r2) * 60
                    tvx += -dy / np.sqrt(r2) * f
                    tvy += dx / np.sqrt(r2) * f
                nx = self.rng.normal(0, 1, self.n) * .45
                ny = self.rng.normal(0, 1, self.n) * .45
                vx = vx * (1 - tb * .7) + tb * (.35 + nx) + tvx * tb / SC
                vy = vy * (1 - tb * .7) + tb * ny + tvy * tb / SC
            self.x = self.x + vx * SC * dt / sub
            self.y = self.y + vy * SC * dt / sub
        dead = (self.x > W + 60) | (self.y < -40) | (self.y > H + 40)
        nd = dead.sum()
        if nd:
            self.x[dead] = self.rng.uniform(-90, -20, nd)
            self.y[dead] = self.rng.uniform(20, H - 20, nd)
            self.px[dead], self.py[dead] = self.x[dead], self.y[dead]
            self.turb[dead] = 0
        return dead

    def classify(self, alpha, G):
        z = from_scr(self.x, self.y, alpha)
        self.side = np.sign(F.psi(z, alpha, G) - F.psi_plate(alpha, G))

    def draw(self, d, a=1, colored=0, speedcol=0):
        L = 3.2
        for i in range(self.n):
            dx, dy = self.x[i] - self.px[i], self.y[i] - self.py[i]
            sp = math.hypot(dx, dy)
            if sp > 60 or sp < .05:
                continue
            base = GR
            if colored > 0:
                c2 = CY if self.side[i] > 0 else PK
                base = mix(GR, c2, colored)
            if self.turb[i] > .3:
                base = mix(base, (170, 160, 200), .6)
            al = a * (.55 + min(.45, sp / 12))
            d.line([P(self.x[i] - dx * L, self.y[i] - dy * L), P(self.x[i], self.y[i])], fill=base + (int(255 * al),), width=int(2.4 * SS))


def duo_seed(alpha, G, x0=40.0):
    """deux particules côte à côte, juste au-dessus et au-dessous de la ligne de partage"""
    y0 = None
    best = None
    for y in np.linspace(OY - 160, OY + 160, 641):
        z = from_scr(np.array([x0]), np.array([y]), alpha)
        v = F.psi(z, alpha, G)[0] - F.psi_plate(alpha, G)
        if best is not None and np.sign(v) != np.sign(best[1]):
            y0 = y
            break
        best = (y, v)
    return y0


def scene_suction(out, dur=20):
    e = Enc(out)
    alpha = math.radians(9)
    G = F.gamma(alpha)
    pa = Particles(560, 3)
    for _ in range(140):
        pa.step(alpha, G, 1 / FPS)
    y0 = duo_seed(alpha, G, 220.0)
    duo = None
    trails = [[], []]
    arrived = [None, None]
    n = int(dur * FPS)
    hm = heat(alpha, G)
    for i in range(n):
        t = i / FPS
        pa.step(alpha, G, 1 / FPS)
        pa.classify(alpha, G)
        im, d = canvas()
        grid(d, .6)
        ah = seg(t, 11.5, 13.5)
        if ah > 0:
            h = hm.copy()
            h.putalpha(h.getchannel('A').point(lambda v: int(v * ah)))
            im.paste(h, (0, 0), h)
            d = ImageDraw.Draw(im, 'RGBA')
        pa.draw(d, a=seg(t, 0, .8) * (1 - .35 * ah), colored=seg(t, 3, 4.5))
        (mx, my), (cx, cy) = draw_sail(d, alpha)
        cx, cy = cx[0], cy[0]
        text(d, 'MÂT', mx - 50, my - 30, 20, WH, seg(t, .5, 1.2))
        text(d, 'CHUTE', cx + 52, cy + 26, 20, WH, seg(t, .5, 1.2))
        wind_label(d, 110, 110, seg(t, .2, 1) * (1 - seg(t, dur - .6, dur)))
        # course des deux particules
        if 2.5 <= t < 11.9:
            if duo is None:
                duo = np.array([[220.0, y0 - 22], [220.0, y0 + 22]])
            for k in range(2):
                for _ in range(4):
                    z = from_scr(duo[k, 0], duo[k, 1], alpha)
                    v = F.vel_zeta(np.array([z]), alpha, G)[0] * np.exp(-1j * alpha)
                    duo[k, 0] += v.real * SC / FPS / 4
                    duo[k, 1] -= v.imag * SC / FPS / 4
                trails[k].append(tuple(duo[k]))
                if arrived[k] is None and duo[k, 0] > cx:
                    arrived[k] = t
            ad = seg(t, 2.5, 3) * (1 - seg(t, 11.4, 11.9))
            for k, col in ((0, CY), (1, PK)):
                tr = trails[k][-90:]
                if len(tr) > 2:
                    d.line([P(*p) for p in tr], fill=col + (int(200 * ad),), width=int(4 * SS))
                circle(d, duo[k, 0], duo[k, 1], 11, col, ad)
                circle(d, duo[k, 0], duo[k, 1], 18, WH, ad * .8, width=2, fill=False)
            if arrived[0] is not None:
                k2 = seg(t, arrived[0], arrived[0] + .4) * ad
                text(d, '1er', cx + 40, cy - 80, 30, CY, k2)
                text(d, 'PLUS VITE', cx + 40, cy - 48, 18, CY, k2)
            if arrived[1] is not None:
                k2 = seg(t, arrived[1], arrived[1] + .4) * ad
                text(d, '2e', cx + 40, cy + 80, 30, PK, k2)
        # pression
        if ah > 0:
            text(d, '−  −  −', 380, 255, 44, (130, 170, 255), ah)
            text(d, 'DÉPRESSION', 380, 215, 24, (130, 170, 255), ah)
            text(d, '+  +  +', 640, 468, 44, PK, ah)
            text(d, 'SURPRESSION', 640, 512, 24, PK, ah)
        # aspiration
        ak = seg(t, 14.5, 16)
        if ak > 0:
            ce = to_scr(np.array([-0.5 + 0.35j]), alpha)
            x0, y0c = ce[0][0], ce[1][0]
            L = 190 * ak
            arrow(d, x0, y0c, x0 + 0.15 * L, y0c - L, YE, 12, ak, 30)
            text(d, 'ASPIRATION', x0 + 230, y0c - L + 10, 30, YE, seg(t, 15.5, 16.5))
            text(d, '= la voile est aspirée de ce côté', x0 + 230, y0c - L + 46, 18, WH, seg(t, 16.5, 17.5), f=FX)
        text(d, '1 · LA VOILE EST UNE AILE', 640, 40, 24, YE, seg(t, 0, .6) * (1 - seg(t, dur - .5, dur)))
        e.put(im.reduce(SS))
    e.close()


def scene_stall(out, dur=16):
    e = Enc(out)
    pa = Particles(560, 5)
    a_ok, a_hi = math.radians(10), math.radians(27)
    for _ in range(140):
        pa.step(a_ok, F.gamma(a_ok), 1 / FPS)
    vort = []
    n = int(dur * FPS)
    rng = random.Random(4)
    lastshed = 0
    for i in range(n):
        t = i / FPS
        k = seg(t, 2, 5) * (1 - seg(t, 11.5, 13.5))         # sur-bordage
        alpha = a_ok + (a_hi - a_ok) * k
        G = F.gamma(alpha)
        sepk = seg(t, 3.5, 6) * (1 - seg(t, 11.5, 13.5))   # décrochage
        xsep = 0.9 - 1.9 * sepk
        # tourbillons
        if sepk > .3 and t - lastshed > .75:
            lastshed = t
            sx, sy = to_scr(np.array([xsep + .7 + (sail_y(xsep + .5) + .3) * 1j]), alpha)
            vort.append([sx[0], sy[0], rng.choice([-1, 1]) * (0.8 + rng.random() * .6), 24, t])
        for v in vort:
            age = t - v[4]
            v[0] += (60 + 50 * min(1, age)) / FPS
            v[1] += (rng.random() - .5) * 2 + 8 / FPS
            v[3] = 22 + age * 18
        vort = [v for v in vort if v[0] < W + 100]
        pa.step(alpha, G, 1 / FPS, sep=(sepk, xsep), vort=[(v[0], v[1], v[2], v[3]) for v in vort])
        pa.classify(alpha, G)
        im, d = canvas()
        grid(d, .6)
        hm = heat(alpha, G, sep=(sepk, xsep), a=.85)
        im.paste(hm, (0, 0), hm)
        d = ImageDraw.Draw(im, 'RGBA')
        pa.draw(d, a=.85, colored=.8)
        # tourbillons dessinés
        for v in vort:
            age = t - v[4]
            va = min(1, age * 2) * min(1, (W + 100 - v[0]) / 200) * sepk
            r = v[3]
            for j in range(2):
                a0 = (age * 300 * v[2] + j * 180)
                arc_arrow(d, v[0], v[1], r * (0.5 + j * .35), a0, a0 + 200 * (1 if v[2] > 0 else -1), (200, 190, 240), 3, va * .7)
        draw_sail(d, alpha)
        wind_label(d, 110, 110, 1)
        # force : portance qui chute
        ce = to_scr(np.array([-0.5 + 0.35j]), alpha)
        x0, y0c = ce[0][0], ce[1][0]
        lift = 190 * (1 - .72 * sepk) * seg(t, 0, .8)
        arrow(d, x0, y0c, x0 + .15 * lift, y0c - lift, YE, 12, 1, 30)
        drag = 30 + 170 * sepk
        arrow(d, x0, y0c, x0 + drag, y0c + 8, (255, 120, 60), 9, seg(t, 4.5, 6) * (1 - seg(t, 11.5, 13)), 24)
        text(d, 'FREIN', x0 + drag + 50, y0c + 10, 20, (255, 120, 60), seg(t, 6, 7) * (1 - seg(t, 11.5, 13)))
        text(d, '2 · TROP BORDÉ = DÉCROCHAGE', 640, 40, 24, YE, seg(t, 0, .6) * (1 - seg(t, dur - .5, dur)))
        text(d, 'ON BORDE TROP…', 640, 650, 28, WH, seg(t, 1.5, 2.2) * (1 - seg(t, 5, 5.6)))
        text(d, 'LE FLUX DÉCROCHE · TURBULENCES · L\'ASPIRATION S\'EFFONDRE', 640, 650, 24, (255, 150, 180), seg(t, 6, 6.8) * (1 - seg(t, 11, 11.6)))
        text(d, 'ON CHOQUE UN PEU : LE FLUX RECOLLE ✓', 640, 650, 26, MI, seg(t, 12.2, 13) * (1 - seg(t, dur - .4, dur)))
        e.put(im.reduce(SS))
    e.close()


# ------------------------------------------------------------------ rotation : couple autour du centre de gravité
def rot(px, py, a):
    c, s_ = math.cos(a), math.sin(a)
    return px * c - py * s_, px * s_ + py * c


BOARD = [(172, 0), (130, -26), (40, -38), (-120, -34), (-160, -26), (-166, 0), (-160, 26), (-120, 34), (40, 38), (130, 26)]


def draw_rig(d, cx, cy, h, mast, clew, a=1):
    """vue de dessus ; h = cap à l'écran (0 = vers la droite). mast/clew dans le repère planche (x vers le nez, y à gauche)."""
    B = lambda bx, by: (cx + rot(bx, by, h)[0], cy + rot(bx, by, h)[1])
    d.polygon([P(*B(x, y)) for x, y in BOARD], fill=(255, 42, 138, int(70 * a)), outline=PK + (int(255 * a),), width=int(4 * SS))
    d.line([P(*B(-135, 0)), P(*B(-160, 0))], fill=PK + (int(255 * a),), width=int(7 * SS))      # aileron
    m, c = B(*mast), B(*clew)
    d.line([P(*m), P(*c)], fill=CY + (int(255 * a),), width=int(10 * SS))
    circle(d, m[0], m[1], 8, CY, a)
    circle(d, cx, cy, 16, MI, a)
    circle(d, cx, cy, 24, MI, a * .8, width=3, fill=False)
    return ((m[0] + c[0]) / 2, (m[1] + c[1]) / 2)


def scene_turn(out, dur=31):
    e = Enc(out)
    n = int(dur * FPS)
    cx, cy = 640, 390
    for i in range(n):
        t = i / FPS
        im, d = canvas()
        grid(d, .6)
        aa = seg(t, .3, 1.2) * (1 - seg(t, dur - .5, dur))
        if t < 18:
            # travers : nez à gauche, vent du haut
            if t < 4.5:
                r, dh, cap = 0, 0, ('ÉQUILIBRE : LA POUSSÉE PASSE PAR LE CENTRE DE GRAVITÉ', WH)
            elif t < 11:
                k = seg(t, 4.6, 5.6) * (1 - seg(t, 10, 10.9))
                r = 70 * k
                dh = -0.55 * seg(t, 5.6, 9) * (1 - seg(t, 10, 10.9))
                cap = ('VOILE VERS L\'AVANT : POUSSÉE D\'UN CÔTÉ DE L\'AXE → LA PLANCHE ABAT', YE)
            else:
                k = seg(t, 11.2, 12.2) * (1 - seg(t, 16.6, 17.5))
                r = -70 * k
                dh = 0.55 * seg(t, 12.2, 15.6) * (1 - seg(t, 16.6, 17.5))
                cap = ('VOILE VERS L\'ARRIÈRE : POUSSÉE DE L\'AUTRE CÔTÉ → LA PLANCHE LOFE', YE)
            h = math.pi + dh
            ce = draw_rig(d, cx, cy, h, (55 + r, 0), (-55 + r, -50), aa)
        else:
            t2 = t - 18
            if t2 < 6:
                al = 70 * math.sin(t2 / 5.5 * math.pi * 2) * (1 - seg(t2, 5.2, 6))
                sd, dh = 0, 0
                cap = ('VENT ARRIÈRE : VOILE VERS L\'AVANT OU L\'ARRIÈRE… RIEN NE TOURNE', PK)
            else:
                al = 0
                sd = 65 * seg(t2, 6.3, 7.3) * (1 - seg(t2, 11.5, 12.3))
                dh = -0.5 * seg(t2, 7.3, 10.5) * (1 - seg(t2, 11.5, 12.3))
                cap = ('VOILE DE CÔTÉ PAR RAPPORT AU VENT → ÇA TOURNE', MI)
            h = math.pi / 2 + dh
            ce = draw_rig(d, cx, cy, h, (al, 70 + sd), (al, -70 + sd), aa)
        lever = ce[0] - cx
        dashed(d, cx, 90, cx, 690, CY, 3, aa * .9)
        text(d, 'AXE DU VENT', cx, 76, 18, CY, aa)
        wind_label(d, 150, 180, aa, ang=90, L=80)
        text(d, 'CENTRE DE GRAVITÉ', cx + 118, cy + 52, 15, MI, aa)
        circle(d, ce[0], ce[1], 11, YE, aa)
        arrow(d, ce[0], ce[1], ce[0], ce[1] + 120, YE, 9, aa, 26)
        text(d, 'POUSSÉE', ce[0] + 66, ce[1] + 100, 16, YE, aa)
        if abs(lever) > 6:
            la = min(1, abs(lever) / 30) * aa
            d.line([P(cx, ce[1]), P(ce[0], ce[1])], fill=WH + (int(230 * la),), width=int(4 * SS))
            s_ = 1 if lever > 0 else -1
            mag = min(1, abs(lever) / 60)
            arc_arrow(d, cx, cy, 130, -90 - 20 * s_, -90 - 20 * s_ + s_ * (50 + 90 * mag), PK, 8, la)
            text(d, 'COUPLE', cx + s_ * 150, cy - 150, 20, PK, la)
        text(d, cap[0], 640, 665, 21, cap[1], aa)
        text(d, '3 · POUR TOURNER : LE COUPLE', 640, 30, 24, YE, aa)
        e.put(im.reduce(SS))
    e.close()


def scene_end(out, dur=5):
    e = Enc(out)
    n = int(dur * FPS)
    for i in range(n):
        t = i / FPS
        im, d = canvas()
        a = seg(t, 0, .6) * (1 - seg(t, dur - .6, dur))
        grid(d, a)
        items = [('ASPIRATION', 'côté sous le vent, l\'air va plus vite → la voile est tirée', YE),
                 ('PAS TROP BORDER', 'sinon le flux décroche → turbulences, on freine', PK),
                 ('LE COUPLE', 'poussée d\'un côté de l\'axe du vent → la planche pivote', MI)]
        for k, (h, s, c) in enumerate(items):
            ak = a * seg(t, .3 + k * .5, .9 + k * .5)
            text(d, h, 640, 230 + k * 110, 40, c, ak)
            text(d, s, 640, 270 + k * 110, 20, WH, ak, f=FX)
        e.put(im.reduce(SS))
    e.close()


if __name__ == '__main__':
    which = sys.argv[1]
    {'title': lambda: scene_title('s1.mp4'), 'suction': lambda: scene_suction('s2.mp4'), 'stall': lambda: scene_stall('s3.mp4'),
     'turn': lambda: scene_turn('s4.mp4'), 'end': lambda: scene_end('s5.mp4')}[which]()
