// 게임 규칙만 모아 둔 파일 (화면과 상관없음). 숫자를 바꾸면 난이도가 바뀐다.
const XP_NEED = [0, 30, 33, 37, 41, 45, 50, 54, 59, 64, 69, 75, 80, 86, 92, 98, 105, 111, 118, 125]; // 다음 레벨까지
const GODDESS_MAX = { 1: [6, 12, 18], 2: [24, 30, 36], 3: [40, 46, 52], 4: [60, 70, 80] };
const CURSED_ADD = [5, 8, 12];
const TUNE = { endless: 54, curse: 5 }; // 99번 승부가 어려워지는 정도, 여신의 축복 벌
const CHANGE_COST = { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50 };

// need: 이 어지러움 이상일 때 1·2·3·4단계로 쓸 수 있음
const CARDS = {
  check:  { name: '불빛 확인', icon: '🔥', need: [1, 13, 25, 37], w: 70, target: 1, desc: r => `잔 1개에 불을 붙여 속을 봐요${r > 1 ? ` · ${[0, 30, 60, 90][r - 1]}% 확률로 1개 더` : ''}` },
  double: { name: '두 잔 한꺼번에', icon: '✌️', need: [2, 14, 26, 38], w: 20, end: 1, desc: r => `내가 두 잔을 마시고, 여신은 남은 한 잔을 마셔요${r > 1 ? ` · ${[0, 10, 25, 50][r - 1]}% 확률로 어지러움 절반` : ''}` },
  cool:   { name: '얼음찜질', icon: '🧊', need: [2, 14, 26, 38], w: 10, desc: r => `어지러움 -${[8, 8, 8, 10][r - 1]}, 대신 내 한계 -${[3, 2, 1, 1][r - 1]} (줄어든 한계는 새 게임까지 그대로)` },
  bless:  { name: '별의 축복', icon: '✨', need: [10, 22, 34, 46], w: 0, target: 1, desc: r => `잔 하나의 세기를 ×${r + 1} (여러 번 겹쳐 쓸 수 있고, 최대 99. 맹물에 쓰면 더 시원해져요)` },
  bell:   { name: '헷갈림 종', icon: '🔔', need: [10, 22, 34, 46], w: 0, end: 1, desc: r => `여신이 두 잔을 마셔요 (${[50, 30, 10, 0][r - 1]}% 확률로 실패)` },
  smash:  { name: '와장창', icon: '🔨', need: [2, 14, 26, 38], w: 0, end: 1, desc: r => `잔 하나를 깨요. 나는 안 마시고 여신만 마셔요${r > 1 ? ` · 불빛 확인 ${r === 2 ? '50% 확률로 1장' : r === 3 ? '1장' : '2장'}` : ''}` },
  dope:   { name: '튼튼 배', icon: '🛡️', need: [1, 13, 25, 37], w: 0, desc: r => `이번 턴에 마신 잔 수만큼 "튼튼 간" 카드를 받아요. 두 턴 동안 잔마다 어지러움 -${r}` },
  coin:   { name: '물이냐 불이냐', icon: '🎲', need: [2, 14, 26, 38], w: 0, target: 1, desc: r => `동전을 멈춰 잔 하나를 맹물(-3)이나 용암(9)으로 바꿔요${r > 1 ? ` · 동전이 ${[0, 2, 4, 10][r - 1]}배 느려요` : ''}` },
  wink:   { name: '떠넘기기 윙크', icon: '😉', need: null, w: 0, end: 1, desc: () => '이번 잔의 어지러움을 전부 여신에게 넘겨요 (남은 카드는 사라짐)' },
  reset:  { name: '카드 뒤섞기', icon: '🌀', need: [2, 14, 26, 38], w: 0, desc: r => `손에 든 다른 카드를 모두 새 카드로 바꿔요${r > 1 ? ` · ${[0, 25, 50, 100][r - 1]}% 확률로 불빛 확인 1장` : ''}` },
};
// 손에 들어오지만 직접 쓰지 않는 카드: 두 턴 동안 저절로 효과
const PASSIVE = { liver: { name: '튼튼 간', icon: '🛡️', desc: r => `마실 때 어지러움 -${r} (두 턴)` }, drunk: { name: '술버릇', icon: '💫', desc: r => `마실 때 어지러움 +${r} (두 턴)` } };
const BASIC = { check: 70, double: 20, cool: 10 }; // 아무 잔이나 마시면 이 셋 중 한 장
// 물약: 안에 든 것
const DRINKS = {
  water: { name: '맹물', abv: -3, c: '#9fdcff' }, dew: { name: '이슬 물약', abv: 1, c: '#a6f0c6' },
  flare: { name: '별불꽃', abv: 5, c: '#ff9b54' }, lava: { name: '용암 물약', abv: 9, c: '#ff4d5e' },
  astar: { name: '메아리 물약', abv: 0, c: '#d68bff' },
  d_coin: { name: '동전 물약', abv: 1, c: '#ffd86b', card: 'coin' }, d_bell: { name: '종소리 물약', abv: 1, c: '#ffe9a8', card: 'bell' },
  d_smash: { name: '망치 물약', abv: 5, c: '#ff7a7a', card: 'smash' }, d_bless: { name: '축복 물약', abv: 5, c: '#fff0a0', card: 'bless' },
  d_dope: { name: '든든 물약', abv: 5, c: '#c99a6b', card: 'dope' }, d_wink: { name: '윙크 물약', abv: 1, c: '#ff8fc8', card: 'wink' },
  d_reset: { name: '소용돌이 물약', abv: 5, c: '#8fb4ff', card: 'reset' },
};
// 여신의 장난 (새 규칙). lv: 나오기 시작하는 이야기 단계
const RULES = {
  double: { name: '두 배', lv: 1, desc: '모든 잔의 세기와 코인이 ×2' },
  water:  { name: '물 한 잔', lv: 1, desc: '세 잔 가운데 하나가 맹물로 바뀌어요' },
  lava:   { name: '용암 한 잔', lv: 1, desc: '세 잔 가운데 하나가 용암 물약으로 바뀌어요' },
  limit:  { name: '카드 금지령', lv: 1, desc: '이번 턴엔 카드를 한 장만 쓸 수 있어요' },
  triple: { name: '세 배', lv: 2, desc: '모든 잔의 세기와 코인이 ×3' },
  fog:    { name: '안개', lv: 2, desc: '이번 턴엔 불빛 확인을 쓸 수 없어요' },
  all:    { name: '물 아니면 불', lv: 3, desc: '모든 잔이 맹물 아니면 용암 물약이에요' },
  chaos:  { name: '뒤죽박죽', lv: 3, desc: '손에 든 카드가 모두 다른 카드로 바뀌어요' },
  decree: { name: '여신의 명령', lv: 3, desc: '여신은 마신 만큼 오히려 나아요. 맹물은 여신에게 독!' },
  astar:  { name: '메아리', lv: 3, desc: '여신의 어지러움 절반이 한 잔에 옮겨 담겨요' },
  curse:  { name: '여신의 축복?', lv: 4, desc: '여신보다 센 잔을 마시지 않으면 내 한계 -5' },
  hang:   { name: '어질어질', lv: 4, desc: '술버릇 카드가 손에 들어와요. 두 턴 동안 잔마다 어지러움 +단계' },
};

