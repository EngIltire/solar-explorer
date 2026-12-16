"""Turn real data into sound. Every pitch comes from a measured or computed value."""
import math, sys, wave, struct
import numpy as np

SR = 44100

def write_wav(path, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    pcm = (x * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def voice(freq_curve, harmonics, vibrato=0.0):
    """Additive synth following a per-sample frequency curve."""
    n = len(freq_curve)
    t = np.arange(n) / SR
    f = freq_curve * (1 + vibrato * np.sin(2 * math.pi * 0.25 * t))
    phase = 2 * math.pi * np.cumsum(f) / SR
    out = np.zeros(n)
    for k, amp in harmonics:
        out += amp * np.sin(k * phase)
    return out

def envelope(n, fade_in=1.5, fade_out=3.0):
    env = np.ones(n)
    a = int(fade_in * SR); b = int(fade_out * SR)
    env[:a] = np.linspace(0, 1, a) ** 2
    env[-b:] = np.linspace(1, 0, b) ** 2
    return env

# ---------- Uranus: Voyager 2 magnetometer, 24 Jan 1986 ----------
rows = []
for line in open(sys.argv[1]):
    if line.startswith("#") or line.startswith("t,"): continue
    t, r, th, ph, br, bt, bp = map(float, line.split(","))
    rows.append((t, math.sqrt(br*br + bt*bt + bp*bp)))
rows.sort()
tt = np.array([r[0] for r in rows]); bb = np.array([r[1] for r in rows])
dur = 32.0
n = int(dur * SR)
ts = np.linspace(tt[0], tt[-1], n)
b = np.interp(ts, tt, bb)
lb = np.log(b)
# Stronger field → higher pitch, over two octaves (110–440 Hz).
fu = 110 * 4 ** ((lb - lb.min()) / (lb.max() - lb.min()))
uranus = voice(fu, [(1, 1.0), (2, 0.35), (3, 0.15), (5, 0.05)], vibrato=0.003)
write_wav(sys.argv[2] + "/uranus.wav", uranus * envelope(n))
print("uranus |B| nT range", round(bb.min(), 1), round(bb.max(), 1), "hours", tt[0], tt[-1])

# ---------- Orbit speed sonifications (JPL elements at J2000) ----------
GM = 1.32712440018e11; AU = 149597870.7
def orbit_speed_curve(a, e, seconds):
    """Speed along one orbit, sampled evenly in time (mean anomaly)."""
    n = int(seconds * SR)
    M = np.linspace(0, 2 * math.pi, n, endpoint=False)
    E = M.copy()
    for _ in range(30):
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    r = a * (1 - e * np.cos(E))
    v = np.sqrt(GM * (2 / (r * AU) - 1 / (a * AU)))
    return v

def orbit_voice(name, a, e, base, harm, seconds=24.0, cycles=2):
    v = np.concatenate([orbit_speed_curve(a, e, seconds / cycles)] * cycles)
    # Pitch moves in proportion to speed (speed ratio = frequency ratio).
    f = base * v / v.mean()
    x = voice(f, harm, vibrato=0.002)
    write_wav(sys.argv[2] + f"/{name}.wav", x * envelope(len(x)))
    print(name, "speed km/s", round(v.min(), 2), "to", round(v.max(), 2), "pitch", round(f.min(), 1), "to", round(f.max(), 1))

orbit_voice("mercury", 0.38709927, 0.20563593, 392, [(1, 1.0), (2, 0.5), (3, 0.3), (4, 0.15), (6, 0.08)])
orbit_voice("neptune", 30.06992276, 0.00859048, 98, [(1, 1.0), (2, 0.25), (3, 0.1)])
