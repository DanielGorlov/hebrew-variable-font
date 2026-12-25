"""ם and ס in every weight and balance, from the rules that are already closed for ח and מ (spec, chapters 5 and 7).

Usage, from the root of the repository: python3 tools/closed_letters.py letters.json out.json
It reads the two letters as they are, with only their 700, and writes them with one more option, "all", that has all the weights. ס gets "short", "light" and "leaf" too, three other ways for its lower corners.
Nothing is written to the lab. The only new decisions are the two inner corners at the bottom of ס: LOW (right) and LEFT.

Their form gets one more point, where the right stem meets the roof, because near the flipped end that corner is round, as in ח and מ.
"""
import copy
import json
import sys

FOOT = [1, 2, 3, 4, 5, 6, 7, 8, 8, 8]
UP = [3, 3, 3, 3, 3, 3, 2, 1, 0, 0]  # the upper inner corner, the shared rule
LOW = {  # ס, below on the right
    "all": [3, 3, 3, 3, 3, 3, 2, 1, 0, 0],  # the same as the corner across the space
    "light": [2, 2, 3, 3, 3, 3, 2, 1, 0, 0],  # equally thick along the line, only where stem and base are one or two cubes (Danny, 25.12 20:18)
    "leaf": [2, 3, 3, 3, 3, 3, 2, 1, 0, 0],  # equally thick only at 100; from 200 on the space is a leaf, the same corner across it (Danny, 25.12 20:31)
}
LEFT = {  # ס, below on the left: only where the base is thin, or the wall tears between it and the round outside
    "all": [3, 2, 1, 0, 0, 0, 0, 0, 0, 0],  # 4 less the height of the base, like the corner over a thin left stem
    "short": [3, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    "light": [2, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    "leaf": [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],  # sharp in every weight but 100
}
BIG = 3
ROUND_RIGHT = {8: {1: (1, 1.5)}, 9: {3: (.5, 1), 2.5: (1, 1.5), 2: (1.5, 2), 1.5: (1.75, 2.5), 1: (2, 3)}}


def upper(k, l):
    """the upper inner corner grows where the left stem is thin. At 900 it stays sharp until the stem is 3.5, as in ח"""
    grow = 4 - l
    return max(UP[k - 1], grow if k < 9 or grow >= 1 else 0)


def state(n, k, l, way="all"):
    """the letter at weight k00 with a left stem of l cubes"""
    s, floor = 10 - k, 15 - FOOT[k - 1]
    u, (rx, ry) = upper(min(k, 9), l), ROUND_RIGHT.get(k, {}).get(l, (0, 0))
    if k == 10:  # closed: the two sides of the slit stand on each other, in its middle
        l, s, rx, ry = l + .5, 0, u, u
    r = l + s
    pts = [(0, 0), (11, 0), (11, 2), (0, 2), (l + u, 2), (l, 2 + u), (l, floor)]
    if n == "ם":
        pts += [(r, floor), (r, 2 + ry), (r + rx, 2), (11, 2), (11, 15), (0, 15)]
        left = 0
    else:
        q, left = LOW.get(way, LOW["all"])[k - 1], LEFT[way][k - 1]
        pts += [(r - q, floor), (r, floor - q), (r, 2 + ry), (r + rx, 2), (11, 2), (11, 15 - BIG), (11 - BIG, 15), (BIG, 15), (0, 15 - BIG)]
    pts += [(0, 5), (3, 2)]
    rounds = [0] * len(pts)
    rounds[6] = left
    return [c for p in pts for c in p] + rounds


def weights(n, way="all"):
    out = {}
    for k in range(1, 11):
        kk = min(k, 9)
        ls = [kk - i / 2 for i in range(2 * (kk - 1) + 1)]
        out[str(k)] = [{"b": round((kk - l) / (kk - 1), 4) if kk > 1 else 0, "v": state(n, k, l, way)} for l in ls]
    return out


def reform(d, at):
    """one more point after point `at`, on the same place, in every state of the letter"""
    d = copy.deepcopy(d)
    i = 0
    for shape in d["sh"]:
        for ring in shape:
            for j in range(len(ring)):
                if i == at:
                    ring.insert(j + 1, [0, 0, 1, 1, -1])
                    break
                i += 1
            else:
                continue
            break
    d["kd"] = [[q[0], *[x + (x > at) for x in q[1:]]] for q in d["kd"]]
    for o in d["o"]:
        for st in o["L"].values():
            for s in st:
                N = len(s["v"]) // 3
                p, r = s["v"][:2 * N], s["v"][2 * N:]
                s["v"] = p[:2 * at + 2] + p[2 * at:2 * at + 2] + p[2 * at + 2:] + r[:at + 1] + [0] + r[at + 1:]
    return d


def build(letters):
    out = {}
    for n, at in (("ם", 8), ("ס", 9)):
        d = reform(letters[n], at)
        d["o"].append({"i": "all", "n": "כל המשקלים, הצעה", "L": weights(n)})
        if n == "ס":
            d["o"].append({"i": "short", "n": "כל המשקלים, פינה חדה מ-300", "L": weights(n, "short")})
            d["o"].append({"i": "light", "n": "כל המשקלים, עובי אחיד רק ב-100 וב-200", "L": weights(n, "light")})
            d["o"].append({"i": "leaf", "n": "כל המשקלים, שמאל למטה ישר מ-200", "L": weights(n, "leaf")})
        out[n] = d
    return out


if __name__ == "__main__":
    A = json.load(open(sys.argv[1]))
    A.update(build(A))
    for n in "םס":
        f, a = A[n]["o"][0]["L"]["7"][0]["v"], A[n]["o"][1]["L"]["7"][0]["v"]
        print(n, "700 is the letter as it was drawn:", f == a, "" if f == a else (f, a))
    json.dump(A, open(sys.argv[2], "w"), ensure_ascii=False)
