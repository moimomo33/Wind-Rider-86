"""Cinématique « LE CRASH » : Danny contre VEX, Miami Open 1985."""
import math, random, numpy as np
from PIL import Image, ImageDraw
import render as R
from render import P, text, seg, ease, circle, arrow, font, FB, FX, W, H, SS, FPS, WW, HH

SKY0, SKY1 = (22, 6, 48), (255, 90, 120)
SEA0, SEA1 = (40, 10, 70), (8, 4, 24)


def lerpc(a, b, k):
    return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


_bg = {}


def backdrop(horizon=380, tint=0.0):
    key = (horizon, round(tint, 2))
    if key in _bg:
        return _bg[key].copy()
    im = Image.new('RGB', (WW, HH))
    d = ImageDraw.Draw(im, 'RGBA')
    for y in range(0, HH, 2):
        yy = y / SS
        if yy < horizon:
            k = yy / horizon
            c = lerpc(SKY0, SKY1, k ** 1.6)
        else:
            k = (yy - horizon) / (H - horizon)
            c = lerpc(SEA0, SEA1, k ** .7)
        if tint:
            c = lerpc(c, (10, 4, 20), tint)
        d.line([(0, y), (WW, y)], fill=c, width=2)
    # soleil synthwave
    cx, cy, r = 880, horizon - 30, 120
    for y in range(int((cy - r) * SS), int(horizon * SS)):
        yy = y / SS
        dy = yy - cy
        if abs(dy) > r:
            continue
        band = (yy - (cy - r)) / (2 * r)
        if band > .45 and int((yy - cy) / 7) % 2 == 0 and (yy - cy) > 0:
            continue
        hw = math.sqrt(r * r - dy * dy)
        col = lerpc((255, 220, 90), (255, 60, 140), band)
        if tint:
            col = lerpc(col, (10, 4, 20), tint)
        d.line([(int((cx - hw) * SS), y), (int((cx + hw) * SS), y)], fill=col)
    # skyline
    rng = random.Random(7)
    x = 0
    while x < 620:
        w = rng.randint(30, 70)
        h = rng.randint(30, 130)
        col = lerpc((60, 20, 90), (10, 4, 20), tint)
        d.rectangle([P(x, horizon - h), P(x + w, horizon)], fill=col)
        for wy in range(horizon - h + 8, horizon - 6, 12):
            for wx in range(x + 6, x + w - 6, 12):
                if rng.random() < .35:
                    d.rectangle([P(wx, wy), P(wx + 4, wy + 5)], fill=(255, 200, 120, int(160 * (1 - tint))))
        x += w + rng.randint(2, 10)
    # palmiers
    for px in (660, 700):
        d.line([P(px, horizon), P(px + 10, horizon - 90)], fill=lerpc((30, 10, 50), (8, 4, 16), tint), width=6 * SS)
        for a in range(0, 360, 50):
            d.line([P(px + 10, horizon - 90), P(px + 10 + 45 * math.cos(math.radians(a)), horizon - 90 + 20 * math.sin(math.radians(a)) + 10)], fill=lerpc((30, 10, 50), (8, 4, 16), tint), width=5 * SS)
    _bg[key] = im
    return im.copy()


def waves(d, t, horizon, speed=60, a=1):
    for k in range(14):
        y = horizon + 8 + k * k * 2.2
        if y > H:
            break
        amp = 1 + k * .6
        pts = []
        off = (t * speed * (1 + k * .15)) % 80
        for x in range(-80, W + 80, 10):
            pts.append(P(x - off, y + amp * math.sin((x - off) * .05 + k)))
        d.line(pts, fill=(255, 120, 200, int((40 + k * 6) * a)), width=SS)


