#!/usr/bin/env node
// Đóng gói trang "Cầm động cơ bằng tay" ra cong-nghe/dong-co-4-ki/ar/index.html
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import esbuild from '../../node_modules/esbuild/lib/main.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROBO = path.resolve(HERE, '../..'), REPO = path.resolve(ROBO, '../..');
const out = path.join(REPO, 'cong-nghe/dong-co-4-ki/ar/index.html');
const r = await esbuild.build({entryPoints: [path.join(HERE, 'main.js')], bundle: true, nodePaths: [path.join(ROBO, 'node_modules')], format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none', logLevel: 'warning'});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), css = fs.readFileSync(path.join(HERE, 'trang.css'), 'utf8');
const U = {latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'};
const font = [500, 600, 700].flatMap((w) => Object.keys(U).map((s) => `@font-face{font-family:'Be Vietnam Pro';font-weight:${w};font-display:swap;src:url(../../../design/fonts/be-vietnam-pro-${s}-${w}-normal.woff2) format('woff2');unicode-range:${U[s]}}`)).join('');
const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0c141b">
<title>Cầm động cơ bằng tay · Động cơ xăng 4 kì</title><meta name="description" content="Đứng trước camera, dùng tay không để xoay, quay trục khuỷu, bung ráp động cơ xăng 4 kì và rút bugi.">
<link rel="icon" href="../../../favicon.ico?v=vtt2026"><style>${font}
${css}</style></head><body>
<!-- Nguồn: tools/robotics/dong-co/ar. Nhận bàn tay: MediaPipe Hands (Apache-2.0), three.js (MIT). -->
<video id="cam" class="guong" playsinline muted aria-hidden="true"></video>
<canvas id="cv" aria-label="Động cơ xăng 4 kì 3D"></canvas><canvas id="lop" aria-hidden="true"></canvas>
<header><div><h1>Động cơ xăng 4 kì</h1><ul id="bai" aria-label="Các động tác"></ul></div><a href="../">Về bài học</a></header>
<div id="giua"><div id="nghe"></div><div id="dap" role="status" aria-live="polite"></div></div>
<div id="the" hidden></div>
<footer><div id="hoc"></div><div id="goi"></div><div id="nut"><button id="mic" type="button" aria-pressed="false">Nói lệnh</button><button id="nutno" type="button">Nổ máy</button><button id="nutbung" type="button">Bung ra</button><button id="nutcat" type="button">Cắt đôi</button><button id="nutlai" type="button">Làm lại</button><button id="camnut" type="button">Bật camera</button><button id="doicam" type="button" hidden>Đổi camera</button></div></footer>
<div id="mo" role="dialog" aria-labelledby="mot"><div><h2 id="mot">Cầm động cơ bằng tay không</h2><p>Đứng trước camera, xoè bàn tay cho máy thấy rồi làm một trong các động tác sau.</p>
<dl><dt>Nắm tay, đưa đi</dt><dd>Xoay cả động cơ</dd><dt>Chụm ngón vào núm vàng</dt><dd>Quay trục khuỷu, xem đủ bốn kì</dd><dt>Chụm ngón vào bugi, kéo</dt><dd>Rút bugi ra, máy đang nổ sẽ dừng</dd><dt>Chụm chỗ trống, kéo ngang</dt><dd>Sang phải thì bung, sang trái thì ráp</dd><dt>Hai tay cùng chụm</dt><dd>Phóng to, thu nhỏ, dời chỗ</dd></dl>
<div class="h"><button id="batcam" type="button">Bật camera</button><button id="khongcam" type="button">Dùng chuột hoặc chạm</button></div><p id="loi" role="alert"></p>
<p class="nho">Hình camera chỉ xử lí trên máy này, không gửi đi đâu. Nút “Nói lệnh” dùng dịch vụ nhận giọng nói của trình duyệt nên tiếng nói có thể được gửi tới hãng làm trình duyệt.</p></div></div>
<script type="module">
${js}
</script></body></html>
`;
fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, html); console.log('BUILT', path.relative(REPO, out), (html.length / 1024).toFixed(0) + ' KB');
