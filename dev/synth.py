"""Synthwave offline — compositions originales pour Wind Rider '86 (libres de droits, créées ici).
Usage : python3 synth.py <id>  → /tmp/sw/<id>.wav"""
import numpy as np, sys, os
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100
rng = np.random.default_rng(7)

def note_hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def env_adsr(n, a, d, s, r, sus_len):
    a, d, r = int(a*SR), int(d*SR), int(r*SR); sl = max(0, int(sus_len*SR) - a - d)
    e = np.concatenate([np.linspace(0, 1, max(a,1)), np.linspace(1, s, max(d,1)), np.full(sl, s), np.linspace(s, 0, max(r,1))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n-len(e)))
def saw(f, n, ph=0.0):
    t = (np.arange(n) * f / SR + ph) % 1.0; return 2*t - 1
def sqr(f, n, pw=.5): return np.where((np.arange(n) * f / SR) % 1.0 < pw, 1.0, -1.0)
def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR*.45) / (SR/2), 'low', output='sos'); return sosfilt(sos, x)
def hp(x, fc, order=2):
    sos = butter(order, fc / (SR/2), 'high', output='sos'); return sosfilt(sos, x)
def bp(x, lo, hi):
    sos = butter(2, [lo/(SR/2), hi/(SR/2)], 'band', output='sos'); return sosfilt(sos, x)
def lp_sweep(x, f0, f1):
    """filtre passe-bas à fréquence variable (bloc par bloc)"""
    out = np.zeros_like(x); B = 512; zi = None
    for i in range(0, len(x), B):
        u = i / max(1, len(x)); fc = f0 * (f1 / f0) ** u
        b, a = butter(2, min(fc, SR*.45)/(SR/2), 'low')
        if zi is None or len(zi) != 2: zi = np.zeros(2)
        out[i:i+B], zi = lfilter(b, a, x[i:i+B], zi=zi)
    return out

def reverb_ir(sec, decay, bright=6000, seed=1):
    r = np.random.default_rng(seed); n = int(sec*SR)
    ir = r.standard_normal((2, n)) * np.exp(-np.arange(n) / (decay*SR))
    ir = np.stack([lp(ir[0], bright), lp(ir[1], bright)]); ir[:, :int(.01*SR)] *= np.linspace(0, 1, int(.01*SR))
    return ir / np.sqrt((ir**2).sum(axis=1, keepdims=True))
IR_BIG = reverb_ir(3.2, .9, 5500, 3); IR_GATE = reverb_ir(.35, .5, 7000, 5)
def rev(x, ir, mix):
    wet = np.stack([fftconvolve(x, ir[0])[:len(x)], fftconvolve(x, ir[1])[:len(x)]])
    return np.stack([x, x]) * (1 - mix) + wet * mix * 1.8
def delay(st, sec, fb, mix, pingpong=True):
    d = int(sec*SR); out = st.copy(); L, R = st[0].copy(), st[1].copy(); acc = np.zeros_like(st)
    tap = np.stack([L, R]) * mix
    for k in range(1, 6):
        g = fb ** (k-1); sh = d*k
        if sh >= st.shape[1]: break
        src = tap[(k % 2) if pingpong else 0]
        ch = k % 2 if pingpong else 0
        acc[ch, sh:] += lp(src[:-sh] * g, 4500 - k*500)
        if not pingpong: acc[1, sh:] += lp(src[:-sh] * g, 4500 - k*500)
    return out + acc

