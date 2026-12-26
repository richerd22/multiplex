"""OG image + touch icon for The Multiplex: lobby carpet, a screen, the name."""
import io, os, sys, re, urllib.parse
import cairosvg
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("MULTIPLEX_OUT", "/home/claude/multiplex"); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
svg = urllib.parse.unquote(re.search(r'data:image/svg\+xml,([^"]+)', open(f"{H}/style.css").read()).group(1))
S = 2; W, HH = 1200 * S, 630 * S; im = Image.new("RGB", (W, HH)); t = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=420 * S))).convert("RGB")
for x in range(0, W, 420 * S):
    for y in range(0, HH, 420 * S): im.paste(t, (x, y))
d = ImageDraw.Draw(im); d.rounded_rectangle((56 * S, 56 * S, W - 56 * S, HH - 56 * S), 22 * S, fill="#14102e", outline="#ffcb3d", width=8 * S)
f = F("shrikhand-latin-400-normal", 132 * S)
for i, s in enumerate(("The", "Multiplex")):
    x, y = 100 * S, (96 + i * 128) * S
    for k, c in ((14, "#0b0820"), (7, "#ff5a4e"), (0, "#ffcb3d")): d.text((x + k * S, y + k * S), s, font=f, fill=c)
# the last second of a reel: a night sky, a moon and the cue mark
a, b, c, e = 748 * S, 104 * S, 1092 * S, 262 * S
d.rectangle((a - 14 * S, b - 14 * S, c + 14 * S, e + 14 * S), fill="#07050f"); d.rectangle((a, b, c, e), fill="#1d2f6f"); d.ellipse((a + 230 * S, b + 22 * S, a + 274 * S, b + 66 * S), fill="#ffe9b0")
d.polygon([(a, e), (a, b + 112 * S), (a + 90 * S, b + 72 * S), (a + 190 * S, b + 118 * S), (a + 270 * S, b + 88 * S), (c, b + 116 * S), (c, e)], fill="#0b0716"); d.ellipse((c - 46 * S, b + 16 * S, c - 18 * S, b + 40 * S), fill="#130a00", outline="#ffb52e", width=5 * S)
m = F("ibm-plex-mono-latin-600-normal", 23 * S); g = F("source-serif-4-latin-600-normal", 34 * S); n = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((104 * S, 424 * S), "How movies get written, shot, shipped and shown.", font=g, fill="#fff3cf")
d.text((104 * S, 502 * S), "COLD.FYI DEEP DIVE NO. 44" + (f"  -  {n} SOURCES" if n else ""), font=m, fill="#ffcb3d")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), "#14102e"); d = ImageDraw.Draw(ic); d.rounded_rectangle((90, 170, 630, 550), 20, fill="#ffcb3d")
for x in (90, 630): d.ellipse((x - 62, 298, x + 62, 422), fill="#14102e")
d.text((360, 360), "44", font=F("shrikhand-latin-400-normal", 280), fill="#14102e", anchor="mm"); ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
