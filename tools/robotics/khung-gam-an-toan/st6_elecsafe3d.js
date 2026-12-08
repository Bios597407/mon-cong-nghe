// Điều phối 4 Không gian Khoa học Độc lập Trạm 6: (6A) Điện & Bendix, (6B) Đèn & Tablo, (6C) Buồng lái Đai & Túi khí, (6D) Đối đầu 50m & Đổ đèo.
import * as THREE from 'three';
import {computeElecSafetyState} from './kinematics_sim.js';
import {buildBendixSupply3D} from './st6_bendix3d.js';
import {buildExtLights3D} from './st6_lights3d.js';
import {buildCockpitSrs3D} from './st6_cockpit_srs3d.js';
import {buildSafety50m3D} from './st6_safety50m3d.js';

export function buildElecSafetyStation() {
  const g = new THREE.Group();
  const s6A = buildBendixSupply3D();
  const s6B = buildExtLights3D();
  const s6C = buildCockpitSrs3D();
  const s6D = buildSafety50m3D();
  g.add(s6A.group, s6B.group, s6C.group, s6D.group);
  g.userData = {s6A, s6B, s6C, s6D};

  function update(S, T) {
    const es = computeElecSafetyState(S);
    s6A.group.visible = es.mode === 'bendix_supply';
    s6B.group.visible = es.mode === 'ext_lights';
    s6C.group.visible = es.mode === 'cockpit_srs';
    s6D.group.visible = es.mode === 'safety_50m';
    if (s6A.group.visible) s6A.update(es, T);
    if (s6B.group.visible) s6B.update(es, T);
    if (s6C.group.visible) s6C.update(es, T);
    if (s6D.group.visible) s6D.update(es, T, S);
  }
  return {group: g, update};
}
