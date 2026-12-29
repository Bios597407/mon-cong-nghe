#!/usr/bin/env node
// Đóng gói độc lập bài Động cơ xăng 4 kì ra cong-nghe/dong-co-4-ki/index.html
// Bảo toàn 100% các cặp thẻ <!--BG-TOKENS--> và <!--BG-STD--> để toàn bộ các bài giảng khác trong kho trích xuất ổn định.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import esbuild from '../node_modules/esbuild/lib/main.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROBO = path.resolve(HERE, '..');
const REPO = path.resolve(ROBO, '..', '..');
const NM = path.join(ROBO, 'node_modules');

const meta = JSON.parse(fs.readFileSync(path.join(HERE, 'meta.json'), 'utf8'));
const out = path.join(REPO, meta.out);
const fallbackRef = path.join(REPO, 'cong-nghe', 'vat-lieu-co-khi', 'index.html');
const blocksPath = path.join(ROBO, 'kit', 'shell_blocks.html');
const refSource = fs.existsSync(blocksPath) ? fs.readFileSync(blocksPath, 'utf8') : fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : fs.readFileSync(fallbackRef, 'utf8');

const pickBlock = (re) => (refSource.match(re)?.[0] || '');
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
  slug: 'dong-co-4-ki',
  title: meta.title,
  crumb: [{t: 'Công nghệ 11 · Cơ khí động lực', href: '#bai-hoc'}],
  prev: {title: 'Sản xuất cơ khí tự động, Robot & Nhà máy 4.0', href: 'cong-nghe/day-chuyen-tu-dong/'},
  next: {
    title: 'Động cơ 2 kì, Diesel & Hệ thống Động cơ',
    href: 'cong-nghe/he-thong-dong-co/',
    sub: 'Sang Chương V–VI (Bài 15–20): Động cơ 2 kì, Diesel 4 kì, Bôi trơn, Làm mát, EFI – Common Rail & Đánh lửa CDI',
  },
  cover: 'thu-vien/covers/dong-co.webp',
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
<title>${meta.title} · Bộ môn Công nghệ</title>
<meta name="description" content="${meta.description}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:image" content="https://bios597407.github.io/mon-cong-nghe/thu-vien/covers/dong-co.webp">
<meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.description}">
<link rel="canonical" href="https://bios597407.github.io/mon-cong-nghe/cong-nghe/dong-co-4-ki/">
${stdCss}
${vtCss}
${vtJs}
</head>
<body>
<div id="app"></div>
<!-- Bộ môn Công nghệ 11 · Cơ khí động lực. Nguồn: tools/robotics/dong-co -->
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

fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, html, 'utf8');
console.log(`BUILT: ${path.relative(REPO, out)}  ${(html.length / 1024).toFixed(1)} KB  ${Date.now() - t0} ms`);
