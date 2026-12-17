// ===== 화면 =====
{
const app = document.getElementById('app');
const UI = { pool: [], picked: [], rerolls: 2, mode: 'new', tab: 'project', slotPick: 1, len: 15 };
let Q = [];
const A = {}; // 버튼 동작
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = A[el.dataset.a];
  if (f) f(el.dataset.v, el);
});
function show(h) { app.innerHTML = h; window.scrollTo(0, 0); }
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
function modal(h) { closeModal(); const d = document.createElement('div'); d.className = 'modal'; d.id = 'modal'; d.innerHTML = `<div class="panel">${h}</div>`; d.addEventListener('click', e => { if (e.target === d) closeModal(); }); document.body.appendChild(d); }
function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); }
A.close = closeModal;
function next() { const f = Q.shift(); if (f) f(); }
A.next = next;
const por = (m, o = {}) => ART.portrait(m.look, Object.assign({ stage: S && S.debuted }, o));
const delta = (k, v) => { if (!v) return ''; const up = k === 'stress' ? v < 0 : v > 0; return `<span class="chip ${up ? 'up' : 'dn'}">${STAT_NAME[k] || k} ${v > 0 ? '+' : ''}${v}</span>`; };

function positions() {
  const ms = S.members, tags = {};
  ms.forEach(m => tags[m.id] = []);
  if (!ms.length) return tags;
  const top = k => [...ms].sort((a, b) => b.s[k] - a.s[k])[0];
  if (S.leader && tags[S.leader]) tags[S.leader].push('리더');
  tags[top('vo').id].push('메인보컬'); tags[top('da').id].push('메인댄서'); tags[top('ra').id].push('메인래퍼'); tags[top('vi').id].push('비주얼');
  const c = S.debuted ? [...ms].sort((a, b) => b.pop - a.pop)[0] : top('ch');
  tags[c.id].push('센터');
  ms.forEach(m => { if (tags[m.id].length === 0) tags[m.id].push(m.age === Math.min(...ms.map(x => x.age)) ? '막내' : '서브보컬'); });
  return tags;
}
function topBar() {
  const st = !S.debuted ? '연습생' : S.hiatus ? `휴식기 ${hiatusMonths()}개월째` : S.promo > 0 ? `활동기 · ${esc(S.album.title)}` : `데뷔 ${Math.floor((S.month - S.debutMonth) / 12) + 1}년차`;
  return `<div class="top">
<div class="tb1"><button class="boss sm" data-a="bossinfo" aria-label="대표 정보"><img src="img/boss.jpg" alt=""></button><div><small>${esc(S.company)}</small><b>${esc(S.group || '이름 없는 그룹')}</b><small>${st}</small></div></div>
<div><small>날짜</small><b>${dateStr(S.month)}</b><small>${S.freePlay || !S.endMonth ? '끝없이 플레이' : `엔딩까지 ${Math.max(0, S.endMonth - S.month)}개월`}</small></div>
<div><small>회사 자금</small><b style="${S.money < 0 ? 'color:#fff3a0' : ''}">${fmtMoney(S.money)}</b><small>${S.loan ? '대출 ' + fmtMoney(S.loan) : '대출 없음'}</small></div>
<div><small>팬</small><b>${fmtFans(S.fans)}명</b><small>인지도 ${fameOf()} · 팀워크 ${Math.round(S.teamwork)}</small></div></div>`;
}

// ---------- 타이틀 ----------
function titleScreen() {
  const ls = [0, 1, 2, 3].map(() => ART.randomLook(R));
  const sl = [1, 2, 3].map(i => slotInfo(i));
  show(`<div class="panel" style="text-align:center;padding:24px 16px">
<div class="mute jua" style="font-size:18px;color:var(--lav)">걸그룹 육성 시뮬레이션</div>
<div class="title-logo">트윙클 메이커</div>
<p style="margin:8px auto 16px;max-width:560px">작은 기획사의 대표이자 제작자가 되어 오디션으로 뽑은 연습생 네 명을 10년 동안 키워 보세요. 무대 위에서 빛날지, 조용히 흩어질지는 대표님의 손에 달렸습니다.</p>
<div class="stage" style="max-width:880px;margin:0 auto 18px">${ART.PHOTOS.map((p, i) => `<div>${ART.portrait({ photo: i }, { expr: i % 2 ? 'normal' : 'shine' })}</div>`).join('')}</div>
<div class="row" style="justify-content:center"><button class="btn p" data-a="newgame">새로 시작</button><button class="btn" data-a="gallery">엔딩 도감</button></div>
<h3 style="margin-top:22px">이어 하기</h3>
<div class="row" style="justify-content:center;margin-top:8px">${sl.map((d, i) => d ? `<button class="btn" data-a="load" data-v="${i + 1}">${i + 1}번 · ${esc(d.S.group || d.S.company)} · ${dateStr(d.S.month)}</button>` : `<button class="btn" disabled>${i + 1}번 · 비어 있음</button>`).join('')}</div>
${store() ? '' : '<p class="mute">이 브라우저에서는 저장이 되지 않을 수 있어요.</p>'}
</div>`);
}
A.title = titleScreen;
A.load = v => { if (loadGame(+v)) { toast('불러왔습니다'); mainScreen(); } else toast('불러오지 못했어요'); };
A.newgame = () => setupScreen();
function setupScreen() {
  show(`<div class="panel" style="max-width:560px;margin:0 auto">
<span class="ribbon">회사 설립</span>
<div class="bossrow"><div class="boss lg"><img src="img/boss.jpg" alt=""></div><p>오늘부터 기획사 대표이자 제작자입니다. 회사 이름과 대표님 이름을 정해 주세요.</p></div>
<label class="jua">기획사 이름</label><input type="text" id="co" maxlength="14" value="별빛 엔터테인먼트">
<label class="jua" style="display:block;margin-top:10px">대표님 이름</label><input type="text" id="boss" maxlength="8" value="김대표">
<label class="jua" style="display:block;margin-top:10px">플레이 기간</label>
<div class="row" id="lens">${[[10, '10년'], [15, '15년'], [20, '20년'], [0, '끝없이']].map(([v, n]) => `<button class="btn sm ${UI.len === v ? 'p' : ''}" data-a="lenpick" data-v="${v}">${n}</button>`).join('')}</div>
<p class="mute" style="margin:4px 0 0">${UI.len ? `${UI.len}년이 지나면 엔딩을 봅니다. 한 번 끝까지 하는 데 대략 ${Math.round(UI.len * 0.4)}~${Math.round(UI.len * 0.6)}시간 걸려요.` : '정해진 엔딩 없이 계속합니다. 데뷔 5년 뒤부터 메뉴에서 원할 때 은퇴하고 엔딩을 볼 수 있어요.'}</p>
<label class="jua" style="display:block;margin-top:10px">저장 칸</label>
<div class="row" id="slots">${[1, 2, 3].map(i => `<button class="btn sm ${i === UI.slotPick ? 'p' : ''}" data-a="slotpick" data-v="${i}">${i}번 ${slotInfo(i) ? '(덮어쓰기)' : ''}</button>`).join('')}</div>
<p class="mute">시작 자금 1억 원. 연습생 생활비와 레슨비가 매달 나갑니다. 3년 안에 데뷔하지 못하면 게임이 끝납니다.</p>
<div class="row"><button class="btn" data-a="title">뒤로</button><button class="btn p" data-a="setupok">오디션 열기</button></div></div>`);
}
A.lenpick = v => { UI.len = +v; const co = document.getElementById('co').value, b = document.getElementById('boss').value; setupScreen(); document.getElementById('co').value = co; document.getElementById('boss').value = b; };
A.slotpick = v => { UI.slotPick = +v; const co = document.getElementById('co').value, b = document.getElementById('boss').value; setupScreen(); document.getElementById('co').value = co; document.getElementById('boss').value = b; };
A.setupok = () => {
  const co = document.getElementById('co').value.trim() || '별빛 엔터테인먼트', b = document.getElementById('boss').value.trim() || '김대표';
  newGame(co, b, UI.len); S.slot = UI.slotPick;
  UI.mode = 'new'; UI.rerolls = 3; UI.pool = genPool(4); UI.picked = UI.pool.map(c => c.id);
  auditionScreen();
};

