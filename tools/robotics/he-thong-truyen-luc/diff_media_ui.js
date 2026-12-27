// Học liệu trực quan Trạm 5 (Bộ Vi sai): Chuyển đổi 1 chạm giữa GIF 3D lặp 10s (60/40/80 v/p) và Video MP4 12s có thuyết minh + Modal lớp học.
export function renderDiffMediaCard(S) {
  const isMp4 = S.diffMedia === 'mp4';
  const tabs = `<div style="display:flex;gap:4px;align-items:center">`
    + `<button class="vl-mini ${!isMp4 ? 'on' : ''}" data-dmedia="gif">🎞️ GIF 3D 10s</button>`
    + `<button class="vl-mini ${isMp4 ? 'on' : ''}" data-dmedia="mp4">🎬 Video 12s</button>`
    + `<button class="vl-mini on" data-a="open_diff_vid">⛶ Chiếu lớn</button></div>`;
  const body = isMp4
    ? `<video controls playsinline preload="metadata" src="./bo-vi-sai-3d-12s.mp4#t=0.5" style="width:100%;max-height:132px;aspect-ratio:16/9;border-radius:8px;background:#0f172a;display:block;object-fit:contain"></video>`
    : `<img id="diffGifEl" src="./bo-vi-sai-3d-10s.gif" alt="Ảnh động 3D nguyên lí Bộ Vi sai 10 giây: chạy thẳng 60/60 v/p và vào cua phải, nhìn từ đầu xe: vỏ 60, bánh phải 40, bánh trái 80 v/p" style="width:100%;max-height:132px;aspect-ratio:16/9;border-radius:8px;background:#0f172a;display:block;object-fit:contain">`;
  return `<div style="margin-top:4px;padding:7px 9px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1">`
    + `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;flex-wrap:wrap">`
    + `<b style="font-size:12px;color:#0f172a">${isMp4 ? '🎬 Video 3D Thuyết minh (12s)' : '🎞️ Ảnh động 3D Vi sai (10s lặp · 60/40/80 v/p)'}</b>${tabs}</div>${body}</div>`;
}

export function renderModalsHtml() {
  return `<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Hệ thống Truyền lực 3D</h3>`
    + `<p style="font-size:14px;line-height:1.6;color:#334155">• <b>Nhãn gióng 3D</b>: Bấm trực tiếp vào thẻ tên hoặc chi tiết cơ khí cắt dọc để xem giải phẫu và mã hình chuẩn 5 sách SGK.<br>• <b>Thao tác nhanh</b>: Kéo trực tiếp bàn đạp ly hợp / trục then hoa trên 3D; bấm <b>🔪 Nhìn xuyên</b> để quan sát đồng tốc G1–G3 và bánh răng hành tinh vi sai bên trong.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi trạm · <b>Space</b> dừng/chạy · <b>F</b> tung sự cố bắt bệnh · <b>Esc</b> góc chuẩn.</p>`
    + `<button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`
    + `<div class="vl-modal" id="vidModal"><div class="vl-mcard" style="max-width:860px;width:94vw"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">`
    + `<h3 style="margin:0" id="vidTitle">🎞️ Học liệu 3D Bộ Vi sai (10s GIF &amp; 12s Video)</h3>`
    + `<div style="display:flex;gap:6px;align-items:center"><button class="vl-mini on" id="mBtnGif" data-dmedia="gif">🎞️ GIF 10s (Lặp)</button><button class="vl-mini" id="mBtnMp4" data-dmedia="mp4">🎬 Video 12s (Thoại)</button><button class="vl-btn" id="closeVid">Đóng (Esc)</button></div></div>`
    + `<img id="diffGifModal" src="./bo-vi-sai-3d-10s.gif" alt="Ảnh động 3D Bộ Vi sai 10 giây" style="width:100%;aspect-ratio:16/9;border-radius:10px;background:#0f172a;display:block;object-fit:contain">`
    + `<video id="diffVidEl" controls playsinline preload="metadata" src="./bo-vi-sai-3d-12s.mp4" style="width:100%;aspect-ratio:16/9;border-radius:10px;background:#0f172a;display:none"></video>`
    + `<p id="vidCaption" style="margin:8px 0 0;font-size:12.5px;color:#475569"></p></div></div>`;
}

export function syncDiffModalDom(S, autoplayMp4 = false) {
  const isMp4 = S.diffMedia === 'mp4';
  const gifEl = document.getElementById('diffGifModal'), vidEl = document.getElementById('diffVidEl');
  const bG = document.getElementById('mBtnGif'), bM = document.getElementById('mBtnMp4'), cap = document.getElementById('vidCaption');
  if (!gifEl || !vidEl) return;
  gifEl.style.display = isMp4 ? 'none' : 'block';
  vidEl.style.display = isMp4 ? 'block' : 'none';
  if (bG) bG.classList.toggle('on', !isMp4);
  if (bM) bM.classList.toggle('on', isMp4);
  if (cap) cap.textContent = isMp4
    ? 'Video 12s: 0–3s Truyền chuyển động · 3–6s Chạy thẳng (60/60 v/p) · 6–10s Vào cua phải (Vỏ 60 · Phải 40 · Trái 80 v/p) · 10–12s Ra khỏi cua. Nhìn từ đầu xe nên bánh phải của xe nằm bên trái hình.'
    : 'Ảnh động GIF 10s lặp mượt (24fps): 0–3s Chạy thẳng (60/60/60 v/p) · 3–7s Vào cua phải (Vỏ 60 · Phải 40 · Trái 80 v/p) · 7–10s Thoát cua đồng tốc. Nhìn từ đầu xe nên bánh phải của xe nằm bên trái hình.';
  if (isMp4 && autoplayMp4) { vidEl.currentTime = 0; vidEl.play().catch(() => {}); }
  else if (!isMp4) vidEl.pause();
}
