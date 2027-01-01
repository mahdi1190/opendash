"""The lettering of the town's own signs as a font: vendor/fonts/ValeSign.woff2. Drawn here, stroke by stroke, and nowhere else.
   python tools/face-font.py
A sign writer's letter: round where a letter is round (the old roman widths), thick down and thin across, every stroke a little wider where the
brush lifts. Each glyph is a list of strokes on their centre line; the pen is in ribbon(). Capitals 700 high, small letters 490, in an em of 1000."""
import math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

def area(c): return sum(c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1] for i in range(len(c))) / 2
def turn(c, hole=False): return c if (area(c) > 0) == hole else c[::-1]      # (a stroke runs clockwise, a hole the other way: what overlaps is filled once)
def move(u, dx, dy): return [[(x + dx, y + dy) for x, y in c] for c in u]
def bounds(u): X = [x for c in u for x, _ in c]; Y = [y for c in u for _, y in c]; return min(X), min(Y), max(X), max(Y)

CAP, XH, ASC, DSC = 700, 490, 740, -205
THICK, THIN, FLARE = 112, 78, .24
h = THICK / 2; t = THIN / 2

def lin(x0, y0, x1, y1, n=14):
    return [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
def arc(cx, cy, rx, ry, a0, a1, e=2.15):
    """An arc of a slightly square circle, degrees, from a0 to a1."""
    n = max(4, int(abs(a1 - a0) / 5)); o = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n); c, s = math.cos(a), math.sin(a)
        o.append((cx + rx * math.copysign(abs(c) ** (2 / e), c), cy + ry * math.copysign(abs(s) ** (2 / e), s)))
    return o
def path(*ps):
    o = []
    for p in ps:
        for q in p:
            if not o or math.hypot(q[0] - o[-1][0], q[1] - o[-1][1]) > .5: o.append(q)
    return o
def bez(p0, p1, p2, p3, n=22):
    o = []
    for i in range(n + 1):
        u = i / n; v = 1 - u
        o.append(tuple(v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)))
    return o

class S:
    """One stroke. a, b: how each end is made ('f' the brush lifts: flared and cut level, 'p' flared and cut square, 'j' runs into another stroke, 'n' runs in thin). k: heavier or lighter."""
    def __init__(s, pts, a='f', b='f', k=1, closed=False): s.p, s.a, s.b, s.k, s.closed = pts, a, b, k, closed

