// ===== 게임 로직 =====
let S = null;
const R = Math.random;
const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
RIVALS.forEach(r => r.growth *= 1.8);
function fanUnit() { return 300 * Math.pow(1 + fameOf() / 15, 1.7) * Math.max(0.15, 1 - S.fans / 30000000); }

function fameOf(st) { st = st || S; return st.fans <= 0 ? 0 : clamp(Math.round(20 * Math.log10(1 + st.fans / 100)), 0, 100); }
function yearOf(mo) { return Math.floor(mo / 12) + 1; }
function monOf(mo) { return mo % 12 + 1; }
function dateStr(mo) { return `${yearOf(mo)}년차 ${monOf(mo)}월`; }
function fmtMoney(v) {
  const neg = v < 0; v = Math.abs(Math.round(v));
  const eok = Math.floor(v / 10000), man = v % 10000;
  let t = eok ? `${eok}억${man ? ' ' + man.toLocaleString() + '만' : ''}` : `${man.toLocaleString()}만`;
  return (neg ? '-' : '') + t + ' 원';
}
function fmtFans(v) {
  v = Math.round(v);
  if (v >= 100000000) return (v / 100000000).toFixed(1).replace(/\.0$/, '') + '억';
  if (v >= 10000) return (v / 10000).toFixed(v >= 100000 ? 0 : 1).replace(/\.0$/, '') + '만';
  return v.toLocaleString();
}
function hasT(m, t) { return m.traits.includes(t); }
function perf(m) { return (m.s.vo + m.s.da + m.s.ra + m.s.ex + m.s.vi) / 5; }
function conceptScore(c, members) {
  members = members || S.members;
  if (!members.length) return 0;
  const w = CONCEPTS[c].w;
  return members.reduce((t, m) => t + Object.entries(w).reduce((a, [k, v]) => a + m.s[k] * v, 0), 0) / members.length;
}
function addMoney(v) { S.money += v; if (v >= 0) S.mIn += v; else S.mOut -= v; }

// ---------- 후보 생성 ----------
let nextId = 1;
function genCandidate() {
  const tal = {}, s = {};
  STATS.forEach(([k]) => tal[k] = +(0.65 + R() * 0.75).toFixed(2));
  const spec = pick(['vo', 'da', 'ra', 'ex', 'vi', 'ch', 'va', 'ac']);
  tal[spec] = +(tal[spec] + 0.35).toFixed(2);
  STATS.forEach(([k]) => s[k] = Math.round(10 + tal[k] * 28 + R() * 22));
  s.la = rint(5, 35); s.st = rint(30, 80); s.me = rint(30, 70);
  const traits = [];
  const tk = Object.keys(TRAITS);
  traits.push(pick(tk));
  if (R() < 0.45) { const t2 = pick(tk); if (t2 !== traits[0]) traits.push(t2); }
  if (traits.includes('abroad')) { s.la += 90; tal.la += 0.3; }
  if (traits.includes('visual')) { s.vi += 35; tal.vi += 0.3; }
  if (traits.includes('funny')) { s.va += 25; }
  const look = ART.randomLook(R);
  return {
    id: nextId++, name: pick(SURNAMES) + pick(GIVEN), age: rint(20, 23), bMonth: rint(1, 12), home: pick(HOMETOWNS),
    persona: pick(Object.keys(PERSONAS)), traits, tal, s, spec, stress: 10, trust: 50, pop: 0, look, joined: 0, restLock: 0, aff: rint(5, 12), lover: false, story: 0
  };
}
function grade(v) { return v >= 80 ? 'S' : v >= 62 ? 'A' : v >= 46 ? 'B' : v >= 32 ? 'C' : 'D'; }
function potential(m) { const a = ['vo', 'da', 'ra', 'ex', 'vi', 'ch', 'va', 'ac'].reduce((t, k) => t + m.tal[k], 0) / 8; return clamp(Math.round((a - 0.7) / 0.13) + 1, 1, 5); }

function newGame(company, boss, years) {
  S = {
    endMonth: years ? years * 12 : null, iproj: null, solo: null, hiatus: null, reunions: 0,
    ver: 1, company, boss, group: '', money: 10000, month: 0, members: [], left: [],
    debuted: false, debutMonth: null, fans: 0, teamwork: 40, promo: 0, promoPts: 0, album: null, albums: [],
    fac: { practice: 0, dorm: 0, studio: 0, manager: 0 }, loan: 0, project: null, schedule: {}, leader: null,
    yearScore: 0, awards: [], wins: 0, tours: 0, concerts: 0, negMonths: 0, flags: {}, seen: {},
    nextAlbumBonus: 0, dog: false, ended: false, freePlay: false, mIn: 0, mOut: 0, history: [], yearFansStart: 0
  };
}

