// Dữ liệu Bài giảng 12 bước, Góc máy quay, Bảng thông số soi chi tiết & Tự kiểm định cho Động cơ xăng 4 kì (Honda Wave Alpha 110).
import {E, VCT, cm3, fromTDC, liftIn, liftEx, strokeIdx, STROKES, cycleWork} from './kin.js';
import {ORDER} from './cum.js';

export const SYSMAP = {sys_crank: 'crank', sys_valve: 'valve', sys_fuel: 'fuel', sys_ign: 'ign', sys_cool: 'cool', sys_lube: 'lube', sys_start: 'start'};

export function makeLiveRows(S, vn, vnInt) {
  return {
    khuyu: [['Bán kính quay r', '27,8 mm (S / 2)'], ['Góc trục khuỷu', () => `${vnInt(S.psi)}° / 720°`], ['Tốc độ', () => (S.stalled ? 'máy đã dừng' : `${vnInt(S.rpm)} vòng/phút`)]],
    truyen: [['Chiều dài tâm l', '100 mm (giả định)'], ['Thìa múc dầu', 'mô hình minh hoạ cách vung té'], ['Góc trục khuỷu', () => `${vnInt(S.psi)}°`]],
    pitong: [['Đường kính D', '50,0 mm (Honda)'], ['Cách ĐCT', () => `${vn(fromTDC(S.psi) * 1000, 1)} mm`], ['Kì đang chạy', () => STROKES[strokeIdx(S.psi)].t.split(' · ').pop()]],
    xilanh: [['Hành trình S', '55,6 mm (Honda)'], ['Thể tích công tác', '109,2 cm³']],
    xupap: [['Xupap nạp', () => (liftIn(S.psi, S.real) > 0.01 ? `mở ${vn(liftIn(S.psi, S.real) * E.lift * 1000, 1)} mm` : 'đóng')], ['Xupap thải', () => (liftEx(S.psi, S.real) > 0.01 ? `mở ${vn(liftEx(S.psi, S.real) * E.lift * 1000, 1)} mm` : 'đóng')], ['Độ nâng lớn nhất', '5,5 mm']],
    como: [['Tỉ số đòn cò mổ', '1 : 1 (đồng phẳng vấu cam)'], ['Khe hở nhiệt đuôi xupap', 'phải có khi máy nguội, chỉnh bằng thước lá theo sổ tay của hãng (mô hình không vẽ khe này)']],
    nap: [['Tỉ số nén ε', () => `${vn(S.eps, 1)} : 1`]],
    cam: [['Góc trục cam', () => `${vnInt(S.psi / 2)}° / 360°`], ['Tỉ số truyền xích', '2 : 1']],
    bugi: [['Trạng thái', () => (!S.spark ? 'đã tắt' : S.psi % 720 >= 350 && S.psi % 720 < 364 ? 'đang phóng tia lửa' : 'chờ cuối kì nén')]],
    khoidong: [['Truyền động đề', 'Mô-tơ → BR trung gian → Vành đề trục khuỷu']],
    dau: [['Nguyên lí bôi trơn', 'Mô hình minh hoạ vung té (Bài 20); xe thật dùng bơm dầu kết hợp vung té']],
    cacte: [['Dung tích xi lanh', '109,2 cm³ (Honda)']],
  };
}

export function makeEngineViews(YC, DECK) {
  return {
    hero: (t) => ({tx: 0, ty: 0.19, tz: 0, az: 26 + 5 * Math.sin(t * 0.12), el: 12, d: 1.05, sx: 0, sy: -40}),
    front: () => ({tx: 0, ty: 0.2, tz: 0, az: 0, el: 4, d: 1.0, sx: 0, sy: -40}),
    head: () => ({tx: 0, ty: DECK + 0.03, tz: 0, az: 14, el: 10, d: 0.46, sx: 0, sy: -30}),
    crank: () => ({tx: 0, ty: YC + 0.02, tz: 0, az: 32, el: 6, d: 0.55, sx: 0, sy: -30}),
    inside: () => ({tx: 0, ty: DECK - 0.025, tz: 0, az: 4, el: 2, d: 0.3, sx: 0, sy: -30}),
    asm: (t) => ({tx: 0.27, ty: 0.06, tz: -0.08, az: 8 + 3 * Math.sin(t * 0.1), el: 40, d: 1.95, sx: 0, sy: -10}),
  };
}

