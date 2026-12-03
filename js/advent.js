'use strict';
// Daniels Freizeitpark – Adventskalender: Münzen + 6 exklusive Extras (Taschenlampen, Schnee, Lichterketten, Plätzchen, Weihnachtsbaum).
(function () {
  const G = window.FP && FP.G; if (!G || !window.Advent) return;
  const INFO = {
    schnee: { icon: '❄️', name: 'Schnee im Park', desc: 'Statt Regen fällt jetzt Schnee über Daniels Freizeitpark.' },
    xmas: { icon: '🎄', name: 'Weihnachts-Taschenlampe', desc: 'Der Lichtkegel wechselt zwischen Rot und Grün.' },
    kekse: { icon: '🍪', name: 'Plätzchen-Verbandskästen', desc: 'Verbandskästen heilen jetzt 70 statt 45.' },
    lichter: { icon: '💡', name: 'Weihnachtsbeleuchtung', desc: 'Die Lichterketten leuchten jetzt auch ohne Strom.' },
    baum: { icon: '🌲', name: 'Riesiger Weihnachtsbaum', desc: 'Ein leuchtender Weihnachtsbaum steht am Zentralplatz.' },
    gold: { icon: '✨', name: 'Goldene Taschenlampe', desc: 'Das Hauptgeschenk: heller als jede andere – und die Batterie hält doppelt so lange.' }
  };
  const ex = (id) => ({ t: 'skin', kind: 'exklusiv', id, icon: INFO[id].icon, name: INFO[id].name, desc: INFO[id].desc });
  const R = [
    { t: 'coins', n: 40 }, { t: 'coins', n: 60 }, ex('schnee'),
    { t: 'coins', n: 80 }, { t: 'coins', n: 100 }, { t: 'coins', n: 250, icon: '💰', desc: 'Nikolaus hat dir einen Sack voll Münzen dagelassen.' },
    { t: 'coins', n: 120 }, ex('xmas'), { t: 'coins', n: 140 },
    { t: 'coins', n: 160 }, ex('kekse'), { t: 'coins', n: 180 },
    { t: 'coins', n: 200 }, { t: 'coins', n: 220 }, ex('lichter'),
    { t: 'coins', n: 240 }, { t: 'coins', n: 260 }, ex('baum'), { t: 'coins', n: 300 },
    { t: 'coins', n: 320, icon: '💰' }, { t: 'coins', n: 350 }, { t: 'coins', n: 400 }, { t: 'coins', n: 500, icon: '💰' },
    ex('gold')
  ];
  function bgFx(g, t, W, H) {
    // Riesenrad-Silhouette mit flackernden Lichtern
    const cx = W * 0.78, cy = H * 0.55, r = Math.min(W, H) * 0.28;
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 0.05; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); g.fillStyle = Math.sin(t * 3 + i * 7) > 0.6 ? 'rgba(255,80,60,.5)' : 'rgba(255,255,255,.05)'; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, 6.3); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(cx - 4, cy, 8, H - cy);
  }
  const A = Advent.create({
    key: 'daniels-park', title: 'DANIELS ADVENT', coinName: 'Münzen', coinIcon: '🪙',
    theme: { style: 'ps2', particles: 'snow', music: 'horror', bg: 'radial-gradient(ellipse at 50% 20%,#2a0c10,#0c0507 60%,#030102)', bgSolid: '#0c0507', text: '#f0e0d8', acc: '#e03030', acc2: '#ffd040', door: 'linear-gradient(170deg,#5a1a1e,#2a0a0c)', door2: 'linear-gradient(170deg,#1e3a24,#0c1a10)', bgFx },
    rewards: R, shop: [], shopTitle: '',
    getCoins: () => G.EX.coins, addCoins: G.addCoins, grant: G.grant, owns: G.owns,
    equip: (id) => { if (G.LAMPS[id]) G.equip(id); }, equipped: G.equipped,
    buy: () => false,
    ownedList: () => Object.keys(INFO).filter((id) => G.owns(id)).map((id) => ({ id, icon: INFO[id].icon, name: INFO[id].name })),
    invTitle: '🎄 Deine Advents-Extras', equipBtn: '✔ Aktivieren', equipText: ' ist jetzt aktiv!', invNote: 'Taschenlampen antippen zum Benutzen – alles andere ist automatisch aktiv.',
    invEmpty: 'Noch keine Extras – öffne Türchen!',
    onToggle: (on) => { if (!on) { const m = document.getElementById('coinsM'); if (m) m.textContent = '🪙 ' + G.EX.coins; } }
  });
  const b = A.button('🎄 Advent', 'big alt');
  b.style.cssText = 'background:linear-gradient(90deg,#1a6a30,#a01818)';
  const slot = document.getElementById('advSlot'); if (slot) slot.appendChild(b);
})();