// ---------- 성장 계산 ----------
function gainStat(m, k, base, isLesson) {
  if (!base) return 0;
  let g = base * (m.tal[k] || 1);
  if (isLesson) {
    g *= 1 + S.fac.practice * 0.12;
    if (hasT(m, 'hard')) g *= 1.2;
  }
  if (hasT(m, 'late')) g *= S.month < 24 ? 0.85 : 1.35;
  if (m.track && TRACK_STAT[m.track] === k) g *= 1.3;
  if (hasT(m, 'glass') && k === 'ex') g *= 1.3;
  if (m.stress > 70) g *= 0.6; else if (m.stress > 50) g *= 0.85;
  g *= Math.max(0.25, 1 - m.s[k] / 1300) * (0.8 + R() * 0.4);
  g = Math.max(1, Math.round(g));
  m.s[k] = Math.min(999, m.s[k] + g);
  return g;
}
function addStress(m, v) {
  if (v > 0) {
    v *= (m.lover ? 0.9 : 1) * PERSONAS[m.persona].stressMod * (hasT(m, 'iron') ? 0.8 : 1) * (hasT(m, 'glass') ? 1.25 : 1) * (1 - m.s.st / 2500) * (1 - S.fac.dorm * 0.06);
  } else {
    v *= (1 + S.fac.dorm * 0.15) * (1 + m.s.me / 1500);
  }
  const before = m.stress;
  m.stress = clamp(Math.round(m.stress + v), 0, 100);
  return m.stress - before;
}
function addTrust(m, v) { const b = m.trust; m.trust = clamp(Math.round(m.trust + v), 0, 100); return m.trust - b; }
function addTeam(v) { S.teamwork = clamp(S.teamwork + v, 0, 100); }
function addFans(v) { v = Math.round(v); S.fans = Math.max(0, S.fans + v); return v; }

function actAvailable(a, m) {
  if (a.when === 'post' && !S.debuted) return '데뷔 후';
  if (a.req) return a.req(S, m);
  return null;
}
function doSlot(m, actId) {
  const a = ACT[actId] || ACT.rest;
  const res = { m, a, d: {}, money: 0, fans: 0, kind: 'normal' };
  if (a.cat !== 'rest' && m.stress >= 85 && R() < 0.4 + (m.stress - 85) * 0.03) {
    res.kind = 'fail';
    res.d.stress = addStress(m, -6);
    const t = addTrust(m, -1); if (t) res.d.trust = t;
    return res;
  }
  if (a.cost) { addMoney(-a.cost); res.money -= a.cost; }
  const isLesson = a.cat === 'lesson';
  for (const [k, v] of Object.entries(a.gain)) { if (v) res.d[k] = gainStat(m, k, v, isLesson); }
  if (a.self) {
    const k = ['vo', 'da', 'ra', 'ex'].sort((x, y) => m.s[x] - m.s[y])[0];
    res.d[k] = gainStat(m, k, hasT(m, 'practice') ? 18 : 9, true);
  }
  if (a.team) addTeam(0.6);
  res.d.stress = addStress(m, a.stress);
  if (a.trust) { const t = addTrust(m, a.trust); if (t) res.d.trust = t; }
  if (a.fan) {
    const sv = a.fan.stat.reduce((t, k) => t + m.s[k], 0) / a.fan.stat.length;
    let fg = a.fan.base * (S.debuted ? Math.pow(1 + fameOf() / 15, 1.7) : 1) * Math.max(0.15, 1 - S.fans / 30000000) * clamp(sv / 250, 0.3, 2.5) * (0.8 + R() * 0.4);
    if (hasT(m, 'camera')) fg *= 1.25;
    if (hasT(m, 'stage') && a.promo) fg *= 1.3;
    if (hasT(m, 'abroad') && a.id === 'abroadpr') fg *= 1.4;
    if (S.promo > 0) fg *= 1.3;
    if (!S.debuted) fg *= 0.35;
    res.fans = addFans(fg); m.pop += Math.round(fg * 0.7);
    let inc = a.income(fameOf()) * (1 + S.fac.manager * 0.15);
    if (hasT(m, 'funny') && a.id === 'variety') inc *= 1.3;
    if (hasT(m, 'visual') && (a.id === 'cf' || a.id === 'photo')) inc *= 1.3;
    inc = Math.round(inc * (0.9 + R() * 0.2));
    if (inc) { addMoney(inc); res.money += inc; }
    if (a.promo) S.promoPts += (4 + sv / 60) * (hasT(m, 'stage') ? 1.3 : 1) * (m.track && m.track !== 'group' ? .85 : 1);
    if (a.solo && S.solo) { S.solo.pts += (4 + sv / 60) * (m.track === 'solo' ? 1.3 : 1); m.pop += Math.round(fg * .8); }
  }
  if (a.cat === 'rest') res.kind = 'rest';
  else if (m.stress >= 70) res.kind = 'tired';
  else if (R() < 0.25) res.kind = 'good';
  return res;
}
function lineFor(m, kind) { return pick(PERSONAS[m.persona].lines[kind]); }
function exprFor(kind) { return { good: 'shine', rest: 'happy', tired: 'tired', fail: 'sad', normal: 'normal' }[kind]; }
function moodExpr(m) { return m.stress >= 85 ? 'sad' : m.stress >= 65 ? 'tired' : m.trust >= 80 && m.stress < 30 ? 'happy' : 'normal'; }

