'use strict';
// DANIELS FREIZEITPARK – Monster: Daniel (jagt im ganzen Park) + Wächter aus allen Spielen
(function () {
  const F = FP, T = F.T, W = F.W;
  const A = { list: [] };
  F.A = A;
  // kind, Name, Bereich, Höhe, Geschwindigkeit (gehen, jagen), Schaden, Reichweite, Sichtweite
  const DEFS = [
    { kind: 'daniel', name: 'Daniel', home: null, h: 2.85, walk: 2.4, chase: 5.1, dmg: 50, reach: 1.9, sight: 34, hear: 1.3, r: 0.8 },
    { kind: 'viktor', name: 'Viktor', home: 'geist', h: 3.4, walk: 1.8, chase: 4.6, dmg: 35, reach: 2.2, sight: 22, hear: 1, r: 0.5, inside: true },
    { kind: 'richard', name: 'Richard', home: 'kirmes', h: 1.85, walk: 2, chase: 4.8, dmg: 25, reach: 1.3, sight: 26, hear: 1.1, r: 0.4 },
    { kind: 'mama', name: 'Mama Iva', home: 'zirkus', h: 6.2, walk: 1.6, chase: 4.2, dmg: 45, reach: 3.2, sight: 30, hear: 0.9, r: 1.3, inside: true },
    { kind: 'walross', name: 'Walross', home: 'wasser', h: 2.0, walk: 1.3, chase: 3.6, dmg: 30, reach: 2, sight: 20, hear: 1, r: 1.2 },
    { kind: 'walross', name: 'Walross', home: 'wasser', h: 2.0, walk: 1.3, chase: 3.6, dmg: 30, reach: 2, sight: 20, hear: 1, r: 1.2 },
    { kind: 'walross', name: 'Walross', home: 'wasser', h: 2.3, walk: 1.3, chase: 3.8, dmg: 30, reach: 2, sight: 20, hear: 1, r: 1.2 },
    { kind: 'ruslan', name: 'Ruslan', home: 'rad', h: 2.3, walk: 1.9, chase: 4.7, dmg: 30, reach: 1.6, sight: 26, hear: 1, r: 0.5, rich: true },
    { kind: 'carolina', name: 'Carolina', home: 'spiegel', h: 2.4, walk: 1.4, chase: 4.0, dmg: 35, reach: 1.7, sight: 14, hear: 1.6, r: 0.5, inside: true, rich: true },
    { kind: 'pusha', name: 'Pusha', home: 'laby', h: 1.9, walk: 2.2, chase: 5.0, dmg: 30, reach: 1.8, sight: 18, hear: 1.4, r: 0.8, rich: true },
    { kind: 'bernhard', name: 'Bernhard', home: 'scooter', h: 3.4, walk: 1.4, chase: 3.9, dmg: 40, reach: 2.4, sight: 24, hear: 1, r: 1.2, rich: true },
    { kind: 'nina', name: 'Nina', home: 'bahn', h: 1.75, walk: 1.8, chase: 4.4, dmg: 25, reach: 1.5, sight: 24, hear: 1.1, r: 0.4, rich: true },
    { kind: 'stelzer', name: 'Der Stelzer', home: 'turm', h: 7.5, walk: 1.6, chase: 4.5, dmg: 40, reach: 3, sight: 40, hear: 0.8, r: 0.6 },
    { kind: 'grimmel', name: 'Grimmel', home: 'technik', h: 1.5, walk: 2.4, chase: 4.6, dmg: 20, reach: 1.2, sight: 20, hear: 1.2, r: 0.4 },
    { kind: 'kapitaen', name: 'Der Schildkapitän', home: 'bahn', h: 2.3, walk: 1.7, chase: 4.4, dmg: 30, reach: 1.6, sight: 26, hear: 1, r: 0.5, rich: true },
    { kind: 'doll', name: 'Die Puppe', home: 'kirmes', h: 1.2, walk: 1.2, chase: 4.6, dmg: 20, reach: 1.1, sight: 16, hear: 1.3, r: 0.3, rich: true },
    { kind: 'masik', name: 'Masik', home: 'platz', h: 0.9, walk: 2.6, chase: 5.2, dmg: 15, reach: 1, sight: 18, hear: 1.2, r: 0.4, rich: true, delay: 240 },
    { kind: 'masik', name: 'Masik', home: 'geist', h: 0.9, walk: 2.6, chase: 5.2, dmg: 15, reach: 1, sight: 18, hear: 1.2, r: 0.4, rich: true, delay: 420 },
    { kind: 'walross', name: 'Riesen-Walross', home: 'platz', h: 3.2, walk: 1.2, chase: 3.4, dmg: 40, reach: 2.6, sight: 22, hear: 1, r: 1.8 },
  ];
  A.DEFS = DEFS;

  function build(def) {
    let model, anim;
    if (def.kind === 'daniel') { const R = F.makeDaniel(); model = R.root; anim = (mode, ph, atk) => R.anim(mode, ph, atk); }
    else if (def.kind === 'richard') { const R = F.makeRichard(); model = R.root; anim = (mode, ph, atk) => R.anim(mode, ph, atk); }
    else {
      const g = def.rich && window.RICHMON && RICHMON.has(def.kind) ? RICHMON.build(def.kind) : MDM.build(def.kind);
      model = new T.Group(); model.add(g);
      const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3());
      const s = def.h / Math.max(0.2, sz.y); g.scale.setScalar(s); g.position.y = -bb.min.y * s;
      let tt = Math.random() * 9;
      anim = (mode, ph, atk, dt) => { tt += (dt || 0.016) * (mode === 'run' ? 2.2 : mode === 'walk' ? 1 : 0.4); if (g.userData.anim) g.userData.anim(tt); if (mode === 'attack') g.rotation.x = -Math.sin(atk * Math.PI) * 0.25; else g.rotation.x = 0; };
    }
    model.traverse((o) => { if (o.isMesh) o.frustumCulled = true; });
    return { model, anim };
  }

  A.spawn = (diff) => {
    for (const m of A.list) F.scene.remove(m.root);
    A.list.length = 0;
    const sp = [0.85, 1, 1.12][diff];
    DEFS.forEach((def, i) => {
      const { model, anim } = build(def);
      const root = new T.Group(); root.add(model); F.scene.add(root);
      const home = def.home ? W.Dby[def.home] : W.Dby.platz;
      let x = home.x, z = home.z;
      const p = A.randomPoint(home, def.inside);
      x = p.x; z = p.z;
      const mo = { def, root, anim, x, z, ry: Math.random() * 6, state: 'patrol', tx: x, tz: z, wait: 0, ph: Math.random() * 6, lost: 0, cd: 0, atk: 0, lx: x, lz: z, seenT: 0, stuckT: 0, sx: x, sz: z, home, sp, id: i, growlT: 5 + Math.random() * 10 };
      root.position.set(x, 0, z);
      A.list.push(mo);
    });
    A.daniel = A.list[0];
  };
  // zufälliger begehbarer Punkt in einem Bereich
  A.randomPoint = (d, inside) => {
    for (let k = 0; k < 40; k++) {
      let x, z;
      if (inside) { const it = W.interiors.find((r) => r.d === d && (r.x1 - r.x0) > 12); if (it) { x = F.rand(it.x0 + 2, it.x1 - 2); z = F.rand(it.z0 + 2, it.z1 - 2); if (it.round && Math.hypot(x - d.x, z - d.z) > it.round - 3) continue; } }
      if (x === undefined) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * d.r; x = d.x + Math.cos(a) * r; z = d.z + Math.sin(a) * r; }
      if (z > 603) continue; const o = { x, z }; W.push(o, 0.6);
      if (Math.hypot(o.x - x, o.z - z) < 0.01) return { x, z };
    }
    return { x: d.x, z: d.z };
  };

  // ---------- Update ----------
  const G = () => F.G;
  A.update = (dt) => {
    const g = G(), P = g.P;
    let danger = 0, nearest = 1e9;
    for (const mo of A.list) {
      const def = mo.def;
      // Masik taucht erst nach ein paar Minuten auf (nicht direkt am Anfang)
      if (def.delay && (g.playT || 0) < def.delay) { mo.root.visible = false; continue; }
      const dx = P.x - mo.x, dz = P.z - mo.z, d = Math.hypot(dx, dz);
      nearest = Math.min(nearest, d);
      mo.cd -= dt; mo.growlT -= dt;
      // Wahrnehmung
      let sees = false;
      if (!g.hidden && !g.dead && d < def.sight * (g.flashOn ? 1.5 : 1) * (P.crouch ? 0.65 : 1) * (W.power ? 1.15 : 1)) {
        const fwd = Math.atan2(dx, dz) - mo.ry; const ang = Math.abs(Math.atan2(Math.sin(fwd), Math.cos(fwd)));
        if (ang < 1.15 || d < 4 || mo.state === 'chase') {
          const ip = W.inside(P.x, P.z), im = W.inside(mo.x, mo.z);
          if ((ip === im || d < 6) && (d < 3 || W.los(mo.x, mo.z, P.x, P.z))) sees = true;
        }
      }
      // Hören
      const noise = g.noise * def.hear;
      if (!sees && !g.hidden && noise > d && mo.state !== 'chase' && mo.state !== 'attack' && mo.state !== 'alert') { mo.state = 'search'; mo.tx = P.x + F.rand(-4, 4); mo.tz = P.z + F.rand(-4, 4); mo.wait = 6; }
      // Versteckt, aber beim Verstecken gesehen → rauszerren
      if (g.hidden && mo.state === 'chase' && mo.seenT < 1.2 && d < 7) { sees = true; if (d < def.reach + 0.8 && mo.cd <= 0) { g.toggleHide(g.hidden); } }
      if (sees) {
        mo.seenT = 0; mo.lx = P.x; mo.lz = P.z;
        if (mo.state !== 'chase' && mo.state !== 'alert' && mo.state !== 'attack' && mo.cd <= 0) { mo.state = 'alert'; mo.wait = def.kind === 'daniel' ? 0.9 : 0.6; (def.kind === 'daniel' ? F.snd.roar : F.snd.growl)(F.vol(mo.x, mo.z, 60) + 0.3); if (def.kind === 'walross') F.snd.walrus(1); g.onSpotted(mo); }
      } else mo.seenT += dt;
      let tx = mo.tx, tz = mo.tz, spd = def.walk, mode = 'walk';
      if (mo.state === 'alert') { mo.wait -= dt; spd = 0; mode = 'alert'; mo.ry = Math.atan2(dx, dz); if (mo.wait <= 0) { mo.state = 'chase'; mo.lost = 0; } }
      else if (mo.state === 'chase') {
        tx = mo.lx; tz = mo.lz; spd = def.chase * mo.sp * (def.kind === 'daniel' && W.power ? 1.08 : 1) * (g.diffChase || 1); mode = 'run';
        // in Gebäude: erst zur Tür
        const ip = W.inside(tx, tz), im = W.inside(mo.x, mo.z);
        if (ip && ip !== im && ip.door) { const dd = Math.hypot(ip.door.x - mo.x, ip.door.z - mo.z); if (dd > 1.5) { tx = ip.door.x; tz = ip.door.z; } }
        if (im && ip !== im && im.door) { const dd = Math.hypot(im.door.x - mo.x, im.door.z - mo.z); if (dd > 1.5) { tx = im.door.x; tz = im.door.z; } }
        if (def.kind === 'walross' && W.pools && W.pools.some((p) => mo.x > p.x0 && mo.x < p.x1 && mo.z > p.z0 && mo.z < p.z1)) spd *= 1.6;
        if (!sees) { mo.lost += dt; if (mo.lost > (def.kind === 'daniel' ? 7 : 4.5)) { mo.state = 'search'; mo.wait = 8; mo.tx = mo.lx; mo.tz = mo.lz; } }
        const homeD = def.home ? Math.hypot(mo.x - mo.home.x, mo.z - mo.home.z) : 0;
        if (def.home && homeD > mo.home.r * 2.2 + 30) { mo.state = 'patrol'; const p = A.randomPoint(mo.home, def.inside); mo.tx = p.x; mo.tz = p.z; mo.cd = 6; }
        // Angriff
        if (d < def.reach + 0.35 && mo.cd <= 0 && !g.hidden && !g.dead) { mo.state = 'attack'; mo.atk = 0; mo.ry = Math.atan2(dx, dz); }
        danger = Math.max(danger, 1);
      } else if (mo.state === 'attack') {
        spd = 0; mode = 'attack'; mo.atk += dt * 1.6; mo.ry = Math.atan2(dx, dz);
        if (mo.atk >= 0.5 && !mo.hit) { mo.hit = true; if (d < def.reach + 1 && !g.hidden) g.hurt(def.dmg, mo); }
        if (mo.atk >= 1) { mo.hit = false; mo.cd = 1.6; mo.state = g.dead ? 'patrol' : 'chase'; }
      } else if (mo.state === 'search') {
        spd = def.walk * 1.3; mo.wait -= dt;
        if (Math.hypot(tx - mo.x, tz - mo.z) < 1.5) { mode = 'search'; spd = 0; if (Math.random() < dt * 0.5) { mo.tx = mo.x + F.rand(-10, 10); mo.tz = mo.z + F.rand(-10, 10); } }
        if (mo.wait <= 0) { mo.state = 'patrol'; mo.tx = mo.x; mo.tz = mo.z; }
      } else { // patrol
        if (Math.hypot(tx - mo.x, tz - mo.z) < 1.5) {
          mo.wait -= dt; spd = 0; mode = 'search';
          if (mo.wait <= 0) {
            let d2 = mo.home;
            if (def.kind === 'daniel') { // Daniel zieht durch den Park – mit Fortschritt öfter dorthin, wo der Spieler ist
              const hunt = 0.15 + g.progress() * 0.12 + (W.power ? 0.25 : 0);
              const pd = W.districtAt(P.x, P.z);
              d2 = pd && Math.random() < hunt ? pd : F.pick(W.D);
              if (Math.random() < hunt * 0.5) { mo.tx = P.x + F.rand(-25, 25); mo.tz = P.z + F.rand(-25, 25); mo.wait = F.rand(2, 5); continue; }
            }
            const p = A.randomPoint(d2, def.inside && Math.random() < 0.8); mo.tx = p.x; mo.tz = p.z; mo.wait = F.rand(2, 6);
          }
        }
        if (def.kind === 'daniel') spd *= W.power ? 1.35 : 1;
      }
      // Bewegung
      if (spd > 0) {
        const vx = tx - mo.x, vz = tz - mo.z, l = Math.hypot(vx, vz);
        if (l > 0.3) {
          const want = Math.atan2(vx, vz); let da = want - mo.ry; da = Math.atan2(Math.sin(da), Math.cos(da));
          mo.ry += F.clamp(da, -dt * 5, dt * 5);
          const st = Math.min(l, spd * dt);
          const o = { x: mo.x + Math.sin(mo.ry) * st, z: mo.z + Math.cos(mo.ry) * st };
          W.push(o, def.r, 0, Math.min(def.h, 2.5));
          mo.x = o.x; mo.z = o.z;
        }
        mo.stuckT += dt;
        if (mo.stuckT > 2) { if (Math.hypot(mo.x - mo.sx, mo.z - mo.sz) < 0.6 && mo.state !== 'chase') { const p = A.randomPoint(mo.state === 'search' ? (W.districtAt(mo.x, mo.z) || mo.home) : mo.home, def.inside); mo.tx = p.x; mo.tz = p.z; } else if (Math.hypot(mo.x - mo.sx, mo.z - mo.sz) < 0.6) { mo.ry += F.rand(-1.5, 1.5); } mo.stuckT = 0; mo.sx = mo.x; mo.sz = mo.z; }
        mo.ph += dt * spd * (mode === 'run' ? 2.2 : 2.6);
        if (mode === 'run' && Math.sin(mo.ph) * Math.sin(mo.ph - dt * spd * 2.2) < 0) F.snd.step(true, F.vol(mo.x, mo.z, 30) * (def.h > 2.5 ? 2.2 : 1));
      } else mo.ph += dt;
      mo.root.position.set(mo.x, 0, mo.z); mo.root.rotation.y = mo.ry;
      // Animation nur wenn nah genug
      const vis = d < 160; mo.root.visible = vis;
      if (vis) mo.anim(mode === 'walk' && spd === 0 ? 'search' : mode, mo.ph, mo.atk, dt);
      if (mo.growlT <= 0) { mo.growlT = F.rand(8, 18); const v = F.vol(mo.x, mo.z, 45); if (v > 0) (def.kind === 'walross' ? F.snd.walrus : F.snd.growl)(v * 0.7); }
    }
    A.danger = danger; A.nearest = nearest;
  };
})();
