// ===== 개인 진로 · 솔로 · 배우 · 예능 · 휴식기와 재결합 =====
const TRACKS = {
  group: { name: '그룹 활동 집중', desc: '그룹 무대에 집중합니다.' },
  solo: { name: '솔로 가수', desc: '솔로 앨범을 낼 수 있고, 보컬이 더 잘 늘어요.' },
  actor: { name: '배우', desc: '드라마·영화 주연 기회가 열리고, 연기가 더 잘 늘어요.' },
  variety: { name: '예능인', desc: '예능 고정과 MC 기회가 열리고, 예능감이 더 잘 늘어요.' }
};
const TRACK_STAT = { solo: 'vo', actor: 'ac', variety: 'va' };
const DREAMS = ['variety', 'actor', 'solo', 'solo']; // 그림 번호별 꿈
const DREAM_LINE = {
  variety: '사람들을 웃게 만드는 일이 제일 좋아요. 언젠가 예능 MC를 해 보고 싶어요.',
  actor: '노래 가사를 쓰다 보면 이야기 속 인물이 되고 싶어져요. 연기도 해 보고 싶어요.',
  solo: '언젠가 제 이름만 걸고 무대에 서 보고 싶어요.'
};
const DRAMA_TITLES = ['봄날의 편지', '달빛 약국', '너의 계절', '서울, 첫눈', '비밀의 정원 카페', '우리가 사랑한 여름', '두 번째 스무 살', '별이 지는 밤', '푸른 교복', '바람의 왕녀', '그해 우리는 빛났다', '시간을 걷는 소녀', '청춘 레시피', '마지막 무대', '하얀 거짓말'];
const FILM_TITLES = ['파란 기차', '밤의 해변', '소녀의 검', '안개 도시', '꽃잎 탐정', '첫 번째 이별', '은하수 아래서', '눈의 여왕', '나의 작은 무대', '열두 시의 신데렐라'];
const SHOW_TITLES = ['주말엔 놀자', '아이돌 식당', '시골 살이 한 달', '런닝 하우스', '오늘의 MC', '비밀 탐정단', '노래방 대작전', '전국 맛집 원정대', '엉뚱한 하루', '우리 집에 왜 왔니'];

