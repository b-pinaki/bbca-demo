"""Build the minimalist BBCA ring logo: the site's flower mark, unchanged, inside a crimson ring
with the name set around it. Lettering is converted to outlines so the SVG needs no font."""
import math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT, OUT = sys.argv[1], sys.argv[2]
f = TTFont(FONT); gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f['hmtx']; UPM = f['head'].unitsPerEm
C = 256
CRIMSON, SAFFRON, FLAME, CREAM = '#a31d25', '#f27925', '#c9252a', '#fff7e7'

def glyph(ch):
    g = cmap[ord(ch)]; return g, hmtx[g][0]

def arc_text(text, size, radius, center_deg, track, bottom=False, fill='#fff'):
    """Lay text on a circle. Top: reads clockwise, letters stand outward on baseline `radius`.
    Bottom: reads left to right, letters hang inward from baseline `radius`."""
    s = size / UPM
    advs = [glyph(c)[1] * s + track for c in text]
    total = sum(advs) - track
    span = math.degrees(total / radius)
    out, pos = [], -total / 2
    for ch, adv in zip(text, advs):
        g, a = glyph(ch); w = a * s
        mid = pos + w / 2
        ang = center_deg + (math.degrees(mid / radius) * (-1 if bottom else 1))
        if ch != ' ':
            pen = SVGPathPen(gs)
            t = math.radians(ang - 180 if bottom else ang)
            ca, sa = math.cos(t), math.sin(t)
            oy = radius if bottom else -radius
            # glyph(x,y) -> local (x*s - w/2, oy - y*s) -> rotate -> translate C
            def M(x, y):
                lx, ly = x * s - w / 2, oy - y * s
                return lx * ca - ly * sa + C, lx * sa + ly * ca + C
            # TransformPen needs an affine: derive it from M
            x0, y0 = M(0, 0); x1, y1 = M(1, 0); x2, y2 = M(0, 1)
            gs[g].draw(TransformPen(pen, (x1 - x0, y1 - y0, x2 - x0, y2 - y0, x0, y0)))
            out.append(pen.getCommands())
        pos += adv
    return f'<path fill="{fill}" d="{" ".join(out)}"/>', span

def fit(text, radius, want_deg, track_em=0.06):
    """Find the size at which text fills want_deg of arc."""
    lo, hi = 10, 120
    for _ in range(40):
        mid = (lo + hi) / 2
        s = mid / UPM; total = sum(glyph(c)[1] * s + mid * track_em for c in text) - mid * track_em
        (lo, hi) = (mid, hi) if math.degrees(total / radius) < want_deg else (lo, mid)
    return lo

# Ring geometry (512 box)
R_OUT, R_RIM, R_IN = 254, 243, 166      # saffron rim 243-254, crimson band 166-243
K = 7.15                                 # scale of the 64-unit mark: cream disc r=22.5*K≈161
top_txt, bot_txt = 'BASANTA BIHAR CULTURAL ASSOCIATION', 'BBCA'
top_size = fit(top_txt, 199, 232)
top, top_span = arc_text(top_txt, top_size, 192, 0, top_size * 0.06)
bot_size = top_size * 1.55
bot, bot_span = arc_text(bot_txt, bot_size, 233, 180, bot_size * 0.16, bottom=True, fill=CREAM)
# dots in the gaps between the two lines
gap_l = (360 - top_span / 2 + 180 + bot_span / 2) / 2   # left gap centre (between bottom text start and top text start)
dots = ''.join(f'<circle cx="{C + 207 * math.sin(math.radians(a)):.2f}" cy="{C - 207 * math.cos(math.radians(a)):.2f}" r="7" fill="{SAFFRON}"/>'
               for a in (gap_l, 360 - gap_l))

petal_big = 'M32 23 C36 19 36 12 32 7.5 C28 12 28 19 32 23Z'
petal_small = 'M32 26 C34.6 23.4 34.6 18.6 32 15.5 C29.4 18.6 29.4 23.4 32 26Z'
mark = (f'<circle cx="32" cy="32" r="22.5" fill="{CREAM}"/>'
        + ''.join(f'<path d="{petal_big}" fill="{FLAME if i % 2 else CRIMSON}" transform="rotate({a} 32 32)"/>' for i, a in enumerate(range(0, 360, 45)))
        + ''.join(f'<path d="{petal_small}" fill="{SAFFRON}" transform="rotate({a / 2} 32 32)"/>' for a in range(45, 720, 90))
        + f'<circle cx="32" cy="32" r="6" fill="{SAFFRON}"/><circle cx="32" cy="32" r="3.2" fill="{CREAM}"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Basanta Bihar Cultural Association (BBCA) logo">
<title>Basanta Bihar Cultural Association · BBCA</title>
<circle cx="256" cy="256" r="{R_OUT}" fill="{SAFFRON}"/>
<circle cx="256" cy="256" r="{R_RIM}" fill="{CRIMSON}"/>
{top}
{bot}
{dots}
<g transform="translate(256 256) scale({K}) translate(-32 -32)">{mark}</g>
</svg>
'''
open(OUT, 'w').write(svg)
print(f'top size {top_size:.1f}px span {top_span:.0f}deg; bottom size {bot_size:.1f}px span {bot_span:.0f}deg; dots at {gap_l:.0f}deg; {len(svg)//1024} KB')
