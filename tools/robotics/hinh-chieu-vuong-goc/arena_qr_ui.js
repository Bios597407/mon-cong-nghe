// Đấu trường lớp học thời gian thực qua Mã QR và Hộp thoại phóng to Mã QR chia sẻ đề / phòng thi.
import {encodeCells, makeQRSvg} from './teacher.js';
import {ARENA_PACK, createArenaHost, connectArenaPlayer} from './arena.js';
import {parseKey} from './voxel.js';
import {CHALLENGES, SAMPLES} from './models.js';
import {STEPS, stepIdx, esc} from './curriculum_steps.js';
import {btn} from './topbar_ui.js';

export function createArenaQrUI(ctx) {
  const {$, S, toast} = ctx;

  function ensureArenaHost(reset = false) {
    if (reset && S.arena.host) { S.arena.host.close(); S.arena.host = null; }
    if (!S.arena.host) {
      S.arena.host = createArenaHost((snap) => {
        S.arena.state = snap;
        if (STEPS[S.step]?.id === 'dautruong') ctx.renderGuide();
      });
      S.arena.state = S.arena.host.state;
    }
  }

  function startArenaPlayer(code, studentName) {
    if (S.arena.player) S.arena.player.close();
    S.arena.roomCode = code.trim().toUpperCase();
    if (studentName) S.arena.studentName = studentName;
    const pl = connectArenaPlayer(S.arena.roomCode, S.arena.studentName, () => {
      if (STEPS[S.step]?.id === 'thuthach') ctx.renderGuide();
    });
    S.arena.player = pl;
    const pack = ARENA_PACK.slice();
    let seed = [...pl.playerId].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
    for (let i = pack.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [pack[i], pack[j]] = [pack[j], pack[i]];
    }
    S.arena.pack = pack; S.arena.idx = 0; S.arena.score = 0; S.arena.answered = {};
    const firstIdx = CHALLENGES.findIndex((x) => x.id === pack[0]);
    S.ch = firstIdx >= 0 ? firstIdx : 0;
    ctx.enter(stepIdx('thuthach'));
    toast(`Đã vào Đấu trường phòng ${S.arena.roomCode}!`, 'ok');
  }

  function reportArenaProgress(wrongCid = null) {
    if (!S.arena.player) return;
    const pack = S.arena.pack.length ? S.arena.pack : ARENA_PACK;
    const done = pack.filter((cid) => S.arena.answered[cid]).length;
    S.arena.score = done;
    S.arena.player.report({score: S.arena.score, done, wrongCid});
  }

  function openQRModal(mode = 'auto') {
    const st = STEPS[S.step], base = location.href.split('?')[0];
    const isArena = mode === 'arena' || (mode === 'auto' && st.id === 'dautruong');
    let url = '', heading = '📱 Quét mã QR mở đề 3D';
    if (isArena) {
      ensureArenaHost();
      url = `${base}?phong=${S.arena.state.code}`;
      heading = `🏆 Quét mã QR vào Đấu trường · Phòng ${S.arena.state.code}`;
    } else {
      let cells = [...S.cells].map(parseKey);
      if (!cells.length) cells = st.id === 'thuthach' && S.chs ? S.chs.c.cells : SAMPLES[3].cells;
      url = `${base}?de=${encodeCells(cells, {t: S.teach.type, m: S.teach.miss})}`;
    }
    const qr = makeQRSvg(url, 56), isLocal = /127\.0\.0\.1|localhost/.test(base), modal = $('qrModal');
    modal.dataset.url = url;
    $('qrCard').innerHTML = `<h3>${esc(heading)}</h3>`
      + `<p>${isLocal ? `Lưu ý: để điện thoại cùng Wi-Fi quét được, hãy mở trang qua IP mạng LAN của máy chiếu (ví dụ: <b>http://&lt;IP-LAN&gt;:${location.port || '8765'}${location.pathname}</b>).` : 'Học sinh dùng camera điện thoại quét mã dưới đây để vào trực tiếp.'}</p>`
      + `<div class="qr-big">${qr || '<em>URL quá dài (hãy dùng domain ngắn khi đăng web)</em>'}</div>`
      + `<div class="qr-url">${esc(url)}</div>`
      + `<div class="cv-acts" style="justify-content:center">${btn('copyQR', '📋 Chép đường dẫn')}${btn('closeQR', 'Đóng', 'pri')}</div>`;
    modal.classList.add('on');
  }

  return {ensureArenaHost, startArenaPlayer, reportArenaProgress, openQRModal};
}
