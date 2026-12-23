"""Control letters: א ח ס ם ו ת, measured from Danny's notebook on its dot grid.

Units: one grid dot = one cube = X (the stroke unit). Height is 15 cubes from
the roof (y=0) to the baseline (y=15), x from the letter's left edge.

Each sketch was measured on its own dot grid, then aligned to the common
15-cube height ("uniformity over the sketch"). Where a sketch was drawn at a
different height (ת is ~12 dots), its strokes keep their X widths and only
the vertical spans were stretched. The source page and the measured values
are written next to every recipe.

Part names follow Hebrew type anatomy (see docs/anatomy.md):
roof (גג), stem (גזע), base (בסיס), counter (חלל), slot (חריץ),
shoulder (כתף), crotch (מפגש פנימי), foot (כף רגל), mass (גוש), arm (זרוע).

Curves: A = circle (tension 0.552), C = tense ellipse (tension 0.78).
Neither is decided; both are parameters.
"""
from engine.geometry import KAPPA, Shape, rect

A = (KAPPA, KAPPA)
C = (0.78, 0.78)

H = 15  # roof to baseline, in cubes
ROOF = 2  # roof thickness
SHOULDER_R = 3  # roof-to-stem shoulder radius (ח ס ם measured 3 to 3.5)


FOOT_TOP = 7  # foot: concave curve starts on the stem at this height (Danny 23.12: same in every letter)
FOOT_R = 3  # so the foot is full width from FOOT_TOP + FOOT_R down to the baseline


def foot(x_stem, x_out):
    """Foot (כף רגל). The foot is FOOT_R wide (x_out is FOOT_R from x_stem): widens a thin stem toward the baseline through a concave
    curve. Same height in every letter. `x_stem` is where it meets the
    stem, `x_out` its outer edge (left or right of the stem)."""
    y0, y1 = FOOT_TOP, FOOT_TOP + FOOT_R
    if x_out > x_stem:  # foot to the right of the stem (א)
        return (Shape("foot").move(x_stem, y0).line(x_stem, H).line(x_out, H).line(x_out, y1)
                .arc((x_out, y0), x_out - FOOT_R, y0, tension=A).close())
    return (Shape("foot").move(x_stem, y0).line(x_stem, H).line(x_out, H).line(x_out, y1)
            .arc((x_out, y0), x_out + FOOT_R, y0, tension=A).close())


def shoulder_stem(name, x_inner, bottom, r=SHOULDER_R, t=A):
    """Outer-left stem that leaves the roof with a shoulder curve.

    The white notch under the roof's left end is the shoulder.
    """
    return (Shape(name).move(r, ROOF).arc((r, ROOF + r), 0, ROOF + r, tension=t)
            .line(0, bottom).line(x_inner, bottom).line(x_inner, ROOF).close())


def het():
    """ח — the heaviest point sketched on notebook page 8 (variant 1:
    all the weight in the left stem). See het_param for the full recipe.
    (The page-7 ח this replaced was an older sketch.)"""
    return het_param(**HET_PAGE8[1][1])


def samekh():
    """ס — notebook page 8, top left (page 7 agrees). Measured: width 9,
    roof 2, right wall 1, counter x5..8 from the roof to y8 (13 dots high,
    vertical spans stretched to 15), counter top-left and bottom-right r2,
    U-shaped base with corners r3, shoulder r3."""
    w = 9
    base_r = 3
    body = (Shape("body").move(SHOULDER_R, ROOF)
            .arc((SHOULDER_R, ROOF + SHOULDER_R), 0, ROOF + SHOULDER_R, tension=A)
            .line(0, H - base_r).arc((base_r, H - base_r), base_r, H, tension=A)
            .line(w - base_r, H).arc((w - base_r, H - base_r), w, H - base_r, tension=A)
            .line(w, ROOF).close())
    ink = [rect("roof", 0, 0, w, ROOF), body]
    counter = (Shape("counter").move(5, 8).line(5, 4).arc((7, 4), 7, ROOF, tension=A)
               .line(8, ROOF).line(8, 6).arc((6, 6), 6, 8, tension=A).close())
    return w, ink, [counter]


def mem_final():
    """ם — notebook page 8, top right (page 7 agrees). Same frame as ס with
    a square base; counter x5..8 from the roof to y8, its whole top-left is
    one curve 3 x 3 (page 7 drew it a bit taller)."""
    w = 9
    body = (Shape("body").move(SHOULDER_R, ROOF)
            .arc((SHOULDER_R, ROOF + SHOULDER_R), 0, ROOF + SHOULDER_R, tension=A)
            .line(0, H).line(w, H).line(w, ROOF).close())
    ink = [rect("roof", 0, 0, w, ROOF), body]
    counter = (Shape("counter").move(5, 8).line(5, 5).arc((8, 5), 8, ROOF, tension=A)
               .line(8, 8).close())
    return w, ink, [counter]


def vav(w=3):
    """ו — page 6, right column. The sketch: head 2 wide x 2 tall, stem 2
    wide. Under the head the stem's left edge is cut by a CONCAVE curve
    (Danny 23.12: it goes inward, not outward): a white quarter disc whose
    centre is the head's bottom-left corner, so the stem leaves the head as
    a narrow neck and widens back to full width. Unlike the convex shoulder
    of ח ס ם. Curves are at least MIN_CURVE (5.6), so the notch is 2 x 2;
    `w` is open: w=2 leaves no neck, w=3 a neck 1 wide."""
    r = MIN_CURVE
    ink = [rect("roof", 0, 0, w, ROOF), rect("stem", 0, ROOF, w, H)]
    notch = (Shape("neck").move(0, ROOF).line(r, ROOF)
             .arc((0, ROOF), 0, ROOF + r, tension=A).close())
    return w, ink, [notch]


