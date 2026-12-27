// Công cụ Giáo viên tạo đề + Xuất Phiếu bài tập A4 / Đáp án in PDF + Mã QR SVG offline (viewBox 1188×840).
import {N, UNIT, analyze} from './voxel.js';
import {reconstructFromViews} from './reconstruct.js';
import {makeQRSvg} from './qr_offline.js';

export {makeQRSvg};

export function encodeCells(cells, meta = {t: 'draw', m: 'top'}) {
  const bytes = new Uint8Array(17);
  bytes[0] = (meta.t === 'build' ? 1 : meta.t === 'error' ? 2 : 0) | ((meta.m === 'front' ? 0 : meta.m === 'top' ? 1 : 2) << 2);
  for (const [i, j, k] of cells) {
    if (i < 0 || i >= N || j < 0 || j >= N || k < 0 || k >= N) continue;
    const bit = i + j * N + k * N * N;
    bytes[1 + (bit >> 3)] |= 1 << (bit & 7);
  }
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCells(code) {
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    if (bin.length < 17) return null;
    const h = bin.charCodeAt(0);
    const type = ['draw', 'build', 'error'][h & 3] || 'draw';
    const miss = ['front', 'top', 'side'][(h >> 2) & 3] || 'top';
    const cells = [];
    for (let bit = 0; bit < 125; bit++) {
      if ((bin.charCodeAt(1 + (bit >> 3)) >> (bit & 7)) & 1) {
        cells.push([bit % N, Math.floor(bit / N) % N, Math.floor(bit / (N * N))]);
      }
    }
    return cells.length ? {type, miss, cells} : null;
  } catch (e) {
    return null;
  }
}

export function auditProblem(cells) {
  if (!cells || !cells.length) return {ok: false, msg: 'Chưa có khối nào trong đề.'};
  const A = analyze(cells);
  const res = reconstructFromViews(A.unit, {maxSolutions: 4});
  const hidCount = ['front', 'top', 'side'].reduce((s, v) => s + [...A.norm[v].values()].filter((t) => t === 'h').length, 0);
  return {
    ok: res.status === 'unique',
    status: res.status,
    solCount: res.solutions.length,
    hidCount,
    dims: [A.gmax[0] - A.gmin[0] + 1, A.gmax[2] - A.gmin[2] + 1, A.gmax[1] - A.gmin[1] + 1].map((n) => n * UNIT),
    msg: res.status === 'unique'
      ? `Đề chuẩn: xác định duy nhất 1 vật thể (${cells.length} khối · ${hidCount} đoạn nét khuất).`
      : `Lưu ý: 3 hình chiếu này khớp với ${res.solutions.length} vật thể khác nhau (đề đa nghiệm).`,
  };
}

