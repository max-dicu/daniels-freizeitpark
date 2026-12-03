'use strict';
// DANIELS FREIZEITPARK – Welt: Gelände, Wege, 14 Bereiche, Fahrgeschäfte, Gebäude, Kollision
(function () {
  const F = FP, T = F.T, scene = F.scene;
  const { m, grp, BOX, SPH, CYL, CONE } = F;
  const W = { lightSpots: [], cols: [], grid: new Map(), interiors: [], inter: [], hides: [], lamps: [], pick: [], upd: [], fuseSpots: {}, power: false };
  F.W = W;
  const HALF = 700;
  W.HALF = HALF;

  // ---------- Kollision (AABB-Gitter) ----------
  const CELL = 16;
  const key = (i, j) => i * 10007 + j;
  W.addCol = (x0, z0, x1, z1, y1 = 6, tag, y0 = 0) => {
    const c = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1, tag, on: true };
    W.cols.push(c);
    for (let i = Math.floor(c.x0 / CELL); i <= Math.floor(c.x1 / CELL); i++) for (let j = Math.floor(c.z0 / CELL); j <= Math.floor(c.z1 / CELL); j++) {
      const k = key(i, j); if (!W.grid.has(k)) W.grid.set(k, []); W.grid.get(k).push(c);
    }
    return c;
  };
  // Box mit Mittelpunkt + Drehung 0/90°
  W.colBox = (x, z, w, d, h, tag) => W.addCol(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, tag);
  W.near = (x, z) => { const out = []; const i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const a = W.grid.get(key(i, j)); if (a) for (const c of a) if (!out.includes(c)) out.push(c); } return out; };
  // Kreis gegen AABBs herausschieben. y = Füße, h = Körperhöhe
  W.push = (o, r, y = 0, h = 1.7) => {
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const c of W.near(o.x, o.z)) {
        if (!c.on || y >= c.y1 - 0.05 || y + h <= c.y0) continue;
        const qx = F.clamp(o.x, c.x0, c.x1), qz = F.clamp(o.z, c.z0, c.z1);
        let dx = o.x - qx, dz = o.z - qz; const d = Math.hypot(dx, dz);
        if (d >= r) continue;
        if (d < 1e-5) { // innen: kürzester Weg raus
          const l = o.x - c.x0, rr = c.x1 - o.x, f = o.z - c.z0, b = c.z1 - o.z, mn = Math.min(l, rr, f, b);
          if (mn === l) o.x = c.x0 - r; else if (mn === rr) o.x = c.x1 + r; else if (mn === f) o.z = c.z0 - r; else o.z = c.z1 + r;
        } else { o.x = qx + dx / d * r; o.z = qz + dz / d * r; }
        moved = true;
      }
      if (!moved) break;
    }
    o.x = F.clamp(o.x, -HALF + 2, HALF - 2); o.z = F.clamp(o.z, -HALF + 2, HALF - 2);
  };
  // Sichtlinie (2D, nur hohe Wände)
  W.los = (ax, az, bx, bz) => {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 1.5);
    for (let i = 1; i < n; i++) {
      const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
      for (const c of W.near(x, z)) if (c.on && c.y1 > 1.6 && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && c.tag !== 'low') return false;
    }
    return true;
  };
  W.inside = (x, z) => { for (const r of W.interiors) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return r; return null; };

  // ---------- Bereiche ----------
  const D = [
    { id: 'tor', name: 'Haupteingang', x: 0, z: 620, r: 70 },
    { id: 'platz', name: 'Zentralplatz', x: 0, z: 0, r: 75 },
    { id: 'geist', name: 'Geisterbahn', x: 420, z: 0, r: 70 },
    { id: 'kirmes', name: 'Jahrmarkt', x: 364, z: 210, r: 75 },
    { id: 'scooter', name: 'Autoscooter-Halle', x: 210, z: 364, r: 60 },
    { id: 'zirkus', name: 'Zirkuszelt', x: -210, z: 364, r: 70 },
    { id: 'wasser', name: 'Wasserpark', x: -364, z: 210, r: 85 },
    { id: 'turm', name: 'Freefall-Turm', x: -420, z: 0, r: 55 },
    { id: 'rad', name: 'Riesenrad-Hügel', x: -364, z: -210, r: 70 },
    { id: 'spiegel', name: 'Spiegelkabinett', x: -210, z: -364, r: 55 },
    { id: 'laby', name: 'Heckenlabyrinth', x: 210, z: -364, r: 70 },
    { id: 'bahn', name: 'Donnerbahn', x: 380, z: -230, r: 95 },
    { id: 'buero', name: 'Daniels Büro', x: 0, z: -600, r: 55 },
    { id: 'technik', name: 'Werkstatt & Generator', x: 560, z: 520, r: 50 },
  ];
  W.D = D; W.Dby = {}; D.forEach((d) => (W.Dby[d.id] = d));
  W.districtAt = (x, z) => { let best = null, bd = 1e9; for (const d of D) { const dd = Math.hypot(x - d.x, z - d.z); if (dd < d.r * 1.25 && dd < bd) { bd = dd; best = d; } } return best; };
  // pro Bereich eine Gruppe (für Sichtbarkeit nach Entfernung)
  for (const d of D) { d.g = grp(scene, d.x, 0, d.z); }

  // ---------- Himmel ----------
  const sky = new T.Mesh(new T.SphereGeometry(700, 24, 12), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: F.tex('sky', 512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.45, '#0a0d1c'); gr.addColorStop(0.5, '#1a1424'); gr.addColorStop(1, '#05060a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }) }));
  scene.add(sky); W.sky = sky;
  const stG = new T.BufferGeometry(), stP = [];
  for (let i = 0; i < 1500; i++) { const a = Math.random() * 6.283, e = 0.08 + Math.random() * 1.4; stP.push(Math.cos(a) * Math.cos(e) * 650, Math.sin(e) * 650, Math.sin(a) * Math.cos(e) * 650); }
  stG.setAttribute('position', new T.Float32BufferAttribute(stP, 3));
  const stars = new T.Points(stG, new T.PointsMaterial({ color: '#cfd6ff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8, depthWrite: false }));
  sky.add(stars);
  const moon = m(scene, SPH, F.basic('#fff6d8', { fog: false }), 0, 0, 0, 16);
  const moonGlow = new T.Sprite(new T.SpriteMaterial({ map: F.tex('mglow', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,200,.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), fog: false, depthWrite: false, transparent: true }));
  moonGlow.scale.set(110, 110, 1); scene.add(moonGlow); W.moonGlow = moonGlow;
  W.moon = moon;
  const hemi = new T.HemisphereLight('#4a5a8a', '#141018', 0.42); scene.add(hemi); W.hemi = hemi;
  const moonL = new T.DirectionalLight('#a8b8ff', 0.32); moonL.position.set(300, 400, -500); scene.add(moonL); W.moonL = moonL;

  // ---------- Boden + Wege ----------
  const grassT = F.tex('grass', 256, 256, (g, w, h) => { g.fillStyle = '#1c2a18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = ['#23331d', '#15210f', '#2b3a22', '#1a2614'][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 3); } }, 220, 220);
  const ground = new T.Mesh(new T.PlaneGeometry(1800, 1800), new T.MeshLambertMaterial({ map: grassT }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const asphT = F.tex('asph', 256, 256, (g, w, h) => { g.fillStyle = '#34343a'; g.fillRect(0, 0, w, h); F.noise(g, w, h, 3000, 0.12, '#000'); F.noise(g, w, h, 800, 0.08, '#888'); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } });
  const tileT = F.tex('tiles', 256, 256, (g, w, h) => { g.fillStyle = '#4a4440'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < w; x += 32) { g.fillStyle = `hsl(20,8%,${26 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, 30, 30); } F.noise(g, w, h, 1500, 0.2); });
  const pathMat = (len, wid) => { const t = asphT.clone(); t.needsUpdate = true; t.repeat.set(wid / 8, len / 8); return new T.MeshLambertMaterial({ map: t }); };
  W.paths = [];
  function path(ax, az, bx, bz, wid = 9) {
    const len = Math.hypot(bx - ax, bz - az);
    const p = new T.Mesh(new T.PlaneGeometry(wid, len), pathMat(len, wid));
    p.rotation.x = -Math.PI / 2; p.rotation.z = -Math.atan2(bx - ax, bz - az) + Math.PI;
    p.position.set((ax + bx) / 2, 0.03, (az + bz) / 2); scene.add(p);
    W.paths.push({ ax, az, bx, bz });
  }
  // Ring
  const ringT = asphT.clone(); ringT.needsUpdate = true; ringT.repeat.set(1, 1);
  const ring = new T.Mesh(new T.RingGeometry(415, 426, 160, 1), new T.MeshLambertMaterial({ map: ringT }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; scene.add(ring);
  for (const d of D) if (d.id !== 'platz') {
    if (d.id === 'tor') path(0, 420, 0, 590, 14);
    else if (d.id === 'buero') path(0, -420, 0, -570, 9);
    else if (d.id === 'technik') path(364, 210, 540, 500, 8);
    else { const a = Math.atan2(d.z, d.x); path(Math.cos(a) * 60, Math.sin(a) * 60, Math.cos(a) * 415, Math.sin(a) * 415, 8); }
  }
  // Platz-Pflaster
  const plaza = new T.Mesh(new T.CircleGeometry(70, 48), new T.MeshLambertMaterial({ map: (() => { const t = tileT.clone(); t.needsUpdate = true; t.repeat.set(14, 14); return t; })() }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.04; scene.add(plaza);

  // ---------- Instanzen: Bäume, Laternen, Zaun, Bänke, Mülleimer ----------
  const dummy = new T.Object3D();
  function inst(geo, mat, list, f) {
    const im = new T.InstancedMesh(geo, mat, list.length);
    list.forEach((it, i) => { dummy.position.set(it.x, it.y || 0, it.z); dummy.rotation.set(0, it.ry || 0, 0); dummy.scale.set(it.sx || 1, it.sy || 1, it.sz || it.sx || 1); if (f) f(dummy, it); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.instanceMatrix.needsUpdate = true; scene.add(im); return im;
  }
  const rng = F.srng(4242);
  const clear = (x, z, pad) => {
    if (Math.abs(x) > HALF - 8 || Math.abs(z) > HALF - 8) return false;
    for (const d of D) if (Math.hypot(x - d.x, z - d.z) < d.r + pad) return false;
    const rr = Math.hypot(x, z); if (Math.abs(rr - 420) < 12 + pad) return false;
    for (const p of W.paths) { const dx = p.bx - p.ax, dz = p.bz - p.az, l2 = dx * dx + dz * dz; const t = F.clamp(((x - p.ax) * dx + (z - p.az) * dz) / l2, 0, 1); if (Math.hypot(x - p.ax - dx * t, z - p.az - dz * t) < 8 + pad) return false; }
    return true;
  };
  // Bäume (tote Kiefern + kahle Laubbäume)
  const trees = [];
  for (let i = 0; i < 2200 && trees.length < 900; i++) { const x = (rng() * 2 - 1) * (HALF - 10), z = (rng() * 2 - 1) * (HALF - 10); if (clear(x, z, 4)) trees.push({ x, z, sx: 0.8 + rng() * 0.8, sy: 0.8 + rng() * 0.9, ry: rng() * 6 }); }
  // dichter Waldring außen
  for (let i = 0; i < 520; i++) { const a = rng() * 6.283, side = rng() < 0.5; const x = side ? (rng() < 0.5 ? -1 : 1) * (HALF - 8 - rng() * 30) : (rng() * 2 - 1) * HALF, z = side ? (rng() * 2 - 1) * HALF : (rng() < 0.5 ? -1 : 1) * (HALF - 8 - rng() * 30); void a; if (Math.abs(x) < 20 && z > 600) continue; trees.push({ x, z, sx: 1 + rng() * 0.6, sy: 1 + rng() * 0.8, ry: rng() * 6 }); }
  const trunkG = new T.CylinderGeometry(0.25, 0.45, 6, 6); trunkG.translate(0, 3, 0);
  const crownG = new T.ConeGeometry(2.6, 8, 7); crownG.translate(0, 8, 0);
  inst(trunkG, F.mat('#2a1f18'), trees);
  inst(crownG, F.mat('#0f1a12'), trees);
  W.trees = trees;
  for (const t of trees) W.addCol(t.x - 0.5, t.z - 0.5, t.x + 0.5, t.z + 0.5, 8, 'tree');
  // Laternen entlang der Wege
  const lamps = [];
  for (const p of W.paths) { const l = Math.hypot(p.bx - p.ax, p.bz - p.az), n = Math.floor(l / 28); for (let i = 1; i < n; i++) { const t = i / n, nx = (p.bz - p.az) / l, nz = -(p.bx - p.ax) / l, s = i % 2 ? 1 : -1; lamps.push({ x: p.ax + (p.bx - p.ax) * t + nx * 6 * s, z: p.az + (p.bz - p.az) * t + nz * 6 * s }); } }
  for (let a = 0; a < 6.283; a += 6.283 / 48) lamps.push({ x: Math.cos(a) * 432, z: Math.sin(a) * 432 });
  for (let a = 0; a < 6.283; a += 6.283 / 10) lamps.push({ x: Math.cos(a) * 62, z: Math.sin(a) * 62 });
  const poleG = new T.CylinderGeometry(0.09, 0.14, 5, 6); poleG.translate(0, 2.5, 0);
  inst(poleG, F.mat('#1d1d22'), lamps);
  const headG = new T.SphereGeometry(0.32, 10, 8); headG.translate(0, 5.1, 0);
  const lampHeadMat = new T.MeshBasicMaterial({ color: '#3a3020' });
  const lampHeads = inst(headG, lampHeadMat, lamps);
  W.lampHeads = lampHeads; W.lampHeadMat = lampHeadMat;
  lamps.forEach((l, i) => { l.broken = rng() < 0.55; l.flick = rng() * 10; l.i = i; W.addCol(l.x - 0.2, l.z - 0.2, l.x + 0.2, l.z + 0.2, 5, 'low'); });
  W.lamps = lamps;
  // Zaun rundherum
  const fence = [];
  for (let x = -HALF; x < HALF; x += 4) { fence.push({ x: x + 2, z: -HALF, ry: 0 }); if (Math.abs(x + 2) > 14) fence.push({ x: x + 2, z: HALF, ry: 0 }); }
  for (let z = -HALF; z < HALF; z += 4) { fence.push({ x: -HALF, z: z + 2, ry: Math.PI / 2 }); fence.push({ x: HALF, z: z + 2, ry: Math.PI / 2 }); }
  const fenceG = new T.BoxGeometry(4, 3.2, 0.08); fenceG.translate(0, 1.6, 0);
  const fenceT = F.tex('fence', 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#6a6e74'; g.lineWidth = 2; for (let i = -64; i < 128; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); } }, 1, 1);
  inst(fenceG, new T.MeshLambertMaterial({ map: fenceT, transparent: true, alphaTest: 0.3, side: T.DoubleSide }), fence);
  W.addCol(-HALF - 2, -HALF - 2, HALF + 2, -HALF, 4); W.addCol(-HALF - 2, HALF, -14, HALF + 2, 4); W.addCol(14, HALF, HALF + 2, HALF + 2, 4);
  W.addCol(-HALF - 2, -HALF, -HALF, HALF, 4); W.addCol(HALF, -HALF, HALF + 2, HALF, 4);
  // Bänke + Mülleimer am Ring
  const benches = [], bins = [];
  for (let a = 0.05; a < 6.283; a += 6.283 / 36) { const x = Math.cos(a) * 409, z = Math.sin(a) * 409; benches.push({ x, z, ry: -a + Math.PI / 2 }); bins.push({ x: Math.cos(a + 0.03) * 409, z: Math.sin(a + 0.03) * 409 }); }
  const benchG = new T.BoxGeometry(2.2, 0.5, 0.7); benchG.translate(0, 0.45, 0);
  inst(benchG, F.mat('#4a2e1c'), benches);
  const binG = new T.CylinderGeometry(0.4, 0.35, 1, 10); binG.translate(0, 0.5, 0);
  inst(binG, F.mat('#2b5a2e'), bins);

  // ---------- Bauteile ----------
  const wallT = (key2, base, line) => F.tex(key2, 256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); F.noise(g, w, h, 2500, 0.18); g.fillStyle = line; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2); g.globalAlpha = 0.25; g.fillStyle = '#000'; for (let i = 0; i < 6; i++) g.fillRect(Math.random() * w, 0, 3 + Math.random() * 8, h); g.globalAlpha = 1; });
  const WALLS = {
    putz: wallT('w_putz', '#6e6460', '#5a524e'),
    holz: F.tex('w_holz', 256, 256, (g, w, h) => { g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 22) { g.fillStyle = `hsl(25,35%,${15 + Math.random() * 8}%)`; g.fillRect(x, 0, 21, h); } F.noise(g, w, h, 2000, 0.2); }),
    blech: F.tex('w_blech', 256, 256, (g, w, h) => { g.fillStyle = '#5a6068'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#4a5058'; g.fillRect(x, 0, 3, h); } g.fillStyle = 'rgba(120,60,20,.35)'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 20, 10 + Math.random() * 40); }),
    dunkel: wallT('w_dunkel', '#2a2228', '#1a1418'),
    ziegel: F.tex('w_ziegel', 256, 256, (g, w, h) => { g.fillStyle = '#3a2a24'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) { g.fillStyle = `hsl(10,40%,${22 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, 30, 14); } F.noise(g, w, h, 1500, 0.2); }),
  };
  const wallMat = (k, w, h) => { const t = WALLS[k].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 6), Math.max(1, h / 6)); return new T.MeshLambertMaterial({ map: t }); };
  const floorMat = (k) => { const t = (k === 'holz' ? WALLS.holz : tileT).clone(); t.needsUpdate = true; t.repeat.set(6, 6); return new T.MeshLambertMaterial({ map: t }); };
  // Wand-Stück (in Weltkoordinaten), mit Kollision
  function wall(par, x0, z0, x1, z1, h, k, th = 0.4, y0 = 0) {
    const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.05) return;
    const o = new T.Mesh(BOX, wallMat(k, len, h));
    o.scale.set(len, h, th); o.position.set((x0 + x1) / 2 - par.position.x, y0 + h / 2, (z0 + z1) / 2 - par.position.z); o.rotation.y = -Math.atan2(z1 - z0, x1 - x0); par.add(o);
    const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    if (ax) W.addCol(Math.min(x0, x1), (z0 + z1) / 2 - th / 2 - 0.05, Math.max(x0, x1), (z0 + z1) / 2 + th / 2 + 0.05, y0 + h, 'wall', y0);
    else W.addCol((x0 + x1) / 2 - th / 2 - 0.05, Math.min(z0, z1), (x0 + x1) / 2 + th / 2 + 0.05, Math.max(z0, z1), y0 + h, 'wall', y0);
    return o;
  }
  // Gebäude: x,z = Mitte (Welt), Tür auf Seite 'S'(+z) 'N' 'E' 'W'. Gibt {door,g} zurück
  W.doors = [];
  function building(d, x, z, w, dp, h, k, doorSide = 'S', opt = {}) {
    const g = d.g, x0 = x - w / 2, x1 = x + w / 2, z0 = z - dp / 2, z1 = z + dp / 2, dw = opt.doorW || 2.4, dh = Math.min(h - 0.4, 3);
    const seg = (ax, az, bx, bz, side) => {
      if (side !== doorSide) { wall(g, ax, az, bx, bz, h, k); return; }
      const mx = (ax + bx) / 2 + (opt.doorOff || 0) * (ax === bx ? 0 : 1), mz = (az + bz) / 2 + (opt.doorOff || 0) * (ax === bx ? 1 : 0);
      if (ax === bx) { wall(g, ax, az, bx, mz - dw / 2, h, k); wall(g, ax, mz + dw / 2, bx, bz, h, k); wall(g, ax, mz - dw / 2, bx, mz + dw / 2, h - dh, k, 0.4, dh); }
      else { wall(g, ax, az, mx - dw / 2, bz, h, k); wall(g, mx + dw / 2, az, bx, bz, h, k); wall(g, mx - dw / 2, az, mx + dw / 2, bz, h - dh, k, 0.4, dh); }
    };
    seg(x0, z0, x1, z0, 'N'); seg(x0, z1, x1, z1, 'S'); seg(x0, z0, x0, z1, 'W'); seg(x1, z0, x1, z1, 'E');
    // Boden + Decke
    const fl = m(g, BOX, floorMat(opt.floor || 'tile'), x - g.position.x, 0.02, z - g.position.z, w, 0.04, dp);
    void fl;
    if (!opt.noRoof) { m(g, BOX, wallMat(k, w, dp), x - g.position.x, h + 0.15, z - g.position.z, w + 0.6, 0.3, dp + 0.6); }
    // Tür-Position
    const dpos = doorSide === 'S' ? { x: x + (opt.doorOff || 0), z: z1 } : doorSide === 'N' ? { x: x + (opt.doorOff || 0), z: z0 } : doorSide === 'E' ? { x: x1, z: z + (opt.doorOff || 0) } : { x: x0, z: z + (opt.doorOff || 0) };
    W.interiors.push({ x0, x1, z0, z1, h, name: opt.name || d.name, d, door: dpos });
    return { x0, x1, z0, z1, door: dpos, g, h };
  }
  // verschlossene Tür (Kollision + Modell), öffnen mit W.openDoor
  function lockedDoor(d, pos, side, lock, label) {
    const ax = side === 'S' || side === 'N';
    const dg = m(d.g, BOX, F.mat(lock === 'code' ? '#6a6e78' : '#5a3420'), pos.x - d.g.position.x, 1.5, pos.z - d.g.position.z, ax ? 2.4 : 0.15, 3, ax ? 0.15 : 2.4);
    const col = ax ? W.addCol(pos.x - 1.3, pos.z - 0.25, pos.x + 1.3, pos.z + 0.25, 3, 'door') : W.addCol(pos.x - 0.25, pos.z - 1.3, pos.x + 0.25, pos.z + 1.3, 3, 'door');
    const dr = { mesh: dg, col, lock, open: false, label, x: pos.x, z: pos.z, side };
    W.doors.push(dr); return dr;
  }
  W.openDoor = (dr) => { if (dr.open) return; dr.open = true; dr.col.on = false; dr.mesh.visible = false; F.snd.door(); };
  // Licht-Glühbirnen-Ketten
  function bulbs(par, pts, col, n, size) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1];
      for (let k = 0; k < n; k++) { const t = k / n, sag = Math.sin(t * Math.PI) * 0.8; out.push({ x: F.lerp(ax, bx, t), y: F.lerp(ay, by, t) - sag, z: F.lerp(az, bz, t) }); }
    }
    const im = new T.InstancedMesh(F.geo('bulb', () => new T.SphereGeometry(0.16, 6, 4)), new T.MeshBasicMaterial({ color: '#332a22', fog: false }), out.length);
    out.forEach((p, i) => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(size || 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt && im.setColorAt(i, new T.Color(col === 'multi' ? ['#ff4040', '#ffd040', '#40c0ff', '#40ff80', '#ff60e0'][i % 5] : col)); });
    par.add(im); W.bulbSets.push(im); return im;
  }
  W.bulbSets = [];
  // Interaktion
  W.addInter = (o) => { W.inter.push(Object.assign({ r: 2.4, y: 1.2 }, o)); return o; };
  // Versteck
  function hideSpot(par, x, z, ry, kind) {
    const g = grp(par, x - par.position.x, 0, z - par.position.z, ry);
    if (kind === 'schrank') { m(g, BOX, F.mat('#3a3e46'), 0, 1.1, 0, 1.1, 2.2, 0.8); m(g, BOX, F.mat('#2a2e36'), 0, 1.6, 0.41, 0.8, 0.04, 0.02); m(g, BOX, F.mat('#2a2e36'), 0, 1.7, 0.41, 0.8, 0.04, 0.02); }
    else { m(g, CYL, F.mat('#2b4a2e'), 0, 0.75, 0, 0.75, 1.5, 0.75); m(g, CYL, F.mat('#203a22'), 0, 1.55, 0, 0.8, 0.12, 0.8); }
    W.colBox(x, z, 1.2, 1.2, 2, 'hide');
    const h = { x, z, ry, kind };
    W.hides.push(h);
    W.addInter({ x, z, y: 1, r: 2.2, label: () => (F.G && F.G.hidden === h ? 'E: Raus' : 'E: Verstecken'), act: () => F.G.toggleHide(h) });
    return h;
  }
  W.hideSpot = hideSpot;
  // Gegenstände zum Aufheben (Modell + Interaktion)
  W.item = (kind, x, y, z, opt = {}) => {
    const g = grp(scene, x, y, z);
    const M2 = {
      lampe: () => { m(g, CYL, F.mat('#222'), 0, 0, 0, 0.06, 0.28, 0.06, 0, 0, Math.PI / 2); m(g, CYL, F.glowM('#ffe8a0', 0.8), 0.15, 0, 0, 0.075, 0.03, 0.075, 0, 0, Math.PI / 2); },
      batterie: () => { m(g, CYL, F.mat('#1a1a1a'), 0, 0.1, 0, 0.07, 0.2, 0.07); m(g, CYL, F.mat('#d8a020'), 0, 0.17, 0, 0.072, 0.07, 0.072); m(g, CYL, F.mat('#aaa'), 0, 0.22, 0, 0.025, 0.03, 0.025); },
      sicherung: () => { m(g, BOX, F.mat('#e8e0d0'), 0, 0.12, 0, 0.12, 0.24, 0.12); m(g, BOX, F.glowM('#40c0ff', 0.9), 0, 0.12, 0, 0.13, 0.06, 0.13); m(g, CYL, F.mat('#c8a040'), 0, 0.27, 0, 0.03, 0.06, 0.03); },
      schluessel: () => { m(g, CYL, F.mat('#d8b040', { emissive: '#604010' }), 0, 0.03, 0, 0.08, 0.02, 0.08); m(g, BOX, F.mat('#d8b040', { emissive: '#604010' }), 0.15, 0.03, 0, 0.18, 0.02, 0.03); },
      karte: () => { m(g, BOX, F.mat('#c02020', { emissive: '#400000' }), 0, 0.02, 0, 0.18, 0.01, 0.12); m(g, BOX, F.mat('#ffd040'), -0.04, 0.03, 0, 0.05, 0.005, 0.04); },
      medkit: () => { m(g, BOX, F.mat('#f0f0f0'), 0, 0.1, 0, 0.32, 0.2, 0.22); m(g, BOX, F.basic('#e02020'), 0, 0.21, 0, 0.18, 0.005, 0.05); m(g, BOX, F.basic('#e02020'), 0, 0.21, 0, 0.05, 0.005, 0.15); },
      plan: () => { m(g, BOX, F.mat('#d8d0b0'), 0, 0.01, 0, 0.3, 0.01, 0.22); },
      plush: () => { const p = window.MDM && MDM.plush ? MDM.plush() : grp(); p.scale.setScalar(0.5); g.add(p); },
    };
    (M2[kind] || M2.batterie)();
    const halo = new T.Sprite(new T.SpriteMaterial({ map: F.tex('halo', 64, 64, (gg) => { const gr = gg.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,230,150,.8)'); gr.addColorStop(1, 'rgba(255,230,150,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }));
    halo.scale.set(0.8, 0.8, 1); halo.position.y = 0.15; g.add(halo);
    const it = { kind, g, x, y, z, taken: false, id: opt.id || kind + '_' + Math.round(x) + '_' + Math.round(z), halo };
    W.pick.push(it);
    W.addInter({ x, z, y: y + 0.2, r: 2.3, item: it, label: () => opt.label || ('E: ' + ({ lampe: 'Taschenlampe', batterie: 'Batterie', sicherung: 'Sicherung', schluessel: 'Werkstatt-Schlüssel', karte: 'Schlüsselkarte', medkit: 'Verbandskasten', plan: 'Parkplan', plush: 'Daniel-Plüschtier' }[kind] || kind) + ' nehmen'), can: () => !it.taken, act: () => F.G.take(it) });
    return it;
  };

  // ================= BEREICHE =================
  const L = (d, x, z) => [x - d.x, z - d.z]; void L;
  const at = (d, par, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) => m(par || d.g, geo, mat, x - d.x, y, z - d.z, sx, sy, sz, rx, ry, rz);

  // ---- 1 Haupteingang ----
  (() => {
    const d = W.Dby.tor, g = d.g;
    for (const s of [-1, 1]) { at(d, g, BOX, F.mat('#5a1a1a'), s * 9, 7, 600, 2.4, 14, 2.4); at(d, g, CONE, F.mat('#8a2020'), s * 9, 15.5, 600, 2.2, 3, 2.2); W.colBox(s * 9, 600, 2.6, 2.6, 14); }
    at(d, g, BOX, F.mat('#3a1010'), 0, 13, 600, 20, 2.4, 1.2);
    const sg = F.sign(g, 'DANIELS FREIZEITPARK', 0, 13, 0.65, 18, 2, '#ff3030', null, 0, true); sg.position.z = 600 - d.z + 0.65; W.mainSign = sg;
    // Kassenhäuschen (darin die Taschenlampe)
    for (const s of [-1, 1]) {
      const b = building(d, s * 16, 590, 5, 4, 3.2, 'holz', 'N', { name: 'Kassenhäuschen', floor: 'holz' });
      at(d, g, BOX, F.mat('#c0b090'), s * 16, 1.1, 588.6, 4, 0.1, 1.2);
      F.sign(g, 'TICKETS', s * 16 - d.x, 3.6, 587.95 - d.z, 3, 0.6, '#ffd040', '#2a1a10', Math.PI);
      void b;
    }
    // Drehkreuze
    for (let i = -3; i <= 3; i++) { if (i === 0) continue; at(d, g, CYL, F.mat('#888'), i * 1.6, 0.5, 603, 0.12, 1, 0.12); }
    // das große Tor (verschlossen bis zum Ende)
    const gate = at(d, g, BOX, new T.MeshLambertMaterial({ map: F.tex('gate', 64, 64, (gg) => { gg.clearRect(0, 0, 64, 64); gg.fillStyle = '#2a2a30'; for (let x = 0; x < 64; x += 8) gg.fillRect(x, 0, 3, 64); gg.fillRect(0, 4, 64, 4); gg.fillRect(0, 56, 64, 4); }, 4, 1), transparent: true, alphaTest: 0.4, side: T.DoubleSide }), 0, 3, 610, 15.6, 6, 0.2);
    W.gate = { mesh: gate, col: W.addCol(-7.9, 609.7, 7.9, 610.3, 6, 'gate'), open: false };
    W.addCol(-14, 700, 14, 702, 4);
    // Parkplatz dahinter (sichtbar durchs Tor)
    at(d, g, BOX, F.mat('#222226'), 0, 0.02, 660, 60, 0.04, 70);
    for (let i = 0; i < 5; i++) at(d, g, BOX, F.mat(['#5a2020', '#20304a', '#3a3a3a'][i % 3]), -20 + i * 9, 0.8, 668, 2, 1.4, 4.2);
    // Mülltonnen-Verstecke
    hideSpot(g, -24, 575, 0, 'tonne'); hideSpot(g, 24, 575, 0, 'tonne');
    d.spawn = { x: 0, z: 585 };
  })();

  // ---- 2 Zentralplatz: Brunnen, Daniel-Statue, Karussell, Infotafel ----
  (() => {
    const d = W.Dby.platz, g = d.g;
    m(g, CYL, F.mat('#6a6460'), 0, 0.4, 0, 9, 0.8, 9); const water = m(g, CYL, new T.MeshStandardMaterial({ color: '#1a3048', roughness: 0.1, metalness: 0.6 }), 0, 0.75, 0, 8.4, 0.1, 8.4);
    m(g, CYL, F.mat('#5a5450'), 0, 1.6, 0, 1.6, 3.2, 1.6); W.colBox(0, 0, 17, 17, 1, 'low');
    W.colBox(0, 0, 3.4, 3.4, 4);
    W.fountain = water;
    // Daniel-Statue (Bronze, wird in game.js mit dem Modell gefüllt)
    W.statueSpot = { par: g, x: 0, y: 3.2, z: 0 };
    // Karussell
    const car = grp(g, 30, 0, -22);
    m(car, CYL, F.mat('#5a3a5a'), 0, 0.4, 0, 9, 0.8, 9); m(car, CYL, F.mat('#c8a040'), 0, 3.5, 0, 0.6, 7, 0.6);
    const top = m(car, CONE, F.mat('#8a2040'), 0, 8.2, 0, 10, 2.6, 10);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; m(car, BOX, F.mat(i % 2 ? '#e8e0d0' : '#8a2040'), Math.cos(a) * 9.5, 6.6, Math.sin(a) * 9.5, 3.6, 0.8, 0.1, 0, -a + Math.PI / 2, 0); }
    const rot = grp(car, 0, 0, 0);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283, r = i % 2 ? 6.8 : 4.8, h = grp(rot, Math.cos(a) * r, 1.6, Math.sin(a) * r, -a);
      m(h, CYL, F.mat('#c8a040'), 0, 1.6, 0, 0.05, 6, 0.05);
      m(h, BOX, F.mat(['#e8e0d0', '#2a2020', '#8a6040'][i % 3]), 0, 0, 0, 0.5, 0.7, 1.6); m(h, BOX, F.mat('#e8e0d0'), 0, 0.5, 0.75, 0.3, 0.7, 0.35, -0.5);
      h.userData.ph = i;
    }
    bulbs(car, Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.283; return [Math.cos(a) * 10, 7.4, Math.sin(a) * 10]; }), 'multi', 5, 1.5);
    W.colBox(30, -22, 19, 19, 3);
    W.carousel = { rot, top }; W.lightSpots.push({ x: 30, y: 9, z: -22, c: '#ffb070', i: 1.6, pw: true, dist: 30 });
    // Infotafel mit Parkplan
    const board = grp(g, -14, 0, 18, 0.5);
    m(board, BOX, F.mat('#2a2a2a'), -1.6, 1.2, 0, 0.15, 2.4, 0.15); m(board, BOX, F.mat('#2a2a2a'), 1.6, 1.2, 0, 0.15, 2.4, 0.15);
    const mapTex = F.tex('boardmap', 256, 160, (gg, w, h) => { gg.fillStyle = '#d8d0b0'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#5a1a1a'; gg.font = 'bold 18px Impact'; gg.fillText('PARKPLAN', 80, 22); gg.strokeStyle = '#555'; gg.beginPath(); gg.arc(128, 92, 55, 0, 7); gg.stroke(); for (const dd of D) { gg.fillStyle = '#8a2020'; gg.fillRect(128 + dd.x / 9 - 3, 92 + dd.z / 9 - 3, 6, 6); } });
    m(board, BOX, new T.MeshLambertMaterial({ map: mapTex }), 0, 2, 0, 3.2, 2, 0.1);
    W.colBox(-14, 18, 3.6, 1, 3);
    W.boardSpot = { x: -14, z: 18.8 };
    for (const [x, z] of [[20, 30], [-30, -20], [40, 10]]) hideSpot(g, x, z, 0, 'tonne');
    // Bänke rund um den Brunnen
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2; m(g, BOX, F.mat('#4a2e1c'), Math.cos(a) * 14, 0.45, Math.sin(a) * 14, 2.2, 0.5, 0.7, 0, -a + Math.PI / 2, 0); }
  })();

  // ---- 3 Geisterbahn (begehbar) ----
  (() => {
    const d = W.Dby.geist, g = d.g;
    const b = building(d, 420, 0, 44, 30, 9, 'dunkel', 'W', { name: 'Geisterbahn', floor: 'tile', doorW: 3.2 });
    // Fassade: Totenkopf + Schriftzug
    F.sign(g, 'GEISTERBAHN', 397.7 - d.x, 10.5, 0, 16, 2.6, '#40ff60', '#0a0a0a', -Math.PI / 2);
    const sk = grp(g, 397.6 - d.x, 6.5, 6); m(sk, SPH, F.mat('#d8d0c0'), 0, 0, 0, 1.6, 1.8, 1.6); for (const s of [-1, 1]) m(sk, SPH, F.basic('#ff2020'), -1.3, 0.2, s * 0.55, 0.35); m(sk, BOX, F.mat('#111'), -1.4, -0.9, 0, 0.3, 0.4, 1.2);
    // Innenwände: Zickzack-Gang
    const iw = (x0, z0, x1, z1) => wall(g, x0, z0, x1, z1, 9, 'dunkel', 0.4);
    iw(405, -15, 405, 9); iw(414, -9, 414, 15); iw(423, -15, 423, 9); iw(432, -9, 432, 15);
    // Schienen + Wagen + Grusel-Deko
    for (const x of [401, 409.5, 418.5, 427.5, 437]) { m(g, BOX, F.mat('#4a4a50'), x - d.x, 0.06, 0, 0.12, 0.1, 28); }
    for (let i = 0; i < 6; i++) { const x = 400 + i * 7.5, z = i % 2 ? -10 : 10; const c = grp(g, x - d.x, 0, z - d.z); m(c, BOX, F.mat('#6a1010'), 0, 0.6, 0, 1.6, 0.9, 2.2); m(c, SPH, F.mat('#d8d0c0'), 0, 1.7, 0.6, 0.4); }
    for (let i = 0; i < 10; i++) { const x = 400 + Math.random() * 38, z = (Math.random() * 2 - 1) * 13; const sk2 = grp(g, x - d.x, 0, z - d.z); m(sk2, SPH, F.mat('#d8d0c0'), 0, 1.6, 0, 0.25, 0.3, 0.25); m(sk2, BOX, F.mat('#d8d0c0'), 0, 1.1, 0, 0.35, 0.6, 0.15); for (const s of [-1, 1]) m(sk2, BOX, F.mat('#d8d0c0'), s * 0.12, 0.45, 0, 0.06, 0.8, 0.06); }
    // Spinnweben + rote Lichter
    for (let i = 0; i < 6; i++) { W.lightSpots.push({ x: 402 + i * 7, y: 6, z: i % 2 ? 8 : -8, c: '#ff2020', i: 1.2, flick: i }); m(g, SPH, F.basic('#ff2020'), 402 + i * 7 - d.x, 8.6, (i % 2 ? 8 : -8) - d.z, 0.25); }
    hideSpot(g, 411, -13, 0, 'schrank'); hideSpot(g, 429, 13, 0, 'schrank');
    W.fuseSpots.geist = { x: 439, y: 0.9, z: -12 };
    m(g, BOX, F.mat('#3a2a20'), 439 - d.x, 0.45, -12 - d.z, 1.6, 0.9, 1);
    void b;
  })();

  // ---- 4 Jahrmarkt / Kirmes ----
  (() => {
    const d = W.Dby.kirmes, g = d.g;
    const colors = [['#c02030', '#f0e8d8'], ['#2050c0', '#f0e8d8'], ['#20a050', '#f0e8d8'], ['#c08020', '#2a1a10'], ['#8020a0', '#f0e8d8']];
    const awnT = (a, b) => F.tex('awn' + a, 64, 64, (gg) => { for (let x = 0; x < 64; x += 16) { gg.fillStyle = a; gg.fillRect(x, 0, 8, 64); gg.fillStyle = b; gg.fillRect(x + 8, 0, 8, 64); } });
    const booths = [];
    let k = 0;
    for (let row = -1; row <= 1; row += 2) for (let i = -3; i <= 3; i++) {
      const x = d.x + i * 13, z = d.z + row * 16, ry = row > 0 ? Math.PI : 0;
      const bg = grp(g, x - d.x, 0, z - d.z, ry);
      const [ca, cb] = colors[k++ % colors.length];
      m(bg, BOX, F.mat('#3a2a20'), 0, 1.1, -1.5, 6, 2.2, 0.2); m(bg, BOX, F.mat('#3a2a20'), -3, 1.5, 0, 0.2, 3, 3); m(bg, BOX, F.mat('#3a2a20'), 3, 1.5, 0, 0.2, 3, 3);
      m(bg, BOX, F.mat('#5a4030'), 0, 1, 1.3, 6, 0.15, 0.6);
      const aw = m(bg, BOX, new T.MeshLambertMaterial({ map: awnT(ca, cb) }), 0, 3.4, 0.6, 6.4, 0.1, 4, -0.25);
      void aw;
      // Preise: Teddys / Dosen
      for (let j = 0; j < 4; j++) m(bg, SPH, F.mat(['#8a5a30', '#e8e0d0', '#c04060', '#4060c0'][j]), -2 + j * 1.3, 1.9, -1.1, 0.35);
      W.colBox(x, z, 6.4, 3.4, 3);
      booths.push({ x, z, row });
    }
    W.losbude = booths[9]; W.lightSpots.push({ x: d.x, y: 6, z: d.z, c: '#ff90c0', i: 1.3, pw: true, dist: 34 }, { x: d.x - 30, y: 6, z: d.z, c: '#ffd070', i: 1.1, pw: true }, { x: d.x + 30, y: 6, z: d.z, c: '#70c0ff', i: 1.1, pw: true });
    // Lichterketten quer
    for (let i = -3; i < 3; i++) bulbs(g, [[i * 13, 4.5, -14], [i * 13 + 6.5, 4.2, 0], [(i + 1) * 13, 4.5, 14]], 'multi', 10);
    // Zelt (Wahrsagerin) mit Versteck
    const tent = grp(g, -40, 0, 0); m(tent, CONE, F.mat('#5a1a5a'), 0, 3, 0, 5, 6, 5); m(tent, BOX, F.basic('#200a20'), 0, 1.2, 4.2, 1.6, 2.4, 0.5);
    W.colBox(d.x - 40, d.z, 8, 8, 5);
    // Hau den Lukas
    const hl = grp(g, 40, 0, 0); m(hl, BOX, F.mat('#c02020'), 0, 4, 0, 0.6, 8, 0.4); m(hl, BOX, F.mat('#ffd040'), 0, 8.4, 0, 1.2, 0.8, 0.4); m(hl, BOX, F.mat('#444'), 0, 0.3, 1, 1.4, 0.6, 1.4);
    W.colBox(d.x + 40, d.z, 1.4, 2, 8);
    hideSpot(g, d.x - 30, d.z + 22, 0, 'tonne'); hideSpot(g, d.x + 30, d.z - 22, 0, 'tonne');
    // Popcornwagen
    const pc = grp(g, 0, 0, 30); m(pc, BOX, F.mat('#c02020'), 0, 1, 0, 2, 2, 1.4); m(pc, BOX, new T.MeshStandardMaterial({ color: '#e8e0b0', transparent: true, opacity: 0.6 }), 0, 2.6, 0, 1.8, 1.2, 1.2); m(pc, BOX, F.mat('#f0f0f0'), 0, 3.4, 0, 2.2, 0.3, 1.6);
    W.colBox(d.x, d.z + 30, 2.2, 1.6, 3);
  })();

  // ---- 5 Autoscooter-Halle (begehbar, offene Front) ----
  (() => {
    const d = W.Dby.scooter, g = d.g;
    building(d, d.x, d.z, 46, 32, 8, 'blech', 'S', { name: 'Autoscooter-Halle', doorW: 14, floor: 'tile' });
    F.sign(g, 'AUTOSCOOTER', 0, 9.4, 16.4, 16, 2.2, '#ffd040', '#1a1a2a', 0);
    m(g, BOX, F.mat('#1c1c22'), 0, 0.06, 0, 40, 0.08, 26);
    W.scooters = [];
    for (let i = 0; i < 9; i++) {
      const c = grp(g, (Math.random() - 0.5) * 30, 0, (Math.random() - 0.5) * 18, Math.random() * 6);
      const col = ['#c02020', '#2050c0', '#20a050', '#c0a020', '#a020c0'][i % 5];
      m(c, BOX, F.mat(col), 0, 0.45, 0, 1.6, 0.6, 2.2); m(c, CYL, F.mat('#222'), 0, 0.25, 0, 1.15, 0.3, 1.4); m(c, CYL, F.mat('#888'), 0, 1.9, -0.8, 0.03, 2.8, 0.03); m(c, SPH, F.mat('#e8e0d0'), 0, 0.95, 0.3, 0.35, 0.3, 0.35);
      W.scooters.push({ g: c, vx: 0, vz: 0, col: W.colBox(d.x + c.position.x, d.z + c.position.z, 1.8, 1.8, 1.2, 'low') });
    }
    // Deckengitter
    for (let x = -20; x <= 20; x += 4) m(g, BOX, F.mat('#3a3a40'), x, 7.6, 0, 0.1, 0.1, 30);
    hideSpot(g, d.x - 20, d.z - 13, 0, 'schrank'); hideSpot(g, d.x + 20, d.z - 13, 0, 'schrank');
  })();

  // ---- 6 Zirkuszelt (begehbar) ----
  (() => {
    const d = W.Dby.zirkus, g = d.g, R = 26;
    const stripe = F.tex('zirkus', 128, 64, (gg) => { for (let x = 0; x < 128; x += 16) { gg.fillStyle = '#b01828'; gg.fillRect(x, 0, 8, 64); gg.fillStyle = '#e8e0d0'; gg.fillRect(x + 8, 0, 8, 64); } F.noise(gg, 128, 64, 400, 0.25); }, 12, 1);
    const wallC = new T.Mesh(new T.CylinderGeometry(R, R, 9, 48, 1, true, 0.25, 6.283 - 0.5), new T.MeshLambertMaterial({ map: stripe, side: T.DoubleSide }));
    wallC.position.y = 4.5; wallC.rotation.y = Math.PI / 2; g.add(wallC);
    const roofT = stripe.clone(); roofT.needsUpdate = true; roofT.repeat.set(12, 1);
    const roof = new T.Mesh(new T.ConeGeometry(R + 1, 14, 48, 1, true), new T.MeshLambertMaterial({ map: roofT, side: T.DoubleSide })); roof.position.y = 16; g.add(roof);
    m(g, CYL, F.mat('#5a4030'), 0, 11, 0, 0.5, 22, 0.5); W.colBox(d.x, d.z, 1.2, 1.2, 20);
    F.sign(g, 'ZIRKUS', 0, 10.2, R + 0.3, 8, 1.6, '#ffd040', '#5a0a14', 0);
    // Wand-Kollision als Ring aus Boxen (Lücke = Eingang bei +z)
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * 6.283; const x = Math.sin(a) * R, z = Math.cos(a) * R; // a=0 → +z
      if (a < 0.28 || a > 6.0) continue;
      W.colBox(d.x + x, d.z + z, 3.6, 3.6, 9, 'wall');
    }
    W.interiors.push({ x0: d.x - R, x1: d.x + R, z0: d.z - R, z1: d.z + R, h: 9, name: 'Zirkuszelt', d, round: R, door: { x: d.x, z: d.z + R } });
    // Manege
    m(g, CYL, F.mat('#c8a040'), 0, 0.3, 0, 9, 0.6, 9); m(g, CYL, F.mat('#7a1a20'), 0, 0.32, 0, 8.4, 0.6, 8.4);
    // Tribünen
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + 0.2; if (Math.abs(Math.sin(a / 2)) < 0.25) continue; for (let r = 0; r < 3; r++) m(g, BOX, F.mat('#4a3020'), Math.sin(a) * (15 + r * 2.4), 0.4 + r * 0.8, Math.cos(a) * (15 + r * 2.4), 7, 0.8 + r * 1.6, 2.2, 0, a, 0); }
    W.lightSpots.push({ x: d.x, y: 14, z: d.z, c: '#ffe0b0', i: 1.6, dist: 34 });
    W.fuseSpots.zirkus = { x: d.x, y: 0.7, z: d.z };
    hideSpot(g, d.x - 18, d.z - 8, 0, 'schrank');
    // Wohnwagen draußen
    for (const [x, z] of [[40, -10], [44, 14]]) { const ww = grp(g, x, 0, z, 1.2); m(ww, BOX, F.mat('#d8c8a0'), 0, 1.6, 0, 6, 2.6, 2.6); m(ww, BOX, F.mat('#5a1a1a'), 0, 1.8, 1.31, 6, 0.4, 0.02); W.colBox(d.x + x, d.z + z, 6.5, 6.5, 3); }
  })();

  // ---- 7 Wasserpark ----
  (() => {
    const d = W.Dby.wasser, g = d.g;
    const poolMat = new T.MeshStandardMaterial({ color: '#0e3a58', roughness: 0.15, metalness: 0.4, transparent: true, opacity: 0.9 });
    W.pools = [];
    const pool = (x, z, w, dp) => {
      m(g, BOX, F.mat('#c8d8e0'), x, 0.15, z, w + 1.2, 0.3, dp + 1.2);
      const wm = m(g, BOX, poolMat, x, 0.32, z, w, 0.05, dp);
      W.pools.push({ x0: d.x + x - w / 2, x1: d.x + x + w / 2, z0: d.z + z - dp / 2, z1: d.z + z + dp / 2, m: wm });
    };
    pool(0, 0, 40, 24); pool(-36, -24, 18, 14); pool(32, 30, 22, 14);
    // Rutschen: Röhren aus Segmenten
    for (const [sx, sz, col, h] of [[-30, 20, '#e04040', 16], [24, -26, '#40a0e0', 20]]) {
      const tw = grp(g, sx, 0, sz); for (const [ox, oz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) m(tw, CYL, F.mat('#888'), ox, h / 2, oz, 0.15, h, 0.15); m(tw, BOX, F.mat('#5a6a7a'), 0, h, 0, 4, 0.3, 4);
      W.colBox(d.x + sx, d.z + sz, 4, 4, h);
      const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 9; pts.push(new T.Vector3(sx + Math.cos(a) * (3 + t * 6) + t * (0 - sx) * 0.6, h - t * (h - 0.8), sz + Math.sin(a) * (3 + t * 6) + t * (0 - sz) * 0.6)); }
      const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, 0.9, 10, false), new T.MeshLambertMaterial({ color: col, side: T.DoubleSide })); g.add(tube);
    }
    // Bademeisterturm mit Sicherung
    const lt = grp(g, 22, 0, 4); for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m(lt, CYL, F.mat('#e8e0d0'), ox, 1.5, oz, 0.1, 3, 0.1); m(lt, BOX, F.mat('#e8e0d0'), 0, 3, 0, 2.4, 0.15, 2.4); m(lt, BOX, F.mat('#c02020'), 0, 4.2, 0, 2.6, 0.2, 2.6);
    W.colBox(d.x + 22, d.z + 4, 2.4, 2.4, 3, 'low');
    W.fuseSpots.wasser = { x: d.x + 22, y: 3.2, z: d.z + 4, high: true };
    // Leiter: Interaktion setzt Spieler nach oben
    W.addInter({ x: d.x + 22, z: d.z + 5.6, y: 1, r: 2, label: () => (F.G && F.G.P.y > 1 ? 'E: Runterklettern' : 'E: Hochklettern'), act: () => F.G.climb(d.x + 22, d.z + 4, 3.1) });
    // Liegestühle + Sonnenschirme
    for (let i = 0; i < 14; i++) { const x = -40 + i * 6, z = -22; const c = grp(g, x, 0, z, 0.1); m(c, BOX, F.mat('#e8e0d0'), 0, 0.35, 0, 0.7, 0.1, 1.9); m(c, BOX, F.mat('#e8e0d0'), 0, 0.7, -0.8, 0.7, 0.8, 0.1, -0.4); if (i % 3 === 0) { m(c, CYL, F.mat('#888'), 0.8, 1.3, 0, 0.04, 2.6, 0.04); m(c, CONE, F.mat(i % 2 ? '#e04040' : '#40a0e0'), 0.8, 2.6, 0, 1.4, 0.6, 1.4); } }
    // Umkleide (Versteck)
    const um = building(d, d.x - 48, d.z + 30, 10, 8, 3.2, 'putz', 'E', { name: 'Umkleide' }); void um;
    hideSpot(g, d.x - 51, d.z + 28, 0, 'schrank');
  })();

  // ---- 8 Freefall-Turm ----
  (() => {
    const d = W.Dby.turm, g = d.g, H = 62;
    m(g, BOX, F.mat('#3a3e46'), 0, H / 2, 0, 3, H, 3); W.colBox(d.x, d.z, 5, 5, H);
    for (let y = 4; y < H; y += 4) m(g, BOX, F.mat('#5a5e66'), 0, y, 0, 3.4, 0.2, 3.4);
    m(g, CONE, F.mat('#c02020'), 0, H + 3, 0, 3, 6, 3);
    const ringC = grp(g, 0, 3, 0); m(ringC, CYL, F.mat('#c8a040'), 0, 0, 0, 4.4, 1.2, 4.4); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; m(ringC, BOX, F.mat('#2a2a30'), Math.cos(a) * 4.6, 0.8, Math.sin(a) * 4.6, 0.9, 1.6, 0.6, 0, -a, 0); }
    W.tower = { ringC, H };
    bulbs(g, [[0, H, 0], [12, 0.5, 12]], '#ff3030', 20, 2); bulbs(g, [[0, H, 0], [-12, 0.5, -12]], '#ff3030', 20, 2); bulbs(g, [[0, H, 0], [12, 0.5, -12]], '#ff3030', 20, 2); bulbs(g, [[0, H, 0], [-12, 0.5, 12]], '#ff3030', 20, 2);
    const blink = m(g, SPH, F.basic('#ff2020'), 0, H + 6.3, 0, 0.5); W.towerBlink = blink;
    hideSpot(g, d.x + 14, d.z + 10, 0, 'tonne');
    // Kassenhäuschen mit Batterien
    building(d, d.x + 16, d.z - 14, 6, 5, 3.2, 'holz', 'W', { name: 'Turm-Kasse', floor: 'holz' });
  })();

  // ---- 9 Riesenrad ----
  (() => {
    const d = W.Dby.rad, g = d.g, R = 28, HUB = R + 4;
    for (const s of [-1, 1]) { m(g, BOX, F.mat('#5a5e66'), 0, HUB / 2, s * 3, 1, HUB + 2, 1, 0, 0, 0.35); m(g, BOX, F.mat('#5a5e66'), 0, HUB / 2, s * 3, 1, HUB + 2, 1, 0, 0, -0.35); W.colBox(d.x + 11, d.z + s * 3, 2, 2, 4); W.colBox(d.x - 11, d.z + s * 3, 2, 2, 4); }
    const wheel = grp(g, 0, HUB, 0);
    for (const s of [-1, 1]) { const rim = new T.Mesh(new T.TorusGeometry(R, 0.45, 6, 64), F.mat('#c8ccd4')); rim.position.z = s * 2.2; wheel.add(rim); const rim2 = new T.Mesh(new T.TorusGeometry(R * 0.55, 0.2, 6, 48), F.mat('#8a8e96')); rim2.position.z = s * 2.2; wheel.add(rim2); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; for (const s of [-1, 1]) m(wheel, BOX, F.mat('#b8bcc4'), Math.cos(a) * R / 2, Math.sin(a) * R / 2, s * 2.2, R, 0.18, 0.18, 0, 0, a); }
    m(wheel, CYL, F.mat('#5a5e66'), 0, 0, 0, 1.4, 6, 1.4, Math.PI / 2);
    const cabins = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.283, c = grp(wheel, Math.cos(a) * R, Math.sin(a) * R, 0);
      const cc = grp(c, 0, -2, 0); m(cc, BOX, F.mat(['#c02020', '#2050c0', '#c0a020', '#20a050'][i % 4]), 0, 0, 0, 2.4, 2, 2.2); m(cc, BOX, F.basic('#0a0a10'), 0, 0.3, 1.12, 1.8, 0.9, 0.02); m(cc, CYL, F.mat('#666'), 0, 1.6, 0, 0.06, 1.4, 0.06);
      cabins.push(c);
    }
    bulbs(wheel, Array.from({ length: 33 }, (_, i) => { const a = i / 32 * 6.283; return [Math.cos(a) * (R + 0.4), Math.sin(a) * (R + 0.4), 2.4]; }), 'multi', 4, 2.4);
    W.wheel = { wheel, cabins }; W.lightSpots.push({ x: d.x, y: 10, z: d.z + 10, c: '#ff70d0', i: 1.6, pw: true, dist: 45 });
    // Bediener-Häuschen mit Sicherung
    building(d, d.x + 18, d.z + 16, 6, 5, 3.2, 'putz', 'S', { name: 'Riesenrad-Steuerung' });
    W.fuseSpots.rad = { x: d.x + 18, y: 1, z: d.z + 15 };
    m(g, BOX, F.mat('#3a3a40'), 18, 0.5, 15, 1.6, 1, 0.8);
    hideSpot(g, d.x - 20, d.z + 14, 0, 'tonne');
  })();

  // ---- 10 Spiegelkabinett (Labyrinth aus Spiegeln) ----
  (() => {
    const d = W.Dby.spiegel, g = d.g;
    building(d, d.x, d.z, 30, 30, 5, 'ziegel', 'S', { name: 'Spiegelkabinett' });
    F.sign(g, 'SPIEGELKABINETT', 0, 6.2, 15.3, 14, 1.6, '#c080ff', '#120a1a', 0);
    const mirror = new T.MeshStandardMaterial({ color: '#b8c4d8', roughness: 0.05, metalness: 1 });
    const rnd = F.srng(77); const N = 6, cs = 4.6;
    // Gitter-Labyrinth (Tiefensuche), Ausgang Süden
    const vis = new Set(), walls = new Set();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { walls.add(`${i},${j},E`); walls.add(`${i},${j},S`); }
    const st = [[0, N - 1]]; vis.add('0,' + (N - 1));
    while (st.length) { const [i, j] = st[st.length - 1]; const nb = [[i + 1, j, 'E', i, j], [i - 1, j, 'E', i - 1, j], [i, j + 1, 'S', i, j], [i, j - 1, 'S', i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !vis.has(a + ',' + b)); if (!nb.length) { st.pop(); continue; } const [a, b, s, wi, wj] = nb[Math.floor(rnd() * nb.length)]; walls.delete(`${wi},${wj},${s}`); vis.add(a + ',' + b); st.push([a, b]); }
    const ox = d.x - N * cs / 2, oz = d.z - N * cs / 2;
    for (const w of walls) {
      const [i, j, s] = w.split(','); const x = ox + (+i + 1) * cs, z = oz + (+j + 1) * cs;
      if (s === 'E' && +i < N - 1) { const o = m(g, BOX, mirror, x - d.x, 1.6, z - cs / 2 - d.z, 0.12, 3.2, cs); void o; W.addCol(x - 0.1, z - cs, x + 0.1, z, 3.2, 'wall'); }
      if (s === 'S' && +j < N - 1) { m(g, BOX, mirror, x - cs / 2 - d.x, 1.6, z - d.z, cs, 3.2, 0.12); W.addCol(x - cs, z - 0.1, x, z + 0.1, 3.2, 'wall'); }
    }
    for (let i = 0; i < 4; i++) W.lightSpots.push({ x: d.x + (i % 2 ? 6 : -6), y: 4.5, z: d.z + (i < 2 ? 6 : -6), c: ['#c080ff', '#40c0ff', '#ff60c0', '#ffffff'][i], i: 1 });
    W.fuseSpots.spiegel = { x: ox + cs * 3.5, y: 0.9, z: oz + cs * 0.5 };
    m(g, BOX, F.mat('#3a2a40'), ox + cs * 3.5 - d.x, 0.45, oz + cs * 0.5 - d.z, 1, 0.9, 1);
  })();

  // ---- 11 Heckenlabyrinth ----
  (() => {
    const d = W.Dby.laby, g = d.g;
    const rnd = F.srng(1234); const N = 11, cs = 7;
    const vis = new Set(), walls = new Set();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { walls.add(`${i},${j},E`); walls.add(`${i},${j},S`); }
    const st = [[5, N - 1]]; vis.add('5,' + (N - 1));
    while (st.length) { const [i, j] = st[st.length - 1]; const nb = [[i + 1, j, 'E', i, j], [i - 1, j, 'E', i - 1, j], [i, j + 1, 'S', i, j], [i, j - 1, 'S', i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !vis.has(a + ',' + b)); if (!nb.length) { st.pop(); continue; } const [a, b, s, wi, wj] = nb[Math.floor(rnd() * nb.length)]; walls.delete(`${wi},${wj},${s}`); vis.add(a + ',' + b); st.push([a, b]); }
    const ox = d.x - N * cs / 2, oz = d.z - N * cs / 2;
    const segs = [];
    const add = (x0, z0, x1, z1) => { segs.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, sx: Math.max(0.9, Math.abs(x1 - x0) + 0.9), sz: Math.max(0.9, Math.abs(z1 - z0) + 0.9) }); W.addCol(Math.min(x0, x1) - 0.45, Math.min(z0, z1) - 0.45, Math.max(x0, x1) + 0.45, Math.max(z0, z1) + 0.45, 3, 'wall'); };
    for (const w of walls) { const [i, j, s] = w.split(','); const x = ox + (+i + 1) * cs, z = oz + (+j + 1) * cs; if (s === 'E' && +i < N - 1) add(x, z - cs, x, z); if (s === 'S' && +j < N - 1) add(x - cs, z, x, z); }
    add(ox, oz, ox + N * cs, oz); add(ox, oz, ox, oz + N * cs); add(ox + N * cs, oz, ox + N * cs, oz + N * cs);
    add(ox, oz + N * cs, ox + 5 * cs, oz + N * cs); add(ox + 6 * cs, oz + N * cs, ox + N * cs, oz + N * cs);
    const hedgeT = F.tex('hedge', 128, 128, (gg, w, h) => { gg.fillStyle = '#12260f'; gg.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { gg.fillStyle = ['#1a3416', '#0c1a0a', '#224020'][i % 3]; gg.beginPath(); gg.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, 7); gg.fill(); } }, 2, 1);
    const im = new T.InstancedMesh(BOX, new T.MeshLambertMaterial({ map: hedgeT }), segs.length);
    segs.forEach((s, i) => { dummy.position.set(s.x, 1.6, s.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(s.sx, 3.2, s.sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    scene.add(im);
    // Mitte: Pavillon mit Daniel-Plüschtier
    const pv = grp(g, 0, 0, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m(pv, CYL, F.mat('#e8e0d0'), Math.cos(a) * 2.4, 1.5, Math.sin(a) * 2.4, 0.15, 3, 0.15); } m(pv, CONE, F.mat('#5a1a1a'), 0, 3.6, 0, 3.2, 1.5, 3.2);
    W.labyCenter = { x: d.x, z: d.z };
  })();

  // ---- 12 Donnerbahn (Achterbahn) ----
  (() => {
    const d = W.Dby.bahn, g = d.g;
    const pts = [];
    const N = 28;
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.283, r = 68 + Math.sin(a * 3) * 18;
      const h = i < 2 || i > N - 3 ? 3.5 : 6 + Math.abs(Math.sin(a * 2.5)) * 26 + (i === 5 ? 14 : 0);
      pts.push(new T.Vector3(d.x + Math.cos(a) * r, h, d.z + Math.sin(a) * r * 0.75));
    }
    const curve = new T.CatmullRomCurve3(pts, true, 'catmullrom', 0.3);
    const track = new T.Mesh(new T.TubeGeometry(curve, 600, 0.35, 6, true), F.mat('#9a2020')); scene.add(track);
    // Schienen links/rechts (versetzte Kopien)
    const sp = curve.getSpacedPoints(300);
    const sup = [];
    for (let i = 0; i < sp.length; i += 3) { const p = sp[i]; if (p.y > 4.5) sup.push({ x: p.x, y: 0, z: p.z, sy: p.y }); }
    const supG = new T.CylinderGeometry(0.25, 0.35, 1, 6); supG.translate(0, 0.5, 0);
    inst(supG, F.mat('#5a5e66'), sup);
    for (const s of sup) W.addCol(s.x - 0.35, s.z - 0.35, s.x + 0.35, s.z + 0.35, s.sy, 'low');
    // Schwellen
    const ties = []; for (let i = 0; i < sp.length; i++) { const p = sp[i], q = sp[(i + 1) % sp.length]; ties.push({ x: p.x, y: p.y - 0.3, z: p.z, ry: -Math.atan2(q.z - p.z, q.x - p.x) }); }
    inst(new T.BoxGeometry(0.3, 0.15, 2.2), F.mat('#3a2a20'), ties);
    // Zug
    const train = [];
    for (let i = 0; i < 5; i++) { const c = grp(scene); m(c, BOX, F.mat(i === 0 ? '#ffd040' : '#c02020'), 0, 0.6, 0, 2.2, 1, 1.6); m(c, BOX, F.mat('#1a1a1a'), 0, 1.2, 0, 1.6, 0.2, 1.2); train.push(c); }
    W.coaster = { curve, train, t: 0.02 };
    // Station
    const st0 = pts[0];
    building(d, st0.x - 6, st0.z, 14, 10, 5, 'putz', 'W', { name: 'Donnerbahn-Station' });
    F.sign(g, 'DONNERBAHN', st0.x - 13.3 - d.x, 6, st0.z - d.z, 10, 1.6, '#ffd040', '#3a0a0a', -Math.PI / 2);
    // Anzeigetafel für den Code (leuchtet erst mit Strom)
    W.codeBoard = { par: g, x: st0.x - 6 - d.x, y: 3, z: st0.z - 4.75 - d.z };
    hideSpot(g, st0.x - 10, st0.z + 3, 0, 'schrank');
  })();

  // ---- 13 Daniels Büro (Ende) ----
  (() => {
    const d = W.Dby.buero, g = d.g;
    const b = building(d, d.x, d.z, 26, 18, 7, 'ziegel', 'S', { name: 'Daniels Büro' });
    F.sign(g, 'VERWALTUNG – ZUTRITT NUR FÜR DANIEL', 0, 7.8, 9.3, 16, 1.2, '#ff4040', '#1a0a0a', 0);
    W.officeDoor = lockedDoor(d, b.door, 'S', 'code', 'Büro');
    // Innen: Schreibtisch, Monitore, Kartenhalter
    m(g, BOX, F.mat('#3a2418'), 0, 0.8, -4, 5, 0.12, 2); m(g, BOX, F.mat('#3a2418'), 0, 0.4, -4, 4.8, 0.8, 1.8);
    for (let i = -1; i <= 1; i++) { m(g, BOX, F.mat('#111'), i * 1.4, 1.35, -4.6, 1.1, 0.75, 0.08); m(g, BOX, F.basic('#103020'), i * 1.4, 1.35, -4.55, 1, 0.65, 0.02); }
    W.colBox(d.x, d.z - 4, 5.2, 2.2, 1.2, 'low');
    // Fotos von Daniel an der Wand
    for (let i = 0; i < 5; i++) m(g, BOX, F.mat(['#8f766a', '#5c4840', '#2e221e'][i % 3]), -10 + i * 5, 3, -8.7, 1.2, 1.5, 0.05);
    W.cardSpot = { x: d.x, y: 0.88, z: d.z - 4 };
    hideSpot(g, d.x + 11, d.z - 6, 0, 'schrank');
  })();

  // ---- 14 Werkstatt + Generator ----
  (() => {
    const d = W.Dby.technik, g = d.g;
    const b = building(d, d.x, d.z, 24, 16, 6, 'blech', 'N', { name: 'Werkstatt' });
    F.sign(g, 'WERKSTATT', 0, 6.8, -8.3, 8, 1.2, '#ffd040', '#1a1a10', Math.PI);
    W.shopDoor = lockedDoor(d, b.door, 'N', 'key', 'Werkstatt');
    // Generator
    const gen = grp(g, 0, 0, 3);
    m(gen, BOX, F.mat('#3a5a3a'), 0, 1.2, 0, 5, 2.4, 2.6); m(gen, CYL, F.mat('#2a2a2a'), -1.6, 2.8, 0, 0.3, 1.2, 0.3); m(gen, BOX, F.mat('#222'), 1.2, 1.6, 1.31, 1.6, 1, 0.04);
    const slots = []; for (let i = 0; i < 5; i++) { const sl = m(gen, BOX, F.basic('#200808'), 0.6 + i * 0.32, 1.6, 1.34, 0.2, 0.5, 0.02); slots.push(sl); }
    const lever = grp(gen, -0.8, 1.6, 1.4); m(lever, BOX, F.mat('#c02020'), 0, 0.3, 0, 0.12, 0.6, 0.12); lever.rotation.x = 0.6;
    W.gen = { g: gen, slots, lever, x: d.x, z: d.z + 3 };
    W.colBox(d.x, d.z + 3, 5.2, 2.8, 2.6);
    // Werkbänke, Kabel, Ölfässer
    for (let i = 0; i < 3; i++) { m(g, BOX, F.mat('#5a4030'), -8 + i * 8, 0.9, -5.5, 4, 0.1, 1.6); W.colBox(d.x - 8 + i * 8, d.z - 5.5, 4, 1.6, 1, 'low'); }
    for (let i = 0; i < 6; i++) m(g, CYL, F.mat(i % 2 ? '#5a1a1a' : '#1a3a5a'), -10 + i * 0.9, 0.6, 6.8, 0.4, 1.2, 0.4);
    hideSpot(g, d.x + 10, d.z + 6, 0, 'schrank');
    W.lightSpots.push({ x: d.x, y: 5, z: d.z, c: '#ffa040', i: 0.9 });
  })();

  // ---------- Animation der Fahrgeschäfte ----------
  const _v = new T.Vector3(), _v2 = new T.Vector3();
  W.update = (dt, t) => {
    const pw = W.power;
    if (W.carousel) { W.carousel.rot.rotation.y += dt * (pw ? 0.6 : 0.03); W.carousel.rot.children.forEach((h) => { h.position.y = 1.6 + (pw ? Math.sin(t * 2 + h.userData.ph) * 0.5 : 0); }); }
    if (W.wheel) { W.wheel.wheel.rotation.z += dt * (pw ? 0.08 : 0.006); for (const c of W.wheel.cabins) c.rotation.z = -W.wheel.wheel.rotation.z; }
    if (W.coaster && pw) {
      const C = W.coaster; C.t = (C.t + dt * 0.022) % 1;
      C.train.forEach((c, i) => { const u = (C.t - i * 0.006 + 1) % 1; C.curve.getPointAt(u, _v); C.curve.getPointAt((u + 0.002) % 1, _v2); c.position.copy(_v); c.lookAt(_v2); c.rotateY(Math.PI / 2); });
    } else if (W.coaster) { W.coaster.train.forEach((c, i) => { W.coaster.curve.getPointAt(0.01 + i * 0.006, _v); W.coaster.curve.getPointAt(0.012 + i * 0.006, _v2); c.position.copy(_v); c.lookAt(_v2); c.rotateY(Math.PI / 2); }); }
    if (W.tower) { const T2 = W.tower; T2.ringC.position.y = pw ? 3 + (Math.sin(t * 0.3) * 0.5 + 0.5) * (T2.H - 8) : 3; W.towerBlink.visible = pw ? Math.sin(t * 4) > 0 : Math.sin(t * 1.3) > 0.9; }
    if (W.scooters && pw) for (const s of W.scooters) { s.vx += (Math.random() - 0.5) * dt * 6; s.vz += (Math.random() - 0.5) * dt * 6; s.vx *= 0.98; s.vz *= 0.98; const p = s.g.position; p.x = F.clamp(p.x + s.vx * dt, -18, 18); p.z = F.clamp(p.z + s.vz * dt, -11, 11); if (Math.abs(p.x) >= 18) s.vx *= -1; if (Math.abs(p.z) >= 11) s.vz *= -1; s.g.rotation.y = Math.atan2(s.vx, s.vz); const dd = W.Dby.scooter; s.col.x0 = dd.x + p.x - 0.9; s.col.x1 = dd.x + p.x + 0.9; s.col.z0 = dd.z + p.z - 0.9; s.col.z1 = dd.z + p.z + 0.9; }
    if (W.pools) for (const p of W.pools) p.m.position.y = 0.32 + Math.sin(t * 1.5 + p.x0) * 0.02;
    // Leuchtschrift flackert
    if (W.mainSign) W.mainSign.material.opacity = 1, W.mainSign.visible = pw || Math.sin(t * 13) + Math.sin(t * 5.3) > -0.6;
    for (const it of W.pick) if (!it.taken) { it.g.rotation.y += dt * 1.2; it.halo.material.opacity = 0.5 + Math.sin(t * 3) * 0.3; }
    // Bereiche weit weg ausblenden
    const cx = F.camera.position.x, cz = F.camera.position.z;
    sky.position.set(cx, 0, cz); moon.position.set(cx + 230, 300, cz - 420); moonGlow.position.copy(moon.position);
    for (const d of D) d.g.visible = Math.hypot(cx - d.x, cz - d.z) < 300 + d.r;
  };
  // Strom an: Lichterketten + Laternen leuchten
  W.setPower = (on) => {
    W.power = on;
    for (const im of W.bulbSets) im.material.color.set(on ? '#ffffff' : '#332a22');
    W.lampHeadMat.color.set(on ? '#ffe8b0' : '#3a3020');
  };
})();
