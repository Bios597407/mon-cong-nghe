import {YC, DECK, CAMY, CROWN_TDC, CROWN_BDC} from './engine.js';
import {R, STROKES, strokeIdx, liftIn, liftEx, fromTDC, pinDist, coTiaLua} from './kin.js';
import {makeEngineViews} from './lecture_data.js';

export const ENGINE_VIEWS = makeEngineViews(YC, DECK);

const mm = (x) => (x * 1000).toFixed(1).replace('.', ',');
const rad = (S) => (S.psi * Math.PI) / 180;
const moXupap = (S) => [liftIn(S.psi, S.real) > 0.05, liftEx(S.psi, S.real) > 0.05];
// pos là hàm của góc trục khuỷu nên nhãn luôn bám đúng chi tiết đang chuyển động
const N = {
  bugi: {part: 'bugi', pos: [0.001, DECK, -0.012], side: 'R', title: 'Bugi', sub: (S) => (!S.spark ? 'Đã tắt, không có tia lửa' : coTiaLua(S.psi) ? 'ĐANG PHÓNG TIA LỬA' : 'Đánh lửa ở cuối kì nén'), tone: (S) => (!S.spark ? 'bad' : coTiaLua(S.psi) ? 'on' : '')},
  xupap: {part: 'xupap', pos: [-0.015, DECK + 0.014, 0], side: 'L', title: 'Xupap nạp / thải', sub: (S) => { const [a, b] = moXupap(S); return `Nạp ${a ? 'MỞ' : 'đóng'} · Thải ${b ? 'MỞ' : 'đóng'}`; }, tone: (S) => (moXupap(S).some(Boolean) ? 'on' : 'ok')},
  pitong: {part: 'pitong', pos: (S) => [0.012, YC + pinDist(S.psi) + 0.008, 0.022], side: 'R', title: 'Pít-tông Ø50 mm', sub: (S) => `Cách ĐCT ${mm(fromTDC(S.psi))} mm`, tone: () => 'on'},
  truyen: {part: 'truyen', pos: (S) => [R * Math.sin(rad(S)) * 0.35, YC + R * Math.cos(rad(S)) * 0.35 + pinDist(S.psi) * 0.65, 0.007], side: 'R', title: 'Thanh truyền', sub: () => 'Nối pít-tông với trục khuỷu'},
  khuyu: {part: 'khuyu', pos: [0, YC - 0.014, 0.024], side: 'L', title: 'Trục khuỷu', sub: (S) => `${Math.round(S.psi)}° / 720° · ${S.play ? `${S.rpm} vg/ph` : 'đứng yên'}`, tone: () => 'ok'},
  cam: {part: 'cam', pos: [0, CAMY, 0.013], side: 'L', title: 'Trục cam & xích 2:1', sub: (S) => `Cam ${((S.psi / 2) % 360).toFixed(0)}° (½ khuỷu)`},
  dct: {part: 'xilanh', pos: [0.026, CROWN_TDC, 0.010], side: 'R', title: 'ĐCT · điểm chết trên', sub: () => 'Xa tâm trục khuỷu nhất', tone: () => 'ok'},
  dcd: {part: 'xilanh', pos: [0.026, CROWN_BDC, 0.010], side: 'R', title: 'ĐCD · điểm chết dưới', sub: () => 'Gần tâm trục khuỷu nhất', tone: () => 'ok'},
  xich: {part: 'cam', pos: [0.018, (YC + CAMY) / 2, -0.05], side: 'R', title: 'Xích cam', sub: () => 'Khuỷu kéo cam quay'},
  xichLon: {part: 'cam', pos: [0, CAMY, -0.053], side: 'L', title: 'Đĩa xích cam · 32 răng', sub: (S) => `Quay ${((S.psi / 2) % 360).toFixed(0)}°, bằng ½ trục khuỷu`, tone: () => 'on'},
  locgio: {part: 'nap_nl', pos: [-0.165, DECK + 0.062, 0], side: 'L', title: 'Bầu lọc gió', sub: () => 'Lọc bụi trong không khí'},
  hoakhi: {part: 'nap_nl', pos: [-0.11, DECK + 0.034, 0], side: 'L', title: 'Bộ chế hoà khí', sub: () => 'Chỗ thắt hút xăng từ buồng phao', tone: () => 'on'},
  ongxa: {part: 'xa', pos: [0.122, DECK - 0.055, 0], side: 'R', title: 'Ống xả', sub: (S) => (moXupap(S)[1] ? 'Khí cháy đang đi ra' : 'Xupap thải đang đóng')},
  cuon: {part: 'bugi', pos: [-0.035, CAMY + 0.02, -0.058], side: 'L', title: 'Cuộn đánh lửa', sub: () => 'Tạo điện áp cao cho bugi'},
  canh: {part: 'xilanh', pos: [0.040, DECK - 0.022, 0.010], side: 'R', title: 'Cánh tản nhiệt', sub: () => 'Tăng diện tích toả nhiệt ra gió', tone: () => 'ok'},
  daucacte: {part: 'dau', pos: [-0.06, YC - 0.055, 0.012], side: 'L', title: 'Dầu ở đáy cácte', sub: () => 'Bôi trơn và làm mát'},
  thia: {part: 'truyen', pos: (S) => [R * Math.sin(rad(S)), YC + R * Math.cos(rad(S)) - 0.022, 0.004], side: 'R', title: 'Thìa múc dầu', sub: () => 'Vung dầu lên (minh hoạ)', tone: () => 'on'},
  moto: {part: 'khoidong', pos: [0.0747, YC - 0.0354, -0.003], side: 'R', title: 'Mô-tơ đề', sub: () => 'Quay trục khuỷu lúc khởi động', tone: () => 'on'},
  trunggian: {part: 'khoidong', pos: [0.045, YC - 0.022, -0.066], side: 'R', title: 'Bánh răng trung gian', sub: () => 'Truyền từ mô-tơ sang vành đề'},
  vanhde: {part: 'khoidong', pos: [0, YC + 0.024, -0.066], side: 'L', title: 'Vành răng đề', sub: () => 'Nối khuỷu qua khớp 1 chiều', tone: () => 'ok'},
  banhDa: {part: 'khuyu', pos: [-0.047, YC - 0.012, -0.095], side: 'R', title: 'Bánh đà', sub: () => 'Giữ đà cho ba kì còn lại', tone: () => ''},
  xichNho: {part: 'khuyu', pos: [0, YC, -0.053], side: 'L', title: 'Đĩa xích khuỷu · 16 răng', sub: (S) => `Trục khuỷu ${Math.round(S.psi)}° / 720°`, tone: () => 'ok'},
};
// Đang chỉ hiện riêng một phần thì chỉ ghi nhãn của phần đó, không để nhãn trỏ vào chỗ trống
const THEO_HE = {crank: ['pitong', 'truyen', 'khuyu'], valve: ['cam', 'xupap'], fuel: ['locgio', 'hoakhi', 'ongxa'], ign: ['cuon', 'bugi'], cool: ['canh'], lube: ['daucacte', 'thia'], start: ['moto', 'trunggian', 'vanhde']};
// bước 2 thêm hai điểm chết; bước 3 nhìn từ phía sau nên chỉ ghi bộ truyền xích
const NHAN = (S) => (S.sys ? (THEO_HE[S.sys] || []).map((k) => N[k]) : S.goc === 'xich' ? [N.xichLon, N.xich, N.xichNho, N.banhDa] : S.step === 1 ? [N.dct, N.pitong, N.dcd, N.xupap, N.khuyu] : [N.bugi, N.xupap, N.pitong, N.truyen, N.khuyu, N.cam]);
const val = (v, S) => (typeof v === 'function' ? v(S) : v);

