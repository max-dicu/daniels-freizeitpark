'use strict';
// Daniels Freizeitpark – neuer Haupteingang: Türme, Torbogen mit Glühbirnen, Doppeltor, Zaun, Drehkreuze, Pflaster, Parkplatz.
(function () {
  const F = window.FP; if (!F || !F.W || !F.W.Dby) return;
  const T = F.T, W = F.W, d = W.Dby.tor, g = d.g;
  const L = (x, z) => [x - d.x, z - d.z]; // Welt -> lokal
  const mesh = (geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) => { const [lx, lz] = L(x, z); return F.m(g, geo, mat, lx, y, lz, sx, sy, sz, rx, ry, rz); };
  const rng = F.srng ? F.srng(77) : Math.random;

  // ---------- Texturen ----------
  const cobT = F.tex('cobble', 256, 256, (c, w, h) => {
    c.fillStyle = '#1c1b1e'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 16; row++) for (let col = 0; col < 12; col++) {
      const x = col * 22 + (row % 2 ? 11 : 0) - 6, y = row * 16, v = 52 + Math.floor(rng() * 26);
      c.fillStyle = `rgb(${v},${v - 2},${v + 4})`; c.beginPath(); c.roundRect ? c.roundRect(x + 1.5, y + 1.5, 19, 13, 4) : c.rect(x + 1.5, y + 1.5, 19, 13); c.fill();
      c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x + 3, y + 2.5, 14, 2);
    }
    F.noise(c, w, h, 2500, 0.25);
  }, 14, 8);
  const stripeT = F.tex('tstripe', 128, 256, (c, w, h) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#d8c8a4' : '#8a1a1c'; c.fillRect(0, i * 32, w, 32); }
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(40,20,10,' + (rng() * 0.25) + ')'; c.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 8 + rng() * 40); } // Rostläufe
    F.noise(c, w, h, 1800, 0.25);
  }, 3, 1);
  const brickT = F.tex('ebrick', 128, 128, (c, w, h) => {
    c.fillStyle = '#2a1a16'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 5; x++) { const v = 70 + Math.floor(rng() * 40); c.fillStyle = `rgb(${v + 30},${v * 0.45 | 0},${v * 0.35 | 0})`; c.fillRect(x * 28 + (y % 2 ? 14 : 0) - 14 + 1, y * 8 + 1, 26, 6); }
    F.noise(c, w, h, 900, 0.3);
  });
  const ironT = (key, ornate) => F.tex(key, 256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#141416'; c.strokeStyle = '#141416';
    c.fillRect(0, 14, w, 5); c.fillRect(0, h - 14, w, 5); c.fillRect(0, h * 0.55, w, 3);
    for (let x = 6; x < w; x += 16) { c.fillRect(x, 6, 3, h - 6); c.beginPath(); c.moveTo(x - 3, 8); c.lineTo(x + 1.5, 0); c.lineTo(x + 6, 8); c.fill(); }
    if (ornate) { c.lineWidth = 3; for (let x = 14; x < w; x += 32) { c.beginPath(); c.arc(x, h * 0.37, 7, 0, 7); c.stroke(); } }
  }, 1, 1);
  const fenceT = ironT('efence', false); fenceT.repeat.set(1, 1);
  const gateT = ironT('egate', true);
  const awnT = F.tex('awning', 128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8dcc0' : '#a01c1c'; c.fillRect(i * 16, 0, 16, h - 12); c.beginPath(); c.arc(i * 16 + 8, h - 12, 8, 0, Math.PI); c.fill(); } F.noise(c, w, h, 500, 0.2); });
  const bannerT = F.tex('ebanner', 64, 160, (c, w, h) => {
    c.fillStyle = '#5a0c10'; c.fillRect(0, 0, w, h - 16); c.beginPath(); c.moveTo(0, h - 16); c.lineTo(w / 2, h); c.lineTo(w, h - 16); c.fill();
    c.strokeStyle = '#d8a830'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 30);
    c.fillStyle = '#e8b838'; c.font = 'bold 44px Impact, Arial Black'; c.textAlign = 'center'; c.fillText('D', w / 2, 62);
    c.font = 'bold 11px Arial'; c.fillText('SEIT', w / 2, 92); c.fillText('1987', w / 2, 106); F.noise(c, w, h, 300, 0.25);
  });
  const mapT = F.tex('parkplan', 256, 192, (c, w, h) => {
    c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1a1a'; c.fillRect(0, 0, w, 26);
    c.fillStyle = '#fff'; c.font = 'bold 18px Impact, Arial Black'; c.textAlign = 'center'; c.fillText('PARKPLAN', w / 2, 20);
    c.strokeStyle = '#888'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 108, 62, 0, 7); c.stroke();
    const cols = ['#c03030', '#3070c0', '#30a050', '#d0a020', '#8040b0', '#e07020'];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = cols[i % 6]; c.beginPath(); c.arc(w / 2 + Math.cos(a) * 62, 108 + Math.sin(a) * 62, 9, 0, 7); c.fill(); }
    c.fillStyle = '#c02020'; c.beginPath(); c.arc(w / 2, 176, 6, 0, 7); c.fill(); c.font = 'bold 10px Arial'; c.fillStyle = '#300'; c.fillText('SIE SIND HIER', w / 2, 190);
    for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(60,30,10,' + rng() * 0.2 + ')'; c.fillRect(rng() * w, rng() * h, 3, 3); }
    c.fillStyle = 'rgba(120,0,0,.55)'; c.font = 'bold 30px Impact'; c.save(); c.translate(w / 2, 110); c.rotate(-0.25); c.fillText('LAUF', 0, 10); c.restore();
  });
  const glowT = F.tex('eglow', 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const poolT = F.tex('epool', 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,190,110,.55)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const glowSprite = (x, y, z, s, col, op) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: op })); const [lx, lz] = L(x, z); sp.position.set(lx, y, lz); sp.scale.set(s, s, 1); g.add(sp); return sp; };
  const pool = (x, z, s, op) => { const p = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: poolT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: op || 0.6 }), x, 0.07, z, s, s, 1, -Math.PI / 2); return p; };

  const M = {
    cob: new T.MeshStandardMaterial({ map: cobT, roughness: 0.55, metalness: 0.15, color: '#9a98a0' }),
    stripe: new T.MeshLambertMaterial({ map: stripeT }),
    brick: new T.MeshLambertMaterial({ map: brickT }),
    iron: F.std('#1a1a1e', { metalness: 0.7, roughness: 0.45 }),
    gold: F.std('#b08a30', { metalness: 0.8, roughness: 0.35 }),
    red: F.mat('#7a1418'), dred: F.mat('#3a0a0c'), cream: F.mat('#cfc0a0'), stone: F.mat('#34323a'),
    fence: new T.MeshLambertMaterial({ map: fenceT, transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
    gate: new T.MeshStandardMaterial({ map: gateT, transparent: true, alphaTest: 0.4, side: T.DoubleSide, metalness: 0.6, roughness: 0.5, color: '#9a9aa4' })
  };

  W.noGrass = (W.noGrass || []).concat([[-38, 569, 38, 607], [-70, 606, 70, 704]]);
  // ---------- Pflaster ----------
  mesh(F.BOX, M.cob, 0, 0.03, 588, 76, 0.05, 36).receiveShadow = true;
  // Bordstein-Kante
  for (const z of [570, 606]) mesh(F.BOX, M.stone, 0, 0.09, z, 76, 0.18, 0.5);
  for (const x of [-38, 38]) mesh(F.BOX, M.stone, x, 0.09, 588, 0.5, 0.18, 36);

  // ---------- Türme ----------
  const TW = 10.6;
  for (const s of [-1, 1]) {
    const x = s * TW, z = 606;
    mesh(F.BOX, M.brick, x, 1.2, z, 3.6, 2.4, 3.6);
    mesh(F.BOX, M.stone, x, 2.5, z, 3.9, 0.3, 3.9);
    mesh(new T.CylinderGeometry(1.35, 1.5, 11, 16), M.stripe, x, 8.1, z);
    mesh(new T.CylinderGeometry(1.75, 1.75, 0.5, 16), M.gold, x, 13.8, z);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; mesh(F.BOX, M.red, x + Math.cos(a) * 1.6, 14.4, z + Math.sin(a) * 1.6, 0.5, 0.7, 0.5, 0, -a, 0); }
    // Dach: rot/creme gestreift
    const roof = new T.ConeGeometry(2.3, 5, 12, 1, true); const cols = []; const pos = roof.attributes.position;
    for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); const k = Math.floor((a + Math.PI) / (Math.PI * 2) * 12) % 2; const cc = new T.Color(k ? '#d8c8a4' : '#8a1a1c'); cols.push(cc.r, cc.g, cc.b); }
    roof.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    mesh(roof, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }), x, 17.1, z);
    mesh(F.SPH, M.gold, x, 19.75, z, 0.25);
    mesh(F.CYL, M.iron, x, 20.6, z, 0.04, 1.8, 0.04);
    // zerfetzte Fahne
    const flag = mesh(new T.PlaneGeometry(1.6, 0.8, 6, 1), new T.MeshLambertMaterial({ color: '#8a1418', side: T.DoubleSide }), x + 0.8, 21.1, z);
    flag.userData.flag = true; (W._eFlags = W._eFlags || []).push(flag);
    // Fenster-Schlitz mit schwachem Licht
    for (const zz of [z - 1.36, z + 1.36]) mesh(F.BOX, F.basic('#3a2410'), x, 9.5, zz, 0.35, 1.2, 0.05);
    W.colBox(x, z, 3.8, 3.8, 22);
  }

  // ---------- Torbogen + Leuchtschrift + Glühbirnen ----------
  const AR = TW, AY = 12.2;
  const arch = new T.TorusGeometry(AR, 0.55, 8, 40, Math.PI);
  mesh(arch, M.red, 0, AY, 606);
  mesh(new T.TorusGeometry(AR - 0.75, 0.16, 6, 40, Math.PI), M.gold, 0, AY, 606.3);
  mesh(new T.TorusGeometry(AR - 0.75, 0.16, 6, 40, Math.PI), M.gold, 0, AY, 605.7);
  // Schildtafel
  mesh(F.BOX, M.dred, 0, 15.2, 606, 17.4, 3.0, 0.4);
  mesh(F.BOX, M.gold, 0, 16.75, 606, 17.8, 0.18, 0.5); mesh(F.BOX, M.gold, 0, 13.65, 606, 17.8, 0.18, 0.5);
  const sg = F.sign(g, 'DANIELS FREIZEITPARK', 0, 15.2, 0, 16.4, 2.2, '#ff3a2a', null, Math.PI, true); sg.position.z = 606 - d.z - 0.22;
  const sg2 = F.sign(g, 'DANIELS FREIZEITPARK', 0, 15.2, 0, 16.4, 2.2, '#ff3a2a', null, 0, true); sg2.position.z = 606 - d.z + 0.22;
  W.mainSign = sg; W._mainSign2 = sg2;
  const signGlow = glowSprite(0, 15.2, 604.8, 26, '#ff3020', 0.32); signGlow.scale.y = 7;
  // Glühbirnen entlang des Bogens
  const bulbs = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI; bulbs.push({ x: Math.cos(a) * (AR + 0.62), y: AY + Math.sin(a) * (AR + 0.62) }); }
  for (let i = 0; i < 14; i++) { bulbs.push({ x: -8.6 + i * 1.32, y: 16.95 }); bulbs.push({ x: -8.6 + i * 1.32, y: 13.45 }); }
  const bulbG = new T.SphereGeometry(0.13, 8, 6), bulbM = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const bulbIM = new T.InstancedMesh(bulbG, bulbM, bulbs.length * 2); const dm = new T.Object3D(); let bi = 0;
  const bulbCol = []; for (const b of bulbs) for (const zz of [-0.5, 0.5]) { const [lx, lz] = L(b.x, 606 + zz); dm.position.set(lx, b.y, lz); dm.updateMatrix(); bulbIM.setMatrixAt(bi, dm.matrix); bulbCol.push({ dead: rng() < 0.22, ph: rng() * 6 }); bi++; }
  bulbIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(bulbs.length * 6), 3); g.add(bulbIM);
  const BC = new T.Color(), BW = new T.Color('#ffc870'), BD = new T.Color('#2a2016'), BR = new T.Color('#ff4030');
  const setBulbs = (t, pw) => { for (let i = 0; i < bulbCol.length; i++) { const b = bulbCol[i]; let k; if (pw) k = (Math.floor(t * 3) + i) % 3 === 0 ? 1.2 : 0.75; else if (b.dead) k = Math.sin(t * 17 + b.ph) > 0.97 ? 0.6 : 0; else k = 0.55 + Math.sin(t * 2 + b.ph) * 0.15 + (Math.sin(t * 23 + b.ph * 3) > 0.9 ? -0.5 : 0); BC.copy(k > 0.05 ? (i % 7 === 0 ? BR : BW) : BD).multiplyScalar(Math.max(k, 0.35)); bulbIM.setColorAt(i, BC); } bulbIM.instanceColor.needsUpdate = true; };

  // ---------- Doppeltor (öffnet sich am Ende) ----------
  const gate = new T.Group(); { const [lx, lz] = L(0, 606); gate.position.set(lx, 0, lz); } g.add(gate);
  const GW = TW - 1.9; const leaves = [];
  for (const s of [-1, 1]) {
    const piv = new T.Group(); piv.position.x = s * GW; gate.add(piv);
    const leaf = new T.Mesh(new T.PlaneGeometry(GW, 5.6), M.gate); leaf.position.set(-s * GW / 2, 2.9, 0); piv.add(leaf);
    F.m(piv, F.BOX, M.iron, -s * GW / 2, 0.25, 0, GW, 0.14, 0.12); F.m(piv, F.BOX, M.iron, -s * GW / 2, 5.5, 0, GW, 0.14, 0.12);
    F.m(piv, F.BOX, M.iron, -s * 0.1, 2.9, 0, 0.16, 5.8, 0.16); F.m(piv, F.BOX, M.iron, -s * (GW - 0.1), 2.9, 0, 0.16, 5.8, 0.16);
    // Goldenes Wappen
    F.m(piv, new T.TorusGeometry(0.55, 0.08, 6, 20), M.gold, -s * (GW - 0.9), 3.6, 0);
    leaves.push({ piv, s });
  }
  // Kette + Schloss + Schild
  const chain = new T.Group(); gate.add(chain);
  for (let i = 0; i < 10; i++) F.m(chain, new T.TorusGeometry(0.09, 0.025, 5, 10), F.std('#8a8e94', { metalness: 0.85, roughness: 0.3 }), -0.5 + i * 0.11, 2.6 + Math.sin(i * 0.7) * 0.08, 0.1, 0, i % 2 ? Math.PI / 2 : 0, 0);
  F.m(chain, F.BOX, F.std('#c09030', { metalness: 0.8, roughness: 0.3 }), 0.05, 2.35, 0.14, 0.22, 0.26, 0.08);
  const warn = F.sign(chain, 'BETRETEN VERBOTEN', 0.1, 1.7, -0.1, 2.6, 0.5, '#111', '#d8c020', Math.PI); warn.rotation.z = 0.08;
  W.gate = { mesh: gate, col: W.addCol(-GW, 605.75, GW, 606.25, 6, 'gate'), open: false, k: 0 };

  // ---------- Zaun mit Ziegelpfeilern ----------
  const fenceRun = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 6)), ry = -Math.atan2(bz - az, bx - ax);
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, cx = ax + (bx - ax) * (u0 + u1) / 2, cz = az + (bz - az) * (u0 + u1) / 2; const sl = len / n;
      const f = mesh(new T.PlaneGeometry(sl, 3), M.fence, cx, 1.7, cz, 1, 1, 1, 0, ry, 0); void f; mesh(F.BOX, M.iron, cx, 0.2, cz, sl, 0.12, 0.1, 0, ry, 0); }
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; mesh(F.BOX, M.brick, x, 1.6, z, 0.7, 3.2, 0.7); mesh(F.BOX, M.stone, x, 3.3, z, 0.85, 0.2, 0.85); mesh(new T.SphereGeometry(0.28, 8, 6), M.stone, x, 3.6, z); }
    W.addCol(Math.min(ax, bx) - 0.2, Math.min(az, bz) - 0.2, Math.max(ax, bx) + 0.2, Math.max(az, bz) + 0.2, 4);
  };
  for (const s of [-1, 1]) { fenceRun(s * (TW + 1.9), 606, s * 70, 606); fenceRun(s * 70, 606, s * 70, 699); }

  // ---------- Drehkreuze ----------
  const tsM = F.mat('#1e2026');
  for (const x of [-6.6, -2.2, 2.2, 6.6]) {
    mesh(F.BOX, tsM, x, 0.55, 601, 0.5, 1.1, 1.4); mesh(F.BOX, F.basic('#401010'), x, 1.02, 600.32, 0.3, 0.12, 0.02);
    { const [lx, lz] = L(x + 0.3, 601); const hub = F.grp(g, lx, 1.0, lz, 0); hub.rotation.z = -Math.PI / 4; F.m(hub, F.CYL, tsM, 0, 0, 0, 0.09, 0.2, 0.09); for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + 0.5; F.m(hub, F.CYL, tsM, Math.cos(a) * 0.38, 0.05, Math.sin(a) * 0.38, 0.03, 0.72, 0.03, 0, -a, Math.PI / 2); } }
    W.colBox(x, 601, 0.6, 1.5, 1.2, 'low');
  }
  // Absperrkette zwischen den Drehkreuzen
  for (const x of [-4.4, 4.4]) { mesh(F.BOX, F.mat('#6a0c0e'), x, 0.82, 601, 3.4, 0.05, 0.05); W.addCol(x - 1.8, 600.85, x + 1.8, 601.15, 1.1, 'low'); }

  // ---------- Ticketbuden aufhübschen ----------
  for (const s of [-1, 1]) {
    const x = s * 16; const awn = mesh(new T.PlaneGeometry(5.4, 1.6), new T.MeshLambertMaterial({ map: awnT, transparent: true, alphaTest: 0.4, side: T.DoubleSide }), x, 2.75, 587.35, 1, 1, 1, -1.05, 0, 0); void awn;
    mesh(F.BOX, F.basic('#5a3a14'), x, 1.75, 587.94, 3.2, 1.0, 0.02); // warmes Fensterlicht
    pool(x, 586.4, 5, 0.35);
  }

  // ---------- Laternen (doppelt, mit Kugeln) ----------
  const lamps = [];
  for (const [x, z] of [[-7, 594], [7, 594], [-26, 598], [26, 598], [-31, 581], [31, 581], [-7, 574], [7, 574]]) {
    mesh(F.CYL, M.iron, x, 2.1, z, 0.09, 4.2, 0.09); mesh(F.CYL, M.iron, x, 0.2, z, 0.25, 0.4, 0.25);
    mesh(F.BOX, M.iron, x, 4.0, z, 1.4, 0.07, 0.07);
    const dead = rng() < 0.3;
    for (const o of [-0.7, 0.7]) { const b = mesh(new T.SphereGeometry(0.24, 12, 10), new T.MeshBasicMaterial({ color: dead ? '#3a3226' : '#ffe0a8', toneMapped: false }), x + o, 4.25, z); lamps.push({ b, dead, sp: glowSprite(x + o, 4.25, z, dead ? 0.01 : 2.4, '#ffbb66', 0.55) }); }
    if (!dead) pool(x, z, 8, 0.5); else lamps[lamps.length - 1].pool = pool(x, z, 8, 0);
  }

  // ---------- Banner an Masten ----------
  for (const [x, z] of [[-11, 584], [11, 584], [-11, 572], [11, 572]]) {
    mesh(F.CYL, M.iron, x, 3, z, 0.07, 6, 0.07); mesh(F.SPH, M.gold, x, 6.1, z, 0.14);
    mesh(F.BOX, M.iron, x - Math.sign(x) * 0.45, 5.7, z, 0.9, 0.05, 0.05);
    const bn = mesh(new T.PlaneGeometry(0.85, 2.2, 1, 4), new T.MeshLambertMaterial({ map: bannerT, transparent: true, alphaTest: 0.3, side: T.DoubleSide }), x - Math.sign(x) * 0.45, 4.55, z, 1, 1, 1, 0, Math.PI / 2, 0);
    (W._eFlags = W._eFlags || []).push(bn);
  }

  // ---------- Parkplan-Tafel, Bänke, Blumenkübel ----------
  { const x = -21, z = 592; mesh(F.BOX, M.iron, x - 1.5, 1.2, z, 0.12, 2.4, 0.12); mesh(F.BOX, M.iron, x + 1.5, 1.2, z, 0.12, 2.4, 0.12); mesh(F.BOX, M.dred, x, 1.75, z, 3.3, 2.3, 0.12); mesh(new T.PlaneGeometry(3, 2.1), new T.MeshLambertMaterial({ map: mapT }), x, 1.75, z - 0.07, 1, 1, 1, 0, Math.PI, 0); mesh(F.BOX, M.red, x, 3.05, z, 3.6, 0.25, 0.45); W.colBox(x, z, 3.4, 0.4, 3); }
  const potM = F.mat('#2c272c'), bushM = F.mat('#1e3a1c', { flatShading: true }), flM = [F.mat('#a02040'), F.mat('#d0a030'), F.mat('#6a2a8a')];
  for (const [x, z] of [[-14, 600], [14, 600], [-32, 590], [32, 590], [-14, 578], [14, 578]]) {
    mesh(F.BOX, potM, x, 0.45, z, 2.2, 0.9, 2.2); mesh(new T.IcosahedronGeometry(1, 0), bushM, x, 1.3, z, 1.05, 0.7, 1.05);
    for (let i = 0; i < 7; i++) mesh(F.SPH, flM[i % 3], x + (rng() - 0.5) * 1.7, 1.55 + rng() * 0.3, z + (rng() - 0.5) * 1.7, 0.12);
    W.colBox(x, z, 2.3, 2.3, 1.2, 'low');
  }
  const wood = F.mat('#4a3020');
  for (const [x, z, ry] of [[-21, 600, 0], [21, 600, 0], [21, 586, Math.PI]]) {
    const b = F.grp(g, x - d.x, 0, z - d.z, ry);
    for (let i = 0; i < 3; i++) F.m(b, F.BOX, wood, 0, 0.5, -0.25 + i * 0.2, 2, 0.06, 0.15);
    for (let i = 0; i < 2; i++) F.m(b, F.BOX, wood, 0, 0.82 + i * 0.18, 0.32, 2, 0.12, 0.05, -0.2, 0, 0);
    for (const sx of [-0.9, 0.9]) F.m(b, F.BOX, M.iron, sx, 0.45, 0, 0.08, 0.9, 0.7);
    W.colBox(x, z, 2.1, 0.8, 1, 'low');
  }
  // vergessene Luftballons am Zaun
  const balM = [F.std('#c01818', { roughness: 0.25 }), F.std('#e8c020', { roughness: 0.25 }), F.std('#2050c0', { roughness: 0.25 })];
  for (let i = 0; i < 5; i++) { const x = 14 + i * 0.7 + rng(), y = 4.6 + rng() * 0.8; mesh(F.SPH, balM[i % 3], x, y, 605.6, 0.34, 0.42, 0.34); mesh(F.CYL, F.mat('#ccc'), x, (y + 2.9) / 2, 605.7, 0.008, y - 2.9, 0.008); }
  // umgekippter Mülleimer + Popcorn
  mesh(F.CYL, F.mat('#2a4a2e'), 4, 0.4, 582, 0.4, 1, 0.4, Math.PI / 2, 0.6, 0);
  for (let i = 0; i < 30; i++) mesh(F.SPH, F.mat('#e8dca0'), 4.6 + rng() * 2, 0.08, 581 + rng() * 2.4, 0.07);

  // ---------- Parkplatz draußen ----------
  const asT = F.tex('elot', 256, 256, (c, w, h) => { c.fillStyle = '#1e1e22'; c.fillRect(0, 0, w, h); F.noise(c, w, h, 4000, 0.25); c.fillStyle = 'rgba(220,220,200,.55)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 3, 90); for (let x = 0; x < w; x += 32) c.fillRect(x, h - 90, 3, 90); }, 2, 1);
  mesh(F.BOX, new T.MeshLambertMaterial({ map: asT, color: '#8a8a90' }), 0, 0.02, 655, 136, 0.04, 96);
  const carCols = ['#5a1a1a', '#1e2e4a', '#3a3a3a', '#2a4a3a', '#6a6a70', '#4a3a20'];
  const car = (x, z, ry, col, haz) => {
    const c = F.grp(g, x - d.x, 0, z - d.z, ry), cm = F.std(col, { metalness: 0.5, roughness: 0.35 });
    F.m(c, F.BOX, cm, 0, 0.72, 0, 1.9, 0.7, 4.3); F.m(c, F.BOX, cm, 0, 1.3, -0.2, 1.7, 0.55, 2.3);
    F.m(c, F.BOX, F.std('#0a0c10', { metalness: 0.9, roughness: 0.1 }), 0, 1.3, -0.2, 1.72, 0.45, 2.1);
    for (const sx of [-0.92, 0.92]) for (const sz of [-1.35, 1.35]) F.m(c, F.CYL, F.mat('#111'), sx, 0.36, sz, 0.36, 0.25, 0.36, 0, 0, Math.PI / 2);
    for (const sx of [-0.65, 0.65]) { F.m(c, F.BOX, F.basic(haz ? '#ff8a10' : '#4a4030'), sx, 0.82, -2.16, 0.35, 0.16, 0.04); F.m(c, F.BOX, F.basic('#3a0806'), sx, 0.82, 2.16, 0.35, 0.16, 0.04); }
    W.colBox(x, z, Math.abs(Math.sin(ry)) > 0.5 ? 4.4 : 2, Math.abs(Math.sin(ry)) > 0.5 ? 2 : 4.4, 1.6);
    return c;
  };
  for (let i = 0; i < 9; i++) if (rng() < 0.6 || i === 4) car(-48 + i * 12 + (rng() - 0.5) * 2, 628, (rng() - 0.5) * 0.15, carCols[i % 6]);
  for (let i = 0; i < 9; i++) if (rng() < 0.45) car(-48 + i * 12, 682, Math.PI + (rng() - 0.5) * 0.15, carCols[(i + 3) % 6]);
  const hazCar = car(22, 655, 1.2, '#6a1010', true); const haz = glowSprite(22, 1, 655, 3, '#ff8a10', 0.0); void hazCar;
  // eine Laterne draußen
  mesh(F.CYL, M.iron, -12, 3.5, 650, 0.1, 7, 0.1); mesh(F.BOX, M.iron, -11, 7, 650, 2, 0.1, 0.1); mesh(F.BOX, F.basic('#ffe2b0'), -10.2, 6.85, 650, 0.8, 0.12, 0.4); pool(-10.2, 650, 12, 0.6); glowSprite(-10.2, 6.8, 650, 3, '#ffcc88', 0.6);

  // ---------- Animation ----------
  const oUpd = W.update;
  W.update = (dt, t) => {
    oUpd(dt, t);
    if (!g.visible) return;
    const pw = !!W.power;
    setBulbs(t, pw);
    if (W._mainSign2) W._mainSign2.visible = W.mainSign.visible;
    signGlow.material.opacity = W.mainSign.visible ? (pw ? 0.5 : 0.28) : 0.05;
    const G2 = W.gate; G2.k += ((G2.open ? 1 : 0) - G2.k) * Math.min(1, dt * 0.8); G2.mesh.visible = true;
    for (const l of leaves) l.piv.rotation.y = l.s * G2.k * 1.45;
    chain.visible = G2.k < 0.05;
    for (const f of W._eFlags || []) { const p = f.geometry.attributes.position; if (!f.userData.base) f.userData.base = Float32Array.from(p.array); const b = f.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; p.array[i * 3 + 2] = f.userData.flag ? Math.sin(t * 4 + x * 3) * 0.15 * (x + 0.8) : Math.sin(t * 1.7 + y * 2) * 0.08 * (1.1 - y); } p.needsUpdate = true; }
    for (const l of lamps) if (l.dead) { const on = pw || Math.sin(t * 9 + l.b.position.x) > 0.985; l.b.material.color.set(on ? '#ffe0a8' : '#3a3226'); l.sp.scale.setScalar(on ? 2.4 : 0.01); if (l.pool) l.pool.material.opacity = on ? 0.5 : 0; }
    haz.material.opacity = Math.sin(t * 5) > 0 ? 0.7 : 0;
  };
})();
