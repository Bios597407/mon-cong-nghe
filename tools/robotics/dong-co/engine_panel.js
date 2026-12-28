import {E, STROKES, strokeIdx, vol, pressure} from './kin.js';
import {UNITS} from './cum.js';
import {CAP, makeLiveRows} from './lecture_data.js';

export const SHELL_HTML = `<div class="vl"><header class="vl-top" id="vlTabs"></header><main class="vl-main"><section class="vl-stage" id="vlStage"><canvas id="cv"></canvas></section><aside class="vl-paper" id="vlPaper"><section class="vl-guide" id="vlGuide"></section><section class="vl-pbody" id="vlBody"></section></aside></main></div><div class="vl-help-ov" id="helpOv"><div class="vl-help-box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong>Hướng dẫn thao tác nhanh</strong><button class="vl-pbtn" id="helpClose">Đóng</button></div><p style="margin:0 0 8px;font-size:13px;color:#334155">• Kéo chuột trái để xoay 360°; nắm trục khuỷu hoặc thanh truyền rồi xoay tay để tự quay máy; cuộn chuột để phóng to/thu nhỏ; giữ chuột phải hoặc Shift để dịch khung.<br>• Bấm trực tiếp vào Bugi, Xupap, Pít-tông, Thanh truyền, Trục khuỷu, Xích cam để xem thông số.<br>• Phím tắt: <b>Space</b> chạy/tạm dừng · <b>1–4</b> tới từng kì · <b>M</b> Máy chiếu · <b>G</b> Sân khấu 3D.</p></div></div>`;

export function buildPV(psi, eps, spark, vn, knock = false) {
  const pts = [];
  let maxP = 1;
  for (let a = 0; a <= 720; a += a >= 340 && a < 440 ? 2 : 6) {
    const p = pressure(a, {eps, spark, knock});
    if (p > maxP) maxP = p;
    pts.push([vol(a, eps), p]);
  }
  const mapX = (v) => 12 + ((v - 1) / (eps - 1)) * 166;
  const mapY = (p) => 112 - (p / maxP) * 92;
  return {
    d: pts.map(([v, p], i) => `${i ? 'L' : 'M'}${mapX(v).toFixed(1)},${mapY(p).toFixed(1)}`).join(''),
    cx: mapX(vol(psi, eps)),
    cy: mapY(pressure(psi, {eps, spark, knock})),
    peak: `p_max ${vn(maxP, 0)} bar`,
  };
}

// nhin: góc máy; dat: trạng thái máy lúc vào bước; bang: thẻ mở ở bảng bên phải
export const BUOC = [
  {nhin: 'whole', dat: {mode: 'cut', play: true}, bang: 'cockpit'},
  {nhin: 'hanhtrinh', dat: {mode: 'cut', play: false, psi: 25}, bang: 'cockpit'},
  {nhin: 'xich', dat: {mode: 'glass', play: true}, bang: 'cockpit'},
  {nhin: 'pha', dat: {mode: 'cut', play: true}, bang: 'cockpit'},
  {nhin: 'whole', dat: {mode: 'cut', play: true}, bang: 'systems'},
  {nhin: 'whole', dat: {mode: 'cut', play: true}, bang: 'quiz_a4'},
];

