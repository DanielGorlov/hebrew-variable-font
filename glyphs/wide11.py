"""Study: control letters at the common width 11 (Danny 23.12: every letter
except ו is as wide as ח). The right side keeps its features at fixed
distances from the right edge (guides R1 wall, R4 counter/mass edge,
R4-R5 slot); the extra 2 cubes go to the left part of each letter."""
from glyphs.control import A, C, H, ROOF, SHOULDER_R, FOOT_TOP, FOOT_R, Shape, rect, foot, het_v4, vav, shoulder_stem

W = 11


def _body(w, base_r=0):
    s = (Shape("body").move(SHOULDER_R, ROOF)
         .arc((SHOULDER_R, ROOF + SHOULDER_R), 0, ROOF + SHOULDER_R, tension=A))
    if base_r:
        s = (s.line(0, H - base_r).arc((base_r, H - base_r), base_r, H, tension=A)
             .line(w - base_r, H).arc((w - base_r, H - base_r), w, H - base_r, tension=A))
    else:
        s = s.line(0, H).line(w, H)
    return s.line(w, ROOF).close()


def samekh():
    w, a, b = W, W - 4, W - 1  # counter between R4 and R1
    counter = (Shape("counter").move(a, 8).line(a, 4).arc((a + 2, 4), a + 2, ROOF, tension=A)
               .line(b, ROOF).line(b, 6).arc((b - 2, 6), b - 2, 8, tension=A).close())
    return w, [rect("roof", 0, 0, w, ROOF), _body(w, 3)], [counter]


def mem_final():
    w, a, b = W, W - 4, W - 1
    counter = (Shape("counter").move(a, 8).line(a, 5).arc((b, 5), b, ROOF, tension=A)
               .line(b, 8).close())
    return w, [rect("roof", 0, 0, w, ROOF), _body(w)], [counter]


def tav():
    """ת at width 11 (Danny 23.12, 17:13): right stem thin (1) with a hanging
    foot (notch r2) beside it; slot 1; the left stem widened to the left and
    1 to the right; its foot curve r2 instead of 3, ending on the foot line."""
    w = W
    r = 2
    stem_l, slot, hang = 2, 7, 8  # left stem x2..7, slot x7..8, right part x8..11
    foot_line = FOOT_TOP + FOOT_R  # same foot line as every other letter
    ink = [
        rect("roof", 0, 0, w, ROOF),
        rect("stem-left", stem_l, ROOF, slot, H),
        Shape("foot").move(stem_l, foot_line - r).line(stem_l, H).line(0, H).line(0, foot_line)
        .arc((0, foot_line - r), r, foot_line - r, tension=A).close(),
        rect("stem-right", hang, ROOF, w, H),
    ]
    cuts = [Shape("crotch").move(hang, ROOF).line(hang + r, ROOF).arc((hang, ROOF), hang, ROOF + r, tension=A).close()]
    return w, ink, cuts


def tav_like_het(corner=False):
    """ת built like ח (Danny 23.12, 17:24): right stem stays 1 with no
    hanging foot; white between the stems as wide as ח's counter at this
    weight (3); left stem wide, with the shared foot (r3, foot line 10) on
    its left. Only the stems stretch; foot and corners keep their size.
    corner=True adds ח's inner curve at the top of the white."""
    w = W
    white, right = 3, 1
    x_white = w - right - white  # 7
    ink = [
        rect("roof", 0, 0, w, ROOF),
        rect("stem-left", FOOT_R, ROOF, x_white, H),
        foot(FOOT_R, 0),
        rect("stem-right", w - right, ROOF, w, H),
    ]
    cuts = []
    if corner:  # same curve as ח: rounds the white's top-left corner
        r = 3
        cuts = []
        ink.append(Shape("stem-left-fillet").move(x_white, ROOF).line(x_white + r, ROOF)
                   .arc((x_white + r, ROOF + r), x_white, ROOF + r, tension=A).close())
    return w, ink, cuts


def tav_page6():
    """ת after the original page-6 sketch, at width 11 (23.12, 17:29): the
    heavy side is the RIGHT (unlike ח). Left: thin stem 1 with the shared
    foot (r3, so 3 wide); slot 1; right: a hanging foot (r2) on the inner
    side, feeding the white from above, then the wide right stem. Only the
    right stem takes the extra width; foot and corners keep their size."""
    w, r = W, 2
    stem_x, slot_x = FOOT_R, FOOT_R + 1  # thin stem x3..4, slot x4..5
    right = slot_x + 1  # x5..11
    ink = [
        rect("roof", 0, 0, w, ROOF),
        rect("stem-left", stem_x, ROOF, slot_x, H),
        foot(stem_x, 0),
        rect("stem-right", right, ROOF, w, H),
    ]
    cuts = [Shape("crotch").move(right, ROOF).line(right + r, ROOF).arc((right, ROOF), right, ROOF + r, tension=A).close()]
    return w, ink, cuts


