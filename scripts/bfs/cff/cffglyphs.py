# Decode Brother 1816 CFF subsets embedded in PDFs into the brother1816_glyphs.json format:
# { weight: { char: {"d": absolute M/L/C/Z path (y up, 1000 upm), "w": advance, "b": [x0,y0,x1,y1]} } }
import sys, json
from cffscan import read_index, read_dict, streams, charset_names
NAMES = {'space': ' ', 'ampersand': '&', 'quoteright': '\u2019', 'comma': ',', 'hyphen': '-', 'period': '.', 'slash': '/',
         'quotedblleft': '\u201c', 'quotedblright': '\u201d', 'numbersign': '#', 'bar': '|', 'copyright': '\u00a9',
         'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9'}
def char_of(name):
    if len(name) == 1: return name
    return NAMES.get(name, name)  # e.g. l.alt stays a named alternate
def bias(n): return 107 if n < 1240 else 1131 if n < 33900 else 32768
def num(v): return str(int(v)) if float(v).is_integer() else ('%.2f' % v).rstrip('0').rstrip('.')
def decode(cs, gsubrs, lsubrs, dflt_w, nom_w):
    st = []; out = []; x = y = 0.0; nstems = 0; width = None; open_ = False; pts = []
    def W(odd):
        nonlocal width
        if width is None: width = nom_w + st.pop(0) if odd and st else dflt_w
    def M(dx, dy):
        nonlocal x, y, open_
        if open_: out.append('Z')
        x += dx; y += dy; out.append('M%s %s' % (num(x), num(y))); open_ = True; pts.append((x, y))
    def L(dx, dy):
        nonlocal x, y
        x += dx; y += dy; out.append('L%s %s' % (num(x), num(y))); pts.append((x, y))
    def C(a, b, c, d, e, f):
        nonlocal x, y
        x1, y1 = x + a, y + b; x2, y2 = x1 + c, y1 + d; x, y = x2 + e, y2 + f
        out.append('C%s %s %s %s %s %s' % tuple(map(num, (x1, y1, x2, y2, x, y))))
        p0 = pts[-1] if pts else (0, 0)
        for i in range(1, 21):
            t = i / 20; u = 1 - t
            pts.append((u**3*p0[0] + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x, u**3*p0[1] + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y))
    def run(code):
        nonlocal nstems
        i = 0
        while i < len(code):
            b0 = code[i]
            if b0 >= 32 or b0 == 28 or b0 == 255:
                if b0 == 28: st.append(int.from_bytes(code[i+1:i+3], 'big', signed=True)); i += 3
                elif b0 == 255: st.append(int.from_bytes(code[i+1:i+5], 'big', signed=True) / 65536); i += 5
                elif b0 <= 246: st.append(b0 - 139); i += 1
                elif b0 <= 250: st.append((b0-247)*256 + code[i+1] + 108); i += 2
                else: st.append(-(b0-251)*256 - code[i+1] - 108); i += 2
                continue
            i += 1
            if b0 in (1, 3, 18, 23):
                W(len(st) % 2 == 1); nstems += len(st) // 2; st.clear()
            elif b0 in (19, 20):
                W(len(st) % 2 == 1); nstems += len(st) // 2; st.clear(); i += (nstems + 7) // 8
            elif b0 == 21: W(len(st) > 2); M(st[0], st[1]); st.clear()
            elif b0 == 22: W(len(st) > 1); M(st[0], 0); st.clear()
            elif b0 == 4: W(len(st) > 1); M(0, st[0]); st.clear()
            elif b0 == 5:
                for k in range(0, len(st), 2): L(st[k], st[k+1])
                st.clear()
            elif b0 in (6, 7):
                h = b0 == 6
                for v in st: L(v, 0) if h else L(0, v); h = not h
                st.clear()
            elif b0 == 8:
                for k in range(0, len(st), 6): C(*st[k:k+6])
                st.clear()
            elif b0 == 27:
                a = st; dy1 = 0
                if len(a) % 4: dy1 = a[0]; a = a[1:]
                for k in range(0, len(a), 4): C(a[k], dy1 if k == 0 else 0, a[k+1], a[k+2], a[k+3], 0)
                st.clear()
            elif b0 == 26:
                a = st; dx1 = 0
                if len(a) % 4: dx1 = a[0]; a = a[1:]
                for k in range(0, len(a), 4): C(dx1 if k == 0 else 0, a[k], a[k+1], a[k+2], 0, a[k+3])
                st.clear()
            elif b0 in (30, 31):
                a = list(st); h = b0 == 31; k = 0
                while len(a) - k >= 4:
                    last = len(a) - k == 5
                    if h: C(a[k], 0, a[k+1], a[k+2], a[k+4] if last else 0, a[k+3])
                    else: C(0, a[k], a[k+1], a[k+2], a[k+3], a[k+4] if last else 0)
                    k += 5 if last else 4; h = not h
                st.clear()
            elif b0 == 24:
                a = st
                for k in range(0, len(a) - 2, 6): C(*a[k:k+6])
                L(a[-2], a[-1]); st.clear()
            elif b0 == 25:
                a = st
                for k in range(0, len(a) - 6, 2): L(a[k], a[k+1])
                C(*a[-6:]); st.clear()
            elif b0 == 10: idx = int(st.pop()) + bias(len(lsubrs)); run(lsubrs[idx])
            elif b0 == 29: idx = int(st.pop()) + bias(len(gsubrs)); run(gsubrs[idx])
            elif b0 == 11: return
            elif b0 == 14: W(len(st) % 2 == 1 and len(st) not in (4,)); st.clear(); raise StopIteration
            elif b0 == 12:
                e = code[i]; i += 1
                if e == 35: C(*st[0:6]); C(*st[6:12])
                elif e == 34: a = st; C(a[0], 0, a[1], a[2], a[3], 0); C(a[4], 0, a[5], -a[2], a[6], 0)
                elif e == 36: a = st; C(a[0], a[1], a[2], a[3], a[4], 0); C(a[5], 0, a[6], a[7], a[8], -(a[1]+a[3]+a[7]))
                elif e == 37:
                    a = st; dx = a[0]+a[2]+a[4]+a[6]+a[8]; dy = a[1]+a[3]+a[5]+a[7]+a[9]
                    C(*a[0:6])
                    if abs(dx) > abs(dy): C(a[6], a[7], a[8], a[9], a[10], -dy)
                    else: C(a[6], a[7], a[8], a[9], -dx, a[10])
                else: raise ValueError('unsupported escape op %d' % e)
                st.clear()
            else: raise ValueError('unsupported op %d' % b0)
    try: run(cs)
    except StopIteration: pass
    if open_: out.append('Z')
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    b = [round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))] if pts else [0, 0, 0, 0]
    return {'d': ''.join(out), 'w': round(width if width is not None else dflt_w), 'b': b}
