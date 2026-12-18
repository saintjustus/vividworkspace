import sys, os, json
import pymupdf
W = sys.argv[1]; out = sys.argv[2]
rep = json.load(open(os.path.join(W, "report.json")))
cols, cw, ch, lab = 8, 300, 150, 26
rows = -(-len(rep) // cols)
doc = pymupdf.open(); page = doc.new_page(width=cols*cw, height=rows*(ch+lab))
for i, r in enumerate(rep):
    x, y = (i % cols)*cw, (i // cols)*(ch+lab)
    page.draw_rect(pymupdf.Rect(x+3, y+3, x+cw-3, y+ch-3), color=(.8,.8,.8), fill=(1,1,1), width=.5)
    png = os.path.join(W, "png", os.path.splitext(r["file"])[0] + ".png")
    if r.get("ok") and os.path.exists(png):
        page.insert_image(pymupdf.Rect(x+12, y+12, x+cw-12, y+ch-12), filename=png, keep_proportion=True)
    flag = "  WHITE %d%%" % (r.get("white_share",0)*100) if r.get("white_share",0) > .4 else ""
    page.insert_text((x+6, y+ch+16), f"{i+1}. {r['file'][:34]}{flag}", fontsize=9, color=(.8,0,0) if flag else (0,0,0))
page.get_pixmap(dpi=72).save(out)
