// Mốc Pha Vật Lí, Hồ sơ Kỹ thuật 3D Inspector, Dự đoán 3 pha, Thử thách Kỹ sư & Tình huống Sự cố (SGK CN11 Chương II).
export const STATION_PHASES = {
  tensile: [[0.008, '1·Đàn hồi'], [0.18, '2·Chảy dẻo σch'], [0.52, '3·Đỉnh bền σb'], [0.85, '4·Thắt cổ / Đứt']],
  forge: [[0.05, '1·Đặt phôi đe'], [0.30, '2·Nhát đập đầu'], [0.60, '3·Biến dạng / Vỡ'], [0.92, '4·Kiểm tra độ dẹt']],
  cast: [[0.08, '1·Nghiêng gáo'], [0.42, '2·Rót thẳng đứng'], [0.78, '3·Điền lòng khuôn'], [0.96, '4·Đông đặc / Co']],
  corrode: [[0.05, '0h·Ban đầu'], [0.35, '250h·Ố bề mặt'], [0.70, '500h·Ăn mòn'], [0.98, '720h·Kết luận']],
  smart: [[0.02, '1·Hình gốc 0°'], [0.45, '2·Uốn lạnh'], [0.88, '3·Uốn cực đại']],
};

export const PART_INFO = {
  loadcell: {title: 'Cảm biến lực kéo Loadcell & Dầm động', ref: 'Bài 4 · SGK cũ tr.74', desc: 'Đo lực kéo F tức thời chia tiết diện S₀ để vẽ ứng suất σ (MPa = N/mm²) và tìm giới hạn bền kéo σbk.'},
  ngam_kep: {title: 'Ngàm kẹp mẫu kéo tiêu chuẩn', ref: 'Thử kéo cơ học TCVN', desc: 'Giữ chặt hai đầu vai mẫu; có thể nắm kéo dầm trên đi lên để tăng biến dạng ε.'},
  bua_ren: {title: 'Đầu búa máy & Dầm dẫn hướng rèn', ref: 'Bài 4 tr.24 & Bài 5 tr.28', desc: 'Đập cùng lực xuống đầu mẫu: mẫu dẹt nhiều là tính dẻo/biến dạng cao; mẫu nứt vỡ vụn là tính giòn lớn (cấm rèn!).'},
  de_ren: {title: 'Đe thép chịu xung lực rèn dập', ref: 'Bài 4 · tr.22, 24', desc: 'Đỡ phôi trên mặt bàn chuẩn; nghe tiếng vang thanh (thép/đồng/nhôm), tiếng cộc đục (gang/nhựa rắn) hay tiếng bộp êm (cao su).'},
  gao_rot: {title: 'Gáo rót kim loại lỏng / Phễu ép nhựa', ref: 'Bài 4 tr.22 & Bài 5 tr.26–27', desc: 'Nghiêng quanh miệng vòi để dòng lỏng rơi thẳng đứng theo trọng lực vào cốc rót; thử khả năng đúc & tái chế nhiệt.'},
  khuon_cat: {title: 'Hòm khuôn cát cắt bổ (Cốc rót – Đậu hơi)', ref: 'Tính công nghệ đúc tr.19, 22', desc: 'Quan sát độ điền đầy hốc mỏng (Gang 96% sắc nét vs Thép 42% dễ lõm co) và đối chứng Nhựa dẻo chảy lại với Nhựa rắn không chảy lại.'},
  voi_muoi: {title: 'Vòi phun mù muối / hơi acid', ref: 'Bài 4 tr.21–22 & Bài 5 tr.26', desc: 'Phun sương dung dịch NaCl/acid gia tốc tới 720 giờ để kiểm tra tính chất hóa học (chống oxi hóa và ăn mòn).'},
  gia_chu_v: {title: 'Giá đỡ chữ V cách điện buồng muối', ref: 'Tiêu chuẩn thử ăn mòn', desc: 'Đỡ tấm mẫu nghiêng chuẩn trong buồng kín không gây ăn mòn điện hóa tiếp xúc.'},
  coc_nitinol: {title: 'Cốc thủy tinh đun nước thử Nitinol', ref: 'Bài 6 · Hình 6.5 SGK tr.32', desc: 'Thí nghiệm gốc SGK: dây Nitinol uốn cong trong nước lạnh tự duỗi thẳng về hình ban đầu khi đun nước nóng vượt 55 °C!'},
  den_kho: {title: 'Đèn gia nhiệt / Đầu khò cao nhiệt', ref: 'Bài 6 · tr.31–33', desc: 'Nắm kéo lên/xuống để tăng giảm nhiệt độ: thử chuyển pha Nitinol (>55 °C) hoặc thử rào cản nhiệt FGM chịu lửa 2000 °C.'},
  ban_may: {title: 'Bàn thí nghiệm & Khay 12 mẫu chuẩn SGK', ref: 'Chương II · Bài 3–6', desc: 'Bấm thường lên thanh mẫu để nạp vào Máy A (cam); giữ Shift + Bấm (hoặc gạt sang B) để nạp vào Máy B (xanh) đấu đôi!'},
};