export function renderWorksheetSVG({A, title, school, cls, taskType, missView, isAnswer, qrSvg}) {
  const K = 4, bb = A.bb;
  const L = bb.max[0] - bb.min[0], H = bb.max[1] - bb.min[1], W = bb.max[2] - bb.min[2];
  const g = 22;
  let s = 1;
  if ((L + W) * 2 + g <= 228 && (H + W) * 2 + g <= 142) s = 2; // dãy tỉ lệ TCVN 7286-1: 2:1, 1:1, 1:2
  else if ((L + W) + g > 236 || (H + W) + g > 148) s = 0.5;
  const cw = (L + W) * s + g, ch = (H + W) * s + g;
  const fx0 = 26 + (240 - cw) / 2, fy0 = 18 + (146 - ch) / 2;
  const ty0 = fy0 + H * s + g, sx0 = fx0 + L * s + g;
  const [xmin, ymin, zmin] = bb.min, ymax = bb.max[1];
  const map = {
    front: (u, v) => [(fx0 + (u - xmin) * s) * K, (fy0 + (ymax - v) * s) * K],
    top:   (u, v) => [(fx0 + (u - xmin) * s) * K, (ty0 + (v - zmin) * s) * K],
    side:  (u, v) => [(sx0 + (u - zmin) * s) * K, (fy0 + (ymax - v) * s) * K],
  };
  const gmin = {front: [xmin, ymin], top: [xmin, zmin], side: [zmin, ymin]};
  const gridPt = (v, gu, gv) => map[v](gmin[v][0] + gu * UNIT, gmin[v][1] + gv * UNIT);
  const span = (a) => A.gmax[a] - A.gmin[a] + 1;
  const gs = {front: [span(0), span(1)], top: [span(0), span(2)], side: [span(2), span(1)]};

  let body = `<rect x="0" y="0" width="1188" height="840" fill="#fff"/>`;
  body += `<rect x="80" y="20" width="1088" height="800" fill="none" stroke="#000" stroke-width="2.8"/>`;
  const prompt = isAnswer
    ? `ĐÁP ÁN GIÁO VIÊN · ${title} (Kích thước bao: ${L} × ${W} × ${H} mm, mỗi ô lưới = 20 mm)`
    : taskType === 'draw'
      ? `ĐỀ BÀI: Cho hai hình chiếu vuông góc. Hãy vẽ hình chiếu thứ ba lên lưới chấm đúng chuẩn TCVN (mỗi ô = 20 mm).`
      : `ĐỀ BÀI: Đọc ba hình chiếu vuông góc dưới đây, xác định kích thước và phác thảo hình dạng vật thể 3D.`;
  body += `<text x="100" y="50" font-size="14.8" font-weight="700" font-family="Be Vietnam Pro,Arial,sans-serif" fill="#000">${prompt}</text>`;
  body += `<line x1="${(sx0 - 5) * K}" y1="${(ty0 - 5) * K}" x2="${(sx0 + W * s + 6) * K}" y2="${(ty0 + W * s + 6) * K}" stroke="#666" stroke-width="1" stroke-dasharray="12 6"/>`;

  const vLabels = {front: 'Hình chiếu đứng', top: 'Hình chiếu bằng', side: 'Hình chiếu cạnh'};
  for (const v of ['front', 'top', 'side']) {
    const hideThis = !isAnswer && taskType === 'draw' && v === missView;
    const [nu, nv] = gs[v];
    for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
      const [px, py] = gridPt(v, a, b);
      body += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${hideThis ? 2.2 : 1}" fill="${hideThis ? '#1e40af' : '#94a3b8'}"/>`;
    }
    if (hideThis) {
      const [x1, y1] = gridPt(v, 0, 0), [x2, y2] = gridPt(v, nu, nv);
      body += `<rect x="${Math.min(x1, x2) - 8}" y="${Math.min(y1, y2) - 8}" width="${Math.abs(x2 - x1) + 16}" height="${Math.abs(y2 - y1) + 16}" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="8 6"/>`;
    } else {
      for (const l of A.lines[v]) {
        const [x1, y1] = map[v](...l.a), [x2, y2] = map[v](...l.b);
        const sw = l.t === 'v' ? 3 : 1.52;
        const dash = l.t === 'h' ? 'stroke-dasharray="11.2 5.6"' : '';
        const col = isAnswer && taskType === 'draw' && v === missView ? '#b91c1c' : '#000';
        body += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${sw}" ${dash} stroke-linecap="round"/>`;
      }
    }
    const [rx, ry] = gridPt(v, 0, nv);
    const ly = v === 'top' ? ry + 24 : ry - 14;
    body += `<text x="${rx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="13.6" font-weight="600" font-family="Be Vietnam Pro,Arial,sans-serif" fill="#111">${vLabels[v]}${hideThis ? ' (vẽ vào đây)' : ''}</text>`;
  }

  const kx = 608, ky = 692, kw = 560, kh = 128;
  body += `<rect x="${kx}" y="${ky}" width="${kw}" height="${kh}" fill="#fff" stroke="#000" stroke-width="2.4"/>`;
  body += `<line x1="${kx}" y1="${ky + 42.4}" x2="${kx + kw}" y2="${ky + 42.4}" stroke="#000" stroke-width="1.2"/>`;
  body += `<line x1="${kx}" y1="${ky + 84.8}" x2="${kx + kw}" y2="${ky + 84.8}" stroke="#000" stroke-width="1.2"/>`;
  body += `<line x1="${kx + 336}" y1="${ky}" x2="${kx + 336}" y2="${ky + kh}" stroke="#000" stroke-width="1.2"/>`;
  const txt = (x, y, str, bold = false) => `<text x="${x}" y="${y}" font-size="${bold ? 15.2 : 12.8}" font-weight="${bold ? 700 : 500}" font-family="Be Vietnam Pro,Arial,sans-serif" fill="#000">${str}</text>`;
  body += txt(kx + 12, ky + 28, title, true);
  body += txt(kx + 12, ky + 70, isAnswer ? 'Bản: ĐÁP ÁN CHẤM' : 'Họ và tên: ...................................................');
  body += txt(kx + 12, ky + 112, `${school || 'Trường THPT ........................'} · Lớp: ${cls || '10...'}`);
  body += txt(kx + 348, ky + 28, `Tỉ lệ ${s >= 1 ? `${s}:1` : `1:${1 / s}`}`);
  body += txt(kx + 348, ky + 70, 'Góc chiếu thứ 1 (TCVN)');
  body += txt(kx + 348, ky + 112, isAnswer ? `${A.cells.length} khối · ô lưới 20 mm` : 'Điểm: ......... / 10');

  if (qrSvg) {
    body += `<g transform="translate(96, 704)">${qrSvg.replace(/width="[^"]+" height="[^"]+"/, 'width="100" height="100"')}<text x="112" y="44" font-size="12" font-weight="600" font-family="Be Vietnam Pro,Arial,sans-serif" fill="#111">Quét QR để xem &amp; xoay</text><text x="112" y="64" font-size="11.6" font-family="Be Vietnam Pro,Arial,sans-serif" fill="#444">vật thể 3D trên điện thoại</text></g>`;
  }
  return `<svg viewBox="0 0 1188 840" class="print-page">${body}</svg>`;
}