// ---------- 앨범·차트 ----------
function songTitle() { return pick(SONG_WORDS1) + ' ' + pick(SONG_WORDS2); }
function makeAlbum(p) {
  const T = ALBUM_TYPES[p.atype];
  const recent = S.albums.slice(-2).filter(a => a.concept === p.concept).length;
  const fresh = 1 - recent * 0.1;
  let q = (conceptScore(p.concept) * 0.8 + S.teamwork * 1.5 + rint(0, 60) + S.nextAlbumBonus) * T.q * (1 + S.fac.studio * 0.15) * fresh;
  if (S.flags.fanConcept === p.concept) q *= 1.1;
  S.nextAlbumBonus = 0; S.flags.fanConcept = null;
  S.used = S.used || [];
  const main = SONGS[p.song] ? p.song : pickSongs(p.concept, 1)[0];
  const nB = { single: 0, mini: 3, full: 6 }[p.atype];
  S.used.push(main);
  const bs = pickSongs(p.concept, nB, true); S.used.push(...bs);
  const al = { title: SONGS[main].title, song: main, songs: [main, ...bs], concept: p.concept, atype: p.atype, q: Math.round(q), month: S.month, best: 99, sales: 0, views: 0 };
  al.views = Math.round((S.fans * (1.5 + R()) + 3000) * clamp(al.q / 300, .4, 4));
  S.albums.push(al); S.album = al; S.promo = 2; S.promoPts = 0;
  return al;
}
function genSong(c) {
  S.genSongs = S.genSongs || [];
  let t, g = 0; do { t = pick(SONG_WORDS1) + ' ' + pick(SONG_WORDS2); } while (Object.values(SONGS).some(s => s.title === t) && g++ < 200);
  const lines = SONG_BANK[c].map(x => x[1].split('/')).flat().sort(() => R() - .5).slice(0, 4);
  const s = { id: 'gen-' + S.genSongs.length, concept: c, title: t, lines };
  S.genSongs.push(s); SONGS[s.id] = s; return s;
}
function freeSongs(c) { const u = new Set(S.used || []); return Object.values(SONGS).filter(s => (!c || s.concept === c) && !u.has(s.id)); }
function pickSongs(c, n, mixed) {
  let pool = freeSongs(c); if (mixed || pool.length < n) pool = pool.concat(freeSongs().filter(s => s.concept !== c).sort(() => R() - .5));
  while (pool.length < n) pool.push(genSong(c));
  const out = []; for (const s of pool) { if (out.length >= n) break; if (!out.includes(s.id)) out.push(s.id); } return out;
}
function computeChart() {
  const al = S.album, first = S.promo === 2;
  const ours = al.q * (first ? 1 : 0.85) * 0.6 + fameOf() * 2 + S.promoPts + rint(-20, 20);
  const list = [{ name: S.group, song: al.title, p: ours, us: true }];
  RIVALS.forEach(r => { if (R() < 0.65) list.push({ name: r.name, song: songTitle(), p: r.base + S.month * r.growth + rint(-40, 40), color: r.color }); });
  while (list.length < 6) list.push({ name: pick(['솔로 가수 ', '밴드 ', '보이그룹 ']) + pick(['하람', '이든', '블루밍', '서리', '모노', '레이']), song: songTitle(), p: rint(60, 200) + S.month * 2 });
  list.sort((a, b) => b.p - a.p);
  const rank = list.findIndex(x => x.us) + 1;
  al.best = Math.min(al.best, rank);
  const T = ALBUM_TYPES[al.atype];
  const units = Math.round(S.fans * 0.1 * (0.5 + al.q / 1000) * T.sales * (rank === 1 ? 1.3 : rank <= 3 ? 1.1 : 1) * (first ? 1 : 0.4) + rint(100, 600));
  al.sales += units;
  const inc = Math.round(units * 0.6);
  addMoney(inc);
  const fg = addFans(fanUnit() * Math.max(0.3, (7 - rank) / 2) * clamp(al.q / 300, 0.5, 3));
  let win = false;
  if (rank === 1 && S.promoPts > 0) { win = true; S.wins++; S.yearScore += 30; addFans(fanUnit() * 3); S.members.forEach(m => addTrust(m, 4)); }
  S.yearScore += Math.max(0, (6 - rank) * 8);
  return { list: list.slice(0, 6), rank, units, inc, fg, win, first };
}