def ribbon(s):
    p = s.p; n = len(p); D = []
    for i in range(n):
        if s.closed: q0, q1 = p[(i - 1) % n], p[(i + 1) % n]
        else: q0, q1 = p[max(0, i - 1)], p[min(n - 1, i + 1)]
        dx, dy = q1[0] - q0[0], q1[1] - q0[1]; L = math.hypot(dx, dy) or 1; D.append((dx / L, dy / L))
    run = [0]
    for i in range(1, n): run.append(run[-1] + math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
    T = run[-1]; A, B = [], []
    for i in range(n):
        dx, dy = D[i]; w = (THIN + (THICK - THIN) * abs(dy) ** 1.3) / 2 * s.k
        if not s.closed:
            for kind, d in ((s.a, run[i]), (s.b, T - run[i])):
                if kind in 'fp': w *= 1 + FLARE * math.exp(-(d / 62) ** 1.25)
                elif kind == 'n': w *= 1 - .42 * math.exp(-(d / 70) ** 1.5)
        A.append((p[i][0] - dy * w, p[i][1] + dx * w)); B.append((p[i][0] + dy * w, p[i][1] - dx * w))
    if s.closed:
        a, b = (A, B) if abs(area(A)) > abs(area(B)) else (B, A)
        return [turn(a), turn(b, True)]
    for kind, i in ((s.a, 0), (s.b, n - 1)):
        dx, dy = D[i]
        if kind == 'f' or kind == 'j' and n == 15 and abs(dy) > abs(dx) * .7:   # cut level (or upright, for a stroke that lies down)
            for side in (A, B):
                x, y = side[i]
                if abs(dy) > abs(dx) * .7: m = (p[i][1] - y) / dy
                else: m = (p[i][0] - x) / dx
                side[i] = (x + dx * m, y + dy * m)
    return [turn(A + B[::-1])]

def I(x, y0=0, y1=CAP, a='f', b='f', k=1): return S(lin(x, y0, x, y1), a, b, k)
def H(y, x0, x1, a='f', b='f', k=1): return S(lin(x0, y, x1, y), a, b, k)
def X(x0, y0, x1, y1, a='f', b='f', k=1): return S(lin(x0, y0, x1, y1), a, b, k)
def O(cx, cy, rx, ry, k=1): return S(arc(cx, cy, rx, ry, 0, 355), closed=True, k=k)
def dot(x, y, r=66):
    return S(arc(x, y, r / 2, r / 2, 0, 355, 2), closed=True, k=r / THICK * 1.02)
def blob(x, y, r=68): return ('blob', x, y, r)

T_, M_ = CAP - t, CAP * .55      # the centre line of a top bar, and the waist: a little high
G = {}
def g(ch, l, r, *st): G[ch] = (l, r, st)
SL, RO, OP = 74, 44, 16          # the room beside a straight side, a round one, an open one

g('A', OP, OP, X(46, 0, 322, CAP, 'f', 'j', .84), X(318, CAP, 604, 0, 'j', 'f', 1.02), H(206, 130, 520, 'j', 'j', .95))
g('B', SL, RO, I(h), S(path(lin(h, T_, 250, T_, 5), arc(250, 547, 160, 116, 90, -90), lin(250, 431, h, 431, 5)), 'j', 'j'), S(path(lin(h, 392, 270, 392, 5), arc(270, 215, 185, 176, 90, -90), lin(270, t, h, t, 5)), 'j', 'j'))
g('C', RO, 26, S(arc(365, 350, 309, 322, 47, 313), 'p', 'p'))
g('D', SL, RO, I(h), S(path(lin(h, T_, 250, T_, 5), arc(250, 350, 318, 311, 90, -90), lin(250, t, h, t, 5)), 'j', 'j'))
g('E', SL, 34, I(h), H(T_, h, 408, 'j'), H(M_ - 8, h, 364, 'j'), H(t, h, 420, 'j'))
g('F', SL, 22, I(h), H(T_, h, 404, 'j'), H(M_ - 22, h, 356, 'j'))
g('G', RO, 62, S(arc(365, 350, 309, 322, 47, 318), 'p', 'j'), S(path(lin(594, 330, 594, 96, 8)), 'f', 'j'), H(330, 410, 594, 'f', 'j'))
g('H', SL, SL, I(h), I(560), H(M_ - 20, h, 560, 'j', 'j'))
g('I', SL, SL, I(h))
g('J', 10, SL - 4, S(path(bez((36, 62), (70, 24), (200, 10), (222, 170)), lin(222, 190, 222, CAP, 10)), 'p', 'f'))
g('K', SL, 12, I(h), X(h + 20, 300, 462, CAP, 'n', 'f', .86), X(214, 424, 512, 0, 'j', 'f', 1.04))
g('L', SL, 20, I(h), H(t, h, 400, 'j'))
g('M', 50, 50, X(62, 0, 112, CAP, 'f', 'j', .84), X(122, CAP, 384, 96, 'j', 'j', .98), X(380, 96, 646, CAP, 'j', 'j', .84), X(654, CAP, 706, 0, 'j', 'f'))
g('N', SL, SL, I(h, k=.86), X(h + 4, CAP, 570, 0, 'j', 'j', 1.04), I(574, k=.86))
g('O', RO, RO, O(378, 350, 322, 322))
g('P', SL, 28, I(h), S(path(lin(h, T_, 248, T_, 5), arc(248, 497, 180, 166, 90, -90), lin(248, 331, h, 331, 5)), 'j', 'j'))
g('Q', RO, 30, O(378, 350, 322, 322), S(bez((420, 190), (500, 90), (590, -20), (720, -66)), 'p', 'p', .96))
g('R', SL, 12, I(h), S(path(lin(h, T_, 244, T_, 5), arc(244, 508, 172, 155, 90, -90), lin(244, 353, h, 353, 5)), 'j', 'j'), X(236, 372, 486, 0, 'j', 'f', 1.04))
g('S', 40, 40, S(path(arc(238, 519, 174, 145, 40, 180), bez((64, 519), (64, 400), (150, 378), (246, 352)), bez((246, 352), (350, 324), (426, 290), (426, 192)), arc(238, 190, 188, 152, 0, -142)), 'p', 'p', 1.0))
g('T', 20, 20, I(268, b='j'), H(T_, 22, 514))
g('U', SL - 4, SL - 4, S(path(lin(h, CAP, h, 270, 9), arc(h + 228, 262, 228, 226, 180, 360), lin(h + 456, 270, h + 456, CAP, 9))))
g('V', OP, OP, X(46, CAP, 316, 0, 'f', 'j', 1.02), X(312, 0, 582, CAP, 'j', 'f', .84))
g('W', OP, OP, X(46, CAP, 246, 0, 'f', 'j', 1.0), X(244, 0, 444, CAP, 'j', 'j', .84), X(440, CAP, 642, 0, 'j', 'j', 1.0), X(640, 0, 840, CAP, 'j', 'f', .84))
g('X', OP, OP, X(50, CAP, 542, 0, k=1.03), X(530, CAP, 46, 0, k=.84))
g('Y', OP, OP, X(44, CAP, 290, 318, 'f', 'j', 1.0), X(528, CAP, 286, 318, 'f', 'j', .84), I(288, 0, 330, 'f', 'j'))
g('Z', 30, 30, H(T_, 44, 490, 'f', 'j'), H(t, 30, 510, 'j', 'f'), X(478, CAP - 20, 62, 20, 'j', 'j', .95))

# small letters
xt = XH - t; r_ = (XH) / 2
def bowl(cx, rx=193, ry=207): return O(cx, r_, rx, ry)
g('a', 34, SL - 12, S(path(bez((66, 388), (120, 458), (354, 500), (356, 300)), lin(356, 290, 356, 0, 9)), 'p', 'f'), S(path(bez((352, 284), (230, 284), (56, 268), (56, 138)), bez((56, 138), (56, 20), (260, -10), (352, 140))), 'j', 'n', .92))
g('b', SL - 8, RO, I(h, 0, ASC), S(arc(246, r_, 197, 207, 152, -152), 'n', 'n'))
g('c', RO - 6, 18, S(arc(252, r_, 197, 208, 50, 310), 'p', 'p'))
g('d', RO - 6, SL - 8, I(428, 0, ASC), S(arc(248, r_, 197, 207, 28, 332), 'n', 'n'))
g('e', RO - 6, 30, S(path(lin(70, 252, 440, 252, 10), arc(252, r_, 192, 208, 2, 316)), 'j', 'p'))
g('f', 18, 0, S(path(lin(130, 0, 130, 560, 10), bez((130, 560), (130, 690), (200, 726), (322, 690))), 'f', 'p'), H(xt - 6, 20, 292))
g('g', RO - 6, SL - 8, S(arc(248, r_, 197, 207, 28, 332), 'n', 'n'), S(path(lin(428, XH, 428, -20, 9), bez((428, -20), (428, -200), (190, -196), (78, -128))), 'f', 'p'))
g('h', SL - 8, SL - 14, I(h, 0, ASC), S(path(arc(232, 284, 176, 168, 176, 0), lin(408, 276, 408, 0, 8)), 'n', 'f'))
g('i', SL - 8, SL - 8, I(h, 0, XH), blob(h, 642))
g('j', -46, SL - 8, S(path(lin(150, XH, 150, -40, 9), bez((150, -40), (150, -170), (70, -190), (-8, -158))), 'f', 'p'), blob(150, 642))
g('k', SL - 8, 8, I(h, 0, ASC), X(h + 20, 196, 372, XH, 'n', 'f', .84), X(180, 302, 414, 0, 'j', 'f', 1.02))
g('l', SL - 8, SL - 8, I(h, 0, ASC))
g('m', SL - 8, SL - 14, I(h, 0, XH), S(path(arc(218, 290, 162, 162, 176, 0), lin(380, 280, 380, 0, 8)), 'n', 'f'), S(path(arc(542, 290, 162, 162, 176, 0), lin(704, 280, 704, 0, 8)), 'n', 'f'))
g('n', SL - 8, SL - 14, I(h, 0, XH), S(path(arc(232, 284, 176, 168, 176, 0), lin(408, 276, 408, 0, 8)), 'n', 'f'))
g('o', RO - 6, RO - 6, bowl(252, 197, 207))
g('p', SL - 8, RO, I(h, DSC, XH), S(arc(246, r_, 197, 207, 152, -152), 'n', 'n'))
g('q', RO - 6, SL - 8, I(428, DSC, XH), S(arc(248, r_, 197, 207, 28, 332), 'n', 'n'))
g('r', SL - 8, -2, I(h, 0, XH), S(bez((h, 300), (74, 420), (170, 480), (306, 438)), 'n', 'p'))
g('s', 32, 32, S(path(arc(192, 353, 128, 99, 32, 180), bez((64, 353), (64, 268), (130, 262), (196, 246)), bez((196, 246), (276, 228), (328, 208), (328, 138)), arc(192, 137, 136, 99, 0, -148)), 'p', 'p', .97))
g('t', 18, 12, S(path(lin(130, 640, 130, 170, 10), bez((130, 170), (130, 20), (210, 14), (306, 52))), 'f', 'p'), H(xt - 6, 20, 290))
g('u', SL - 14, SL - 8, S(path(lin(h, XH, h, 214, 8), arc(232, 206, 176, 168, 180, 356)), 'f', 'n'), I(408, 0, XH))
g('v', 12, 12, X(44, XH, 232, 0, 'f', 'j', 1.0), X(228, 0, 416, XH, 'j', 'f', .84))
g('w', 12, 12, X(44, XH, 196, 0, 'f', 'j', .98), X(194, 0, 346, XH, 'j', 'j', .84), X(342, XH, 496, 0, 'j', 'j', .98), X(494, 0, 646, XH, 'j', 'f', .84))
g('x', 12, 12, X(48, XH, 414, 0, k=1.02), X(406, XH, 42, 0, k=.84))
g('y', 12, 12, X(44, XH, 236, 10, 'f', 'j', 1.0), S(path(lin(420, XH, 216, -40, 10), bez((216, -40), (170, -160), (110, -190), (30, -160))), 'f', 'p', .86))
g('z', 26, 26, H(xt, 36, 380, 'f', 'j'), H(t, 26, 394, 'j', 'f'), X(368, XH - 20, 56, 20, 'j', 'j', .95))

# figures, all one width
def fig(ch, *st): G[ch] = ('fig', 560, st)
fig('0', O(280, 350, 216, 322))
fig('1', I(300), X(300, CAP - 20, 152, 566, 'j', 'p', .9))
fig('2', S(path(arc(272, 490, 182, 172, 160, 0), bez((454, 490), (454, 340), (240, 240), (110, t + 10))), 'p', 'j'), H(t, 84, 480, 'j', 'f'))
fig('3', S(path(arc(262, 514, 168, 148, 150, -72), ), 'p', 'j'), S(path(lin(214, 374, 262, 374, 3), arc(258, 206, 204, 168, 84, -146)), 'j', 'p'))
fig('4', X(352, CAP, 60, 196, 'j', 'j', .88), H(196, 44, 516, 'j', 'f'), I(384, 0, CAP))
fig('5', H(T_, 150, 450, 'j', 'f'), X(150, CAP, 122, 372, 'f', 'j', .9), S(path(bez((122, 384), (180, 432), (230, 436), (262, 436)), arc(262, 232, 202, 200, 88, -146)), 'j', 'p'))
fig('6', O(284, 222, 200, 190), S(bez((412, 668), (200, 620), (86, 420), (84, 230)), 'p', 'j', .96))
fig('7', H(T_, 70, 494, 'f', 'j'), X(470, CAP - 20, 210, 0, 'j', 'f', .96))
fig('8', O(280, 516, 158, 147), O(280, 198, 198, 166))
fig('9', O(276, 478, 200, 190), S(bez((148, 32), (360, 80), (474, 280), (476, 470)), 'p', 'j', .96))

# signs
g('.', 50, 50, blob(50, 50)); g(',', 44, 44, blob(54, 50), S(bez((72, 52), (80, -20), (62, -70), (12, -112)), 'j', 'n', .55)); g(':', 54, 54, blob(50, 50), blob(50, 400)); g(';', 48, 48, blob(54, 400), blob(54, 50), S(bez((72, 52), (80, -20), (62, -70), (12, -112)), 'j', 'n', .55))
g('!', 60, 60, S(lin(52, CAP, 52, 200), 'f', 'n', 1), blob(52, 50)); g('?', 30, 30, S(path(arc(196, 520, 156, 145, 155, -30), bez((331, 447), (290, 380), (200, 350), (200, 196))), 'p', 'f', .98), blob(200, 50))
CQ = lambda x: (blob(x, 636), S(bez((x + 20, 640), (x + 28, 566), (x + 10, 520), (x - 40, 480)), 'j', 'n', .55)); OQ = lambda x: (blob(x, 524), S(bez((x - 20, 522), (x - 28, 596), (x - 10, 644), (x + 40, 684)), 'j', 'n', .55))
g('’', 34, 34, *CQ(54)); g('‘', 34, 34, *OQ(54)); g('”', 34, 34, *CQ(54), *CQ(224)); g('“', 34, 34, *OQ(54), *OQ(224)); g("'", 50, 50, S(lin(40, CAP, 40, 470, 8), 'f', 'n', .8)); g('"', 50, 50, S(lin(40, CAP, 40, 470, 8), 'f', 'n', .8), S(lin(190, CAP, 190, 470, 8), 'f', 'n', .8))
g('-', 40, 40, H(250, 0, 230)); g('–', 40, 40, H(250, 0, 420)); g('—', 30, 30, H(250, 0, 700)); g('·', 60, 60, blob(50, 300)); g('…', 50, 50, blob(50, 50), blob(260, 50), blob(470, 50))
g('(', 50, 20, S(bez((220, 760), (20, 560), (20, 80), (220, -120)), 'p', 'p', .8)); g(')', 20, 50, S(bez((20, 760), (220, 560), (220, 80), (20, -120)), 'p', 'p', .8)); g('/', 10, 10, X(0, -60, 300, 760, k=.8))
g('&', 36, 10, S(path(bez((560, 0), (420, 150), (200, 380), (160, 500)), bez((160, 500), (120, 640), (200, 664), (262, 664)), bez((262, 664), (340, 664), (390, 610), (372, 530)), bez((372, 530), (350, 430), (62, 390), (62, 200)), bez((62, 200), (62, 60), (180, 36), (262, 36)), bez((262, 36), (420, 36), (520, 180), (534, 330))), 'f', 'p', .98))
g('+', 50, 50, H(300, 0, 420), I(210, 90, 510, k=.8)); g('×', 40, 40, X(20, 120, 350, 450, 'p', 'p', .8), X(20, 450, 350, 120, 'p', 'p', .8)); g('=', 50, 50, H(210, 0, 420), H(390, 0, 420)); g('#', 30, 30, X(120, 0, 210, CAP, k=.7), X(330, 0, 420, CAP, k=.7), H(460, 30, 530), H(240, 0, 500))
g('%', 30, 30, S(arc(170, 530, 108, 128, 0, 355), closed=True, k=.8), S(arc(560, 170, 108, 128, 0, 355), closed=True, k=.8), X(180, 0, 550, CAP, k=.7)); g('*', 30, 30, *[X(170, 540, 170 + 150 * math.cos(a), 540 + 150 * math.sin(a), 'j', 'p', .7) for a in [math.radians(90 + 72 * i) for i in range(5)]])
g('£', 30, 30, S(path(bez((430, 590), (380, 690), (180, 710), (170, 500)), bez((170, 500), (168, 320), (236, 160), (90, t + 6))), 'p', 'j'), H(t, 50, 460, 'j', 'f'), H(350, 50, 370)); g('€', 26, 26, S(arc(360, 350, 270, 322, 48, 312), 'p', 'p'), H(420, 20, 400), H(290, 20, 380)); g('$', 40, 40, *G['S'][2], I(242, -70, 770, k=.62))

MARK = {'´': [X(-44, 566, 66, 712, 'n', 'p', .9)], '`': [X(44, 566, -66, 712, 'n', 'p', .9)], '^': [X(-110, 574, 4, 700, 'p', 'j', .8), X(110, 574, -4, 700, 'p', 'j', .8)], '¨': [blob(-92, 642, 54), blob(92, 642, 54)], '~': [S(bez((-140, 590), (-70, 720), (60, 540), (140, 670)), 'p', 'p', .8)], '¸': [S(bez((0, 20), (10, -60), (60, -150), (-90, -176)), 'n', 'p', .7)], '°': [S(arc(0, 660, 74, 74, 0, 355, 2), closed=True, k=.55)]}
ACC = {'´': 'ÁÉÍÓÚÝáéíóúý', '`': 'ÀÈÌÒÙàèìòù', '^': 'ÂÊÎÔÛâêîôûŵŷŴŶ', '¨': 'ÄËÏÖÜäëïöüÿ', '~': 'ÃÑÕãñõ', '¸': 'Çç', '°': 'Åå'}
import unicodedata

def shape(st, dx=0, dy=0):
    P = []
    for s in st:
        if isinstance(s, tuple): _, x, y, r = s; P.append(turn([(x + r * math.cos(a), y + r * math.sin(a)) for a in [math.radians(i * 9) for i in range(40)]]))
        else: P += ribbon(s)
    return move(P, dx, dy)

def built(ch):
    l, r, st = G[ch]; u = shape(st); x0, _, x1, _ = bounds(u)
    if l == 'fig': return move(u, (r - (x0 + x1)) / 2, 0), r
    return move(u, l - x0, 0), (x1 - x0) + l + r

out, adv = {}, {}
for ch in G: out[ch], adv[ch] = built(ch)
for m, chars in ACC.items():
    for ch in chars:
        base = unicodedata.normalize('NFD', ch)[0]; st = G[base][2]
        if base in 'ij': st = [s for s in st if not isinstance(s, tuple)]
        l, r, _ = G[base]; u = shape(st); x0, _, x1, _ = bounds(u)
        u = move(u, l - x0, 0); mk = shape(MARK[m], l + (x1 - x0) / 2, (CAP - XH + 6) if base.isupper() and m != '¸' else 0)
        u = u + mk; a = (x1 - x0) + l + r
        ux0, ux1 = bounds(u)[0], bounds(u)[2]; pad = max(0, 6 - ux0); out[ch] = move(u, pad, 0) if pad else u; adv[ch] = max(a + pad * 2, a)

def thin(c, e=.7):
    """The points a straight line does without."""
    o = [c[0]]
    for i in range(1, len(c) - 1):
        (x0, y0), (x1, y1), (x2, y2) = o[-1], c[i], c[i + 1]; L = math.hypot(x2 - x0, y2 - y0) or 1
        if abs((x2 - x0) * (y0 - y1) - (x0 - x1) * (y2 - y0)) / L > e or math.hypot(x1 - x0, y1 - y0) > 60: o.append(c[i])
    return o + [c[-1]]
def pen_of(u):
    pen = TTGlyphPen(None)
    for c in u:
        c = [(round(x), round(y)) for x, y in thin(c)]; c = [q for i, q in enumerate(c) if q != c[i - 1]]
        pen.moveTo(c[0])
        for q in c[1:]: pen.lineTo(q)
        pen.closePath()
    q = pen.glyph(); q.flags[0] |= 0x40   # (strokes lie over each other)
    return q

names = {ch: 'u%04X' % ord(ch) for ch in out}; order = ['.notdef', 'space', 'nbsp'] + [names[c] for c in out]
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order)
cmap = {32: 'space', 160: 'nbsp', 0x202F: 'nbsp'}; cmap.update({ord(c): n for c, n in names.items()}); fb.setupCharacterMap(cmap)
empty = TTGlyphPen(None).glyph(); gl = {'.notdef': empty, 'space': empty, 'nbsp': empty}; gl.update({names[c]: pen_of(u) for c, u in out.items()}); fb.setupGlyf(gl)
tab = fb.font['glyf']; fb.setupHorizontalMetrics({n: (230 if n in ('space', 'nbsp', '.notdef') else round(adv[[c for c in out if names[c] == n][0]]), getattr(tab[n], 'xMin', 0) or 0) for n in order})
fb.setupHorizontalHeader(ascent=930, descent=-240); fb.setupNameTable({'familyName': 'Vale Sign', 'styleName': 'Regular', 'uniqueFontIdentifier': 'ValeSign-1', 'fullName': 'Vale Sign', 'psName': 'ValeSign-Regular', 'version': 'Version 1.0'})
fb.setupOS2(sTypoAscender=930, sTypoDescender=-240, sTypoLineGap=0, usWinAscent=980, usWinDescent=260, sxHeight=XH, sCapHeight=CAP, usWeightClass=600); fb.setupPost()
# pairs that stand too far apart
K = {('A', 'V'): -70, ('A', 'W'): -58, ('A', 'Y'): -74, ('A', 'T'): -60, ('V', 'A'): -70, ('W', 'A'): -58, ('Y', 'A'): -74, ('T', 'A'): -60, ('L', 'T'): -56, ('L', 'Y'): -62, ('L', 'V'): -56, ('P', 'A'): -64, ('F', 'A'): -50}
for a in 'TYVWFP':
    for b in 'aeoucdgqsrnmpuvwxyz.,': K[(a, b)] = {'T': -62, 'Y': -66, 'V': -44, 'W': -34, 'F': -24, 'P': -22}[a] - (34 if b in '.,' else 0)
for a in 'rfvwy':
    for b in 'aeo.,': K[(a, b)] = -14 - (40 if b in '.,' else 0)
K[('f', 'f')] = -14; K[('’', 's')] = -18
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
addOpenTypeFeaturesFromString(fb.font, 'feature kern {\n' + '\n'.join(f'  pos {names[a]} {names[b]} {v};' for (a, b), v in K.items() if a in names and b in names) + '\n} kern;')
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fb.font['head'].created = fb.font['head'].modified = 3881779200   # (the same file every time it is made)
fb.font.recalcTimestamp = False; fb.font.flavor = 'woff2'; f = os.path.join(here, 'vendor', 'fonts', 'ValeSign.woff2'); fb.font.save(f); print(f, os.path.getsize(f), 'bytes', len(out), 'letters')