export const PREDICTIONS = {
  tensile: {prompt: 'DỰ ĐOÁN 3 PHA: Khi kéo Đấu đôi 3D giữa Gang xám (%C > 2,14%) và Thép C45 (%C < 2,14%), hiện tượng nào đúng?',
    setup: {matId: 'gang_xam', compareId: 'thep_c45', twin: true, tempC: 25},
    options: ['Gang xám nhiều carbon hơn nên dẻo dai hơn Thép C45', 'Gang xám đứt giòn ngay ở ~0,6% không thắt cổ; Thép C45 giãn dài, đạt đỉnh 610 MPa rồi thắt cổ chai và đứt', 'Cả hai giãn 700% như cao su'],
    ans: 1, conclusion: 'Kiểm chứng Đấu đôi 3D: Mẫu Gang bên trái đứt phựt ngay đầu hành trình (giữ nguyên mặt gãy phẳng xám), còn Thép C45 bên phải giãn dẻo thắt cổ chai!'},
  forge: {prompt: 'DỰ ĐOÁN BÚA RÈN (SGK tr.24, 28): Đập búa cùng lực lên Nhựa nhiệt rắn (Bakelite) và Cao su đàn hồi?',
    setup: {matId: 'nhua_nhiet_ran', compareId: 'cao_su', twin: true, tempC: 25},
    options: ['Nhựa nhiệt rắn giòn nứt vỡ vụn; Cao su đàn hồi nảy búa lại không vỡ và giữ nguyên chiều cao', 'Cả hai đều dẹt mỏng vĩnh viễn như đồng và nhôm', 'Cao su vỡ vụn còn nhựa nhiệt rắn nảy lại'],
    ans: 0, conclusion: 'Kiểm chứng 3D (SGK tr.28): Nhựa nhiệt rắn có tính giòn đập dễ vỡ; ngược lại Cao su đàn hồi mềm dẻo đập không vỡ!'},
  cast: {prompt: 'DỰ ĐOÁN TÁI CHẾ NHIỆT (SGK tr.26–27): Nung lại phế phẩm Nhựa nhiệt dẻo (PA/PP) cạnh Nhựa nhiệt rắn (Epoxy) ở 235 °C?',
    setup: {matId: 'nhua_nhiet_deo', compareId: 'nhua_nhiet_ran', twin: true, tempC: 235},
    options: ['Cả hai chảy lỏng giống nhau để đúc lại', 'Nhựa nhiệt dẻo chảy mềm điền khuôn tái chế được; Nhựa nhiệt rắn đóng rắn vĩnh viễn không chảy lại!', 'Nhựa nhiệt rắn chảy nhanh hơn nhựa nhiệt dẻo'],
    ans: 1, conclusion: 'Kiểm chứng 3D (SGK tr.26–27): Nhựa nhiệt dẻo chảy vào lòng khuôn (94%), còn Nhựa nhiệt rắn vẫn cứng, không nóng chảy tái sinh; nung quá khoảng 320 °C thì hóa than đen!'},
  corrode: {prompt: 'DỰ ĐOÁN ĂN MÒN 720 GIỜ: Đặt Thép carbon C45 cạnh Thép hợp kim Inox (Cr–Ni) trong buồng mù muối?',
    setup: {matId: 'thep_c45', compareId: 'thep_inox', twin: true, tempC: 40},
    options: ['Thép C45 gỉ nâu đỏ hao hụt tiết diện; Thép hợp kim Inox sáng bóng nhờ màng Cr₂O₃', 'Cả hai cùng gỉ đỏ như nhau vì đều chứa sắt', 'Inox gỉ nhanh hơn Thép C45'],
    ans: 0, conclusion: 'Kiểm chứng Đấu đôi 3D (SGK tr.21–22): Thép carbon chịu ăn mòn kém bị oxi hóa mạnh; Thép hợp kim Cr–Ni chống ăn mòn vượt trội!'},
  smart: {prompt: 'DỰ ĐOÁN HÌNH 6.5 SGK TR.32: Uốn cong dây Nitinol và dây Đồng thau trong nước lạnh rồi đun nước nóng lên 75 °C?',
    setup: {matId: 'nitinol', compareId: 'hop_kim_dong', twin: true, tempC: 75},
    options: ['Cả hai dây đều cong gập xuống thêm', 'Dây Nitinol trong cốc nước nóng tự duỗi thẳng về hình dạng ban đầu; dây Đồng thau vẫn cong nguyên!', 'Dây Đồng thẳng lại còn Nitinol đứng im'],
    ans: 1, conclusion: 'Kiểm chứng Hình 6.5 SGK tr.32: Vượt 55 °C, dây Nitinol chuyển pha Austenite tự khôi phục hình gốc kèm chuông báo, còn Đồng giữ biến dạng dẻo vĩnh viễn!'},
};

