// Hiểu lệnh nói hoặc gõ. Câu dài quá 9 chữ coi là lời giảng, không phải lệnh.
export const boDau = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
const SO = {mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nhat: 1};
const co = (q, r) => new RegExp('(^| )(' + r + ')( |$)').test(q);
export function hieu(raw) {
  const q = boDau(raw); if (!q || q.split(' ').length > 9) return null;
  let m;
  // Lệnh của tiết dạy
  if ((m = q.match(/(?:^| )pha (?:thu )?(\d|mot|hai|ba|bon|tu|nam|nhat)(?: |$)/))) { const n = +m[1] || {...SO, nam: 5}[m[1]]; if (n >= 1 && n <= 5) return ['pha', n]; }
  if (co(q, 'dap an|cau tra loi')) return ['dapan'];
  if (co(q, 'cau tiep|cau sau|cau ke tiep|tiep theo|cau tiep theo')) return ['tiep'];
  if (co(q, 'cau truoc|lui lai')) return ['lui'];
  if (co(q, 'rut|thao') && co(q, 'bugi|bu gi|bu ghi|buji')) return ['rutbugi'];
  if (co(q, 'lap|gan|cam|tra') && co(q, 'bugi|bu gi|bu ghi|buji')) return ['lapbugi'];
  if (co(q, 'cat doi|cat doc|mat cat|cat ra|cat dong co|cat may')) return ['vo', 'cat'];
  if (co(q, 'trong suot|nhin xuyen|xuyen thau|xuyen')) return ['vo', 'trong'];
  if (co(q, 'nguyen khoi|vo dac|hien vo|nhin ngoai')) return ['vo', 'dac'];
  if (co(q, 'lam lai|ve dau|dat lai|bat dau lai')) return ['lai'];
  if (co(q, 'rap|rap lai|lap lai|gom lai|dong lai|lap rap')) return ['bung', 0];
  if (co(q, 'bung|bung ra|thao ra|tach ra|thao roi|tach roi|thao dong co|thao may|tach dong co')) return ['bung', 1];
  if ((m = q.match(/(?:^| )(?:ki|ky) (?:thu )?(\d|mot|hai|ba|bon|tu|nhat)(?: |$)/))) { const n = +m[1] || SO[m[1]]; if (n >= 1 && n <= 4) return ['ki', n]; }
  if (co(q, 'ki nap|ky nap')) return ['ki', 1]; if (co(q, 'ki nen|ky nen')) return ['ki', 2];
  if (co(q, 'ki no|ky no|ki chay|ky chay|sinh cong')) return ['ki', 3]; if (co(q, 'ki thai|ky thai|ki xa|ky xa')) return ['ki', 4];
  // Bỏ dấu thì "đúng", "dùng" trùng "dừng" và "cháy" trùng "chạy": có dấu thì phải đúng chữ mới nhận
  const tho = String(raw).toLowerCase().normalize('NFC'), dau = /[^\x00-\x7f]/.test(tho);
  if (co(q, 'ngung|tat may') || co(q, 'dung') && (!dau || /dừng/.test(tho))) return ['dung'];
  if (co(q, 'no may|khoi dong') || co(q, 'chay') && (!dau || /chạy/.test(tho))) return ['no'];
  if ((m = q.match(/(?:xoay|quay)(?: \w+){0,3} (trai|phai|len|xuong)(?: |$)/))) return ['xoay', m[1]];
  if (/^(xoay|quay)( di| hinh| dong co| may)?$/.test(q)) return ['xoay', 'phai'];
  if (co(q, 'phong to|to len|lai gan')) return ['phong', 1.3]; if (co(q, 'thu nho|nho lai|lui ra')) return ['phong', 1 / 1.3];
  const CUM = [['pitong', 'pit tong|pitong|pittong|pit ton'], ['truyen', 'thanh truyen|tay bien'], ['khuyu', 'truc khuyu|banh da|cot may'], ['xilanh', 'xi lanh|xilanh|xy lanh'], ['nap', 'nap may|nap xi lanh|quy lat'], ['bugi', 'bugi|bu gi|bu ghi'], ['phoikhi', 'xupap|xu pap|su pap|truc cam|co mo|phan phoi khi|phoi khi']];
  for (const [id, r] of CUM) if (co(q, r)) return ['cum', id];
  return null;
}