def rider(d, x, y, s, sail_col, stripe, letter, lean=0, rot=0, sail_rot=0, a=1, broken=0, body=(230, 170, 130)):
    """planchiste vu de côté, allant vers la droite. (x,y) = milieu de la planche sur l'eau."""
    def T(px, py, r=rot):
        c, s_ = math.cos(r), math.sin(r)
        return P(x + (px * c - py * s_) * s, y + (px * s_ + py * c) * s)
    A = int(255 * a)
    # planche
    d.polygon([T(-80, 0), T(70, 0), T(90, -6), T(70, 8), T(-78, 8)], fill=(250, 250, 255, A))
    d.line([T(-80, 4), T(80, 4)], fill=sail_col + (A,), width=int(3 * SS * s))
    # gréement
    mr = rot + sail_rot
    mast_base = (10, -2)
    def M(px, py):
        c, s_ = math.cos(mr), math.sin(mr)
        bx, by = mast_base
        return T(bx + px * c - py * s_, by + px * s_ + py * c, rot)
    top = (0, -230) if not broken else (40, -120)
    sail = [M(0, -10), M(*top), M(-110 + broken * 60, -70 + broken * 30)]
    d.polygon(sail, fill=sail_col + (int(235 * a),))
    d.polygon([M(0, -120), M(0, -150), M(-70 + broken * 40, -78), M(-55 + broken * 40, -70)], fill=stripe + (int(235 * a),))
    d.line([M(0, -5), M(*top)], fill=(20, 20, 30, A), width=int(4 * SS * s))
    # wishbone
    d.line([M(0, -95), M(-100 + broken * 50, -80)], fill=(40, 40, 50, A), width=int(4 * SS * s))
    fx, fy = M(-45, -160)
    d.text((fx, fy), letter, font=font(38 * s), fill=(255, 255, 255, int(220 * a)), anchor='mm')
    # planchiste (penché au vent, vers l'arrière)
    hip = (-30 + lean * 10, -60)
    sh = (-42 + lean * 18, -108)
    head = (-46 + lean * 22, -130)
    d.line([T(-40, 0), T(*hip)], fill=body + (A,), width=int(9 * SS * s))
    d.line([T(-18, 0), T(*hip)], fill=body + (A,), width=int(9 * SS * s))
    d.line([T(*hip), T(*sh)], fill=body + (A,), width=int(13 * SS * s))
    d.line([T(*sh), M(-10, -95)], fill=body + (A,), width=int(7 * SS * s))
    d.line([T(*sh), M(-45, -90)], fill=body + (A,), width=int(7 * SS * s))
    hx_, hy_ = T(*head)
    r = 11 * s * SS
    d.ellipse([hx_ - r, hy_ - r, hx_ + r, hy_ + r], fill=body + (A,))


class Spl:
    def __init__(self):
        self.p = []

    def burst(self, x, y, n, sp=320, col=(230, 240, 255)):
        for _ in range(n):
            a = random.uniform(-math.pi, 0)
            v = random.uniform(.3, 1) * sp
            self.p.append([x, y, math.cos(a) * v, math.sin(a) * v, random.uniform(.6, 1.4), col])

    def step(self, dt):
        for q in self.p:
            q[0] += q[2] * dt
            q[1] += q[3] * dt
            q[3] += 700 * dt
            q[4] -= dt
        self.p = [q for q in self.p if q[4] > 0]

    def draw(self, d):
        for q in self.p:
            r = 2 + q[4] * 3
            circle(d, q[0], q[1], r, q[5], min(1, q[4]))


DANNY = ((24, 224, 255), (255, 42, 138), 'D')
VEX = ((28, 24, 36), (230, 30, 50), 'V')


def letterbox(d, a=1):
    d.rectangle([P(0, 0), P(W, 60)], fill=(0, 0, 0, int(255 * a)))
    d.rectangle([P(0, H - 60), P(W, H)], fill=(0, 0, 0, int(255 * a)))


def caption(d, s, t, t0, t1, y=H - 30, col=(240, 236, 255), sz=24):
    a = seg(t, t0, t0 + .5) * (1 - seg(t, t1 - .5, t1))
    text(d, s, W / 2, y, sz, col, a, f=FX)


def vhs(im, t, k=.6):
    """léger grain + lignes, façon cassette"""
    d = ImageDraw.Draw(im, 'RGBA')
    y0 = int((t * 90) % HH)
    d.rectangle([0, y0, WW, y0 + 8 * SS], fill=(255, 255, 255, int(14 * k)))
    for y in range(0, HH, 6 * SS):
        d.line([(0, y), (WW, y)], fill=(0, 0, 0, int(40 * k)), width=SS)


