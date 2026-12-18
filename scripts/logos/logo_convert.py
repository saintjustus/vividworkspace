"""Convert sponsor EPS/AI logos to cropped SVG + transparent PNG.
EPS -> PDF via Ghostscript (EPSCrop); AI is PDF already. PyMuPDF crops to the
artwork bounds, writes SVG (text as paths) and a PNG preview (alpha).
Usage: python -I logo_convert.py <workdir> <gswin64c.exe>
"""
import sys, os, subprocess, json
import pymupdf

W, GS = sys.argv[1], sys.argv[2]
src, pdfd, svgd, pngd = (os.path.join(W, d) for d in ("src", "pdf", "svg", "png"))
report = []

def artwork_bbox(page):
    r = None
    for kind, rect in page.get_bboxlog():
        if kind.startswith("ignore"):
            continue
        rr = pymupdf.Rect(rect)
        if rr.is_empty or rr.is_infinite:
            continue
        r = rr if r is None else r | rr
    return r

for name in sorted(os.listdir(src)):
    stem, ext = os.path.splitext(name)
    ext = ext.lower()
    if ext not in (".eps", ".ai"):
        continue
    rec = {"file": name}
    try:
        if ext == ".eps":
            pdf = os.path.join(pdfd, stem + ".pdf")
            p = subprocess.run([GS, "-q", "-dSAFER", "-dBATCH", "-dNOPAUSE", "-dEPSCrop",
                                "-sDEVICE=pdfwrite", "-o", pdf, os.path.join(src, name)],
                               capture_output=True, text=True, timeout=120)
            if p.returncode or not os.path.exists(pdf):
                raise RuntimeError("gs: " + (p.stderr or p.stdout)[-300:])
        else:
            pdf = os.path.join(src, name)
        doc = pymupdf.open(pdf, filetype="pdf")
        page = doc[0]
        bb = artwork_bbox(page)
        if bb is None:
            raise RuntimeError("no artwork found")
        bb = (bb & page.rect) if not page.rect.contains(bb) else bb
        bb = pymupdf.Rect(bb.x0 - 2, bb.y0 - 2, bb.x1 + 2, bb.y1 + 2) & page.mediabox
        page.set_cropbox(bb)
        svg = page.get_svg_image(text_as_path=True)
        open(os.path.join(svgd, stem + ".svg"), "w", encoding="utf-8").write(svg)
        scale = 1600 / max(bb.width, bb.height)
        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=True)
        pix.save(os.path.join(pngd, stem + ".png"))
        # how much of the artwork is near-white (reverse logos vanish on white cards)
        samples = pix.samples
        n = pix.n
        opaque = white = 0
        for i in range(0, len(samples), n * 7):
            a = samples[i + 3] if n == 4 else 255
            if a > 128:
                opaque += 1
                if samples[i] > 235 and samples[i + 1] > 235 and samples[i + 2] > 235:
                    white += 1
        rec.update(ok=True, w=round(bb.width, 1), h=round(bb.height, 1), pages=len(doc),
                   svg_kb=round(len(svg) / 1024), white_share=round(white / max(opaque, 1), 2))
    except Exception as e:
        rec.update(ok=False, error=str(e)[:300])
    report.append(rec)
    print(json.dumps(rec), flush=True)

json.dump(report, open(os.path.join(W, "report.json"), "w"), indent=1)
print("DONE", sum(r.get("ok", False) for r in report), "/", len(report))
