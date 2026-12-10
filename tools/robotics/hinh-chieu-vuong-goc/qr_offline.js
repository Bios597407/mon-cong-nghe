// Bộ sinh mã QR SVG độc lập 100% offline (Version 1–5, mức sửa lỗi L, Byte mode).
function gfMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x11d;
    b >>= 1;
  }
  return p;
}

function rsRemainder(data, ecLen) {
  let gen = [1], root = 1;
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], root);
    }
    gen = next;
    root = gfMul(root, 2);
  }
  const rem = new Array(ecLen).fill(0);
  for (const byte of data) {
    const f = byte ^ rem.shift();
    rem.push(0);
    for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], f);
  }
  return rem;
}

const QR_VER = [
  null,
  {v: 1, size: 21, dataBytes: 19, ecBytes: 7, align: []},
  {v: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18]},
  {v: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22]},
  {v: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26]},
  {v: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30]},
];

export function makeQRSvg(text, boxMm = 24) {
  const bytes = [...new TextEncoder().encode(text)];
  const spec = QR_VER.find((s) => s && bytes.length + 2 <= s.dataBytes);
  if (!spec) return '';
  const {size, dataBytes, ecBytes, align} = spec;

  const bits = [];
  const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < dataBytes * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    codewords.push(b);
  }
  const pad = [0xec, 0x11];
  let pi = 0;
  while (codewords.length < dataBytes) codewords.push(pad[pi++ % 2]);
  const full = [...codewords, ...rsRemainder(codewords, ecBytes)];

  const mat = Array.from({length: size}, () => new Int8Array(size));
  const used = Array.from({length: size}, () => new Uint8Array(size));
  const setMod = (r, c, v) => {
    if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; used[r][c] = 1; }
  };

  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const dark = in7 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      setMod(r0 + dr, c0 + dc, dark);
    }
  };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) { setMod(6, i, i % 2 === 0); setMod(i, 6, i % 2 === 0); }
  for (const r of align) for (const c of align) {
    if (used[r][c]) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      setMod(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  setMod(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) { if (i !== 6) { used[8][i] = 1; used[i][8] = 1; } }
  for (let i = 0; i < 8; i++) { used[8][size - 1 - i] = 1; used[size - 1 - i][8] = 1; }

  const stream = [];
  for (const b of full) for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);
  let si = 0, up = true;
  for (let c = size - 1; c >= 1; c -= 2) {
    if (c === 6) c--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const dc of [0, -1]) {
        const cc = c + dc;
        if (used[r][cc]) continue;
        const bit = si < stream.length ? stream[si++] : 0;
        mat[r][cc] = bit ^ ((r + cc) % 2 === 0 ? 1 : 0);
      }
    }
    up = !up;
  }

  const fmt = 0x77c4;
  const fBits = Array.from({length: 15}, (_, i) => (fmt >> i) & 1);
  const fPos1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  fPos1.forEach(([r, c], i) => { mat[r][c] = fBits[14 - i]; });
  for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = fBits[14 - i];
  for (let i = 7; i < 15; i++) mat[8][size - 15 + i] = fBits[14 - i];

  let path = '';
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (mat[r][c]) path += `M${c + 2} ${r + 2}h1v1h-1z`;
  return `<svg viewBox="0 0 ${size + 4} ${size + 4}" width="${boxMm}mm" height="${boxMm}mm" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