def scene_crash(out, dur=26):
    e = R.Enc(out)
    n = int(dur * FPS)
    spl = Spl()
    random.seed(3)
    impact = 12.0
    did = False
    for i in range(n):
        t = i / FPS
        dt = 1 / FPS
        # --- A : plan large, la course
        if t < 5.5:
            im = backdrop(390)
            d = ImageDraw.Draw(im, 'RGBA')
            waves(d, t, 390)
            k = t / 5.5
            for j, (x0, col) in enumerate(((140, DANNY), (40, VEX))):
                x = x0 + k * 520 + j * 0
                y = 470 + j * 40 + 3 * math.sin(t * 3 + j)
                rider(d, x, y, .55 + j * .05, col[0], col[1], col[2], lean=1, rot=-.02)
                d.line([P(x - 60, y + 5), P(x - 200, y + 8)], fill=(255, 255, 255, 70), width=3 * SS)
            # bouées
            for bx in (980, 1160):
                circle(d, bx, 455, 9, (255, 210, 58))
            text(d, 'MIAMI OPEN · 1985', W / 2, 120, 40, (255, 210, 58), seg(t, .5, 1.3) * (1 - seg(t, 4.5, 5.3)))
            text(d, 'DERNIER BORD', W / 2, 165, 20, (240, 236, 255), seg(t, 1, 1.8) * (1 - seg(t, 4.5, 5.3)), f=FX)
            letterbox(d)
        # --- B : plan serré côte à côte
        elif t < impact:
            tb = t - 5.5
            im = backdrop(300)
            d = ImageDraw.Draw(im, 'RGBA')
            waves(d, t * 3, 300, 120)
            letterbox(d)
            close = seg(tb, 1.5, 6.5)
            dx = 330 - close * 200
            dy = -close * 40
            rider(d, 560, 560 + 4 * math.sin(t * 4), 1.1, DANNY[0], DANNY[1], 'D', lean=1, rot=-.03)
            rider(d, 560 - dx, 470 + dy + 4 * math.sin(t * 4 + 1), .95, VEX[0], VEX[1], 'V', lean=1.2, rot=-.03 + close * .05)
            # lignes de vitesse
            for kk in range(10):
                yy = 330 + kk * 35
                xx = W - ((t * 900 + kk * 211) % (W + 300))
                d.line([P(xx, yy), P(xx + 120, yy)], fill=(255, 255, 255, 50), width=2 * SS)
            caption(d, 'Danny mène la course.', t, 6, 8.5)
            caption(d, 'VEX ne supporte pas de perdre.', t, 8.8, 11.6, col=(255, 110, 120))
            # regard de VEX : éclair rouge
            if 9 < t < 11.5:
                hx, hy = 560 - dx - 46 * .95, 470 + dy - 130 * .95
                circle(d, hx + 8, hy - 2, 3, (255, 40, 60), .9)
        # --- C : impact au ralenti
        elif t < 16.5:
            tc = t - impact
            slow = .35
            im = backdrop(300)
            d = ImageDraw.Draw(im, 'RGBA')
            waves(d, impact * 3 + tc * 3 * slow, 300, 120)
            if not did:
                did = True
                spl.burst(600, 560, 140, 420)
                spl.burst(520, 560, 80, 300, (24, 224, 255))
            k = ease(tc / 3)
            rider(d, 560 + k * 60, 560 + k * 30, 1.1, DANNY[0], DANNY[1], 'D', lean=-1, rot=-.03 + k * 1.9, sail_rot=k * 1.2, broken=min(1, k * 2), a=1 - seg(tc, 3, 4.5) * .4)
            rider(d, 420 + tc * 140, 450 - tc * 8, .95, VEX[0], VEX[1], 'V', lean=1.2, rot=.02)
            spl.step(dt * slow * 1.6)
            spl.draw(d)
            fl = max(0, 1 - tc * 3)
            if fl > 0:
                d.rectangle([0, 0, WW, HH], fill=(255, 255, 255, int(220 * fl)))
            text(d, 'CRAC.', W / 2, 200, 70, (255, 60, 80), seg(tc, .1, .3) * (1 - seg(tc, 2, 2.6)))
            letterbox(d)
        # --- D : VEX s'éloigne, sirènes
        elif t < 21:
            td = t - 16.5
            im = backdrop(390, tint=.35)
            d = ImageDraw.Draw(im, 'RGBA')
            waves(d, t, 390, 30, .7)
            letterbox(d)
            # voile cassée qui flotte
            d.polygon([P(560, 520), P(700, 500), P(650, 540)], fill=(24, 224, 255, 200))
            d.line([P(520, 530), P(720, 512)], fill=(250, 250, 255, 220), width=4 * SS)
            rider(d, 760 + td * 90, 470, .5, VEX[0], VEX[1], 'V', lean=1, a=1 - seg(td, 2.5, 4.5))
            sir = (math.sin(t * 10) > 0)
            d.rectangle([0, 0, WW, HH], fill=((255, 30, 60) if sir else (40, 80, 255)) + (int(40 * seg(td, .5, 1.5)),))
            caption(d, 'VEX ne s\'est même pas retourné.', t, 17, 20.6, col=(255, 110, 120))
        # --- E : hôpital
        else:
            te = t - 21
            im = Image.new('RGB', (WW, HH), (6, 4, 14))
            d = ImageDraw.Draw(im, 'RGBA')
            # moniteur cardiaque
            pts = []
            for x in range(140, 1140, 4):
                ph = (x / 1000 * 3 - te * 1.1) % 1
                y = 330
                if .45 < ph < .48:
                    y -= 70
                elif .48 < ph < .51:
                    y += 40
                pts.append(P(x, y))
            d.line(pts, fill=(80, 255, 160, 220), width=3 * SS)
            text(d, 'HÔPITAL DE MIAMI BEACH', W / 2, 190, 22, (80, 255, 160), seg(te, .3, 1), f=FX)
            text(d, 'Danny est à l\'hôpital.', W / 2, 460, 28, (240, 236, 255), seg(te, .8, 1.5) * (1 - seg(te, 3.6, 4.2)))
            text(d, 'VEX court toujours.', W / 2, 460, 40, (255, 50, 70), seg(te, 4, 4.4))
        vhs(im, t, .5)
        e.put(im.reduce(SS))
    e.close()


if __name__ == '__main__':
    scene_crash('crash_v.mp4')