export function openPrintSheet({cells, title = 'Bài tập Hình chiếu vuông góc', school = '', cls = '', taskType = 'draw', missView = 'top', includeAnswer = true, baseUrl = location.href.split('?')[0]}) {
  const A = analyze(cells);
  if (!A.bb) return false;
  const code = encodeCells(cells, {t: taskType, m: missView});
  const shareUrl = `${baseUrl}?de=${code}`;
  const qrSvg = shareUrl.length <= 104 ? makeQRSvg(shareUrl, 25) : '';
  const studentPage = renderWorksheetSVG({A, title, school, cls, taskType, missView, isAnswer: false, qrSvg});
  const answerPage = includeAnswer ? renderWorksheetSVG({A, title, school, cls, taskType, missView, isAnswer: true, qrSvg}) : '';
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${title} · In A4</title>
  <style>
    @page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;background:#e5e7eb;font-family:system-ui,sans-serif}
    .bar{position:sticky;top:0;z-index:10;display:flex;gap:10px;align-items:center;padding:10px 18px;background:#16181d;color:#fff}
    .bar button{height:38px;padding:0 18px;border:0;border-radius:999px;font-weight:700;cursor:pointer;background:#fff;color:#16181d}
    .bar span{font-size:13.5px;opacity:.85}.wrap{display:grid;gap:18px;padding:18px;justify-items:center}
    .print-page{width:297mm;height:210mm;background:#fff;box-shadow:0 10px 28px rgba(0,0,0,.22);display:block;page-break-after:always}
    .print-page:last-child{page-break-after:auto}@media print{body{background:#fff}.bar{display:none}.wrap{padding:0;gap:0}.print-page{box-shadow:none}}
  </style></head><body>
  <div class="bar"><button onclick="window.print()">🖨️ In / Lưu PDF (A4 ngang)</button><span>Chọn Khổ giấy: A4 · Hướng: Ngang (Landscape) · Lề: Không (None)</span></div>
  <div class="wrap">${studentPage}${answerPage}</div></body></html>`);
  w.document.close();
  return {shareUrl, code};
}
