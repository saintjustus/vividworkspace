"""Build the BFS NE27 content tracker as an .xlsx (standard library only), for upload to Drive as a Google Sheet.

    python clients/BFS/tracker/build_tracker.py <out.xlsx> [folders.json]

folders.json (optional) maps row ID -> Drive folder ID for the per-row upload folders (owned by Ian@vividLV.com);
rows without one get a blank Upload folder cell. Frame.io links go in FRAMEIO (row ID -> share link) once Frame.io exists.

Rows live in ROWS below; upload-folder IDs come from the Drive folders under
VividWorkspace_Delivery/BFSNE27_Client/Uploads. After upload, run setup.gs once in the Sheet
(Extensions > Apps Script) to turn the tick columns into checkboxes and lock the Vivid-only columns.
"""
import json, sys, zipfile
from xml.sax.saxutils import escape

FOLDER = "https://drive.google.com/drive/folders/"
HALL, CYL, HALO = "Hallway LED Wall", "Expo Cylinder", "Expo Halo"
STATUSES = ["Not started", "In progress", "Awaiting BFS notes", "Needs review", "Revising", "Complete"]

# id, area, theme, headline, what to feature (brief), status, requested?, assets requested, folder id
ROWS = [
    ("H1", HALL, "Evolving Capabilities", "AS THE WAY YOU BUILD EVOLVES, SO DO WE.",
     "Automated manufacturing, precision cutting equipment, 3D building models, digital tools and factory-built components being installed.",
     "Not started", True,
     "4 video/pictures: 1) prefab / factory-built components, 2) digital tools, 3) installed services, 4) a new capability in action (automated manufacturing or precision cutting).",
     "1wPCSFnudglAVZ9iqpeywfNmUomOPTUg5"),
    ("H2", HALL, "Builder Audiences", "THERE IS NO ONE WAY TO BUILD.",
     "The four audiences, each with its headline: Production (Every Day Matters.), Custom (Your Name Goes on Every Detail.), Repair & Remodel (Your Time Belongs on the Job.), Multi-Family (One Project. Not a Hundred Orders.). Resolves to the BFS logo with Built for How You Build™.",
     "Not started", True,
     "12 video/pictures, 3 per audience (Production, Custom, Repair & Remodel, Multi-Family): a wide hero shot, a close detail shot and a second hero shot.",
     "1B4x_JVvB1Sa-4wI9ns0WKcpew4j9ROqs"),
    ("H3", HALL, "Breadth of Offering", "WE BRING MORE OF THE JOB TOGETHER.",
     "Stages of residential construction, from design and structural framing through windows, doors, siding, millwork and finished interiors.",
     "Not started", True,
     "6 video/pictures: 1) trusses, 2) wall panels, 3) windows & doors, 4) millwork, 5) lumber, 6) installed services.",
     "1f9MyaAVI9GuTEMutfHPEcJlt-d4fKoPr"),
    ("H4", HALL, "National Scale & Local Expertise", "NATIONAL RESOURCES. LOCAL EXPERTISE.",
     "Aerial footage of BFS facilities, lumberyards, delivery fleets, local specialists and employees interacting with customers.",
     "Not started", True,
     "2 video/pictures of local specialists working with customers, from two different markets (the layout shows Dallas and Atlanta; any two markets work).",
     "1_mWg1ERAmMfYBitHDgp1l63xUjyTdck2"),
    ("H5", HALL, "Sponsor Recognition", "THANK YOU TO OUR SPONSORS",
     "Sponsor logos in a clean, consistent treatment that complements the BFS creative, grouped by tier (Platinum, Gold, etc.).",
     "Awaiting BFS notes", True,
     "46 sponsor logos: 2 Diamond, 3 Platinum, 3 Gold, 7 Silver, 28 Bronze, 3 outside-booth. SVG or PDF preferred (high-res PNG is OK). Plus the final tier list and any placement rules.",
     "1Fyw2jQ2JEHq34XqrQeSUm1ha5mYdlTdw"),
    ("C1", CYL, "Enterprise Capabilities", "OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.",
     "Used periodically throughout the loop alongside the BFS logo and Built for How You Build™. The whole BFS story in one moment.",
     "Not started", False, "To be confirmed once the layout is designed.",
     "1ZZFHj8eE7Ony6b_OyRJWmWeMY9x68jMT"),
    ("C2", CYL, "National Network", "NATIONAL RESOURCES. LOCAL EXPERTISE.",
     "U.S. map, facility locations, aerial footage of manufacturing facilities, distribution centers and lumberyards. National footprint statistics (validated by Jack).",
     "Awaiting BFS notes", True,
     "21 video/pictures across the map zoom-ins: facility and lumberyard aerials, distribution centers, trucks and fleet, crews on site. Plus validated national footprint stats.",
     "1wgDmF-Ywb464dkb5jWjnzUd4IAIMTVJO"),
    ("C3", CYL, "Advanced Manufacturing", "MORE PRECISION. LESS WORK ON SITE.",
     "Truss and wall panel production, READY-FRAME®, EWP processing, door manufacturing and custom millwork. Automated equipment, production lines, capacity stats, components installed on jobsites.",
     "Awaiting BFS notes", True,
     "1 video/picture of a plant or production line (trusses or wall panels), plus validated manufacturing capacity stats.",
     "1EHzUv52MVUDWIw58YSSIL5xXONsHkCMP"),
    ("C4", CYL, "Design & Estimating", "SOLVE IT ON PAPER. NOT ON THE JOBSITE.",
     "Designers working with architectural plans, 3D models, structural designs and material takeoffs.",
     "Awaiting BFS notes", True,
     "3 video/pictures: designers with architectural plans, 3D models or structural designs, and material takeoffs.",
     "1p5PgoHloAvnYLfJZK2bgslHl5D1hYOQS"),
    ("C5", CYL, "Delivery & Installed Services", "WE BRING MORE OF THE JOB TOGETHER.",
     "Material staging, loading trucks, coordinated jobsite deliveries, crane lifts and BFS installation crews.",
     "Awaiting BFS notes", True,
     "6 video/pictures, one per stage: 1) built, 2) staged, 3) loaded, 4) delivered, 5) set (crane lift), 6) installed (BFS crew).",
     "1o0Yw0duK4c1-D1jT7oRhODJHgPoAjccN"),
    ("C6", CYL, "People & Expertise", "EXPERTISE BEYOND THE PRODUCT.",
     "Window and door specialists, custom millwork experts, sales representatives reviewing plans with builders, BFS people working with customers on jobsites.",
     "Awaiting BFS notes", True,
     "4 video/pictures, one per role: 1) sales representative, 2) window & door specialist, 3) millwork expert, 4) custom designer.",
     "1kR_uVtuaEaQla5XEiC8CQ4F9C28G1rCK"),
    ("C7", CYL, "Digital Solutions", "MORE CONTROL OVER EVERY JOB.",
     "Actual interfaces and demos of myBLDR, Digs and Paradigm Vendo: quoting, estimating, project management and collaboration (Jack and Pedro to provide).",
     "Awaiting BFS notes", True,
     "3 screen recordings (video/pictures), one each: myBLDR, Digs, Paradigm Vendo.",
     "1IUQwDBMXp8y0Q-uIc-m8qVmBzexAq4BI"),
    ("HALO-1", HALO, "Halo: Fleet Loop", "BFS logo + Built for How You Build™",
     "Slow seamless loop around the flown Halo: BFS trucks and equipment travel the ring between BFS logos.",
     "Needs review", True,
     "2 video/pictures: 1) a BFS delivery truck from the side, 2) a forklift carrying trusses. Clean side-on angles work best.",
     "1-uOdvp6jQHGJHP4p4G2_6mgsKx2ZB6UO"),
    ("HALO-2", HALO, "Halo: Stat Conveyor", "National stats",
     "Photos and large statistics glide around the Halo in a continuous conveyor.",
     "In progress", True,
     "6 video/pictures of BFS operations (plants, yards, fleet, crews), plus the validated stats to show.",
     "1upVULxtRbcpqA-vpp7nyOwbyRGtvdq_e"),
]

