// 배경(별밤 바)과 여신 그림. 전부 코드로 그림
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const LOOK = { mood: 'smile', tipsy: 0, drink: 0, spew: 0, place: 'bar', shake: 0 };
let T = 0, parts = [];
const bgStars = Array.from({ length: 60 }, () => [Math.random() * 1280, Math.random() * 330, Math.random() * 1.5 + .6, Math.random() * 6]);
function star(x, y, r, c, n = 4, rot = 0) {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * (n === 4 ? .34 : .48) : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); ctx.fill();
}
const P = d => new Path2D(d);
function fill(d, c) { ctx.fillStyle = c; ctx.fill(P(d)); }
function line(d, c, w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(P(d)); }
function grad(y0, y1, ...cs) { const g = ctx.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; }
function glow(x, y, r, c) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

function drawRoom() {
  const p = LOOK.place;
  ctx.fillStyle = grad(0, 520, ...(p === 'wash' ? ['#0c2230', '#1c4a58'] : p === 'room' ? ['#2c1030', '#6b2a58'] : ['#130a26', '#3a1650']));
  ctx.fillRect(0, 0, 1280, 720);
  if (p === 'wash') {
    ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 2;
    for (let x = 0; x < 1280; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    for (let y = 0; y < 560; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  } else {
    // 둥근 창과 밤하늘
    for (const wx of [210, 1070]) {
      ctx.save(); ctx.beginPath(); ctx.arc(wx, 170, 112, 0, 7); ctx.fillStyle = grad(60, 290, '#0b1440', '#473a9a'); ctx.fill(); ctx.clip();
      for (const s of bgStars) { ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(T + s[3])); star(wx - 112 + s[0] % 224, s[1] % 224 + 58, s[2] * 2.4, '#fff'); }
      ctx.globalAlpha = 1;
      if (wx > 600) { ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.arc(wx + 20, 150, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1e5c'; ctx.beginPath(); ctx.arc(wx + 36, 140, 32, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.lineWidth = 9; ctx.strokeStyle = '#7b4a2c'; ctx.beginPath(); ctx.arc(wx, 170, 114, 0, 7); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = '#e8b75f'; ctx.beginPath(); ctx.arc(wx, 170, 109, 0, 7); ctx.stroke();
    }
    // 물약 선반
    const cols = ['#ff7ab8', '#7ad9ff', '#ffd86b', '#9cf0b0', '#b99bff', '#ff9b54'];
    for (const y of [130, 235, 340]) {
      for (let i = 0; i < 12; i++) {
        const x = 370 + i * 49, h = 38 + (i * 7 + y) % 22, c = cols[(i + y) % 6];
        if (p === 'room' && i % 3) continue;
        ctx.globalAlpha = .55; ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 13, y - h, 26, h, 8); ctx.fill(); ctx.fillRect(x - 5, y - h - 14, 10, 16);
        ctx.globalAlpha = .5; ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, y - h + 8, 4, h - 18); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#5a3222'; ctx.fillRect(345, y, 590, 10); ctx.fillStyle = '#b97a45'; ctx.fillRect(345, y, 590, 2);
    }
    for (const lx of [360, 920]) { // 등
      ctx.strokeStyle = '#2a1430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 46); ctx.stroke();
      glow(lx, 70, 170, '#ffb86055'); ctx.fillStyle = '#ffdf9a'; ctx.beginPath(); ctx.arc(lx, 62, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#7b4a2c'; ctx.fillRect(lx - 12, 40, 24, 8);
    }
  }
  glow(640, 290, 380, p === 'room' ? '#ff9ad644' : '#c77bff44');
}
function drawCounter() {
  ctx.fillStyle = grad(478, 720, '#7a3f38', '#2a1226'); ctx.fillRect(0, 486, 1280, 234);
  ctx.fillStyle = '#c98652'; ctx.fillRect(0, 480, 1280, 8); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(0, 480, 1280, 2);
  ctx.strokeStyle = '#00000022'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 512 + i * 36 + Math.sin(x / 130 + i * 2) * 6); ctx.stroke(); }
}

function drawGoddess() {
  const m = LOOK.mood, t = LOOK.tipsy, sw = Math.sin(T * (1.1 + t * .5)) * (1 + t * 9), bob = Math.sin(T * 1.9) * 3;
  ctx.save(); ctx.translate(640 + sw + (LOOK.shake ? (Math.random() - .5) * 8 : 0), 278 + bob + (LOOK.drink ? -6 : 0));
  const hairL = '#eef3ff', hairM = '#c4d2f4', hairD = '#93a4d8', ink = '#3b2c5c';
  // 뒷머리
  const w = Math.sin(T * 1.3) * 5;
  fill(`M-92,-40 C-150,30 ${-140 + w},150 ${-168 + w},235 L${168 + w},235 C${140 + w},150 150,30 92,-40 Z`, grad(-60, 235, hairM, hairD));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(`M${s * (94 + i * 9)},${10 + i * 20} C${s * (118 + i * 8)},90 ${s * (106 + i * 12) + w},150 ${s * (116 + i * 14) + w},230`, i % 2 ? '#7f91cc' : '#dfe8ff', 2.5);
  // 몸 (목까지 올라오는 별무늬 망토)
  fill('M-26,78 L26,78 L30,120 L-30,120 Z', '#f3c9bb');
  fill('M-34,112 C-92,122 -118,150 -126,235 L126,235 C118,150 92,122 34,112 C20,128 -20,128 -34,112 Z', grad(110, 235, '#5a46b8', '#2c1f70'));
  fill('M-36,104 C-18,122 18,122 36,104 L54,122 C30,162 -30,162 -54,122 Z', '#f7f4ff');
  line('M-54,122 C-30,162 30,162 54,122', '#ffd86b', 3.5);
  for (const [x, y, r] of [[-82, 178, 5], [-58, 204, 4], [80, 186, 5], [56, 212, 4], [96, 216, 3], [-98, 214, 3]]) star(x, y, r, '#ffe9a8');
  line('M-84,160 C-82,190 -84,215 -86,235 M84,160 C82,190 84,215 86,235', '#21165a', 3);
  star(0, 150, 17, '#ffd86b', 5, Math.sin(T) * .1); star(0, 150, 9, '#fff6d0', 5);
  // 얼굴
  const sick = LOOK.spew ? 1 : Math.max(0, t - .75) * 2.4;
  fill('M-78,-30 C-80,30 -52,72 0,88 C52,72 80,30 78,-30 C76,-96 -76,-96 -78,-30 Z', grad(-80, 88, '#fff1e8', sick > .3 ? '#d9ecc8' : '#ffdccd'));
  ctx.globalAlpha = .25 + t * .6; for (const s of [-1, 1]) { glow(s * 47, 38, 27, '#ff6f91ff'); line(`M${s * 38},40 l5,-7 M${s * 48},40 l5,-7`, '#e8546f', 2); } ctx.globalAlpha = 1;
  // 눈
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 35, 10);
    if (m === 'happy') line('M-19,7 C-10,-11 10,-11 19,7', ink, 5);
    else if (m === 'sick') line(s > 0 ? 'M14,-11 L-12,0 L14,11' : 'M-14,-11 L12,0 L-14,11', ink, 5);
    else if (m === 'dizzy') { ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.beginPath(); for (let a = 0; a < 15; a += .3) ctx.lineTo(Math.cos(a + T * 4) * a * 1.15, Math.sin(a + T * 4) * a * 1.15); ctx.stroke(); }
    else {
      const open = m === 'blank' ? .68 : m === 'sly' ? .78 : 1, blink = (T % 4.2) < .12 ? .08 : 1, h = 25 * open * blink;
      ctx.beginPath(); ctx.ellipse(0, 2, 19, h, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = grad(-22, 26, '#8a4a10', '#f0a92c', '#ffe88a'); ctx.beginPath(); ctx.ellipse(0, 3, 15, 22, 0, 0, 7); ctx.fill();
      star(0, 5, 11, '#fffbe0'); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -8, 4.6, 0, 7); ctx.arc(6, 13, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3a8a44'; ctx.fillRect(-20, -h, 40, 9); ctx.restore();
      const ly = 2 - h; line(`M-21,${ly + 11} C-13,${ly - 4} 13,${ly - 4} 21,${ly + 11}`, ink, 5.5); line(`M${s * 19},${ly + 9} l${s * 8},-7`, ink, 4);
    }
    ctx.restore();
    const by = -33, tilt = m === 'sly' ? 6 : m === 'sick' ? -6 : 0; line(`M${s * 20},${by + tilt} Q${s * 36},${by - 8} ${s * 52},${by + 3 - tilt / 2}`, '#8394c8', 4);
  }
  line('M-2,38 L1,41', '#d99a8a', 3);
  // 입
  if (LOOK.spew) { ctx.fillStyle = '#8e2a48'; ctx.beginPath(); ctx.ellipse(0, 62, 17, 15, 0, 0, 7); ctx.fill(); }
  else if (m === 'happy') { fill('M-17,52 Q0,48 17,52 Q13,75 0,75 Q-13,75 -17,52 Z', '#a8324e'); fill('M-9,69 Q0,60 9,69 Q4,75 0,75 Q-4,75 -9,69Z', '#ff8fa0'); }
  else if (m === 'dizzy') { ctx.fillStyle = '#a8324e'; ctx.beginPath(); ctx.ellipse(0, 61, 7, 9, 0, 0, 7); ctx.fill(); }
  else if (m === 'sick') line('M-18,62 q6,-8 12,0 t12,0 t12,0', '#a8324e', 4);
  else if (m === 'blank') line('M-9,60 L9,60', '#a8324e', 3.5);
  else if (m === 'sly') { line('M-15,57 Q2,70 19,53', '#a8324e', 4); fill('M8,61 l7,-3 l-2,8 Z', '#fff'); }
  else line('M-13,57 Q0,69 13,57', '#a8324e', 4);
  // 앞머리
  fill('M-88,12 C-112,-60 -74,-122 0,-124 C74,-122 112,-60 88,12 C84,-8 78,-26 66,-44 C62,-26 54,-16 44,-10 C46,-28 42,-42 34,-54 C24,-32 10,-20 -8,-14 C0,-28 0,-44 -4,-56 C-18,-34 -32,-22 -50,-14 C-46,-28 -50,-38 -56,-46 C-76,-28 -84,-8 -88,12 Z', grad(-124, 10, '#ffffff', hairL, hairM));
  line('M-4,-56 C-4,-76 4,-94 14,-106 M-56,-46 C-58,-68 -46,-90 -34,-100 M66,-44 C66,-66 58,-84 48,-96', '#a9b8e6', 2.5);
  line('M-66,-74 C-34,-98 34,-98 66,-74', '#ffffffcc', 7);
  for (const s of [-1, 1]) { // 옆머리와 금빛 뿔
    fill(`M${s * 84},-20 C${s * 106},30 ${s * 88},90 ${s * 104 + w},150 C${s * 74},110 ${s * 70},50 ${s * 76},-10 Z`, grad(-20, 150, hairL, hairM));
    ctx.save(); ctx.scale(s, 1);
    fill('M58,-96 C92,-134 142,-108 136,-62 C132,-32 100,-28 94,-50 C92,-62 106,-68 111,-58 C118,-78 102,-96 76,-74 Z', grad(-130, -30, '#fff0b0', '#e3a93a', '#9c6420'));
    line('M84,-112 L92,-90 M108,-110 L104,-90 M128,-94 L113,-80 M135,-68 L115,-67', '#8a5a1c', 2.5); ctx.restore();
  }
  // 후광
  ctx.save(); ctx.globalAlpha = .8; ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -150 + bob, 54, 12, Math.sin(T) * .05 + t * .35 * Math.sin(T * 2), 0, 7); ctx.stroke(); ctx.restore();
  if (m === 'dizzy' || t > .7) for (let i = 0; i < 4; i++) { const a = T * 3 + i * 1.57; star(Math.cos(a) * 105, -112 + Math.sin(a) * 18, 9, '#ffe58a', 5, a); }
  // 마시는 손
  if (LOOK.drink) {
    fill('M-40,235 C-52,180 -40,130 -20,98 L14,104 C6,150 6,190 10,235 Z', grad(90, 235, '#6b55cc', '#2c1f70'));
    ctx.save(); ctx.translate(0, 60); ctx.rotate(-.5); ctx.globalAlpha = .75; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-20, -24); ctx.lineTo(20, -24); ctx.lineTo(14, 28); ctx.lineTo(-14, 28); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#b06bff'; ctx.fillRect(-14, -4, 28, 28); ctx.restore();
    ctx.fillStyle = '#ffe4d8'; ctx.beginPath(); ctx.roundRect(-24, 72, 42, 30, 13); ctx.fill(); line('M-22,82 h16 M-22,91 h16', '#e6b3a3', 2);
  }
  ctx.restore();
}
function burst(x, y, n, cs = ['#ffd86b', '#ff8fc8', '#8fe3ff', '#b6ffb0', '#c9a6ff'], sp = 300) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = sp * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, l: .9 + Math.random() * .5, c: cs[i % cs.length], r: 5 + Math.random() * 8 }); }
}
function frame(now) {
  const dt = Math.min(.05, (now - (frame.p || now)) / 1000); frame.p = now; T += dt;
  drawRoom(); if (LOOK.place !== 'wash') drawGoddess();
  if (LOOK.spew) for (let i = 0; i < 5; i++) parts.push({ x: 640 + (Math.random() - .5) * 22, y: LOOK.mouthY || 342, vx: (Math.random() - .5) * 250, vy: 60 + Math.random() * 260, l: 1.3, c: ['#ff7a8a', '#ffb454', '#ffe96b', '#8df0a0', '#7ac8ff'][i], r: 8 + Math.random() * 10 });
  drawCounter();
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.l -= dt; ctx.globalAlpha = Math.max(0, Math.min(1, p.l * 1.6)); star(p.x, p.y, p.r, p.c, 5, p.x / 30); }
  ctx.globalAlpha = 1; parts = parts.filter(p => p.l > 0);
  requestAnimationFrame(frame);
}