const EXTRA_CHIPS = (S) => {
  const act = (op, val, lbl, on) => `<button class="vl-chip ${on ? 'on' : ''}" data-a="${op}" data-val="${val}">${lbl}</button>`;
  return [
    act('mode', 'cut', 'Cắt dọc', S.mode === 'cut'),
    act('mode', 'whole', 'Nguyên khối', S.mode === 'whole'),
    act('spark', '1', S.spark ? 'Bugi: bật' : 'Bugi: tắt', S.spark),
    act('real', '1', 'Pha thực tế', S.real),
    act('stroke', '0', '1·Nạp', strokeIdx(S.psi) === 0),
    act('stroke', '180', '2·Nén', strokeIdx(S.psi) === 1),
    act('stroke', '360', '3·Cháy', strokeIdx(S.psi) === 2),
    act('stroke', '540', '4·Thải', strokeIdx(S.psi) === 3),
  ].join('');
};

const STROKE_HINTS = [
  'Nạp mở · Thải đóng · ĐCT → ĐCD',
  'Hai xupap đóng kín · ĐCD → ĐCT',
  'Kì duy nhất sinh công · Hai xupap đóng · ĐCT → ĐCD',
  'Thải mở · Đẩy khí cháy · ĐCD → ĐCT',
];

export function getEngineCallouts(S, lapOn = false) {
  if (lapOn) {
    return {
      station: false, hideStOn: true, hideLabels: true, inspKey: '',
      bannerTone: 'ok',
      bannerTitle: 'Chế độ lắp ráp 15 cụm chi tiết',
      bannerDetail: 'Chọn ở danh sách hoặc bấm thẳng vào chi tiết đang nằm ngoài máy',
      extraChips: '',
      items: [],
    };
  }
  const ch = strokeIdx(S.psi);
  const st = STROKES[ch];
  const depthMm = mm(fromTDC(S.psi)), tat = !S.spark && ch === 2;
  const note = S.knock && S.spark ? 'KÍCH NỔ: phần hoà khí ở xa bugi tự bốc cháy, sóng áp suất đập vào pít-tông và thành xi lanh'
    : tat ? 'Bugi tắt: hoà khí không cháy, kì 3 không sinh công, máy chỉ còn chạy theo đà' : `${STROKE_HINTS[ch]} · Cách ĐCT ${depthMm} mm · ε = ${S.eps.toFixed(1).replace('.', ',')}`;
  return {
    station: false, hideStOn: true, inspKey: '',
    bannerTone: (S.knock && S.spark) || tat ? 'bad' : ch === 2 ? 'on' : '',
    bannerTitle: `${st.t} (${Math.round(S.psi)}°)`,
    bannerDetail: note,
    extraChips: EXTRA_CHIPS(S),
    items: NHAN(S).map((c) => ({...c, pos: val(c.pos, S), sub: c.sub(S), tone: val(c.tone, S)})),
  };
}