export const CHALLENGES = [
  {id: 'than_may', part: 'Thân máy tiện & vỏ động cơ nhiều hốc phức tạp chịu nén', req: 'Đúc điền đầy vách mỏng sắc nét, chịu nén cao (σbn ~ 680 MPa), tắt rung, giá rẻ.', best: 'gang_xam',
    why: 'Gang xám có tính đúc rất tốt, bền nén 680 MPa gấp ~4 lần bền kéo và giá rẻ (SGK tr.22 & tr.74).',
    wrongWhy: (m) => m.castability < 0.5 ? `${m.name} tính đúc kém (${Math.round(m.castability * 100)}%), dễ rỗ co!` : `${m.name} đắt hơn và tắt rung kém hơn Gang xám.`},
  {id: 'truc_khuyu', part: 'Trục khuỷu & bánh răng chịu tải kéo – uốn – va đập', req: 'Cơ tính tổng hợp cao, rèn dập & cắt gọt tốt, không gãy giòn.', best: 'thep_c45',
    why: 'Thép carbon C45 bền kéo 610 MPa, tôi, ram đạt ~42 HRC, rèn và cắt gọt tốt (SGK tr.22).',
    wrongWhy: (m) => m.brittle > 0.6 ? `NGUY HIỂM: ${m.name} giòn, chịu va đập sẽ gãy vỡ!` : `${m.name} chưa tối ưu bền–dẻo–kinh tế bằng Thép C45.`},
  {id: 'bac_lot', part: 'Bạc lót ổ trượt & bánh vít truyền động êm ít mòn', req: 'Kim loại màu ma sát thấp với trục thép, dẫn nhiệt tốt, chống gỉ.', best: 'hop_kim_dong',
    why: 'Hợp kim đồng (đồng thanh/đồng thau) dẫn nhiệt tốt, ma sát nhỏ, chuyên làm ổ trượt và bánh vít (SGK tr.23).',
    wrongWhy: (m) => `${m.name} không có tính chống kẹt xước ổ trượt ưu việt như Hợp kim đồng (SGK tr.23).`},
  {id: 'cong_tac', part: 'Vỏ cầu dao điện & thanh nẹp cách nhiệt bếp/lò điện', req: 'Cách điện tuyệt đối, gặp nhiệt cao không chảy nhão biến dạng, giá rẻ.', best: 'nhua_nhiet_ran',
    why: 'Nhựa nhiệt rắn cách điện, cứng bền ở nhiệt độ cao, không nóng chảy lại (SGK tr.27).',
    wrongWhy: (m) => m.conductive ? `${m.name} dẫn điện — gây điện giật nguy hiểm!` : m.thermoplastic ? `Nhựa nhiệt dẻo sẽ chảy mềm biến dạng khi nóng!` : `${m.name} quá mềm đàn hồi, không giữ cứng chân cực điện.`},
  {id: 'sam_lop', part: 'Lốp xe, vòng đệm giảm chấn khớp trục & đai truyền', req: 'Đàn hồi cực lớn (giãn 700–800%), giảm chấn động, cách âm.', best: 'cao_su',
    why: 'Cao su đàn hồi giãn tới 700–800%, đập không vỡ, hấp thụ rung chấn tuyệt vời (SGK tr.27).',
    wrongWhy: (m) => `${m.name} không có độ giãn đàn hồi 700–800% và khả năng giảm chấn như Cao su.`},
  {id: 'lop_phu_nano', part: 'Lớp phủ siêu cứng chống mài mòn bạc trục & robot mini y tế', req: 'Cấu trúc cỡ nanômét siêu nhẹ – siêu bền, độ cứng bề mặt ~1400 HV (gấp khoảng 2 lần thép tôi).', best: 'nano_cnt',
    why: 'Vật liệu Nano tạo lớp phủ chống mài mòn/ăn mòn và chế tạo robot mini y tế, hàng không (SGK tr.30).',
    wrongWhy: (m) => `${m.name} là vật liệu kích thước thường, không tạo được lớp phủ cỡ nanômét siêu bền.`},
  {id: 'vo_f1', part: 'Vỏ xe đua Công thức 1 (Hình 6.1) & cánh tua-bin gió', req: 'Nhẹ ρ < 2 g/cm³, cứng vững, không gỉ, bền kéo > 850 MPa, chế tạo được tấm vỏ lớn.', best: 'composite',
    why: 'Composite sợi carbon nền epoxy nhẹ 1,58 g/cm³ nhưng bền kéo 880 MPa (SGK tr.30–31).',
    wrongWhy: (m) => m.rho > 2.5 ? `${m.name} quá nặng (ρ = ${m.rho} g/cm³)!` : `${m.name} nhẹ nhưng độ bền kéo quá thấp hoặc đắt cho vỏ diện tích lớn.`},
  {id: 'ten_lua', part: 'Vỏ động cơ tên lửa chịu chênh nhiệt 2000 °C → 1000 °C (Hình 6.4)', req: 'Mặt ngoài chịu lửa 2000 °C, mặt trong dẻo dai, không bong tách mặt phân cách.', best: 'fgm',
    why: 'Vật liệu biến thiên FGM chuyển tiếp liên tục gốm → kim loại trên 10 mm, chống bong tách sốc nhiệt (SGK tr.31–32).',
    wrongWhy: (m) => `${m.name} sẽ nóng chảy/phân hủy ở 2000 °C hoặc bị bong tách lớp do chuyển tiếp đột ngột!`},
];

