"""The lab shows what a font will show: puts masters of ח into a real variable font (axes wght and BALN, gvar) and compares it with the lab.

python3 tests/lab_font.py    needs fontTools and node
"""
import io, json, pathlib, random, subprocess
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
from fontTools.varLib.models import supportScalar

LAB = pathlib.Path(__file__).resolve().parent.parent / "lab" / "index.html"
UNIT = 1000  # units in a cube, so that rounding does not hide anything
RAMP = (0, 1, 1)
JS = """const s=require('fs').readFileSync(process.argv[1],'utf8'),num=v=>+(+v).toFixed(6);
const f=new Function('num',s.slice(s.indexOf('function between(ms)'),s.indexOf('let mdl=null'))+';return between')(num);
const [ms,at]=JSON.parse(require('fs').readFileSync(0));const g=f(ms);console.log(JSON.stringify(at.map(p=>g(...p))))"""


def lab(masters, at):
    ms = [{"t": t, "b": b, "v": v} for (t, b), v in masters.items()]
    return json.loads(subprocess.run(["node", "-e", JS, str(LAB)], input=json.dumps([ms, at]), capture_output=True, text=True, check=True).stdout)


def tents(keys):
    """The step functions of a row of masters: each one rises from its neighbour and falls to the next."""
    return {k: (keys[i], k, keys[i + 2] if i + 2 < len(keys) else 1) for i, k in enumerate(keys[1:])}


def tuples(ms):
    """Regions and deltas, the way they are written in a font. The default is the light letter."""
    light = ms[0, 0]
    sub = lambda p, q: [a - b for a, b in zip(p, q)]
    out = []
    # the two sides, blended by the balance
    for side in (0, 1):
        for t, reg in tents([0] + sorted(t for t, b in ms if t and b == side)).items():
            d = sub(ms[t, side], light)
            out += [({"wght": reg}, d), ({"wght": reg, "BALN": RAMP}, [-x for x in d])] if side == 0 else [({"wght": reg, "BALN": RAMP}, d)]
    sides = lambda t, b: [sum(x) for x in zip(light, *([supportScalar({"wght": t, "BALN": b}, r) * v for v in d] for r, d in out))]
    # the rows: weights with masters at both ends of the balance, or with one in the middle
    at = {t: sorted(b for q, b in ms if q == t) for t in sorted({t for t, _ in ms}) if t}
    rows = {t: [b for b in bs if 0 < b < 1] for t, bs in at.items() if len(bs) > 1 or 0 < bs[0] < 1}
    inside = []
    for t, reg in tents([0] + list(rows)).items():
        for b, seg in tents([0] + rows[t] + [1]).items():
            if b < 1:
                inside.append(({"wght": reg, "BALN": seg}, sub(ms[t, b], sides(t, b))))
    return out + inside


def font(ms):
    light = ms[0, 0]
    n = len(light) // 2
    pen = TTGlyphPen(None)
    pen.moveTo((light[0] * UNIT, light[1] * UNIT))
    for i in range(1, n):
        pen.lineTo((light[2 * i] * UNIT, light[2 * i + 1] * UNIT))
    pen.closePath()
    fb = FontBuilder(UNIT * 16, isTTF=True)
    fb.setupGlyphOrder([".notdef", "het"])
    fb.setupCharacterMap({0x5D7: "het"})
    fb.setupGlyf({".notdef": TTGlyphPen(None).glyph(), "het": pen.glyph(dropImpliedOnCurves=False)})
    fb.setupHorizontalMetrics({".notdef": (0, 0), "het": (11 * UNIT, 0)})
    fb.setupHorizontalHeader(ascent=15 * UNIT, descent=0)
    fb.setupNameTable({"familyName": "Lab check", "styleName": "Regular"})
    fb.setupOS2()
    fb.setupPost()
    fb.setupFvar([("wght", 300, 300, 900, "Weight"), ("BALN", 0, 0, 100, "Balance")], [])
    var = [TupleVariation(reg, [(round(d[2 * i] * UNIT), round(d[2 * i + 1] * UNIT)) for i in range(n)] + [(0, 0)] * 4) for reg, d in tuples(ms)]
    fb.setupGvar({"het": var, ".notdef": []})
    data = io.BytesIO()
    fb.save(data)
    return data.getvalue(), len(var)


def compare(name, ms, at):
    data, regions = font(ms)
    want, worst = lab(ms, at), 0
    for (t, b), v in zip(at, want):
        g = instancer.instantiateVariableFont(TTFont(io.BytesIO(data)), {"wght": 300 + 600 * t, "BALN": 100 * b})["glyf"]["het"].coordinates
        worst = max(worst, max(abs(p - q * UNIT) for p, q in zip([c for xy in g for c in xy], v)))
    print(f"{name}: {len(ms)} masters, {regions} regions, {len(at)} places, off by {worst / UNIT:.4f} of a cube at most")
    assert worst <= 12, worst


def main():
    rnd = random.Random(5)
    one, thin = [10, 2, 11, 2, 11, 15, 10, 15, 10, 2], [4, 2, 1, 5, 1, 15, 0, 15, 0, 5, 3, 2]
    # Danny's masters of 24.12
    his = {(0, 0): one + thin, (1, 0): one + [9, 2, 9, 2, 9, 15, 0, 15, 0, 5, 3, 2], (0.75, 0): one + [9, 2, 7, 4, 7, 15, 0, 15, 0, 5, 3, 2],
           (0.875, 1): [6, 2, 11, 2, 11, 15, 3, 15, 3, 5] + thin, (1, 1): [4, 2, 11, 2, 11, 15, 2, 15, 2, 5] + thin}
    at = [(rnd.randrange(0, 25) / 24, rnd.randrange(0, 41) / 40) for _ in range(40)] + list(his)
    compare("Danny's masters", his, at)
    # Danny's masters of 24.12, 02:58: two at the weight of 750, and a sharp heavy one between them
    his = {(0, 0): one + thin, (1, 0): his[1, 0], (0.75, 0): his[0.75, 0], (1, 1): his[1, 1], (0.75, 1): [4, 2, 11, 2, 11, 15, 4, 15, 4, 2] + thin,
           (1, 0.625): [5, 2, 11, 2, 11, 15, 5, 15, 5, 2, 4, 2, 4, 2, 4, 15, 0, 15, 0, 5, 3, 2]}
    compare("with a heavy one between them", his, at)
    # every step on the three sides, and some places inside, with loose points
    loose = lambda v: [x + rnd.choice([-1, 0, 0, 0.5]) for x in v]
    many = dict(his)
    for k in range(1, 8):
        for p in ((k / 8, 0), (1, k / 8), (k / 8, 1)):
            many.setdefault(p, loose(one + thin))
    compare("a master at every cube", many, at)
    for p in ((0.5, 0.5), (0.25, 0.5), (0.625, 0.25), (0.5, 0.75)):
        many[p] = loose(one + thin)
    compare("and masters inside", many, at + [p for p in many if 0 < p[0] < 1 and 0 < p[1] < 1])


if __name__ == "__main__":
    main()