def fonts(path):
    pdf = open(path, 'rb').read()
    for data in streams(pdf):
        if len(data) < 8 or data[0] != 1 or data[1] != 0: continue
        try:
            names, p = read_index(data, data[2])
            if not names or b'Brother' not in names[0]: continue
        except Exception: continue
        tops, p = read_index(data, p); strings, p = read_index(data, p); gsubrs, p = read_index(data, p)
        top = read_dict(tops[0]); css, _ = read_index(data, top[17][0])
        gn, cid = charset_names(data, top, len(css), strings)
        psize, poff = top[18]; priv = read_dict(data[poff:poff+psize])
        lsubrs = read_index(data, poff + priv[19][0])[0] if 19 in priv else []
        dw = priv.get(20, [0])[0]; nw = priv.get(21, [0])[0]
        glyphs = {}
        for name, cs in zip(gn, css):
            if name == '.notdef': continue
            glyphs[char_of(name)] = decode(cs, gsubrs, lsubrs, dw, nw)
        yield names[0].decode().split('+', 1)[1], glyphs
if __name__ == '__main__':
    out = sys.argv[1]; res = {}
    for path in sys.argv[2:]:
        for fname, g in fonts(path): res.setdefault(fname, []).append((path.split('/')[-1], g))
    json.dump({k: v for k, v in res.items()}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    for k, v in res.items(): print(k, [(s[:20], len(g)) for s, g in v])