export const CLASSROOM_CASES = [
  [{station: 'forge', matId: 'gang_xam', compareId: 'thep_c45', twin: true, prog: 0.62, tempC: 25, tab: 'curve'}, '🚨 SỰ CỐ 1: Thợ đem phôi Gang xám vào búa máy rèn! Phôi đã VỠ VỤN GIÒN vì %C > 2,14%!'],
  [{station: 'cast', matId: 'nhua_nhiet_ran', compareId: 'nhua_nhiet_deo', twin: true, prog: 0.78, tempC: 330, tab: 'micro'}, '🚨 SỰ CỐ 2: Đem vỏ công tắc Nhựa nhiệt rắn nung tới 330 °C để đúc lại → Không chảy mà CHÁY HÓA THAN!'],
  [{station: 'corrode', matId: 'thep_c45', compareId: 'thep_inox', twin: true, prog: 0.92, tempC: 45, tab: 'radar'}, '🚨 SỰ CỐ 3: Dùng Thép carbon thường không mạ trong hơi muối biển → Gỉ đỏ bám khắp bề mặt, tiết diện hao dần!'],
  [{station: 'smart', matId: 'nitinol', compareId: 'thep_c45', twin: true, prog: 0.80, tempC: 76, tab: 'curve'}, '✨ KIỂM CHỨNG HÌNH 6.5: Đun nước nóng 76 °C — Dây Nitinol thật tự bật thẳng 0°, dây Thép giả vẫn cong nguyên!'],
];
