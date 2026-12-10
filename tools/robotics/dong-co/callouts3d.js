import {YC, DECK} from './engine.js';
import {E, STROKES, strokeIdx, liftIn, liftEx, fromTDC} from './kin.js';
import {makeEngineViews} from './lecture_data.js';

export const ENGINE_VIEWS = makeEngineViews(YC, DECK);

const CALLOUT_DEFS = [
  {part: 'bugi', pos: [0, DECK + 0.056, 0], side: 'R', title: 'Bugi đánh lửa', sub: () => 'Tia lửa bật ở ~354°', tone: 'on'},
  {part: 'xupap', pos: [-0.015, DECK + 0.014, 0], side: 'L', title: 'Xupáp nạp / thải', sub: (S) => `${liftIn(S.psi, S.real) > 0.05 ? 'Nạp MỞ' : 'Nạp đóng'} · ${liftEx(S.psi, S.real) > 0.05 ? 'Thải MỞ' : 'Thải đóng'}`, tone: 'ok'},
  {part: 'pitong', pos: [0, YC + 0.048, 0.012], side: 'R', title: 'Pít-tông 50 mm', sub: (S) => `Cách ĐCT ${(fromTDC(S.psi) * 1000).toFixed(1).replace('.', ',')} mm`, tone: 'on'},
  {part: 'truyen', pos: [0.008, YC + 0.012, 0.012], side: 'R', title: 'Thanh truyền', sub: () => 'Biến tịnh tiến ↔ quay'},
  {part: 'khuyu', pos: [0, YC - 0.014, 0.018], side: 'L', title: 'Trục khuỷu', sub: (S) => `${Math.round(S.psi)}° / 720° · ${S.rpm} vg/ph`, tone: 'ok'},
  {part: 'cam', pos: [0, DECK + 0.036, 0.024], side: 'L', title: 'Trục cam & xích 2:1', sub: (S) => `Cam ${((S.psi / 2) % 360).toFixed(0)}° (½ khuỷu)`},
];

const EXTRA_CHIPS = (S) => {
  const act = (op, val, lbl, on) => `<button class="vl-chip ${on ? 'on' : ''}" data-a="${op}" data-val="${val}">${lbl}</button>`;
  return [
    act('mode', 'cut', 'Cắt dọc', S.mode === 'cut'),
    act('mode', 'whole', 'Nguyên khối', S.mode === 'whole'),
    act('spark', '1', 'Bugi', S.spark),
    act('real', '1', 'Pha thực tế', S.real),
    act('stroke', '0', '1·Nạp', strokeIdx(S.psi) === 0),
    act('stroke', '180', '2·Nén', strokeIdx(S.psi) === 1),
    act('stroke', '360', '3·Nổ', strokeIdx(S.psi) === 2),
    act('stroke', '540', '4·Thải', strokeIdx(S.psi) === 3),
  ].join('');
};

const STROKE_HINTS = [
  'Nạp mở · Thải đóng · ĐCT → ĐCD',
  'Hai xupáp đóng kín · ĐCD → ĐCT',
  'Kì duy nhất sinh công · Bugi bật tia lửa',
  'Thải mở · Đẩy khí cháy · ĐCD → ĐCT',
];

export function getEngineCallouts(S, lapOn = false) {
  if (lapOn) {
    return {
      station: false, hideStOn: true, hideLabels: true, inspKey: '',
      bannerTone: 'ok',
      bannerTitle: 'Chế độ Lắp ráp 15 chi tiết động cơ',
      bannerDetail: 'Chọn chi tiết ở danh sách bên phải hoặc bấm trực tiếp vào khay chi tiết 3D',
      extraChips: '',
      items: [],
    };
  }
  const ch = strokeIdx(S.psi);
  const st = STROKES[ch];
  const depthMm = (fromTDC(S.psi) * 1000).toFixed(1).replace('.', ',');
  const note = S.knock ? 'CẢNH BÁO KÍCH NỔ: Hoà khí tự bùng cháy trước ĐCT!' : `${STROKE_HINTS[ch]} · Cách ĐCT ${depthMm} mm · ε = ${E.eps.toFixed(1).replace('.', ',')}`;
  return {
    station: false, hideStOn: true, inspKey: '',
    bannerTone: ch === 2 ? 'ok' : S.knock ? 'bad' : '',
    bannerTitle: `${st.t} (${Math.round(S.psi)}°)`,
    bannerDetail: note,
    extraChips: EXTRA_CHIPS(S),
    items: CALLOUT_DEFS.map((c) => ({...c, sub: c.sub(S)})),
  };
}
