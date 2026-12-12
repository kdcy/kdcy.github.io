"""
Draws the КАДУЦЕЙ name logo in a death-metal style and writes
assets/img/logo.svg.

Each letter is a set of thick straight strokes with knife-point
ends. Thorns grow out of the strokes, thorny branches arch over
the word and roots hang under it, mirrored left/right like a
band logo. A turbulence filter roughens the edges.

Run:  python tools/make-logo.py
Change SEED for a different set of thorns.
"""
import math
import os
import random

SEED = 13
W = 17  # stroke weight (cap height is 100)
CORAL = "#ff8e74"
DEEP = "#b84f3d"
GAP = 20

rnd = random.Random(SEED)

# ---------- letters: strokes as point lists, cap height 0..100 ----------
# each stroke: (points, start_end, finish_end)  end = "s" sharp | "j" joint
LETTERS = {
    "К": (62, [
        ([(0, -8), (0, 110)], "s", "s"),
        ([(4, 56), (58, -6)], "j", "s"),
        ([(18, 44), (64, 108)], "j", "s"),
    ]),
    "А": (70, [
        ([(-4, 108), (35, -10)], "s", "j"),
        ([(35, -10), (74, 108)], "j", "s"),
        ([(14, 64), (56, 64)], "j", "j"),
    ]),
    "Д": (84, [
        ([(-8, 100), (90, 100)], "j", "j"),
        ([(-8, 100), (-14, 132)], "j", "s"),
        ([(90, 100), (96, 132)], "j", "s"),
        ([(8, 100), (32, 2)], "j", "j"),
        ([(26, 2), (72, 2)], "s", "j"),
        ([(68, -10), (68, 100)], "s", "j"),
    ]),
    "У": (70, [
        ([(-2, -10), (34, 56)], "s", "j"),
        ([(72, -10), (30, 100), (8, 124)], "s", "s"),
    ]),
    "Ц": (74, [
        ([(0, -10), (0, 100)], "s", "j"),
        ([(0, 100), (62, 100)], "j", "j"),
        ([(62, -10), (62, 100)], "s", "j"),
        ([(62, 100), (74, 134)], "j", "s"),
    ]),
    "Е": (58, [
        ([(0, -4), (0, 104)], "j", "j"),
        ([(-4, 0), (60, 0)], "s", "s"),
        ([(0, 50), (46, 50)], "j", "s"),
        ([(-4, 100), (62, 100)], "s", "s"),
    ]),
    "Й": (62, [
        ([(0, -10), (0, 110)], "s", "s"),
        ([(0, 100), (60, 2)], "j", "j"),
        ([(60, -10), (60, 110)], "s", "s"),
        ([(14, -30), (22, -16), (38, -16), (46, -30)], "s", "s"),
    ]),
}
WORD = "КАДУЦЕЙ"


def norm(dx, dy):
    l = math.hypot(dx, dy) or 1
    return dx / l, dy / l


def stroke_poly(pts, w0, w1, a, b, weight=W):
    """Outline of a stroke: constant weight, knife-point ends ("s"),
    slightly extended square ends at joints ("j")."""
    pts = list(pts)
    # extend ends
    def extend(p, q, end):
        dx, dy = norm(p[0] - q[0], p[1] - q[1])
        if end == "s":
            return (p[0] + dx * weight * 1.6, p[1] + dy * weight * 1.6), 0.0
        return (p[0] + dx * weight * 0.35, p[1] + dy * weight * 0.35), 1.0

    p_start, k0 = extend(pts[0], pts[1], a)
    p_end, k1 = extend(pts[-1], pts[-2], b)
    full = [p_start] + pts + [p_end]
    widths = [weight * k0] + [weight] * len(pts) + [weight * k1]
    left, right = [], []
    for i, p in enumerate(full):
        if i == 0:
            dx, dy = norm(full[1][0] - p[0], full[1][1] - p[1])
        elif i == len(full) - 1:
            dx, dy = norm(p[0] - full[i - 1][0], p[1] - full[i - 1][1])
        else:
            ax, ay = norm(p[0] - full[i - 1][0], p[1] - full[i - 1][1])
            bx, by = norm(full[i + 1][0] - p[0], full[i + 1][1] - p[1])
            dx, dy = norm(ax + bx, ay + by)
        nx, ny = -dy, dx
        h = widths[i] / 2
        left.append((p[0] + nx * h, p[1] + ny * h))
        right.append((p[0] - nx * h, p[1] - ny * h))
    return left + right[::-1]


