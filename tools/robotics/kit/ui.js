// Bảng điều khiển 1600 × 900 dùng chung: tiêu đề, khung số, thanh đo, biểu đồ chạy theo thời gian, nút, thanh trượt,
// nhãn có đường dẫn vào chi tiết, con trỏ của chuyến tham quan và khung lời giảng. Phong cách theo teardown (MIT).
// Giao diện nhà Bộ môn Công nghệ: nền trắng, khung trắng bo 14 px, Be Vietnam Pro, cam chỉ dành cho dữ liệu và bộ phận đang làm việc.
export const C = {ink: '#1D1B16', mute: '#626773', faint: '#d5d8de', line: '#e7e9ed', panel: '#ffffff', chart: '#f7f8fa', track: '#e9ebef', track2: '#e3e6ea', sub: '#626773', dot: '#1D1B16',
  or: '#e3562a', green: '#2fa36b', blue: '#3c79a8', violet: '#7a5ab8', gold: '#c99a2e'};
const HOUSE_CSS = `
:is(#app,.dk-card),:is(#app,.dk-card) .ph,:is(#app,.dk-card) .sm,:is(#app,.dk-card) .bt,:is(#app,.dk-card) .call b,:is(#app,.dk-card) .cap,:is(#app,.dk-card) .cap .k{font-family:'Be Vietnam Pro',system-ui,sans-serif!important}
:is(#app,.dk-card) .cp{background:#fff;border:0;border-radius:14px;box-shadow:0 0 0 .5px rgba(16,24,40,.07),0 8px 24px -14px rgba(16,24,40,.22)}
:is(#app,.dk-card) .ph{font-weight:600;font-size:13px;color:#1D1B16}
:is(#app,.dk-card) .ph i{width:6px;height:6px;border-radius:50%;background:#1D1B16}
:is(#app,.dk-card) .pn{color:#9aa0aa}
:is(#app,.dk-card) .sm{color:#626773}
:is(#app,.dk-card) .bt{box-sizing:border-box;height:26px;padding:0 11.5px;border:1px solid #d5d9e0;border-radius:999px;background:#fff;color:#1D1B16;font-weight:600;font-size:11.8px}
:is(#app,.dk-card) .bt::after{content:'';position:absolute;inset:-6px -2px}
:is(#app,.dk-card) .bt.on{background:#1D1B16;border-color:#1D1B16;color:#fff}
:is(#app,.dk-card) .call{background:rgba(255,255,255,.94);border-radius:8px;padding:3px 8px 4px;box-shadow:0 1px 3px rgba(16,24,40,.08),0 0 0 .5px rgba(16,24,40,.08)}
:is(#app,.dk-card) .call b{background:none;padding:0;box-shadow:none}
:is(#app,.dk-card) .call span{color:#626773;padding-left:11.5px}
:is(#app,.dk-card) .call b i{width:5px;height:5px;border-radius:50%;background:#1D1B16}
:is(#app,.dk-card) .cap .b{font-size:12px;line-height:1.45}
:is(#app,.dk-card) .cap .t{margin:2px 0 4px}
:is(#app,.dk-card) .cap .k{color:#5B6472;font-weight:600}
:is(#app,.dk-card) .cap .b{color:#454A55}
:is(#app,.dk-card) .cap .e{background:#f3f4f6;border-radius:6px;position:absolute;top:-3px;right:62px;margin:0;font-size:11.5px}
:is(#app,.dk-card) .cap .k{font-size:12.5px}
:is(#app,.dk-card) .cap .k:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#1D1B16;margin:0 8px 1px 0;vertical-align:middle}
:is(#app,.dk-card) .tourchip{border:0;border-radius:999px;background:rgba(255,255,255,.95);box-shadow:0 0 0 .5px rgba(16,24,40,.1),0 6px 16px -8px rgba(16,24,40,.3);color:#1D1B16;font-family:'Be Vietnam Pro',system-ui,sans-serif}
:is(#app,.dk-card) .alert{border-radius:999px;padding:4px 10px}
html[data-chieu] :is(#app,.dk-card) .cp{border:1.5px solid #64748b;box-shadow:none}
html[data-chieu] :is(#app,.dk-card) .sm{color:#1e293b!important;font-weight:600}
html[data-chieu] :is(#app,.dk-card) .bt{border-color:#64748b;color:#000}
html[data-chieu] :is(#app,.dk-card) .bt.on{background:#000;border-color:#000;color:#fff}
`;
const CSS = () => `
#app,.dk-card .in{font-family:var(--bg-font,system-ui,sans-serif);color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.ui{position:absolute;inset:0;pointer-events:none}
.mo{font-family:'JetBrains Mono',ui-monospace,monospace}
.cp{position:absolute;background:${C.panel};border:1px solid ${C.line};border-radius:6px;box-shadow:0 2px 10px rgba(16,24,40,.06)}
.ph{position:absolute;display:flex;align-items:center;gap:9px;font:700 12.5px var(--bg-font,system-ui,sans-serif);letter-spacing:0;white-space:nowrap}
.ph i{display:block;width:3px;height:13px;background:${C.or}}
.pn{position:absolute;font:500 11.5px 'JetBrains Mono',monospace;color:#9aa0aa;letter-spacing:0}
.sm{font:500 11.5px var(--bg-font,system-ui,sans-serif);letter-spacing:0;color:#626773;white-space:nowrap}
.v{font:600 12px 'JetBrains Mono',monospace;white-space:nowrap}
.bt{position:absolute;height:22px;padding:0 9px;display:flex;align-items:center;justify-content:center;border:1px solid ${C.faint};border-radius:4px;background:#fff;font:600 11.5px var(--bg-font,system-ui,sans-serif);letter-spacing:0;color:${C.ink};white-space:nowrap;transition:background .15s,color .15s}
.bt.on{background:${C.ink};color:#fff;border-color:${C.ink}}
.bt:focus-visible{outline:2px solid ${C.or};outline-offset:2px}
.bt.acc{background:#1D1B16;color:#fff;border-color:#1D1B16}
.call{position:absolute;white-space:nowrap;transition:opacity .25s}
.call b{display:flex;align-items:center;gap:6px;font:600 11.5px var(--bg-font,system-ui,sans-serif);letter-spacing:0;color:${C.ink};background:rgba(255,255,255,.9);padding:1px 4px;border-radius:2px}
.call b i{display:block;width:6px;height:6px;background:${C.or}}
.call span{display:block;font:500 11.5px 'JetBrains Mono',monospace;letter-spacing:0;color:#626773;margin-top:1px;padding-left:16px}
.cur{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
.ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid ${C.or};opacity:0;z-index:49}
.cap{position:absolute;transition:opacity .35s}
.cap .k{font:600 11.5px var(--bg-font,system-ui,sans-serif);letter-spacing:0;color:#5B6472}
.cap .t{font-size:15px;font-weight:700;margin:3px 0 5px;letter-spacing:-.1px}
.cap .b{font-size:12.5px;line-height:1.45;color:#454A55}
.cap .e{font:600 11.5px 'JetBrains Mono',monospace;color:${C.ink};background:#f3f4f6;border-radius:3px;padding:4px 7px;margin-top:6px;display:inline-block}
.alert{position:absolute;font:600 11.5px 'JetBrains Mono',monospace;letter-spacing:1.4px;color:#fff;background:#C2410C;padding:3px 8px;border-radius:3px;white-space:nowrap;transition:opacity .2s}
`;
// nhãn trong dữ liệu viết hoa: đổi sang chữ thường kiểu câu, giữ từ viết tắt ASCII ngắn (TCP, DH, PID, MOVEJ) và số
const ACR = new Set('ĐCT ĐCD TCP DH IK FK PID PD PI ISO ROS LDS IMU ESC PWM AMCL SLAM LIDAR MOVEJ MOVEL DOF RX RY RZ CPU GPU API EKF UR CW CCW BLDC AX OK DC USB SE TB GPS RPM MIT ABAD FR FL RR RL AA WAN LAN VLAN IP RTT MDF IDF POE UPS AP UE UPF MEC RAN NR LTE EPC NSA SBA SLA SLO KPI CU DU RU AMF SMF PCF DN URLLC EMBB MMTC NG ECMP QOS DSCP ACK BER BFD BE CIDR DCF DS ECN EF FIB FIFO IEEE LMS MTBF MTTR MTU NVR OSPF PHY RFC RPO RTO SNMP SPF SSM UDP VLSM VNI VRF VTEP VXLAN WLAN NTU SMR BT PA KV CI II III IV VII NCKH GB MN ITUR TPHCM RF RM LF LM LR'.split(' '));
// đơn vị và tên riêng có chữ hoa chữ thường xen kẽ: viết đúng dạng chuẩn thay vì hạ hết xuống chữ thường
const DV = {HZ: 'Hz', KHZ: 'kHz', MHZ: 'MHz', GHZ: 'GHz', KPA: 'kPa', MPA: 'MPa', DB: 'dB', DBM: 'dBm', 'MBIT/S': 'Mbit/s', 'GBIT/S': 'Gbit/s', 'KBIT/S': 'kbit/s', KW: 'kW', KN: 'kN', GNB: 'gNB', IPSEC: 'IPsec', LIPO: 'LiPo', ETHERNET: 'Ethernet', INTERNET: 'Internet'};
export const sc = (t) => {
  const s = String(t ?? ''); if (/</.test(s)) return s; // HTML: giữ nguyên
  const up = (x) => x === x.toLocaleUpperCase('vi') && x !== x.toLocaleLowerCase('vi');
  const w = s.split(/(\s+)/).map((x, i, ds) => { if (!up(x)) return x; const dv = x.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); if (DV[dv]) return x.replace(dv, DV[dv]);
    if (/^[MSH]$/.test(dv) && /^[≈~<>]?\d[\d.,]*$/.test(ds[i - 2] || '')) return x.toLowerCase();   /* một chữ M, S, H đứng sau con số là đơn vị (m, s, h), không phải kí hiệu biến */
    const core = x.replace(/[^A-Za-z0-9À-ỹđĐ]/g, ''); if (/\d/.test(core) || ACR.has(core) || /^[A-Z]$/.test(core)) return x; return x.toLocaleLowerCase('vi'); }).join('');
  const i = w.search(/[A-Za-zÀ-ỹđĐ]/), j = s.search(/[A-Za-zÀ-ỹđĐ]/);
  // nhãn mở đầu bằng con số ("3 LẦN", "200 BYTE") thì chữ theo sau viết thường
  return i < 0 || !up(s.charAt(j)) || /\d/.test(w.slice(0, i)) ? w : w.slice(0, i) + w.charAt(i).toLocaleUpperCase('vi') + w.slice(i + 1);
};
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const fx = (v, n = 2) => (Number.isFinite(v) ? v.toFixed(n) : '—');
export {fx};

