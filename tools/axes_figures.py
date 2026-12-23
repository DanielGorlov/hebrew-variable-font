"""Figures for chapter 7 of the spec: what moves, the axes in the trial font, and the map of the space.

Run after tools.axes_study: python3 -m tools.axes_figures <dir with HVF-axis-study.ttf>
Writes HTML pages; screenshot them with any browser.
"""
import sys
from pathlib import Path

import pathops
from fontTools.pens.svgPathPen import SVGPathPen

from glyphs.lab_axes import H, letters, outline

OUT = Path(sys.argv[1])
MOVE, WHITE, FIXED = "#f0702a", "#a9d8f5", "#2b2b2b"
PAGE = ('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:A;src:url(HVF-axis-study.ttf)}'
        'body{margin:0;padding:36px 40px;background:#fff;color:#1b1b1b;font:20px Heebo,Arial,sans-serif;direction:rtl;width:1320px;box-sizing:border-box}'
        'svg{display:block}</style>')


def d(path):
    pen = SVGPathPen(None)
    path.draw(pen)
    return pen.getCommands()


def box(x, y, w, h):
    return outline([("rect", "add", x, y, w, h)])


def moving():
    # letter -> heavy part (x, y, w, h) and the white that weight opens (x, y, w, h)
    spec = {"ח": ((0, 2, 7, 13), (7, 2, 3, 13)), "ס": ((0, 2, 7, 13), (7, 2, 3, 6)), "מ": ((0, 2, 7, 13), (7, 2, 3, 13)),
            "ת": ((6, 2, 5, 13), (3, 2, 1, 13)), "א": ((4, 4, 7, 11), (1, 4, 3, 11)), "ד": ((5, 2, 3, 13), None),
            "כ": ((0, 5, 8, 10), (0, 2, 8, 3))}
    dims = {"ח": "7 · 3 · 1", "ס": "7 · 3 · 1", "מ": "7 · 3 · 1", "ת": "3 · 1 · 7", "א": "1 · 3 · 7", "ד": "3 · 5 · 2", "כ": "8 · 1"}
    o, x = "", 0
    g = letters()
    total = sum(g[c][0] + 3 for c in spec) - 3
    for c, (heavy, white) in spec.items():
        w, parts = g[c]
        x += w
        ink = outline(parts)
        body = f'<path d="{d(ink)}" fill="{FIXED}"/>'
        body += f'<path d="{d(pathops.op(ink, box(*heavy), pathops.PathOp.INTERSECTION))}" fill="{MOVE}"/>'
        if white:
            body = f'<path d="{d(pathops.op(box(*white), ink, pathops.PathOp.DIFFERENCE))}" fill="{WHITE}"/>' + body
        body += f'<text x="{w/2}" y="17" font-size="1.25" text-anchor="middle" direction="ltr" fill="#555">{dims[c]}</text>'
        o += f'<g transform="translate({total - x} 0)">{body}</g>'
        x += 3
    key = "".join(f'<span style="display:inline-flex;align-items:center;gap:10px;margin-left:36px"><i style="width:22px;height:22px;background:{c}"></i>{t}</span>'
                  for c, t in ((MOVE, "גזע כבד: משתנה"), (WHITE, "חלל: משתנה"), (FIXED, "קבוע: גג, גזע דק, כף רגל, פינות")))
    return PAGE + f'<div style="margin-bottom:26px">{key}</div><svg viewBox="0 -.2 {total} 17.6" width="1240">{o}</svg>'


def axes():
    def row(label, wght, wdth, baln=0, size=158):
        return (f'<div style="display:flex;align-items:center;margin:6px 0"><div style="width:130px;flex:none;color:#666;font-size:18px">{label}</div>'
                f'<div style="font:{size}px/1 A;font-variation-settings:\'wght\' {wght},\'wdth\' {wdth},\'BALN\' {baln};white-space:nowrap;height:{size*.8}px">אגדוחכמםנסרת</div></div>')

    def head(t, s):
        return f'<h2 style="font-size:24px;margin:26px 0 8px">{t} <span style="font-weight:400;color:#666;font-size:18px">{s}</span></h2>'
    return (PAGE + head("משקל", "הגבול בין הדיו ללבן זז, והרוחב נשאר").replace("margin:26px", "margin:0")
            + row("כבד (המעבדה)", 900, 100) + row("", 700, 100) + row("", 500, 100) + row("קל", 300, 100)
            + head("רוחב", "רק הגזע הכבד נמתח") + row("צר", 900, 82) + row("רגיל", 900, 100) + row("רחב", 900, 127)
            + head("איזון", "דיו עובר מהגזע הכבד לגזע הדק, והלבן זז לצד השני") + row("0", 900, 100, 0) + row("50", 900, 100, 50) + row("100", 900, 100, 100)
            + head("שילוב", "קל ורחב, קל וצר") + row("קל ורחב", 300, 127) + row("קל וצר", 300, 82))


def space():
    # x = width of ח in cubes, y = counter
    X, Y = lambda w: 1130 - (w - 6) * 108, lambda c: 560 - (c - 2) * 62
    grid = "".join(f'<path d="M{X(w)} {Y(2)}V{Y(10.6)}" stroke="#eee"/><text x="{X(w)}" y="{Y(2)+30}" text-anchor="middle" fill="#666" font-size="17">{w}</text>' for w in range(7, 15))
    grid += "".join(f'<path d="M{X(6.4)} {Y(c)}H{X(14.6)}" stroke="#eee"/><text x="{X(6.4)+24}" y="{Y(c)+6}" text-anchor="middle" fill="#666" font-size="17">{c}</text>' for c in range(3, 11))
    tri = f'<path d="M{X(7)} {Y(3)}L{X(14)} {Y(3)}L{X(14)} {Y(10)}Z" fill="#fde3d5"/>'
    font = f'<path d="M{X(9)} {Y(3)}L{X(14)} {Y(3)}L{X(14)} {Y(10)}L{X(9)} {Y(5)}Z" fill="#f8b08a"/>'
    pts = [(11, 3, "המעבדה היום", 0, 32, "middle"), (11, 7, "קל", 18, -10, "start"), (9, 3, "צר", 0, 32, "middle"), (9, 5, "קל וצר", 18, -10, "start"),
           (14, 3, "רחב", 0, 32, "middle"), (14, 10, "קל ורחב", 18, -10, "start")]
    dots = "".join(f'<circle cx="{X(w)}" cy="{Y(c)}" r="{9 if t == "המעבדה היום" else 7}" fill="#1b1b1b"/>'
                   f'<text x="{X(w)+dx}" y="{Y(c)+(dy if dy < 0 else 0)+(-16 if dy > 0 else 0)}" text-anchor="{a}" direction="ltr" font-weight="700" font-size="19">{t}</text>' for w, c, t, dx, dy, a in pts)
    return (PAGE + f'<svg viewBox="0 0 1240 640" width="1240" font-family="Heebo,Arial">{grid}{tri}{font}{dots}'
            f'<circle cx="{X(7)}" cy="{Y(3)}" r="7" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><text x="{X(7)}" y="{Y(3)-16}" text-anchor="middle" font-size="17" fill="#555">משקל יחיד</text>'
            f'<text x="620" y="632" text-anchor="middle" font-size="19">רוחב האות ח בקוביות</text><text x="{X(6.4)+24}" y="22" text-anchor="middle" font-size="19">חלל</text></svg>')


for name, page in (("moving", moving()), ("axes", axes()), ("space", space())):
    (OUT / f"fig-{name}.html").write_text(page, encoding="utf-8")
