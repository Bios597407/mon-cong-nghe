// Đang kéo thanh trượt thì chỉ thay chữ số quanh nó, giữ nguyên thanh; vẽ lại cả khung là thanh tuột khỏi tay.
export function capNhatThanh(g, html) {
  const t = document.createElement('div'); t.innerHTML = html;
  for (let i = 0; i < 2; i++) g.children[i].replaceWith(t.children[0]);
  const moi = t.querySelectorAll('.vl-slrow');
  g.querySelectorAll('.vl-slrow').forEach((h, i) => {
    if (!moi[i]) return; h.lastElementChild.replaceWith(moi[i].lastElementChild);
    const a = h.querySelector('input'); if (a !== document.activeElement) a.value = moi[i].querySelector('input').value;
  });
  const r = g.querySelector('#runBtn'), r2 = t.querySelector('#runBtn'); if (r && r2) r.textContent = r2.textContent;
}