class Track:
    def __init__(s, bpm, bars):
        s.bpm = bpm; s.beat = 60 / bpm; s.bar = s.beat * 4; s.n = int(bars * s.bar * SR) + SR*4
        s.bus = {k: np.zeros(s.n) for k in ['kick','snare','hat','tom','bass','pad','arp','lead','fx']}
    def at(s, bar, beat=0.0): return int((bar * s.bar + beat * s.beat) * SR)
    def add(s, bus, i, sig):
        if i >= s.n: return
        e = min(s.n, i + len(sig)); s.bus[bus][i:e] += sig[:e-i]
    # ---------- batterie ----------
    def kick(s, i, v=1.0):
        n = int(.45*SR); t = np.arange(n)/SR; f = 48 + 110*np.exp(-t*28)
        ph = 2*np.pi*np.cumsum(f)/SR; k = np.sin(ph)*np.exp(-t*7.5) + .3*rng.standard_normal(n)*np.exp(-t*220)
        s.add('kick', i, np.tanh(k*1.6)*v)
    def snare(s, i, v=1.0):
        n = int(.5*SR); t = np.arange(n)/SR
        body = np.sin(2*np.pi*190*t)*np.exp(-t*22)*.6; nz = bp(rng.standard_normal(n), 900, 9000)*np.exp(-t*16)
        s.add('snare', i, (body + nz*.9)*v)
    def hat(s, i, v=.5, open_=False):
        n = int((.32 if open_ else .06)*SR); t = np.arange(n)/SR
        h = hp(rng.standard_normal(n), 7500)*np.exp(-t*(9 if open_ else 70)); s.add('hat', i, h*v)
    def tom(s, i, f, v=.8):
        n = int(.5*SR); t = np.arange(n)/SR; ff = f*(1+.6*np.exp(-t*20))
        s.add('tom', i, np.sin(2*np.pi*np.cumsum(ff)/SR)*np.exp(-t*9)*v)
    # ---------- instruments ----------
    def bassnote(s, i, note, dur, v=.55, cut=900):
        n = int(dur*SR); f = note_hz(note)
        x = saw(f, n) + .5*sqr(f/2, n); e = env_adsr(n, .004, .12, .55, .05, dur)
        x = lp(x*e, cut + 1200*np.exp(-np.arange(n)/SR*18).mean()); s.add('bass', i, x*v)
    def padchord(s, i, notes, dur, v=.16, cut=2200):
        n = int(dur*SR); x = np.zeros(n)
        for nt in notes:
            for dt in (-.11, -.04, 0, .05, .12):
                x += saw(note_hz(nt)*2**(dt/12), n, rng.random())
        e = env_adsr(n, .6, .4, .85, .9, dur)
        x = lp(x*e/len(notes)/3, cut); s.add('pad', i, x*v)
    def pluck(s, i, note, dur, v=.22, bus='arp'):
        n = int(dur*SR); f = note_hz(note); t = np.arange(n)/SR
        x = (saw(f, n) + saw(f*1.005, n))*.5; x = lp(x*np.exp(-t*9), 2600); s.add(bus, i, x*v*np.minimum(1, t*400))
    def leadnote(s, i, note, dur, v=.2, glide_from=None):
        n = int(dur*SR); t = np.arange(n)/SR; f0 = note_hz(note)
        f = np.full(n, f0) if glide_from is None else note_hz(glide_from) + (f0 - note_hz(glide_from))*np.minimum(1, t/.06)
        vib = 1 + .006*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/.35)
        ph = np.cumsum(f*vib)/SR; x = (2*(ph % 1) - 1)*.6 + np.where((ph*1.003) % 1 < .5, 1, -1)*.4
        e = env_adsr(n, .02, .15, .75, .18, dur); x = lp(x*e, 3400); s.add('lead', i, x*v)
    def riser(s, i, dur, v=.12):
        n = int(dur*SR); x = rng.standard_normal(n)*np.linspace(0, 1, n)**2; s.add('fx', i, lp_sweep(x, 300, 9000)*v)

    def mix(s):
        b = s.bus; L = s.n
        # sidechain depuis le kick
        env = np.abs(b['kick']); env = lfilter([1-.9993], [1, -.9993], env); env = env/(env.max()+1e-9)
        duck = 1 - .55*np.clip(env*3, 0, 1)
        drums = rev(b['snare'], IR_GATE, .45)                   # caisse claire à réverb gatée
        drums += np.stack([b['kick'], b['kick']])*.95
        hat = b['hat']; drums += np.stack([hat*.9, hat*1.1])*.8
        drums += rev(b['tom'], IR_BIG, .25)*.8
        bass = np.stack([b['bass'], b['bass']])*duck
        pad = rev(b['pad']*duck, IR_BIG, .45); pad = np.stack([pad[0]*1.05, pad[1]*.95])
        arp = delay(rev(b['arp']*duck, IR_BIG, .25), s.beat*.75, .45, .35)
        lead = delay(rev(b['lead'], IR_BIG, .3), s.beat*.5, .35, .25)
        fx = rev(b['fx'], IR_BIG, .5)
        m = drums*.9 + bass*.9 + pad*1.0 + arp*.85 + lead*1.0 + fx
        m = hp(m[0], 30), hp(m[1], 30); m = np.stack(m)
        m = np.tanh(m*1.1)/1.0                                    # légère saturation de bande
        rms = np.sqrt((m**2).mean()); m *= 10**(-15.5/20)/rms
        m = np.clip(m, -.99, .99)
        fade = int(3*SR); m[:, -fade:] *= np.linspace(1, 0, fade)
        return m

