#!/usr/bin/env node
// Đóng gói trang "Gạt số bằng hai tay" ra cong-nghe/he-thong-truyen-luc/ar/index.html
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import esbuild from '../../node_modules/esbuild/lib/main.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROBO = path.resolve(HERE, '../..'), REPO = path.resolve(ROBO, '../..');
const out = path.join(REPO, 'cong-nghe/he-thong-truyen-luc/ar/index.html');
const r = await esbuild.build({entryPoints: [path.join(HERE, 'main.js')], bundle: true, nodePaths: [path.join(ROBO, 'node_modules')], format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none', logLevel: 'warning'});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), css = fs.readFileSync(path.join(HERE, 'trang.css'), 'utf8');
const U = {latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'};
const font = [500, 600, 700].flatMap((w) => Object.keys(U).map((s) => `@font-face{font-family:'Be Vietnam Pro';font-weight:${w};font-display:swap;src:url(../../../design/fonts/be-vietnam-pro-${s}-${w}-normal.woff2) format('woff2');unicode-range:${U[s]}}`)).join('');
const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0c141b">
<title>Gạt số bằng hai tay · Hệ thống truyền lực</title><meta name="description" content="Đứng trước camera, tay trái đạp li hợp, tay phải gạt cần số để xem hộp số ô tô làm việc.">
<link rel="icon" href="../../../favicon.ico?v=vtt2026"><style>${font}
${css}</style><script src="../../../bao-ve/vtt-bao-ve.js?v=1"></script></head><body>
<!-- Nguồn: tools/robotics/he-thong-truyen-luc/ar. Nhận bàn tay: MediaPipe Hands (Apache-2.0), three.js (MIT). -->
<video id="cam" class="guong" playsinline muted aria-hidden="true"></video>
<canvas id="cv" aria-label="Hộp số ô tô 3 trục cắt dọc"></canvas><canvas id="lop" aria-hidden="true"></canvas>
<div id="bang" hidden></div>
<div id="trai"><div id="ti" hidden><div class="o"><span>Tốc độ</span><b id="td"></b></div><div class="o"><span>Mô men</span><b id="mm"></b></div></div><div id="tg"></div><div id="nhac" role="status" hidden></div></div>
<div id="phai"><div class="o"><span>Động cơ</span><b>2 000 <small>vòng/phút</small></b></div><div class="o" id="ora"><span id="ten">Trục ra</span><b id="ra">?</b></div><div id="so" role="group" aria-label="Tay số"></div></div>
<div id="conv"><button id="dap" type="button" aria-pressed="false">Đạp li hợp</button></div>
<div id="nghe" hidden></div>
<nav id="tren"><h1>Hộp số ô tô</h1><span id="gio"></span><button id="tmic" type="button" aria-pressed="false">Nói lệnh</button><button id="tcam" type="button">Bật camera</button><a class="nut" href="../">Thoát</a></nav>
<section id="duoi" aria-live="polite"><div><span id="sc"></span><h2 id="ch"></h2></div><div class="bt"><button id="hda" type="button">Hiện đáp án</button><button id="clui" type="button" aria-label="Câu trước"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg></button><button id="ct" type="button">Câu tiếp</button></div></section>
<div id="mo" role="dialog" aria-labelledby="mot"><div><h2 id="mot">Gạt số bằng hai tay</h2><p>Đứng trước camera, xoè hai bàn tay cho máy thấy, rồi làm như đang lái xe.</p>
<dl><dt>Tay trái chụm lại</dt><dd>Đạp li hợp. Mở tay ra là nhả</dd><dt>Tay phải chụm núm vàng</dt><dd>Cầm cần số, kéo theo khe để vào số</dd><dt>Chưa đạp li hợp</dt><dd>Cần số không đi</dd><dt>Nắm tay, đưa đi</dt><dd>Xoay hộp số để nhìn</dd></dl>
<div class="h"><button id="batcam" type="button">Bật camera</button><button id="khongcam" type="button">Dùng chuột hoặc chạm</button></div><p id="loi" role="alert"></p>
<p class="nho">Hình camera chỉ xử lí trên máy này, không gửi đi đâu. Nút “Nói lệnh” dùng dịch vụ nhận giọng nói của trình duyệt nên tiếng nói có thể được gửi tới hãng làm trình duyệt.</p></div></div>
<script type="module">
${js}
</script></body></html>
`;
fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, html); console.log('BUILT', path.relative(REPO, out), (html.length / 1024).toFixed(0) + ' KB');
