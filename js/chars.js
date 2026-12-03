'use strict';
// DANIELS FREIZEITPARK – Daniel (Hauptmonster) und Richard als animierte Modelle
(function () {
  const F = FP, T = F.T, { m, grp, BOX, SPH, CYL } = F;
  const tag = (txt, bg, fg) => F.textTex(txt, 128, 32, bg, fg, 'bold 24px monospace');
  let dTex = null;
  // Daniel: riesiger Muskelprotz, graubraune Haut, schwarze Shorts mit DANIEL-Schild, dunkle Haare, rot glühende Augen
  F.makeDaniel = (opt = {}) => {
    const sk = opt.mat || F.mat('#8f766a'), sd = opt.mat || F.mat('#5c4840'), dark = opt.mat || F.mat('#24252a'), hair = opt.mat || F.mat('#2e221e');
    const root = new T.Group(), body = grp(root), hips = grp(body, 0, 1.15, 0);
    const legs = [], arms = [];
    for (const s of [-1, 1]) {
      const leg = grp(hips, s * 0.23, 0, 0);
      m(leg, BOX, sk, 0, -0.3, 0, 0.34, 0.6, 0.38); m(leg, BOX, dark, 0, -0.14, 0, 0.4, 0.38, 0.44);
      const knee = grp(leg, 0, -0.6, 0);
      m(knee, BOX, sk, 0, -0.25, 0, 0.28, 0.5, 0.3); m(knee, BOX, opt.mat || F.mat('#161311'), 0, -0.52, 0.06, 0.3, 0.1, 0.44);
      legs.push({ leg, knee });
    }
    const torso = grp(hips);
    m(torso, BOX, sk, 0, 0.21, 0, 0.78, 0.42, 0.5); m(torso, BOX, opt.mat || F.mat('#121214'), 0, 0.02, 0, 0.82, 0.13, 0.54);
    if (!opt.mat) { if (!dTex) dTex = tag('DANIEL', '#121214', '#d2b46a'); const pl = new T.Mesh(new T.PlaneGeometry(0.4, 0.1), new T.MeshLambertMaterial({ map: dTex })); pl.position.set(0, 0.02, 0.272); torso.add(pl); }
    m(torso, BOX, sk, 0, 0.72, 0, 1.2, 0.62, 0.64);
    for (const s of [-1, 1]) m(torso, BOX, sd, s * 0.27, 0.8, 0.31, 0.5, 0.24, 0.1);
    for (let r = 0; r < 3; r++) for (const s of [-1, 1]) m(torso, BOX, sd, s * 0.08, 0.34 + r * 0.11, 0.25, 0.13, 0.09, 0.06);
    m(torso, BOX, sk, 0, 1.08, -0.03, 0.62, 0.22, 0.42);
    for (const s of [-1, 1]) m(torso, SPH, sk, s * 0.64, 0.95, 0, 0.32, 0.3, 0.32);
    const neck = grp(torso, 0, 1.12, 0), head = grp(neck, 0, 0, 0.04);
    m(head, BOX, sk, 0, 0.2, 0, 0.3, 0.36, 0.32); m(head, BOX, hair, 0, 0.4, 0, 0.32, 0.07, 0.34); m(head, BOX, hair, 0, 0.27, 0.165, 0.3, 0.035, 0.03);
    const eyes = [];
    for (const s of [-1, 1]) eyes.push(m(head, SPH, opt.mat || F.basic('#ff2a10'), s * 0.07, 0.24, 0.166, 0.028, 0.022, 0.012));
    const mouth = m(head, BOX, opt.mat || F.basic('#080505'), 0, 0.1, 0.165, 0.08, 0.02, 0.01);
    for (const s of [-1, 1]) {
      const arm = grp(torso, s * 0.74, 0.9, 0);
      m(arm, SPH, sk, 0, -0.3, 0, 0.22, 0.36, 0.22);
      const elbow = grp(arm, 0, -0.6, 0);
      m(elbow, SPH, sk, 0, -0.28, 0, 0.18, 0.32, 0.18); m(elbow, BOX, sd, 0, -0.62, 0, 0.26, 0.24, 0.26);
      arms.push({ arm, elbow });
    }
    // Augen-Glühen (Sprite)
    if (!opt.mat) {
      const gl = new T.SpriteMaterial({ map: F.tex('eyeglow', 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,60,20,1)'); gr.addColorStop(1, 'rgba(255,20,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      for (const s of [-1, 1]) { const sp = new T.Sprite(gl); sp.scale.set(0.22, 0.22, 1); sp.position.set(s * 0.07, 0.24, 0.2); head.add(sp); }
    }
    const R = { root, body, hips, torso, neck, head, legs, arms, mouth, eyes };
    R.anim = (mode, ph, atk) => {
      body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); hips.position.y = 1.15; torso.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0);
      for (const l of legs) { l.leg.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
      for (let i = 0; i < 2; i++) { arms[i].arm.rotation.set(0, 0, (i ? -1 : 1) * 0.35); arms[i].elbow.rotation.set(-0.3, 0, 0); }
      mouth.scale.y = 1;
      if (mode === 'run') {
        const b = Math.abs(Math.sin(ph)); hips.position.y = 1.15 + b * 0.16; torso.rotation.x = 0.12; body.rotation.z = Math.sin(ph) * 0.09;
        for (let i = 0; i < 2; i++) { const w = Math.sin(ph + i * Math.PI); legs[i].leg.rotation.x = w > 0 ? -w * 1.5 : -w * 0.45; legs[i].knee.rotation.x = w > 0 ? w * 1.7 : -w * 0.2; arms[i].arm.rotation.x = w * 1.2; arms[i].arm.rotation.z = (i ? -1 : 1) * 0.22; arms[i].elbow.rotation.x = -1.6; }
        neck.rotation.set(Math.sin(ph * 2) * 0.15 - 0.1, 0, Math.sin(ph) * 0.1); mouth.scale.y = 3;
      } else if (mode === 'walk') {
        body.rotation.z = Math.sin(ph) * 0.07; hips.position.y = 1.15 + Math.abs(Math.sin(ph)) * 0.03;
        for (let i = 0; i < 2; i++) { const w = Math.sin(ph + i * Math.PI); legs[i].leg.rotation.x = w * 0.4; legs[i].knee.rotation.x = Math.max(0, Math.sin(ph + i * Math.PI - 1.3)) * 0.6; arms[i].arm.rotation.x = -w * 0.3; arms[i].elbow.rotation.x = -0.4; }
      } else if (mode === 'search') { neck.rotation.y = Math.sin(ph * 0.5) * 0.8; torso.scale.x = 1 + Math.sin(ph * 1.5) * 0.015; }
      else if (mode === 'alert') { torso.rotation.x = -0.12; neck.rotation.x = -0.25; for (let i = 0; i < 2; i++) { arms[i].arm.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.6); arms[i].elbow.rotation.x = -1.4; } mouth.scale.y = 4; }
      if (mode === 'attack') { const up = atk < 0.5; for (const a of arms) { a.arm.rotation.x = up ? F.lerp(-0.3, -2.9, atk * 2) : F.lerp(-2.9, -0.6, Math.min(1, (atk - 0.5) * 4)); a.elbow.rotation.x = -0.3; } torso.rotation.x = up ? -0.15 : 0.4; mouth.scale.y = 4; }
    };
    R.anim('idle', 0);
    return R;
  };

  // Richard: normaler Typ mit Stirnband, T-Shirt, Jeans – aber besessen (weiße Augen, verdrehter Kopf)
  F.makeRichard = () => {
    const sk = F.mat('#d8b49a'), sh = F.mat('#2a5a8a'), jn = F.mat('#2a3448'), hb = F.mat('#e02020'), hr = F.mat('#3a2a1a');
    const root = new T.Group(), body = grp(root), hips = grp(body, 0, 0.95, 0), legs = [], arms = [];
    for (const s of [-1, 1]) { const leg = grp(hips, s * 0.12, 0, 0); m(leg, BOX, jn, 0, -0.45, 0, 0.16, 0.9, 0.18); m(leg, BOX, F.mat('#eee'), 0, -0.92, 0.05, 0.17, 0.08, 0.3); legs.push(leg); }
    const torso = grp(hips); m(torso, BOX, sh, 0, 0.32, 0, 0.46, 0.64, 0.26);
    const head = grp(torso, 0, 0.72, 0); m(head, BOX, sk, 0, 0.14, 0, 0.24, 0.28, 0.24); m(head, BOX, hr, 0, 0.3, -0.02, 0.26, 0.07, 0.27); m(head, BOX, hb, 0, 0.24, 0, 0.27, 0.05, 0.27);
    for (const s of [-1, 1]) m(head, SPH, F.basic('#f8f8f8'), s * 0.055, 0.16, 0.121, 0.028, 0.022, 0.01);
    m(head, BOX, F.basic('#200808'), 0, 0.06, 0.121, 0.08, 0.035, 0.01);
    for (const s of [-1, 1]) { const a = grp(torso, s * 0.3, 0.6, 0); m(a, BOX, sh, 0, -0.12, 0, 0.13, 0.26, 0.14); m(a, BOX, sk, 0, -0.45, 0, 0.1, 0.44, 0.1); arms.push(a); }
    const R = { root, body, hips, torso, head, legs, arms };
    R.anim = (mode, ph, atk) => {
      const run = mode === 'run', mv = run || mode === 'walk', amp = run ? 0.8 : 0.4;
      for (let i = 0; i < 2; i++) { const w = mv ? Math.sin(ph + i * Math.PI) : 0; legs[i].rotation.x = w * amp; arms[i].rotation.x = run ? -1.4 + w * 0.2 : -w * amp * 0.6; }
      head.rotation.z = mode === 'search' ? Math.sin(ph * 0.7) * 0.6 : run ? 0.5 : 0.25;
      torso.rotation.x = run ? 0.25 : 0;
      if (mode === 'attack') for (const a of arms) a.rotation.x = -1.6 - Math.sin((atk || 0) * Math.PI) * 0.8;
    };
    return R;
  };
})();
