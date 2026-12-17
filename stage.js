// ===== 안무 · 뮤직비디오 · 무대 영상 =====
const STAGE = (() => {
  const FORMS = {
    line: [[.2, .55], [.4, .55], [.6, .55], [.8, .55]],
    diamond: [[.5, .3], [.3, .55], [.7, .55], [.5, .8]],
    v: [[.2, .35], [.4, .6], [.6, .6], [.8, .35]],
    arrow: [[.2, .75], [.4, .5], [.6, .5], [.8, .75]],
    square: [[.35, .38], [.65, .38], [.35, .72], [.65, .72]],
    diag: [[.2, .3], [.4, .48], [.6, .66], [.8, .84]],
    cluster: [[.44, .48], [.56, .48], [.44, .62], [.56, .62]],
    pairs: [[.18, .45], [.3, .65], [.7, .45], [.82, .65]],
    wide: [[.1, .6], [.36, .4], [.64, .4], [.9, .6]],
    column: [[.5, .3], [.5, .48], [.5, .66], [.5, .84]]
  };
  const MOVES = {
    fresh: ['파도 웨이브', '점프 턴', '하늘 찌르기', '달리기 스텝', '손 흔들기', '바람개비 팔', '물보라 킥', '하이파이브 체인'],
    crush: ['파워 킥', '크라운 포즈', '어깨 브레이크', '칼군무 스텝', '헤어 플립', '그라운드 슬라이드', '팔 꺾기 웨이브', '정면 응시 워킹'],
    cute: ['하트 손', '토끼 귀', '볼 콕', '깡총 스텝', '윙크 턴', '고양이 손', '리본 스핀', '손가락 하트 파도'],
    dreamy: ['나비 팔', '달 그리기', '물결 손', '느린 회전', '별 줍기', '구름 걷기', '거울 대칭', '꽃잎 흩날리기'],
    retro: ['디스코 포인트', '롤러 스텝', '어깨 그루브', '핑거 스냅', '트위스트', '무빙 워크', '박수 체인', '미러볼 턴'],
    elegant: ['백조 팔', '왈츠 턴', '드레스 스윙', '발레 포즈', '손끝 꽃', '느린 절', '계단 오르기', '왕관 쓰기']
  };
  const BODY = ['손목', '어깨', '골반', '발끝', '손가락', '고개'];
  function choreo(song) {
    const r = MUSIC.rng(MUSIC.hash(song.title + '춤'));
    const keys = Object.keys(FORMS);
    const forms = [], moves = [], centers = [];
    for (let i = 0; i < 8; i++) {
      let k = keys[Math.floor(r() * keys.length)];
      if (i === 4 || i === 6) k = pickF(r, ['v', 'diamond', 'arrow']);
      const order = [0, 1, 2, 3].sort(() => r() - .5);
      forms.push({ k, order });
      moves.push(MOVES[song.concept][Math.floor(r() * 8)]);
      centers.push(order.indexOf(1));
    }
    const pm = MOVES[song.concept][Math.floor(r() * 8)];
    const point = `‘${pm}’ ${BODY[Math.floor(r() * BODY.length)]} 포인트`;
    moves[4] = moves[6] = pm;
    return { forms, moves, centers, point };
  }
  function pickF(r, a) { return a[Math.floor(r() * a.length)]; }
  function pos(f, slot, n) {
    const base = FORMS[f.k]; const i = f.order[slot];
    if (n === 4) return base[i];
    const sx = [.5], two = [[.35, .55], [.65, .55]], three = [[.25, .55], [.5, .42], [.75, .55]];
    return (n === 1 ? [[.5, .55]] : n === 2 ? two : three)[slot % n] || base[i];
  }
  const photoBox = (m, cls = '') => { const P = ART.PHOTOS[m.look.photo % ART.PHOTOS.length]; return `<div class="dph ${cls}" style="--fx:${P.fx}%;--fy:${P.fy}%"><img src="${P.src}" alt=""></div>`; };

  let ov = null;
  function close() { MUSIC.stop(); if (ov) { ov.remove(); ov = null; } }
  function open(mode, song, members, opt = {}) {
    close();
    const col = CONCEPTS[song.concept].color;
    const ch = choreo(song);
    const n = Math.min(4, members.length);
    ov = document.createElement('div'); ov.className = 'mvov';
    const head = mode === 'mv' ? `${esc(opt.group || '')} ‘${esc(song.title)}’ 뮤직비디오` : mode === 'stage' ? `${esc(opt.show || '음악방송')} · ${esc(opt.group || '')} ‘${esc(song.title)}’` : `안무 연습 · ‘${esc(song.title)}’`;
    const modeCls = mode === 'stage' ? 'stg' : mode;
    ov.innerHTML = `<div class="mvbox"><div class="mvhead"><span class="jua">${head}</span><button class="btn sm" data-x="close">닫기</button></div>
<div class="scr ${modeCls}" style="--c:${col}">
${mode === 'mv' ? `<div class="mvbg"></div><div class="shots">${members.slice(0, n).map((m, i) => `<div class="shot ${i % 2 ? 'full' : ''}" data-i="${i}">${photoBox(m, 'blur')}${photoBox(m, 'fg')}</div>`).join('')}</div><div class="fx"></div><div class="lb t"></div><div class="lb b"></div>
<div class="tcard"><div class="jua">${esc(opt.group || '')}</div><div class="jua big2">${esc(song.title)}</div><div>M/V</div></div>`
        : `<div class="lights">${[0, 1, 2, 3, 4].map(i => `<i style="--i:${i}"></i>`).join('')}</div><div class="floor"></div>
${members.slice(0, n).map((m, i) => `<div class="dancer" data-i="${i}">${photoBox(m)}<b>${esc(m.name)}</b></div>`).join('')}
${mode === 'stage' ? `<div class="cam">${members.slice(0, n).map((m, i) => `<div class="camshot" data-i="${i}">${photoBox(m)}</div>`).join('')}</div><div class="chant"></div>` : ''}`}
<div class="move"></div><div class="sub"></div></div>
<div class="mvfoot"><span class="mute" id="mvinfo"></span><button class="btn sm p" data-x="replay">다시 보기</button></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'close') { close(); if (opt.onClose) opt.onClose(); } else run(); });
    const q = s => ov.querySelector(s), qa = s => [...ov.querySelectorAll(s)];
    const sub = q('.sub'), mv = q('.move'), info = q('#mvinfo');
    const dancers = qa('.dancer'), shots = qa('.shot'), cams = qa('.camshot'), chant = q('.chant'), tcard = q('.tcard');
    // 응원법: 멤버 이름 순서대로
    const chantTxt = members.slice(0, n).map(m => m.name.slice(1)).join('! ') + '! ' + (opt.group || '');
    let lastBar = -1, lastLine = '';
    function lineAt(bar) {
      if (bar < 8) return song.lines[Math.floor(bar / 4)] || '';
      return song.lines[Math.floor((bar - 8) / 2)] || '';
    }
    function run() {
      lastBar = -1;
      const meta = MUSIC.play(song, {
        loops: 1,
        onFrame: (bar, frac) => {
          const beat = (frac * 4) % 1;
          const bounce = 1 + Math.max(0, .06 - beat * .12);
          if (bar !== lastBar) {
            lastBar = bar;
            const fi = Math.floor(bar / 2), f = ch.forms[fi];
            if (dancers.length) dancers.forEach((d, i) => { const [x, y] = pos(f, i, n); d.style.left = (x * 100) + '%'; d.style.top = (y * 100) + '%'; d.classList.toggle('ctr', i === ch.centers[fi] % n); d.style.zIndex = Math.round(y * 100); });
            if (mv) mv.textContent = (bar >= 8 ? '후렴 · ' : '벌스 · ') + ch.moves[fi] + (fi === 4 || fi === 6 ? '  ★ 포인트 안무' : '');
            if (shots.length) { const si = (bar >> 1) % n; shots.forEach((s, i) => { s.classList.toggle('on', i === si); if (i === si) { s.classList.remove('kb'); void s.offsetWidth; s.classList.add('kb'); } }); if (tcard) tcard.classList.toggle('on', bar < 2); }
            if (cams.length) { const show = bar >= 8 && bar % 2 === 0; const ci = ch.centers[fi] % n; cams.forEach((c, i) => c.classList.toggle('on', show && i === ci)); }
            if (chant) chant.textContent = bar >= 4 && bar < 8 ? chantTxt : '';
            const ln = lineAt(bar); if (ln !== lastLine) { lastLine = ln; sub.innerHTML = `<span>${esc(ln)}</span>`; }
            q('.scr').classList.toggle('cho', bar >= 8);
          }
          q('.scr').style.setProperty('--b', bounce.toFixed(3));
        },
        onEnd: () => { sub.innerHTML = '<span>♪ 끝 ♪</span>'; if (opt.onEnd) opt.onEnd(); }
      });
      if (!meta) { info.textContent = '이 브라우저에서는 소리를 재생할 수 없어요.'; return; }
      info.textContent = `${CONCEPTS[song.concept].name} · ${meta.bpm} BPM · ${Math.round(meta.barLen * meta.bars)}초 · 포인트 안무 ${ch.point}`;
    }
    run();
  }
  return { choreo, mv: (s, m, o) => open('mv', s, m, o), stage: (s, m, o) => open('stage', s, m, o), dance: (s, m, o) => open('dance', s, m, o), close };
})();