function popFame(m) { return m.pop <= 0 ? 0 : clamp(Math.round(20 * Math.log10(1 + m.pop / 100)), 0, 100); }
function initCareer(m) { m.track = m.track || 'group'; m.awards = m.awards || []; m.soloAlbums = m.soloAlbums || []; m.soloWins = m.soloWins || 0; m.works = m.works || []; m.actY = m.actY || 0; m.entY = m.entY || 0; }
function setTrack(m, t) {
  initCareer(m);
  if (m.track === t) return '';
  m.track = t;
  const dream = DREAMS[ph(m)];
  if (t === dream) { addTrust(m, 10); addStress(m, -10); return `${J(m.name, '은', '는')} 눈을 반짝였다. "꿈꾸던 길이에요. 꼭 해낼게요!" (신뢰 +10)`; }
  if (t === 'group') { addTeam(3); return `${J(m.name, '은', '는')} 다시 그룹 활동에 집중한다. (팀워크 +3)`; }
  addTrust(m, -2); return `${J(m.name, '은', '는')} 조금 낯설어하면서도 해 보겠다고 했다.`;
}
// 개인 프로젝트
const IPROJ = {
  soloalbum: { name: '솔로 앨범', cost: 2000, desc: '타이틀곡을 골라 솔로로 데뷔합니다. 두 달 동안 솔로 활동을 합니다.', req: m => !S.debuted ? '데뷔 후' : S.solo ? '다른 솔로 활동 중' : m.s.vo < (m.track === 'solo' ? 160 : 260) ? `보컬 ${m.track === 'solo' ? 160 : 260} 이상` : null },
  drama: { name: '드라마 주연', cost: 500, busy: 1, desc: '한 달 내내 촬영합니다. 시청률에 따라 인기와 수입이 달라져요.', req: m => !S.debuted ? '데뷔 후' : m.s.ac < (m.track === 'actor' ? 150 : 260) ? `연기 ${m.track === 'actor' ? 150 : 260} 이상` : null },
  film: { name: '영화 주연', cost: 800, busy: 1, desc: '배우 진로 전용. 흥행하면 큰 수입과 연기상 기회.', req: m => m.track !== 'actor' ? '배우 진로' : m.s.ac < 320 ? '연기 320 이상' : null },
  show: { name: '예능 고정 출연', cost: 300, busy: 1, desc: '한 달 동안 예능 촬영. 예능감이 좋을수록 화제가 됩니다.', req: m => !S.debuted ? '데뷔 후' : m.s.va < (m.track === 'variety' ? 150 : 260) ? `예능감 ${m.track === 'variety' ? 150 : 260} 이상` : null },
  mc: { name: '예능 메인 MC', cost: 500, busy: 1, desc: '예능인 진로 전용. 연예대상을 노릴 수 있어요.', req: m => m.track !== 'variety' ? '예능인 진로' : m.s.va < 320 ? '예능감 320 이상' : null },
  fanmeet: { name: '개인 팬미팅', cost: 300, desc: '개인 팬과 만납니다. 신뢰와 개인 인기가 올라요.', req: m => !S.debuted ? '데뷔 후' : m.pop < 20000 ? '개인 팬 2만 이상' : null }
};
function iprojName(p) { const m = S.members.find(x => x.id === p.mid); return `${m ? esc(m.name) : ''} ${IPROJ[p.type].name}${p.song ? ` ‘${esc(SONGS[p.song].title)}’` : ''}`; }
function busyAct(m) { const p = S.iproj; if (!p || p.mid !== m.id || !IPROJ[p.type].busy) return null; return p.type === 'show' || p.type === 'mc' ? 'shootv' : 'shoota'; }
// 촬영 활동
ACTS.push({ id: 'shoota', name: '드라마·영화 촬영', sym: '❖', cat: 'work', cost: 0, stress: 12, gain: { ac: 9, ex: 3 }, when: 'post', req: () => '개인 프로젝트 전용' });
ACTS.push({ id: 'shootv', name: '예능 촬영', sym: '☺', cat: 'work', cost: 0, stress: 10, gain: { va: 9, me: 2 }, when: 'post', req: () => '개인 프로젝트 전용' });
ACTS.push({ id: 'solostage', name: '솔로 무대', sym: '✦', cat: 'work', cost: 0, stress: 12, gain: { vo: 4, ex: 4 }, fan: { base: 500, rate: 0, stat: ['vo', 'ex'] }, income: () => 10, when: 'post', solo: 1, req: (S, m) => S.solo && S.solo.mid === m.id && S.solo.promo > 0 ? null : '본인 솔로 활동 기간에만' });
ACT.shoota = ACTS.find(a => a.id === 'shoota'); ACT.shootv = ACTS.find(a => a.id === 'shootv'); ACT.solostage = ACTS.find(a => a.id === 'solostage');

