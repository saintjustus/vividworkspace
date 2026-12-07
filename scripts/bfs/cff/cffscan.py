# List CFF font programs embedded in PDFs: name, CID-keyed?, glyph names.
import sys, re, zlib, json
STD = None
def read_index(b, p):
    count = int.from_bytes(b[p:p+2], 'big')
    if count == 0: return [], p + 2
    osz = b[p+2]; offs = [int.from_bytes(b[p+3+i*osz:p+3+(i+1)*osz], 'big') for i in range(count+1)]
    base = p + 3 + (count+1)*osz - 1
    return [b[base+offs[i]:base+offs[i+1]] for i in range(count)], base + offs[-1]
def read_dict(d):
    out = {}; ops = []; i = 0
    while i < len(d):
        b0 = d[i]
        if b0 <= 21:
            op = b0; i += 1
            if b0 == 12: op = 1200 + d[i]; i += 1
            out[op] = ops; ops = []
        elif b0 == 28: ops.append(int.from_bytes(d[i+1:i+3], 'big', signed=True)); i += 3
        elif b0 == 29: ops.append(int.from_bytes(d[i+1:i+5], 'big', signed=True)); i += 5
        elif b0 == 30:
            s = ''; i += 1
            while True:
                byte = d[i]; i += 1; done = False
                for nib in (byte >> 4, byte & 15):
                    if nib == 15: done = True; break
                    s += '0123456789.EE?-'[nib] if nib != 12 else 'E-'
                if done: break
            try: ops.append(float(s))
            except: ops.append(0.0)
        elif 32 <= b0 <= 246: ops.append(b0 - 139); i += 1
        elif 247 <= b0 <= 250: ops.append((b0-247)*256 + d[i+1] + 108); i += 2
        elif 251 <= b0 <= 254: ops.append(-(b0-251)*256 - d[i+1] - 108); i += 2
        else: i += 1
    return out
def streams(pdf):
    for m in re.finditer(rb'stream\r?\n', pdf):
        s = m.end(); e = pdf.find(b'endstream', s)
        raw = pdf[s:e]
        hdr = pdf[max(0, m.start()-400):m.start()]
        try: data = zlib.decompress(raw) if b'FlateDecode' in hdr.split(b'obj')[-1] else raw
        except Exception:
            try: data = zlib.decompressobj().decompress(raw)
            except Exception: continue
        yield data
def charset_names(b, top, nglyphs, strings):
    from stdstrings import STANDARD
    def sid(s): return STANDARD[s] if s < len(STANDARD) else strings[s - len(STANDARD)].decode('latin1')
    off = top.get(15, [0])[0]
    names = ['.notdef']
    if off == 0: return [sid(i) for i in range(nglyphs)], False
    fmt = b[off]; p = off + 1
    while len(names) < nglyphs:
        if fmt == 0: names.append(int.from_bytes(b[p:p+2], 'big')); p += 2; continue
        first = int.from_bytes(b[p:p+2], 'big'); n = b[p+2] if fmt == 1 else int.from_bytes(b[p+2:p+4], 'big')
        p += 3 if fmt == 1 else 4
        names.extend(range(first, first + n + 1))
    names = names[:nglyphs]
    cid = 1230 in top
    return (names if cid else ['.notdef'] + [sid(s) for s in names[1:]]), cid
if __name__ == '__main__':
    for path in sys.argv[1:]:
        pdf = open(path, 'rb').read()
        for data in streams(pdf):
            if len(data) < 8 or data[0] != 1 or data[1] != 0: continue
            try:
                names, p = read_index(data, data[2])
                if not names or b'Brother' not in names[0]: continue
                tops, p = read_index(data, p); strings, p = read_index(data, p)
                top = read_dict(tops[0]); cs, _ = read_index(data, top[17][0])
                gn, cid = charset_names(data, top, len(cs), strings)
                print(path.split('/')[-1][:30], names[0].decode(), 'CID' if cid else 'named', len(cs), ' '.join(map(str, gn[1:])))
            except Exception as e: print('err', path[-30:], e)