FRAMEIO = {}  # row ID -> (link text naming the video, e.g. "HALL S38 v002", Frame.io share URL)
FOLDERS = {}

# column letter, header, width. Columns G, H, J are the tick columns (setup.gs relies on these letters).
COLS = [
    ("A", "ID", 8), ("B", "Screen area", 16), ("C", "Content theme", 24), ("D", "Video\n(Frame.io)", 18),
    ("E", "Creative Brief\n(+Asset Descriptions)", 50), ("F", "Status", 15),
    ("G", "Reviewed\n(BFS ticks)", 11), ("H", "Requested\n(Vivid ticks)", 11), ("I", "Assets requested", 44),
    ("J", "Delivered\n(BFS ticks)", 11), ("K", "Upload folder", 14), ("L", "Assets needed?", 11),
    ("M", "File type", 14), ("N", "Final file", 16), ("O", "Owner", 10),
    ("P", "Notes\n(right-click a cell → Comment)", 26),
]

# styles: 0 default, 1 header, 2 body wrap, 3 body bold wrap, 4 centered, 5 link, 6 how-to title, 7 how-to heading, 8 how-to text
STYLES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="6">
<font><sz val="10"/><name val="Arial"/></font>
<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>
<font><b/><sz val="10"/><name val="Arial"/></font>
<font><u/><sz val="10"/><color rgb="FF021F94"/><name val="Arial"/></font>
<font><b/><sz val="16"/><color rgb="FF0C2747"/><name val="Arial"/></font>
<font><b/><sz val="12"/><color rgb="FF021F94"/><name val="Arial"/></font>
</fonts>
<fills count="3">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF0C2747"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFD0D5DD"/></left><right style="thin"><color rgb="FFD0D5DD"/></right><top style="thin"><color rgb="FFD0D5DD"/></top><bottom style="thin"><color rgb="FFD0D5DD"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="9">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="2">
<dxf><fill><patternFill patternType="solid"><fgColor rgb="FFFDDCB5"/><bgColor rgb="FFFDDCB5"/></patternFill></fill></dxf>
<dxf><fill><patternFill patternType="solid"><fgColor rgb="FFD3F0C4"/><bgColor rgb="FFD3F0C4"/></patternFill></fill></dxf>
</dxfs>
</styleSheet>"""


def s(ref, text, style):
    return f'<c r="{ref}" t="inlineStr" s="{style}"><is><t xml:space="preserve">{escape(text)}</t></is></c>'


def brief(ref, text, headline, style=2):
    """Brief text, then the on-screen headline in bold on its own line underneath."""
    return (f'<c r="{ref}" t="inlineStr" s="{style}"><is><r><t xml:space="preserve">{escape(text)}\n\n</t></r>'
            f'<r><rPr><b/><sz val="10"/><rFont val="Arial"/></rPr><t xml:space="preserve">Headline: {escape(headline)}</t></r></is></c>')


def link(ref, url, text, style=5):
    return f(ref, f'HYPERLINK("{url}","{text}")', style)


def b(ref, val, style=4):
    return f'<c r="{ref}" t="b" s="{style}"><v>{1 if val else 0}</v></c>'


def f(ref, formula, style):
    return f'<c r="{ref}" s="{style}"><f>{escape(formula)}</f></c>'


def blank(ref, style=2):
    return f'<c r="{ref}" s="{style}"/>'


def tracker_sheet():
    n = len(ROWS) + 1
    rows = ['<row r="1" ht="42" customHeight="1">' + "".join(s(f"{c}1", h, 1) for c, h, _ in COLS) + "</row>"]
    for i, (rid, area, theme, head, feat, status, req, assets, fid) in enumerate(ROWS, start=2):
        fio = FRAMEIO.get(rid)
        fold = FOLDERS.get(rid)
        cells = [s(f"A{i}", rid, 4), s(f"B{i}", area, 2), s(f"C{i}", theme, 3),
                 link(f"D{i}", fio[1], fio[0]) if fio else blank(f"D{i}", 4), brief(f"E{i}", feat, head),
                 s(f"F{i}", status, 4), b(f"G{i}", False), b(f"H{i}", req), s(f"I{i}", assets, 2), b(f"J{i}", False),
                 link(f"K{i}", FOLDER + fold, "Upload here") if fold else blank(f"K{i}", 4),
                 f(f"L{i}", f'IF(AND(H{i},NOT(J{i})),"Yes","No")', 4),
                 blank(f"M{i}"), blank(f"N{i}"), blank(f"O{i}", 4), blank(f"P{i}")]
        rows.append(f'<row r="{i}" ht="92" customHeight="1">' + "".join(cells) + "</row>")
    cols = "".join(f'<col min="{k}" max="{k}" width="{w}" customWidth="1"/>' for k, (_, _, w) in enumerate(COLS, start=1))
    r = f"2:{n}"
    def rule(sqref, items):
        return f'<conditionalFormatting sqref="{sqref}">' + "".join(
            f'<cfRule type="expression" dxfId="{d}" priority="{p}" stopIfTrue="1"><formula>{escape(x)}</formula></cfRule>' for d, p, x in items) + "</conditionalFormatting>"
    cf = (rule(f"I2:I{n} J2:K{n}", [(1, 1, "$J2"), (0, 2, "AND($H2,NOT($J2))")])
          + rule(f"F2:G{n}", [(1, 3, 'OR($G2,$F2="Complete")'), (0, 4, 'AND($F2="Needs review",NOT($G2))')])
          + rule(f"L2:L{n}", [(0, 5, '$L2="Yes"')]))
    def dv(sqref, items):
        return f'<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="{sqref}"><formula1>"{",".join(items)}"</formula1></dataValidation>'
    dvs = [dv(f"B2:B{n}", [HALL, CYL, HALO]), dv(f"F2:F{n}", STATUSES),
           dv(f"M2:M{n}", ["Video loop", "Video", "Still image", "Video + stills"]), dv(f"O2:O{n}", ["Ian", "Isaiah"])]
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            f'<dimension ref="A1:P{n}"/>'
            '<sheetViews><sheetView workbookViewId="0" tabSelected="1"><pane xSplit="3" ySplit="1" topLeftCell="D2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>'
            f'<sheetFormatPr defaultRowHeight="13"/><cols>{cols}</cols><sheetData>{"".join(rows)}</sheetData>'
            f'<autoFilter ref="A1:P{n}"/>{cf}<dataValidations count="{len(dvs)}">{"".join(dvs)}</dataValidations>'
            '<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.5" header="0.3" footer="0.3"/></worksheet>')


HOWTO = [
    (6, "BFS NE27 LED content: how to use this sheet"),
    (8, "One row per content theme from the creative brief, plus two for the Expo Halo. Sort or filter any column with the filter icons in the header row."),
    (7, "Colours"),
    (8, "Light orange: waiting on BFS. Either assets are requested and not yet delivered, or a piece needs your review."),
    (8, "Light green: done. Assets delivered, or review completed."),
    (7, "Sending us assets"),
    (8, "1. Read “Assets requested” in the theme's row. Videos or pictures are both fine: send whichever you have."),
    (8, "2. Click “Upload here” in that row. It opens that theme's own folder. Sign in with any Google account and drag your files in."),
    (8, "3. Tick “Delivered” in that row. The row turns green so we know to pick them up."),
    (8, "Sending something different from what we asked for (for example 4 videos instead of 1 video and 3 pictures)? Say so in a comment on the row."),
    (7, "Reviewing our work"),
    (8, "Every row links to its video on Frame.io in the “Video” column, so we're all talking about the same file. When Status says “Needs review”, watch it there (comments on Frame.io can point at an exact frame). When you're done, tick “Reviewed”."),
    (7, "Notes and questions"),
    (8, "Right-click any cell and choose Comment (Ctrl+Alt+M on Windows, Cmd+Option+M on Mac). Every comment shows who wrote it and when, and replies thread underneath like a chat. Type @ and a name to notify someone."),
    (7, "Who changes what"),
    (8, "BFS ticks “Reviewed” and “Delivered”. Vivid sets Status, ticks “Requested” and fills in the links. Everything else is locked."),
]


def howto_sheet():
    rows = "".join(f'<row r="{i}">{s(f"A{i}", t, st)}</row>' for i, (st, t) in enumerate(HOWTO, start=1))
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            f'<sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="13"/>'
            f'<cols><col min="1" max="1" width="110" customWidth="1"/></cols><sheetData>{rows}</sheetData></worksheet>')


def build(out):
    sheets = [("Tracker", tracker_sheet()), ("How to use", howto_sheet())]
    ct = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
          + "".join(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(1, len(sheets) + 1))
          + "</Types>")
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    n = len(ROWS) + 1
    wb = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
          + "".join(f'<sheet name="{escape(name)}" sheetId="{i}" r:id="rId{i}"/>' for i, (name, _) in enumerate(sheets, start=1))
          + f'</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Tracker!$A$1:$P${n}</definedName></definedNames></workbook>')
    wbrels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
              + "".join(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1, len(sheets) + 1))
              + f'<Relationship Id="rId{len(sheets) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", ct)
        z.writestr("_rels/.rels", rels)
        z.writestr("xl/workbook.xml", wb)
        z.writestr("xl/_rels/workbook.xml.rels", wbrels)
        z.writestr("xl/styles.xml", STYLES)
        for i, (_, xml) in enumerate(sheets, start=1):
            z.writestr(f"xl/worksheets/sheet{i}.xml", xml)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        FOLDERS.update(json.load(open(sys.argv[2], encoding="utf8")))
    build(sys.argv[1])
    print("wrote", sys.argv[1], len(ROWS), "rows")
