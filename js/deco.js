'use strict';
// DANIELS FREIZEITPARK – zusätzliche Deko: Buden entlang des Hauptwegs, Ballonwagen, kleines Kinderkarussell am Weg zum Büro,
// Deko-Attraktion "Teetassen" auf dem alten Büro-Gelände im Norden. Nur Optik + Kollision, keine Missionen.
(function () {
  const F = FP, T = F.T, W = F.W, scene = F.scene;
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(0.5, 0.5, 1, 14), CONE = new T.ConeGeometry(0.5, 1, 14), SPH = new T.SphereGeometry(0.5, 12, 8);
  const m = F.m, rng = F.srng ? F.srng(4711) : Math.random;
  const COLS = ['#c0303a', '#e0a030', '#3070c0', '#30a060', '#a040b0', '#e06090'];
  const spin = [];
  // Imbiss-/Spielbude mit gestreiftem Dach und Schild
  function booth(x, z, ry, i, label) {
    const g = F.grp(scene, x, 0, z, ry), c = COLS[i % COLS.length];
    m(g, BOX, F.mat('#4a3426'), 0, 1.1, 0, 3, 2.2, 2.4);
    m(g, BOX, F.mat('#2a1c14'), 0, 1.05, 1.21, 2.6, 0.9, 0.04);
    m(g, BOX, F.mat('#6a5040'), 0, 1.05, 1.35, 3, 0.1, 0.4);
    for (let k = 0; k < 6; k++) m(g, BOX, F.mat(k % 2 ? '#f0e8d8' : c), -1.25 + k * 0.5, 2.45, 0.35, 0.5, 0.12, 3.1, -0.25, 0, 0);
    if (label) F.sign(g, label, 0, 2.95, 1.25, 2.6, 0.5, '#fff2c0', '#2a1410', 0);
    m(g, SPH, F.basic('#ffc870'), -1.3, 2.25, 1.6, 0.14, 0.14, 0.14); m(g, SPH, F.basic('#ffc870'), 1.3, 2.25, 1.6, 0.14, 0.14, 0.14);
    W.colBox(x, z, 3.2, 2.6, 2.4);
    W.lightSpots.push({ x: x + Math.sin(ry) * 1.6, y: 2.4, z: z + Math.cos(ry) * 1.6, c: '#ffc070', i: 0.8, pw: true, dist: 12 });
  }
  // Ballonwagen
  function balloons(x, z) {
    const g = F.grp(scene, x, 0, z);
    m(g, BOX, F.mat('#5a3a2a'), 0, 0.5, 0, 1.2, 0.6, 0.8); for (const s of [-1, 1]) m(g, CYL, F.mat('#222'), s * 0.5, 0.2, 0.42, 0.4, 0.08, 0.4, Math.PI / 2, 0, 0);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, r = 0.3 + (k % 3) * 0.15, h = 2.4 + (k % 4) * 0.25; m(g, SPH, F.mat(COLS[k % COLS.length]), Math.cos(a) * r, h, Math.sin(a) * r, 0.42, 0.52, 0.42); m(g, BOX, F.mat('#ddd'), Math.cos(a) * r * 0.5, (h + 0.8) / 2, Math.sin(a) * r * 0.5, 0.01, h - 0.8, 0.01); }
    W.colBox(x, z, 1.3, 1, 1.2);
  }
  // Kinderkarussell (dreht sich nur mit Strom)
  function carousel(x, z, r) {
    const g = F.grp(scene, x, 0, z);
    m(g, CYL, F.mat('#6a5a4a'), 0, 0.2, 0, r * 2, 0.4, r * 2);
    m(g, CYL, F.mat('#c8b070'), 0, 2, 0, 0.4, 4, 0.4);
    const top = F.grp(g, 0, 4, 0); m(top, CONE, F.mat('#b02030'), 0, 0.8, 0, r * 2.2, 1.6, r * 2.2);
    for (let k = 0; k < 12; k++) m(top, SPH, F.basic('#ffd890'), Math.cos(k / 12 * 6.28) * r * 1.05, 0, Math.sin(k / 12 * 6.28) * r * 1.05, 0.18, 0.18, 0.18);
    const rot = F.grp(g, 0, 0.4, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, px = Math.cos(a) * r * 0.7, pz = Math.sin(a) * r * 0.7; m(rot, CYL, F.mat('#d8c080'), px, 1.8, pz, 0.08, 3.4, 0.08); const h = F.grp(rot, px, 0.9, pz, -a); m(h, BOX, F.mat(k % 2 ? '#e8e0d0' : '#4a3020'), 0, 0, 0, 0.35, 0.6, 1.2); m(h, BOX, F.mat(k % 2 ? '#e8e0d0' : '#4a3020'), 0, 0.35, 0.55, 0.3, 0.5, 0.3); }
    spin.push({ g: rot, top, sp: 0.5 });
    W.colBox(x, z, r * 2, r * 2, 4.5);
    W.lightSpots.push({ x, y: 5, z, c: '#ffb070', i: 1.3, pw: true, dist: 24 });
  }
  // Teetassen-Fahrgeschäft
  function teacups(x, z) {
    const g = F.grp(scene, x, 0, z);
    m(g, CYL, F.mat('#3a4a5a'), 0, 0.1, 0, 22, 0.2, 22);
    const rot = F.grp(g, 0, 0.2, 0);
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, cup = F.grp(rot, Math.cos(a) * 7, 0, Math.sin(a) * 7); m(cup, CYL, F.mat(COLS[k % COLS.length]), 0, 0.7, 0, 2.6, 1.3, 2.6); m(cup, CYL, F.mat('#1a1a1a'), 0, 1.36, 0, 2.2, 0.05, 2.2); m(cup, new T.TorusGeometry(0.4, 0.1, 6, 12), F.mat(COLS[k % COLS.length]), 1.4, 0.8, 0, 1, 1, 1); spin.push({ g: cup, sp: 1.3 }); }
    m(g, CYL, F.mat('#e0d0b0'), 0, 1, 0, 3, 2, 3); m(g, CONE, F.mat('#c03040'), 0, 2.6, 0, 3.6, 1.3, 3.6);
    spin.push({ g: rot, sp: 0.35 });
    W.addCol(x - 11, z - 11, x + 11, z + 11, 1.6, 'low');
    F.sign(scene, 'TEETASSEN', x, 4.2, z + 11.5, 6, 1, '#ffd0e0', '#401020', 0);
    W.lightSpots.push({ x, y: 6, z, c: '#ff90c0', i: 1.4, pw: true, dist: 30 });
  }
  // Hauptweg Eingang → Ring: Buden links und rechts
  const names = ['ZUCKERWATTE', 'POMMES', 'DOSENWERFEN', 'CREPES', 'ENTENANGELN', 'POPCORN', 'LOSE', 'EIS'];
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = 455 + Math.floor(i / 2) * 32; booth(s * 11.5, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, i, names[i]); }
  for (const [x, z] of [[-9, 470], [9, 535], [-9, 545]]) balloons(x, z);
  // Weg zum Büro: Karussell + Buden
  carousel(-300, 576, 5);
  booth(-160, 586, Math.PI, 3, 'GRILL'); booth(-420, 566, Math.PI, 5, 'SCHIESSBUDE');
  // altes Büro-Gelände im Norden: Teetassen + Buden
  teacups(0, -600);
  booth(-18, -586, Math.PI / 2, 2, 'LIMO'); booth(18, -586, -Math.PI / 2, 4, 'BREZELN');
  W.upd.push((dt) => { for (const s of spin) s.g.rotation.y += dt * s.sp * (W.power ? 1 : 0); });
})();
