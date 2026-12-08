'use strict';
// DANIELS FREIZEITPARK – Spieler, Missionen, HUD, Karte, Speichern, Wetter, Hauptschleife
(function () {
  const F = FP, T = F.T, W = F.W, A = F.A, cam = F.camera;
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = 'daniels-park-v1';
  const DIFF = [{ name: 'Leicht', chase: 0.88, dmg: 0.7 }, { name: 'Normal', chase: 1, dmg: 1 }, { name: 'Albtraum', chase: 1.12, dmg: 1.4 }];
  const G = { P: { x: 0, z: 585, y: 0, yaw: Math.PI, pitch: 0, vy: 0, crouch: false }, hidden: null, dead: false, noise: 0, flashOn: false };
  F.G = G;
  const P = G.P;
  let S = null; // Spielstand

  // ---------- Daniel-Statue ----------
  (() => {
    const sp = W.statueSpot; const bronze = new T.MeshStandardMaterial({ color: '#6a5030', metalness: 0.7, roughness: 0.45 });
    const R = F.makeDaniel({ mat: bronze }); R.root.scale.setScalar(2.2); R.root.position.set(sp.x, sp.y, sp.z); R.root.rotation.y = Math.PI;
    R.arms[0].arm.rotation.set(-2.6, 0, 0.3); R.arms[1].arm.rotation.set(-0.2, 0, -0.5); sp.par.add(R.root);
    F.sign(sp.par, 'UNSER GRÜNDER: DANIEL', 0, 2.4, -1.65, 3.2, 0.5, '#d8b060', '#2a1a0a', Math.PI);
  })();

  // ---------- Taschenlampe ----------
  const flash = new T.SpotLight('#fff1d0', 0, 42, 0.42, 0.55, 1.4);
  flash.position.set(0.25, -0.2, -0.75); cam.add(flash); cam.add(flash.target); flash.target.position.set(0, -0.1, -5);
  const torchM = F.grp(cam, 0, 0, 0);
  torchM.visible = false;
  // ---------- Münzen + Extras (Shop / Adventskalender) ----------
  const EK = 'daniels-park-extras';
  const EX = Object.assign({ coins: 0, owned: [], lamp: '' }, (() => { try { return JSON.parse(localStorage.getItem(EK) || '{}'); } catch (e) { return {}; } })());
  const exSave = () => { try { localStorage.setItem(EK, JSON.stringify(EX)); } catch (e) { /* */ } };
  const LAMPS = { '': { c: '#fff1d0' }, blau: { c: '#9ad0ff', name: 'Eisblau', icon: '🔵', price: 100 }, lila: { c: '#c8a0ff', name: 'Geister-Lila', icon: '🟣', price: 200 }, gruen: { c: '#a0ffb0', name: 'Nachtsicht-Grün', icon: '🟢', price: 300 }, rot: { c: '#ff8a80', name: 'Blutrot', icon: '🔴', price: 400 },
    xmas: { c: '#ff4040', name: 'Weihnachts-Taschenlampe', icon: '🎄', adv: true }, gold: { c: '#ffd870', name: 'Goldene Taschenlampe', icon: '✨', adv: true } };
  G.EX = EX;
  G.owns = (id) => EX.owned.includes(id);
  G.addCoins = (n) => { EX.coins += n; exSave(); };
  G.grant = (id) => { if (!EX.owned.includes(id)) EX.owned.push(id); exSave(); applyExtras(); };
  G.equip = (id) => { if (LAMPS[id]) { EX.lamp = id; exSave(); } applyExtras(); };
  G.equipped = () => EX.lamp;
  G.LAMPS = LAMPS;
  let xmasTree = null;
  function applyExtras() {
    if (G.owns('baum') && !xmasTree) {
      const p = W.Dby.platz; xmasTree = F.grp(F.scene, p.x + 34, 0, p.z + 30);
      for (let i = 0; i < 5; i++) F.m(xmasTree, F.CONE, F.mat('#0f3a1c'), 0, 3 + i * 2.6, 0, 5.2 - i * 0.9, 4, 5.2 - i * 0.9);
      F.m(xmasTree, F.CYL, '#3a2414', 0, 1, 0, 0.6, 2, 0.6);
      F.m(xmasTree, F.SPH, F.basic('#ffd840'), 0, 16.4, 0, 0.8);
      const cols = ['#ff3030', '#ffd040', '#40b0ff', '#ffffff'];
      for (let i = 0; i < 70; i++) { const y = 2.5 + Math.random() * 12.5, r = (5 - (y - 2.5) / 12.5 * 4.4) * 0.95, a = Math.random() * 6.3; F.m(xmasTree, F.SPH, F.basic(cols[i % 4]), Math.cos(a) * r, y, Math.sin(a) * r, 0.17); }
      W.colBox(p.x + 34, p.z + 30, 3, 3, 8);
      W.lightSpots.push({ x: p.x + 34, y: 6, z: p.z + 30, c: '#ffd080', i: 1.2 });
    }
    if (W.setLights) W.setLights(G.owns('lichter'));
    G.snow = G.owns('schnee');
  }
  G.applyExtras = applyExtras;

  // ---------- Eigener Charakter (alle Skins aus Viktors Apokalypse) ----------
  const CHAR_KEY = 'daniels-park-char';
  let rig = null;
  G.tp = localStorage.getItem('daniels-park-tp') === '1';
  const handG = F.grp(cam, 0.26, -0.3, -0.5); handG.visible = false;
  function buildRig() {
    if (rig) F.scene.remove(rig.root);
    if (!window.CP) return;
    const app = CP.load(CHAR_KEY);
    rig = CP.build(app); rig.root.visible = false; F.scene.add(rig.root);
    if (rig.hand) { const fl = F.grp(rig.hand, 0, -0.04, 0.06); F.m(fl, F.CYL, '#151515', 0, 0, 0, 0.035, 0.24, 0.035, Math.PI / 2); F.m(fl, F.CYL, '#2a2a2a', 0, 0, 0.13, 0.05, 0.06, 0.05, Math.PI / 2); rig.lens = F.m(fl, F.CYL, F.basic('#fff6d0'), 0, 0, 0.162, 0.042, 0.01, 0.042, Math.PI / 2); }
    // Hand + Ärmel in der Ich-Sicht passend zum Charakter
    while (handG.children.length) handG.remove(handG.children[0]);
    const A2 = Object.assign({}, L_DEF(), app);
    const sk = { baer: '#f4a6c8', viktor: '#c8c0b0', titan: '#c0161e', h_koloss: '#4aa83a', h_netz: '#14141c', h_walross: '#8a5a3a' }[app.special] || A2.skin || '#e3b48f';
    const sl = { baer: '#f4a6c8', titan: '#c0161e', waechter: '#1a1a24', h_koloss: '#4aa83a', h_netz: '#14141c', richard: A2.skin, h_walross: '#8a5a3a' }[app.special] || A2.topColor || '#1e2f5a';
    F.m(handG, F.BOX, F.mat(sl), 0.02, -0.02, 0.2, 0.13, 0.13, 0.34, -0.08, 0, 0);
    F.m(handG, F.BOX, F.mat(sk), 0, 0, -0.02, 0.1, 0.09, 0.13);
    for (let i = 0; i < 4; i++) F.m(handG, F.BOX, F.mat(sk), -0.045 + i * 0.03, 0.04, -0.06, 0.025, 0.06, 0.05);
    F.m(handG, F.BOX, F.mat(sk), 0.055, 0.03, -0.02, 0.03, 0.035, 0.07);
    const tl = F.grp(handG, 0, 0.035, -0.08);
    F.m(tl, F.CYL, '#141414', 0, 0, 0, 0.03, 0.26, 0.03, Math.PI / 2 - 0.06);
    for (let i = 0; i < 5; i++) F.m(tl, F.CYL, '#262626', 0, 0, 0.02 - i * 0.035, 0.033, 0.01, 0.033, Math.PI / 2 - 0.06);
    F.m(tl, F.CYL, F.std('#5a5a60', { metalness: 0.8, roughness: 0.3 }), 0, 0.008, -0.15, 0.045, 0.07, 0.04, Math.PI / 2 - 0.06);
    handG.lens = F.m(tl, F.CYL, F.basic('#fff6d0'), 0, 0.01, -0.19, 0.038, 0.01, 0.038, Math.PI / 2 - 0.06);
  }
  const L_DEF = () => (window.L && window.L.DEFAULT_CHAR) || {};
  G.buildRig = buildRig;
  G.toggleView = () => { G.tp = !G.tp; try { localStorage.setItem('daniels-park-tp', G.tp ? '1' : '0'); } catch (e) { /* */ } toast(G.tp ? '👁️ Third-Person (V)' : '👁️ Ego-Sicht (V)', 1.4); };
  const _c = new T.Vector3();
  function camBlocked(x, y, z) { for (const c of W.near(x, z)) if (c.on && x > c.x0 - 0.15 && x < c.x1 + 0.15 && z > c.z0 - 0.15 && z < c.z1 + 0.15 && y > c.y0 - 0.1 && y < c.y1 + 0.2) return true; return false; }
  function tpCamera(dt) {
    const hy = P.y + (P.crouch ? 1.15 : 1.6), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
    const D = 3.3, bx = Math.sin(P.yaw) * cp, bz = Math.cos(P.yaw) * cp, rx = Math.cos(P.yaw) * 0.55, rz = -Math.sin(P.yaw) * 0.55;
    const tx = P.x + bx * D + rx, ty = hy - sp * D + 0.3, tz = P.z + bz * D + rz;
    let k = 1; for (let i = 1; i <= 16; i++) { const f = i / 16; if (camBlocked(P.x + (tx - P.x) * f, hy + (ty - hy) * f, P.z + (tz - P.z) * f) || hy + (ty - hy) * f < 0.25) { k = Math.max(0, (i - 1.5) / 16); break; } }
    _c.set(P.x + (tx - P.x) * k, hy + (ty - hy) * k, P.z + (tz - P.z) * k);
    cam.position.copy(_c); cam.rotation.set(P.pitch, P.yaw, 0);
  }
  function animRig(dt, t) {
    if (!rig) return;
    const show = G.tp && !G.hidden && !G.dead;
    rig.root.visible = show; if (!show) return;
    rig.root.position.set(P.x, P.y, P.z); rig.root.rotation.y = P.yaw + Math.PI;
    G.walkPh = (G.walkPh || 0) + dt * (G.mvSpd || 0) * 2.1;
    CP.anim(rig, { mode: P.crouch ? 'crouch' : G.running ? 'run' : 'walk', phase: G.walkPh, speed: G.mvSpd > 0.1 ? 1 : 0.01 });
    if (S && S.inv.lamp && rig.arms && rig.arms[0]) { const a = rig.arms[0]; a.arm.rotation.set(-1.35 - P.pitch * 0.9, 0, 0.12); a.elbow.rotation.set(-0.15, 0, 0); }
    if (rig.lens) rig.lens.visible = G.flashOn;
    CP.fx(rig, dt);
  }

  // Laternen-Lichter (nur die nächsten bekommen ein echtes Licht)
  const LP = []; for (let i = 0; i < 6; i++) { const l = new T.PointLight('#ffd890', 0, 26, 2); F.scene.add(l); LP.push(l); }
  let lampT = 0;
  function updLamps(dt, t) {
    lampT -= dt;
    if (lampT <= 0) {
      lampT = 0.4;
      const cx = cam.position.x, cz = cam.position.z;
      const c = W.lamps.filter((l) => W.power || !l.broken).concat(W.lightSpots.filter((l) => !l.pw || W.power)).map((l) => ({ l, d: Math.hypot(l.x - cx, l.z - cz) - (l.c ? 12 : 0) })).sort((a, b) => a.d - b.d).slice(0, LP.length);
      LP.forEach((pl, i) => { const e = c[i]; if (e && e.d < 80) { pl.position.set(e.l.x, e.l.y || 4.9, e.l.z); pl.userData.l = e.l; pl.color.set(e.l.c || '#ffd890'); pl.distance = e.l.dist || (e.l.c ? 18 : 26); } else pl.userData.l = null; });
    }
    for (const pl of LP) { const l = pl.userData.l; if (!l) { pl.intensity = 0; continue; } if (l.c) { pl.intensity = (l.i || 1) * (W.power ? 1.2 : 0.8) * (l.flick !== undefined && Math.sin(t * 7 + l.flick * 2) > 0.7 ? 0.3 : 1); continue; } pl.intensity = W.power ? 1.1 : (Math.sin(t * 9 + l.flick) + Math.sin(t * 23 + l.flick * 3) > -0.4 ? 0.55 : 0.05); }
  }

  // ---------- Regen / Gewitter ----------
  const RN = 1400, rainG = new T.BufferGeometry(), rp = new Float32Array(RN * 6);
  for (let i = 0; i < RN; i++) { const x = F.rand(-30, 30), y = F.rand(0, 30), z = F.rand(-30, 30); rp.set([x, y, z, x + 0.05, y + 0.7, z], i * 6); }
  rainG.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.LineSegments(rainG, new T.LineBasicMaterial({ color: '#7a8aa8', transparent: true, opacity: 0.5, depthWrite: false })); rain.frustumCulled = false; F.scene.add(rain);
  const WX = { rain: 0, target: 0.5, t: 30, bolt: 0, boltT: 20 };
  function updWeather(dt) {
    WX.t -= dt; if (WX.t <= 0) { WX.t = F.rand(40, 90); WX.target = Math.random() < 0.55 ? F.rand(0.4, 1) : 0; }
    WX.rain += (WX.target - WX.rain) * dt * 0.1;
    if (G.snow && WX.target < 0.35) WX.target = 0.6;
    rain.visible = WX.rain > 0.05; rain.material.opacity = G.snow ? Math.min(0.9, WX.rain * 1.3) : WX.rain * 0.45; rain.material.color.set(G.snow ? '#ffffff' : '#7a8aa8');
    const fs2 = G.snow ? 3.2 : 24, sl = G.snow ? 0.07 : 0.7;
    if (rain.visible) { const a = rainG.attributes.position.array; for (let i = 0; i < RN; i++) { const j = i * 6; a[j + 1] -= dt * fs2; a[j + 4] = a[j + 1] + sl; if (G.snow) { a[j] += Math.sin(a[j + 1] * 0.7 + i) * dt * 0.6; a[j + 3] = a[j] + 0.05; } if (a[j + 1] < 0) { const x = F.rand(-30, 30), z = F.rand(-30, 30); a[j] = x; a[j + 2] = z; a[j + 3] = x + 0.05; a[j + 5] = z; a[j + 1] += 30; a[j + 4] = a[j + 1] + sl; } } rainG.attributes.position.needsUpdate = true; rain.position.set(P.x, 0, P.z); }
    WX.boltT -= dt;
    if (WX.boltT <= 0) { WX.boltT = F.rand(15, 45) / (0.3 + WX.rain); if (WX.rain > 0.4) { WX.bolt = 1; setTimeout(() => F.snd.thunder(0.8), 600 + Math.random() * 1500); } }
    WX.bolt = Math.max(0, WX.bolt - dt * 3);
    W.hemi.intensity = 0.42 + WX.bolt * (Math.random() * 2.5) + (W.power ? 0.08 : 0);
    F.scene.fog.density = 0.014 + WX.rain * 0.012 + (W.inside(P.x, P.z) ? 0.01 : 0);
    F.setRain(W.inside(P.x, P.z) ? WX.rain * 0.3 : WX.rain); F.setWind(0.3 + WX.rain * 0.5);
  }

  // ---------- Gegenstände verteilen ----------
  function placeItems() {
    for (const it of W.pick) { F.scene.remove(it.g); }
    W.pick.length = 0;
    W.inter = W.inter.filter((o) => !o.item);
    const rnd = F.srng(S.seed);
    W.item('lampe', 16, 1.2, 588.6, { id: 'lampe' });
    W.item('plan', 14.6, 1.2, 588.6, { id: 'plan', label: 'E: Parkplan nehmen' });
    const lb = W.losbude; W.item('schluessel', lb.x, 1.1, lb.z + (lb.row > 0 ? -0.2 : 0.2), { id: 'schluessel' });
    for (const k of ['rad', 'wasser', 'geist', 'zirkus', 'spiegel']) { const f = W.fuseSpots[k]; W.item('sicherung', f.x, f.y, f.z, { id: 'fuse_' + k }); }
    W.item('karte', W.cardSpot.x, W.cardSpot.y, W.cardSpot.z, { id: 'karte', label: 'E: Daniels Schlüsselkarte nehmen' });
    // Batterien + Verbandskästen + Plüschtiere
    const spots = (n, kind, pre) => { for (let i = 0; i < n; i++) { const d = W.D[Math.floor(rnd() * W.D.length)]; let p = null; for (let k = 0; k < 30 && !p; k++) { const a = rnd() * 6.283, r = 6 + rnd() * d.r * 0.8, x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r, o = { x, z }; W.push(o, 0.6); if (Math.hypot(o.x - x, o.z - z) < 0.01 && z < 603) p = o; } if (p) W.item(kind, p.x, 0.05, p.z, { id: pre + i }); } };
    spots(26, 'batterie', 'bat'); spots(9, 'medkit', 'med'); spots(10, 'plush', 'plush');
    W.item('plush', W.labyCenter.x, 0.05, W.labyCenter.z, { id: 'plush_laby' });
    for (const it of W.pick) if (S.taken.includes(it.id)) { it.taken = true; it.g.visible = false; }
  }
  // Interaktionen (feste)
  W.addInter({ x: W.boardSpot.x, z: W.boardSpot.z, y: 1.8, r: 3, label: () => 'E: Parkplan lesen', can: () => !S.mapRead, act: () => { S.mapRead = true; toast('🗺️ Du kennst jetzt den Park. M = Karte'); save(); } });
  W.addInter({ x: W.gen.x, z: W.gen.z + 1.6, y: 1.5, r: 2.6, label: () => (S.fuses.length < 5 ? `Generator: ${S.fuses.length}/5 Sicherungen` : 'E: Generator starten'), can: () => !W.power, act: () => {
    if (S.fuses.length < 5) { F.snd.deny(); toast(`Es fehlen noch ${5 - S.fuses.length} Sicherungen.`); return; }
    powerOn(true);
  } });
  W.addInter({ x: W.codeBoard.par.position.x + W.codeBoard.x, z: W.codeBoard.par.position.z + W.codeBoard.z + (W.codeBoard.ry ? -1.5 : 1), y: 3, r: 4.5, label: () => (W.power ? 'E: Code ablesen' : 'Anzeigetafel (kein Strom)'), can: () => !S.codeRead, act: () => { if (!W.power) { F.snd.deny(); toast('Die Tafel ist dunkel. Erst den Strom einschalten!'); return; } S.codeRead = true; toast(`🔢 Code: ${S.code} – für Daniels Büro`); save(); } });
  W.addInter({ x: W.officeDoor.x, z: W.officeDoor.z + 0.8, y: 1.4, r: 2.6, label: () => 'E: Code eingeben', can: () => !W.officeDoor.open, act: () => {
    if (!S.codeRead) { F.snd.deny(); toast('🔒 Zahlenschloss. Der Code steht irgendwo im Park …'); return; }
    W.openDoor(W.officeDoor); S.officeOpen = true; F.snd.click(); toast('🔓 Daniels Büro ist offen'); save();
  } });
  W.addInter({ x: W.shopDoor.x, z: W.shopDoor.z - 0.8, y: 1.4, r: 2.6, label: () => (S.inv.key ? 'E: Aufschließen' : '🔒 Werkstatt (verschlossen)'), can: () => !W.shopDoor.open, act: () => {
    if (!S.inv.key) { F.snd.deny(); toast('🔒 Du brauchst den Werkstatt-Schlüssel'); return; }
    W.openDoor(W.shopDoor); S.shopOpen = true; save();
  } });
  W.addInter({ x: 0, z: 607, y: 2, r: 5, label: () => (S.inv.card ? 'E: Schlüsselkarte benutzen – FLIEHEN!' : '🔒 Haupttor – Schlüsselkarte nötig'), can: () => !W.gate.open, act: () => {
    if (!S.inv.card) { F.snd.deny(); toast('🔒 Das Tor braucht Daniels Schlüsselkarte. ' + (W.power ? '' : 'Und Strom.')); return; }
    if (!W.power) { F.snd.deny(); toast('Das Tor hat keinen Strom!'); return; }
    escape();
  } });

  function powerOn(fresh) {
    W.setPower(true); S.power = true;
    W.gen.slots.forEach((s) => s.material = F.basic('#40c0ff'));
    W.gen.lever.rotation.x = -0.6;
    if (!W.codeBoard.mesh) { W.codeBoard.mesh = F.sign(W.codeBoard.par, 'CODE ' + S.code, W.codeBoard.x, W.codeBoard.y, W.codeBoard.z + (W.codeBoard.ry ? -0.3 : 0.3), 4, 1.2, '#40ff60', '#000', W.codeBoard.ry || 0, true); }
    if (fresh) {
      F.snd.power(); toast('⚡ STROM IST AN! Der Park erwacht …', 3.5);
      setTimeout(() => { F.snd.roar(0.9); toast('📢 DANIEL: „WER HAT MEINEN PARK EINGESCHALTET?!“', 4); }, 3000);
      save();
    }
  }

  // ---------- Missionen ----------
  const MIS = [
    { t: () => 'Finde eine Taschenlampe (Kassenhäuschen am Eingang)', ok: () => S.inv.lamp, at: () => ({ x: 16, z: 588 }) },
    { t: () => 'Nimm den Parkplan (Kassenhäuschen am Eingang)', ok: () => S.mapRead, at: () => ({ x: 14.6, z: 588 }) },
    { t: () => 'Finde den Werkstatt-Schlüssel (Jahrmarkt, Losbude)', ok: () => S.inv.key, at: () => W.losbude },
    { t: () => `Sammle die Sicherungen: ${S.fuses.length}/5 (Riesenrad, Zirkus, Wasserpark, Spiegelkabinett, Geisterbahn)`, ok: () => S.fuses.length >= 5, at: () => nearestFuse() },
    { t: () => 'Starte den Generator in der Werkstatt', ok: () => S.power, at: () => ({ x: W.gen.x, z: W.gen.z }) },
    { t: () => 'Lies den Code an der Tafel der Werkstatt', ok: () => S.codeRead, at: () => ({ x: W.codeBoard.par.position.x + W.codeBoard.x, z: W.codeBoard.par.position.z + W.codeBoard.z + (W.codeBoard.ry ? -3 : 2) }) },
    { t: () => 'Öffne Daniels Büro und hol die Schlüsselkarte', ok: () => S.inv.card, at: () => W.cardSpot },
    { t: () => 'FLIEH DURCHS HAUPTTOR!', ok: () => false, at: () => ({ x: 0, z: 605 }) },
  ];
  function nearestFuse() { let b = null, bd = 1e9; for (const k of ['rad', 'wasser', 'geist', 'zirkus', 'spiegel']) { if (S.fuses.includes(k)) continue; const f = W.fuseSpots[k]; const d = Math.hypot(f.x - P.x, f.z - P.z); if (d < bd) { bd = d; b = f; } } return b || { x: W.gen.x, z: W.gen.z }; }
  const curMis = () => MIS.find((m) => !m.ok()) || MIS[MIS.length - 1];
  G.progress = () => (S ? S.fuses.length / 5 + (S.inv.key ? 0.3 : 0) + (S.power ? 1 : 0) : 0);

  // ---------- Aktionen ----------
  G.take = (it) => {
    if (it.taken) return;
    it.taken = true; it.g.visible = false; S.taken.push(it.id); F.snd.pick();
    const k = it.kind;
    if (k === 'lampe') { S.inv.lamp = true; G.flashOn = true; toast('🔦 Taschenlampe! F = an/aus. Batterien nicht vergessen.'); }
    else if (k === 'batterie') { S.battery = Math.min(100, S.battery + 35); S.inv.bat = (S.inv.bat || 0) + 1; toast('🔋 Batterie +35%'); }
    else if (k === 'sicherung') { const id = it.id.replace('fuse_', ''); S.fuses.push(id); G.addCoins(25); toast(`⚡ Sicherung ${S.fuses.length}/5 · +25 🪙`); if (Math.random() < 0.7) setTimeout(() => { toast('📢 DANIEL: „Ich höre dich … finger weg von meinen Sicherungen!“', 3.5); F.snd.growl(0.6); A.daniel.state = 'search'; A.daniel.tx = P.x + F.rand(-30, 30); A.daniel.tz = P.z + F.rand(-30, 30); A.daniel.wait = 12; }, 1500); }
    else if (k === 'schluessel') { S.inv.key = true; toast('🔑 Werkstatt-Schlüssel!'); }
    else if (k === 'karte') { S.inv.card = true; toast('💳 Daniels Schlüsselkarte! Jetzt RAUS hier – zum Haupttor!', 4); setTimeout(() => { F.snd.roar(1); toast('📢 DANIEL: „DAS IST MEINE KARTE!!!“', 3.5); const d = A.daniel; d.x = W.Dby.buero.x + 30; d.z = W.Dby.buero.z + 40; d.state = 'chase'; d.lx = P.x; d.lz = P.z; }, 2200); }
    else if (k === 'medkit') { const h = G.owns('kekse') ? 70 : 45; S.hp = Math.min(100, S.hp + h); toast(G.owns('kekse') ? '🍪 Plätzchen-Verbandskasten: +70 Gesundheit' : '🩹 +45 Gesundheit'); }
    else if (k === 'plan') { S.mapRead = true; toast('🗺️ Parkplan! M = Karte'); }
    else if (k === 'plush') { S.plush = (S.plush || 0) + 1; G.addCoins(10); toast(`🧸 Daniel-Plüschtier ${S.plush}/11 · +10 🪙`); }
    save();
  };
  G.toggleHide = (h) => {
    if (G.hidden) { const hh = G.hidden; G.hidden = null; P.x = hh.x + Math.sin(P.yaw) * -1.6; P.z = hh.z + Math.cos(P.yaw) * -1.6; const o = { x: P.x, z: P.z }; W.push(o, 0.35); P.x = o.x; P.z = o.z; $('hideV').classList.add('hidden'); F.snd.door(); return; }
    G.hidden = h; F.snd.door(); $('hideV').classList.remove('hidden');
    for (const mo of A.list) if (mo.state === 'chase' && mo.seenT > 1.2) { mo.state = 'search'; mo.wait = 6; }
  };
  G.climb = (x, z, y) => { if (P.y > 1) { P.y = 0; P.x = x; P.z = z + 1.8; } else { P.y = y; P.x = x; P.z = z; } };
  G.onSpotted = (mo) => { if (!G.lastSpot || performance.now() - G.lastSpot > 4000) { toast(`😱 ${mo.def.name} hat dich gesehen! LAUF oder versteck dich!`, 2.2); G.lastSpot = performance.now(); } };
  G.hurt = (dmg, mo) => {
    if (G.dead) return;
    S.hp -= dmg * DIFF[S.diff].dmg; F.snd.hit(); flashRed(1);
    const a = Math.atan2(P.x - mo.x, P.z - mo.z); const o = { x: P.x + Math.sin(a) * 2.2, z: P.z + Math.cos(a) * 2.2 }; W.push(o, 0.35); P.x = o.x; P.z = o.z;
    if (S.hp <= 0) die(mo);
  };
  function die(mo) {
    G.dead = true; S.deaths = (S.deaths || 0) + 1; G.killer = mo; G.deathT = 0;
    $('deathName').textContent = `${mo.def.name} hat dich erwischt.`;
    setTimeout(() => { $('death').classList.remove('hidden'); if (document.exitPointerLock) document.exitPointerLock(); }, 2200);
  }
  function respawn() {
    $('death').classList.add('hidden');
    G.dead = false; S.hp = 70; G.hidden = null; $('hideV').classList.add('hidden');
    // zurück zum Eingang
    const sp = W.Dby.tor.spawn; P.x = sp.x; P.z = sp.z; P.y = 0;
    for (const mo of A.list) { if (Math.hypot(mo.x - P.x, mo.z - P.z) < 60) { const p = A.randomPoint(mo.home, mo.def.inside); mo.x = p.x; mo.z = p.z; } mo.state = 'patrol'; mo.cd = 4; }
    const dn = A.daniel; if (Math.hypot(dn.x - P.x, dn.z - P.z) < 120) { dn.x = W.Dby.platz.x; dn.z = W.Dby.platz.z + 30; }
    save(); lockPointer();
  }
  function escape() {
    W.gate.open = true; W.gate.col.on = false; F.snd.door(); F.snd.power();
    S.won = true; S.time = Math.round(S.time);
    G.ending = 0;
    toast('🚪 DAS TOR IST OFFEN! LAUF!', 3);
    const d = A.daniel; d.state = 'chase'; d.x = 0; d.z = 540; d.lx = P.x; d.lz = P.z; F.snd.roar(1);
  }
  function finish() {
    G.over = true; F.playing = false; G.addCoins(250); if (document.exitPointerLock) document.exitPointerLock();
    const best = F.clamp(S.plush || 0, 0, 11);
    $('endText').innerHTML = `Du bist aus Daniels Freizeitpark entkommen … vorerst.<br><br>⏱️ ${fmtT(S.time)} · 💀 ${S.deaths || 0} Tode · 🧸 ${best}/11 Plüschtiere · Modus ${DIFF[S.diff].name}<br>🪙 +250 Münzen`;
    $('end').classList.remove('hidden'); $('hud').classList.add('hidden');
    try { localStorage.removeItem(SAVE_KEY); const bw = JSON.parse(localStorage.getItem('daniels-park-best') || '{}'); bw[S.diff] = Math.min(bw[S.diff] || 1e9, S.time); localStorage.setItem('daniels-park-best', JSON.stringify(bw)); } catch (e) { /* */ }
  }
  const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  // ---------- Speichern ----------
  function newState(diff) { return { v: 1, diff, seed: Math.floor(Math.random() * 1e9), code: String(1000 + Math.floor(Math.random() * 9000)), hp: 100, battery: 100, stamina: 100, inv: { lamp: false, key: false, card: false, bat: 0 }, fuses: [], taken: [], mapRead: false, power: false, codeRead: false, officeOpen: false, shopOpen: false, x: W.Dby.tor.spawn.x, z: W.Dby.tor.spawn.z, yaw: Math.PI, time: 0, deaths: 0, plush: 0 }; }
  function save() { if (!S || S.won) return; S.x = P.x; S.z = P.z; S.yaw = P.yaw; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* */ } }
  function load() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
  G.save = save;

  // ---------- Start ----------
  function startGame(st) {
    S = st;
    P.x = S.x; P.z = S.z; P.y = 0; P.yaw = S.yaw; P.pitch = 0; G.dead = false; G.hidden = null; G.over = false; G.flashOn = S.inv.lamp;
    G.diffChase = DIFF[S.diff].chase;
    W.setPower(false); W.gen.slots.forEach((s) => s.material = F.basic('#200808')); W.gen.lever.rotation.x = 0.6;
    if (W.codeBoard.mesh) { W.codeBoard.mesh.parent.remove(W.codeBoard.mesh); W.codeBoard.mesh = null; }
    W.officeDoor.open = false; W.officeDoor.col.on = true; W.officeDoor.mesh.visible = true;
    W.shopDoor.open = false; W.shopDoor.col.on = true; W.shopDoor.mesh.visible = true;
    W.gate.open = false; W.gate.col.on = true; W.gate.k = 0;
    if (S.officeOpen) W.openDoor(W.officeDoor); if (S.shopOpen) W.openDoor(W.shopDoor);
    placeItems();
    A.spawn(S.diff);
    if (S.power) powerOn(false);
    F.audio(); F.startAmbience();
    $('menu').classList.add('hidden'); $('pause').classList.add('hidden'); $('end').classList.add('hidden'); $('death').classList.add('hidden'); $('hideV').classList.add('hidden');
    $('hud').classList.remove('hidden');
    F.playing = true; lockPointer();
    if (!S.inv.lamp) toast('Du bist nachts in DANIELS FREIZEITPARK eingesperrt. Finde einen Weg nach draußen …', 5);
  }
  function lockPointer() { if (!F.isTouch && F.canvas.requestPointerLock) try { F.canvas.requestPointerLock(); } catch (e) { /* */ } }
  function pause() { if (!F.playing || G.dead) return; F.playing = false; save(); $('pause').classList.remove('hidden'); }
  F.onUnlock = () => { if (F.playing && !G.over && !G.dead) pause(); };

  // ---------- HUD ----------
  let toastT = 0;
  function toast(txt, sec = 2.6) { const e = $('toast'); e.textContent = txt; e.classList.add('on'); toastT = sec; }
  G.toast = toast;
  let redT = 0; function flashRed(v) { redT = v; }
  const mapC = $('mapC'), mg = mapC.getContext('2d');
  function drawMap() {
    const w = mapC.width = mapC.clientWidth * (devicePixelRatio || 1), h = mapC.height = mapC.clientHeight * (devicePixelRatio || 1);
    const sc = Math.min(w, h) / 1500, ox = w / 2, oy = h / 2, X = (x) => ox + x * sc, Z = (z) => oy + z * sc;
    mg.fillStyle = '#d8ccb0'; mg.fillRect(0, 0, w, h);
    mg.fillStyle = '#b8c0a0'; mg.fillRect(X(-700), Z(-700), 1400 * sc, 1400 * sc);
    mg.strokeStyle = '#6a6460'; mg.lineWidth = 10 * sc; mg.beginPath(); mg.arc(X(0), Z(0), 420 * sc, 0, 7); mg.stroke();
    for (const p of W.paths) { mg.beginPath(); mg.moveTo(X(p.ax), Z(p.az)); mg.lineTo(X(p.bx), Z(p.bz)); mg.stroke(); }
    mg.font = `bold ${Math.round(26 * sc * 1.6)}px sans-serif`; mg.textAlign = 'center';
    for (const d of W.D) { mg.fillStyle = 'rgba(120,30,30,.25)'; mg.beginPath(); mg.arc(X(d.x), Z(d.z), d.r * sc, 0, 7); mg.fill(); mg.fillStyle = '#3a1010'; mg.fillText(d.name, X(d.x), Z(d.z) + 6 * sc); }
    const tg = curMis().at(); if (tg) { mg.fillStyle = '#ffd040'; mg.strokeStyle = '#000'; mg.lineWidth = 2; mg.beginPath(); mg.arc(X(tg.x), Z(tg.z), 9, 0, 7); mg.fill(); mg.stroke(); }
    mg.save(); mg.translate(X(P.x), Z(P.z)); mg.rotate(-P.yaw + Math.PI); mg.fillStyle = '#d02020'; mg.beginPath(); mg.moveTo(0, -12); mg.lineTo(8, 9); mg.lineTo(-8, 9); mg.closePath(); mg.fill(); mg.restore();
  }
  function hud(dt) {
    toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on');
    const m = curMis(); $('mis').textContent = m.t();
    $('hpB').style.width = Math.max(0, S.hp) + '%'; $('stB').style.width = S.stamina + '%'; $('btB').style.width = S.battery + '%';
    $('btW').style.opacity = S.inv.lamp ? 1 : 0.3;
    $('inv').innerHTML = `${S.inv.lamp ? '🔦' : ''} ${S.inv.key ? '🔑' : ''} ⚡${S.fuses.length}/5 ${S.inv.card ? '💳' : ''} 🧸${S.plush || 0}`;
    // Kompass
    const tg = m.at(); const ang = Math.atan2(tg.x - P.x, tg.z - P.z); let rel = ang - (P.yaw + Math.PI); rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const dd = Math.hypot(tg.x - P.x, tg.z - P.z);
    const cm = $('compMark'); cm.style.left = F.clamp(50 - rel / Math.PI * 100, 2, 98) + '%'; cm.textContent = `◆ ${Math.round(dd)} m`;
    const d = W.districtAt(P.x, P.z); $('area').textContent = d ? d.name : 'Parkwege';
    // Vignette Gefahr
    const dg = A.danger ? 0.55 + Math.sin(performance.now() / 120) * 0.1 : F.clamp(1 - A.nearest / 25, 0, 0.35);
    redT = Math.max(0, redT - dt * 1.5);
    $('vig').style.opacity = Math.max(dg, redT);
    if (!$('map').classList.contains('hidden')) drawMap();
  }
  let beatT = 0;

  // ---------- Spieler ----------
  const _f = new T.Vector3();
  function updPlayer(dt) {
    const k = F.keys, inp = F.inp;
    // Umschauen
    const sens = F.isTouch ? 0.004 : 0.0022;
    P.yaw -= inp.look.dx * sens; P.pitch = F.clamp(P.pitch - inp.look.dy * sens, -1.35, 1.35); inp.look.dx = inp.look.dy = 0;
    if (F.consume('KeyF') || G._tF) { G._tF = false; if (S.inv.lamp && S.battery > 0) { G.flashOn = !G.flashOn; F.snd.click(); } }
    if (F.consume('KeyC') || F.consume('ControlLeft') || G._tC) { G._tC = false; P.crouch = !P.crouch; }
    if (F.consume('KeyM') || G._tM) { G._tM = false; if (!S.mapRead) toast('Du hast noch keinen Parkplan. Er liegt im Kassenhäuschen am Eingang!'); else $('map').classList.toggle('hidden'); }
    if (F.consume('Escape')) pause();
    if (F.consume('KeyV') || G._tV) { G._tV = false; G.toggleView(); }
    if (G.hidden) { G.mvSpd = 0; P.x = G.hidden.x; P.z = G.hidden.z; G.noise = 0; S.stamina = Math.min(100, S.stamina + dt * 15); return; }
    let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + F.touchStick.x;
    let mz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + F.touchStick.y;
    const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    const moving = ml > 0.1;
    let run = (k.ShiftLeft || k.ShiftRight || G._tRun) && moving && !P.crouch && !G.tired;
    if (run) { S.stamina -= dt * 15; if (S.stamina <= 0) { S.stamina = 0; G.tired = true; } } else { S.stamina = Math.min(100, S.stamina + dt * (moving ? 8 : 13)); if (S.stamina > 30) G.tired = false; }
    const spd = P.crouch ? 1.8 : run ? 6.3 : 3.7;
    G.mvSpd = moving ? spd : 0; G.running = run;
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
    const vx = (mx * c + mz * s) * spd, vz = (-mx * s + mz * c) * spd;
    const o = { x: P.x + vx * dt, z: P.z + vz * dt };
    W.push(o, 0.35, P.y, P.crouch ? 1 : 1.7);
    P.x = o.x; P.z = o.z;
    // Plattform (Bademeisterturm): runterfallen, wenn man von der Fläche geht
    if (P.y > 0.5) { const f = W.fuseSpots.wasser; if (Math.abs(P.x - f.x) > 1.3 || Math.abs(P.z - f.z) > 1.3) P.y = 0; }
    G.noise = moving ? (run ? 28 : P.crouch ? 2 : 9) : 0;
    if (W.inside(P.x, P.z)) G.noise *= 0.8;
    // Schritte
    G.stepP = (G.stepP || 0) + dt * spd * (moving ? 1 : 0);
    if (G.stepP > 2.1) { G.stepP = 0; F.snd.step(run, P.crouch ? 0.4 : 1); }
    // Kamera-Wackeln
    G.bob = (G.bob || 0) + dt * spd * 1.9 * (moving ? 1 : 0);
    if (G.bob > 1e4) G.bob = 0;
  }
  // Interaktion
  let curInter = null;
  function updInter() {
    curInter = null;
    if (G.dead) { $('prompt').classList.add('hidden'); return; }
    if (G.hidden) { curInter = W.inter.find((o) => o.x === G.hidden.x && o.z === G.hidden.z); }
    else {
      cam.getWorldDirection(_f);
      let best = 1e9;
      for (const o of W.inter) {
        if (o.can && !o.can()) continue;
        const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz);
        if (d > o.r) continue;
        const dy = o.y - (P.y + (P.crouch ? 1 : 1.6));
        const l = Math.hypot(dx, dy, dz) || 1; const dot = (dx * _f.x + dy * _f.y + dz * _f.z) / l;
        if (dot < 0.55 && d > 1.2) continue;
        const sc = d - dot * 2; if (sc < best) { best = sc; curInter = o; }
      }
    }
    const pe = $('prompt');
    if (curInter) { pe.textContent = (F.isTouch ? '👆 ' : '') + (typeof curInter.label === 'function' ? curInter.label() : curInter.label); pe.classList.remove('hidden'); } else pe.classList.add('hidden');
    if ((F.consume('KeyE') || G._tE) && curInter) { G._tE = false; curInter.act(); }
    G._tE = false;
  }

  // ---------- Hauptschleife ----------
  let last = performance.now(), saveT = 0, musT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    if (F.playing && S) {
      S.time += dt; G.playT = S.time;
      if (!G.dead) { updPlayer(dt); updInter(); }
      A.update(dt);
      // Taschenlampe
      if (G.flashOn && S.inv.lamp) { S.battery = Math.max(0, S.battery - dt / (EX.lamp === 'gold' ? 6.4 : 3.2)); if (S.battery <= 0) { G.flashOn = false; toast('🔦 Batterie leer! Such Batterien.'); } }
      const flick = S.battery < 15 ? (Math.sin(t * 30) + Math.sin(t * 7) > 0.6 ? 0.2 : 1) : 1;
      flash.intensity = G.flashOn && !G.hidden ? (EX.lamp === 'gold' ? 3.2 : 2.4) * flick : 0; torchM.visible = S.inv.lamp && !G.hidden;
      handG.visible = S.inv.lamp && !G.hidden && !G.tp && !G.dead; if (handG.lens) handG.lens.visible = G.flashOn;
      handG.position.y = -0.3 + Math.sin((G.bob || 0) * Math.PI * 2) * 0.012; handG.position.x = 0.26 + Math.cos((G.bob || 0) * Math.PI) * 0.01;
      { const lc = LAMPS[EX.lamp] || LAMPS['']; if (EX.lamp === 'xmas') flash.color.set(Math.floor(t * 1.2) % 2 ? '#ff5050' : '#60ff70'); else flash.color.set(lc.c); }
      // Lebensregeneration
      if (S.hp < 100 && !A.danger) S.hp = Math.min(100, S.hp + dt * 0.8);
      // Herzschlag bei Gefahr
      beatT -= dt; const near = A.nearest < 30 || A.danger; if (near && beatT <= 0) { beatT = A.danger ? 0.45 : 0.9; F.snd.heart(A.danger ? 1 : 0.5); }
      saveT += dt; if (saveT > 20) { saveT = 0; save(); }
      hud(dt);
      // Flucht-Ende: durchs Tor gelaufen
      if (S.won && !G.over && P.z > 625) finish();
      if (S.won && P.z > 612) { W.gate.col.on = false; }
    }
    // Kamera
    if (S) {
      if (G.dead) {
        G.deathT += dt; const k = G.killer;
        const e = Math.min(1, G.deathT * 2);
        cam.position.set(P.x, F.lerp(1.6, 0.35, e), P.z); cam.rotation.set(F.lerp(P.pitch, 0.5, e), Math.atan2(P.x - k.x, P.z - k.z), F.lerp(0, 0.6, e));
      } else {
        const by = Math.sin((G.bob || 0) * Math.PI) * 0.05;
        if (G.tp && !G.hidden) tpCamera(dt);
        else { cam.position.set(P.x, P.y + (G.hidden ? 1.1 : P.crouch ? 1.0 : 1.62) + by, P.z); cam.rotation.set(P.pitch, P.yaw, 0); }
      }
      updLamps(dt, t); updWeather(dt); animRig(dt, t);
      musT += dt; F.musicBox(dt, W.Dby.platz.x + 30, W.Dby.platz.z - 22, W.power);
    } else {
      handG.visible = false; if (rig) rig.root.visible = false;
      // Titelbild: langsamer Kameraflug um das Riesenrad / den Platz
      const a = t * 0.05;
      cam.position.set(Math.cos(a) * 60, 14 + Math.sin(t * 0.2) * 3, Math.sin(a) * 60 + 10); cam.lookAt(0, 8, 0);
      updLamps(dt, t);
    }
    W.update(dt, t);
    if (W.fountain) W.fountain.position.y = 0.75 + Math.sin(t) * 0.02;
    F.renderer.render(F.scene, cam);
    requestAnimationFrame(loop);
  }

  // ---------- Menü ----------
  let diff = 1;
  function renderMenu() {
    const sv = load();
    $('contBtn').classList.toggle('hidden', !sv); $('coinsM').textContent = '🪙 ' + EX.coins; if (window.CP) $('charBtn').innerHTML = '👕 Charakter: <b>' + CP.skinName(CP.load(CHAR_KEY)) + '</b>';
    if (sv) $('contBtn').textContent = `▶ Fortsetzen (${DIFF[sv.diff].name}, ⚡${sv.fuses.length}/5)`;
    document.querySelectorAll('.dBtn').forEach((b) => b.classList.toggle('sel', +b.dataset.d === diff));
    try { const bw = JSON.parse(localStorage.getItem('daniels-park-best') || '{}'); const s = Object.keys(bw).map((k) => `${DIFF[k].name}: ${fmtT(bw[k])}`).join(' · '); $('best').textContent = s ? '🏆 Entkommen – ' + s : ''; } catch (e) { /* */ }
  }
  document.querySelectorAll('.dBtn').forEach((b) => b.addEventListener('click', () => { diff = +b.dataset.d; renderMenu(); }));
  $('newBtn').addEventListener('click', () => { if (load() && !confirm('Neues Spiel? Der alte Spielstand wird überschrieben.')) return; startGame(newState(diff)); });
  $('contBtn').addEventListener('click', () => { const sv = load(); if (sv) startGame(sv); });
  $('resBtn').addEventListener('click', () => { $('pause').classList.add('hidden'); F.playing = true; lockPointer(); });
  $('quitBtn').addEventListener('click', () => { save(); $('pause').classList.add('hidden'); $('hud').classList.add('hidden'); $('menu').classList.remove('hidden'); S = null; F.playing = false; renderMenu(); });
  $('respBtn').addEventListener('click', () => respawn());
  $('endBtn').addEventListener('click', () => { $('end').classList.add('hidden'); $('menu').classList.remove('hidden'); S = null; renderMenu(); });
  $('mapClose').addEventListener('click', () => $('map').classList.add('hidden'));
  // Touch-Knöpfe
  const tb = (id, f) => { const e = $(id); if (!e) return; e.addEventListener('touchstart', (ev) => { ev.preventDefault(); ev.stopPropagation(); f(true); }, { passive: false }); e.addEventListener('touchend', (ev) => { ev.preventDefault(); f(false); }, { passive: false }); };
  tb('tRun', (v) => { G._tRun = v; }); tb('tE', (v) => { if (v) G._tE = true; }); tb('tF', (v) => { if (v) G._tF = true; }); tb('tC', (v) => { if (v) G._tC = true; }); tb('tM', (v) => { if (v) G._tM = true; }); tb('tP', (v) => { if (v) pause(); }); tb('tV', (v) => { if (v) G._tV = true; });
  $('charBtn').addEventListener('click', () => { if (!window.CP) return; $('menu').classList.add('hidden'); CP.open({ key: CHAR_KEY, theme: 'horror', title: '👕 Charakter & Skins', onClose: () => { buildRig(); $('menu').classList.remove('hidden'); renderMenu(); } }); });
  $('shopBtn').addEventListener('click', () => { renderShop(); $('shop').classList.remove('hidden'); $('menu').classList.add('hidden'); });
  $('shopClose').addEventListener('click', () => { $('shop').classList.add('hidden'); $('menu').classList.remove('hidden'); renderMenu(); });
  function renderShop() {
    $('shopCoins').textContent = '🪙 ' + EX.coins; const g = $('shopList'); g.textContent = '';
    for (const id in LAMPS) { const l = LAMPS[id]; const own = !id || G.owns(id) || (l.adv && G.owns(id)); if (l.adv && !own) continue; const b = document.createElement('button'); b.className = 'shopIt' + (EX.lamp === id ? ' sel' : '');
      b.innerHTML = `<b style="color:${l.c}">${l.icon || '⚪'}</b>${l.name || 'Standard'}<small>${EX.lamp === id ? '✔ benutzt' : own ? 'benutzen' : '🪙 ' + l.price}</small>`;
      b.onclick = () => { if (!own) { if (EX.coins < l.price) { F.snd.deny(); return; } EX.coins -= l.price; EX.owned.push(id); } EX.lamp = id; exSave(); F.snd.click(); renderShop(); }; g.appendChild(b); }
    const n = ['xmas', 'gold', 'schnee', 'lichter', 'kekse', 'baum'].filter((x) => !G.owns(x)).length; const p = document.createElement('p'); p.className = 'sub'; p.style.gridColumn = '1/-1'; p.textContent = n ? `🎄 ${n} Extras gibt es nur im Adventskalender.` : '🎄 Alle Advents-Extras gesammelt!'; g.appendChild(p);
  }
  buildRig(); applyExtras();
  renderMenu();
  requestAnimationFrame(loop);

  // Debug/Test
  G.rig = () => rig; G.tpCamera = tpCamera;
  G.startGame = startGame; G.newState = newState; G.powerOn = powerOn; G.curMis = curMis; G.escape = escape;
  Object.defineProperty(G, 'S', { get: () => S });
})();