export const CAP = [
  {k: 'ĐỘNG CƠ ĐỐT TRONG', t: 'Nhiên liệu cháy ngay bên trong xi lanh', b: 'Động cơ đốt trong đốt nhiên liệu ngay trong xi lanh và biến nhiệt năng thành cơ năng làm quay trục khuỷu. Động cơ xe Wave Alpha 110: xăng, 4 kì, 1 xi lanh, làm mát bằng không khí (thông số của Honda Việt Nam).', e: 'Nhiệt năng của nhiên liệu → cơ năng trên trục khuỷu',
    ask: {q: 'Động cơ xe Wave Alpha 110 thuộc loại nào?', o: ['Diesel, 2 kì, làm mát bằng nước', 'Xăng, 4 kì, 1 xi lanh, làm mát bằng không khí', 'Xăng, 2 kì, 2 xi lanh'], a: 1, e: 'Honda công bố: động cơ 4 kì, 1 xi lanh, làm mát bằng không khí, dùng xăng.'}},
  {k: 'CẤU TẠO', t: 'Hai cơ cấu và các hệ thống', b: 'Động cơ xăng gồm cơ cấu trục khuỷu – thanh truyền, cơ cấu phân phối khí, và các hệ thống: cung cấp nhiên liệu và không khí, đánh lửa, làm mát, bôi trơn, khởi động điện. Bấm từng nút ở bảng 06 để cô lập từng hệ thống.', e: 'Thân máy, nắp máy · 2 cơ cấu · 5 hệ thống'},
  {k: 'ĐIỂM CHẾT VÀ HÀNH TRÌNH', t: 'Pít-tông đổi chiều ở hai điểm chết', b: 'Pít-tông chạy lên xuống giữa điểm chết trên (ĐCT) và điểm chết dưới (ĐCD). Quãng giữa hai điểm chết là hành trình S = 2r. Mỗi hành trình, trục khuỷu quay nửa vòng (180°).', e: 'S = 2r = 2 × 27,8 = 55,6 mm',
    ask: {q: 'Pít-tông đi một hành trình từ ĐCT xuống ĐCD thì trục khuỷu quay bao nhiêu?', o: ['Một vòng (360°)', 'Nửa vòng (180°)', 'Một phần tư vòng (90°)'], a: 1, e: 'Mỗi hành trình ứng với nửa vòng quay trục khuỷu, S = 2r.'}},
  {k: 'KÌ 1 · NẠP', t: 'Hoà khí được hút vào xi lanh', b: 'Pít-tông đi từ ĐCT xuống ĐCD. Vấu cam nạp ép cò mổ đẩy xupap nạp mở, xupap thải đóng. Thể tích xi lanh tăng, áp suất giảm, hoà khí (hạt xanh) được hút vào.', e: 'ĐCT → ĐCD · nạp mở, thải đóng · 0° → 180°'},
  {k: 'KÌ 2 · NÉN', t: 'Hai xupap đóng, hoà khí bị nén', b: 'Pít-tông đi từ ĐCD lên ĐCT, cả hai xupap đóng kín. Hoà khí bị nén lại, áp suất và nhiệt độ tăng cao. Cuối kì nén, bugi bật tia lửa điện.', e: 'ĐCD → ĐCT · hai xupap đóng · 180° → 360°',
    ask: {q: 'Trong kì nén, hai xupap ở trạng thái nào?', o: ['Nạp mở, thải đóng', 'Cả hai đóng', 'Cả hai mở'], a: 1, e: 'Kì nén cần buồng kín nên cả hai xupap đều đóng.'}},
  {k: 'KÌ 3 · CHÁY – DÃN NỞ', t: 'Kì duy nhất sinh công', b: 'Hoà khí cháy, áp suất tăng vọt lên hàng chục bar đẩy pít-tông từ ĐCT xuống ĐCD làm quay trục khuỷu. Ba kì còn lại trục khuỷu quay nhờ đà của bánh đà.', e: 'ĐCT → ĐCD · hai xupap đóng · 360° → 540°',
    ask: {q: 'Trong bốn kì, kì nào sinh công?', o: ['Kì nạp', 'Kì nén', 'Kì cháy – dãn nở', 'Kì thải'], a: 2, e: 'Chỉ kì cháy – dãn nở có áp suất khí đẩy pít-tông sinh công.'}},
  {k: 'KÌ 4 · THẢI', t: 'Khí cháy bị đẩy ra ngoài', b: 'Pít-tông đi từ ĐCD lên ĐCT. Vấu cam thải ép cò mổ mở xupap thải, khí đã cháy bị đẩy ra đường thải (hạt xám). Hết kì thải, chu trình mới lặp lại.', e: 'ĐCD → ĐCT · thải mở, nạp đóng · 540° → 720°'},
  {k: 'MỘT CHU TRÌNH = 720°', t: 'Hai vòng trục khuỷu, một vòng trục cam', b: 'Một chu trình 4 kì ứng với hai vòng quay trục khuỷu (720°) và một vòng trục cam (đĩa xích cam lớn gấp đôi đĩa trục khuỷu). Bật “Pha thực tế” để xem góc mở sớm – đóng muộn.', e: 'n trục cam = n trục khuỷu / 2',
    ask: {q: 'Một chu trình của động cơ 4 kì, trục khuỷu quay mấy vòng?', o: ['1 vòng', '2 vòng', '4 vòng'], a: 1, e: 'Bốn kì, mỗi kì nửa vòng: tổng cộng 2 vòng (720°).'}},
  {k: 'THÔNG SỐ KĨ THUẬT', t: 'Dung tích xi lanh và tỉ số nén', b: 'Thể tích công tác Vct là thể tích pít-tông quét giữa ĐCT và ĐCD; thể tích buồng cháy Vbc là phần còn lại ở ĐCT; tỉ số nén ε = Vtp / Vbc. Với Wave Alpha 110: Vct = 109,2 cm³, ε = 9,0.', e: 'Vct = π·D²·S / 4 = 109,2 cm³ · ε = Vtp / Vbc',
    ask: {q: 'Biết D = 50 mm, S = 55,6 mm. Thể tích công tác gần bằng bao nhiêu?', o: ['55,6 cm³', '109,2 cm³', '218,3 cm³'], a: 1, e: 'Vct = π × 5,0² × 5,56 / 4 ≈ 109,2 cm³.'}},
  {k: 'ĐỒ THỊ p–V', t: 'Công của khí bằng diện tích vòng', b: 'Bảng 05 vẽ áp suất theo thể tích trong cả chu trình. Diện tích vòng kín là công chỉ thị W sinh ra trong một chu trình.', e: 'W = ∮ p·dV · P = W·n / 120 (động cơ 4 kì)'},
  {k: 'THỬ PHÁ', t: 'Tăng tỉ số nén, tắt bugi', b: 'Tăng tỉ số nén ε quá cao gây kích nổ; tắt bugi làm mất kì sinh công, máy chạy theo đà rồi dừng.', e: 'η = 1 − 1/ε^0,4 (chu trình Otto lí tưởng)',
    ask: {q: 'Tắt bugi khi máy đang chạy thì điều gì xảy ra?', o: ['Máy chạy nhanh hơn', 'Không còn kì sinh công, máy chậm dần rồi dừng', 'Không có gì thay đổi'], a: 1, e: 'Không có tia lửa thì hoà khí không cháy, mất kì sinh công.'}},
  {k: 'LẮP RÁP', t: 'Lắp đúng thứ tự, đúng lối vào', b: 'Bấm “Lắp ráp”: 15 cụm chi tiết nằm quanh máy, kiểm tra đồng thời thứ tự cụm đỡ và lối đưa dụng cụ không va vướng.', e: 'Cácte → trục khuỷu → thanh truyền → pít-tông → xi lanh → … → đổ dầu',
    ask: {q: 'Vì sao phải lắp pít-tông vào thanh truyền trước khi trùm xi lanh?', o: ['Vì pít-tông nặng hơn xi lanh', 'Vì xi lanh trùm xuống rồi thì không còn lối luồn chốt pít-tông và phanh hãm', 'Vì xi lanh phải lắp sau cùng'], a: 1, e: 'Chốt pít-tông và phanh hãm chỉ lắp được khi pít-tông còn lộ ra ngoài.'}},
];

