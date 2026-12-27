// Nội dung bảng hướng dẫn 9 bước nâng cao (TCVN, Trục đo, Nhập 3D, Suy luận, Dao cắt, In 3D, Tạo đề, Đấu trường, Tổng kết) & hàm renderGuide.
import {AXO_MODES} from './axonometric.js';
import {CUT_DEF} from './section.js';
import {encodeCells, auditProblem, makeQRSvg} from './teacher.js';
import {parseKey} from './voxel.js';
import {CAD_BY_ID, CHALLENGES, SAMPLES} from './models.js';
import {STEPS, CHANG, STEP_PINS, vn, esc} from './curriculum_steps.js';
import {btn} from './topbar_ui.js';
import {buildBasicGuide} from './guide_basic.js';

export function createGuideRenderer(ctx) {
  const {$, S, sheet} = ctx;

  function buildAdvGuide() {
    const st = STEPS[S.step], m = CAD_BY_ID[S.cadId];
    const k = `Chặng ${st.c + 1} · ${CHANG[st.c]}`, t = st.t;
    let b = '', acts = '', extra = '';
    if (st.id === 'kichthuoc') {
      const au = S.dimCh.audit;
      b = 'Chạm vào <b>các con số kích thước trên tờ A4</b> để bật/tắt hoặc đổi kí hiệu (<b>Ø20 → 20 → R10 → tắt</b>). Sửa lỗi thành bản vẽ chuẩn <b>TCVN 7583-1:2006</b>!';
      const topBar = `<div class="cv-acts">${btn('dimAudit', '🔍 Thẩm định theo TCVN', 'pri')}${btn('dimBroken', '↺ Đề có 5 lỗi mẫu')}${btn('dimEmpty', '🧹 Xoá trắng')}${btn('dimClean', '✓ Bộ chuẩn 9 kích thước')}${btn('next', 'Sang Trục đo →')}</div>`;
      extra = au ? topBar + `<div class="cv-note ${au.ok ? 'ok' : 'bad'}"><b>${esc(au.summary)}</b> (đang bật ${au.selectedCount} kích thước)</div>`
        + (!au.ok && au.issues.length ? `<div class="cv-tutor"><h4><i>!</i>Biên bản thẩm định TCVN (${au.issues.length} điểm cần sửa)</h4><div class="cv-tux">${au.issues.map((it, idx) => `${idx + 1}. ${esc(it.msg)}`).join('<br>')}</div></div>` : '')
        : topBar + `<div class="cv-note hint">Đang chọn <b>${S.dimCh.selectedIds.length}</b> kích thước. Chạm vào số trên tờ A4 để sửa, rồi bấm <b>Thẩm định theo TCVN</b>!</div>`;
    } else if (st.id === 'trucdo') {
      const md = AXO_MODES[S.axoMode], wReal = S.bb ? Math.round(S.bb.max[2] - S.bb.min[2]) : 60, wCab = vn(wReal * 0.5, 1), qa = S.axoQuizAns;
      b = `So sánh <b>Vuông góc đều</b> (120°, p = q = r = 1) và <b>Xiên góc cân</b> (mặt đứng 90°, trục sâu nghiêng 45° và <b>q = 0,5</b>).`;
      extra = `<div class="cv-note"><b>${esc(md.name)}:</b> ${esc(md.rule)}<br>Với <b>${esc(m.name)}</b> (W = ${wReal} mm): trên Xiên góc cân cạnh nghiêng 45° vẽ dài <b>${wCab} mm</b>.</div>`
        + `<div class="cv-note ${qa === '30' ? 'ok' : qa ? 'bad' : ''}"><b>Bẫy q = 0,5:</b> Vật rộng 60 mm, khi vẽ Xiên góc cân tỉ lệ 1:1 đoạn nghiêng 45° vẽ dài bao nhiêu? ${btn('axoQ:60', '60 mm', qa === '60' ? 'on' : '')} ${btn('axoQ:30', '30 mm', qa === '30' ? 'done' : '')} ${btn('axoQ:45', '45 mm', qa === '45' ? 'on' : '')}${qa === '30' ? '<br>✓ Chính xác! 60 × 0,5 = 30 mm.' : qa ? '<br>✗ Chưa đúng — nhớ nhân với q = 0,5!' : ''}</div>`;
      acts = btn('axoM:iso', 'Vuông góc đều (120°)', S.axoMode === 'iso' ? 'on' : '') + btn('axoM:cab', 'Xiên góc cân (q=0,5)', S.axoMode === 'cab' ? 'on' : '') + btn('axoHid', S.axoHidden ? 'Đang hiện nét đứt' : 'Ẩn nét đứt (quy ước)', S.axoHidden ? 'on' : '') + btn('next', 'Sang Nhập 3D →', 'pri');
    } else if (st.id === 'nhap3d') {
      const cm = S.custom3D;
      b = 'Kéo thả file <b>.stl, .obj, .glb</b> vào trang hoặc bấm nút chọn file để máy tự tính ngay 3 hình chiếu chuẩn TCVN.';
      extra = cm ? `<div class="cv-note ok">Đã nạp <b>${esc(cm.name)}.${cm.ext}</b> · ${cm.tris.toLocaleString('vi-VN')} tam giác · <b>${cm.dims.join(' × ')} mm</b> (${cm.unitNote}).</div>`
        : '<div class="cv-note">Chưa chọn file ngoài — bấm <b>⚡ Thử xuất &amp; đọc lại STL</b> để kiểm chứng ngay!</div>';
      acts = btn('open3d', '📂 Chọn file 3D (.stl, .obj, .glb)', 'pri') + btn('demoStl', '⚡ Thử xuất & đọc lại STL') + btn('exportStl', '💾 Tải vật hiện tại (.stl)') + btn('rotY', '↻ Xoay 90° đứng') + btn('rotX', '⤵ Lật 90° ngang') + btn('next', 'Sang Quét ảnh →');
    } else if (st.id === 'suyluan') {
      const rr = S.recon.res, stCls = rr?.status === 'unique' ? 'ok' : rr?.status === 'ambiguous' ? 'hint' : rr?.status?.startsWith('conflict') ? 'bad' : '';
      b = 'Tải <b>ảnh chụp bản vẽ 3 hình chiếu</b> để khử bóng râm, bắt nét & dựng khối 3D — hoặc kéo vẽ trực tiếp trên 3 lưới.';
      extra = `<div class="cv-note ${stCls}">${rr ? esc(rr.message) : 'Hãy vẽ hoặc quét ảnh ít nhất 2 hình chiếu.'}${S.recon.vecMsg ? `<br><span style="color:#3730a3">📷 ${esc(S.recon.vecMsg)}</span>` : ''}</div>`;
      if (rr?.solutions?.length > 1) extra += `<div class="cv-acts">${rr.solutions.map((sol, idx) => btn(`reconSol:${idx}`, `Nghiệm ${idx + 1} (${sol.length} khối)`, idx === S.recon.solIdx ? 'on' : '')).join('')}</div>`;
      extra += `<div class="cv-acts">${btn('openImg', '📷 Quét ảnh bản vẽ', 'on')}${btn('demoScanImg', '⚡ Thử ảnh mẫu (bóng râm)')}${S.recon.bgImage ? btn('clearImg', 'Bỏ ảnh nền') : ''}${btn('reconPre:chu-l', 'Mẫu: Chữ L')}${btn('reconPre:ham', 'Mẫu: Hầm')}${btn('reconPre:ambig', 'Đa nghiệm')}${btn('reconPre:conflict', 'Mâu thuẫn')}</div>`;
      acts = btn('pen:v', 'Nét liền', sheet.tool === 'v' ? 'on' : '') + btn('pen:h', 'Nét đứt', sheet.tool === 'h' ? 'on' : '') + btn('pen:erase', 'Tẩy', sheet.tool === 'erase' ? 'on' : '') + btn('reconClear', 'Xoá bản vẽ') + btn('exportStl', '💾 Xuất STL') + btn('next', 'Sang Dao cắt →', 'pri');
    } else if (st.id === 'daocat') {
      const def = CUT_DEF[S.cut.plane], ax = def.axis, lo = Math.round(S.bb.min[ax] + 2), hi = Math.round(S.bb.max[ax] - 2);
      b = 'Kéo thanh trượt để đưa <b>dao cắt ảo</b> xẻ qua vật thể: phần đặc hiện <b>gạch nghiêng 45°</b> chuẩn TCVN, lỗ khuất bên trong lộ thành <b>nét liền đậm</b>.';
      extra = `<div class="cv-row"><label class="cv-sl">${def.label} · vị trí ${vn(S.cut.pos)} mm <input type="range" id="cutRange" min="${lo}" max="${hi}" step="1" value="${Math.round(S.cut.pos)}"></label></div>`
        + `<div class="cv-note">Trên tờ A4: kéo trực tiếp <b>nét cắt đỏ</b> để dịch vị trí cắt, hoặc kéo từng chữ <b>${def.code}</b> để chỉnh độ cao/vị trí chữ.</div>`;
      acts = btn('cutP:front', 'Cắt đứng A–A', S.cut.plane === 'front' ? 'on' : '') + btn('cutP:top', 'Cắt bằng B–B', S.cut.plane === 'top' ? 'on' : '') + btn('cutP:side', 'Cắt cạnh C–C', S.cut.plane === 'side' ? 'on' : '') + btn('cutM:full', 'Hình cắt đầy đủ', S.cut.mode === 'full' ? 'on' : '') + btn('cutM:only', 'Chỉ Mặt cắt rời', S.cut.mode === 'only' ? 'on' : '') + btn('cutResetLab', `↺ Đặt lại chữ ${def.code}`) + btn('next', 'Sang In 3D →', 'pri');
    } else if (st.id === 'in3d') {
      const sd = S.slicer.data, curL = sd ? Math.min(sd.layerCount, Math.floor(S.slicer.progress * sd.layerCount) + 1) : 1;
      b = 'Máy xắt chi tiết thành <b>20 lát cắt ngang (Z-Slicer)</b> đắp thành và ruột ±45°. Bên trái: <b>đầu phun đồng</b>; bên phải: <b>bản đồ 12 lát cắt CT-Scan</b>!';
      extra = `<div class="cv-row"><label class="cv-sl">Tiến độ đắp lớp ${Math.round(S.slicer.progress * 100)}% (Lớp ${curL}/${sd?.layerCount || 20}) <input type="range" id="sliceRange" min="0" max="100" step="1" value="${Math.round(S.slicer.progress * 100)}"></label></div>`
        + `<div class="cv-note">Mỗi lớp dày <b>${sd ? vn(sd.layerH, 1) : '3,5'} mm</b> · Sợi nhựa G-code: <b>${sd ? vn(sd.totalFilamentMeters, 2) : '—'} m</b> · Nguồn: <b>${S.slicer.source === 'mach' ? 'Phôi thép' : m.name}</b>.</div>`;
      acts = btn('slicePlay', S.slicer.playing ? '⏸ Tạm dừng đầu in' : '▶ Chạy đầu in 3D', 'pri') + btn('cycleSpeed', `⏱ Tua chậm ×${vn(S.speed, 2)}`, S.speed < 1 ? 'on' : '') + btn('sliceSheetTg', S.slicer.showSheet ? '🗺️ Đang xem 12 lát cắt' : '📐 Đang xem 3 hình chiếu', S.slicer.showSheet ? 'on' : '') + btn('sliceSrc:cad', 'Mẫu CAD', S.slicer.source === 'cad' ? 'on' : '') + btn('sliceSrc:mach', 'Phôi thép', S.slicer.source === 'mach' ? 'on' : '') + btn('next', 'Sang Tạo đề →');
    } else if (st.id === 'taode') {
      const cells = [...S.cells].map(parseKey), aud = auditProblem(cells), code = cells.length ? encodeCells(cells, {t: S.teach.type, m: S.teach.miss}) : '', shareUrl = code ? `${location.href.split('?')[0]}?de=${code}` : '';
      const qr = shareUrl && shareUrl.length <= 104 ? makeQRSvg(shareUrl, 22) : '';
      b = 'Ghép hoặc sửa vật trên bàn kính. Máy <b>tự kiểm định đề đơn nghiệm</b> rồi xuất <b>Phiếu bài tập A4 + Đáp án + Mã QR</b> offline.';
      extra = (qr ? `<div class="cv-qrbox">${qr}<div><b>📱 Mã QR đề bài</b> · ${esc(aud.msg)}<br><span style="color:#5b6472;word-break:break-all">${esc(shareUrl)}</span></div></div>` : `<div class="cv-note ${aud.ok ? 'ok' : 'hint'}">${esc(aud.msg)}</div>`)
        + `<div class="cv-row"><input class="cv-inp" id="tTitle" placeholder="Tiêu đề phiếu" value="${esc(S.teach.title)}" style="min-width:220px"><input class="cv-inp" id="tSchool" placeholder="Tên trường" value="${esc(S.teach.school)}" style="width:170px"><input class="cv-inp" id="tCls" placeholder="Lớp" value="${esc(S.teach.cls)}" style="width:82px"></div>`
        + `<div class="cv-acts">${SAMPLES.map((s) => btn(`sample:${s.id}`, `Mẫu: ${s.name}`)).join('')}</div>`;
      acts = btn('tType:draw:top', 'Đề: Vẽ Bằng', S.teach.type === 'draw' && S.teach.miss === 'top' ? 'on' : '') + btn('tType:draw:side', 'Đề: Vẽ Cạnh', S.teach.type === 'draw' && S.teach.miss === 'side' ? 'on' : '') + btn('tType:draw:front', 'Đề: Vẽ Đứng', S.teach.type === 'draw' && S.teach.miss === 'front' ? 'on' : '') + btn('tType:build:top', 'Đề: Dựng vật', S.teach.type === 'build' ? 'on' : '') + btn('tryCustomDe', '▶ Giải thử đề') + btn('printA4', '🖨️ Xuất Phiếu A4 + Đáp án (PDF)', 'pri') + btn('next', 'Sang Đấu trường QR →');
    } else if (st.id === 'dautruong') {
      const snap = S.arena.state, code = snap?.code || '------', roomUrl = `${location.href.split('?')[0]}?phong=${code}`;
      const qr = roomUrl.length <= 104 ? makeQRSvg(roomUrl, 22) : '', hardCh = snap?.hardestId ? CHALLENGES.find((x) => x.id === snap.hardestId) : null;
      b = 'Chiếu màn hình lên bảng: học sinh quét <b>Mã QR</b> làm 5 thử thách (xáo thứ tự). <b>Bảng xếp hạng</b> và <b>câu sai nhiều nhất</b> cập nhật tức thì!';
      const topBtns = btn('arenaSim', '🤖 Diễn tập 5 học sinh', 'pri') + btn('showArenaQR', '📱 Phóng to QR') + (hardCh ? btn(`arenaFix:${hardCh.id}`, `🔍 Chữa "${hardCh.name}"`, 'on') : '') + btn('arenaJoinSelf', '▶ Thử vai Học sinh') + btn('arenaReset', '🔄 Đổi mã');
      extra = `<div class="cv-qrbox">${qr || ''}<div style="flex:1"><b>🏆 PHÒNG ĐẤU TRƯỜNG: <span style="font-size:18px;color:#4f46e5;letter-spacing:1.5px">${esc(code)}</span></b> · ${esc(snap?.netStatus || '')}<br><span style="color:#5b6472;word-break:break-all">${esc(roomUrl)}</span><div class="cv-acts" style="margin-top:6px">${topBtns}</div></div></div>`;
      if (hardCh) extra += `<div class="cv-note bad">🔥 <b>Điểm nóng cả lớp sai nhiều:</b> câu <b>${esc(hardCh.name)}</b> (${snap.maxWrong} lượt nhầm) — bấm <b>🔍 Chữa "${esc(hardCh.name)}"</b> để giảng ngay!</div>`;
      if (snap?.players?.length) extra += `<table class="cv-board"><thead><tr><th>#</th><th>Học sinh</th><th>Điểm</th><th>Tiến độ</th><th>Thời gian</th></tr></thead><tbody>${snap.players.slice(0, 8).map((p, idx) => `<tr><td><b>${idx + 1}</b></td><td>${esc(p.name)}</td><td><b>${p.score}/5</b></td><td>${p.done}/5 câu</td><td>${p.timeSec}s</td></tr>`).join('')}</tbody></table>`;
    } else if (st.id === 'tongket') {
      const got = CHALLENGES.reduce((s, x) => s + (S.prog[x.id] || 0), 0), nDone = CHALLENGES.filter((x) => S.prog[x.id]).length;
      b = 'Ba điều cần nhớ khi đọc và vẽ hình chiếu vuông góc theo TCVN:';
      extra = `<div class="cv-note"><b>1. Vị trí:</b> bằng dưới đứng, cạnh bên phải đứng. <b>2. Gióng hàng:</b> dài (đứng=bằng), cao (đứng=cạnh), rộng (bằng=cạnh qua 45°). <b>3. Nét &amp; TCVN:</b> thấy liền đậm, khuất nét đứt, tâm gạch chấm; lỗ tròn ghi Ø; xiên góc cân q = 0,5.</div>`
        + `<div class="cv-note ${nDone === 12 ? 'ok' : ''}">Thử thách: <b>${nDone}/12</b> bài · <span class="cv-stars">★</span> <b>${got}/36</b> sao.${nDone < 12 ? ' Còn thử thách chưa làm.' : ' Xuất sắc!'}</div>`;
      acts = btn('prev', '← Về Đấu trường', 'pri') + btn('restart', 'Ôn lại từ đầu') + btn('resetProg', 'Xoá tiến độ');
    }
    return {k, t, b, acts, extra};
  }

  return function renderGuide() {
    const st = STEPS[S.step], data = st.c <= 2 || st.id === 'thuthach' ? buildBasicGuide(ctx) : buildAdvGuide();
    const doInfo = S.tipsOn && STEP_PINS[st.id]?.doNow ? `<div class="cv-do"><b class="tag">👉 LÀM NGAY</b><span>${esc(STEP_PINS[st.id].doNow)}</span></div>` : '';
    const nav = `<div class="cv-nav">${S.step > 0 ? btn('prev', '← Bước trước') : ''}${S.step < STEPS.length - 1 && !/data-a="next"/.test(data.acts) ? btn('next', 'Bước sau →') : ''}</div>`;
    $('guide').innerHTML = `<div><div class="cv-gk">${data.k}<em>Bước ${S.step + 1}/${STEPS.length}</em></div><div class="cv-gt">${data.t}</div>${doInfo}${doInfo ? `<details class="cv-more"><summary>ℹ️ Giải thích thêm</summary><div class="cv-gb">${data.b}</div></details>` : `<div class="cv-gb">${data.b}</div>`}${data.extra}${data.acts ? `<div class="cv-acts">${data.acts}</div>` : ''}</div>${nav}`;
    ctx.ui.renderPins();
  };
}