def thorn(p, d, side, length, base):
    """A curved thorn growing from point p, off a stroke going in direction d."""
    dx, dy = d
    nx, ny = -dy * side, dx * side
    lean = rnd.uniform(0.25, 0.8)
    tip = (p[0] + nx * length + dx * length * lean, p[1] + ny * length + dy * length * lean)
    b0 = (p[0] - dx * base / 2, p[1] - dy * base / 2)
    b1 = (p[0] + dx * base / 2, p[1] + dy * base / 2)
    mid = (p[0] + nx * length * 0.55 + dx * length * lean * 0.2, p[1] + ny * length * 0.55 + dy * length * lean * 0.2)
    return f"M{b0[0]:.1f} {b0[1]:.1f}Q{mid[0]:.1f} {mid[1]:.1f} {tip[0]:.1f} {tip[1]:.1f}L{b1[0]:.1f} {b1[1]:.1f}Z"


def thorns_along(pts, density, lmin, lmax, base):
    out = []
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        seg = math.dist(a, b)
        d = norm(b[0] - a[0], b[1] - a[1])
        n = int(seg / density)
        for _ in range(n):
            t = rnd.uniform(0.15, 0.85)
            p = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            out.append(thorn(p, d, rnd.choice((-1, 1)), rnd.uniform(lmin, lmax), base))
    return out


def bezier(p0, p1, p2, p3, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        pts.append((
            u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
            u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1],
        ))
    return pts


def branch_poly(pts, w):
    """Tapered branch: thick at the start, a needle at the end."""
    left, right = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        if i == n - 1:
            dx, dy = norm(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])
        else:
            dx, dy = norm(pts[i + 1][0] - p[0], pts[i + 1][1] - p[1])
        h = w * (1 - i / (n - 1)) ** 0.9 / 2 + 0.3
        left.append((p[0] - dy * h, p[1] + dx * h))
        right.append((p[0] + dy * h, p[1] - dx * h))
    return left + right[::-1]


def poly_d(poly):
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in poly) + "Z"


def mirror_d(poly, cx):
    return poly_d([(2 * cx - x, y) for x, y in poly])


# ---------- lay out the word ----------
paths = []
x = 0
for ch in WORD:
    width, strokes = LETTERS[ch]
    for pts, a, b in strokes:
        moved = [(px + x, py) for px, py in pts]
        paths.append(poly_d(stroke_poly(moved, W, W, a, b)))
        paths += thorns_along(moved, 24, 9, 22, 9)
    x += width + GAP
total = x - GAP
cx = total / 2

# ---------- mirrored branches over the top and roots below ----------
deco = []
arches = [
    # (start, c1, c2, end, width, thorn density)
    ((0, -4), (-30, -90), (cx - 150, -120), (cx - 18, -70), 11, 26),
    ((0, 20), (-70, -40), (-70, -110), (40, -128), 8, 22),
    ((70, 0), (90, -70), (cx - 90, -90), (cx - 40, -40), 7, 24),
    ((0, 108), (-40, 150), (-30, 200), (30, 214), 8, 22),
    ((40, 104), (60, 160), (cx - 120, 190), (cx - 60, 236), 6, 22),
    ((150, 120), (170, 170), (cx - 40, 160), (cx - 10, 210), 6, 24),
    # long lines that cross down through the word, like the reference
    ((cx - 30, -60), (cx - 120, 10), (cx - 190, 120), (cx - 250, 250), 7, 20),
]
for p0, c1, c2, p3, w, dens in arches:
    pts = bezier(p0, c1, c2, p3)
    poly = branch_poly(pts, w * 1.6)
    deco.append(poly_d(poly))
    deco.append(mirror_d(poly, cx))
    # same thorns on both sides: replay the random state for the mirror
    state = rnd.getstate()
    deco += thorns_along(pts[: int(len(pts) * 0.8)], dens, 7, 16, 7)
    rnd.setstate(state)
    mpts = [(2 * cx - px, py) for px, py in pts]
    deco += thorns_along(mpts[: int(len(mpts) * 0.8)], dens, 7, 16, 7)

# small cross at the crown, where the two top branches meet
cr = (cx, -96)
cross = (
    f"M{cr[0]-3:.1f} {cr[1]-34:.1f}h6v14h12v6h-12v30h-6v-30h-12v-6h12z"
)

pad_l, pad_t = 110, 150
vb_w = total + 2 * pad_l
vb_h = 260 + pad_t

shapes = "".join(f'<path d="{d}"/>' for d in deco + paths + [cross])

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad_l} {-pad_t} {vb_w:.0f} {vb_h:.0f}" role="img" aria-label="КАДУЦЕЙ">
  <title>КАДУЦЕЙ</title>
  <defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="{SEED}"/>
      <feDisplacementMap in="SourceGraphic" scale="7"/>
    </filter>
  </defs>
  <g filter="url(#rough)">
    <g id="art" fill="{CORAL}">
      {shapes}
    </g>
  </g>
</svg>
"""

out = os.path.join(os.path.dirname(__file__), "..", "assets", "img", "logo.svg")
with open(out, "w", encoding="utf-8") as f:
    f.write(svg)
print("wrote", os.path.normpath(out), f"{len(svg)//1024} KB")