export const ENGINE_STEPS = [
  {t: 'Bước 1 · Toàn cảnh & cấu tạo', d: 'Xoay mô hình 3D, nhận diện 2 cơ cấu (trục khuỷu–thanh truyền, phân phối khí) và 5 hệ thống phụ trợ trên Wave Alpha 110.', ask: null},
  {t: 'Bước 2 · Điểm chết & 4 kì', d: 'Nắm trục khuỷu xoay tay, bấm nút chọn kì hoặc kéo thanh góc ψ để thấy pít-tông đi giữa ĐCT và ĐCD; mỗi hành trình trục khuỷu quay đúng 180°.',
    ask: {q: 'Pít-tông đi từ ĐCT xuống ĐCD hết bao nhiêu độ quay trục khuỷu?', o: ['90°', '180°', '360°'], a: 1, msg: 'Đúng! Mỗi hành trình dài S = 2r ứng với nửa vòng (180°) trục khuỷu.'}},
  {t: 'Bước 3 · Kì 3 sinh công & tỉ số truyền 2:1', d: 'Nhìn từ phía sau máy vào bộ xích cam 2:1: trục khuỷu quay 720° (2 vòng) thì trục cam quay 360° (1 vòng). Trong bốn kì, chỉ kì 3 cháy – dãn nở sinh công.',
    ask: {q: 'Vì sao trục cam chỉ quay với tốc độ bằng 1/2 trục khuỷu?', o: ['Mỗi chu trình 4 kì dài 720° nhưng mỗi xupap chỉ mở 1 lần', 'Để tăng áp suất nén gấp đôi', 'Để bánh đà nhẹ hơn'], a: 0, msg: 'Chính xác! Chu trình 4 kì = 2 vòng khuỷu (720°), 1 vòng cam (360°).'}},
  {t: 'Bước 4 · Pha phối khí thực tế & kích nổ', d: 'Bật "Pha thực tế" ở thanh dưới mô hình để thấy xupap mở sớm – đóng muộn; bật "Kích nổ" hoặc tăng ε để quan sát phần hoà khí chưa cháy tự bốc cháy, gây va đập hại máy.',
    ask: {q: 'Nếu bugi không đánh lửa, hoặc nếu có kích nổ, thì chu trình bị ảnh hưởng thế nào?', o: ['Áp suất giảm bằng 0', 'Không đánh lửa thì mất công sinh ra; kích nổ thì áp suất va đập, hại pít-tông', 'Tốc độ tăng gấp đôi'], a: 1, msg: 'Chuẩn! Mất tia lửa thì hoà khí không cháy, không sinh công. Kích nổ là phần hoà khí ở xa bugi tự bốc cháy gần như cùng lúc, sinh sóng áp suất va đập vào đầu pít-tông.'}},
  {t: 'Bước 5 · 2 cơ cấu, 5 hệ thống & lắp ráp', d: 'Bấm từng thẻ ở bảng "Cơ cấu & Hệ thống" để chỉ hiện riêng phần đó, rồi bấm "Lắp ráp 15 cụm" ở thanh trên cùng để tự tay lắp động cơ.', ask: null},
  {t: 'Bước 6 · Kiểm tra nhanh cuối bài', d: 'Học sinh trả lời nhanh ngay trên bảng "Câu hỏi & In A4", hoặc in phiếu học tập.', ask: null},
];

export const ENGINE_SYS = [
  ['crank', 'Cơ cấu khuỷu–thanh truyền', 'Pít-tông, thanh truyền, trục khuỷu, bánh đà'],
  ['valve', 'Cơ cấu phân phối khí', 'Trục cam, xích cam 2:1, cò mổ, xupap'],
  ['fuel', 'Cung cấp nhiên liệu & khí', 'Bầu lọc gió, bộ chế hoà khí, cổ hút – xả'],
  ['ign', 'Hệ thống đánh lửa', 'Bô-bin, dây cao áp, bugi đánh lửa cuối kì nén'],
  ['cool', 'Hệ thống làm mát', 'Cánh tản nhiệt xi lanh & nắp máy bằng gió'],
  ['lube', 'Hệ thống bôi trơn', 'Mô hình minh hoạ vung té; xe thật có bơm dầu kết hợp vung té'],
  ['start', 'Hệ thống khởi động điện', 'Mô-tơ đề → bánh trung gian → vành đề. Máy nổ thì khớp một chiều nhả (số răng minh hoạ)'],
];

const SPECS = [['Động cơ', 'Xăng 4 kì, 1 xi lanh, làm mát gió'], ['Đường kính × Hành trình', '50,0 × 55,6 mm'], ['Dung tích công tác', '109,2 cm³'], ['Tỉ số truyền cam', '2 : 1 (xích cam)'], ['Công suất / Mô-men (Honda)', '6,12 kW @ 7500 · 8,44 N·m @ 5500']];
const TABS = [['cockpit', 'Buồng lái & Đồ thị'], ['systems', 'Cơ cấu & Hệ thống'], ['quiz_a4', 'Câu hỏi & In A4']];

