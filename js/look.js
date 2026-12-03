'use strict';
// DANIELS FREIZEITPARK – Grafik-Aufwertung: Himmel, Mond, Wolken, Gras, Bodennebel, Laternen mit Lichtkegeln,
// Büsche, Pfützen, Bordsteine, Lichterketten, Ballons, Filmkorn/Vignette.
(function () {
  const F = FP, T = F.T, W = F.W, scene = F.scene, R = F.renderer;
  const HALF = W.HALF, rng = F.srng(777), LOW = F.isTouch;
  const dummy = new T.Object3D();

  // ---------- Renderer / Farbe ----------
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.45;
  scene.fog.color.set('#0b0d18'); scene.background.set('#0b0d18');
  W.hemi.color.set('#5a6aa8'); W.hemi.groundColor.set('#1a1420');
  W.moonL.intensity = 0.42;

  // ---------- Himmel ----------
  const skyT = F.tex('sky2', 1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#03040c'); gr.addColorStop(0.32, '#0a1028'); gr.addColorStop(0.46, '#1c1638'); gr.addColorStop(0.5, '#3a1c34'); gr.addColorStop(0.53, '#120c16'); gr.addColorStop(1, '#05050a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Lichtschein einer fernen Stadt am Horizont
    for (let i = 0; i < 5; i++) { const x = (0.1 + i * 0.2 + rng() * 0.1) * w; const rg = g.createRadialGradient(x, h * 0.5, 0, x, h * 0.5, 160); rg.addColorStop(0, 'rgba(255,120,60,.18)'); rg.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = rg; g.fillRect(x - 160, h * 0.5 - 160, 320, 320); }
    // Milchstraße
    g.save(); g.translate(w * 0.5, h * 0.22); g.rotate(-0.25);
    for (let i = 0; i < 1600; i++) { const x = (rng() - 0.5) * w * 1.2, y = (rng() + rng() + rng() - 1.5) * 40; g.globalAlpha = rng() * 0.35; g.fillStyle = rng() < 0.3 ? '#c8b8ff' : '#ffffff'; g.fillRect(x, y, 1, 1); }
    const mw = g.createLinearGradient(0, -60, 0, 60); mw.addColorStop(0, 'rgba(120,110,200,0)'); mw.addColorStop(0.5, 'rgba(150,130,220,.08)'); mw.addColorStop(1, 'rgba(120,110,200,0)');
    g.globalAlpha = 1; g.fillStyle = mw; g.fillRect(-w * 0.6, -60, w * 1.2, 120); g.restore();
  });
  W.sky.material.map = skyT; W.sky.material.needsUpdate = true;
  // Wolken (zweite Kugel, langsam drehend)
  const cloudT = F.tex('clouds', 1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rng() * w, y = h * (0.35 + rng() * 0.5), r = 30 + rng() * 90;
      const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(40,36,60,.55)'); rg.addColorStop(1, 'rgba(40,36,60,0)');
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
      if (x < r) { g.save(); g.translate(w, 0); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
    }
  });
  const clouds = new T.Mesh(new T.CylinderGeometry(640, 640, 260, 40, 1, true), new T.MeshBasicMaterial({ map: cloudT, transparent: true, side: T.BackSide, fog: false, depthWrite: false }));
  clouds.position.y = 110; scene.add(clouds);
  // Mond mit Kratern und weichem Hof
  const moonT = F.tex('moon2', 256, 256, (g, w, h) => {
    g.fillStyle = '#e8e4d4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const x = rng() * w, y = rng() * h, r = 4 + rng() * 22; g.fillStyle = `rgba(120,115,100,${0.15 + rng() * 0.25})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    F.noise(g, w, h, 4000, 0.15);
  });
  W.moon.material = new T.MeshBasicMaterial({ map: moonT, fog: false, color: '#fff8e8' });
  W.moon.scale.setScalar(11);
  W.moonGlow.material.map = F.tex('mglow2', 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(210,220,255,.35)'); gr.addColorStop(0.4, 'rgba(160,170,255,.1)'); gr.addColorStop(1, 'rgba(160,170,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  W.moonGlow.scale.set(160, 160, 1);

  // ---------- Boden ----------
  const grassT = F.tex('grass2', 512, 512, (g, w, h) => {
    g.fillStyle = '#1b2a17'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = rng() * w, y = rng() * h, r = 20 + rng() * 60; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rng() < 0.5 ? 'rgba(50,40,24,.35)' : 'rgba(30,60,30,.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 16000; i++) { g.fillStyle = ['#25381f', '#14200f', '#2e4224', '#1a2a14', '#3a4a2a'][i % 5]; g.fillRect(rng() * w, rng() * h, 1, 2 + rng() * 4); }
  }, 160, 160);
  scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 1800) { o.material.map = grassT; o.material.needsUpdate = true; } });

  // ---------- Maske: wo darf Gras wachsen? ----------
  const MS = 1024, mk = document.createElement('canvas'); mk.width = mk.height = MS;
  { const g = mk.getContext('2d'), sc = MS / (HALF * 2), X = (x) => (x + HALF) * sc, Z = (z) => (z + HALF) * sc;
    g.fillStyle = '#fff'; g.fillRect(0, 0, MS, MS); g.fillStyle = g.strokeStyle = '#000'; g.lineCap = 'round';
    for (const p of W.paths) { g.lineWidth = 12 * sc; g.beginPath(); g.moveTo(X(p.ax), Z(p.az)); g.lineTo(X(p.bx), Z(p.bz)); g.stroke(); }
    g.lineWidth = 16 * sc; g.beginPath(); g.arc(X(0), Z(0), 420.5 * sc, 0, 7); g.stroke();
    g.beginPath(); g.arc(X(0), Z(0), 72 * sc, 0, 7); g.fill();
    for (const r of W.noGrass || []) g.fillRect(X(r[0]), Z(r[1]), (r[2] - r[0]) * sc, (r[3] - r[1]) * sc);
    for (const r of W.interiors) g.fillRect(X(r.x0 - 1.5), Z(r.z0 - 1.5), (r.x1 - r.x0 + 3) * sc, (r.z1 - r.z0 + 3) * sc);
    for (const c of W.cols) if (c.tag !== 'tree' && c.tag !== 'low' && (c.x1 - c.x0) * (c.z1 - c.z0) < 2500) g.fillRect(X(c.x0 - 0.4), Z(c.z0 - 0.4), (c.x1 - c.x0 + 0.8) * sc, (c.z1 - c.z0 + 0.8) * sc);
    for (const id of ['wasser', 'kirmes', 'zirkus', 'scooter', 'tor', 'buero', 'technik']) { const d = W.Dby[id]; g.beginPath(); g.arc(X(d.x), Z(d.z), d.r * (id === 'wasser' ? 0.8 : 0.55) * sc, 0, 7); g.fill(); }
  }
  const maskT = new T.CanvasTexture(mk); maskT.flipY = false; maskT.minFilter = maskT.magFilter = T.LinearFilter;
  W.grassMask = mk;

  // ---------- Gras-Büschel (wandern mit der Kamera, Shader) ----------
  (() => {
    const N = LOW ? 4500 : 13000, TILE = 120;
    const bladeT = F.tex('blade', 64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const x = 6 + rng() * 52, hh = 30 + rng() * 32; g.strokeStyle = ['#3a5a2a', '#2a4420', '#4a6a34', '#24381c'][i % 4]; g.lineWidth = 2 + rng() * 2; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + (rng() - 0.5) * 10, 64 - hh * 0.6, x + (rng() - 0.5) * 16, 64 - hh); g.stroke(); }
    });
    bladeT.wrapS = bladeT.wrapT = T.ClampToEdgeWrapping;
    const pos = [], uv = [], off = [], nor = [], idx = [];
    for (let i = 0; i < N; i++) {
      const ox = rng() * TILE, oz = rng() * TILE, s = 0.55 + rng() * 0.7, a0 = rng() * 3;
      for (let q = 0; q < 2; q++) {
        const a = a0 + q * Math.PI / 2, cx = Math.cos(a) * 0.45, cz = Math.sin(a) * 0.45, b = pos.length / 3;
        pos.push(-cx, 0, -cz, cx, 0, cz, cx, 0.7, cz, -cx, 0.7, -cz);
        uv.push(0, 0, 1, 0, 1, 1, 0, 1);
        for (let k = 0; k < 4; k++) { off.push(ox, oz, s); nor.push(0, 1, 0); }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('aOff', new T.Float32BufferAttribute(off, 3)); geo.setIndex(idx);
    const mat = new T.MeshLambertMaterial({ map: bladeT, alphaTest: 0.45, side: T.DoubleSide, color: '#9ab88a' });
    const U = { uCam: { value: new T.Vector3() }, uMask: { value: maskT }, uT: { value: 0 } };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform vec3 uCam; uniform sampler2D uMask; uniform float uT; attribute vec3 aOff;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 rel = mod(aOff.xy - uCam.xz + ${TILE / 2}.0, ${TILE}.0) - ${TILE / 2}.0;
        vec2 wp = uCam.xz + rel;
        vec2 muv = (wp + ${HALF}.0) / ${HALF * 2}.0;
        float msk = step(0.5, texture2D(uMask, muv).r);
        float fade = 1.0 - smoothstep(${TILE * 0.32}.0, ${TILE * 0.48}.0, length(rel));
        transformed *= aOff.z * msk * fade;
        transformed.x += sin(uT * 1.7 + wp.x * 0.3 + wp.y * 0.2) * 0.08 * position.y;
        transformed.xz += wp;`);
    };
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
    W.grass = { mesh, U };
  })();

  // ---------- Bodennebel ----------
  const mistT = F.tex('mist', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rng() * w, y = rng() * h, r = 20 + rng() * 50; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(170,180,210,.32)'); rg.addColorStop(1, 'rgba(170,180,210,0)'); g.fillStyle = rg;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) g.fillRect(x - r + dx, y - r + dy, r * 2, r * 2); }
  });
  const MIST = [];
  for (let i = 0; i < 3; i++) {
    const t = mistT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3);
    const mm = new T.Mesh(new T.PlaneGeometry(180, 180), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.22 - i * 0.04, depthWrite: false, color: '#8a92b8' }));
    mm.rotation.x = -Math.PI / 2; mm.position.y = 0.35 + i * 0.55; mm.renderOrder = 2; scene.add(mm); MIST.push({ mm, t, s: 0.004 + i * 0.003 });
  }

  // ---------- Laternen: Laterne + Lichtkegel + Lichtfleck ----------
  W.lampHeads.visible = false;
  const lit = W.lamps.filter((l) => !l.broken), dead = W.lamps.filter((l) => l.broken);
  function inst(geo, mat, list, f) {
    const im = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); im.count = list.length;
    list.forEach((it, i) => { dummy.position.set(it.x, 0, it.z); dummy.rotation.set(0, it.ry || 0, 0); dummy.scale.set(1, 1, 1); if (f) f(dummy, it, i); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.instanceMatrix.needsUpdate = true; scene.add(im); return im;
  }
  const capG = new T.ConeGeometry(0.42, 0.35, 6); capG.translate(0, 5.55, 0);
  const glassG = new T.CylinderGeometry(0.26, 0.2, 0.5, 6); glassG.translate(0, 5.15, 0);
  const ringG = new T.CylinderGeometry(0.3, 0.3, 0.08, 6); ringG.translate(0, 4.88, 0);
  const baseG = new T.CylinderGeometry(0.22, 0.3, 0.5, 8); baseG.translate(0, 0.25, 0);
  inst(capG, F.mat('#16161a'), W.lamps); inst(ringG, F.mat('#16161a'), W.lamps); inst(baseG, F.mat('#1d1d22'), W.lamps);
  const glassOn = new T.MeshBasicMaterial({ color: '#ffd890' }), glassOff = new T.MeshLambertMaterial({ color: '#2a2620' });
  inst(glassG, glassOn, lit);
  const deadGlass = inst(glassG, glassOff, dead);
  const coneT = F.tex('cone', 64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,150,.55)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const coneG = new T.CylinderGeometry(0.25, 2.6, 4.9, 16, 1, true); coneG.translate(0, 2.45, 0);
  const coneM = () => new T.MeshBasicMaterial({ map: coneT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: 0.35, fog: true });
  const conesLit = inst(coneG, coneM(), lit), conesDead = inst(coneG, coneM(), dead); conesDead.visible = false;
  const poolT = F.tex('lpool', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,200,120,.5)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const poolG = new T.PlaneGeometry(7, 7); poolG.rotateX(-Math.PI / 2); poolG.translate(0, 0.06, 0);
  const poolM = () => new T.MeshBasicMaterial({ map: poolT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.55 });
  const poolsLit = inst(poolG, poolM(), lit), poolsDead = inst(poolG, poolM(), dead); poolsDead.visible = false;
  for (const im of [conesLit, conesDead, poolsLit, poolsDead]) im.renderOrder = 3;

  // ---------- Bordsteine + Pfützen + Büsche + Blumen ----------
  const curbM = F.mat('#2e2d31');
  for (const p of W.paths) {
    const len = Math.hypot(p.bx - p.ax, p.bz - p.az), a = Math.atan2(p.bx - p.ax, p.bz - p.az), nx = Math.cos(a), nz = -Math.sin(a);
    const wid = p.bz > 580 || p.az > 580 ? 14 : (Math.abs(p.ax - 364) < 1 && p.bx > 500) ? 8 : 9;
    for (const s of [-1, 1]) { const c = F.m(scene, F.BOX, curbM, (p.ax + p.bx) / 2 + nx * s * wid / 2, 0.08, (p.az + p.bz) / 2 + nz * s * wid / 2, 0.3, 0.16, len); c.rotation.y = a; }
  }
  const puddles = [];
  for (const p of W.paths) { const len = Math.hypot(p.bx - p.ax, p.bz - p.az); for (let i = 0; i < len / 25; i++) { const t = rng(); puddles.push({ x: F.lerp(p.ax, p.bx, t) + (rng() - 0.5) * 5, z: F.lerp(p.az, p.bz, t) + (rng() - 0.5) * 5, sx: 1 + rng() * 2.2, sz: 0.7 + rng() * 1.5, ry: rng() * 3 }); } }
  for (let i = 0; i < 70; i++) { const a = rng() * 6.283, r = 418 + (rng() - 0.5) * 8; puddles.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, sx: 1 + rng() * 2, sz: 0.8 + rng() * 1.2, ry: rng() * 3 }); }
  const pudG = new T.CircleGeometry(1, 18); pudG.rotateX(-Math.PI / 2); pudG.translate(0, 0.055, 0);
  inst(pudG, new T.MeshStandardMaterial({ color: '#07080c', roughness: 0.04, metalness: 0.9 }), puddles, (d, it) => d.scale.set(it.sx, 1, it.sz));
  // Büsche entlang der Wege
  const bushes = [];
  for (const p of W.paths) {
    const len = Math.hypot(p.bx - p.ax, p.bz - p.az), nx = (p.bz - p.az) / len, nz = -(p.bx - p.ax) / len;
    for (let d = 8; d < len - 8; d += 3 + rng() * 6) { const s = rng() < 0.5 ? -1 : 1, o = 8 + rng() * 6, t = d / len, x = F.lerp(p.ax, p.bx, t) + nx * s * o, z = F.lerp(p.az, p.bz, t) + nz * s * o;
      if (W.lamps.some((l) => Math.hypot(l.x - x, l.z - z) < 2)) continue; if (W.districtAt(x, z) && W.Dby[W.districtAt(x, z).id] && Math.hypot(x - W.districtAt(x, z).x, z - W.districtAt(x, z).z) < W.districtAt(x, z).r * 0.8) continue;
      bushes.push({ x, z, sx: 0.8 + rng() * 1.1, sy: 0.6 + rng() * 0.6, ry: rng() * 6 }); }
  }
  for (let a = 0; a < 6.283; a += 0.035) { for (const r of [411, 431]) if (rng() < 0.6) bushes.push({ x: Math.cos(a) * (r + (rng() - 0.5) * 3), z: Math.sin(a) * (r + (rng() - 0.5) * 3), sx: 0.8 + rng(), sy: 0.6 + rng() * 0.5, ry: rng() * 6 }); }
  const bushG = new T.IcosahedronGeometry(1, 1); bushG.translate(0, 0.55, 0);
  { const pa = bushG.attributes.position; for (let i = 0; i < pa.count; i++) { const k = 0.82 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.3; pa.setXYZ(i, pa.getX(i) * k, pa.getY(i) * k, pa.getZ(i) * k); } bushG.computeVertexNormals(); }
  const bushIm = inst(bushG, new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), bushes, (d, it) => { d.scale.set(it.sx, it.sy, it.sx); d.rotation.y = it.ry; });
  bushes.forEach((b, i) => bushIm.setColorAt(i, new T.Color().setHSL(0.27 + rng() * 0.08, 0.45, 0.1 + rng() * 0.07)));
  bushIm.instanceColor.needsUpdate = true;
  // Blumenbeete am Platz
  const flowers = [];
  for (let a = 0; a < 6.283; a += 0.02) { if (Math.abs(Math.sin(a * 6)) < 0.25) continue; for (let k = 0; k < 2; k++) flowers.push({ x: Math.cos(a) * (74 + rng() * 3), z: Math.sin(a) * (74 + rng() * 3), c: ['#a02040', '#c0a020', '#6040a0', '#c05080'][Math.floor(rng() * 4)] }); }
  const flG = new T.IcosahedronGeometry(0.16, 0); flG.translate(0, 0.35, 0);
  const flIm = inst(flG, new T.MeshLambertMaterial({ color: '#fff' }), flowers);
  flowers.forEach((f, i) => flIm.setColorAt(i, new T.Color(f.c))); flIm.instanceColor.needsUpdate = true;

  // ---------- Bessere Bäume ----------
  scene.children.forEach((o) => {
    if (!o.isInstancedMesh || !o.geometry.parameters) return;
    const pr = o.geometry.parameters;
    if (o.geometry.type === 'ConeGeometry' && pr.radius === 2.6) {
      // dreistufige Tanne
      const parts = [[2.9, 4.2, 5.2], [2.25, 3.6, 7.4], [1.5, 3.2, 9.6], [0.8, 2.2, 11.2]];
      const pos = [];
      for (const [r, h, y] of parts) { const c = new T.ConeGeometry(r, h, 8, 1, true).toNonIndexed(); c.translate(0, y, 0); const a = c.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const k = 1 + Math.sin(a[i] * 3.1 + a[i + 2] * 2.7) * 0.08; pos.push(a[i] * k, a[i + 1], a[i + 2] * k); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      o.geometry = g; o.material = new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true, side: T.DoubleSide });
      for (let i = 0; i < o.count; i++) o.setColorAt(i, new T.Color().setHSL(0.33 + rng() * 0.08, 0.35 + rng() * 0.2, 0.06 + rng() * 0.05));
      o.instanceColor.needsUpdate = true;
    }
  });

  // ---------- Lichterketten über den Hauptwegen + Ballons ----------
  const bulbPts = [], bulbCol = [];
  const PAL = ['#ff3040', '#ffcc30', '#30b0ff', '#40ff80', '#ff50d0', '#ff8a20'];
  for (const p of W.paths) {
    const len = Math.hypot(p.bx - p.ax, p.bz - p.az), nx = (p.bz - p.az) / len, nz = -(p.bx - p.ax) / len, step = 14;
    for (let d = 10; d < len - 10; d += step) {
      const t0 = d / len, t1 = (d + step) / len, s0 = (Math.floor(d / step) % 2) ? 1 : -1;
      const ax = F.lerp(p.ax, p.bx, t0) + nx * s0 * 5.6, az = F.lerp(p.az, p.bz, t0) + nz * s0 * 5.6, bx = F.lerp(p.ax, p.bx, t1) - nx * s0 * 5.6, bz = F.lerp(p.az, p.bz, t1) - nz * s0 * 5.6;
      for (let k = 0; k < 10; k++) { const t = k / 10; bulbPts.push({ x: F.lerp(ax, bx, t), y: 5.6 - Math.sin(t * Math.PI) * 1.1, z: F.lerp(az, bz, t) }); bulbCol.push(PAL[(bulbPts.length) % PAL.length]); }
    }
  }
  const bIm = new T.InstancedMesh(new T.SphereGeometry(0.11, 6, 4), new T.MeshBasicMaterial({ color: '#332a22' }), bulbPts.length);
  bulbPts.forEach((b, i) => { dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); bIm.setMatrixAt(i, dummy.matrix); bIm.setColorAt(i, new T.Color(bulbCol[i])); });
  bIm.instanceColor.needsUpdate = true; scene.add(bIm); W.bulbSets.push(bIm);
  // Kabel dazu
  const wire = []; for (let i = 0; i < bulbPts.length - 1; i++) { if (i % 10 === 9) continue; const a = bulbPts[i], b = bulbPts[i + 1]; wire.push(a.x, a.y + 0.08, a.z, b.x, b.y + 0.08, b.z); }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wire, 3)); scene.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: '#0a0a0c' })));
  // rote Ballons an Laternen (unheimlich ruhig schwebend)
  const balloons = [];
  W.lamps.forEach((l, i) => { if (i % 7 === 3) balloons.push({ x: l.x + 0.4, z: l.z, ph: rng() * 6 }); });
  const balG = new T.SphereGeometry(0.42, 12, 10); balG.scale(1, 1.2, 1);
  const balIm = new T.InstancedMesh(balG, new T.MeshStandardMaterial({ color: '#b01018', roughness: 0.25, metalness: 0.1, emissive: '#200002' }), balloons.length); scene.add(balIm);
  const strL = []; balloons.forEach((b) => strL.push(b.x, 4.4, b.z, b.x, 7.0, b.z));
  const strG = new T.BufferGeometry(); strG.setAttribute('position', new T.Float32BufferAttribute(strL, 3)); scene.add(new T.LineSegments(strG, new T.LineBasicMaterial({ color: '#cccccc' })));

  // ---------- Leuchtende Fahrgeschäfte (nur mit Strom) ----------
  const glowT = F.tex('rglow', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const RGLOW = [];
  for (const [id, c, y, s] of [['platz', '#ffb040', 8, 40], ['kirmes', '#ff40c0', 8, 60], ['rad', '#40a0ff', 22, 70], ['bahn', '#ff3030', 14, 80], ['geist', '#40ff60', 6, 45], ['zirkus', '#ffd040', 10, 50], ['wasser', '#30c0ff', 6, 60], ['turm', '#ff6020', 30, 50], ['scooter', '#a040ff', 6, 45], ['spiegel', '#c080ff', 6, 40]]) {
    const d = W.Dby[id]; const sp = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 }));
    sp.position.set(d.x, y, d.z); sp.scale.set(s, s * 0.6, 1); scene.add(sp); RGLOW.push(sp);
  }

  // ---------- Strom: alles hängt sich an W.setPower ----------
  const oSet = W.setPower;
  W.setPower = (on) => {
    oSet(on);
    deadGlass.material = on ? glassOn : glassOff; conesDead.visible = poolsDead.visible = on;
    for (const s of RGLOW) s.material.opacity = on ? 0.35 : 0;
    R.toneMappingExposure = on ? 1.6 : 1.45;
    if (!on && W.xmasLights) for (const im of W.bulbSets) im.material.color.set('#ffffff');
  };
  W.setLights = (on) => { W.xmasLights = on; W.setPower(W.power); };

  // ---------- Filmkorn + Vignette (CSS) ----------
  const gr = document.createElement('canvas'); gr.id = 'grain'; gr.width = 200; gr.height = 120; document.body.appendChild(gr);
  const vg = document.createElement('div'); vg.id = 'vign'; document.body.appendChild(vg);
  const gg = gr.getContext('2d'), gid = gg.createImageData(200, 120);
  let gT = 0;
  function grain(dt) {
    gT -= dt; if (gT > 0) return; gT = 0.06;
    const d = gid.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    gg.putImageData(gid, 0, 0);
  }

  // ---------- pro Bild ----------
  const oUpd = W.update;
  W.update = (dt, t) => {
    oUpd(dt, t);
    const c = F.camera.position;
    W.grass.U.uCam.value.copy(c); W.grass.U.uT.value = t;
    clouds.position.set(c.x, 110, c.z); clouds.rotation.y += dt * 0.004;
    for (const m of MIST) { m.mm.position.x = c.x; m.mm.position.z = c.z; m.t.offset.set(c.x / 60 + t * m.s, -c.z / 60 + t * m.s * 0.6); }
    balloons.forEach((b, i) => { dummy.position.set(b.x + Math.sin(t * 0.4 + b.ph) * 0.15, 7.3 + Math.sin(t * 0.7 + b.ph) * 0.12, b.z); dummy.rotation.set(0, 0, Math.sin(t * 0.5 + b.ph) * 0.1); dummy.scale.setScalar(1); dummy.updateMatrix(); balIm.setMatrixAt(i, dummy.matrix); });
    balIm.instanceMatrix.needsUpdate = true;
    if (W.power) for (const s of RGLOW) s.material.opacity = 0.28 + Math.sin(t * 2 + s.position.x) * 0.07;
    grain(dt);
  };
})();
