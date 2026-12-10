// Thanh chặng trên cùng, cụm nút Máy chiếu/Tua chậm/Loa/Chú giải, nút phủ trên cảnh 3D, điều khiển zoom và modal trợ giúp.
import {CAD} from './models.js';
import {COL} from './scene3d.js';
import {STEPS, CHANG, STEP_PINS, vn, esc} from './curriculum_steps.js';

export const btn = (id, label, cls = '', extra = '') => `<button class="cv-btn ${cls}" data-a="${id}" ${extra}>${label}</button>`;

export function createTopbarUI(ctx) {
  const {$, S, scene, sheet} = ctx;
  let tipHideT = 0;

  function showHoverTip(msg, cx, cy) {
    const el = $('hoverTip'); if (!el) return;
    if (!msg || !S.tipsOn) { el.classList.remove('on'); return; }
    el.textContent = msg; el.classList.add('on');
    const pad = 14, w = el.offsetWidth || 260, h = el.offsetHeight || 44;
    const x = Math.max(8, Math.min(innerWidth - w - 8, (cx || 0) + pad));
    const y = Math.max(8, Math.min(innerHeight - h - 8, (cy || 0) + pad));
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    clearTimeout(tipHideT);
    tipHideT = setTimeout(() => el.classList.remove('on'), 4500);
  }

  function openHelpModal() {
    $('helpCard').innerHTML = `<h3>❓ Sổ tay Chú giải &amp; Hướng dẫn nhanh (không lo rối!)</h3><div class="cv-hgrid">`
      + `<div class="cv-hbox"><h4>1. Bố cục 2 khung song hành</h4>• <b>Khung trái (① Cảnh 3D):</b> Vật thể đặt trong hộp <b style="color:${COL.front}">P₁ Đứng</b>, <b style="color:${COL.top}">P₂ Bằng</b>, <b style="color:${COL.side}">P₃ Cạnh</b>.<br>• <b>Khung phải (② Tờ giấy A4):</b> Bản vẽ kĩ thuật 2D tự sinh từ vật 3D.<br>• <b>Thanh vàng "👉 LÀM NGAY":</b> Chỉ đúng 1 thao tác cần làm.</div>`
      + `<div class="cv-hbox"><h4>2. Ý nghĩa các loại nét vẽ TCVN</h4>• <b>━━━ Nét liền đậm:</b> Cạnh thấy trực tiếp.<br>• <b>┅┅┅ Nét đứt mảnh:</b> Cạnh/lỗ bị che khuất.<br>• <b>─·─ Gạch chấm mảnh:</b> Đường tâm lỗ, trục đối xứng.<br>• <b>╱╱╱ Gạch 45°:</b> Phần đặc chạm dao cắt.</div>`
      + `<div class="cv-hbox"><h4>3. Thao tác chuột &amp; phím tắt</h4>• <b>Xoay 3D:</b> Kéo chuột trái; lăn chuột để thu phóng.<br>• <b>Vẽ trên lưới:</b> Kéo từ chấm sang chấm.<br>• <b>Phím M:</b> Chế độ Máy chiếu · <b>Phím G:</b> Sân khấu 3D.</div>`
      + `<div class="cv-hbox"><h4>4. Đi tắt tới tính năng cần</h4><div class="cv-acts" style="margin-top:4px">`
      + `<button class="cv-tg on" data-a="goStep:nhap3d">📂 Gửi file 3D</button><button class="cv-tg on" data-a="goStep:suyluan">📷 Quét ảnh → 3D</button>`
      + `<button class="cv-tg on" data-a="goStep:phoi">⚙️ Xưởng phôi thép</button><button class="cv-tg on" data-a="goStep:kichthuoc">📏 Sửa kích thước</button>`
      + `<button class="cv-tg on" data-a="goStep:in3d">🔥 Đầu in 3D</button><button class="cv-tg on" data-a="goStep:taode">🖨️ Tạo đề PDF + QR</button>`
      + `</div></div></div>`
      + `<div class="cv-acts" style="justify-content:flex-end">${btn('toggleEco', S.lowSpec ? '⚡ Đang bật Máy yếu (Nhẹ)' : '⚡ Bật Chế độ Máy yếu', S.lowSpec ? 'done' : '')}${btn('closeHelp', 'Đã hiểu · Đóng bảng này', 'pri')}</div>`;
    $('helpModal').classList.add('on');
  }

  function renderPins() {
    const st = STEPS[S.step], info = STEP_PINS[st.id] || {p3d: 'Kéo để xoay · Lăn chuột thu phóng', p2d: 'Bản vẽ 3 hình chiếu vuông góc'};
    const p3 = $('pin3d'), p2 = $('pin2d');
    if (p3) { p3.style.display = S.tipsOn ? 'inline-flex' : 'none'; p3.innerHTML = `<i>1</i><span>${esc(info.p3d)}</span>`; }
    if (p2) { p2.style.display = S.tipsOn ? 'inline-flex' : 'none'; p2.innerHTML = `<i>2</i><span>${esc(info.p2d)}</span>`; }
  }

  function renderZoomCtl() {
    const zb = (a, ico, tip, on = '') => `<button class="cv-zb ${on}" data-a="${a}" data-tip="${tip}" aria-label="${tip}">${ico}</button>`;
    const z3 = $('zc3d'), zA = $('zcA4');
    if (z3) {
      z3.innerHTML = zb('z3:in', '＋', 'Phóng to cảnh 3D (hoặc lăn chuột)') + zb('z3:out', '－', 'Thu nhỏ cảnh 3D')
        + zb('z3:fit', '⟲', 'Về khung nhìn vừa vặn ban đầu')
        + zb('z3:pan', '✋', 'Bật/tắt kéo để dịch cảnh (hoặc giữ chuột giữa / Alt)', S.pan3d ? 'on' : '')
        + zb(`layout:${S.layout === '3d' ? 'both' : '3d'}`, S.layout === '3d' ? '⤡' : '⛶', S.layout === '3d' ? 'Thu nhỏ về bố cục cả hai (Esc)' : 'Phóng cảnh 3D ra cả màn hình');
    }
    if (zA) {
      zA.innerHTML = zb('sz:in', '＋', 'Phóng to tờ A4 (hoặc lăn chuột, chụm 2 ngón)')
        + `<div class="cv-zlab" id="zlabA4">${Math.round(sheet.zoom * 100)}%</div>`
        + zb('sz:out', '－', 'Thu nhỏ tờ A4')
        + zb('sz:fit', '⟲', 'Về vừa khung (hoặc bấm đúp vào tờ giấy)')
        + zb(`layout:${S.layout === 'a4' ? 'both' : 'a4'}`, S.layout === 'a4' ? '⤡' : '⛶', S.layout === 'a4' ? 'Thu nhỏ về bố cục cả hai (Esc)' : 'Phóng tờ A4 ra cả màn hình');
    }
  }

  const applyLayoutClass = () => { const el = $('cv'); el.classList.toggle('l-3d', S.layout === '3d'); el.classList.toggle('l-a4', S.layout === 'a4'); };
  const setLayout = (k) => { S.layout = k; try { localStorage.setItem('cvg:layout', k); } catch {} applyLayoutClass(); renderTabs(); renderZoomCtl(); scene.dirty(); };

  function renderTabs() {
    const c = STEPS[S.step].c, done = (k) => STEPS.filter((s) => s.c === k).every((s) => S.visited.has(STEPS.indexOf(s)));
    const nDone = ctx.CHALLENGES.filter((x) => S.prog[x.id]).length;
    const bLay = (k, n, tip) => `<button class="${S.layout === k ? 'on' : ''}" data-a="layout:${k}" data-tip="${tip}">${n}</button>`;
    const seg = `<span class="cv-seg" role="group" aria-label="Bố cục màn hình">${bLay('3d', '3D', 'Phóng cảnh 3D')}${bLay('both', '3D + A4', 'Xem cả 3D và A4')}${bLay('a4', 'A4', 'Phóng tờ A4')}</span>`;
    $('vlTabs').innerHTML = CHANG.map((n, k) => `<button class="cv-tab ${k === c ? 'on' : ''} ${done(k) && k < 3 ? 'done' : ''}" data-tab="${k}" data-tip="Chuyển tới Chặng ${k + 1}: ${esc(n)}"><b>${done(k) && k < 3 && k !== c ? '✓' : k + 1}</b><span>${n}</span></button>`).join('')
      + `<div class="cv-tools vl-tools">${seg}`
      + (nDone ? `<div class="cv-prog" data-tip="Số thử thách đã qua (${nDone}/12)"><span>${nDone}/12</span><i><s style="width:${(nDone / 12) * 100}%"></s></i></div>` : '')
      + `<button class="cv-util vl-util ${S.speed < 1 ? 'on' : ''}" data-a="cycleSpeed" data-tip="Tua chậm hoạt ảnh Đèn chiếu, Mở hộp 90° & Đầu in 3D (1× → 0,5× → 0,25×)">⏱<span class="lbl"> ×${vn(S.speed, 2)}</span></button>`
      + `<button class="cv-util vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn" data-a="toggleSound" data-tip="Bật/tắt âm thanh mô phỏng">${S.soundOn ? '🔊<span class="lbl"> Loa</span>' : '🔇<span class="lbl"> Tắt</span>'}</button>`
      + `<button class="cv-util vl-util ${S.tipsOn ? 'on' : ''}" data-a="toggleTips" data-tip="Bật/tắt chỉ dẫn & chú thích nổi">💡<span class="lbl"> Gợi ý${S.tipsOn ? ': Bật' : ': Tắt'}</span></button>`
      + `<button class="cv-util vl-util eco ${S.lowSpec ? 'on' : ''}" data-a="toggleEco" data-tip="Chế độ nhẹ cho máy cấu hình yếu">⚡<span class="lbl"> Máy yếu${S.lowSpec ? ': Bật' : ''}</span></button>`
      + `<button class="cv-util vl-util help" id="helpBtn" data-a="showHelp" data-tip="Mở bảng giải thích ký hiệu & lối tắt nhanh">❓<span class="lbl"> Chú giải</span></button>`
      + `</div>`;
  }

  function renderOverlay() {
    const st = STEPS[S.step];
    const views = [
      ['hero', 'Toàn cảnh', '', 'Góc nhìn xiên thấy rõ cả P₁, P₂, P₃'],
      ['front', 'A · Đứng', COL.front, 'Nhìn thẳng từ trước tới vuông góc P₁'],
      ['top', 'B · Bằng', COL.top, 'Nhìn thẳng từ trên xuống vuông góc P₂'],
      ['side', 'C · Cạnh', COL.side, 'Nhìn thẳng từ trái sang vuông góc P₃'],
    ];
    $('ovL').innerHTML = views.map(([k, n, dot, tip]) => `<button class="cv-chip" data-view="${k}" data-tip="${tip}">${dot ? `<span class="dot" style="background:${dot}"></span>` : ''}${n}</button>`).join('')
      + `<button class="cv-chip ${S.unfoldGoal > 45 ? 'on' : ''}" data-a="unfold" data-tip="Mở phẳng P₂ xuống 90° và P₃ sang phải 90°">${S.unfoldGoal > 45 ? 'Gập hộp' : 'Mở 90°'}</button>`;
    const r = [];
    if (st.c <= 1 || st.id === 'trucdo' || st.id === 'daocat' || st.id === 'in3d' || st.id === 'tongket') {
      r.push(...CAD.map((m) => `<button class="cv-chip ${S.cadId === m.id ? 'on' : ''}" data-model="${m.id}" data-tip="Đổi vật mẫu: ${esc(m.name)} (${m.size.join('×')} mm)">${m.short}</button>`));
    }
    r.push(`<button class="cv-chip ${S.xray > 0.3 ? 'on' : ''}" data-a="xray" data-tip="Làm mờ vỏ vật để nhìn xuyên lỗ khuất">Xuyên</button>`);
    r.push(`<button class="cv-chip ${S.labels3dOn ? 'on' : ''}" data-a="toggleLabels3d" data-tip="Hiện/ẩn nhãn gióng giải phẫu 3D">🏷️ Nhãn</button>`);
    if (st.c <= 1 || st.id === 'xuong' || st.id === 'nhap3d') {
      r.push(`<button class="cv-chip ${S.rays ? 'on' : ''}" data-a="rays" data-tip="Hiện/ẩn tia chiếu vuông góc">Tia</button>`);
    }
    $('ovR').innerHTML = r.join('');
    renderZoomCtl(); renderPins();
  }

  function renderPaperHead() {
    const st = STEPS[S.step], tg = (k, n, on, tip) => `<button class="cv-tg ${on ? 'on' : ''}" data-tg="${k}" data-tip="${tip}">${n}</button>`, h = [];
    if (!['suyluan', 'kichthuoc', 'in3d'].includes(st.id) && (st.id !== 'thuthach' || S.chs?.c.type !== 'draw')) {
      h.push(tg('dims', 'Kích thước', S.dims, 'Hiện/ẩn kích thước bao Dài, Rộng, Cao (mm)'), tg('guides', 'Gióng · 45°', S.guides, 'Hiện đường phân giác 45° & đường gióng đỉnh'));
    }
    if (st.c <= 2 || st.id === 'nhap3d' || st.id === 'taode' || st.id === 'trucdo') h.push(tg('hidden', 'Nét khuất', S.hidden, 'Hiện/ẩn nét đứt khuất'));
    if (['hop', 'chieu', 'trai', 'huong', 'lienket', 'giong', 'khuat', 'xuong', 'phoi', 'taode', 'tongket'].includes(st.id)) h.push(tg('axoOn', 'Trục đo', S.axoOn, 'Đính kèm Hình chiếu trục đo ở góc phải dưới'));
    if (S.axoOn || st.id === 'trucdo') {
      h.push(`<button class="cv-tg ${S.axoMode === 'iso' ? 'on' : ''}" data-a="axoM:iso" data-tip="Vuông góc đều 120° (p=q=r=1)">120° Đều</button>`);
      h.push(`<button class="cv-tg ${S.axoMode === 'cab' ? 'on' : ''}" data-a="axoM:cab" data-tip="Xiên góc cân (q=0,5)">Xiên q=0,5</button>`);
    }
    const qrBtn = `<button class="cv-tg on" data-a="showQR" data-tip="Mở mã QR lớn quét trên điện thoại">📱 Mã QR</button>`;
    const infoP = STEP_PINS[st.id];
    const titleP = S.tipsOn && infoP ? `<span class="cv-pinh"><i>2</i><span>${esc(infoP.p2d)}</span></span>` : '<h3>Bản vẽ kĩ thuật · A4</h3>';
    $('ph').innerHTML = titleP + (h.length ? `<button class="cv-tg ${S.viewMenu ? 'on' : ''}" data-a="viewMenu" data-tip="Chọn lớp hiển thị trên bản vẽ">🎛️ Hiển thị ▾</button>` : '') + qrBtn
      + (S.viewMenu && h.length ? `<div class="cv-vmenu"><h5>Lớp hiển thị trên bản vẽ</h5>${h.join('')}</div>` : '');
  }

  return {showHoverTip, openHelpModal, renderPins, renderZoomCtl, applyLayoutClass, setLayout, renderTabs, renderOverlay, renderPaperHead};
}