def write_wav(path, st):
    import wave
    d = (np.clip(st.T, -1, 1)*32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())

# ---------- composition ----------
SONGS = {
 'sw_neonhorizon': dict(bpm=104, root=57, prog=[(0,'m'),(8,'M'),(3,'M'),(10,'M')], title='Neon Horizon', mel=[0,3,7,10,12,10,7,5, 7,5,3,2,3,5,7,3]),
 'sw_miaminights': dict(bpm=112, root=54, prog=[(0,'m'),(5,'m'),(8,'M'),(10,'M')], title='Miami Nights \'86', mel=[7,10,12,14,12,10,7,10, 12,15,14,12,10,7,5,7]),
 'sw_sunsetdrive': dict(bpm=96, root=50, prog=[(0,'m'),(8,'M'),(5,'m'),(10,'M')], title='Sunset Drive', mel=[0,2,3,7,5,3,2,0, 3,5,7,10,7,5,3,2]),
}
def chord(root, deg, q):
    r = root + deg; return [r, r + (3 if q == 'm' else 4), r + 7]

def compose(key):
    c = SONGS[key]; T = Track(c['bpm'], 72); root = c['root']; prog = c['prog']; mel = c['mel']
    # structure : intro 8 · couplet 16 · refrain 16 · pont 8 · refrain 16 · outro 8
    secs = [('intro', 0, 8), ('verse', 8, 16), ('chorus', 24, 16), ('break', 40, 8), ('chorus', 48, 16), ('outro', 64, 8)]
    for name, b0, nb in secs:
        for bar in range(b0, b0+nb):
            deg, q = prog[bar % 4]; ch = chord(root, deg, q); i0 = T.at(bar)
            # nappes
            T.padchord(i0, [n+12 for n in ch] + [ch[0]+24], T.bar, v=.15 if name != 'break' else .2, cut=1800 if name in ('intro', 'outro') else 2600)
            # arpège 16e
            if name != 'outro' or bar < b0+4:
                pat = [0, 1, 2, 1, 0, 2, 1, 2]
                for k in range(16):
                    nt = ch[pat[k % 8]] + 24 + (12 if k % 8 == 7 else 0)
                    T.pluck(T.at(bar, k*.25), nt, T.beat*.25, v=.16 if name == 'intro' else .2)
            if name in ('verse', 'chorus', 'outro') and not (name == 'outro' and bar >= b0+6):
                # basse en croches
                for k in range(8):
                    nt = ch[0] - 12 + (12 if k % 2 else 0)
                    T.bassnote(T.at(bar, k*.5), nt, T.beat*.45, v=.5, cut=700 if name == 'verse' else 1100)
                # batterie
                for bt in range(4):
                    if bt in (0, 2) or (name == 'chorus' and bt == 3 and bar % 2): T.kick(T.at(bar, bt))
                    if bt in (1, 3): T.snare(T.at(bar, bt), 1.0)
                    for h in range(2): T.hat(T.at(bar, bt + h*.5), .35 if h else .22)
                if bar % 4 == 3:
                    T.hat(T.at(bar, 3.5), .3, True)
                if bar % 8 == 7 and name != 'outro':
                    for k, f in enumerate([180, 150, 120, 95]): T.tom(T.at(bar, 3 + k*.25), f)
            if name == 'break' and bar >= b0+4:
                T.kick(T.at(bar, 0), .7)
            # mélodie au refrain
            if name == 'chorus':
                ph = (bar - b0) % 4; line = mel[(ph % 2)*8:(ph % 2)*8+8]
                prev = None
                for k, iv in enumerate(line):
                    if ph == 3 and k >= 4:
                        if k == 4: T.leadnote(T.at(bar, 2), root + 24 + line[4], T.beat*2, .2, prev)
                        continue
                    nt = root + 24 + iv; T.leadnote(T.at(bar, k*.5), nt, T.beat*.48, .19, prev); prev = nt
        if name in ('intro', 'break'):
            T.riser(T.at(b0+nb-2), T.bar*2)
    T.kick(T.at(72), 1); T.padchord(T.at(72), [n+12 for n in chord(root, 0, 'm')], T.bar*2, .18)
    return T.mix()

if __name__ == '__main__':
    k = sys.argv[1]; os.makedirs('/tmp/sw', exist_ok=True); st = compose(k); write_wav(f'/tmp/sw/{k}.wav', st); print(k, st.shape[1]/SR, 's')