// ---------- 오디션 ----------
function candCard(c) {
  const on = UI.picked.includes(c.id);
  const gs = [['vo', '보컬'], ['da', '댄스'], ['ra', '랩'], ['ex', '표현'], ['vi', '비주얼'], ['ch', '매력'], ['va', '예능'], ['ac', '연기']];
  return `<div class="card cand ${on ? 'on' : ''}" data-a="cand" data-v="${c.id}" tabindex="0" role="button" aria-pressed="${on}">
<span class="chk">선택</span>${ART.portrait(c.look, { expr: on ? 'shine' : 'normal' })}
<div class="info"><div class="nm">${esc(c.name)} <small class="mute">${c.age}세</small></div>
<div class="mute">${esc(c.home)} · ${PERSONAS[c.persona].name}</div>
<div class="tags">${c.traits.map(t => `<span class="tag l" title="${TRAITS[t].desc}">${TRAITS[t].name}</span>`).join('')}<span class="tag">특기 ${STAT_NAME[c.spec]}</span></div>
<div class="gr">${gs.map(([k, n]) => `<span>${n} <b>${grade(c.s[k])}</b></span>`).join('')}</div>
<div style="margin-top:6px;font-size:14px">잠재력 <span style="color:var(--gold);letter-spacing:1px">${'★'.repeat(potential(c))}${'☆'.repeat(5 - potential(c))}</span></div></div></div>`;
}
function genPool(n) {
  const out = [], used = new Set((S ? S.members : []).map(m => m.name.slice(1)));
  const inUse = new Set((S ? S.members : []).map(m => m.look.photo));
  let free = ART.PHOTOS.map((_, i) => i).filter(i => !inUse.has(i));
  if (!free.length) free = ART.PHOTOS.map((_, i) => i);
  free.sort(() => R() - 0.5);
  let g = 0;
  while (out.length < n && g++ < 500) { const c = genCandidate(); if (used.has(c.name.slice(1))) continue; used.add(c.name.slice(1)); c.look.photo = free[out.length % free.length]; c.persona = CHAR[c.look.photo % 4].persona; out.push(c); }
  return out;
}
function need() { return UI.mode === 'new' ? 4 : Math.min(4 - S.members.length, 1); }
function auditionScreen() {
  const n = need();
  show(`${UI.mode === 'add' ? topBar() : ''}<div class="hd"><div><span class="ribbon">${UI.mode === 'new' ? '창립 오디션' : '추가 오디션'}</span>
<p style="margin:6px 0 0">${UI.mode === 'new' ? '오디션을 통과한 연습생 네 명입니다. 프로필이 마음에 들지 않으면 다시 오디션을 열 수 있어요. 이름, 성격, 특기, 잠재력이 새로 정해집니다.' : `지원자 중 ${n}명을 뽑아 주세요.`}</p></div>
<div class="row"><span class="jua" style="font-size:20px">${UI.picked.length} / ${n}</span>
${UI.mode === 'new' ? `<button class="btn" data-a="reroll" ${UI.rerolls ? '' : 'disabled'}>다시 오디션 (${UI.rerolls})</button>` : ''}
<button class="btn p" data-a="audok" ${UI.picked.length === n ? '' : 'disabled'}>합격 발표</button></div></div>
<div class="grid4">${UI.pool.map(candCard).join('')}</div>`);
}
A.cand = v => { if (UI.mode === 'new') return; v = +v; const i = UI.picked.indexOf(v); if (i >= 0) UI.picked.splice(i, 1); else if (UI.picked.length < need()) UI.picked.push(v); else { UI.picked.shift(); UI.picked.push(v); } const y = window.scrollY; auditionScreen(); window.scrollTo(0, y); };
A.reroll = () => { UI.rerolls--; UI.pool = genPool(4); UI.picked = UI.pool.map(c => c.id); auditionScreen(); };
A.audok = () => {
  const ms = UI.pool.filter(c => UI.picked.includes(c.id));
  ms.forEach(m => { m.joined = S.month; S.members.push(m); });
  if (UI.mode === 'new') namingScreen();
  else { toast(`${ms.map(m => m.name).join(', ')} 합류!`); next(); }
};
function namingScreen() {
  show(`<div class="panel" style="max-width:760px;margin:0 auto"><span class="ribbon">그룹 결성</span>
<div class="stage" style="margin:12px 0">${S.members.map(m => `<div>${por(m, { expr: 'happy' })}</div>`).join('')}</div>
<p>${S.members.map(m => esc(m.name)).join(', ')}. 네 사람이 한 팀이 되었습니다. 그룹 이름과 리더를 정해 주세요.</p>
<label class="jua">그룹 이름</label><input type="text" id="gname" maxlength="16" value="${esc(pick(GROUP_NAME_IDEAS))}">
<div class="row" style="margin-top:6px">${[0, 1, 2, 3, 4].map(() => pick(GROUP_NAME_IDEAS)).filter((v, i, a) => a.indexOf(v) === i).map(n => `<button class="btn sm" data-a="gn" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>
<label class="jua" style="display:block;margin-top:12px">리더</label>
<div class="row">${S.members.map((m, i) => `<button class="btn sm ${i === 0 ? 'p' : ''}" data-a="ldr" data-v="${m.id}">${esc(m.name)}</button>`).join('')}</div>
<div class="row" style="margin-top:16px"><button class="btn p" data-a="nameok">결성!</button></div></div>`);
  S.leader = S.members[0].id;
}
A.gn = v => { document.getElementById('gname').value = v; };
A.ldr = (v, el) => { S.leader = +v; el.parentNode.querySelectorAll('.btn').forEach(b => b.classList.toggle('p', b === el)); };
A.nameok = () => {
  S.group = document.getElementById('gname').value.trim() || 'STELLA';
  const ld = S.members.find(m => m.id === S.leader);
  if (hasT(ld, 'leader')) addTeam(5);
  saveGame(S.slot);
  show(`<div class="panel" style="max-width:640px;margin:0 auto;text-align:center"><div class="big sparkle">✦ ${esc(S.group)} ✦</div>
<p>“${esc(S.boss)} 대표님, 잘 부탁드립니다!” 네 명의 목소리가 작은 연습실을 울렸습니다.</p>
<p class="mute">매달 멤버마다 상순·중순·하순 일정을 짜 주세요. 레슨으로 실력을 키우고, 지치면 쉬게 하고, 준비가 되면 회사 경영에서 데뷔를 결정하세요.</p>
<button class="btn p" data-a="main">시작하기</button></div>`);
};

// ---------- 메인 ----------
function mainScreen() {
  closeModal();
  if (S && !S.ended) saveGame(S.slot || 1);
  const tags = positions();
  const notes = [];
  if (S.money < 0) notes.push(`<div class="note w">회사 자금이 마이너스입니다. 석 달 연속 마이너스면 파산합니다. (현재 ${S.negMonths}개월째)</div>`);
  if (S.project) notes.push(`<div class="note">이번 달 프로젝트: <b>${projName(S.project)}</b></div>`);
  if (!S.debuted && S.month >= 5) notes.push(`<div class="note">데뷔 준비가 되면 <b>회사 경영 → 이번 달 프로젝트</b>에서 데뷔를 정할 수 있어요. ${S.month >= 24 ? `<b>데뷔 마감까지 ${36 - S.month}개월!</b>` : ''}</div>`);
  if (S.debuted && S.promo === 0 && !S.project) notes.push(`<div class="note">활동 공백기입니다. 새 앨범, 콘서트, 투어를 계획해 보세요.</div>`);
  if (S.promo > 0) notes.push(`<div class="note">‘${esc(S.album.title)}’ 활동 중 (${S.promo}개월 남음). 음악방송 일정을 넣으면 순위가 오릅니다.</div>`);
  if (S.members.length < 4) notes.push(`<div class="note">멤버가 ${S.members.length}명입니다. 회사 경영에서 추가 오디션을 열 수 있어요.</div>`);
  show(`${topBar()}
<div class="grid4">${S.members.map(m => `<div class="card" data-a="member" data-v="${m.id}" role="button" tabindex="0">
${por(m, { expr: moodExpr(m) })}
<div class="info"><div class="nm">${esc(m.name)} <small class="mute">${m.age}세</small></div>
<div class="tags">${tags[m.id].map(t => `<span class="tag ${t === '리더' || t === '센터' ? 'l' : ''}">${t}</span>`).join('')}</div>
<div class="lbl"><span>스트레스</span><span>${m.stress}</span></div><div class="bar st"><i style="width:${m.stress}%"></i></div>
<div class="lbl"><span>신뢰</span><span>${m.trust}</span></div><div class="bar"><i style="width:${m.trust}%"></i></div>
<div class="lbl"><span>${m.lover ? '♥ ' : ''}호감도 · ${LOVE_STAGE(m)}</span><span>${m.aff}</span></div><div class="bar love"><i style="width:${m.aff}%"></i></div>
${m.restLock ? '<div class="tag l">이번 달 휴식</div>' : ''}</div></div>`).join('')}</div>
${notes.join('')}
<div class="cmds"><button class="btn p" data-a="sched">이번 달 일정 짜기</button><button class="btn" data-a="company">회사 경영</button><button class="btn" data-a="quests">퀘스트 ${questCount()}</button><button class="btn" data-a="records">음반·기록</button><button class="btn" data-a="sys">저장·메뉴</button></div>`);
}
A.main = mainScreen;
A.bossinfo = () => modal(`<div class="ev"><div class="pic"><img src="img/boss.jpg" alt="" style="display:block;width:100%"></div><div><span class="ribbon">대표 · 제작자</span><h2 style="margin-top:8px">${esc(S.boss)}</h2><p class="mute">${esc(S.company)}</p>
<p>${dateStr(S.month)} · 소속 그룹 ${esc(S.group)} · 멤버 ${S.members.length}명</p><p>앨범 ${S.albums.length}장 제작 · 음악방송 1위 ${S.wins}회 · 수상 ${S.awards.length}개</p><button class="btn" data-a="close">닫기</button></div></div>`);

// ---------- 멤버 정보 ----------
A.settrack = v => { const [mid, t] = v.split(':'); const m = S.members.find(x => x.id === +mid); if (!m) return; const r = setTrack(m, t); if (r) toast(r.replace(/<[^>]+>/g, '').slice(0, 60)); A.member(mid); };
A.member = v => {
  const m = S.members.find(x => x.id === +v); if (!m) return;
  const tg = t => t >= 1.3 ? 'S' : t >= 1.1 ? 'A' : t >= 0.9 ? 'B' : t >= 0.75 ? 'C' : 'D';
  modal(`<div class="ev"><div class="pic">${por(m, { expr: moodExpr(m) })}</div><div>
<h2>${esc(m.name)}</h2><div class="mute">${m.age}세 · ${esc(m.home)} 출신 · ${m.bMonth}월생 · 성격 ${PERSONAS[m.persona].name} · ${dateStr(m.joined)} 합류</div>
<div class="tags" style="justify-content:flex-start">${m.traits.map(t => `<span class="tag l">${TRAITS[t].name}: ${TRAITS[t].desc}</span>`).join('')}</div>
<div class="row" style="gap:16px;margin:6px 0"><span>스트레스 <b>${m.stress}</b></span><span>신뢰 <b>${m.trust}</b></span><span>개인 팬 <b>${fmtFans(m.pop)}</b></span></div>
<div class="note" style="margin-top:6px">${m.lover ? '♥ ' : ''}<b>${LOVE_STAGE(m)}</b> · 호감도 ${m.aff} · ${CHAR[ph(m)].tag}<br><span class="mute">이야기 ${Math.min(m.story || 0, 6)} / 6${(m.story || 0) < 6 ? ` · 다음 이야기는 호감도 ${LOVE_STEPS[m.story || 0]}${STORIES[ph(m)][m.story || 0].lover && !m.lover ? ' (연인이 된 뒤)' : ''}` : ' · 모든 이야기를 보았어요'}</span></div></div></div>
<div class="statg" style="margin-top:12px">${STATS.map(([k, n]) => `<div><div class="lbl"><span>${n} <small class="mute">성장 ${tg(m.tal[k])}</small></span><span>${m.s[k]}</span></div><div class="bar"><i style="width:${m.s[k] / 10}%"></i></div></div>`).join('')}</div>
<p class="mute">능력치 최대 999. ‘성장’은 같은 레슨을 받았을 때 얼마나 빨리 느는지를 뜻합니다.</p>
${(() => { initCareer(m); return `<h3 style="margin-top:8px">진로</h3><p class="mute" style="margin:2px 0 6px">꿈: “${DREAM_LINE[DREAMS[ph(m)]]}”</p>
<div class="row">${Object.entries(TRACKS).map(([k, t]) => `<button class="btn sm ${m.track === k ? 'p' : ''}" data-a="settrack" data-v="${m.id}:${k}" ${!S.debuted && k !== 'group' ? 'disabled' : ''} title="${t.desc}">${t.name}</button>`).join('')}</div>
<p class="mute">${TRACKS[m.track].desc}${!S.debuted ? ' 진로는 데뷔 후에 정할 수 있어요.' : ' 개인 진로를 걷는 멤버가 많을수록 팀워크가 조금씩 줄어요.'}</p>
${m.awards.length || m.works.length || m.soloAlbums.length ? `<p>${m.soloAlbums.length ? `솔로 앨범 ${m.soloAlbums.length}장 (1위 ${m.soloWins}회) · ` : ''}${m.works.map(w => `${w.kind} ‘${esc(w.title)}’`).slice(-4).join(' · ')}</p><p>${m.awards.map(a => `🏆 ${a.year}년차 ${a.name}`).join(' · ')}</p>` : ''}`; })()}
<div class="row"><button class="btn" data-a="close">닫기</button></div>`);
};

// ---------- 일정 ----------
const PERIODS = ['상순', '중순', '하순'];
function validAct(id, m) { const a = ACT[id]; return a && (!actAvailable(a, m) || (busyAct(m) === id)); }
function prepSchedule() {
  S.members.forEach(m => {
    let s = S.schedule[m.id] || ['vocal', 'dance', 'rest'];
    s = s.map(id => validAct(id, m) ? id : 'rest');
    if (m.restLock) s = ['rest', 'rest', 'rest'];
    const ba = busyAct(m); if (ba) s = [ba, ba, ba];
    S.schedule[m.id] = s;
  });
}
function bossPlanHTML() {
  const p = S.bossPlan || {};
  return `<div class="bossplan"><div class="bossrow"><div class="boss md"><img src="img/boss.jpg" alt=""></div><div><div class="jua" style="font-size:18px">대표 일정 <span class="mute" style="font-family:inherit;font-size:14px">한 달에 한 명과 시간을 보낼 수 있어요</span></div>
<div class="row" style="margin-top:6px">${S.members.map(m => `<button class="btn sm ${p.mid === m.id ? 'p' : ''}" data-a="bpm" data-v="${m.id}">${m.lover ? '♥ ' : ''}${esc(m.name)} <small>${m.aff}</small></button>`).join('')}<button class="btn sm ${!p.mid ? 'p' : ''}" data-a="bpm" data-v="0">안 함</button></div>
${p.mid ? `<div class="row" style="margin-top:6px">${Object.entries(BOSS_ACTS).map(([k, a]) => { const m = S.members.find(x => x.id === p.mid); const dis = a.lover && !(m && m.lover); return `<button class="btn sm ${p.type === k ? 'g' : ''}" data-a="bpt" data-v="${k}" ${dis ? 'disabled' : ''}>${a.name}${a.cost ? ' ' + a.cost + '만' : ''}</button>`; }).join('')}</div>` : ''}</div></div></div>`;
}
A.bpm = v => { v = +v; S.bossPlan = v ? { mid: v, type: (S.members.find(m => m.id === v) || {}).lover ? 'date' : 'meal' } : null; const y = window.scrollY; schedScreen(); window.scrollTo(0, y); };
A.bpt = v => { if (S.bossPlan) S.bossPlan.type = v; const y = window.scrollY; schedScreen(); window.scrollTo(0, y); };
function bossScreen() {
  const r = doBossTime(); if (!r) return next();
  show(`${topBar()}<div class="panel"><div class="ev"><div class="pic">${por(r.m, { expr: 'happy' })}</div><div>
<div class="bossrow"><div class="boss md"><img src="img/boss.jpg" alt=""></div><span class="ribbon">대표 일정 · ${r.a.name}</span></div>
<p style="font-size:17px">${J(S.boss, '과', '와')} ${nm(r.m)}의 ${r.a.name}.</p><div class="bubble" style="margin:8px 0">${esc(r.line)}</div>
<p><span class="chip up">호감도 +${r.da}</span><span class="chip up">신뢰 +${r.a.trust}</span><span class="chip up">스트레스 ${r.a.stress}</span></p>${r.risk ? `<p class="mute">${r.risk}</p>` : ''}
<button class="btn p" data-a="next">계속</button></div></div></div>`);
}
function schedCost() { let c = 0; S.members.forEach(m => S.schedule[m.id].forEach(id => c += ACT[id].cost)); return c; }
function fixedCost() { return (S.iproj ? IPROJ[S.iproj.type].cost : 0) + (S.bossPlan ? BOSS_ACTS[S.bossPlan.type].cost : 0) +  S.members.length * 60 + S.fac.manager * 100 + Math.round(S.loan * 0.01) + (S.dog ? 10 : 0); }
A.sched = () => { prepSchedule(); schedScreen(); };
function schedScreen() {
  const tour = S.project && S.project.type === 'tour';
  const pc = S.project ? projCost(S.project) : 0;
  show(`${topBar()}<div class="panel"><div class="hd"><div><span class="ribbon">${monOf(S.month)}월 일정</span>
<p class="mute" style="margin:6px 0 0">칸을 눌러 활동을 고르세요. 스트레스가 85를 넘으면 일정을 빼먹기 시작합니다.</p></div>
<div class="row"><button class="btn sm" data-a="copyall">첫 멤버 일정 모두에게</button><button class="btn sm" data-a="allrest">전원 휴식</button></div></div>
${tour ? `<div class="note">이번 달은 해외 투어입니다. 모든 멤버가 한 달 내내 투어 공연을 합니다.</div>` : `<div class="sch">${S.members.map(m => `<div class="who"><div class="mini">${por(m, { expr: moodExpr(m), bg: null })}</div><div>${esc(m.name)}<div class="mute" style="font-family:'Gowun Dodum'">스트레스 ${m.stress}</div></div></div>
${S.schedule[m.id].map((id, p) => { const a = ACT[id]; return `<button class="slot ${a.cat}" data-a="slot" data-v="${m.id}:${p}" ${m.restLock || busyAct(m) ? 'disabled' : ''}><small class="mute">${PERIODS[p]}</small><b><span class="sym">${a.sym}</span> ${a.name}</b></button>`; }).join('')}`).join('')}</div>`}
${bossPlanHTML()}
<div class="note">예상 지출: 활동비 ${fmtMoney(tour ? 0 : schedCost())} + 고정비 ${fmtMoney(fixedCost())}${pc ? ` + 프로젝트 ${fmtMoney(pc)}` : ''} · 활동 수입은 결과에 따라 달라집니다.</div>
<div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="main">돌아가기</button><button class="btn p" data-a="start">이번 달 시작!</button></div></div>`);
}
A.copyall = () => { const f = S.schedule[S.members[0].id]; S.members.forEach(m => { if (!m.restLock && !busyAct(m)) S.schedule[m.id] = f.map(id => validAct(id, m) ? id : 'rest'); }); schedScreen(); };
A.allrest = () => { S.members.forEach(m => { if (!busyAct(m)) S.schedule[m.id] = ['rest', 'rest', 'rest']; }); schedScreen(); };
A.slot = v => {
  const [mid, p] = v.split(':').map(Number); const m = S.members.find(x => x.id === mid);
  const grp = [['lesson', '레슨'], ['rest', '휴식'], ['work', '활동']];
  modal(`<h3>${esc(m.name)} · ${PERIODS[p]}</h3><div class="mute">스트레스 ${m.stress} · 신뢰 ${m.trust}</div>
${grp.map(([c, n]) => `<h3 style="margin-top:10px;font-size:17px;color:var(--lav)">${n}</h3><div class="acts">${ACTS.filter(a => a.cat === c).map(a => {
    const why = actAvailable(a, m);
    const eff = Object.entries(a.gain).filter(([, x]) => x).map(([k]) => STAT_NAME[k]).join('·') || (a.self ? '약한 능력치' : '');
    const inc = a.income && S.debuted && !why ? a.income(fameOf()) : 0;
    return `<button class="act" data-a="setact" data-v="${mid}:${p}:${a.id}" ${why ? 'disabled' : ''}><span class="sym">${a.sym}</span><b>${a.name}</b>
<small>${why ? '조건: ' + why : [eff && eff + ' ↑', a.stress > 0 ? '스트레스 ↑' : '스트레스 ↓', a.cost ? a.cost + '만 원' : '', inc ? '수입 약 ' + inc + '만' : '', a.fan ? '팬 ↑' : ''].filter(Boolean).join(' · ')}</small></button>`;
  }).join('')}</div>`).join('')}
<div class="row" style="margin-top:12px"><button class="btn" data-a="close">닫기</button></div>`);
};
A.setact = v => { const [mid, p, id] = v.split(':'); S.schedule[+mid][+p] = id; closeModal(); const y = window.scrollY; schedScreen(); window.scrollTo(0, y); };

// ---------- 한 달 진행 ----------
A.start = () => {
  UI.pre = JSON.stringify({ S, nextId, at: Date.now() }); UI.inMonth = true;
  S.mIn = 0; S.mOut = 0; S.promoPts = 0; S.monthFans0 = S.fans; S.monthMoney0 = S.money;
  Q = [];
  if (S.project) addMoney(-projCost(S.project));
  if (S.iproj) addMoney(-IPROJ[S.iproj.type].cost);
  if (S.bossPlan) Q.push(bossScreen);
  if (S.project && S.project.type === 'tour') Q.push(tourScreen);
  else for (let p = 0; p < 3; p++) Q.push(() => periodScreen(p));
  Q.push(monthEnd);
  next();
};
function periodScreen(p) {
  const rs = S.members.map(m => doSlot(m, S.schedule[m.id][p]));
  show(`${topBar()}<div class="hd"><span class="ribbon">${monOf(S.month)}월 ${PERIODS[p]}</span></div>
<div class="res">${rs.map(r => {
    const m = r.m; const kind = r.kind;
    const ch = Object.entries(r.d).map(([k, v]) => delta(k, v)).join('') + (r.fans ? `<span class="chip s">팬 +${fmtFans(r.fans)}</span>` : '') + (r.money > 0 ? `<span class="chip s">+${r.money}만 원</span>` : '');
    return `<div class="card">${por(m, { expr: exprFor(kind) })}<div class="info"><div class="nm">${esc(m.name)}</div>
<div class="tag">${kind === 'fail' ? '일정 불참' : r.a.sym + ' ' + r.a.name}</div>
<div class="bubble">${esc(lineFor(m, kind))}</div><div>${ch}</div></div></div>`;
  }).join('')}</div>
<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn p" data-a="next">${p < 2 ? '다음' : '이번 달 마무리'}</button></div>`);
}
function tourScreen() {
  const la = S.members.reduce((t, m) => t + m.s.la, 0) / S.members.length;
  const inc = Math.round(12 * Math.min(50000, S.fans / 40) * 3 * (1 + la / 800) * (1 + S.fac.manager * 0.1));
  addMoney(inc);
  const g = addFans(fanUnit() * (6 + la / 60));
  S.members.forEach(m => { addStress(m, 28); gainStat(m, 'la', 10); gainStat(m, 'ex', 8); gainStat(m, 'st', 6); addTrust(m, 2); m.pop += g / S.members.length; });
  S.tours++; S.yearScore += 25;
  show(`${topBar()}<div class="panel" style="text-align:center"><div class="big sparkle">✈ 해외 투어 ✈</div>
<div class="stage" style="max-width:640px;margin:10px auto">${S.members.map(m => `<div>${por(m, { expr: 'shine', bg: '#2b2350' })}</div>`).join('')}</div>
<p>열두 개 도시, 매 공연이 매진이었습니다. 외국어 실력이 좋을수록 현지 반응이 뜨거웠습니다.</p>
<p><span class="chip s">수입 ${fmtMoney(inc)}</span><span class="chip s">팬 +${fmtFans(g)}</span><span class="chip dn">전원 스트레스 크게 증가</span></p>
<button class="btn p" data-a="next">계속</button></div>`);
}
function monthEnd() {
  const steps = [];
  addMoney(-fixedCost());
  if (S.dog) S.members.forEach(m => addStress(m, -3));
  S.members.forEach(m => { if (hasT(m, 'mood')) addTeam(1); if (hasT(m, 'leader') && m.id === S.leader) { addTeam(1); gainStat(m, 'me', 3); } m.restLock = Math.max(0, m.restLock - 1); });
  if (S.members.length && S.members.reduce((t, m) => t + m.stress, 0) / S.members.length > 70) addTeam(-2);
  if (S.debuted && S.promo === 0) S.fans = Math.round(S.fans * 0.993);
  S.members.forEach(m => { initCareer(m); if (m.track !== 'group') addTeam(-0.3); });
  if (S.hiatus) { addTeam(-0.8); S.fans = Math.round(S.fans * 0.99); S.members.forEach(m => addStress(m, -4)); }
  if (S.solo && S.solo.al.month < S.month) { const sc = soloChart(); if (sc) steps.push(() => soloChartScreen(sc)); }
  const ip = S.iproj; S.iproj = null;
  if (ip) {
    if (ip.type === 'soloalbum') { const r = makeSolo(ip); if (r) steps.push(() => soloReleaseScreen(r)); }
    else { const r = doIproj(ip); if (r) steps.push(() => iprojScreen(r)); }
  }
  // 차트
  if (S.promo > 0 && S.album && S.album.month < S.month) { const ch = computeChart(); steps.push(() => chartScreen(ch)); S.promo--; }
  // 프로젝트 완료
  const p = S.project; S.project = null;
  if (p) {
    if (p.type === 'debut') {
      S.debuted = true; S.debutMonth = S.month; S.yearFansStart = 0;
      const al = makeAlbum(p);
      const init = addFans(800 + conceptScore(p.concept) * 12 + S.members.reduce((t, m) => t + m.pop, 0) * 0.3);
      steps.push(() => debutScreen(al, init));
    } else if (p.type === 'album') { const al = makeAlbum(p); steps.push(() => releaseScreen(al)); }
    else if (p.type === 'concert') steps.push(concertScreen);
    else if (p.type === 'hiatus') { S.hiatus = { start: S.month }; S.members.forEach(m => addStress(m, -20)); steps.push(hiatusScreen); }
    else if (p.type === 'reunion') { const mo = hiatusMonths(); S.nextAlbumBonus += 80 + mo * 3; S.hiatus = null; S.reunions++; const al = makeAlbum(p); const g = addFans(fanUnit() * (5 + mo / 3)); S.yearScore += 40; S.members.forEach(m => { addTrust(m, 6); }); addTeam(15); steps.push(() => reunionScreen(al, mo, g)); }
    else if (p.type === 'audition') steps.push(() => { UI.mode = 'add'; UI.pool = genPool(3); UI.picked = []; auditionScreen(); });
  }
  // 정해진 이벤트
  S.members.filter(m => m.stress >= 95 && m.trust < 25).slice(0, 1).forEach(m => steps.push(() => eventScreen(quitEvent, { m })));
  if (!S.debuted && monOf(S.month) % 3 === 0) steps.push(evalScreen);
  S.members.filter(m => m.bMonth === monOf(S.month)).forEach(m => steps.push(() => eventScreen(bdayEvent, { m })));
  if (S.debuted && S.month > S.debutMonth && (S.month - S.debutMonth) % 12 === 0) steps.push(() => eventScreen(annivEvent, {}));
  if (S.debuted && S.month > S.debutMonth && (S.month - S.debutMonth) % 84 === 0) S.members.forEach(m => steps.push(() => eventScreen(renewEvent, { m })));
  if (S.members.length && R() < 0.55) {
    const e = pickEvent();
    if (e) { S.seen[e.id] = S.month; let m = eventWho(e.who), m2 = secondWho(e.who, m) || null; const needs2 = ['pair', 'lovepair', 'loverother'].includes(e.who); if ((!needs2 || m2) && (m || !e.who)) steps.push(() => eventScreen(e, { m, m2 })); }
  }
  const se = storyEventFor();
  if (se) steps.push(() => eventScreen(se.e, { m: se.m, onDone: se.onDone }));
  S.members.forEach(m => { if (m.lover) addTrust(m, 1); });
  const qd = checkQuests();
  if (qd.length) steps.push(() => questDoneScreen(qd));
  if (monOf(S.month) === 12 && S.debuted) steps.push(awardsScreen);
  steps.push(summaryScreen);
  Q.push(...steps);
  next();
}
function chartScreen(ch) {
  show(`${topBar()}<div class="panel" style="max-width:720px;margin:0 auto"><span class="ribbon">${monOf(S.month)}월 음원 차트</span>
${ch.win ? `<div class="big sparkle" style="margin-top:10px">✦ 음악방송 1위! ✦</div><div class="stage">${S.members.map(m => `<div>${por(m, { expr: 'sad', bg: '#fff0c9' }).replace('class="pt"', 'class="pt"')}</div>`).join('')}</div><p style="text-align:center">트로피를 받아 든 멤버들이 펑펑 울었습니다. 기쁨의 눈물입니다.</p>` : ''}
<ol class="chart">${ch.list.map((x, i) => `<li class="${x.us ? 'us' : ''}"><span class="rk">${i + 1}</span><span><b class="jua" style="font-size:17px">${esc(x.song)}</b><br><small class="mute">${esc(x.name)}</small></span><span>${x.us ? '<span class="tag l">우리 그룹</span>' : ''}</span></li>`).join('')}</ol>
<p>이번 달 ${ch.rank}위 · 앨범 판매 ${ch.units.toLocaleString()}장 · 수입 ${fmtMoney(ch.inc)} · 팬 +${fmtFans(ch.fg)}</p>
<div class="row"><button class="btn g" data-a="stagev" data-v="${S.album.song}">▶ 이번 주 무대 영상</button><button class="btn p" data-a="next">계속</button></div></div>`);
}
function debutScreen(al, init) {
  show(`<div class="panel" style="text-align:center"><div class="mute jua" style="font-size:18px">${dateStr(S.month)}</div><div class="big sparkle">✦ ${esc(S.group)} 데뷔! ✦</div>
<div class="stage" style="max-width:720px;margin:12px auto">${S.members.map(m => `<div>${por(m, { expr: 'shine', stage: true, bg: CONCEPTS[al.concept].color })}</div>`).join('')}</div>
<p>데뷔곡 <b>‘${esc(al.title)}’</b> (${CONCEPTS[al.concept].name} 콘셉트) 쇼케이스가 열렸습니다. 무대를 마친 멤버들이 서로를 꼭 안았습니다.</p>
<p><span class="chip s">첫 팬 ${fmtFans(init)}명</span><span class="chip">앨범 완성도 ${al.q}</span></p>
<p class="mute">다음 두 달이 활동기입니다. 음악방송 일정을 넣어 순위를 올려 보세요.</p>
${albumBtns(al)}<button class="btn p" data-a="next">계속</button></div>`);
  S.members.forEach(m => addTrust(m, 8));
}
function albumBtns(al) { return `<div class="row" style="justify-content:center;margin:10px 0"><button class="btn g" data-a="mv" data-v="${al.song}">▶ 뮤직비디오</button><button class="btn" data-a="dance" data-v="${al.song}">안무 영상</button></div>`; }
A.mv = v => STAGE.mv(SONGS[v], S.members, { group: S.group });
A.dance = v => STAGE.dance(SONGS[v], S.members, { group: S.group });
A.stagev = v => STAGE.stage(SONGS[v], S.members, { group: S.group, show: pick(['쇼! 뮤직탑', '인기선데이', '엠카운트', '뮤직뱅크다운', '더 스테이지']) });
function releaseScreen(al) {
  show(`<div class="panel" style="text-align:center;max-width:680px;margin:0 auto"><span class="ribbon">새 앨범 발매</span>
<div class="big" style="margin-top:8px">‘${esc(al.title)}’</div><p>${ALBUM_TYPES[al.atype].name} · ${CONCEPTS[al.concept].name} 콘셉트 · 완성도 <b>${al.q}</b></p>
<div class="stage">${S.members.map(m => `<div>${por(m, { expr: 'shine', bg: CONCEPTS[al.concept].color })}</div>`).join('')}</div>
<p>뮤직비디오 공개 24시간 조회수 <b>${fmtFans(al.views)}회</b></p><p class="mute">수록곡: ${al.songs.map(id => esc(SONGS[id].title)).join(' · ')}</p><p class="mute">다음 두 달 동안 활동합니다.</p>${albumBtns(al)}<button class="btn p" data-a="next">계속</button></div>`);
}
function soloReleaseScreen({ m, al }) {
  show(`${topBar()}<div class="panel" style="text-align:center;max-width:720px;margin:0 auto"><span class="ribbon">${esc(m.name)} 솔로 데뷔</span>
<div class="big" style="margin-top:8px">‘${esc(al.title)}’</div><p>${CONCEPTS[al.concept].name} 콘셉트 · 완성도 <b>${al.q}</b> · 뮤직비디오 조회수 <b>${fmtFans(al.views)}회</b></p>
<div style="max-width:300px;margin:0 auto">${por(m, { expr: 'shine', stage: true })}</div>
<p class="mute">다음 두 달 동안 솔로 활동을 합니다. ${esc(m.name)}의 일정에 ‘솔로 무대’를 넣어 주세요.</p>
<div class="row" style="justify-content:center;margin:10px 0"><button class="btn g" data-a="smv" data-v="${al.song}:${m.id}">▶ 솔로 뮤직비디오</button></div><button class="btn p" data-a="next">계속</button></div>`);
}
A.smv = v => { const [sid, mid] = v.split(':'); const m = S.members.find(x => x.id === +mid); STAGE.mv(SONGS[sid], m ? [m] : S.members, { group: m ? m.name : S.group }); };
A.sstage = v => { const [sid, mid] = v.split(':'); const m = S.members.find(x => x.id === +mid); STAGE.stage(SONGS[sid], m ? [m] : S.members, { group: m ? m.name : S.group, show: '솔로 스테이지' }); };
function soloChartScreen(c) {
  show(`${topBar()}<div class="panel" style="max-width:720px;margin:0 auto"><span class="ribbon">솔로 차트 · ${esc(c.m.name)}</span>
${c.win ? `<div class="big sparkle" style="margin-top:10px">✦ 솔로 1위! ✦</div>` : ''}
<ol class="chart">${c.list.map((x, i) => `<li class="${x.us ? 'us' : ''}"><span class="rk">${i + 1}</span><span><b class="jua" style="font-size:17px">${esc(x.song)}</b><br><small class="mute">${esc(x.name)}</small></span><span></span></li>`).join('')}</ol>
<p>${c.rank}위 · 판매 ${c.units.toLocaleString()}장 · 수입 ${fmtMoney(c.inc)} · 개인 팬 +${fmtFans(c.pg)}</p>
<div class="row"><button class="btn g" data-a="sstage" data-v="${c.al.song}:${c.m.id}">▶ 솔로 무대 영상</button><button class="btn p" data-a="next">계속</button></div></div>`);
}
function iprojScreen(r) {
  show(`${topBar()}<div class="panel"><div class="ev"><div class="pic">${por(r.m, { expr: r.good ? 'shine' : 'normal' })}</div><div>
<span class="ribbon">${esc(r.m.name)} · ${r.kind}</span><h2 style="margin-top:8px">${r.kind === '팬미팅' ? '' : '‘'}${esc(r.title)}${r.kind === '팬미팅' ? '' : '’'}</h2>
<p style="font-size:18px"><b>${r.txt}</b> ${r.good ? '· 대박이 났습니다!' : ''}</p>
<p><span class="chip s">수입 ${fmtMoney(r.inc)}</span><span class="chip s">개인 팬 +${fmtFans(r.pg)}</span></p>
<p class="mute">${r.good ? `${nm(r.m)}의 이름이 실시간 검색어에 올랐습니다.` : '무난한 반응이었습니다. 다음엔 더 잘할 수 있을 거예요.'}</p>
<button class="btn p" data-a="next">계속</button></div></div></div>`);
}
function hiatusScreen() {
  show(`${topBar()}<div class="panel" style="text-align:center;max-width:720px;margin:0 auto"><span class="ribbon">그룹 휴식기</span>
<div class="stage" style="margin:12px 0">${S.members.map(m => `<div>${por(m, { expr: 'normal' })}</div>`).join('')}</div>
<p>${J(S.group, '이', '가')} 그룹 활동을 잠시 쉬고 각자의 길을 걷기로 했습니다. 마지막 단체 사진을 찍으며 멤버들은 "꼭 다시 모이자"고 약속했습니다.</p>
<p class="mute">휴식기에는 그룹 앨범·콘서트·투어를 할 수 없고 팀워크와 그룹 팬이 조금씩 줄어듭니다. 개인 프로젝트로 각자 커리어를 키우세요. 6개월이 지나면 ‘완전체 컴백’을 할 수 있습니다.</p>
<button class="btn p" data-a="next">계속</button></div>`);
}
function reunionScreen(al, mo, g) {
  show(`<div class="panel" style="text-align:center"><div class="big sparkle">✦ 완전체 컴백 ✦</div>
<div class="stage" style="max-width:720px;margin:12px auto">${S.members.map(m => `<div>${por(m, { expr: 'shine', stage: true })}</div>`).join('')}</div>
<p>${mo}개월 만의 완전체. 컴백곡 <b>‘${esc(al.title)}’</b> 티저가 공개되자 팬 카페 서버가 멈췄습니다.</p>
<p><span class="chip s">팬 +${fmtFans(g)}</span><span class="chip">앨범 완성도 ${al.q}</span><span class="chip up">팀워크 +15</span></p>
${albumBtns(al)}<button class="btn p" data-a="next">계속</button></div>`);
}
function concertScreen() {
  const pf = S.members.reduce((t, m) => t + perf(m), 0) / S.members.length;
  const inc = Math.round(2 * Math.min(20000, S.fans / 30) * 3 * (1 + pf / 800)); addMoney(inc);
  const g = addFans(fanUnit() * 4); S.concerts++; S.yearScore += 15;
  S.members.forEach(m => { addStress(m, 10); addTrust(m, 3); gainStat(m, 'ex', 8); });
  show(`<div class="panel" style="text-align:center;max-width:680px;margin:0 auto"><div class="big sparkle">♫ 단독 콘서트 ♫</div>
<div class="stage">${S.members.map(m => `<div>${por(m, { expr: 'happy', bg: '#e5dcff' })}</div>`).join('')}</div>
<p>응원봉 불빛이 바다처럼 일렁였습니다. 앙코르 무대에서 멤버들은 팬들의 이름을 하나하나 불렀습니다.</p>
<p><span class="chip s">수입 ${fmtMoney(inc)}</span><span class="chip s">팬 +${fmtFans(g)}</span></p><button class="btn p" data-a="next">계속</button></div>`);
}
function evalScreen() {
  const rk = [...S.members].sort((a, b) => perf(b) - perf(a));
  const cm = ['안정감이 돋보입니다.', '눈에 띄게 성장했어요.', '조금 더 분발이 필요합니다.', '기본기를 다시 다져야 해요.'];
  const ev = { title: '분기 평가', text: () => `트레이너들 앞에서 석 달 동안 준비한 무대를 선보였습니다.<br>${rk.map((m, i) => `<b>${i + 1}위 ${nm(m)}</b> (종합 ${Math.round(perf(m))}) - ${cm[Math.min(i, 3)]}`).join('<br>')}`,
    choices: [
      { t: `1위 ${J(rk[0].name, '을', '를')} 칭찬한다`, f: () => { addTrust(rk[0], 5); rk.slice(1).forEach(m => addStress(m, 4)); return `${J(rk[0].name, '은', '는')} 환하게 웃었고, 다른 멤버들은 다음엔 지지 않겠다며 의지를 불태웠다.`; } },
      { t: `꼴찌 ${J(rk[rk.length - 1].name, '을', '를')} 따로 격려한다`, f: () => { const m = rk[rk.length - 1]; addTrust(m, 6); addStress(m, -12); return `${J(m.name, '은', '는')} 대표님의 말에 눈시울을 붉히며 다시 해 보겠다고 했다.`; } },
      { t: '다 같이 회식한다 (60만 원)', f: () => { addMoney(-60); S.members.forEach(m => addStress(m, -8)); addTeam(3); return `평가의 긴장이 풀리고 웃음이 돌아왔다. (팀워크 +3)`; } }
    ] };
  eventScreen(ev, { m: rk[0] });
}
const bdayEvent = { title: '생일', text: c => `오늘은 ${nm(c.m)}의 ${c.m.age + 1}번째 생일입니다. 멤버들이 몰래 무언가를 준비하는 눈치입니다.`,
  choices: [
    { t: '깜짝 파티를 연다 (100만 원)', f: c => { addMoney(-100); addTrust(c.m, 8); addAff(c.m, 6); addStress(c.m, -12); addTeam(2); if (S.debuted) addFans(fanUnit() * 0.5); return `케이크 촛불 앞에서 ${J(c.m.name, '은', '는')} 소원을 빌었다. "우리 오래오래 함께하게 해 주세요." (신뢰 +8)`; } },
    { t: '선물을 준다 (50만 원)', f: c => { addMoney(-50); addTrust(c.m, 5); addAff(c.m, 5); return `${J(c.m.name, '은', '는')} 선물을 품에 안고 한참을 웃었다. (신뢰 +5)`; } },
    { t: '축하 메시지를 보낸다', f: c => { addTrust(c.m, 2); return `짧은 메시지에도 ${J(c.m.name, '은', '는')} 고맙다고 답장을 보냈다.`; } }
  ] };
const annivEvent = { title: '데뷔 기념일', text: () => `${esc(S.group)}의 데뷔 ${Math.round((S.month - S.debutMonth) / 12)}주년! 팬들이 지하철역에 축하 광고를 걸었습니다.`,
  choices: [
    { t: '기념 팬미팅을 연다 (300만 원)', f: () => { addMoney(-300); const g = addFans(fanUnit() * 3); S.members.forEach(m => { addTrust(m, 3); addStress(m, -6); }); return `팬들과 함께 웃고 울었다. 팬 ${fmtFans(g)}명 증가.`; } },
    { t: 'SNS 라이브로 감사 인사를 전한다', f: () => { const g = addFans(fanUnit()); return `소박하지만 따뜻한 방송이었다. 팬 ${fmtFans(g)}명 증가.`; } }
  ] };
const quitEvent = { title: '탈퇴 의사', text: c => `${J(c.m.name, '이', '가')} 사무실 문을 두드렸다. 퉁퉁 부은 눈으로 "더는 못 하겠어요. 그만두고 싶어요."라고 말한다.`,
  choices: [
    { t: '진심으로 붙잡고 한 달 쉬게 한다', f: c => { if (c.m.trust >= 12) { c.m.restLock = 1; addStress(c.m, -30); addTrust(c.m, 10); return `${J(c.m.name, '은', '는')} 한참을 울고 나서 한 번만 더 해 보겠다고 했다. 다음 달은 푹 쉰다.`; } removeMember(c.m, '탈퇴'); return `${J(c.m.name, '은', '는')} 끝내 마음을 돌리지 않았다. 팀을 떠났다.`; } },
    { t: '보너스와 휴가를 약속한다 (1,000만 원)', f: c => { addMoney(-1000); c.m.restLock = 1; addStress(c.m, -40); addTrust(c.m, 15); return `${J(c.m.name, '은', '는')} 회사의 진심을 느끼고 남기로 했다. (신뢰 +15)`; } },
    { t: '뜻을 존중해 보내 준다', f: c => { removeMember(c.m, '탈퇴'); S.members.forEach(m => addTrust(m, -4)); return `${J(c.m.name, '은', '는')} 고개 숙여 인사하고 숙소를 떠났다. 회사 경영에서 추가 오디션을 열 수 있다.`; } }
  ] };
const renewEvent = { title: '7년 재계약', text: c => `데뷔 7년. ${nm(c.m)}의 전속 계약이 끝나 갑니다. ${c.m.trust >= 70 ? '그녀는 이미 마음을 정한 듯 미소 짓고 있습니다.' : '그녀는 아직 망설이는 눈치입니다.'}`,
  choices: [
    { t: '재계약을 제안한다', f: c => { if (c.m.trust >= 70) { addTrust(c.m, 5); return `${J(c.m.name, '은', '는')} 망설임 없이 사인했다. "대표님이랑 끝까지 갈 거예요."`; } if (c.m.trust >= 45 && R() < 0.6) return `${J(c.m.name, '은', '는')} 고민 끝에 사인했다.`; removeMember(c.m, '계약 만료'); return `${J(c.m.name, '은', '는')} 새로운 길을 가고 싶다며 정중히 거절했다.`; } },
    { t: '재계약금을 넉넉히 준비한다 (3,000만 원)', f: c => { addMoney(-3000); if (c.m.trust >= 30) { addTrust(c.m, 10); return `${J(c.m.name, '은', '는')} 회사의 정성에 감동해 재계약했다.`; } removeMember(c.m, '계약 만료'); return `돈으로는 마음을 돌릴 수 없었다. ${J(c.m.name, '은', '는')} 팀을 떠났다.`; } }
  ] };
function eventScreen(e, c) {
  if (c.m && !S.members.includes(c.m)) return next();
  const body = e.text(c);
  show(`${topBar()}<div class="panel"><div class="ev"><div class="pic">${c.m ? por(c.m, { expr: /탈퇴|쓰러|부상|악성|슬럼프|고향|거울|무게/.test(e.title + body) ? 'sad' : /생일|화제|역주행|대박|1위/.test(e.title + body) ? 'shine' : 'normal' }) : ART.portrait(S.members[0] ? S.members[0].look : ART.randomLook(R), { expr: 'happy', stage: S.debuted })}</div>
<div>${e.love ? '<div class="bossrow" style="margin-bottom:6px"><div class="boss sm"><img src="img/boss.jpg" alt=""></div><span class="ribbon">♥ ' + esc(e.title) + '</span></div>' : `<span class="ribbon">${esc(e.title)}</span>`}<p style="font-size:17px">${body}</p>
<div class="choices">${e.choices.map((ch, i) => `<button class="btn" data-a="evc" data-v="${i}">${esc(ch.t)}</button>`).join('')}</div></div></div></div>`);
  UI.ev = { e, c };
}
A.evc = v => {
  const { e, c } = UI.ev; const r = e.choices[+v].f(c); if (c.onDone) c.onDone();
  const exprR = /떠났|거절|어둡|차갑|상처|엉망|줄었|감소|울음|떨렸/.test(r) ? 'sad' : /웃|행복|우승|감동|반응|늘|기쁨|환하|호감도 \+|연애를 시작/.test(r) ? 'happy' : 'normal';
  show(`${topBar()}<div class="panel"><div class="ev"><div class="pic">${c.m ? (S.members.includes(c.m) ? por(c.m, { expr: exprR }) : por(c.m, { expr: 'sad' })) : ART.portrait(S.members[0].look, { expr: 'happy', stage: S.debuted })}</div>
<div><span class="ribbon">${esc(e.title)}</span><p style="font-size:17px">${r}</p><button class="btn p" data-a="next">계속</button></div></div></div>`);
};
function awardsScreen() {
  const yr = yearOf(S.month);
  const gain = S.fans - (S.yearFansStart || 0);
  const score = Math.round(S.yearScore + gain / 20000);
  const got = [];
  if (yearOf(S.debutMonth) === yr && score >= 35) got.push('신인상');
  if (score >= 70) got.push('본상');
  if (gain >= 300000) got.push('인기상');
  const nd = S.awards.filter(a => a.name === '대상').length;
  if (score >= 260 + nd * 40) got.push('대상');
  got.forEach(n => S.awards.push({ year: yr, name: n }));
  if (got.length) { S.members.forEach(m => { addTrust(m, 3 * got.length); addStress(m, -10); }); addFans(fanUnit() * 2 * got.length); }
  S.yearScore = 0; S.yearFansStart = S.fans;
  const pa = personalAwards();
  show(`${topBar()}<div class="panel" style="text-align:center;max-width:720px;margin:0 auto"><span class="ribbon">${yr}년차 연말 시상식</span>
<p>올해 활동 점수 <b>${score}</b>점</p>
${got.length ? `<div class="big sparkle">${got.map(g => '🏆 ' + g).join('<br>')}</div><div class="stage">${S.members.map(m => `<div>${por(m, { expr: got.includes('대상') ? 'sad' : 'shine', bg: '#fff0c9' })}</div>`).join('')}</div><p>${got.includes('대상') ? '대상 호명에 멤버들이 무대 위에서 주저앉아 울었습니다. 대표님도 객석에서 눈물을 훔쳤습니다.' : '수상 소감에서 멤버들은 가장 먼저 팬들과 대표님의 이름을 불렀습니다.'}</p>` : `<p>올해는 아쉽게 수상하지 못했습니다. 객석에서 선배들의 무대를 보며 멤버들은 내년을 다짐했습니다.</p><div class="stage">${S.members.map(m => `<div>${por(m, { expr: 'normal' })}</div>`).join('')}</div>`}
${pa.length ? `<h3 style="margin-top:12px">연기대상 · 연예대상 · 솔로 부문</h3><div class="grid4" style="margin-top:8px">${pa.map(([m, n]) => `<div class="card">${por(m, { expr: 'shine' })}<div class="info"><div class="nm">${esc(m.name)}</div><span class="tag l">🏆 ${n}</span></div></div>`).join('')}</div>` : ''}
<p class="mute">신인상 35점, 본상 70점, 대상 260점 이상(대상을 받을 때마다 기준이 올라감), 인기상은 한 해 팬 30만 명 증가.</p>
<button class="btn p" data-a="next">계속</button></div>`);
}
function summaryScreen() {
  const df = S.fans - (S.monthFans0 || 0);
  show(`${topBar()}<div class="panel" style="max-width:640px;margin:0 auto"><span class="ribbon">${monOf(S.month)}월 결산</span>
<table style="margin-top:10px"><tr><td>수입</td><td class="num">${fmtMoney(S.mIn)}</td></tr><tr><td>지출 (활동비·고정비·프로젝트 등)</td><td class="num">-${fmtMoney(S.mOut)}</td></tr>
<tr><th>이번 달 손익</th><th class="num">${fmtMoney(S.mIn - S.mOut)}</th></tr><tr><td>팬 변화</td><td class="num">${df >= 0 ? '+' : ''}${fmtFans(df)}명</td></tr></table>
<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn p" data-a="endmonth">다음 달로</button></div></div>`);
}
A.endmonth = () => {
  UI.inMonth = false; UI.pre = null;
  S.negMonths = S.money < 0 ? S.negMonths + 1 : 0;
  S.month++;
  if (monOf(S.month) === 1) S.members.forEach(m => m.age++);
  const end = checkEnd();
  if (end) return endingScreen(end);
  saveGame(S.slot || 1);
  mainScreen();
};

// ---------- 회사 경영 ----------
function projCost(p) {
  if (p.type === 'debut') return ALBUM_TYPES.mini.cost + 1000;
  if (p.type === 'album') return ALBUM_TYPES[p.atype].cost;
  if (p.type === 'reunion') return ALBUM_TYPES[p.atype].cost + 3000;
  return { concert: 1500, tour: 3000, audition: 500, hiatus: 0 }[p.type] || 0;
}
function projName(p) {
  if (p.type === 'debut') return `데뷔 쇼케이스 ‘${esc(p.title)}’ (${CONCEPTS[p.concept].name})`;
  if (p.type === 'album') return `${ALBUM_TYPES[p.atype].name} ‘${esc(p.title)}’ 제작 (${CONCEPTS[p.concept].name})`;
  if (p.type === 'reunion') return `완전체 컴백 ‘${esc(p.title)}’`;
  return { concert: '단독 콘서트', tour: '해외 투어', audition: '추가 오디션', hiatus: '그룹 휴식기 선언' }[p.type];
}
function projList() {
  const L = [];
  L.push({ type: 'debut', name: '데뷔 쇼케이스', cost: ALBUM_TYPES.mini.cost + 1000, why: S.debuted ? '이미 데뷔함' : S.month < 5 ? '5개월 이상 연습 필요' : S.members.length < 3 ? '멤버 3명 이상' : null, desc: '데뷔곡을 정하고 이달 말 데뷔합니다. 너무 이르면 반응이 약할 수 있어요.' });
  L.push({ type: 'album', name: '새 앨범 제작', cost: 1200, why: !S.debuted ? '데뷔 후' : S.hiatus ? '휴식기 중' : S.promo > 0 ? '활동기가 끝난 뒤' : null, desc: '이달 말 발매, 다음 두 달 활동합니다.' });
  L.push({ type: 'concert', name: '단독 콘서트', cost: 1500, why: !S.debuted ? '데뷔 후' : S.hiatus ? '휴식기 중' : S.fans < 30000 ? '팬 3만 명 이상' : null, desc: '큰 수입과 팬 증가. 실력이 좋을수록 수입이 늘어요.' });
  L.push({ type: 'tour', name: '해외 투어', cost: 3000, why: !S.debuted ? '데뷔 후' : S.hiatus ? '휴식기 중' : S.fans < 150000 ? '팬 15만 명 이상' : S.promo > 0 ? '활동기가 끝난 뒤' : null, desc: '한 달 내내 투어. 외국어가 좋을수록 효과가 커요. 스트레스가 크게 쌓입니다.' });
  L.push({ type: 'hiatus', name: '그룹 휴식기 선언', cost: 0, why: !S.debuted ? '데뷔 후' : S.hiatus ? '이미 휴식기' : S.promo > 0 ? '활동기가 끝난 뒤' : S.month - S.debutMonth < 24 ? '데뷔 2년 뒤부터' : null, desc: '그룹 활동을 쉬고 멤버들이 각자 개인 활동에 집중합니다.' });
  L.push({ type: 'reunion', name: '완전체 컴백', cost: 4200, why: !S.hiatus ? '휴식기 중에만' : hiatusMonths() < 6 ? `휴식기 6개월 뒤 (지금 ${hiatusMonths()}개월)` : null, desc: '휴식기를 끝내고 다시 모입니다. 쉰 기간이 길수록 화제가 커요.' });
  L.push({ type: 'audition', name: '추가 오디션', cost: 500, why: S.members.length >= 4 ? '멤버가 4명이면 불가' : null, desc: '빈자리를 채울 새 멤버를 뽑습니다.' });
  return L;
}
A.company = v => { UI.tab = v || UI.tab || 'project'; companyScreen(); };
function companyScreen() {
  const tabs = [['project', '이번 달 프로젝트'], ['fac', '시설 투자'], ['fin', '자금'], ['team', '팀 관리']];
  let body = '';
  if (UI.tab === 'project') {
    body = `${S.project ? `<div class="note">선택됨: <b>${projName(S.project)}</b> <button class="btn sm" data-a="projclear">취소</button></div>` : '<p class="mute">한 달에 하나만 진행할 수 있어요. 비용은 달이 시작될 때 나갑니다.</p>'}
<h3>그룹 프로젝트 <span class="mute" style="font-size:14px">한 달에 하나</span></h3><div class="acts">${projList().map(p => `<button class="act" data-a="proj" data-v="${p.type}" ${p.why ? 'disabled' : ''}><b>${p.name}</b> <span class="mute">${p.cost ? fmtMoney(p.cost) + (p.type === 'album' || p.type === 'reunion' ? '부터' : '') : '비용 없음'}</span><small>${p.why ? '조건: ' + p.why : p.desc}</small></button>`).join('')}</div>
<h3 style="margin-top:14px">개인 프로젝트 <span class="mute" style="font-size:14px">그룹 프로젝트와 별도로 한 달에 한 명</span></h3>
${S.iproj ? `<div class="note">선택됨: <b>${iprojName(S.iproj)}</b> <button class="btn sm" data-a="iprojclear">취소</button></div>` : ''}
<div class="row" style="margin:6px 0">${S.members.map(m => `<button class="btn sm ${UI.imid === m.id ? 'p' : ''}" data-a="imid" data-v="${m.id}">${esc(m.name)} <small>${TRACKS[m.track || 'group'].name}</small></button>`).join('')}</div>
${UI.imid && S.members.find(m => m.id === UI.imid) ? (() => { const m = S.members.find(x => x.id === UI.imid); return `<div class="acts">${Object.entries(IPROJ).map(([k, p]) => { const why = p.req(m); return `<button class="act" data-a="iproj" data-v="${k}" ${why ? 'disabled' : ''}><b>${p.name}</b> <span class="mute">${fmtMoney(p.cost)}</span><small>${why ? '조건: ' + why : p.desc}</small></button>`; }).join('')}</div>`; })() : '<p class="mute">멤버를 고르면 할 수 있는 개인 활동이 보입니다. 멤버 카드에서 진로(솔로 가수·배우·예능인)를 정하면 기회가 더 넓어져요.</p>'}`;
  } else if (UI.tab === 'fac') {
    body = `<div class="acts">${Object.entries(FACILITIES).map(([k, f]) => { const lv = S.fac[k], nx = f.cost[lv + 1]; return `<div class="act"><b>${f.name}</b> <span class="tag l">${lv}단계</span><small>${f.desc}</small>
${nx ? `<button class="btn sm" style="margin-top:6px" data-a="fac" data-v="${k}" ${S.money < nx ? 'disabled' : ''}>${lv + 1}단계로 (${fmtMoney(nx)})</button>` : '<small>최고 단계</small>'}</div>`; }).join('')}</div>`;
  } else if (UI.tab === 'fin') {
    body = `<p>현재 자금 <b>${fmtMoney(S.money)}</b> · 대출 <b>${fmtMoney(S.loan)}</b> (매달 이자 1%) · 매달 고정비 <b>${fmtMoney(fixedCost())}</b></p>
<div class="row"><button class="btn" data-a="loan" ${S.loan >= 30000 ? 'disabled' : ''}>5,000만 원 대출</button><button class="btn" data-a="repay" ${S.loan <= 0 || S.money < 5000 ? 'disabled' : ''}>5,000만 원 상환</button></div>
<p class="mute">대출 한도 3억 원. 석 달 연속 자금이 마이너스면 파산합니다.</p>`;
  } else {
    body = `<h3>리더 지정</h3><div class="row" style="margin:8px 0 14px">${S.members.map(m => `<button class="btn sm ${S.leader === m.id ? 'p' : ''}" data-a="setleader" data-v="${m.id}">${esc(m.name)}</button>`).join('')}</div>
<p>팀워크 <b>${Math.round(S.teamwork)}</b> / 100. 합동 연습, 회식, 갈등 해결로 오르고 앨범 완성도에 영향을 줍니다.</p>
${S.left.length ? `<h3>떠난 멤버</h3><p>${S.left.map(l => `${esc(l.name)} (${dateStr(l.month)}, ${l.why})`).join(', ')}</p>` : ''}`;
  }
  show(`${topBar()}<div class="panel"><div class="bossrow" style="margin-bottom:10px"><div class="boss md"><img src="img/boss.jpg" alt=""></div><div><div class="jua" style="font-size:20px">${esc(S.boss)} 대표</div><div class="mute">${esc(S.company)} 대표 · 제작자</div></div></div><div class="tabs">${tabs.map(([k, n]) => `<button class="btn sm ${UI.tab === k ? 'on' : ''}" data-a="company" data-v="${k}">${n}</button>`).join('')}<button class="btn sm" data-a="main" style="margin-left:auto">돌아가기</button></div>${body}</div>`);
}
A.projclear = () => { S.project = null; companyScreen(); };
A.iprojclear = () => { S.iproj = null; companyScreen(); };
A.imid = v => { UI.imid = +v; const y = window.scrollY; companyScreen(); window.scrollTo(0, y); };
A.iproj = k => { const m = S.members.find(x => x.id === UI.imid); if (!m) return; if (k === 'soloalbum') { UI.draft = { type: 'solo', mid: m.id, concept: 'dreamy', atype: 'single' }; albumModal(); } else { S.iproj = { type: k, mid: m.id }; toast(`${m.name} · ${IPROJ[k].name}`); companyScreen(); } };
A.fac = k => { const nx = FACILITIES[k].cost[S.fac[k] + 1]; if (S.money < nx) return; addMoney(-nx); S.fac[k]++; toast(`${FACILITIES[k].name} ${S.fac[k]}단계 완료!`); companyScreen(); };
A.loan = () => { S.loan += 5000; S.money += 5000; companyScreen(); };
A.repay = () => { S.loan -= 5000; S.money -= 5000; companyScreen(); };
A.setleader = v => { S.leader = +v; companyScreen(); };
A.proj = t => {
  if (t === 'debut' || t === 'album' || t === 'reunion') { UI.draft = { type: t, concept: 'fresh', atype: 'mini', title: songTitle() }; albumModal(); }
  else { S.project = { type: t }; if (t === 'tour') toast('이번 달은 해외 투어입니다'); companyScreen(); }
};
function albumModal() {
  const d = UI.draft;
  const sc = Object.fromEntries(Object.keys(CONCEPTS).map(c => [c, conceptScore(c)]));
  const mx = Math.max(...Object.values(sc));
  let list = freeSongs(d.concept); if (list.length < 3) { for (let i = list.length; i < 4; i++) genSong(d.concept); list = freeSongs(d.concept); }
  if (!list.find(s => s.id === d.song)) d.song = list[0] ? list[0].id : pickSongs(d.concept, 1)[0];
  const sm = d.type === 'solo' ? S.members.find(x => x.id === d.mid) : null;
  if (sm) Object.keys(sc).forEach(c => sc[c] = conceptScore(c, [sm]));
  modal(`<h3>${d.type === 'debut' ? '데뷔 앨범 기획' : d.type === 'reunion' ? '완전체 컴백 앨범 기획' : sm ? esc(sm.name) + ' 솔로 앨범 기획' : '새 앨범 기획'}</h3>
<p class="mute">막대는 지금 멤버들의 능력이 각 콘셉트에 얼마나 맞는지 보여 줍니다. 최근 앨범과 같은 콘셉트를 반복하면 완성도가 떨어져요.${S.flags.fanConcept ? ` 팬 투표 1위: ${CONCEPTS[S.flags.fanConcept].name}` : ''}</p>
<div class="acts">${Object.entries(CONCEPTS).map(([k, c]) => `<button class="act" data-a="dc" data-v="${k}" style="${d.concept === k ? 'border-color:var(--pink);background:#fff0f7' : ''}"><b>${c.name}</b> <span class="mute">남은 곡 ${freeSongs(k).length}</span><small>${Object.keys(c.w).map(x => STAT_NAME[x]).join('·')} 중심</small><div class="bar"><i style="width:${Math.round(sc[k] / mx * 100)}%;background:${c.color}"></i></div></button>`).join('')}</div>
${d.type === 'solo' ? `<p>솔로 싱글 · ${fmtMoney(IPROJ.soloalbum.cost)}</p>` : d.type === 'album' || d.type === 'reunion' ? `<h3 style="margin-top:12px;font-size:17px">앨범 종류</h3><div class="row">${Object.entries(ALBUM_TYPES).map(([k, a]) => `<button class="btn sm ${d.atype === k ? 'p' : ''}" data-a="dt" data-v="${k}">${a.name} ${fmtMoney(a.cost)}</button>`).join('')}</div><p class="mute">싱글 1곡, 미니 앨범 4곡, 정규 앨범 7곡이 실립니다.</p>` : `<p>미니 앨범(4곡) + 쇼케이스 비용 ${fmtMoney(ALBUM_TYPES.mini.cost + 1000)}</p>`}
<h3 style="margin-top:12px;font-size:17px">타이틀곡 고르기 <span class="mute">▶를 누르면 미리 들을 수 있어요</span></h3>
<div class="songs">${(list.length ? list : [SONGS[d.song]]).map(s => `<div class="song ${s.id === d.song ? 'on' : ''}"><button class="btn sm" data-a="prev" data-v="${s.id}" aria-label="미리 듣기">▶</button><button class="sbody" data-a="pickSong" data-v="${s.id}"><b>${esc(s.title)}</b><small>${esc(s.lines.join(' / '))}</small></button></div>`).join('')}</div>
<div class="row" style="margin-top:14px"><button class="btn" data-a="closeAlbum">취소</button><button class="btn p" data-a="dok">‘${esc(SONGS[d.song].title)}’로 결정</button></div>`);
}
A.dc = v => { MUSIC.stop(); UI.draft.concept = v; UI.draft.song = null; albumModal(); };
A.dt = v => { UI.draft.atype = v; albumModal(); };
A.pickSong = v => { UI.draft.song = v; const y = document.querySelector('.modal .panel').scrollTop; albumModal(); document.querySelector('.modal .panel').scrollTop = y; };
A.prev = v => { MUSIC.play(SONGS[v], { loops: 1 }); };
A.closeAlbum = () => { MUSIC.stop(); closeModal(); };
A.dok = () => { MUSIC.stop(); const d = UI.draft; d.title = SONGS[d.song].title;
  if (d.type === 'solo') { S.iproj = { type: 'soloalbum', mid: d.mid, song: d.song, concept: d.concept }; closeModal(); toast('솔로 앨범을 이번 달 개인 프로젝트로 정했어요'); companyScreen(); return; } if (d.type === 'debut') d.atype = 'mini'; S.project = d; closeModal(); toast('이번 달 프로젝트로 정했어요'); companyScreen(); };

// ---------- 기록 / 메뉴 ----------
function questCount() { const d = Object.keys(S.quests || {}).length; return `${d}/${QUESTS.length}`; }
A.quests = () => {
  S.quests = S.quests || {};
  const row = q => { const done = S.quests[q.id]; const lock = q.who != null && !memberByPhoto(q.who); const [a, b] = lock ? [0, 1] : q.prog(); const pc = Math.min(100, Math.round(a / b * 100)); return `<div class="act" style="${done ? 'background:#f2fff6;border-color:#9fe3a8' : ''}"><b>${done ? '✓ ' : ''}${q.title}</b><small>${q.desc}</small>${done ? `<small>${dateStr(done - 1)} 완료</small>` : `<div class="bar"><i style="width:${pc}%"></i></div><small>${lock ? '해당 멤버가 없음' : pc + '%'}</small>`}</div>`; };
  show(`${topBar()}<div class="panel"><div class="hd"><span class="ribbon">퀘스트 ${questCount()}</span><button class="btn sm" data-a="main">돌아가기</button></div>
<h3>멤버 퀘스트</h3><div class="acts">${QUESTS.filter(q => q.who != null).map(row).join('')}</div>
<h3 style="margin-top:12px">회사 퀘스트</h3><div class="acts">${QUESTS.filter(q => q.who == null).map(row).join('')}</div></div>`);
};
function questDoneScreen(list) {
  show(`${topBar()}<div class="panel" style="max-width:640px;margin:0 auto;text-align:center"><div class="big sparkle">퀘스트 완료!</div>
${list.map(({ q, r }) => `<div class="note" style="text-align:left"><b>${q.title}</b> · ${q.desc}<br>보상: ${r}</div>`).join('')}<button class="btn p" data-a="next" style="margin-top:12px">계속</button></div>`);
}
A.records = () => {
  const aw = S.awards.length ? S.awards.map(a => `${a.year}년차 ${a.name}`).join(' · ') : '아직 없음';
  show(`${topBar()}<div class="panel"><div class="hd"><span class="ribbon">${esc(S.group)} 기록</span><button class="btn sm" data-a="main">돌아가기</button></div>
<p>데뷔 ${S.debuted ? dateStr(S.debutMonth) : '전'} · 음악방송 1위 <b>${S.wins}</b>회 · 콘서트 <b>${S.concerts}</b>회 · 해외 투어 <b>${S.tours}</b>회</p>
<p>수상: ${aw}</p>
<h3 style="margin-top:10px">음반 보관함 <span class="mute">지금까지 ${new Set(S.used || []).size}곡 발표</span></h3>
${S.albums.length ? `<div class="songs">${S.albums.slice().reverse().map(a => a.songs ? a.songs.map((id, i) => `<div class="song"><button class="btn sm" data-a="mv" data-v="${id}" aria-label="뮤직비디오">▶</button><button class="sbody" data-a="stagev" data-v="${id}"><b>${esc(SONGS[id].title)}</b>${i === 0 ? ' <span class="tag l">타이틀</span>' : ''}<small>${esc(a.title)} · ${dateStr(a.month)} · ${CONCEPTS[SONGS[id].concept].name} · 누르면 무대 영상</small></button></div>`).join('') : '').join('')}</div>` : '<p class="mute">아직 발표한 곡이 없습니다.</p>'}
<h3 style="margin-top:10px">멤버 개인 활동</h3>${S.members.map(m => { initCareer(m); return `<p><b>${esc(m.name)}</b> · ${TRACKS[m.track].name} · 개인 팬 ${fmtFans(m.pop)}${m.soloAlbums.length ? ` · 솔로 ${m.soloAlbums.map(a => `<button class="btn sm" data-a="smv" data-v="${a.song}:${m.id}">▶ ${esc(a.title)}</button>`).join(' ')}` : ''}${m.works.length ? ` · ${m.works.map(w => `${w.kind} ‘${esc(w.title)}’`).join(', ')}` : ''}${m.awards.length ? ` · ${m.awards.map(a => '🏆' + a.name).join(', ')}` : ''}</p>`; }).join('')}
<h3 style="margin-top:10px">앨범</h3>${S.albums.length ? `<div class="scroll"><table><tr><th>발매</th><th>제목</th><th>콘셉트</th><th class="num">완성도</th><th class="num">최고 순위</th><th class="num">판매량</th></tr>${S.albums.map(a => `<tr><td>${dateStr(a.month)}</td><td>${esc(a.title)}</td><td>${CONCEPTS[a.concept].name}</td><td class="num">${a.q}</td><td class="num">${a.best < 99 ? a.best + '위' : '-'}</td><td class="num">${a.sales.toLocaleString()}장</td></tr>`).join('')}</table></div>` : '<p class="mute">아직 앨범이 없습니다.</p>'}
</div>`);
};
A.sys = () => {
  modal(`<h3>저장·메뉴</h3><p class="mute">매달 결산 뒤 ${S.slot || 1}번 칸에 자동 저장됩니다.</p>
<div class="row">${[1, 2, 3].map(i => `<button class="btn sm" data-a="save" data-v="${i}">${i}번 칸에 저장</button>`).join('')}</div>
${S.debuted && S.month - S.debutMonth >= 60 ? '<div class="row" style="margin-top:12px"><button class="btn g" data-a="retire">여기서 은퇴하고 엔딩 보기</button></div>' : ''}
<div class="row" style="margin-top:12px"><button class="btn p" data-a="quit">저장하고 종료</button><button class="btn" data-a="gallery">엔딩 도감</button><button class="btn" data-a="totitle">타이틀로</button><button class="btn" data-a="close">닫기</button></div>`);
};
A.retire = () => { closeModal(); endingScreen(groupEnding()); };
// 종료할 때 저장: 달 진행 중이면 그 달이 시작되기 직전 상태(짜 둔 일정 포함)를 저장
function saveNow() {
  if (!S || S.ended) return false;
  const ls = store(); if (!ls) return false;
  try {
    if (UI.inMonth && UI.pre) { ls.setItem(SAVE_KEY + (S.slot || 1), UI.pre); return 'month'; }
    return saveGame(S.slot || 1);
  } catch (e) { return false; }
}
window.__save = saveNow;
const isApp = location.protocol === 'file:';
A.quitask = () => modal(`<h3>게임 종료</h3><p>${UI.inMonth ? '지금은 한 달이 진행되는 중이에요. 저장하고 끄면 다음에 <b>이번 달 시작 전</b>(짜 둔 일정은 그대로)부터 이어집니다.' : '지금까지의 진행을 저장하고 게임을 끕니다.'}</p>
<div class="row"><button class="btn p" data-a="quit">저장하고 종료</button><button class="btn" data-a="close">계속하기</button></div>`);
A.quit = () => { MUSIC.stop(); STAGE.close(); const r = saveNow(); closeModal(); if (isApp && S) { location.href = 'app://exit'; return; } UI.inMonth = false; UI.pre = null; titleScreen(); toast(r ? `${S ? (S.slot || 1) : ''}번 칸에 저장했어요` : '저장하지 못했어요'); };
window.__exitAsk = () => { if (document.getElementById('modal') || document.querySelector('.mvov')) return; if (S && !S.ended) A.quitask(); else if (isApp) location.href = 'app://exit'; };
A.save = v => { toast(saveGame(+v) ? `${v}번 칸에 저장했어요` : '저장하지 못했어요'); };
A.totitle = () => { closeModal(); titleScreen(); };

// ---------- 엔딩 ----------
function endingScreen(gid) {
  const g = GROUP_ENDINGS.find(e => e.id === gid);
  recordEnding(gid, 'g');
  const me = memberEndings(S.members); const ms = S.members.map(m => { const id = me[m.id]; recordEnding(id, 'm'); return { m, id }; });
  S.ended = true; saveGame(S.slot || 1);
  show(`<div class="panel" style="text-align:center"><div class="mute jua" style="font-size:18px">${dateStr(S.month - 1)} · ${esc(S.group)}</div>
<div class="big sparkle">${g.title}</div><p style="max-width:640px;margin:8px auto;font-size:17px">${g.text}</p>
<div class="grid4" style="margin-top:14px">${ms.map(({ m, id }) => `<div class="card">${por(m, { expr: 'happy', stage: S.debuted })}<div class="info"><div class="nm">${esc(m.name)}</div><span class="tag l">${MEMBER_ENDINGS.find(e => e.id === id).title}</span><p style="font-size:14px">${MEMBER_ENDING_TEXT[id](m.name)}</p></div></div>`).join('')}</div>
${(() => { const le = loveEnding(); recordEnding(le.id, 'r'); const E = LOVE_ENDINGS.find(x => x.id === le.id); return `<div class="panel" style="margin:16px auto 4px;max-width:720px;background:#fff4fa"><div class="bossrow" style="justify-content:center"><div class="boss md"><img src="img/boss.jpg" alt=""></div>${le.m ? `<div class="boss md">${por(le.m, { expr: 'happy' })}</div>` : ''}<div style="text-align:left"><span class="ribbon">♥ 러브 엔딩</span><div class="jua" style="font-size:22px;margin-top:4px">${E.title}</div></div></div><p>${E.text(le.m ? le.m.name : '')}</p></div>`; })()}
<p>팬 ${fmtFans(S.fans)}명 · 1위 ${S.wins}회 · 수상 ${S.awards.length}개 · 앨범 ${S.albums.length}장</p>
<div class="row" style="justify-content:center">${gid !== 'bankrupt' && gid !== 'nodebut' && S.members.length ? '<button class="btn" data-a="freeplay">엔딩 뒤에도 계속하기</button>' : ''}<button class="btn" data-a="gallery">엔딩 도감</button><button class="btn p" data-a="totitle">타이틀로</button></div></div>`);
}
A.freeplay = () => { S.freePlay = true; S.ended = false; saveGame(S.slot || 1); mainScreen(); };
A.gallery = () => {
  closeModal();
  const e = getEndings();
  const gs = GROUP_ENDINGS.map(g => `<div class="act"><b>${e['g:' + g.id] ? g.title : '???'}</b><small>${e['g:' + g.id] ? `${e['g:' + g.id]}번 봄` : '아직 보지 못한 엔딩'}</small></div>`).join('');
  const msx = MEMBER_ENDINGS.map(m => `<div class="act"><b>${e['m:' + m.id] ? m.title : '???'}</b><small>${e['m:' + m.id] ? `${e['m:' + m.id]}명` : '미발견'}</small></div>`).join('');
  const lv = LOVE_ENDINGS.map(m => `<div class="act"><b>${e['r:' + m.id] ? m.title : '???'}</b><small>${e['r:' + m.id] ? `${e['r:' + m.id]}번 봄` : '미발견'}</small></div>`).join('');
  const got = Object.keys(e).length, tot = GROUP_ENDINGS.length + MEMBER_ENDINGS.length + LOVE_ENDINGS.length;
  show(`<div class="panel"><div class="hd"><span class="ribbon">엔딩 도감 ${got} / ${tot}</span><button class="btn sm" data-a="${S && !S.ended ? 'main' : 'title'}">돌아가기</button></div>
<h3>그룹 엔딩</h3><div class="acts">${gs}</div><h3 style="margin-top:14px">멤버 엔딩</h3><div class="acts">${msx}</div><h3 style="margin-top:14px">러브 엔딩</h3><div class="acts">${lv}</div></div>`);
};

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); } });
window.__T = { next, A, get Q() { return Q; } };
titleScreen();
}