export function renderTopBarHtml(S) {
  return `<div class="vl-brand"><span class="vl-dot"></span>Động cơ xăng 4 kì · Wave Alpha 110</div>
<div class="vl-tabs">${TABS.map(([id, lbl]) => `<button class="vl-tab" data-tab="${id}" aria-selected="${S.tab === id}">${lbl}</button>`).join('')}</div>
<div class="vl-tools">
  <button class="vl-util" data-act="asm" aria-pressed="false" title="Tự tháo lắp 15 cụm chi tiết của động cơ">Lắp ráp 15 cụm</button>
  <button class="vl-util" data-act="audio" aria-pressed="${S.audio}">${S.audio ? '🔊 Loa' : '🔇 Loa'}</button>
  <button class="vl-util" data-act="low" aria-pressed="${S.lowSpec}">Hiệu năng</button>
  <button class="vl-util" id="helpBtn" title="Hướng dẫn thao tác">?</button>
</div>`;
}

export function renderGuideHtml(S) {
  const st = ENGINE_STEPS[S.step] || ENGINE_STEPS[0];
  const dots = ENGINE_STEPS.map((_, i) => `<button class="vl-gdot ${i === S.step ? 'on' : S.doneSteps.has(i) ? 'ok' : ''}" data-step="${i}">${i + 1}</button>`).join('');
  const quiz = st.ask ? `<div class="vl-gquiz"><div class="vl-gq-q">${st.ask.q}</div><div class="vl-gq-opts">${st.ask.o.map((o, i) => `<button class="vl-gq-btn ${S.quizAns[S.step] === i ? (i === st.ask.a ? 'ok' : 'bad') : ''}" data-q="${i}">${o}</button>`).join('')}</div>${S.quizAns[S.step] === st.ask.a ? `<div class="vl-gmsg">${st.ask.msg}</div>` : S.quizAns[S.step] != null ? '<div class="vl-gmsg" style="color:#b91c1c">Chưa khớp — hãy quan sát lại 3D và thử chọn lại.</div>' : ''}</div>` : '';
  return `<div class="vl-ghead"><div class="vl-gsteps">${dots}</div><span style="font-size:12px;font-weight:700;color:#526074">${S.step + 1}/${ENGINE_STEPS.length}</span></div>
<h3 class="vl-gtitle">${st.t}</h3>
<p class="vl-gbody">${st.d}</p>
<div class="vl-play">
  <button id="pause" class="vl-pbtn ${S.play ? 'on' : 'pri'}" data-act="play" aria-label="Tạm dừng hoặc chạy">${S.play ? '❚❚ Dừng' : '▶ Chạy'}</button>
  <button class="vl-pbtn" data-act="prevK">◀ Kì trước</button>
  <button class="vl-pbtn" data-act="nextK">Kì sau ▶</button>
  <button class="vl-pbtn ${S.knock ? 'pri' : ''}" data-act="knock">${S.knock ? '⚡ Đang kích nổ' : '⚡ Kích nổ'}</button>
  <button class="vl-pbtn" data-act="reset">↺ Đặt lại</button>
</div>
${quiz}
<div class="vl-slgrid">
  <label class="vl-slrow"><span>Tay quay ψ</span><input id="slPsi" type="range" min="0" max="720" step="1" value="${Math.round(S.psi)}"><output id="outPsi">${Math.round(S.psi)}°</output></label>
  <label class="vl-slrow"><span>Tốc độ quay</span><input id="slRpm" type="range" min="10" max="120" step="5" value="${S.rpm}"><output id="outRpm">${S.rpm} vg/ph</output></label>
  <label class="vl-slrow"><span>Tỉ số nén ε</span><input id="slEps" type="range" min="6" max="13" step="0.2" value="${S.eps}"><output id="outEps">${S.eps.toFixed(1).replace('.', ',')}</output></label>
</div>`;
}