export function createUI(app) {
  const st = document.createElement('style'); st.textContent = CSS() + HOUSE_CSS; document.head.appendChild(st);
  const root = el(`<div class="ui"></div>`); app.appendChild(root);
  const add = (h) => { const n = el(h); root.appendChild(n); return n; };
  const btn = {};
  const ui = {root, add, btn, spots: {}};
  // bố cục tài liệu (doc.js) cần biết nút nào thuộc đầu bảng, lời giảng hay lớp phủ trên cảnh
  const role = (r, fn) => { const n0 = root.children.length; const out = fn(); for (let i = n0; i < root.children.length; i++) root.children[i].dataset.r = r; return out; };

  // đầu bảng kiểu nhà: dải mỏng 64 px, huy hiệu tròn góc thay khối cam, số liệu chính một dòng bên phải
  ui.header = (o) => role('hd', () => header(o));
  const header = ({code, kicker, title, sub, right = [], hub}) => {
    ui.hub = hub; ui.meta = {code, kicker, title, sub, right};
    const bw = Math.max(44, Math.round(sc(code).length * 9 + 20)), tx = 28 + bw + 14;
    add(`<div style="position:absolute;left:28px;top:14px;width:${bw}px;height:44px;border-radius:13px;background:#f1f2f5;box-shadow:inset 0 0 0 .5px rgba(16,24,40,.08);display:flex;align-items:center;justify-content:center;font:700 14px 'Be Vietnam Pro',system-ui,sans-serif;color:#1D1B16;letter-spacing:-.2px">${sc(code)}</div>`);
    add(`<div class="sm" style="position:absolute;left:${tx}px;top:13px;font-size:12px">${sc(kicker)}</div>`);
    add(`<div style="position:absolute;left:${tx - 1}px;top:30px;display:flex;align-items:baseline;gap:14px;white-space:nowrap"><span style="font:600 24px/1.15 'Be Vietnam Pro',system-ui,sans-serif;letter-spacing:-.4px;color:#1D1B16">${title}</span><span class="sm" style="position:static;font-size:13px">${sc(sub)}</span></div>`);
    let x = 1572;
    [...right].reverse().forEach(([v, n], i) => {
      const w = Math.max(84, v.length * 12 + 18, Math.round(sc(n).length * 6.5 + 8));
      x -= w;
      if (i) add(`<div style="position:absolute;left:${x + w + 9}px;top:20px;width:1px;height:32px;background:#e7e9ed"></div>`);
      add(`<div style="position:absolute;left:${x}px;top:14px;width:${w}px;text-align:right;font:600 20px/1.2 'Be Vietnam Pro',system-ui,sans-serif;color:#1D1B16;letter-spacing:-.3px;font-variant-numeric:tabular-nums">${v}</div>`);
      add(`<div class="sm" style="position:absolute;left:${x}px;top:42px;width:${w}px;text-align:right">${sc(n)}</div>`);
      x -= 20;
    });
    add(`<div style="position:absolute;left:28px;top:72px;width:1544px;height:1px;background:#e7e9ed"></div>`);
  };
  ui.panel = (x, y, w, h, title, n) => {
    add(`<div class="cp" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`);
    if (title) add(`<div class="ph" style="left:${x + 14}px;top:${y + 12}px"><i></i>${sc(title)}</div>`);
    if (n) add(`<div class="pn" style="right:${1600 - x - w + 14}px;top:${y + 15}px">${n}</div>`);
  };
  ui.text = (x, y, html, cls = 'sm', style = '') => add(`<div class="${cls}" style="position:absolute;left:${x}px;top:${y}px;${style}">${cls === 'sm' ? sc(html) : html}</div>`);
  ui.rule = (x, y, w) => add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:1px;background:${C.line}"></div>`);
  // thanh đo: nhãn trái, rãnh, số phải; set(k ∈ [0,1] hoặc [-1,1] nếu center, chữ, màu)
  ui.bar = (x, y, w, label, {lw = 52, vw = 64, center = false, mark = null} = {}) => {
    ui.text(x, y, label);
    const tx = x + lw, tw = w - lw - vw - 10;  // chừa 10 đơn vị: núm ở cuối thanh (bán kính 6) không chạm số bên phải
    add(`<div style="position:absolute;left:${tx}px;top:${y + 4}px;width:${tw}px;height:4px;background:${C.track};border-radius:2px"></div>`);
    if (center) add(`<div style="position:absolute;left:${tx + tw / 2}px;top:${y + 1}px;width:1px;height:10px;background:${C.faint}"></div>`);
    if (mark !== null) add(`<div style="position:absolute;left:${tx + tw * mark}px;top:${y + 1}px;width:1.5px;height:10px;background:${C.ink}"></div>`);
    const f = add(`<div style="position:absolute;left:${tx}px;top:${y + 4}px;height:4px;background:${C.or};border-radius:2px"></div>`);
    const v = add(`<div class="v" style="position:absolute;right:${1600 - x - w}px;top:${y - 2}px;min-width:${vw - 4}px;text-align:right"></div>`);
    // ox: gốc của thẻ chứa thanh ở trang đọc (doc.js đặt). Thanh có tâm ghi lại left mỗi lần cập nhật, thiếu ox thì phần tô trôi khỏi thẻ.
    const b = {x: tx, y, ox: 0, set(k, txt, col) {
      k = Math.max(center ? -1 : 0, Math.min(1, k));
      if (center) { const a = tw / 2, l = k < 0 ? a + a * k : a; f.style.left = `${tx - b.ox + l}px`; f.style.width = `${Math.abs(k) * a}px`; }
      else f.style.width = `${k * tw}px`;
      f.style.background = col || C.or; v.textContent = txt;
    }};
    (ui.bars = ui.bars || []).push(b); return b;
  };
  // biểu đồ: các chuỗi số trong khoảng [min,max]; set(arrays, {cursor, band})
  ui.chart = (x, y, w, h, {min = -1, max = 1, colors = [C.or, C.ink], dash = [], zero = true, labels = []} = {}) => {
    const s = add(`<svg style="position:absolute;left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}"></svg>`);
    const lim = {min, max};
    const Y = (v) => h - ((v - lim.min) / (lim.max - lim.min)) * h;
    return {lim, set(series, o = {}) {
      let g = `<rect x="0" y="0" width="${w}" height="${h}" fill="${C.chart}" stroke="${C.line}"/>`;
      for (let i = 1; i < 4; i++) g += `<line x1="0" x2="${w}" y1="${(h * i) / 4}" y2="${(h * i) / 4}" stroke="${C.line}" stroke-width=".6"/>`;
      if (zero && lim.min < 0 && lim.max > 0) g += `<line x1="0" x2="${w}" y1="${Y(0)}" y2="${Y(0)}" stroke="${C.faint}"/>`;
      if (o.band) g += `<rect x="0" y="${Y(o.band[1])}" width="${w}" height="${Y(o.band[0]) - Y(o.band[1])}" fill="${C.or}" opacity=".08"/>`;
      series.forEach((arr, k) => {
        if (!arr || arr.length < 2) return;
        const n = arr.length; let d = '';
        for (let i = 0; i < n; i++) { const v = Math.max(lim.min, Math.min(lim.max, arr[i])); d += `${i ? 'L' : 'M'}${((i / (n - 1)) * w).toFixed(1)} ${Y(v).toFixed(1)}`; }
        g += `<path d="${d}" fill="none" stroke="${colors[k % colors.length]}" stroke-width="${k ? 1.2 : 1.6}" ${dash[k] ? `stroke-dasharray="${dash[k]}"` : ''}/>`;
      });
      if (o.cursor !== undefined) g += `<line x1="${o.cursor * w}" x2="${o.cursor * w}" y1="0" y2="${h}" stroke="${C.ink}" stroke-width=".8"/>`;
      if (o.extra) g += o.extra(Y, w, h);
      s.innerHTML = g;
    }};
  };
  ui.svg = (x, y, w, h) => add(`<svg style="position:absolute;left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}"></svg>`);
  ui.button = (key, x, y, w, label, cls = '') => {
    btn[key] = add(`<div class="bt ${cls}" role="button" tabindex="0" style="left:${x}px;top:${y}px;width:${w}px">${sc(label)}</div>`);
    ui.spots[key] = [x + w / 2, y + 11];
    return btn[key];
  };
  // dãy nút tự xuống dòng; trả về y sau dòng cuối
  ui.buttons = (items, x0, y, wmax) => {
    let x = x0;
    for (const [key, label] of items) {
      const w = Math.round(sc(label).length * 6.2 + 24);
      if (x + w > x0 + wmax) { x = x0; y += 30; }
      ui.button(key, x, y, w, label); x += w + 6;
    }
    return y + 30;
  };
  ui.setOn = (key, on) => { const b = btn[key]; if (!b) return; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); };
  // thanh trượt: live.js gắn vùng bấm theo ui.sliders
  ui.sliders = {};
  ui.slider = (key, x, y, w, label, {lw = 70, vw = 62} = {}) => {
    ui.text(x, y - 1, label);
    const tx = x + lw, tw = w - lw - vw;
    add(`<div style="position:absolute;left:${tx}px;top:${y + 4}px;width:${tw}px;height:3px;background:${C.track2};border-radius:2px"></div>`);
    const f = add(`<div style="position:absolute;left:${tx}px;top:${y + 4}px;height:3px;background:${C.ink};border-radius:2px"></div>`);
    const k = add(`<div style="position:absolute;left:${tx}px;top:${y - 1}px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;border:1.5px solid ${C.ink}"></div>`);
    const v = add(`<div class="v" style="position:absolute;right:${1600 - x - w}px;top:${y - 2}px;min-width:${vw - 4}px;text-align:right"></div>`);
    // ox: độ dời của bảng chứa thanh trượt khi trang dọc (kit/doc.js) chuyển bảng vào thẻ; không có thì núm bị đặt theo toạ độ sân khấu, lệch khỏi thanh
    const s = {x: tx, w: tw, y: y + 5, ox: 0, set(t, txt) { t = Math.max(0, Math.min(1, t)); f.style.width = `${t * tw}px`; k.style.left = `${tx - s.ox + t * tw}px`; if (txt !== undefined) v.textContent = txt; s.t = t; }, t: 0};
    ui.sliders[key] = s;
    return s;
  };
  // lời giảng của từng bước
  // lời giảng không có tiêu đề chung: dòng chủ đề của từng bước thay vào, nên lời giảng có thêm một dòng
  ui.caption = (x, y, w, h) => {
    const [box, prog] = role('cap', () => { ui.panel(x, y, w, h, '', '');
      return [add(`<div class="cap" style="left:${x + 14}px;top:${y + 13}px;width:${w - 28}px"></div>`), add(`<div class="pn" style="right:${1600 - x - w + 14}px;top:${y + 15}px"></div>`)]; });
    let last = '';
    return {set(c, i, n) {
      const key = c ? c.t + i : '';
      if (key === last) return; last = key;
      prog.textContent = c ? `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}` : '';
      box.style.opacity = 0;
      setTimeout(() => { box.innerHTML = c ? `<div class="k">${c.k || ''}</div><div class="t">${c.t}</div><div class="b">${c.b}</div>${c.e ? `<div class="e">${c.e}</div>` : ''}` : ''; box.style.opacity = 1; }, 160);
    }};
  };
  // nhãn có đường dẫn: items [{key,title,sub}] ; update([{key, p:[x,y]|null, dx, dy}], k)
  const leaderSvg = add(`<svg style="position:absolute;inset:0;overflow:visible" width="1600" height="900"></svg>`); leaderSvg.dataset.r = 'ov';
  const calls = {};
  ui.callouts = (items) => role('ov', () => { for (const it of items) calls[it.key] = add(`<div class="call" style="opacity:0"><b><i></i>${sc(it.title)}</b>${it.sub ? `<span>${sc(it.sub)}</span>` : ''}</div>`); });
  ui.drawCallouts = (list, k = 1, line = C.ink) => {
    let g = '';
    const seen = new Set();
    for (const c of list) {
      const n = calls[c.key]; if (!n) continue; seen.add(c.key);
      if (!c.p || k < 0.02) { n.style.opacity = 0; continue; }
      const [px, py] = c.p, lx = px + (c.dx ?? 60), ly = py + (c.dy ?? -40);
      // giữ nhãn trong phần cảnh đang hiện (bố cục tài liệu cắt mép trên điện thoại): chạm mép thì lật sang phía kia
      const V = ui.view, w = n.offsetWidth; let left = lx + (c.dx < 0 ? -w : 0);
      if (V) { if (px < V.x0 || px > V.x1) { n.style.opacity = 0; continue; } if (left < V.x0 + 6) left = Math.min(px + 14, V.x1 - 6 - w); else if (left + w > V.x1 - 6) left = Math.max(px - 14 - w, V.x0 + 6); }
      n.style.opacity = k; n.style.left = `${left}px`; n.style.top = `${ly - 8}px`;
      const ex = V ? (left + w / 2 < px ? left + w : left) : lx;
      g += `<path d="M${px} ${py}L${ex} ${ly}" stroke="${line}" stroke-width=".8" fill="none" opacity="${k}"/><circle cx="${px}" cy="${py}" r="2.4" fill="${line === C.ink ? (C.dot || C.or) : line}" opacity="${k}"/>`;
    }
    for (const [key, n] of Object.entries(calls)) if (!seen.has(key)) n.style.opacity = 0;
    leaderSvg.innerHTML = g;
  };
  const ring = add(`<div class="ring" data-r="ov"></div>`);
  const cur = add(`<div class="cur" data-r="ov"><svg width="22" height="22" viewBox="0 0 34 34"><path d="M4 3 L30 13.5 L17.5 17.5 L13.5 30 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`);
  ui.pointer = (c) => {
    cur.style.display = c.x < 0 ? 'none' : 'block';
    cur.style.transform = `translate(${(c.x - 3).toFixed(1)}px, ${(c.y - 2).toFixed(1)}px) scale(${c.press ? 0.88 : 1})`;
    ring.style.left = `${c.ringX}px`; ring.style.top = `${c.ringY}px`;
    ring.style.opacity = String(c.ring * 0.85); ring.style.transform = `scale(${(0.35 + 0.9 * (1 - c.ring)).toFixed(3)})`;
  };
  ui.alert = (x, y) => { const n = add(`<div class="alert" data-r="ov" style="left:${x}px;top:${y}px;opacity:0"></div>`); return {set(t) { n.style.opacity = t ? 1 : 0; if (t) n.textContent = t; }}; };
  return ui;
}