def tav():
    """ת — page 6, bottom. Drawn ~12 dots high; strokes kept in X, height
    stretched to 15. Measured: roof 2, left stem 1 wide that widens into a
    foot (shared FOOT_TOP/FOOT_R: same height as in א), slot 1, right stem 4 with a
    crotch r2 at the slot top."""
    w = 9
    ink = [
        rect("roof", 0, 0, w, ROOF),
        rect("stem-left", 3, ROOF, 4, H),
        foot(3, 0),
        rect("stem-right", 5, ROOF, w, H),
    ]
    cuts = [Shape("crotch").move(5, ROOF).line(7, ROOF).arc((5, ROOF), 5, ROOF + 2, tension=A).close()]
    return w, ink, cuts


def alef():
    """א — page 2, left. Measured (dots, height 14.7 -> 15): stem 1 wide full
    height; arm sweeps from the stem (y3.5) up to the roof (x3.5) as a tense
    ellipse 2.5 x 3.5; roof y0..2 from x3.5 to 9; mass x5..9 from y4.5 with a
    r3.5 corner at top right; counter between stem and mass, top-right corner
    r4 x 3.5; foot x1..4 from y10 with a concave r3 into the stem; slot 1
    between foot and mass."""
    w = 9
    stem = rect("stem", 0, 0, 1, H)
    arm = (Shape("arm").move(1, 3.5).arc((3.5, 3.5), 3.5, 0, tension=C)
           .line(w, 0).line(w, ROOF).line(3.5, ROOF).arc((3.5, 4), 1, 4, tension=A).close())
    mass = (Shape("mass").move(1, 4.5).line(5.5, 4.5).arc((5.5, 8), w, 8, tension=A)
            .line(w, H).line(5, H).line(5, 8).arc((1, 8), 1, 4.5, tension=A).close())
    ft = foot(1, 4)
    return w, [stem, arm, mass, ft], []


MIN_CURVE = 2  # chapter 5.6, closed: no curve smaller than 2 cubes
INNER_R = 3  # inner counter curve when there is room for it


def inner_radius(stem, white):
    """Radius of the inner counter curve next to a stem of width `stem`.

    0 (square corner) when the counter has no room for a MIN_CURVE curve.
    When the stem is thinner than the shoulder radius, the stroke bends
    around both the shoulder (outside) and this curve (inside); a big inner
    curve would pinch it, so the smaller radius is used (Danny, 23.12,
    on page-8 variant 3). Otherwise INNER_R.
    """
    if white < MIN_CURVE:
        return 0
    r = MIN_CURVE if stem < SHOULDER_R else INNER_R
    return min(r, white)


def het_param(left, white, right, r_in=None, t_in=A):
    """ח as one recipe driven by weight and balance (notebook page 8).

    Weight = how much white is inside the letter (`white`, the counter
    width). Balance = where the white sits, i.e. how the ink splits between
    the `left` and `right` stems. The outer shoulder is there at every
    weight. The inner top-left corner of the counter is curved only when
    the counter is wide enough to hold a curve of at least MIN_CURVE;
    a heavy ח (narrow slot) keeps it square.
    """
    w = left + white + right
    ink = [
        rect("roof", 0, 0, w, ROOF),
        shoulder_stem("stem-left", left, H),
        rect("stem-right", w - right, ROOF, w, H),
    ]
    r = inner_radius(left, white) if r_in is None else r_in
    x0, x1 = left, left + white
    if r >= MIN_CURVE:
        # ink that the curve carves the counter's rounded corner out of
        ink.append(rect("stem-left-fillet", x0, ROOF, x0 + r, ROOF + r))
        cut = (Shape("counter").move(x0, H).line(x0, ROOF + r)
               .arc((x0 + r, ROOF + r), x0 + r, ROOF, tension=t_in)
               .line(x1, ROOF).line(x1, H).close())
    else:
        cut = rect("slot", x0, ROOF, x1, H)
    return w, ink, [cut]


# The four page-8 sketches, measured on the dot grid (width ~10.6-11.3,
# height 14.5-15, normalized to 15 high and 11 wide).
HET_PAGE8 = {
    1: ("heaviest, balance at the edge", dict(left=9, white=1, right=1)),
    2: ("heaviest, weight centre moved", dict(left=4, white=1, right=6)),
    4: ("medium: like 1, lighter", dict(left=7, white=3, right=1)),
    3: ("light, almost even", dict(left=2, white=8, right=1)),
}


LETTERS = {
    "alef": (0x05D0, alef, "page-2.jpg"),
    "het": (0x05D7, het, "page-7.jpg"),
    "samekh": (0x05E1, samekh, "2026-12-21_notebook-page-8_v01.jpg"),
    "memfinal": (0x05DD, mem_final, "2026-12-21_notebook-page-8_v01.jpg"),
    "vav": (0x05D5, vav, "page-6.jpg"),
    "tav": (0x05EA, tav, "page-6.jpg"),
}


def het_v4():
    """ח at the medium point (page 8, variant 4): shows the inner curve."""
    return het_param(**HET_PAGE8[4][1])