export function renderInspectorHtml(id, S, vn, vnInt) {
  const u = UNITS.find((x) => x.id === id);
  if (!u) return '<p style="margin:0;font-size:12.5px;color:#475569">Bấm trực tiếp vào Bugi, Xupap, Pít-tông, Thanh truyền, Trục khuỷu hoặc Xích cam trên sân khấu 3D để xem nhiệm vụ và thông số tức thời.</p>';
  const rows = (makeLiveRows(S, vn, vnInt)[id] || []).map(([k, v]) => `<div class="eng-row"><span>${k}</span><strong>${typeof v === 'function' ? v() : v}</strong></div>`).join('');
  return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px"><strong>${u.name}</strong>${u.sys ? `<button class="vl-pbtn" data-sys="${u.sys}">Chỉ hiện hệ này</button>` : ''}</div>
<div style="font-size:12px;color:#475569;margin-bottom:6px">${u.k} · ${u.b}</div>
<div class="eng-rows">${rows}</div>`;
}

export function renderPaperShellHtml(S, vn, vnInt) {
  if (S.tab === 'systems') {
    const cards = ENGINE_SYS.map(([k, t, n]) => `<button class="eng-sysbtn ${S.sys === k ? 'on' : ''}" data-sys="${S.sys === k ? '' : k}"><strong>${t}</strong><span>${n}</span></button>`).join('');
    const cur = ENGINE_SYS.find(([k]) => k === S.sys);
    const rows = SPECS.map(([k, v]) => `<div class="eng-row"><span>${k}</span><strong>${v}</strong></div>`).join('');
    return `<div class="eng-card"><div class="eng-ctitle"><span>2 cơ cấu và 5 hệ thống</span>${S.sys ? '<button class="vl-pbtn" data-sys="">Hiện cả máy</button>' : ''}</div><div class="eng-sysgrid">${cards}</div>${cur ? `<p style="margin:7px 0 0;font-size:12.5px;color:#0f172a"><strong>${cur[1]}:</strong> ${cur[2]}.</p>` : ''}</div>
<div class="eng-card"><div class="eng-ctitle"><span>Thông số chuẩn Wave Alpha 110</span></div><div class="eng-rows">${rows}</div></div>`;
  }
  if (S.tab === 'quiz_a4') {
    const qs = CAP.filter((c) => c.ask).map((c, qi) => `<div class="eng-qitem ${S.a4Open.has(qi) ? 'open' : ''}"><h4>${qi + 1}. ${c.ask.q}</h4><p>${c.k}</p><div class="vl-gq-opts">${c.ask.o.map((o, oi) => `<button class="vl-gq-btn" data-qa="${qi}:${oi}:${c.ask.a}">${o}</button>`).join('')}</div><div class="eng-qans">Đáp án đúng: ${c.ask.e}<br>${c.e}</div></div>`).join('');
    return `<div class="eng-card"><div class="eng-ctitle"><span>Phiếu trắc nghiệm nhanh & In A4</span><button class="vl-pbtn pri" data-act="print">🖨 In phiếu A4</button></div><p class="eng-ten">Họ và tên: ……………………………………………… Lớp: ……………… Ngày: ………………</p>${qs}</div>`;
  }
  return `<div class="eng-card">
  <div class="eng-ctitle"><span>Đĩa 4 kì & Trạng thái</span><span id="hudStroke" style="color:#e3562a">${STROKES[strokeIdx(S.psi)].t}</span></div>
  <div class="eng-cockpit">
    <svg id="svgWheel" class="eng-svg" viewBox="0 0 144 144" width="144" height="144" aria-label="Đĩa 4 kì 720 độ"></svg>
    <div class="eng-kpis">
      <div class="eng-kpi"><span>Góc khuỷu ψ</span><strong id="hudAng">0°</strong></div>
      <div class="eng-kpi"><span>Xupap nạp / thải</span><strong id="hudValves">Đóng / Đóng</strong></div>
      <div class="eng-kpi"><span>Đánh lửa bugi</span><strong id="hudSpk">Đang chờ</strong></div>
      <div class="eng-kpi"><span>Công chu trình W</span><strong id="hudW">0 J</strong></div>
      <div class="eng-kpi"><span>Công suất · p_tb</span><strong id="hudPow">0 kW</strong></div>
      <div class="eng-kpi"><span>Hiệu suất lí tưởng η</span><strong id="hudEta">${Math.round((1 - 1 / Math.pow(S.eps, 0.4)) * 100)} %</strong></div>
    </div>
  </div>
</div>
<div class="eng-charts">
  <div class="eng-card"><div class="eng-ctitle"><span>Giản đồ công p–V</span></div><svg id="svgPV" class="eng-svg" viewBox="0 0 190 126" aria-label="Giản đồ p-V"></svg></div>
  <div class="eng-card"><div class="eng-ctitle"><span>Nâng xupap & Áp suất</span></div><svg id="svgVP" class="eng-svg" viewBox="0 0 190 126" aria-label="Biểu đồ nâng xupap và áp suất"></svg></div>
</div>
<div class="eng-card"><div class="eng-ctitle"><span>Soi chi tiết trên mô hình 3D</span></div><div id="engInspBody">${renderInspectorHtml(S.insp, S, vn, vnInt)}</div></div>`;
}
