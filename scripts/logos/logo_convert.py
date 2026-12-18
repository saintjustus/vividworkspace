"""Convert a batch of sponsor EPS/AI logos to cropped SVG + transparent PNG, with a report for logo_sheet.py.

Usage: python -I logo_convert.py <workdir>
Reads <workdir>/src, writes <workdir>/svg, <workdir>/png and <workdir>/report.json. The conversion itself is
scripts/ai2svg.py (setup and limits: scripts/README.md). Until 18 Dec 2026 this script had its own converter,
which cut off artwork drawn only with gradients (ECMD, ClarkDietrich).
"""
import json, os, re, sys

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import ai2svg
import pymupdf


def white_share(png):
    """How much of the artwork is near-white: reverse logos vanish on white cards."""
    pix = pymupdf.Pixmap(png)
    s, n = pix.samples, pix.n
    opaque = white = 0
    for i in range(0, len(s), n * 7):
        if n < 4 or s[i + 3] > 128:
            opaque += 1
            white += s[i] > 235 and s[i + 1] > 235 and s[i + 2] > 235
    return round(white / max(opaque, 1), 2)


def main(work):
    src, svgd, pngd = (os.path.join(work, d) for d in ("src", "svg", "png"))
    os.makedirs(pngd, exist_ok=True)
    report = []
    for name in sorted(os.listdir(src)):
        stem, ext = os.path.splitext(name)
        if ext.lower() not in (".eps", ".ai") or name.startswith("._"):
            continue
        rec = {"file": name}
        try:
            notes, results = ai2svg.convert(os.path.join(src, name), stem, svgd, crop=True, png=True)
            first = results[0][0]
            if results[0][1] is None:
                raise RuntimeError("no artwork found")
            png = os.path.join(pngd, stem + ".png")
            os.replace(os.path.join(svgd, first + ".png"), png)
            w, h = re.match(r"([\d.]+)x([\d.]+)", results[0][1]).groups()
            rec.update(ok=True, w=float(w), h=float(h), artboards=len(results), white_share=white_share(png),
                       warnings=results[0][2], notes=notes)
        except Exception as e:
            rec.update(ok=False, error=str(e)[:300])
        report.append(rec)
        print(json.dumps(rec), flush=True)
    with open(os.path.join(work, "report.json"), "w") as f:
        json.dump(report, f, indent=1)
    print("DONE", sum(r["ok"] for r in report), "/", len(report))


if __name__ == "__main__":
    main(sys.argv[1])
