"""א — imported 1:1 from Danny's Illustrator construction (alef-skeleton_v01.ai).

Danny's file draws on a 5-point grid: one grid step = one cube = X.
The letter box is 8 cubes wide and 12 high. Every point below is read from
the file's vector data, divided by 5, with the origin moved to the letter's
top-left corner. Nothing here is drawn by eye.

The file holds two options for the counter's inner corner (radius 2 or 3
cubes). Both are kept as variants, undecided.
"""
from engine.geometry import Shape, rect

WIDTH = 8


def parts(counter_radius=3):
    stem = rect("stem", 0, 0, 1, 12)
    foot = rect("foot", 1, 8, 3, 12)
    # Concave fillet that widens the foot into the stem, radius 2.
    fillet = Shape("foot-fillet").move(1, 6).line(1, 8).line(3, 8).arc((3, 6), 1, 6).close()
    # Arm: sweeps from the stem up into the roof block, outer radius 3,
    # inner radius 2, so it tapers toward the stem.
    arm = (
        Shape("arm")
        .move(1, 3)
        .arc((4, 3), 4, 0)
        .line(8, 0)
        .line(8, 2)
        .line(3, 2)
        .arc((3, 4), 1, 4)
        .close()
    )
    mass = Shape("mass").move(1, 3).line(5, 3).arc((5, 6), 8, 6).line(8, 12).line(4, 12).line(4, 6)
    if counter_radius == 3:
        mass.arc((1, 6), 1, 3)
    elif counter_radius == 2:
        mass.line(4, 5).arc((2, 5), 2, 3).line(1, 3)
    else:
        raise ValueError("counter radius is 2 or 3 in Danny's file")
    mass.close()
    return [stem, foot, fillet, arm, mass]
