// Làm sáng chi tiết đang mở hồ sơ: phủ một lớp xanh trong suốt đúng hình chi tiết đó, không đụng tới vật liệu gốc.
// (Cách cũ sao chép vật liệu lúc mở trang nên bỏ sót hầu hết chi tiết kim loại, và làm vài chỗ đổi màu theo trạng thái bị đứng màu.)
import * as THREE from 'three';

export function taoSang(root) {
  let dang = null, lop = [];
  const mau = new THREE.MeshBasicMaterial({color: '#0ea5e9', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide, toneMapped: false});
  const go = () => { for (const l of lop) { l.removeFromParent(); if (l.material !== mau) l.material.dispose(); } lop = []; };
  const phu = (x) => {
    const goc = Array.isArray(x.material) ? x.material[0] : x.material; let m = mau;
    if (goc?.clippingPlanes?.length) { m = mau.clone(); m.clippingPlanes = goc.clippingPlanes; m.clipIntersection = goc.clipIntersection; }
    const l = x.isInstancedMesh ? new THREE.InstancedMesh(x.geometry, m, x.count) : new THREE.Mesh(x.geometry, m);
    if (x.isInstancedMesh) l.instanceMatrix = x.instanceMatrix;
    l.renderOrder = 5; l.raycast = () => {}; l.userData.lopSang = true; l.frustumCulled = x.frustumCulled; x.add(l); return l;
  };
  return (khoa, T = 0) => {
    if ((khoa || null) !== dang) {
      go(); dang = khoa || null; const ds = [];
      if (dang) root.traverse((x) => { if (x.isMesh && x.userData.part === dang) ds.push(x); });
      lop = ds.map(phu);
    }
    if (dang) { const k = 0.40 + 0.18 * Math.sin(T * 6); for (const l of lop) l.material.opacity = k; }
    return lop.length;
  };
}