def alef():
    """א with the page-2 proportions of the 9-wide draft (glyphs/control.py),
    stretched to 11 only to the right (Danny 23.12, 17:35): the left stem
    stays 1, arm, foot and slot keep their place and size; only the right
    stem grows (x5..11)."""
    w = W
    stem = rect("stem", 0, 0, 1, H)
    arm = (Shape("arm").move(1, 3.5).arc((3.5, 3.5), 3.5, 0, tension=C)
           .line(w, 0).line(w, ROOF).line(3.5, ROOF).arc((3.5, 4), 1, 4, tension=A).close())
    mass = (Shape("mass").move(1, 4.5).line(w - 3.5, 4.5).arc((w - 3.5, 8), w, 8, tension=A)
            .line(w, H).line(5, H).line(5, 8).arc((1, 8), 1, 4.5, tension=A).close())
    return w, [stem, arm, mass, foot(1, 4)], []


def _hang(x, r=2, name="crotch"):
    """Hanging foot: white quarter disc under the roof, centred on the
    roof's underside at x, eating r cubes to the right and r down."""
    return Shape(name).move(x, ROOF).line(x + r, ROOF).arc((x, ROOF), x, ROOF + r, tension=A).close()


def dalet():
    """ד (page 3, bottom right): full roof; at the right the same body as ו
    (hanging foot 2 + stem 2)."""
    w = W
    return w, [rect("roof", 0, 0, w, ROOF), rect("stem", w - 4, ROOF, w, H)], [_hang(w - 4)]


def kaf():
    """כ (page 3, bottom left): roof; thin right stem with a hanging foot r3
    on its inner side; the white opens to the left and ends on line 8;
    a base under it; outer bottom-right corner r3 (like ס)."""
    w, r = W, 3
    ink = [rect("roof", 0, 0, w, ROOF), rect("stem", w - 1 - r, ROOF, w, H),
           rect("stem-base", 0, 8, w - 1 - r, H)]
    corner = (Shape("corner").move(w, H - 3).line(w, H).line(w - 3, H)
              .arc((w - 3, H - 3), w, H - 3, tension=A).close())
    return w, ink, [_hang(w - 1 - r, r), corner]


def mem():
    """מ (page 9, the widest of מנגו): like ח (left stem with the shoulder,
    white 3, thin right stem) plus a hanging foot on the inner side of the
    right stem, so the white is 3 at the top and a slot of 1 below."""
    w = W
    left, right = 7, 1
    ink = [rect("roof", 0, 0, w, ROOF), shoulder_stem("stem-left", left, H),
           rect("stem-right", left + 1, ROOF, w, H)]
    return w, ink, [_hang(left + 1)]


LETTERS = [
    ("מ", mem, []),
    ("כ", kaf, []),
    ("ד", dalet, []),
    ("ת (כמו ח)", tav_like_het, []),
    ("ת (עמ' 6)", tav_page6, [("גג", 5.5, 1, "ink"), ("גזע", 5.5, 5, "ink"), ("גוש", 9, 9, "ink"),
                ("כף רגל", 2, 13.3, "ink"), ("חריץ", 6.5, 11, "cut")]),
    ("ו", lambda: vav(4), [("גג", 1, 1, "ink"), ("גזע", 1, 9, "ink"), ("חריץ", -0.6, 3.6, "cut")]),
    ("ם", mem_final, [("גג", 5.5, 1, "ink"), ("גוש", 3.5, 11, "ink"), ("חלל", 8.5, 5.5, "cut"),
                      ("כתף", 1.3, 3.2, "cut")]),
    ("ח", het_v4, [("גג", 5.5, 1, "ink"), ("גוש", 3.5, 9, "ink"), ("גזע", 10.5, 9, "ink"),
                   ("כתף", 1.3, 3.2, "cut"), ("חריץ", 8.5, 9, "cut")]),
    ("ס", samekh, [("גג", 5.5, 1, "ink"), ("גוש", 3.5, 11, "ink"), ("חלל", 8.5, 5.5, "cut"),
                   ("כתף", 1.3, 3.2, "cut")]),
    ("א", alef, [("גג", 7.5, 1, "ink"), ("גזע", 0.5, 2.5, "ink"), ("זרוע", 2.4, 2.9, "ink"),
                 ("גוש", 9, 11, "ink"), ("כף רגל", 3, 13.3, "ink"), ("חריץ", 6.5, 12, "cut")]),
]
