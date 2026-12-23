"""Danny's 12 lab letters (lab/versions/2026-12-24-v7-axes-base.json) as one parametric recipe.

Study for chapter 7 of the spec, not final letters. At the default values every letter equals the lab
version exactly (tools/axes_study.py checks this). Only four measures move, all in cubes:

T  heavy stem, together with the foot that hangs from it   (7)
W  counter: the white between the heavy and the thin stem   (3) = slot 1 + foot 2
D  lower guide line, where ס ם מ ת and the foot of א end    (8)
O  opening of כ and נ, measured down from the roof          (3)
B  cubes of ink handed from the heavy stem to the thin one  (0)

Everything else is fixed: roof 2, foot 2, all corner radii except the two arches that bridge a slot
(א: radius = W, ג: radius = slot + 1).
"""
import pathops

H = 15
KAPPA = 0.5522847498
SIGN = {"br": (1, 1), "bl": (-1, 1), "tr": (1, -1), "tl": (-1, -1)}
ORDER = "אגדוחכמםנסרת"


def rect(x, y, w, h):
    return ("rect", "add", x, y, w, h)


def corner(x, y, r, q, mode):
    """Rounds the corner at (x, y): ink added inside a counter, or cut from an outer corner."""
    return ("fillet", mode, x, y, r, q)


def notch(x, y, r, q="br"):
    """White quarter disc centred on (x, y): the hollow above a foot."""
    return ("disc", "cut", x, y, r, q)


def _path(part):
    path = pathops.Path()
    pen = path.getPen()
    if part[0] == "rect":
        _, _, x, y, w, h = part
        for i, p in enumerate([(x, y), (x + w, y), (x + w, y + h), (x, y + h)]):
            (pen.lineTo if i else pen.moveTo)(p)
    else:
        kind, _, x, y, r, q = part
        sx, sy = SIGN[q]
        c = (x, y) if kind == "disc" else (x + sx * r, y + sy * r)
        k = c if kind == "disc" else (x, y)
        a = (x + sx * r, y)
        b = (x, y + sy * r)
        far = (a[0] + b[0] - c[0], a[1] + b[1] - c[1])
        pen.moveTo(k)
        pen.lineTo(a)
        pen.curveTo(
            (a[0] + KAPPA * (far[0] - a[0]), a[1] + KAPPA * (far[1] - a[1])),
            (b[0] + KAPPA * (far[0] - b[0]), b[1] + KAPPA * (far[1] - b[1])),
            b,
        )
    pen.closePath()
    return path


def outline(parts):
    """One outline: parts are applied in order, ink added and white cut away."""
    out = pathops.Path()
    for part in parts:
        op = pathops.PathOp.DIFFERENCE if part[1] == "cut" else pathops.PathOp.UNION
        out = pathops.op(out, _path(part), op, fix_winding=True)
    return out


def _lerp(a, b, t):
    return a + (b - a) * t


def letters(T=7, W=3, D=8, O=3, B=0):
    """{letter: (width, parts)} at one point of the design space."""
    thin, h, slot = 1 + B, T - B, W - 2
    w = h + W + thin
    g = {}
    het = [rect(0, 0, w, 2), rect(0, 2, h, 13), rect(w - thin, 2, thin, 13),
           corner(0, 2, 3, "br", "cut"), corner(h, 2, 2, "br", "add")]
    fill = [rect(h, D, W, H - D)]
    g["ח"] = (w, het)
    g["ם"] = (w, het[:2] + fill + het[2:])
    g["ס"] = (w, het[:2] + fill + het[2:] + [corner(0, 15, 4, "tr", "cut"), corner(w, 15, 4, "tl", "cut"),
                                             corner(w - thin, D, 2, "tl", "add")])
    g["מ"] = (w, het + [rect(w - thin - 2, D - 2, 2, H - D + 2), notch(w - thin - 2, D - 2, 2)])
    x = 2 + thin + slot
    g["ת"] = (w, [rect(1, 0, w - 1, 2), rect(2, 2, thin, 13), rect(0, D - 2, 2, H - D + 2), notch(0, D - 2, 2),
                  rect(x, 2, h, 13), notch(x, 2, 2)])
    x = thin + W
    g["א"] = (w, [rect(thin, 0, w - 1 - thin, 2), corner(thin, 2, 3, "br", "add"), corner(thin, 0, 3, "br", "cut"),
                  rect(x, 4, h, 11), corner(w, 4, min(4, h), "bl", "cut"),
                  rect(thin, D - 2, 2, H - D + 2), notch(thin + 2, D - 2, 2, "bl"),
                  rect(0, 0, thin, 15), corner(x, 4, W, "bl", "add")])

    # The other letters keep their own share: how wide the font is, and how far it is from black to light
    total = T + W
    light = (W - 3) / (total - 6)

    def black(h0):
        """Heavy part at full weight, for a letter whose heavy part is h0 in the lab."""
        if total >= 10:
            return h0 * (total - 3) / 7
        return _lerp({8: 5, 6: 3.5, 5: 4, 4: 4, 3: 3}[h0], h0, (total - 7) / 3)

    def heavy(h0):
        full = black(h0)
        return _lerp(full, min(full, 3), light), full

    h, full = heavy(5)
    x = 3 + full - h
    g["ד"] = (5 + full, [rect(0, 0, 5 + full, 2), rect(x, 2, h, 13), notch(x, 2, 2)])
    h, full = heavy(6)
    x = 4 + full - h
    g["ר"] = (4 + full, [rect(0, 0, 4 + full, 2), rect(x, 2, h, 13), notch(x, 2, 2)])
    h, full = heavy(3)
    g["ו"] = (full, [rect(0, 0, full, 2), rect(full - h, 2, h, 13), notch(full - h, 2, 2)])
    y = 2 + O
    for name, b, roof, r in (("כ", black(8), 1, 5), ("נ", black(5), 0.5, 4)):
        g[name] = (b + 1, [rect((b + 1) * (1 - roof), 0, (b + 1) * roof, 2), rect(0, y, b, H - y), rect(b, 2, 1, 13),
                           corner(b, y, 2, "tl", "add"), corner(b + 1, 15, r, "tl", "cut")])
    h, full = heavy(4)
    slot, extra = 1 + full - h, B / 4
    h -= extra
    g["ג"] = (full + 2, [rect(2, 0, full, 2), rect(full + 1 - extra, 2, 1 + extra, 13), rect(0, 4, h, 11),
                         corner(0, 4, 3, "br", "cut"), corner(h, 4, 1 + slot, "br", "add")])
    return g


# Masters, by place on the axes (light, width, balance) -> T W D O B.
# Balance has nothing to move once the heavy stem is down to 3, so the light masters repeat.
MASTERS = {
    (0, 0, 0): (7, 3, 8, 3, 0), (1, 0, 0): (3, 7, 12, 7, 0),
    (0, -1, 0): (5, 3, 8, 3, 0), (1, -1, 0): (3, 5, 12, 7, 0),
    (0, 1, 0): (10, 3, 8, 3, 0), (1, 1, 0): (3, 10, 12, 7, 0),
    (0, 0, 1): (7, 3, 8, 3, 4), (1, 0, 1): (3, 7, 12, 7, 0),
    (0, -1, 1): (5, 3, 8, 3, 2), (1, -1, 1): (3, 5, 12, 7, 0),
    (0, 1, 1): (10, 3, 8, 3, 5.5), (1, 1, 1): (3, 10, 12, 7, 0),
}
