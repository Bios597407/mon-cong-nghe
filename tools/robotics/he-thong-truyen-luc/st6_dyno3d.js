// Trạm 6 (3D Băng thử tải Dyno & An toàn vận hành · KNTT tr.119–120 H22.7 · Sách cũ Bài 32 tr.136).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState, computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';
import {Y0, makeGearX, makeWheelAssy, makePipe, makeFlowStream} from './cad_drv.js';

export function buildDynoStation() {
  const g = new THREE.Group();
  // Nhóm bản lề nâng dốc xoay quanh gờ phải (0.30, Y0, 0): dùng rotation.z = -angle để đầu xe (-X) nâng lên trên sàn!
  const rampPivot = new THREE.Group(); rampPivot.position.set(0.30, Y0, 0);
  const deck = new THREE.Mesh(rbox(0.66, 0.016, 0.25, 0.004), MAT.anod('#334155'));
  deck.position.set(-0.32, 0.010, 0); deck.receiveShadow = true; rampPivot.add(deck);
  const yc = 0.092;

  // Chuỗi truyền lực thu gọn toàn tuyến: Động cơ -> Ly hợp -> Hộp số -> Các-đăng -> Cầu sau -> Bánh chủ động trên Con lăn
  const eng = makeCutHousing(0.105, 0.078, 0.068, 0.005, MAT.anod('#dc2626'), {top: false}); eng.position.set(-0.56, yc + 0.016, 0);
  const clDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 16), MAT.accent()); clDisc.rotation.z = Math.PI / 2; clDisc.position.set(-0.48, yc, 0);
  const gbBox = makeCutHousing(0.115, 0.072, 0.068, 0.005, MAT.anod('#475569'), {top: false}); gbBox.position.set(-0.38, yc + 0.008, 0);
  const gbGear = makeGearX(0.022, 0.014, 14, MAT.gold(), 0.006); gbBox.add(gbGear);
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.21, 12), MAT.steel()); prop.rotation.z = Math.PI / 2; prop.position.set(-0.20, yc, 0);
  const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), MAT.anod('#1d4ed8')); rearDiff.position.set(-0.08, yc, 0);
  const rearAx = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.21, 14), MAT.steel()); rearAx.rotation.x = Math.PI / 2; rearAx.position.set(-0.08, yc, 0);
  const rWhL = makeWheelAssy(0.052, 0.026, 'z'); rWhL.position.set(-0.08, yc, -0.098);
  const rWhR = makeWheelAssy(0.052, 0.026, 'z'); rWhR.position.set(-0.08, yc, 0.098);
  const roller1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 16), MAT.alu()); roller1.rotation.x = Math.PI / 2; roller1.position.set(-0.115, 0.032, 0);
  const roller2 = roller1.clone(); roller2.position.x = -0.045;
  markKeepXray(rampPivot); tagCut(rampPivot, 'dyno_rollers');
  rampPivot.add(eng, clDisc, gbBox, prop, rearDiff, rearAx, rWhL, rWhR, roller1, roller2);

  // Thước cột hiển thị Mô-men & Cảnh báo an toàn đề/lùi cố định trên sàn
  const post = new THREE.Mesh(rbox(0.036, 0.20, 0.046, 0.004), MAT.anod('#1e293b')); post.position.set(0.28, Y0 + 0.10, -0.13);
  const ledSafe = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  ledSafe.position.set(0.28, Y0 + 0.21, -0.13); ledSafe.userData.keepXray = true;
  const pDy = makePipe([[-0.56, yc + 0.02, 0.02], [-0.38, yc + 0.02, 0.02], [-0.08, yc + 0.02, 0.02]], 0.003, MAT.glass('#22c55e'), 16);
  const sDy = makeFlowStream(pDy.curve, 12, 0.0044, '#22c55e');
  tagCut(post, 'dyno_rollers'); g.add(rampPivot, post, ledSafe, sDy.mesh);

  function update(S, T) {
    const cl = computeClutchState(S), gb = computeGearboxState(S), vm = computeVehicleMetrics(S), sp = S.speed || 0.5;
    const tiltRad = Math.atan((vm.gradePct || 0) / 100);
    rampPivot.rotation.z = -tiltRad * 0.72;
    const wEng = T * ((S.rpm || 2200) / 340) * sp;
    const wWheel = gb.ratio === 0 ? 0 : (wEng * cl.engageK) / Math.abs(gb.ratio);
    const dir = gb.isReverse ? -1 : 1;
    clDisc.rotation.x = wEng; gbGear.rotation.x = wEng * 0.7; prop.rotation.x = wWheel * 1.8 * dir;
    rWhL.rotation.z = -wWheel * dir; rWhR.rotation.z = -wWheel * dir;
    roller1.rotation.y = wWheel * 2.5 * dir; roller2.rotation.y = wWheel * 2.5 * dir;
    const warn = !!S.grindWarn || vm.stalled;
    ledSafe.material.color.set(warn ? '#ef4444' : gb.gear === 'N' ? '#38bdf8' : '#22c55e');
    ledSafe.material.emissive.set(warn ? '#ef4444' : gb.gear === 'N' ? '#38bdf8' : '#22c55e');
    sDy.update((T * 0.8 * sp) % 1, cl.engageK > 0.1 && gb.ratio !== 0, warn ? '#ef4444' : '#22c55e', 1);
  }
  return {group: g, update};
}