export function buildLectureEvents(S, sim) {
  const ev = [], at = (t, o) => ev.push({at: t, ...o});
  const step = (t, cap, view, fn) => at(t, {cap, view, do: () => { S.hold = null; if (fn) fn(); }});
  const ki = (a) => () => { S.psi = a; S.hold = [a, a + 180]; S.slow = 1 / 160; };
  step(0.2, 0, 'hero'); at(1.5, {click: 'labels'}); at(3.0, {click: 'labels'});
  step(9, 1, 'hero');
  Object.keys(SYSMAP).forEach((k, i) => at(10 + i * 2.4, {click: k}));
  at(27, {click: 'sys_start'});
  step(29, 2, 'crank', () => { S.psi = 300; S.slow = 1 / 200; });
  step(38, 3, 'inside', ki(0)); step(46, 4, 'inside', ki(180)); step(54, 5, 'head', ki(360)); step(62, 6, 'hero', ki(540));
  step(70, 7, 'hero', () => { S.slow = 1 / 100; }); at(70.5, {slide: 'slow', to: 0.62, dur: 1.2}); at(73, {click: 'real'}); at(78, {click: 'real'});
  step(80, 8, 'front'); at(84, {slide: 'rpm', to: 0.8, dur: 2.2}); at(88, {slide: 'rpm', to: 0, dur: 1.4});
  step(90, 9, 'hero');
  step(98, 10, 'hero'); at(99, {slide: 'eps', to: 0.86, dur: 2.4}); at(104, {slide: 'eps', to: 0.375, dur: 1.6}); at(106.5, {click: 'spark'}); at(112, {click: 'spark'});
  step(118, 11, 'asm', () => sim.act('asm_demo'));
  return ev.sort((a, b) => a.at - b.at);
}

export function runEngineSelfCheck() {
  const checks = [
    Math.abs(cm3(VCT) - 109.17) < 0.1,
    Math.abs(fromTDC(0)) < 1e-9 && Math.abs(fromTDC(180) - E.S) < 1e-9,
    liftIn(90, false) > 0.99 && liftEx(90, false) === 0,
    liftIn(0, true) > 0 && liftEx(0, true) > 0,
    cycleWork({eps: 9, spark: true}).W > 50 && cycleWork({eps: 9, spark: false}).W <= 0.5,
    ORDER.length === 15,
  ];
  return {pass: checks.filter(Boolean).length, total: checks.length};
}