function makeSolo(p) {
  const m = S.members.find(x => x.id === p.mid); if (!m) return null;
  initCareer(m);
  S.used = S.used || []; S.used.push(p.song);
  const q = Math.round(((m.s.vo * .45 + m.s.ex * .35 + m.s.vi * .2) * .9 + rint(0, 60) + (m.track === 'solo' ? 60 : 0)) * (1 + S.fac.studio * .15));
  const al = { title: SONGS[p.song].title, song: p.song, songs: [p.song], concept: p.concept, q, month: S.month, best: 99, sales: 0, mid: m.id, solo: 1, views: Math.round((m.pop * 2 + S.fans * .5 + 2000) * clamp(q / 300, .4, 4)) };
  m.soloAlbums.push(al); S.soloAlbums = S.soloAlbums || []; S.soloAlbums.push(al);
  S.solo = { mid: m.id, al, promo: 2, pts: 0 };
  return { m, al };
}
function soloChart() {
  const sl = S.solo, m = S.members.find(x => x.id === sl.mid);
  if (!m) { S.solo = null; return null; }
  const first = sl.promo === 2;
  const ours = sl.al.q * (first ? 1 : .85) * .6 + popFame(m) * 2.2 + sl.pts + rint(-20, 20);
  const names = ['하람', '이든', '서리', '모노', '레이', '윤슬', '다올', '주원', '아델', '시온'];
  const list = [{ name: m.name, song: sl.al.title, p: ours, us: true }];
  for (let i = 0; i < 5; i++) list.push({ name: '솔로 가수 ' + names[(S.month + i * 3) % names.length], song: songTitle(), p: 140 + S.month * 6.5 + rint(-60, 60) });
  list.sort((a, b) => b.p - a.p);
  const rank = list.findIndex(x => x.us) + 1;
  sl.al.best = Math.min(sl.al.best, rank);
  const units = Math.round((m.pop * .3 + S.fans * .03) * (0.5 + sl.al.q / 1000) * (first ? 1 : .4) + rint(100, 400));
  sl.al.sales += units; const inc = Math.round(units * .6); addMoney(inc);
  const pg = Math.round(fanUnit() * Math.max(.3, (7 - rank) / 2)); m.pop += pg; addFans(pg * .3);
  let win = false; if (rank === 1 && sl.pts > 0) { win = true; m.soloWins++; m.pop += fanUnit() * 2; addTrust(m, 5); addAff(m, 3); }
  sl.promo--; sl.pts = 0; if (sl.promo <= 0) S.solo = null;
  return { m, list, rank, units, inc, pg, win, al: sl.al };
}
function doIproj(p) {
  const m = S.members.find(x => x.id === p.mid); if (!m) return null;
  initCareer(m);
  const fm = popFame(m);
  if (p.type === 'drama' || p.type === 'film') {
    const isF = p.type === 'film';
    const title = pick(isF ? FILM_TITLES : DRAMA_TITLES);
    const score = m.s.ac / (isF ? 30 : 35) + m.s.vi / 80 + fm / 8 + rint(-3, 5) + (m.track === 'actor' ? 3 : 0);
    const pct = clamp(Math.round(score), 1, isF ? 60 : 38);
    const inc = Math.round((isF ? 2500 : 1000) + pct * (isF ? 300 : 200));
    addMoney(inc); const pg = Math.round(pct * 2500 * (1 + fm / 50)); m.pop += pg; addFans(pg * .25);
    m.actY += pct * (isF ? 1.4 : 1); m.works.push({ kind: isF ? '영화' : '드라마', title, val: pct, month: S.month });
    addStress(m, 10);
    return { m, kind: isF ? '영화' : '드라마', title, txt: isF ? `관객 ${(pct * 18).toLocaleString()}만 명` : `최고 시청률 ${pct}%`, good: pct >= (isF ? 25 : 15), inc, pg };
  }
  if (p.type === 'show' || p.type === 'mc') {
    const isM = p.type === 'mc';
    const title = pick(SHOW_TITLES);
    const pct = clamp(Math.round(m.s.va / 35 + m.s.ch / 90 + fm / 9 + rint(-3, 5) + (m.track === 'variety' ? 3 : 0) + (isM ? 3 : 0)), 1, 30);
    const inc = Math.round((isM ? 1200 : 600) + pct * 150); addMoney(inc);
    const pg = Math.round(pct * 2200 * (1 + fm / 50)); m.pop += pg; addFans(pg * .25);
    m.entY += pct * (isM ? 1.5 : 1); m.works.push({ kind: isM ? 'MC' : '예능', title, val: pct, month: S.month });
    addStress(m, 6);
    return { m, kind: isM ? '예능 MC' : '예능', title, txt: `시청률 ${pct}%`, good: pct >= 12, inc, pg };
  }
  if (p.type === 'fanmeet') {
    const pg = Math.round(fanUnit() * 1.5 + m.pop * .05); m.pop += pg; addTrust(m, 6); addStress(m, -10);
    const inc = Math.round(m.pop / 40); addMoney(inc);
    return { m, kind: '팬미팅', title: `${m.name} 단독 팬미팅`, txt: `객석 ${Math.min(20000, Math.round(m.pop / 20)).toLocaleString()}석 매진`, good: true, inc, pg };
  }
  return null;
}
// 연말 개인 시상식
function personalAwards() {
  const out = [];
  S.members.forEach(m => {
    initCareer(m);
    const yr = yearOf(S.month);
    const hasA = n => m.awards.some(a => a.name === n);
    if (m.actY >= 80) out.push([m, '연기대상 대상']);
    else if (m.actY >= 40) out.push([m, '연기대상 최우수상']);
    else if (m.actY >= 15 && !m.awards.some(a => a.name.startsWith('연기대상'))) out.push([m, '연기대상 신인상']);
    if (m.entY >= 75) out.push([m, '연예대상 대상']);
    else if (m.entY >= 38) out.push([m, '연예대상 최우수상']);
    else if (m.entY >= 14 && !m.awards.some(a => a.name.startsWith('연예대상'))) out.push([m, '연예대상 신인상']);
    if (m.soloAlbums.some(a => yearOf(a.month) === yr && a.best === 1)) out.push([m, '솔로 가수상']);
    m.actY = 0; m.entY = 0;
  });
  out.forEach(([m, n]) => { m.awards.push({ year: yearOf(S.month), name: n }); m.pop += fanUnit() * 2; addTrust(m, 4); });
  return out;
}
// 휴식기·재결합
function hiatusMonths() { return S.hiatus ? S.month - S.hiatus.start : 0; }
