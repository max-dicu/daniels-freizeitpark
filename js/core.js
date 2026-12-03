'use strict';
// DANIELS FREIZEITPARK – Kern: Renderer, Helfer, Materialien, Texturen, Eingabe, Ton
window.FP = (function () {
  const T = THREE;
  const F = {};
  F.T = T;
  F.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  F.lerp = (a, b, k) => a + (b - a) * k;
  F.rand = (a, b) => a + Math.random() * (b - a);
  F.pick = (a) => a[Math.floor(Math.random() * a.length)];
  F.dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  F.srng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  F.isTouch = (window.matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && /Macintosh|iPad/.test(navigator.userAgent)));
  if (F.isTouch) document.body.classList.add('is-touch');

  // ---------- Renderer ----------
  const canvas = document.getElementById('game');
  const renderer = new T.WebGLRenderer({ canvas, antialias: !F.isTouch, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, F.isTouch ? 1.25 : 1.75));
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  scene.background = new T.Color('#05070d');
  scene.fog = new T.FogExp2('#070a12', 0.018);
  const camera = new T.PerspectiveCamera(72, 1, 0.08, 900);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  Object.assign(F, { canvas, renderer, scene, camera });

  // ---------- Geometrie / Material ----------
  const gc = {}, mc = {};
  F.geo = (k, f) => gc[k] || (gc[k] = f());
  F.BOX = new T.BoxGeometry(1, 1, 1);
  F.SPH = new T.SphereGeometry(1, 16, 12);
  F.CYL = new T.CylinderGeometry(1, 1, 1, 14);
  F.CONE = new T.ConeGeometry(1, 1, 14);
  F.mat = (c, o) => { const k = c + JSON.stringify(o || 0); return mc[k] || (mc[k] = new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}))); };
  F.std = (c, o) => { const k = 's' + c + JSON.stringify(o || 0); return mc[k] || (mc[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.1 }, o || {}))); };
  F.basic = (c, o) => { const k = 'b' + c + JSON.stringify(o || 0); return mc[k] || (mc[k] = new T.MeshBasicMaterial(Object.assign({ color: c }, o || {}))); };
  F.glowM = (c, i = 1) => F.mat(c, { emissive: c, emissiveIntensity: i });
  // m(parent, geo, mat, x,y,z, sx,sy,sz, rx,ry,rz)
  F.m = (par, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) => {
    const o = new T.Mesh(geo, typeof mat === 'string' ? F.mat(mat) : mat);
    o.position.set(x || 0, y || 0, z || 0);
    o.scale.set(sx || 1, sy === undefined ? sx || 1 : sy, sz === undefined ? sx || 1 : sz);
    o.rotation.set(rx || 0, ry || 0, rz || 0);
    if (par) par.add(o); return o;
  };
  F.grp = (par, x, y, z, ry) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };

  // ---------- Texturen ----------
  const tc = {};
  F.tex = (key, w, h, draw, rx = 1, ry = 1) => {
    if (tc[key]) return tc[key];
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; t.encoding = T.sRGBEncoding;
    tc[key] = t; return t;
  };
  F.noise = (g, w, h, n, a, col) => { for (let i = 0; i < n; i++) { g.globalAlpha = Math.random() * a; g.fillStyle = col || (Math.random() < 0.5 ? '#000' : '#fff'); g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } g.globalAlpha = 1; };
  F.textTex = (txt, w, h, bg, fg, font) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (fg !== '#000') { g.shadowColor = fg; g.shadowBlur = h * 0.15; }
    g.fillText(txt, w / 2, h / 2 + 2);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  };
  F.sign = (par, txt, x, y, z, w, h, fg, bg, ry, glow) => {
    const t = F.textTex(txt, 512, Math.round(512 * h / w), bg || '#111', fg || '#fff', `bold ${Math.round(512 * h / w * 0.62)}px Impact, Arial Black, sans-serif`);
    const mat = glow ? new T.MeshBasicMaterial({ map: t, transparent: !bg, toneMapped: false }) : new T.MeshLambertMaterial({ map: t, transparent: !bg });
    const o = new T.Mesh(new T.PlaneGeometry(w, h), mat); o.position.set(x, y, z); o.rotation.y = ry || 0; par.add(o); return o;
  };

  // ---------- Eingabe ----------
  const keys = {}; F.keys = keys;
  const inp = { mx: 0, mz: 0, look: { dx: 0, dy: 0 }, run: false, crouch: false };
  F.inp = inp;
  const press = {}; F.press = press; // einmalige Tastendrücke
  addEventListener('keydown', (e) => { if (!keys[e.code]) press[e.code] = true; keys[e.code] = true; if (/Arrow|Space/.test(e.code) && F.playing) e.preventDefault(); });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  F.consume = (c) => { if (press[c]) { press[c] = false; return true; } return false; };
  F.locked = false;
  document.addEventListener('pointerlockchange', () => { F.locked = document.pointerLockElement === canvas; if (!F.locked && F.playing && !F.isTouch && F.onUnlock) F.onUnlock(); });
  addEventListener('mousemove', (e) => { if (F.locked) { inp.look.dx += e.movementX; inp.look.dy += e.movementY; } });
  canvas.addEventListener('click', () => { if (F.playing && !F.isTouch && !F.locked) canvas.requestPointerLock(); });
  // Touch: linke Hälfte = Stick, rechte Hälfte = Umschauen
  const tj = { id: null, ox: 0, oy: 0 }, tl = { id: null, x: 0, y: 0 };
  F.touchStick = { x: 0, y: 0 };
  canvas.addEventListener('touchstart', (e) => {
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.45 && tj.id === null) { tj.id = t.identifier; tj.ox = t.clientX; tj.oy = t.clientY; const j = document.getElementById('joy'); if (j) { j.style.display = 'block'; j.style.left = t.clientX + 'px'; j.style.top = t.clientY + 'px'; } }
      else if (tl.id === null) { tl.id = t.identifier; tl.x = t.clientX; tl.y = t.clientY; }
    }
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === tj.id) {
        let dx = t.clientX - tj.ox, dy = t.clientY - tj.oy; const l = Math.hypot(dx, dy), mx = 55;
        if (l > mx) { dx = dx / l * mx; dy = dy / l * mx; }
        F.touchStick.x = dx / mx; F.touchStick.y = dy / mx;
        const k = document.getElementById('knob'); if (k) k.style.transform = `translate(${dx}px,${dy}px)`;
      } else if (t.identifier === tl.id) { inp.look.dx += (t.clientX - tl.x) * 2.2; inp.look.dy += (t.clientY - tl.y) * 2.2; tl.x = t.clientX; tl.y = t.clientY; }
    }
    e.preventDefault();
  }, { passive: false });
  const tend = (e) => { for (const t of e.changedTouches) { if (t.identifier === tj.id) { tj.id = null; F.touchStick.x = F.touchStick.y = 0; const j = document.getElementById('joy'); if (j) j.style.display = 'none'; } if (t.identifier === tl.id) tl.id = null; } };
  canvas.addEventListener('touchend', tend); canvas.addEventListener('touchcancel', tend);

  // ---------- Ton ----------
  let ac = null, master = null;
  F.audio = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  };
  const nbuf = {};
  F.noiseBuf = (sec) => { const a = F.audio(); if (!a) return null; if (nbuf[sec]) return nbuf[sec]; const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (nbuf[sec] = b); };
  // Lautstärke nach Entfernung
  F.vol = (x, z, maxD) => { const d = Math.hypot(x - camera.position.x, z - camera.position.z); return F.clamp(1 - d / (maxD || 40), 0, 1); };
  F.tone = (freq, dur, vol, type = 'sine', slide) => {
    const a = F.audio(); if (!a || vol <= 0.001) return;
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + dur);
    o.connect(g).connect(master); o.start(); o.stop(a.currentTime + dur + 0.02);
  };
  F.hiss = (dur, freq, vol, type = 'lowpass', q = 1) => {
    const a = F.audio(); if (!a || vol <= 0.001) return;
    const s = a.createBufferSource(); s.buffer = F.noiseBuf(2);
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = a.createGain(); g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + dur);
    s.connect(f).connect(g).connect(master); s.start(); s.stop(a.currentTime + dur + 0.05);
  };
  F.snd = {
    step: (run, vol = 1) => F.hiss(run ? 0.09 : 0.07, run ? 900 : 600, (run ? 0.09 : 0.05) * vol, 'bandpass', 1.5),
    pick: () => { F.tone(880, 0.12, 0.08, 'triangle'); setTimeout(() => F.tone(1320, 0.15, 0.07, 'triangle'), 80); },
    deny: () => F.tone(160, 0.25, 0.08, 'square'),
    click: () => F.tone(1400, 0.04, 0.05, 'square'),
    door: () => { F.hiss(0.5, 300, 0.12, 'lowpass'); F.tone(90, 0.4, 0.05, 'sawtooth', 60); },
    growl: (v) => { F.tone(70, 1.1, 0.22 * v, 'sawtooth', 45); F.hiss(0.9, 260, 0.15 * v, 'lowpass'); },
    roar: (v) => { F.tone(110, 1.4, 0.3 * v, 'sawtooth', 50); F.tone(165, 1.2, 0.18 * v, 'square', 70); F.hiss(1.2, 500, 0.25 * v, 'lowpass'); },
    hit: () => { F.hiss(0.35, 1200, 0.4, 'lowpass'); F.tone(80, 0.3, 0.3, 'sine', 40); },
    heart: (v) => { F.tone(55, 0.12, 0.35 * v, 'sine', 40); setTimeout(() => F.tone(50, 0.14, 0.28 * v, 'sine', 38), 170); },
    thunder: (v) => { F.hiss(2.6, 180, 0.5 * v, 'lowpass'); F.tone(40, 2, 0.2 * v, 'sine', 25); },
    creak: (v) => F.tone(F.rand(180, 260), 0.9, 0.04 * v, 'sawtooth', F.rand(120, 160)),
    splash: (v) => F.hiss(0.5, 1800, 0.2 * v, 'highpass'),
    power: () => { F.tone(60, 2.5, 0.25, 'sawtooth', 120); F.hiss(1.5, 3000, 0.08, 'highpass'); },
    walrus: (v) => { F.tone(140, 0.7, 0.12 * v, 'sawtooth', 90); F.tone(210, 0.5, 0.06 * v, 'square', 120); },
  };
  // Hintergrund: Wind + verstimmte Spieluhr-Musik aus der Ferne
  let amb = null;
  F.startAmbience = () => {
    const a = F.audio(); if (!a || amb) return;
    const s = a.createBufferSource(); s.buffer = F.noiseBuf(2); s.loop = true;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = a.createGain(); g.gain.value = 0.05;
    s.connect(f).connect(g).connect(master); s.start();
    const rain = a.createBufferSource(); rain.buffer = F.noiseBuf(2); rain.loop = true;
    const rf = a.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 2500;
    const rg = a.createGain(); rg.gain.value = 0;
    rain.connect(rf).connect(rg).connect(master); rain.start();
    amb = { g, f, rg };
  };
  F.setRain = (v) => { if (amb) amb.rg.gain.setTargetAtTime(v * 0.07, ac.currentTime, 1); };
  F.setWind = (v) => { if (amb) { amb.g.gain.setTargetAtTime(0.03 + v * 0.06, ac.currentTime, 1); amb.f.frequency.setTargetAtTime(300 + v * 400, ac.currentTime, 1); } };
  const TUNE = [659, 587, 523, 587, 659, 659, 659, 0, 587, 587, 587, 0, 659, 784, 784, 0, 659, 587, 523, 587, 659, 659, 659, 659, 587, 587, 659, 587, 523, 0, 0, 0];
  let tuneI = 0, tuneT = 0;
  F.musicBox = (dt, x, z, power) => {
    tuneT -= dt; if (tuneT > 0) return; tuneT = power ? 0.26 : 0.42;
    const n = TUNE[tuneI++ % TUNE.length]; if (!n) return;
    const v = F.vol(x, z, 140) * (power ? 0.06 : 0.035);
    F.tone(n * (power ? 1 : 0.94) * (1 + (Math.random() - 0.5) * 0.02), 0.5, v, 'triangle');
  };
  return F;
})();