const rnd = n => Math.floor(Math.random() * n);
const pickOne = a => a[rnd(a.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function newSave() {
  return { lv: 1, xp: 0, coins: 100, candles: 0, story: 1, round: 1, silver: 0, gold: 0, frag: 0,
    souls: { check: 1, double: 1, cool: 1 }, cursed: 0, coolLoss: 0, pass: {}, visits: 0, room: 0, wash: 0, paint: 0,
    ends: [], afterL3: 0, afterL4: 0, endless: 0, bunny: 0, seen: 0 };
}
const maxCandles = S => (S.lv >= 10 ? 3 : S.lv >= 6 ? 2 : S.lv >= 3 ? 1 : 0) + (S.pass.faith ? 1 : 0);
const handMax = S => (S.lv >= 20 ? 7 : S.lv >= 16 ? 6 : S.lv >= 11 ? 5 : S.lv >= 6 ? 4 : S.lv >= 2 ? 3 : 2);
const baseMax = S => 14 + S.lv - (S.coolLoss || 0) + CURSED_ADD.slice(0, S.cursed).reduce((a, b) => a + b, 0) + (S.pass.hope ? 4 : 0);
const endlessMax = n => Math.round(6 + (n - 1) + TUNE.endless * ((n - 1) / 98) ** 2);

function newMatch(S, endless) {
  return { p: 0, f: 0, pMax: baseMax(S), fMax: endless ? endlessMax(S.endless + 1) : GODDESS_MAX[S.story][S.round - 1],
    tier: endless ? Math.min(4, 1 + Math.floor((S.endless + 1) / 12)) : S.story, endless: !!endless,
    hand: [], rules: [], glasses: [], fCount: 0, pending: false, changes: 0, drunk: 0, used: 0, turn: 0,
    liver: { amt: 0, t: 0 }, buzz: { amt: 0, t: 0 }, pas: [], dope: 0, discard: 0, halve: false, pot: 0, winked: false, mode: null, clearHand: false };
}
function drawBasic() { let r = Math.random() * 100; for (const k in BASIC) if ((r -= BASIC[k]) < 0) return k; return 'check'; }
const handLimit = S => handMax(S) + (S.pass.prudent ? 1 : 0);
function syncPas(M) { // 튼튼 간·술버릇 카드를 합쳐 화면에 보일 값으로
  const sum = k => M.pas.filter(p => p.k === k).reduce((a, p) => a + p.r, 0), left = k => Math.max(0, ...M.pas.filter(p => p.k === k).map(p => p.t));
  M.liver = { amt: sum('liver'), t: left('liver') }; M.buzz = { amt: sum('drunk'), t: left('drunk') };
}
function drawCard(S) { // 지금 나올 수 있는 카드 아무거나 (카드 뒤섞기용)
  const bag = []; // 배운 특별 카드는 가끔(5)만 그냥 나오고, 보통은 그 물약을 마셔야 받는다
  for (const k in CARDS) if (S.souls[k]) bag.push([k, CARDS[k].w || 5]);
  let r = Math.random() * bag.reduce((a, b) => a + b[1], 0);
  for (const [k, w] of bag) if ((r -= w) < 0) return k;
  return 'check';
}
function rankOf(S, M, k) { // 지금 쓸 수 있는 단계. 0 이면 아직 못 씀
  const own = S.souls[k] || 1;
  if (k === 'wink') return M.p >= needOf(S, M, k) ? own : 0;
  let r = 0;
  for (let i = 1; i <= own; i++) if (M.p >= CARDS[k].need[i - 1]) r = i;
  return r;
}
const needOf = (S, M, k) => k === 'wink' ? Math.max(0, M.pMax - 3 - (S.souls.wink || 1)) : CARDS[k].need[0];
function rollRules(M) {
  const pool = Object.keys(RULES).filter(k => RULES[k].lv <= M.tier && !(k === 'astar' && M.f * 2 < M.fMax));
  const two = Math.random() < [0, 0, .4, .7, 1][M.tier];
  const a = pickOne(pool), out = [a];
  if (two) out.push(pickOne(pool.filter(k => k !== a && !(a === 'double' && k === 'triple') && !(a === 'triple' && k === 'double'))));
  return out;
}
function makeLineup(S, M) {
  const t = M.tier, strong = () => Math.random() < (t - 1) * .13 ? 'lava' : 'flare';
  const l = ['dew', 'dew', strong()];
  if (Math.random() < .12 + t * .07) l[1] = strong();
  if (Math.random() < .06) l[0] = 'water';
  const sp = Object.keys(DRINKS).filter(d => DRINKS[d].card && S.souls[DRINKS[d].card]);
  for (let i = 0; i < 3; i++) if (sp.length && l[i] !== 'water' && Math.random() < .35) {
    const same = sp.filter(d => (DRINKS[d].abv >= 5) === (DRINKS[l[i]].abv >= 5)); if (same.length) l[i] = pickOne(same);
  }
  M.glasses = l.map(k => ({ k, abv: DRINKS[k].abv, mul: 1, rev: false, gone: false }));
}
function setGlass(g, k) { g.k = k; g.abv = DRINKS[k].abv; }
function startTurn(S, M) { // 규칙은 이미 M.rules 에 정해져 있음
  M.turn++; M.used = 0; M.changes = 0; M.mode = null; M.dope = 0; M.halve = false;
  if (M.clearHand) { M.hand = []; M.clearHand = false; }
  if (M.turn === 1) M.hand.push(drawBasic(), drawBasic()); // 카드는 술을 마셔야 들어온다
  if (M.rules.includes('chaos')) M.hand = M.hand.map(() => drawCard(S));
  if (M.rules.includes('hang')) M.pas.push({ k: 'drunk', r: M.tier, t: 2 });
  M.discard = Math.max(0, M.hand.length - handLimit(S)); // 손이 넘치면 먼저 버리기
  syncPas(M); makeLineup(S, M);
}
function applyRulesToGlasses(M) { // 잔을 정한 뒤, 섞기 전에
  const g = M.glasses;
  if (M.rules.includes('all')) g.forEach(x => setGlass(x, Math.random() < .5 ? 'water' : 'lava'));
  if (M.rules.includes('water')) setGlass(g[rnd(3)], 'water');
  if (M.rules.includes('lava')) setGlass(g[2], 'lava');
  if (M.rules.includes('astar')) { const h = Math.floor(M.f / 2); M.f -= h; setGlass(g[1], 'astar'); g[1].abv = h; }
  shuffle(g);
}
const ruleMul = M => M.rules.includes('triple') ? 3 : M.rules.includes('double') ? 2 : 1;
const strength = (M, g) => Math.max(-99, Math.min(99, g.abv * g.mul * (g.abv <= 0 || g.k === 'astar' ? 1 : ruleMul(M)))); // 한 잔은 99까지
const gainOf = (M, g) => { const s = strength(M, g); syncPas(M); return s <= 0 ? s : Math.max(0, s + M.buzz.amt - M.liver.amt); };
const blocked = (M, k) => M.discard > 0 || (M.rules.includes('fog') && k === 'check') || (M.rules.includes('limit') && M.used >= 1) || !!M.mode;

function playCard(S, M, i, target) { // 대상이 필요한 카드는 target = 잔 번호
  const k = M.hand[i], r = rankOf(S, M, k); if (!r || blocked(M, k)) return null;
  M.hand.splice(i, 1); M.used++;
  const g = M.glasses[target];
  if (k === 'check') {
    g.rev = true;
    if (Math.random() < [0, .3, .6, .9][r - 1]) { const h = M.glasses.filter(x => !x.rev && !x.gone); if (h.length) pickOne(h).rev = true; }
  }
  if (k === 'cool') { const loss = [3, 2, 1, 1][r - 1]; M.p = Math.max(0, M.p - [8, 8, 8, 10][r - 1]); M.pMax = Math.max(0, M.pMax - loss); S.coolLoss = (S.coolLoss || 0) + loss; }
  if (k === 'bless') g.mul *= r + 1;
  if (k === 'dope') M.dope = r;
  if (k === 'double') M.halve = Math.random() < [0, .1, .25, .5][r - 1];
  if (k === 'smash') for (let n = r === 4 ? 2 : r === 3 || (r === 2 && Math.random() < .5) ? 1 : 0; n > 0; n--) M.hand.push('check');
  if (k === 'reset') { M.hand = M.hand.map(() => drawCard(S)); if (Math.random() < [0, .25, .5, 1][r - 1]) M.hand.push('check'); }
  if (CARDS[k].end) { M.mode = k; M.modeRank = r; }
  if (k === 'wink') { M.winked = true; M.clearHand = true; }
  return { k, r };
}
function coinResult(M, target, water) { const g = M.glasses[target]; setGlass(g, water ? 'water' : 'lava'); g.mul = 1; g.rev = true; }

// picks: 내가 고른 잔 번호들. 돌려주는 값에 여신이 고른 잔과 결과가 들어 있음
function resolve(S, M, picks) {
  const g = M.glasses, rest = [0, 1, 2].filter(i => !picks.includes(i));
  let fp, bellOk = null, mine = picks;
  if (M.mode === 'smash') { mine = []; g[picks[0]].gone = true; fp = [pickOne(rest)]; }
  else if (M.mode === 'bell') { bellOk = Math.random() < [.5, .7, .9, 1][M.modeRank - 1]; fp = bellOk ? rest : [pickOne(rest)]; }
  else fp = [pickOne(rest)];
  let pg = mine.reduce((a, i) => a + gainOf(M, g[i]), 0), raw = fp.reduce((a, i) => a + strength(M, g[i]), 0);
  if (M.mode === 'double' && M.halve && pg > 0) pg = Math.ceil(pg / 2);
  let fg = M.rules.includes('decree') ? -raw : raw;
  if (M.mode === 'wink' && pg > 0) { fg += pg; pg = 0; }
  let curse = false;
  if (M.rules.includes('curse') && Math.max(-9, ...mine.map(i => strength(M, g[i]))) <= raw) { M.pMax = Math.max(0, M.pMax - TUNE.curse); curse = true; }
  M.p = Math.max(0, M.p + pg); M.f = Math.max(0, M.f + fg);
  S.xp += Math.max(0, pg); M.drunk += mine.length; M.pot += (3 + Math.max(0, Math.min(raw, 15))) * ruleMul(M);
  const before = Math.floor(M.fCount / 3); M.fCount += fp.length; M.pending = Math.floor(M.fCount / 3) > before;
  M.pas.forEach(p => p.t--); M.pas = M.pas.filter(p => p.t > 0); // 두 턴 지나면 사라짐
  const got = []; // 마신 잔마다 기본 카드 1장, 특별한 술이면 그 카드 1장 더
  for (const i of mine) { got.push(drawBasic()); const c = DRINKS[g[i].k].card; if (c) got.push(c); }
  M.hand.push(...got);
  if (M.dope) for (const _ of mine) M.pas.push({ k: 'liver', r: M.dope, t: 2 });
  syncPas(M);
  const po = M.p >= M.pMax, fo = M.f >= M.fMax;
  const end = po && fo ? 'draw' : fo ? 'win' : po ? 'lose' : null;
  const over = end === 'win' ? M.f - M.fMax >= 10 : end === 'lose' ? M.p - M.pMax >= 10 : false;
  return { fp, mine, pg, fg, raw, bellOk, curse, got, end, over };
}
function settle(S, M, r) { // 판이 끝난 뒤 코인과 레벨
  const coins = r.end === 'win' ? 20 + Math.round(M.pot / 2) + (r.over ? 40 : 0) : r.end === 'lose' ? Math.round(M.pot / 4) : 0;
  S.coins = Math.min(999, S.coins + coins);
  let ups = 0; while (S.lv < 20 && S.xp >= XP_NEED[S.lv]) { S.xp -= XP_NEED[S.lv]; S.lv++; ups++; }
  return { coins, ups };
}
