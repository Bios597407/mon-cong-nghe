// Lệnh nói của chặng hộp số. Câu dài quá 9 chữ coi là lời giảng, không phải lệnh.
import {boDau} from '../../dong-co/ar/loi_noi.js';
const co = (q, r) => new RegExp('(^| )(' + r + ')( |$)').test(q), SO = {mot: '1', hai: '2', ba: '3', bon: '4', tu: '4', nhat: '1'};
export function hieu(raw) {
  const q = boDau(raw); if (!q || q.split(' ').length > 9) return null; let m;
  if (co(q, 'dap an|cau tra loi')) return ['dapan'];
  if (co(q, 'cau tiep|cau sau|cau ke tiep|tiep theo')) return ['tiep']; if (co(q, 'cau truoc')) return ['lui'];
  if (co(q, 'nha|tha|buong|dong') && co(q, 'con|li hop|ly hop')) return ['con', false];
  if (co(q, 'dap|giu|cat') && co(q, 'con|li hop|ly hop')) return ['con', true];
  if (co(q, 'so lui|so r|so de')) return ['so', 'R']; if (co(q, 'ra so|so mo|ve mo|trung gian|so khong|so n')) return ['so', 'N'];
  if ((m = q.match(/(?:^| )so (?:thu )?([1-4]|mot|hai|ba|bon|tu|nhat)(?: |$)/))) return ['so', SO[m[1]] || m[1]];
  if (co(q, 'lam lai|ve dau|dat lai')) return ['lai'];
  return null;
}
