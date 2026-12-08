// Điều phối 3 Không gian Khoa học Độc lập Trạm 6 Chặng 4: (6A) Khởi động điện H20.8, (6B) Đánh lửa CDI H29.2 & Chia điện H20.10, (6C) Khí thải EGR/DOC/DPF H20.11.
import * as THREE from 'three';
import {computeStartIgnExhState} from './thermo_sim.js';
import {buildStarter6A} from './st6a_starter3d.js';
import {buildIgnition6B} from './st6b_ignition3d.js';
import {buildExhaust6C} from './st6c_exhaust3d.js';

export function buildStarterIgnStation() {
  const g = new THREE.Group();
  const s6A = buildStarter6A();
  const s6B = buildIgnition6B();
  const s6C = buildExhaust6C();
  g.add(s6A.group, s6B.group, s6C.group);
  g.userData = {s6A, s6B, s6C};

  function update(S, T) {
    const st6 = computeStartIgnExhState(S);
    s6A.group.visible = st6.mode === 'starter';
    s6B.group.visible = st6.mode === 'ignition';
    s6C.group.visible = st6.mode === 'exhaust_egr';
    if (s6A.group.visible) s6A.update(st6, T);
    if (s6B.group.visible) s6B.update(st6, T);
    if (s6C.group.visible) s6C.update(st6, T);
  }
  return {group: g, update};
}
