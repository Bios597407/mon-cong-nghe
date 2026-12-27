// Nội dung bảng hướng dẫn cho 10 bước đầu: Khám phá, Đọc bản vẽ, Xưởng khối, Phôi thép & Thử thách.
import {frontScore} from './projector.js';
import {PRESET_JOBS, opLabel} from './machining.js';
import {CAD_BY_ID, SAMPLES, VIEW_NAME} from './models.js';
import {VK, STEPS, CHANG, vn, esc} from './curriculum_steps.js';
import {COL} from './scene3d.js';
import {prepOf, bestCache} from './state.js';
import {btn} from './topbar_ui.js';
import {MACH_OPS_CATALOG} from './labs_mach_dim.js';

export function buildBasicGuide(ctx) {
  const {S} = ctx, st = STEPS[S.step], m = CAD_BY_ID[S.cadId];
  const k = `Chặng ${st.c + 1} · ${CHANG[st.c]}`, t = st.t;
  let b = '', acts = '', extra = '';

  if (st.id === 'hop') {
    b = `Theo TCVN (<b>góc chiếu thứ nhất</b>), vật đặt giữa người nhìn và ba mặt phẳng: <b style="color:${COL.front}">P₁ phía sau</b>, <b style="color:${COL.top}">P₂ phía dưới</b>, <b style="color:${COL.side}">P₃ bên phải</b>. Tờ A4 bên phải đang hiện phác thảo mờ vị trí dự kiến.`;
    extra = `<div class="cv-note"><b>${esc(m.name)}</b> · ${m.size.join(' × ')} mm. ${esc(m.desc)}</div>`;
    acts = btn('next', 'Bật đèn chiếu →', 'pri');
  } else if (st.id === 'chieu') {
    const n = VK.filter((v) => S.shone[v]).length;
    b = 'Bấm từng đèn. Tia chiếu <b>song song nhau và vuông góc</b> với mặt phẳng, mang hình dạng vật lên mặt phẳng đó. Có thể bấm <b>⏱ Tua chậm</b> để quan sát chậm đường đi của tia.';
    acts = VK.map((v) => btn(`shine:${v}`, `<span class="dot" style="background:${COL[v]}"></span>Đèn ${ctx.DIR[v]}${S.shone[v] ? ' ✓' : ''}`, S.shone[v] ? 'done' : '')).join('')
      + btn('cycleSpeed', `⏱ Tua chậm ×${vn(S.speed, 2)}`, S.speed < 1 ? 'on' : '');
    extra = n === 3 ? '<div class="cv-note ok">Đủ ba hình chiếu. Nhưng chúng đang nằm trên ba mặt phẳng vuông góc nhau. Bước sau: trải phẳng.</div>'
      : `<div class="cv-note">Đã chiếu ${n}/3 hướng.${S.shone.front ? ' Hình chiếu đứng cho biết <b>dài và cao</b>.' : ''}${S.shone.top ? ' Hình chiếu bằng cho biết <b>dài và rộng</b>.' : ''}${S.shone.side ? ' Hình chiếu cạnh cho biết <b>rộng và cao</b>.' : ''}</div>`;
    if (n === 3) acts += btn('next', 'Trải phẳng →', 'pri');
  } else if (st.id === 'trai') {
    b = `Cầm <b>tay nắm đen</b> ở mép P₂ kéo xuống, mép P₃ kéo sang phải (hoặc bấm nút). P₂ quay <b>90° quanh trục Ox</b>, P₃ quay <b>90° quanh trục Oz</b>; P₁ đứng yên.`;
    const done = S.unfold > 88;
    extra = `<div class="cv-meter">Góc mở <i><s style="width:${(S.unfold / 90) * 100}%;background:${done ? '#16a34a' : '#16181d'}"></s></i> <b>${vn(S.unfold)}°</b></div>`
      + (done ? '<div class="cv-note ok">Ba hình chiếu nằm chung một mặt phẳng: <b>bằng ở dưới đứng, cạnh ở bên phải đứng</b>.</div>' : '');
    acts = btn('unfold', S.unfoldGoal > 45 ? 'Gập lại' : 'Trải phẳng giúp em', '') + btn('cycleSpeed', `⏱ Tua chậm ×${vn(S.speed, 2)}`, S.speed < 1 ? 'on' : '') + btn('view:flat', 'Nhìn thẳng bản vẽ') + (done ? btn('next', 'Tiếp →', 'pri') : '');
  } else if (st.id === 'huong') {
    const sc = frontScore(prepOf(S.cadId), S.R), bc = bestCache[S.cadId];
    const pct = bc ? Math.max(0, Math.min(1, (sc.score - bc.best * 0.4) / (bc.best * 0.6))) : null;
    b = 'Hình chiếu đứng là hình quan trọng nhất: nên cho thấy <b>nhiều đặc điểm nhất</b> và <b>ít nét khuất nhất</b>.';
    extra = `<div class="cv-meter">Độ rõ của hình chiếu đứng <i><s style="width:${pct === null ? 0 : pct * 100}%;background:${pct > 0.95 ? '#16a34a' : pct > 0.6 ? '#f59e0b' : '#dc2626'}"></s></i> <b>${pct === null ? 'đang tính…' : vn(pct * 100) + ' %'}</b></div>`
      + `<div class="cv-note">Nét thấy ${vn(sc.v)} mm · nét khuất ${vn(sc.h)} mm · hình bao khác hình chữ nhật ${vn(sc.kh * 100)} %.${pct !== null && pct > 0.95 ? ' <b>Đây là hướng chiếu chính tốt.</b>' : ''}</div>`;
    acts = btn('rotY', '↻ Xoay quanh trục đứng') + btn('rotX', '⤵ Lật về phía trước') + btn('bestR', 'Về tư thế tốt nhất') + btn('next', 'Sang chặng 2 →', 'pri');
  } else if (st.id === 'lienket') {
    b = 'Rê chuột hoặc chạm vào <b>một nét trên bản vẽ</b>: cạnh tạo ra nét đó sáng lên trên vật 3D và trên cả ba hình chiếu.';
    extra = S.sel ? `<div class="cv-note"><b>${S.sel.kind}</b> · xuất hiện trên ${S.sel.lines.map((x) => VIEW_NAME[x.v]).filter((x, i, a) => a.indexOf(x) === i).join(', ')}. ${S.sel.tip}</div>`
      : '<div class="cv-note">Thử chạm vào một nét đứt: nó là cạnh nằm sau, bị che khi nhìn theo hướng chiếu.</div>';
    acts = btn('next', 'Tiếp →', 'pri');
  } else if (st.id === 'giong') {
    const bb = S.bb, L = bb.max[0] - bb.min[0], H = bb.max[1] - bb.min[1], W = bb.max[2] - bb.min[2];
    b = 'Đưa con trỏ tới <b>một đỉnh</b> trên bản vẽ: đường gióng cam chạy qua cả ba hình chiếu qua <b>đường 45°</b>.';
    extra = `<div class="cv-note"><b>Dài ${vn(L)} mm</b>: đứng = bằng · <b>Cao ${vn(H)} mm</b>: đứng = cạnh · <b>Rộng ${vn(W)} mm</b>: bằng = cạnh (qua 45°)</div>`;
    acts = btn('next', 'Tiếp →', 'pri');
  } else if (st.id === 'khuat') {
    const q = S.quiz;
    b = 'Một nét đứt đang <b>nhấp nháy cam</b> trên bản vẽ. Chạm vào chỗ trên vật 3D tạo ra nét đó.';
    if (q && q.done) extra = `<div class="cv-note ok">Xong! Đúng ${q.score}/${q.list.length} câu ngay lần đầu.</div>`;
    else if (q) extra = `<div class="cv-note ${q.msg?.k || ''}">Câu ${q.i + 1}/${q.list.length} · nét đứt trên <b>${VIEW_NAME[q.list[q.i].v]}</b>. ${q.msg?.t || ''}</div>`;
    acts = btn('quizNew', 'Đổi câu khác') + (q && q.done ? btn('next', 'Sang Xưởng khối →', 'pri') : btn('quizHint', 'Gợi ý'));
  } else if (st.id === 'xuong') {
    b = 'Chạm lên <b>bàn kính</b> để đặt khối (hoặc mặt khối để chồng thêm). Mỗi khối cạnh 20 mm.';
    acts = btn('tool:add', 'Thêm khối', S.tool === 'add' ? 'on' : '') + btn('tool:remove', 'Gỡ khối', S.tool === 'remove' ? 'on' : '') + btn('undo', 'Hoàn tác', '', S.undo.length ? '' : 'disabled') + btn('clear', 'Xoá hết') + btn('next', 'Sang Xưởng Phôi thép →', 'pri');
    extra = `<div class="cv-note">${S.cells.size} khối · <span class="cv-kbd">Shift</span> + chạm gỡ nhanh · <span class="cv-kbd">Z</span> hoàn tác</div><div class="cv-acts">${SAMPLES.map((s) => btn(`sample:${s.id}`, s.name)).join('')}</div>`;
  } else if (st.id === 'phoi') {
    b = 'Bắt đầu từ <b>phôi thép 100 × 60 × 68 mm</b>, bật/tắt từng <b>nguyên công</b> và quan sát <b>lỗ tịt dừng nét đứt ở đáy</b> + đường tâm.';
    extra = `<div class="cv-ops">${MACH_OPS_CATALOG.map((it) => `<button class="cv-op ${ctx.md.hasMachOp(it.uid) ? 'on' : ''}" data-a="machOp:${it.uid}">${ctx.md.hasMachOp(it.uid) ? '✓ ' : '+ '}${esc(it.label)}</button>`).join('')}</div>`
      + `<div class="cv-note">Đang thực hiện <b>${S.mach.ops.length} nguyên công</b>: ${S.mach.ops.length ? S.mach.ops.map(opLabel).map(esc).join(' → ') : 'Phôi nguyên bản'}.</div>`;
    acts = PRESET_JOBS.map((jb) => btn(`machPre:${jb.id}`, jb.name, S.mach.presetId === jb.id ? 'on' : '')).join('') + btn('exportStl', '💾 Xuất chi tiết (.stl)') + btn('machToSlice', '🔥 Đưa sang Cắt lớp In 3D') + btn('next', 'Sang Thử thách →', 'pri');
  } else if (st.id === 'thuthach') return ctx.chal.challengeGuide();
  return {k, t, b, acts, extra};
}