// ---------- 엔딩 ----------
function groupEnding() {
  const daesang = S.awards.filter(a => a.name === '대상').length;
  if (S.money < 0 && S.negMonths >= 3) return 'bankrupt';
  if (!S.debuted) return 'nodebut';
  if (S.members.length <= 1) return 'disband';
  if (S.hiatus) return 'apart';
  if (daesang >= 3 && S.fans >= 3000000) return 'legend';
  if (S.tours >= 3 && S.fans >= 2000000) return 'global';
  if (S.reunions >= 1 && S.fans >= 500000) return 'reunion';
  if (daesang >= 1 || S.fans >= 1000000) return 'national';
  if (S.members.reduce((t, m) => t + perf(m), 0) / S.members.length >= 550) return 'artist';
  if (S.wins >= 5) return 'miracle';
  if (S.teamwork >= 80) return 'longrun';
  return 'quiet';
}
function memberEndings(ms) {
  const taken = new Set(), res = {};
  [...ms].sort((a, b) => b.pop - a.pop).forEach(m => {
    const ok = MEMBER_ENDINGS.filter(e => e.cond(m));
    const e = ok.find(x => !taken.has(x.id) || x.id === 'ordinary') || ok[0];
    taken.add(e.id); res[m.id] = e.id;
  });
  return res;
}
function checkEnd() {
  if (S.freePlay) return S.money < 0 && S.negMonths >= 3 ? 'bankrupt' : null;
  if (S.money < 0 && S.negMonths >= 3) return 'bankrupt';
  if (!S.debuted && S.month >= 36) return 'nodebut';
  if (S.debuted && S.members.length <= 1) return 'disband';
  if (S.endMonth && S.month >= S.endMonth) return groupEnding();
  return null;
}

// ---------- 저장 ----------
const SAVE_KEY = 'twinkle_maker_save_';
function store() { try { return window.localStorage; } catch (e) { return null; } }
function saveGame(slot) {
  const ls = store(); if (!ls) return false;
  try { S.slot = slot; ls.setItem(SAVE_KEY + slot, JSON.stringify({ S, nextId, at: Date.now() })); return true; } catch (e) { return false; }
}
function loadGame(slot) {
  const ls = store(); if (!ls) return false;
  try { const d = JSON.parse(ls.getItem(SAVE_KEY + slot)); if (!d) return false; S = d.S; nextId = d.nextId; (S.genSongs || []).forEach(s => SONGS[s.id] = s); return true; } catch (e) { return false; }
}
function slotInfo(slot) {
  const ls = store(); if (!ls) return null;
  try { const d = JSON.parse(ls.getItem(SAVE_KEY + slot)); if (!d) return null; return d; } catch (e) { return null; }
}
function getEndings() { const ls = store(); try { return JSON.parse(ls.getItem('twinkle_maker_endings')) || {}; } catch (e) { return {}; } }
function recordEnding(id, kind) { const ls = store(); if (!ls) return; try { const e = getEndings(); e[kind + ':' + id] = (e[kind + ':' + id] || 0) + 1; ls.setItem('twinkle_maker_endings', JSON.stringify(e)); } catch (e) { } }
