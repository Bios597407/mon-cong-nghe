#!/usr/bin/env node
// Đóng gói độc lập Phòng Lab số 9: Chuyên đề Học tập Công nghệ 11 ra cong-nghe/chuyen-de-co-khi/index.html
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import esbuild from '../node_modules/esbuild/lib/main.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROBO = path.resolve(HERE, '..');
const REPO = path.resolve(ROBO, '..', '..');
const NM = path.join(ROBO, 'node_modules');

const meta = JSON.parse(fs.readFileSync(path.join(HERE, 'meta.json'), 'utf8'));
const blocksPath = path.join(ROBO, 'kit', 'shell_blocks.html');
const refHtml = fs.readFileSync(fs.existsSync(blocksPath) ? blocksPath : path.join(REPO, 'cong-nghe', 'khung-gam-an-toan', 'index.html'), 'utf8');

const pickBlock = (re) => (refHtml.match(re)?.[0] || '');
const tokens = pickBlock(/<!--BG-TOKENS:start-->[\s\S]*?<!--BG-TOKENS:end-->/);
const stdCss = pickBlock(/<!--BG-STD:start-->[\s\S]*?<!--BG-STD:end-->/);
const vtCss = pickBlock(/<style id="bg-vt">[\s\S]*?<\/style>/);
const vtJs = pickBlock(/<script id="bg-vt-js">[\s\S]*?<\/script>/);
const shellSrc = '<script src="../../bao-ve/vtt-bao-ve.js?v=1"></script><script src="../../shell/dist/bg-shell.min.js?v=vtt2026e"></script><script defer src="../../ar/vtt-ar.js?v=3"></script><script defer src="../../phim/vtt-phim.js?v=10"></script>';

const t0 = Date.now();
const res = await esbuild.build({
  entryPoints: [path.join(HERE, 'main.js')],
  bundle: true,
  nodePaths: [NM],
  format: 'esm',
  minify: !process.env.DEBUG,
  write: false,
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'warning',
  define: {HUB_URL: JSON.stringify('../../'), ASSET_MAP: 'null'},
});

const js = res.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const seq = {
  slug: 'chuyen-de-co-khi',
  title: 'Chuyên đề CN11: Thủy lực, CAD/CAM–CNC & In 3D',
  crumb: [{t: 'Công nghệ 11 · Chuyên đề học tập', href: '#bai-hoc'}],
  prev: {title: 'Khung gầm, Trang bị điện & An toàn Ô tô', href: 'cong-nghe/khung-gam-an-toan/'},
  next: {title: 'Phương pháp hình chiếu vuông góc', href: 'cong-nghe/hinh-chieu-vuong-goc/', sub: 'Ôn tập bản vẽ kĩ thuật TCVN'},
  cover: '',
  subject: 'Công nghệ',
  s: 'cong',
};

const html = `<!doctype html>
<html lang="vi">
<head>
<meta name="bg-root" content="../../">
<link rel="icon" type="image/x-icon" href="../../favicon.ico?v=vtt2026"><link rel="shortcut icon" href="../../favicon.ico?v=vtt2026"><link rel="icon" type="image/png" sizes="32x32" href="../../design/logo/favicon-32.png?v=vtt2026"><link rel="icon" type="image/png" sizes="128x128" href="../../design/logo/logo-vtt.png?v=vtt2026"><link rel="apple-touch-icon" href="../../design/logo/apple-touch-icon.png?v=vtt2026">
<script>(function(){try{if(localStorage.getItem('bg-chieu')==='1')document.documentElement.setAttribute('data-chieu','')}catch(e){}})();</script>
${tokens}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#FFFFFF">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.description}"><meta property="og:image" content="https://bios597407.github.io/mon-cong-nghe/design/logo/logo-vtt.png">
<link rel="canonical" href="https://bios597407.github.io/mon-cong-nghe/cong-nghe/chuyen-de-co-khi/">
${stdCss}
${vtCss}
${vtJs}
</head>
<body>
<div id="app"></div>
<!-- Bộ môn Công nghệ 11 · Chuyên đề học tập 1–2–3 (KNTT & Cánh Diều). Nguồn: tools/robotics/chuyen-de-co-khi -->
<!--BG-SHELL:start-->
<script>window.BG_SEQ=${JSON.stringify(seq)};</script>
${shellSrc}
<!--BG-SHELL:end-->
<script type="module">
${js}
</script>
</body>
</html>
`;

const out = path.join(REPO, meta.out);
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, html, 'utf8');
console.log(`BUILT: ${path.relative(REPO, out)}  ${(html.length / 1024).toFixed(1)} KB  ${Date.now() - t0} ms`);
