// 화면·버튼·이야기. 규칙은 core.js, 그림은 draw.js
const $ = q => document.querySelector(q), KEY = 'goddess-trickshot-v2';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let S = newSave(), M = null, busy = true, sel = null, picks = [], done = null;
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
const TOUCH = matchMedia('(pointer:coarse)').matches; let tapped = -1;
function fit() { // 폰을 세로로 들면 게임을 옆으로 눕혀서 크게 보여 줌
  const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, turn = TOUCH && H > W, w = turn ? H : W, h = turn ? W : H;
  $('#s').style.transform = `${turn ? 'rotate(90deg) ' : ''}scale(${Math.min(w / 1280, h / 720)}) translate(-50%,-50%)`;
}
if (TOUCH) addEventListener('click', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); });
addEventListener('resize', fit); fit();

// ---------- 소리 ----------
let ac = null, mute = false, beat = 0;
function tone(f, d = .12, type = 'sine', v = .07, when = 0) {
  if (!ac || mute) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const seq = (fs, d, type, v, gap) => fs.forEach((f, i) => tone(f, d, type, v, i * gap));
const SND = {
  clink: () => seq([1900, 2500], .25, 'triangle', .05, .04), gulp: () => seq([190, 170, 150], .1, 'sine', .16, .16),
  fire: () => seq([300, 450, 700], .14, 'sawtooth', .03, .05), card: () => tone(620, .08, 'square', .03),
  bad: () => seq([330, 260, 180], .25, 'sawtooth', .04, .16), win: () => seq([523, 659, 784, 1047], .3, 'triangle', .08, .11),
  crash: () => seq([2100, 1500, 2700, 900], .12, 'square', .03, .03),
};
setInterval(() => { // 느긋한 바 음악
  if (!ac || mute || document.hidden) return;
  const ch = [[110, 262, 330, 392], [147, 262, 349, 440], [98, 247, 349, 440], [131, 247, 330, 392]][Math.floor(beat / 8) % 4], b = beat++ % 8;
  if (b === 0 || b === 5) tone(ch[0], .5, 'triangle', .055);
  if (b === 2 || b === 6) ch.slice(1).forEach(f => tone(f, .22, 'sine', .016));
  if (b % 2 === 0 && Math.random() < .4) tone(ch[1 + rnd(3)] * 2, .25, 'sine', .016);
}, 300);
addEventListener('pointerdown', () => { if (!ac) try { ac = new AudioContext(); } catch (_) {} });
$('#mute').onclick = () => { mute = !mute; $('#mute').textContent = mute ? '🔇' : '🔊'; };

// ---------- 창 ----------
// opts: [[글자, 값, 못누름, 보조모양]] → 고른 값을 돌려줌
function ask(title, body, opts) {
  return new Promise(res => {
    const o = $('#ov');
    o.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h1>${named(title)}</h1><div>${named(body)}</div><div class="row"></div></div>`;
    o.classList.remove('hide');
    const close = v => { SND.card(); o.classList.add('hide'); res(v); };
    opts.forEach(([t, v, off, alt]) => {
      const b = document.createElement('button');
      b.className = 'b' + (alt ? ' alt' : ''); b.textContent = named(t); b.disabled = !!off; b.onclick = () => close(v);
      o.querySelector('.row').append(b);
    });
    o.querySelectorAll('[data-v]').forEach(b => b.onclick = () => close(b.dataset.v));
    o.querySelector('.row .b:not(:disabled)')?.focus({ preventScroll: true });
  });
}
async function talk(title, pages) { for (const p of pages) await ask(title, `<p>${p}</p>`, [['다음', 1]]); }
const NAME = window.MYCHAR?.name || '여신', named = t => (window.MYCHAR?.words || []).reduce((s, [a, b]) => s.replaceAll(a, b), String(t).replaceAll('{N}', NAME));
$('#hername').textContent = window.MYCHAR ? '여신 ' + NAME : NAME;
// 카드 그림: 카드마다 그 효과를 닮은 모양의 술병 (직접 그린 그림)
const ART = {
  check: '<path d="M50 30 Q66 48 58 62 Q50 70 42 62 Q34 48 50 30Z" fill="#ff8a3d"/><path d="M50 44 Q58 54 54 60 Q50 64 46 60 Q42 54 50 44Z" fill="#ffe08a"/>',
  double: '<path d="M30 52 l10 -10 l6 6 l-10 10Z M70 52 l-10 -10 l-6 6 l10 10Z" fill="#f3d6e6"/><circle cx="38" cy="66" r="9" fill="#f3d6e6"/><circle cx="62" cy="66" r="9" fill="#f3d6e6"/>',
  cool: '<path d="M50 34 L60 52 L50 86 L40 52Z" fill="#bfe9ff" stroke="#fff" stroke-width="2"/><path d="M50 40 L50 80" stroke="#7cc7f0" stroke-width="2"/>',
  bless: '<path d="M50 38 l5 12 h13 l-10 8 l4 13 l-12 -8 l-12 8 l4 -13 l-10 -8 h13Z" fill="#ffe27a"/><path d="M34 52 q-12 -6 -14 6 q8 -2 14 0Z M66 52 q12 -6 14 6 q-8 -2 -14 0Z" fill="#fff"/>',
  bell: '<path d="M36 74 Q36 44 50 42 Q64 44 64 74 Z" fill="#f2c14e"/><circle cx="50" cy="78" r="5" fill="#f2c14e"/><path d="M32 74 H68" stroke="#b8862a" stroke-width="4"/>',
  smash: '<rect x="30" y="38" width="40" height="18" rx="3" fill="#c9c3cf"/><rect x="46" y="56" width="8" height="30" fill="#8a5a3c"/>',
  dope: '<rect x="34" y="52" width="32" height="12" rx="2" fill="#e9f6ff" stroke="#fff"/><rect x="36" y="54" width="18" height="8" fill="#ff6fae"/><path d="M66 58 H80 M28 52 V64 M24 58 H34" stroke="#fff" stroke-width="3"/>',
  coin: '<circle cx="50" cy="60" r="20" fill="#e8b84a" stroke="#fff3c2" stroke-width="3"/><path d="M50 46 Q58 56 50 74 Q42 56 50 46Z" fill="#4fa3d8"/>',
  wink: '<path d="M50 80 Q26 62 34 48 Q42 40 50 52 Q58 40 66 48 Q74 62 50 80Z" fill="#ff5c9e"/>',
  reset: '<path d="M50 60 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -18 0 a16 16 0 1 1 30 0" fill="none" stroke="#8fb4ff" stroke-width="5" stroke-linecap="round"/>',
  liver: '<path d="M50 40 L68 46 Q68 70 50 82 Q32 70 32 46Z" fill="#c99a6b" stroke="#fff" stroke-width="2"/><path d="M42 60 l6 6 l11 -12" fill="none" stroke="#fff" stroke-width="4"/>',
  drunk: '<circle cx="40" cy="56" r="7" fill="none" stroke="#d9a7ff" stroke-width="3"/><circle cx="60" cy="66" r="9" fill="none" stroke="#d9a7ff" stroke-width="3"/><circle cx="54" cy="44" r="4" fill="#d9a7ff"/>',
};
const cardArt = k => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><path d="M43 6 h14 v14 q16 6 16 22 v44 q0 8 -8 8 h-30 q-8 0 -8 -8 v-44 q0 -16 16 -22Z" fill="#2a0f22" stroke="#e8c27a" stroke-width="2"/><rect x="41" y="2" width="18" height="6" rx="2" fill="#e8c27a"/>${ART[k] || ''}</svg>`;

let say = t => { $('#say').textContent = named(t); };
const HELP = `<p style="text-align:left;font-size:17px">① 먼저 이번 물약 <b>세 병</b>을 봐요. 마음에 안 들면 바꿀 수 있어요 (턴마다 첫 번째는 공짜).
② 물약을 똑같은 잔에 따라 섞으면 속이 안 보여요.
③ <b>카드</b>로 속을 보거나 장난을 친 다음, <b>잔 하나</b>를 골라 마셔요. 여신은 남은 잔에서 하나를 마셔요.
④ 마신 만큼 <b>어지러움</b>이 올라가요. 여신을 먼저 한계까지 보내면 승리! 둘이 같이 닿으면 다시 해요.
⑤ 여신이 세 잔 마실 때마다 <b>새 장난(규칙)</b>이 한 턴 생겨요. 코인을 내면 바꿀 수 있어요.
⑥ 한계를 10 이상 넘기면 <b>대폭발</b>! 여신을 대폭발시키면 코인을 더 받고 여신의 방이 열려요.
⑦ 내가 어지러울수록 카드를 높은 단계로 쓸 수 있어요 (단계는 별 가게에서 올려요).
단축키: 1·2·3 잔 고르기, Esc 카드 취소</p>`;
$('#help').onclick = () => { if (!busy) ask('놀이 방법', HELP, [['알겠어요', 1]]); };

// ---------- 화면 글자 ----------
function hud() {
  const set = (id, v, mx, sub) => {
    $(id + ' .n').textContent = `${v} / ${mx}`; $(id + ' .bar i').style.width = Math.min(100, mx ? v / mx * 100 : 100) + '%'; $(id + ' .sub').innerHTML = sub;
  };
  set('#me', M.p, M.pMax, [M.liver.t ? `🛡️ 잔마다 -${M.liver.amt} (${M.liver.t}턴)` : '', M.buzz.t ? `💫 잔마다 +${M.buzz.amt} (${M.buzz.t}턴)` : ''].join(' ').trim() || '어지러움');
  const n = M.pending ? 3 : M.fCount % 3;
  set('#her', M.f, M.fMax, `다음 장난까지 ${[0, 1, 2].map(i => `<span class="orb ${i < n ? 'on' : ''}"></span>`).join('')}`);
  $('#rules').innerHTML = M.rules.map(r => `<div class="rule"><b>😈 ${RULES[r].name}</b>${RULES[r].desc}</div>`).join('');
  $('#inv').innerHTML = `${M.endless ? `99번 승부 · ${S.endless + 1}판` : `${S.story}단계 · ${S.round}판`}<br>LV ${S.lv}${S.lv < 20 ? ` (${Math.min(S.xp, XP_NEED[S.lv])}/${XP_NEED[S.lv]})` : ''}<br>💰 ${S.coins}<br>🕯️ ${S.candles ? '●'.repeat(S.candles) : '없음'}`;
  LOOK.tipsy = Math.min(1, M.f / M.fMax);
  $('#glasses').classList.toggle('woozy', M.p / M.pMax > .75);
  hand();
}
function hand() {
  const h = $('#hand'); h.innerHTML = ''; $('#desc').classList.add('hide');
  M.hand.forEach((k, i) => {
    const c = CARDS[k], r = rankOf(S, M, k), ok = r && !blocked(M, k), b = document.createElement('button');
    b.className = 'card' + (ok ? '' : ' off') + (sel === i ? ' sel' : '');
    b.innerHTML = `<span class="i">${cardArt(k)}</span>${c.name}<small>${M.discard ? '버리기' : r ? r + '단계' : '어지러움 ' + needOf(S, M, k) + '+'}</small>`;
    if (M.discard) b.className = 'card';
    if (!TOUCH) b.onmouseenter = b.onfocus = () => { $('#desc').textContent = c.desc(r || 1) + (c.end ? ' · 쓰면 바로 잔 고르기' : ''); $('#desc').classList.remove('hide'); };
    if (!TOUCH) b.onmouseleave = b.onblur = () => $('#desc').classList.add('hide');
    b.onclick = () => useCard(i); h.append(b);
  });
  for (const p of M.pas) { const c = PASSIVE[p.k], d = document.createElement('div'); d.className = 'card pas'; d.title = c.desc(p.r); d.innerHTML = `<span class="i">${cardArt(p.k)}</span>${c.name}<small>${p.r}단계 · ${p.t}턴</small>`; h.append(d); }
}
const signed = n => (n > 0 ? '+' : '') + n;
function glassHTML(g) {
  const d = DRINKS[g.k], c = g.rev ? d.c : '#9a5be0';
  return `${g.rev ? `<span class="tag" style="border-color:${d.c}">${d.name} ${signed(strength(M, g))}</span>` : ''}<svg viewBox="0 0 120 150"><ellipse cx="60" cy="142" rx="42" ry="8" fill="#0006"/><path d="M20 30 L100 30 L88 138 Q60 146 32 138 Z" fill="#e9f4ff33" stroke="#eaf4ff" stroke-width="3"/><path d="M25 58 Q60 66 95 58 L87 128 Q60 135 33 128 Z" fill="${c}" opacity=".9"/><ellipse cx="60" cy="58" rx="35" ry="6" fill="#fff" opacity=".35"/><ellipse cx="60" cy="30" rx="40" ry="7" fill="#fff2" stroke="#eaf4ff" stroke-width="3"/><path d="M34 46 L41 122" stroke="#fff" stroke-width="5" opacity=".55" stroke-linecap="round"/>${g.rev ? '<g class="fire"><path d="M60 -2 Q84 24 73 42 Q60 52 47 42 Q36 26 60 -2Z" fill="#3fa8ff" opacity=".85"/><path d="M60 14 Q74 30 67 40 Q60 45 53 40 Q47 30 60 14Z" fill="#e6f7ff"/></g>' : ''}</svg>`;
}
const GX = [430, 640, 850];
function glasses(on) {
  const w = $('#glasses');
  if (w.children.length !== 3) {
    w.innerHTML = '';
    for (let i = 0; i < 3; i++) { const b = document.createElement('button'); b.onclick = () => clickGlass(i); w.append(b); }
  }
  M.glasses.forEach((g, i) => {
    const b = w.children[i];
    b.className = 'g' + (picks.includes(i) ? ' sel' : '') + (g.gone ? ' gone' : ''); b.style.cssText = `left:${GX[i]}px`; b.disabled = !on;
    b.setAttribute('aria-label', `${i + 1}번 잔` + (g.rev ? ' ' + DRINKS[g.k].name : '')); b.innerHTML = glassHTML(g);
  });
}
const setTip = t => { $('#tip').textContent = named(t); };
const MODE_TIP = { smash: '깨뜨릴 잔을 고르세요', bell: '마실 잔을 고르세요. 종소리에 여신이 헷갈릴지도!', wink: '이번 잔은 여신에게 넘어가요. 센 잔을 고르세요!' };
function tip() {
  const c = sel !== null && CARDS[M.hand[sel]];
  setTip(busy ? '' : M.discard ? `손에 든 카드가 너무 많아요! 버릴 카드를 ${M.discard}장 골라요` : M.pMax <= 0 ? '내 한계가 0이 됐어요… 잔을 고르면 무슨 일이 생길까요?'
    : c ? `${c.icon} ${c.name}: 어느 잔에 쓸까요? (카드를 다시 누르면 취소)`
    : M.mode === 'double' ? `마실 잔 두 개를 고르세요 (${picks.length}/2)` : MODE_TIP[M.mode] || '카드를 쓰거나, 마실 잔을 고르세요');
}
function refresh() { hud(); glasses(!busy); tip(); }

// ---------- 내 차례 ----------
function useCard(i) {
  if (busy) return;
  const k = M.hand[i];
  if (TOUCH && sel !== i && tapped !== i) { // 폰: 첫 번째 누르기는 설명, 두 번째는 쓰기
    tapped = i; $('#desc').textContent = CARDS[k].desc(rankOf(S, M, k) || 1) + ' · 한 번 더 누르면 써요'; $('#desc').classList.remove('hide'); return;
  }
  tapped = -1;
  if (M.discard) { M.hand.splice(i, 1); M.discard--; SND.card(); setTip(''); return refresh(); } // 넘친 카드 버리기
  if (sel === i) { sel = null; return refresh(); }
  if (blocked(M, k)) return setTip(M.mode ? '이제 잔을 골라야 해요' : '여신의 장난 때문에 지금은 못 써요');
  if (!rankOf(S, M, k)) return setTip(`어지러움이 ${needOf(S, M, k)} 이상이어야 쓸 수 있어요`);
  SND.card();
  if (CARDS[k].target) { sel = i; return refresh(); }
  playCard(S, M, i); sel = null;
  say(CARD_LINES[k]);
  refresh();
}
async function clickGlass(i) {
  if (busy || M.glasses[i].gone) return;
  if (M.discard) return tip();
  if (sel !== null) {
    const k = M.hand[sel], at = sel;
    if (k === 'check' && M.glasses[i].rev) return setTip('이미 속이 보이는 잔이에요');
    sel = null;
    if (k === 'coin') {
      busy = true; const water = await coinGame(rankOf(S, M, k));
      playCard(S, M, at, i); coinResult(M, i, water); busy = false;
    } else playCard(S, M, at, i);
    say(CARD_LINES[k]); SND.fire(); burst(GX[i], 440, 14); return refresh();
  }
  if (M.mode === 'double') {
    if (picks.includes(i)) picks = picks.filter(x => x !== i); else picks.push(i);
    SND.clink(); if (picks.length < 2) return refresh();
  } else picks = [i];
  busy = true; done(picks);
}
function coinGame(r) {
  return new Promise(res => {
    const o = $('#ov'); let water = true;
    o.innerHTML = '<div class="box"><h1>물이냐 불이냐</h1><p>원하는 그림일 때 멈추세요!</p><div id="coin">💧</div><div class="row"><button class="b">멈춰!</button></div></div>';
    o.classList.remove('hide');
    const c = o.querySelector('#coin'), b = o.querySelector('button');
    const id = setInterval(() => { water = !water; c.textContent = water ? '💧' : '🔥'; c.style.background = water ? '#3b8fd8' : '#d83b3b'; tone(water ? 900 : 700, .04, 'square', .015); }, 170 / [1, .5, .25, .1][r - 1]); // 단계가 오르면 동전이 느려짐
    b.focus(); b.onclick = async () => { clearInterval(id); b.disabled = true; await sleep(800); o.classList.add('hide'); res(water); };
  });
}
addEventListener('keydown', e => {
  if (!M || busy || !$('#ov').classList.contains('hide')) return;
  if (['1', '2', '3'].includes(e.key)) clickGlass(+e.key - 1);
  if (e.key === 'Escape' && sel !== null) { sel = null; refresh(); }
});

// ---------- 한 턴 ----------
async function lineup() {
  for (;;) {
    const cost = Math.round(CHANGE_COST[M.endless ? 5 : S.story] * (S.pass.just ? .5 : 1) * M.changes);
    const b = M.glasses.map(g => { const d = DRINKS[g.k]; return `<div style="border-color:${d.c}"><b>${d.name}</b><span class="v" style="color:${d.c}">${signed(d.abv)}</span>${d.card ? `<br><small>마시면 ${CARDS[d.card].icon} 카드</small>` : ''}</div>`; }).join('');
    const extra = M.rules.length ? `<p style="color:#ffb3d4">${M.rules.map(r => `😈 ${RULES[r].name}: ${RULES[r].desc}`).join('<br>')}</p>` : '';
    const v = await ask('이번에 섞을 물약', `<div class="bot">${b}</div>${extra}`, [['이걸로 할래!', 1], [cost ? `바꾸기 (💰${cost})` : '바꾸기 (공짜)', 2, S.coins < cost, 1]]);
    if (v === 1) return;
    S.coins -= cost; M.changes++; makeLineup(S, M); hud(); SND.clink();
  }
}
async function newRules() {
  M.rules = rollRules(M); LOOK.mood = 'sly'; SND.bad();
  for (let n = 0; ; n++) {
    const cost = (20 + 15 * n) * M.rules.length;
    const v = await ask('여신의 새 장난!', M.rules.map(r => `<p><b style="color:#ff9ac6;font-size:23px">😈 ${RULES[r].name}</b>\n${RULES[r].desc}</p>`).join(''), [['받아들인다', 1], [`다른 걸로! (💰${cost})`, 2, S.coins < cost, 1]]);
    if (v === 1) return;
    S.coins -= cost; M.rules = rollRules(M); hud();
  }
}
async function shuffleShow() {
  const w = $('#glasses').children, order = [0, 1, 2];
  for (let n = 0; n < 7; n++) {
    const a = rnd(3), b = (a + 1 + rnd(2)) % 3; [order[a], order[b]] = [order[b], order[a]];
    order.forEach((g, p) => w[g].style.left = GX[p] + 'px'); SND.clink(); await sleep(170);
  }
}
const LINES = {
  start: ['자, 어느 잔일까?', '내 눈을 보고 골라 봐. …어느 쪽 눈이냐고?', '떨려? 나는 하나도 안 떨려.', '천천히 골라. 밤은 길거든.', '왼쪽이 맛있어 보이지? 거짓말일지도.', '섞는 거 잘 봤어? 못 봤지? 헤헤.', '나는 남는 거 마실게. 착하지?', '손님, 손이 떨리는데?'],
  meLow: ['얼굴이 새빨개. 물 줄까? …안 줄 거지만.', '의자를 꼭 잡아. 바닥이 움직일 거야.', '한 잔만 더 하면 별이 보일걸?', '포기하면 편한데~ 안 할 거지?'],
  herLow: ['으응… 잔이 왜 여섯 개야?', '나 안 취했… 아니, 안 어지러워! 진짜야!', '잠깐, 바가 돌아. 네가 돌렸지?', '뿔이 무거워… 머리가 자꾸 기울어…'],
  strong: ['꺄하하! 이거 엄청 짜릿해!', '우와아, 별이 보인다! 진짜로!', '흐헤헤… 혀가 찌릿찌릿해.', '크으~! 이 맛에 여신 하지!', '방금 뿔 끝까지 뜨거워졌어!'],
  weak: ['……흐음. 심심한 맛이네.', '이슬이잖아. 재미없어.', '겨우 이거야?', '…하품 나와.', '이건 손님이 마셨어야지.'],
  water: ['맹물이잖아! 살았다.', '꿀꺽. 아~ 시원해.', '물도 가끔은 맛있네.'],
  meStrong: ['와, 그걸 골랐어? 용감하네~', '맛있지? 맛있지? 표정이 최고야!', '딱 걸렸다! 헤헤.'],
  meWeak: ['쳇. 운도 좋아.', '어떻게 알았어? 훔쳐봤지?', '이번엔 봐준 거야. 아마도.'],
  win: ['자, 잠깐… 타임! 타임이라니까… 으읍!', '여신이 질 리가… 우웁… 우웨엑!', '봐, 봐주고 있었… 우웨에엑!'],
  lose: ['어머, 벌써 빙글빙글? 내가 이겼다~!', '잘 자, 손님. 이불은 없어.', '후후. 바닥이 푹신하지?'],
};
const CARD_LINES = {
  check: '앗, 불장난 금지! …예쁘긴 하네.', double: '두 잔이나? 욕심쟁이 손님이네!', cool: '어머, 차갑겠다! 한계까지 얼지 않게 조심해.', bless: '내 축복을 멋대로 쓰다니. 그 잔, 엄청 세졌는데?',
  bell: '딸랑… 어? 방금 누가 나 불렀어?', smash: '잠깐, 그 망치는 어디서 났어?!', dope: '배를 왜 두드려? 북이야?', coin: '동전은 거짓말을 안 해. 나는 하지만.', wink: '뭐, 뭐야. 눈에 뭐 들어갔어?', reset: '카드가 뱅글뱅글~ 나도 뱅글뱅글~',
};
const reveal = (who, g) => { setTip(`${who}: ${DRINKS[g.k].name} (${signed(strength(M, g))})`); return sleep(900); };
async function turn() {
  busy = true; window.FILM?.stop(); picks = []; sel = null; M.rules = []; M.glasses = []; $('#glasses').innerHTML = ''; setTip(''); hud();
  if (M.pending) { await newRules(); M.pending = false; }
  startTurn(S, M); LOOK.mood = M.f / M.fMax > .8 ? 'dizzy' : 'smile'; say(pickOne(M.f / M.fMax > .7 ? LINES.herLow : M.p / M.pMax > .65 ? LINES.meLow : LINES.start)); hud();
  await lineup(); applyRulesToGlasses(M); hud(); glasses(false); await shuffleShow();
  busy = false; refresh();
  const p = await new Promise(r => done = r);
  if (M.pMax <= 0) return { end: 'zero' };
  const mode = M.mode, r = resolve(S, M, p), w = $('#glasses').children;
  glasses(false); tip();
  if (mode === 'smash') { SND.crash(); burst(GX[p[0]], 470, 26, ['#dff3ff', '#fff', '#b9a0ff']); say('꺅! 내 잔을 깼어?!'); await sleep(800); }
  for (const i of r.mine) { w[i].style.top = '800px'; SND.gulp(); await sleep(450); const s = gainOf(M, M.glasses[i]); say(pickOne(s >= 5 ? LINES.meStrong : LINES.meWeak)); LOOK.mood = s >= 5 ? 'happy' : 'blank'; await reveal('나', M.glasses[i]); if (s >= 5) await window.FILM?.toast(); }
  if (mode === 'bell') { say(r.bellOk ? '어? 종소리가… 두 잔이었나?' : '후후, 안 헷갈리거든?'); tone(1400, .8, 'triangle', .1); await sleep(900); }
  for (const i of r.fp) {
    w[i].style.top = '300px'; w[i].style.left = '640px'; w[i].style.opacity = 0; await sleep(300);
    LOOK.drink = 1; LOOK.mood = 'smile'; SND.gulp(); const s = strength(M, M.glasses[i]);
    if (window.FILM) await FILM.drink(s); else await sleep(800); LOOK.drink = 0;
    LOOK.mood = s >= 5 ? 'happy' : s < 0 ? 'smile' : 'blank'; say(pickOne(s >= 5 ? LINES.strong : s < 0 ? LINES.water : LINES.weak));
    await reveal(NAME, M.glasses[i]);
  }
  if (mode === 'wink') { say('뭐, 뭐야 그 윙크는?! 어지러워…!'); burst(640, 300, 30, ['#ff8fc8', '#ffc2e2']); }
  if (r.curse) say(`나보다 약한 걸 마셨네? 네 한계를 ${TUNE.curse}만큼 가져갈게.`);
  hud();
  if (r.got.length) { setTip(`카드 ${r.got.map(k => CARDS[k].name).join(', ')} 받음!`); SND.card(); }
  await sleep(1300); return r;
}

async function match(endless) {
  $('#play').classList.remove('hide'); LOOK.place = 'bar';
  let r;
  do {
    M = newMatch(S, endless);
    do r = await turn(); while (!r.end);
    if (r.end === 'draw') { LOOK.mood = 'dizzy'; await ask('무승부!', '<p>둘이 똑같이 어질어질! 이 판을 처음부터 다시 해요.</p>', [['다시!', 1]]); }
  } while (r.end === 'draw');
  if (r.end === 'zero') return r;
  const win = r.end === 'win';
  if (win) {
    LOOK.mood = 'sick'; say(r.over ? '우욱… 자, 잠깐, 이건 너무 많… 우웨에엑!' : pickOne(LINES.win)); await sleep(900);
    if (window.FILM) await FILM.win(r.over); else { LOOK.spew = LOOK.shake = 1; SND.win(); await sleep(r.over ? 2800 : 1900); } LOOK.spew = LOOK.shake = 0; LOOK.mood = 'dizzy';
  } else { LOOK.mood = 'happy'; say(pickOne(LINES.lose)); SND.bad(); if (window.FILM) await FILM.lose(); else await sleep(1500); }
  const g = settle(S, M, r); r.winked = M.winked;
  if (g.ups) S.candles = Math.min(maxCandles(S), S.candles + g.ups);
  save();
  await ask((r.over ? '대폭발 ' : '') + (win ? '승리!' : '패배…'), `<p>${win ? '여신이 무지개 별을 쏟아 냈어요.' : '세상이 빙글빙글 돌아요.'}\n나 ${M.p}/${M.pMax} · 여신 ${M.f}/${M.fMax}\n💰 +${g.coins}${g.ups ? `\n⭐ 레벨 업! LV ${S.lv} (내 한계 +${g.ups})` : ''}</p>`, [['계속', 1]]);
  return r;
}

// ---------- 엔딩 11개 ----------
const ENDS = [
  ['꺼진 촛불', '촛불이 하나도 없는데 지기', '마지막 불빛이 꺼졌다. 여신이 조용히 잔을 치운다.\n"다음에 또 놀러 와. 네 자리는 비워 둘게."'],
  ['끝나지 않는 다과회', '여신의 방에 세 번 놀러 가기', '차를 한 잔만 더, 이야기를 하나만 더…\n창밖의 달은 그대로인데, 나가는 문이 어디였는지 기억나지 않는다.'],
  ['다시 별을 보다', '3단계를 깨고 문을 열기', '두 열쇠가 함께 돌아갔다. 찬 바람과 진짜 밤하늘.\n나는 밖으로 나왔다. 그런데 등 뒤에서, 혼자 잔을 부딪치는 소리가 들린 것 같다.'],
  ['얼어붙은 호수', '검은 별 세 개를 품고 문을 열기', '문은 열렸지만 발이 떨어지지 않는다. 품고 있던 검은 별들이 속삭인다.\n"우리랑 여기 있자." 발밑이 천천히 얼어붙었다.'],
  ['끝없는 계단', '대폭발로 진 뒤 계단에서 미끄러지기', '빙글빙글 도는 계단. 한 칸, 또 한 칸…\n아무리 내려가도 바닥이 나오지 않는다.'],
  ['텅 빈 한계', '얼음찜질로 내 한계를 0으로 만들기', '너무 차가워서 아무것도 느껴지지 않는다.\n잔을 드는 순간, 나는 얼음 조각상이 되었다. 여신이 살짝 목도리를 둘러 주었다.'],
  ['판도라의 그림', '그림 세 점을 순서대로 보기 (방 → 거울 → 갑옷)', '방, 거울, 갑옷. 세 그림이 하나로 이어졌다.\n그림 속 의자에 앉은 사람은… 나였다. 액자 밖에서 여신이 손을 흔든다.'],
  ['지옥은 네 안에', '문을 닫겠다고 하고 겁내기', '손이 떨려 열쇠를 놓쳤다. 문은 열린 채, 나는 다시 의자에 앉는다.\n"괜찮아. 무서운 건 나도 똑같으니까."'],
  ['돌아온 여신', '4단계를 깨고 문을 닫는 잔 마시기', '세 번째 조각이 {N}의 가슴으로 돌아갔다. 뿔이 빛으로 바뀌고, 오래 닫혀 있던 천장이 열린다.\n"기억났어. 나, 별을 지키던 여신이었어. …고마워."'],
  ['계속 건배!', '돌아온 여신을 본 뒤 계속 건배하는 잔 마시기', '"집에 안 가도 돼?" "한 판만 더 하고."\n{N}가 눈을 동그랗게 뜨더니, 처음으로 진짜 웃었다.\n(99번 승부가 열렸어요!)'],
  ['별밤의 건배', '99번 승부를 모두 이기기', '아흔아홉 번째 잔이 비었다. 바의 모든 촛불이 한꺼번에 켜진다.\n"네가 최고야. 백 번째는, 그냥 친구로 마시자. 물로!"'],
];
(window.MYCHAR?.ends || []).forEach((n, i) => { ENDS[i][0] = n; });
async function ending(i) {
  const good = [2, 8, 9, 10].includes(i), first = !S.ends.includes(i);
  LOOK.mood = good ? 'happy' : 'blank'; if (first) S.ends.push(i);
  save(); burst(640, 300, 60); SND[good ? 'win' : 'bad']();
  await ask(`엔딩 ${i + 1} · ${ENDS[i][0]}`, `<p>${ENDS[i][2]}</p><p style="color:#ffe08a">${first ? '새 엔딩! ' : ''}모은 엔딩 ${S.ends.length} / 11</p>`, [['계속', 1]]);
}
const endList = () => ask('엔딩 모음', `<div class="ends">${ENDS.map((e, i) => `<div>${S.ends.includes(i) ? '⭐ <b>' + e[0] + '</b>' : '☆ ???'}<br><small>${e[1]}</small></div>`).join('')}</div>`, [['닫기', 1]]);
function resetStory() {
  Object.assign(S, { story: 1, round: 1, silver: 0, gold: 0, frag: 0, cursed: 0, visits: 0, room: 0, wash: 0, paint: 0, afterL3: 0, afterL4: 0, candles: maxCandles(S) }); save();
}

// ---------- 가게와 방 ----------
const PASS = { hope: ['희망의 별', 2, 80, '내 한계 +4'], faith: ['믿음의 별', 3, 80, '촛불 최대 +1 (바로 채움)'], just: ['정의의 별', 4, 80, '물약 바꾸기 반값'], prudent: ['신중의 별', 4, 80, '카드를 한 장 더 들 수 있음'] };
async function shop() {
  for (;;) {
    let h = '';
    for (const k in CARDS) {
      const n = S.souls[k] || 0, c = CARDS[k], cost = 50 * Math.max(1, n), lock = k === 'wink' && !n;
      h += `<button data-v="${k}" ${n >= 4 || lock || S.coins < cost ? 'disabled' : ''}><em>${n >= 4 ? '최고' : lock ? '여신의 방에서' : '💰' + cost}</em><b>${c.icon} ${c.name} ${n ? `${n}${n < 4 ? '→' + (n + 1) : ''}단계` : '(새 카드)'}</b><br>${c.desc(Math.min(4, n + 1))}${c.need ? ` · 어지러움 ${c.need[Math.min(3, n)]}+` : ''}</button>`;
    }
    for (const k in PASS) {
      const p = PASS[k], no = S.story < p[1];
      h += `<button data-v="${k}" ${S.pass[k] || no || S.coins < p[2] ? 'disabled' : ''}><em>${S.pass[k] ? '가짐' : no ? p[1] + '단계부터' : '💰' + p[2]}</em><b>⭐ ${p[0]}</b><br>${p[3]}</button>`;
    }
    const v = await ask(`별 가게 (💰${S.coins})`, `<small>새 카드를 사면 그 카드가 든 물약이 나와요. 마시면 카드를 받아요.</small><div class="shop">${h}</div>`, [['나가기', 0]]);
    if (!v) return;
    if (PASS[v]) { S.pass[v] = 1; S.coins -= PASS[v][2]; if (v === 'faith') S.candles++; }
    else { S.coins -= 50 * Math.max(1, S.souls[v] || 0); S.souls[v] = (S.souls[v] || 0) + 1; }
    SND.win(); save();
  }
}
async function painting(n) {
  const t = ['의자에 앉은 사람의 뒷모습 그림이다.', '거울 속 사람이 잔을 들고 있는 그림이다. 얼굴이 흐릿하다.', '갑옷 옆에 걸린 그림이다. 의자에 누가 앉아 있다. 어딘가 낯익다.'][n];
  await ask('그림', `<p>${t}</p>`, [['그림에서 물러난다', 1]]);
  S.paint = S.paint === n ? n + 1 : n === 0 ? 1 : 0;
  if (S.paint === 3) { S.paint = 0; await ending(6); }
  save();
}
async function washroom() {
  LOOK.place = 'wash';
  for (;;) {
    const can = S.wash && S.cursed < 3;
    const opts = [['그림을 본다', 2], ['돌아간다', 3, 0, 1]];
    if (can) opts.unshift([`검은 별을 삼킨다 (💰10, 내 한계 +${CURSED_ADD[S.cursed]})`, 1, S.coins < 10]);
    const v = await ask('거울 방', `<p>차가운 물로 얼굴을 씻었다. ${can ? '거울 속에 검은 별이 하나 떠 있다. 삼키면 세지지만… 어쩐지 으스스하다.' : '거울은 조용하다.'}\n품고 있는 검은 별: ${S.cursed} / 3</p>`, opts);
    if (v === 3) break;
    if (v === 1) { S.coins -= 10; S.cursed++; S.wash = 0; SND.bad(); save(); } else await painting(1);
  }
  LOOK.place = 'bar';
}
const CHAT = [
  ['"대폭발이라니, 너 제법이다? 앉아. 코코아 줄게."', '"이 바는 아주 오래전부터 있었어. 내가 왜 여기 있는지는… 잊어버렸지만."'],
  ['"또 왔네! 사실 기다렸어. 아, 아니거든?"', '"가끔 꿈을 꿔. 내 안에 뭔가 걸려 있는 꿈. 윙크를 받으면 튀어나올지도?"'],
  ['"오늘은 안 가면 안 돼? 코코아도 많고, 이야기도 많아."', '문밖의 소리가 점점 멀어진다…'],
];
async function room() {
  S.room = 0; LOOK.place = 'room'; LOOK.mood = 'smile'; const n = Math.min(2, S.visits++); save(); await talk('여신의 방', CHAT[n]);
  if (n === 2) { await ending(1); S.visits = 0; }
  else for (;;) {
    const has = S.souls.wink;
    const v = await ask('여신의 방', '<p>벽에 그림이 걸려 있고, 작은 상자에 분홍 별이 들어 있다.</p>', [[has ? '분홍 별은 이미 가졌다' : '분홍 별을 산다: 떠넘기기 윙크 (💰50)', 1, has || S.coins < 50], ['그림을 본다', 2], ['돌아간다', 3, 0, 1]]);
    if (v === 3) break;
    if (v === 2) { await painting(0); continue; }
    S.coins -= 50; S.souls.wink = 1; SND.win(); save();
    await ask('떠넘기기 윙크', '<p>내 한계에 아주 가까울 때만 쓸 수 있는 카드예요. 윙크 물약을 마시면 받아요.\n이 카드를 쓴 판을 3단계나 4단계에서 이기면, {N}가 무언가를 토해 낼지도 몰라요…</p>', [['알겠어요', 1]]);
  }
  LOOK.place = 'bar'; save();
}

// ---------- 이야기 ----------
async function afterLose(r) {
  if (S.candles <= 0) {
    await ending(0); resetStory();
    await ask('처음부터', '<p>이야기는 1단계로 돌아가지만, 레벨·코인·카드는 그대로예요.</p>', [['다시 도전', 1]]); return;
  }
  S.candles--; S.wash = 1; save();
  if (r.over) {
    LOOK.place = 'wash';
    const v = await ask('빙글빙글 계단', `<p>촛불 하나를 잃었다 (남은 촛불 ${S.candles}개). 너무 어지러워서 계단이 꽈배기처럼 보인다.\n거울 방까지 내려가야 하는데…</p>`, [['난간을 잡고 천천히', .15], ['후다닥 내려간다', .7, 0, 1]]);
    if (Math.random() < v) await ending(4);
    LOOK.place = 'bar';
  } else await ask('촛불 하나가 꺼졌다', `<p>남은 촛불 ${S.candles}개. 같은 판을 다시 할 수 있어요.\n거울 방에서 얼굴을 씻고 와도 좋아요.</p>`, [['계속', 1]]);
}
async function afterWin(r) {
  if (r.over) S.room = 1;
  if (r.winked && S.story >= 3 && !S.frag) {
    S.frag = 1; await ask('여신의 조각', '<p>무지개 사이로 반짝이는 조각이 떨어졌다. 세 번째 열쇠다!\n{N}가 멍하니 바라본다. "그거… 내 거였던 것 같아."</p>', [['조각을 줍는다', 1]]);
  }
  if (S.round < 3) { S.round++; return; }
  if (S.story === 1) {
    S.silver = 1; S.story = 2; S.round = 1;
    await talk('은빛 열쇠', ['거울에서 은빛 별이 떨어져 열쇠가 되었다.\n문을 열 수도, 닫을 수도 있는 열쇠다.', '"세 번이나 이겼어? …좋아, 이제 장난을 두 개씩 칠지도 몰라."']);
  } else if (S.story === 2) {
    S.silver = S.gold = 0; S.story = 3; S.round = 1;
    await talk('금빛 열쇠', ['이번엔 금빛 열쇠를 얻었다! 이제 문만 찾으면 된다.', '그때 {N}가 두 열쇠를 낚아채 꿀꺽 삼켜 버렸다!\n"나가고 싶으면, 내가 토하게 만들어 봐~"']);
  } else if (S.story === 3) {
    if (!S.afterL3) await talk('돌아온 열쇠', ['무지개와 함께 두 열쇠가 쨍그랑 떨어졌다.\n이제 문 앞에서 정할 수 있다.']);
    S.silver = S.gold = S.afterL3 = 1;
  } else S.afterL4 = 1;
  S.candles = maxCandles(S);
}
async function door() {
  const v = await ask('문 앞의 의자', `<p>"이제 어떻게 할 거야?"</p>${S.frag ? '' : '<p>문을 닫으려면 세 번째 열쇠, <b>여신의 조각</b>이 필요해요.\n(대폭발로 이기기 → 여신의 방 → 윙크 카드를 쓰고 이기기)</p>'}`, [['문을 열고 싶다', 1], ['지옥의 문을 닫고 싶다', 2, !S.frag && !S.ends.includes(2)], ['아직 모르겠다', 3, 0, 1]]);
  if (v === 1) await ending(S.cursed >= 3 ? 3 : 2);
  if (v !== 2) return;
  const w = await ask('세 열쇠', '<p>문을 닫으면, {N}가 잊고 있던 아픈 기억도 함께 돌아온다.</p>', [['진실을 삼킨다', 1, !S.frag], ['진실이 두렵다', 2, 0, 1]]);
  if (w === 2) return ending(7);
  S.story = 4; S.round = 1; S.afterL3 = 0; S.candles = maxCandles(S); save();
  await talk('4단계', ['"…그래. 그럼 진심으로 상대해 줄게."\n{N}의 눈이 환하게 빛난다. 이제 장난은 언제나 두 개씩!']);
}
async function lastGlass() {
  const open = S.ends.includes(8);
  const v = await ask('마지막 두 잔', '<p>{N}가 잔 두 개를 내려놓는다. 이번엔 속이 훤히 보인다.</p>', [['🌙 문을 닫는 잔', 8], [open ? '🥂 계속 건배하는 잔' : '🥂 ??? (돌아온 여신을 본 뒤에)', 9, !open], ['잠깐만', 0, 0, 1]]);
  if (v && await ask('정말?', '<p>이 잔으로 할까요?</p>', [['그래, 이걸로', 1], ['다시 생각할래', 0, 0, 1]])) await ending(v);
}
async function endless() {
  const left = 98 - S.endless;
  const v = await ask('99번 승부', `<p>${S.endless + 1}판 · 여신 한계 ${endlessMax(S.endless + 1)}\n져도 촛불은 줄지 않고, 같은 판에서 다시 시작해요.</p>`, [['시작', 1], ['5판 건너뛰기 (💰400)', 5, S.coins < 400 || left < 5], ['10판 건너뛰기 (💰800)', 10, S.coins < 800 || left < 10], ['돌아가기', 0, 0, 1]]);
  if (!v) return;
  if (v > 1) { S.coins -= v * 80; S.endless += v; return; }
  const r = await match(true);
  if (r.end === 'zero') return ending(5);
  if (r.end === 'win' && ++S.endless >= 99) await ending(10);
}
async function bar() { // 판과 판 사이
  $('#title').classList.add('hide');
  for (;;) {
    busy = true; M = null; LOOK.place = 'bar'; LOOK.mood = 'smile'; LOOK.tipsy = 0; $('#play').classList.add('hide');
    const go = S.afterL4 ? '마지막 두 잔 앞에 앉기' : S.afterL3 ? '문 앞의 의자에 앉기' : `${S.story}단계 ${S.round}판 시작 (여신 한계 ${GODDESS_MAX[S.story][S.round - 1]})`;
    const o = [[go, 'go']];
    if (S.afterL3 || S.afterL4) o.push([`${S.story}단계 3판 한 번 더`, 'more']);
    o.push(['벽 거울 (별 가게)', 'shop'], ['거울 방', 'wash'], [S.room ? '여신의 방 (문이 열렸다!)' : '여신의 방 (대폭발로 이기면 열림)', 'room', !S.room], ['갑옷 옆 그림', 'art']);
    if (S.bunny) o.push(['🐇 검은 토끼 쓰다듬기', 'bunny']);
    if (S.ends.includes(9)) o.push([S.endless >= 99 ? '99번 승부 (모두 이김!)' : `99번 승부 (${S.endless + 1}판째)`, '99', S.endless >= 99]);
    o.push(['엔딩 모음', 'ends', 0, 1], ['첫 화면으로', 'quit', 0, 1]);
    const v = await ask('별밤 바 「판도라」', `<p>LV ${S.lv} · 내 한계 ${baseMax(S)} · 💰 ${S.coins} · 🕯️ ${S.candles}/${maxCandles(S)}${S.silver ? ' · 🗝️ 은빛' : ''}${S.gold ? ' · 🔑 금빛' : ''}${S.frag ? ' · 💎 조각' : ''}${maxCandles(S) ? '' : '\n<small>촛불은 LV 3부터 생겨요. 촛불이 없을 때 지면 1단계부터!</small>'}</p>`, o);
    if (v === 'quit') break;
    if (v === 'shop') await shop();
    if (v === 'wash') await washroom();
    if (v === 'room') await room();
    if (v === 'art') await painting(2);
    if (v === 'ends') await endList();
    if (v === 'bunny') { S.bunny = 0; S.coins = Math.min(999, S.coins + 50); SND.win(); await ask('검은 토끼', '<p>토끼가 코인 50개를 톡 떨어뜨리고 사라졌다!</p>', [['고마워', 1]]); }
    if (v === '99') await endless();
    if (v === 'go' && S.afterL4) await lastGlass();
    else if (v === 'go' && S.afterL3) await door();
    else if (v === 'go' || v === 'more') {
      const r = await match();
      if (r.end === 'zero') await ending(5); else if (r.end === 'win') await afterWin(r); else await afterLose(r);
      if (Math.random() < .25) S.bunny = 1;
    }
    save();
  }
  title();
}
async function begin() {
  if (!S.seen) {
    await talk('별밤 바 「판도라」', ['눈을 떠 보니 낯선 바의 의자 위. 창밖엔 별만 가득하다.', '"어서 와! 나는 {N}. 나가고 싶다고? 그럼 나랑 물약 내기를 하자."', '"속이 안 보이는 잔 셋. 너 한 잔, 나 한 잔. 먼저 어질어질해서 쓰러지면 지는 거야."']);
    await ask('놀이 방법', HELP, [['좋아, 해 보자!', 1]]); S.seen = 1; save();
  }
  bar();
}
async function wipe() {
  if (await ask('처음부터', '<p>레벨, 코인, 엔딩까지 모두 지워져요. 정말 지울까요?</p>', [['아니요', 0, 0, 1], ['모두 지우기', 1]])) { S = newSave(); save(); title(); }
}
function title() {
  $('#title').classList.remove('hide'); LOOK.mood = 'sly'; LOOK.place = 'bar'; LOOK.tipsy = .15;
  const r = $('#title .row'); r.innerHTML = '';
  for (const [t, f, alt] of [[S.seen ? '이어 하기' : '시작하기', begin], ['놀이 방법', () => ask('놀이 방법', HELP, [['닫기', 1]]), 1], ['엔딩 모음', endList, 1], ['처음부터', wipe, 1]]) {
    const b = document.createElement('button'); b.className = 'b' + (alt ? ' alt' : ''); b.textContent = t; b.onclick = f; r.append(b);
  }
}
title(); requestAnimationFrame(frame);
