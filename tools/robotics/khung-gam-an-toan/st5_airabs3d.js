// Trạm 5 CAD 3D (Điều phối): Phanh Khí nén S-Cam 12 CT (st5_air3d.js) & Sa bàn Phanh ướt Có/Tắt ABS (st5_abs3d.js).
import * as THREE from 'three';
import {Y0, makeRoadbed} from './cad_chs.js';
import {computeAirAbsState} from './kinematics_sim.js';
import {buildPneumatic12Group} from './st5_air3d.js';
import {buildAbsWetGroup} from './st5_abs3d.js';

export function buildAirAbsStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.88, 0.42, hRoad, true));
  const pne = buildPneumatic12Group(yTop);
  const abs = buildAbsWetGroup(yTop);
  g.add(pne.group, abs.group);
  g.userData = {pne: pne.group.userData, abs: abs.group.userData};

  function update(S, T) {
    const ab = computeAirAbsState(S), isAbs = S.airMode === 'abs_wet';
    pne.group.visible = !isAbs; abs.group.visible = isAbs;
    if (!isAbs) pne.update(ab, T);
    else abs.update(ab, S, T);
  }
  return {group: g, update};
}
