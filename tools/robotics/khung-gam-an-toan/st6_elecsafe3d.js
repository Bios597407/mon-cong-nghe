// Điều phối 3 Không gian Khoa học Độc lập Trạm 6: (6A) Điện & Bendix H30.1, (6B) Đèn H26.3 & Khoang lái Tablo/SRS, (6C) Đối đầu 50m & Đổ đèo.
import * as THREE from 'three';
import {computeElecSafetyState} from './kinematics_sim.js';
import {buildBendixSupply3D} from './st6_bendix3d.js';
import {buildCabinLights3D} from './st6_cabin_lights3d.js';
import {buildSafety50m3D} from './st6_safety50m3d.js';

export function buildElecSafetyStation() {
  const g = new THREE.Group();
  const s6A = buildBendixSupply3D();
  const s6B = buildCabinLights3D();
  const s6C = buildSafety50m3D();
  g.add(s6A.group, s6B.group, s6C.group);
  g.userData = {s6A, s6B, s6C};

  function update(S, T) {
    const es = computeElecSafetyState(S);
    s6A.group.visible = es.mode === 'bendix_supply';
    s6B.group.visible = es.mode === 'cabin_lights';
    s6C.group.visible = es.mode === 'safety_50m';
    if (s6A.group.visible) s6A.update(es, T);
    if (s6B.group.visible) s6B.update(es, T);
    if (s6C.group.visible) s6C.update(es, T, S);
  }
  return {group: g, update};
}
