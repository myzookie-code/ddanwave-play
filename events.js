// ===== 이벤트 =====
function batchim(w) { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; }
function J(w, a, b) { return esc(w) + (batchim(w) ? a : b); }
function nm(m) { return esc(m.name); }
const allM = f => S.members.forEach(f);
function lowestStressMember() { return [...S.members].sort((a, b) => a.stress - b.stress)[0]; }
function highStressMember() { return [...S.members].sort((a, b) => b.stress - a.stress)[0]; }
function topBy(k) { return [...S.members].sort((a, b) => b.s[k] - a.s[k])[0]; }

const EVENTS = [
  { id: 'midnight', w: 3, cond: () => true, who: 'random',
    title: '새벽의 연습실', text: c => `새벽 두 시, 연습실 불이 켜져 있다. 들여다보니 ${J(c.m.name, '이', '가')} 혼자 거울 앞에서 같은 동작을 수십 번째 반복하고 있다.`,
    choices: [
      { t: '야식을 사 주며 격려한다 (20만 원)', f: c => { addMoney(-20); addTrust(c.m, 5); addStress(c.m, -6); return `떡볶이를 나눠 먹으며 ${J(c.m.name, '은', '는')} 데뷔하면 꼭 대표님께 효도하겠다고 웃었다. (신뢰 +5)`; } },
      { t: '얼른 자라고 숙소로 보낸다', f: c => { addStress(c.m, -12); return `${J(c.m.name, '은', '는')} 아쉬워하면서도 고개를 끄덕였다. 푹 자고 나니 표정이 한결 밝다. (스트레스 감소)`; } },
      { t: '모른 척 두고 나온다', f: c => { const k = ['vo', 'da', 'ra', 'ex'].sort((a, b) => c.m.s[a] - c.m.s[b])[0]; const g = gainStat(c.m, k, 16, true); addStress(c.m, 10); return `다음 날, ${J(c.m.name, '은', '는')} 눈 밑이 퀭했지만 ${STAT_NAME[k]} 실력이 눈에 띄게 늘었다. (${STAT_NAME[k]} +${g}, 스트레스 증가)`; } }
    ] },
  { id: 'homesick', w: 2, cond: () => true, who: 'random',
    title: '고향 생각', text: c => `${J(c.m.name, '이', '가')} 숙소 베란다에서 ${esc(c.m.home)} 쪽 하늘을 오래 바라보고 있다. 엄마가 해 준 밥이 먹고 싶다고 한다.`,
    choices: [
      { t: '주말에 고향에 다녀오게 한다', f: c => { addStress(c.m, -30); addTrust(c.m, 4); return `가족을 만나고 돌아온 ${J(c.m.name, '은', '는')} 반찬통을 한가득 들고 와 멤버들에게 나눠 주었다. (스트레스 크게 감소, 신뢰 +4)`; } },
      { t: '가족과 영상 통화 시간을 마련해 준다', f: c => { addStress(c.m, -12); addTrust(c.m, 2); return `화면 너머 가족의 응원에 ${J(c.m.name, '은', '는')} 눈물을 닦고 다시 웃었다.`; } },
      { t: '지금은 버틸 때라고 다독인다', f: c => { gainStat(c.m, 'me', 10); addStress(c.m, 5); addTrust(c.m, -3); return `${J(c.m.name, '은', '는')} 입술을 꼭 깨물었다. 마음은 단단해졌지만 조금 서운한 눈치다. (멘탈 상승, 신뢰 -3)`; } }
    ] },
  { id: 'fight', w: 3, cond: () => S.members.length >= 2, who: 'pair',
    title: '숙소의 냉전', text: c => `${J(c.m.name, '과', '와')} ${J(c.m2.name, '이', '가')} 안무 동선 문제로 크게 다퉜다. 숙소 공기가 얼음장 같다.`,
    choices: [
      { t: '둘을 불러 이야기를 들어 준다', f: c => { addTeam(5); addTrust(c.m, 2); addTrust(c.m2, 2); return `서로의 속마음을 들은 두 사람은 머쓱하게 웃으며 화해했다. (팀워크 +5)`; } },
      { t: '팀 회식을 연다 (80만 원)', f: c => { addMoney(-80); addTeam(8); allM(m => addStress(m, -10)); return `고기 굽는 연기 속에서 다툼은 어느새 잊혔다. 다 같이 노래방까지 다녀왔다. (팀워크 +8, 전원 스트레스 감소)`; } },
      { t: '알아서 풀라고 둔다', f: c => { addTeam(-8); addStress(c.m, 6); addStress(c.m2, 6); return `냉전은 일주일이나 이어졌다. 합동 연습 분위기가 엉망이다. (팀워크 -8)`; } }
    ] },
  { id: 'scout', w: 1.5, cond: () => S.month >= 6, who: 'best',
    title: '스카우트 제안', text: c => `대형 기획사가 ${J(c.m.name, '을', '를')} 몰래 불러 이적을 제안했다는 소문이 들려온다. ${J(c.m.name, '은', '는')} 아직 아무 말이 없다.`,
    choices: [
      { t: '대우 개선을 약속한다 (500만 원)', f: c => { addMoney(-500); addTrust(c.m, 12); return `${J(c.m.name, '은', '는')} "저는 처음부터 이 회사 사람이에요"라며 제안을 거절했다. (신뢰 +12)`; } },
      { t: '믿는다고만 말한다', f: c => { if (c.m.trust >= 55) { addTrust(c.m, 6); return `${J(c.m.name, '은', '는')} 대표님 말 한마디면 충분하다며 남기로 했다. (신뢰 +6)`; } addTrust(c.m, -6); addStress(c.m, 10); return `${J(c.m.name, '은', '는')} 한참을 고민하다 남기로 했지만, 마음이 흔들린 흔적이 남았다. (신뢰 -6)`; } },
      { t: '이적료를 받고 보내 준다 (+3,000만 원)', f: c => { addMoney(3000); removeMember(c.m, '이적'); allM(m => addTrust(m, -5)); return `${J(c.m.name, '은', '는')} 울면서 짐을 쌌다. 남은 멤버들의 표정이 어둡다. 회사 경영에서 추가 오디션을 열 수 있다. (전원 신뢰 -5)`; } }
    ] },
  { id: 'injury', w: 2, cond: () => S.members.some(m => m.stress >= 55), who: 'stress',
    title: '발목 부상', text: c => `연습 도중 ${J(c.m.name, '이', '가')} 착지를 잘못해 발목을 접질렸다. 퉁퉁 부어 있다.`,
    choices: [
      { t: '병원 치료 후 한 달 쉬게 한다 (150만 원)', f: c => { addMoney(-150); c.m.restLock = 1; addStress(c.m, -15); addTrust(c.m, 4); return `다음 달 ${J(c.m.name, '은', '는')} 휴식만 한다. 회복이 우선이다. (신뢰 +4)`; } },
      { t: '테이핑하고 연습을 이어 간다', f: c => { if (R() < 0.35) { c.m.s.da = Math.max(0, c.m.s.da - 25); addStress(c.m, 20); addTrust(c.m, -8); return `무리한 탓에 부상이 덧났다. 댄스 실력이 떨어지고 마음도 상했다. (댄스 -25, 신뢰 -8)`; } addStress(c.m, 12); return `다행히 큰 탈은 없었다. 하지만 ${J(c.m.name, '은', '는')} 내내 발목을 신경 쓰는 눈치다.`; } }
    ] },
  { id: 'slump', w: 2, cond: () => S.month >= 4, who: 'random',
    title: '슬럼프', text: c => `${J(c.m.name, '이', '가')} 요즘 무엇을 해도 늘지 않는다며 연습실 구석에 웅크리고 앉아 있다.`,
    choices: [
      { t: '외부 트레이너 특강을 잡아 준다 (200만 원)', f: c => { addMoney(-200); const k = c.m.spec; const g = gainStat(c.m, k, 22, true); return `새로운 시선의 조언에 ${J(c.m.name, '은', '는')} 막혔던 벽을 넘었다. (${STAT_NAME[k]} +${g})`; } },
      { t: '함께 한강을 걸으며 이야기한다', f: c => { addTrust(c.m, 7); addStress(c.m, -14); return `"잘하고 있어"라는 말이 이렇게 큰 힘이 될 줄 몰랐다며 ${J(c.m.name, '은', '는')} 웃었다. (신뢰 +7)`; } },
      { t: '엄하게 다그친다', f: c => { gainStat(c.m, 'me', 10); addStress(c.m, 12); addTrust(c.m, -5); return `${J(c.m.name, '은', '는')} 이를 악물고 다시 일어섰다. 다만 대표님을 보는 눈빛이 조금 차갑다. (신뢰 -5)`; } }
    ] },
  { id: 'cover', w: 2.5, cond: () => true, who: 'random',
    title: '커버 영상 화제', text: c => `회사 계정에 올린 ${nm(c.m)}의 커버 영상이 SNS에서 퍼지기 시작했다. "이 연습생 누구야?"라는 댓글이 줄을 잇는다.`,
    choices: [{ t: '좋아!', f: c => { const g = addFans(S.debuted ? fanUnit() * 2 : rint(600, 1500)); c.m.pop += g; return `팬이 ${fmtFans(g)}명 늘었다. ${J(c.m.name, '은', '는')} 댓글을 하나하나 읽으며 행복해했다.`; } }] },
  { id: 'investor', w: 1.2, cond: () => S.money < 6000, who: null,
    title: '투자자 미팅', text: () => `한 투자 회사에서 연락이 왔다. 그룹의 가능성을 보고 투자하고 싶다고 한다. 다만 빠른 성과를 기대하는 눈치다.`,
    choices: [
      { t: '투자를 받는다 (+4,000만 원)', f: () => { addMoney(4000); allM(m => addStress(m, 6)); return `통장에 숨통이 트였다. 대신 멤버들은 기대에 대한 부담을 느끼기 시작했다. (전원 스트레스 증가)`; } },
      { t: '정중히 거절한다', f: () => `지금은 우리 속도대로 가기로 했다.` }
    ] },
  { id: 'snack', w: 2, cond: () => true, who: null,
    title: '동네 분식집의 응원', text: () => `회사 앞 분식집 대표님이 "우리 동네 아이돌"이라며 김밥과 떡볶이를 잔뜩 보내 주셨다.`,
    choices: [{ t: '감사 인사를 드린다', f: () => { allM(m => addStress(m, -8)); addTeam(2); return `멤버들이 손편지를 써서 가게에 붙여 드렸다. 전원 스트레스가 줄었다.`; } }] },
  { id: 'mentor', w: 1.5, cond: () => true, who: null,
    title: '선배 가수의 방문', text: () => `90년대를 풍미한 선배 가수가 지인의 소개로 연습실을 찾아왔다. 후배들을 위해 시간을 내 주겠다고 한다.`,
    choices: [
      { t: '보컬 특강을 부탁한다 (100만 원)', f: () => { addMoney(-100); let t = 0; allM(m => t += gainStat(m, 'vo', 10, true)); return `호흡부터 다시 배웠다. 전원 보컬이 올랐다. (보컬 합계 +${t})`; } },
      { t: '인생 이야기를 듣는다', f: () => { allM(m => gainStat(m, 'me', 8)); return `"무대는 도망가지 않아. 너희가 지치지 않는 게 먼저야." 멤버들의 멘탈이 단단해졌다.`; } }
    ] },
  { id: 'leak', w: 1, cond: () => monOf(S.month) >= 6 && monOf(S.month) <= 8, who: null,
    title: '장마철 연습실 누수', text: () => `장맛비에 연습실 천장에서 물이 샌다. 바닥 곳곳에 양동이가 놓였다.`,
    choices: [
      { t: '바로 수리한다 (300만 원)', f: () => { addMoney(-300); return `하루 만에 수리를 마쳤다. 연습은 차질 없이 이어진다.`; } },
      { t: '장마가 끝날 때까지 버틴다', f: () => { allM(m => addStress(m, 8)); return `눅눅한 연습실에서 땀과 빗물이 뒤섞인다. 전원 스트레스가 올랐다.`; } }
    ] },
  { id: 'mirror', w: 2, cond: () => true, who: 'random',
    title: '거울 앞에서', text: c => `${J(c.m.name, '이', '가')} 모니터링 영상을 보다가 "나만 너무 평범한 것 같아요"라며 풀이 죽었다.`,
    choices: [
      { t: '장점을 하나하나 짚어 준다', f: c => { addTrust(c.m, 5); gainStat(c.m, 'me', 6); return `${J(c.m.name, '은', '는')} 쑥스러워하면서도 고개를 들었다. (신뢰 +5)`; } },
      { t: '스타일리스트 상담을 잡는다 (150만 원)', f: c => { addMoney(-150); const g = gainStat(c.m, 'vi', 14); gainStat(c.m, 'ch', 6); return `새 헤어스타일에 ${J(c.m.name, '은', '는')} 거울 앞을 떠나지 못했다. (비주얼 +${g})`; } }
    ] },
  { id: 'cook', w: 2, cond: () => true, who: 'random',
    title: '숙소 요리 대작전', text: c => `${J(c.m.name, '이', '가')} 멤버들을 위해 직접 저녁을 차리겠다고 나섰다. 부엌에서 연기가 조금 나는 것 같기도 하다.`,
    choices: [
      { t: '다 같이 맛있게 먹는다', f: () => { addTeam(4); allM(m => addStress(m, -6)); return `생각보다 맛있었다! 숙소에 웃음꽃이 피었다. (팀워크 +4)`; } },
      { t: '브이로그로 찍어 올린다', f: c => { const g = addFans(S.debuted ? fanUnit() * 1.2 : 400); c.m.pop += g; gainStat(c.m, 'va', 6); return `엉성한 요리 과정이 오히려 귀엽다는 반응! 팬 ${fmtFans(g)}명 증가.`; } }
    ] },
  { id: 'battle', w: 1.5, cond: () => !S.debuted, who: 'dancer',
    title: '동네 댄스 배틀', text: c => `구청에서 여는 청소년 댄스 배틀 대회 포스터가 붙었다. ${J(c.m.name, '이', '가')} 나가 보고 싶다고 눈을 반짝인다.`,
    choices: [
      { t: '출전시킨다', f: c => { if (c.m.s.da + rint(0, 80) >= 150) { addMoney(300); addFans(500); c.m.pop += 500; addTrust(c.m, 4); return `${J(c.m.name, '이', '가')} 우승했다! 상금 300만 원과 함께 동네의 작은 스타가 되었다.`; } addStress(c.m, 10); gainStat(c.m, 'da', 8); return `아쉽게 예선에서 떨어졌다. 그래도 큰 무대를 경험한 것만으로도 배운 게 많다.`; } },
      { t: '지금은 연습에 집중하자고 한다', f: c => { addTrust(c.m, -2); return `${J(c.m.name, '은', '는')} 아쉬운 듯 포스터를 한 번 더 쳐다봤다.`; } }
    ] },
  { id: 'survival', w: 1.5, once: 1, cond: () => !S.debuted && S.month >= 4, who: null,
    title: '서바이벌 프로그램 섭외', text: () => `방송국에서 걸그룹 서바이벌 프로그램 출연 제안이 왔다. 데뷔 전 얼굴을 알릴 기회지만, 경쟁이 치열하고 몸과 마음이 크게 지칠 것이다.`,
    choices: [
      { t: '출연한다', f: () => { let g = 0; allM(m => { const v = Math.round((perf(m) * 30 + rint(0, 3000))); m.pop += v; g += v; addStress(m, 22); gainStat(m, 'me', 10); gainStat(m, 'ex', 10); }); addFans(g * 0.6); addTeam(6); return `혹독한 경연 끝에 멤버들의 이름이 알려졌다. 데뷔 전부터 팬 ${fmtFans(g * 0.6)}명이 생겼다! (전원 스트레스 크게 증가)`; } },
      { t: '거절한다', f: () => `차근차근 실력을 쌓는 길을 택했다.` }
    ] },
  { id: 'dog', w: 1, once: 1, cond: () => S.month >= 3, who: 'random',
    title: '작은 손님', text: c => `${J(c.m.name, '이', '가')} 비 오는 날 회사 앞에서 떨고 있던 강아지를 안고 들어왔다. 키우면 안 되냐며 대표님을 바라본다.`,
    choices: [
      { t: '숙소 식구로 맞이한다 (매달 10만 원)', f: c => { S.dog = true; S.flags.dogName = pick(['구름이', '콩떡이', '별이', '보리', '솜이']); addTrust(c.m, 6); return `강아지의 이름은 ‘${S.flags.dogName}’. 이제 매달 멤버들의 스트레스가 조금씩 줄어든다.`; } },
      { t: '좋은 입양처를 찾아 준다', f: c => { addTrust(c.m, 1); return `동네 동물병원의 도움으로 따뜻한 가족을 찾아 주었다.`; } }
    ] },
  { id: 'friend', w: 1.5, cond: () => true, who: 'random',
    title: '외국인 친구', text: c => `${J(c.m.name, '이', '가')} 같은 건물 댄스 학원에 다니는 외국인 친구를 사귀었다. 요즘 둘이 서로 말을 가르쳐 준다고 한다.`,
    choices: [{ t: '좋은 친구네!', f: c => { const g = gainStat(c.m, 'la', 18); return `${nm(c.m)}의 외국어 실력이 부쩍 늘었다. (외국어 +${g})`; } }] },
  { id: 'leaderburden', w: 1.5, cond: () => S.leader && S.members.some(m => m.id === S.leader), who: 'leader',
    title: '리더의 무게', text: c => `리더 ${J(c.m.name, '이', '가')} "제가 리더 자격이 있을까요?"라며 조심스럽게 털어놓았다.`,
    choices: [
      { t: '너라서 리더라고 말해 준다', f: c => { addTrust(c.m, 6); gainStat(c.m, 'me', 8); addTeam(3); return `${J(c.m.name, '은', '는')} 다시 멤버들 앞에 섰다. 목소리에 힘이 생겼다. (팀워크 +3)`; } },
      { t: '짐을 나눠 질 부리더를 정한다', f: c => { addStress(c.m, -15); addTeam(2); return `한결 가벼워진 표정이다. 멤버들도 서로를 더 챙기기 시작했다.`; } }
    ] },
  // ---------- 데뷔 후 ----------
  { id: 'rumor', w: 1.5, cond: () => S.debuted && fameOf() >= 25, who: 'pop',
    title: '열애설 오보', text: c => `연예 매체에 ${nm(c.m)}의 열애설 기사가 떴다. 사실 친오빠와 찍힌 사진이다.`,
    choices: [
      { t: '즉시 사실관계를 밝힌다', f: c => { addFans(-S.fans * 0.01); addTrust(c.m, 4); return `빠른 해명에 소동은 하루 만에 가라앉았다. 오히려 남매 사진이 귀엽다는 반응도 있다.`; } },
      { t: '무대응으로 일관한다', f: c => { if (R() < 0.5) return `기사는 금세 묻혔다.`; addFans(-S.fans * 0.05); addStress(c.m, 18); return `추측성 글이 퍼지며 팬이 줄었다. ${J(c.m.name, '은', '는')} 크게 상처받았다.`; } }
    ] },
  { id: 'hate', w: 2, cond: () => S.debuted && fameOf() >= 20, who: 'random',
    title: '악성 댓글', text: c => `${J(c.m.name, '이', '가')} 몰래 검색을 하다 악성 댓글을 보고 말았다. 밤새 잠을 못 잔 모양이다.`,
    choices: [
      { t: '법적 대응을 발표한다 (300만 원)', f: c => { addMoney(-300); addTrust(c.m, 6); addStress(c.m, -10); allM(m => addTrust(m, 2)); return `회사가 지켜 준다는 사실에 멤버들이 안도했다. (전원 신뢰 상승)`; } },
      { t: '전문 상담을 받게 한다 (150만 원)', f: c => { addMoney(-150); addStress(c.m, -22); gainStat(c.m, 'me', 10); return `${J(c.m.name, '은', '는')} 상담을 통해 마음을 추슬렀다. (스트레스 크게 감소, 멘탈 상승)`; } },
      { t: '신경 쓰지 말라고 한다', f: c => { addStress(c.m, 10); addTrust(c.m, -4); return `${J(c.m.name, '은', '는')} 고개를 끄덕였지만 표정이 어둡다. (신뢰 -4)`; } }
    ] },
  { id: 'fancam', w: 2, cond: () => S.debuted, who: 'random',
    title: '직캠 역주행', text: c => `몇 달 전 행사에서 찍힌 ${nm(c.m)}의 직캠이 갑자기 조회수 수백만을 찍었다!`,
    choices: [{ t: '대박!', f: c => { const g = addFans(fanUnit() * 5); c.m.pop += g; S.yearScore += 10; return `팬이 ${fmtFans(g)}명 늘었다. 음악방송 PD들의 연락이 이어진다.`; } }] },
  { id: 'varietyoffer', w: 1.5, cond: () => S.debuted && fameOf() >= 30, who: 'funny',
    title: '예능 고정 섭외', text: c => `인기 주말 예능에서 ${J(c.m.name, '을', '를')} 고정 멤버로 원한다는 연락이 왔다.`,
    choices: [
      { t: '수락한다 (+1,500만 원)', f: c => { addMoney(1500); const g = gainStat(c.m, 'va', 15); addStress(c.m, 14); const f = addFans(fanUnit() * 3); c.m.pop += f; return `${J(c.m.name, '은', '는')} 첫 방송부터 웃음을 터뜨렸다. (예능감 +${g}, 팬 ${fmtFans(f)}명 증가)`; } },
      { t: '그룹 활동에 집중한다', f: () => `아쉽지만 지금은 그룹이 먼저다.` }
    ] },
  { id: 'cfoffer', w: 1.2, cond: () => S.debuted && fameOf() >= 40, who: 'visual',
    title: '단독 광고 제안', text: c => `화장품 브랜드가 ${J(c.m.name, '을', '를')} 단독 모델로 쓰고 싶다고 한다.`,
    choices: [
      { t: '단독 모델로 계약한다 (+3,000만 원)', f: c => { addMoney(3000); c.m.pop += 20000; addTeam(-4); return `광고가 걸리자 ${nm(c.m)}의 인기가 치솟았다. 다만 멤버들 사이에 미묘한 공기가 흐른다. (팀워크 -4)`; } },
      { t: '그룹 광고로 역제안한다 (+2,000만 원)', f: () => { addMoney(2000); addTeam(4); allM(m => m.pop += 6000); return `브랜드가 흔쾌히 받아들였다. 네 사람이 함께한 광고가 공개됐다. (팀워크 +4)`; } }
    ] },
  { id: 'letter', w: 2, cond: () => S.debuted, who: 'stress',
    title: '손편지', text: c => `팬카페를 통해 ${nm(c.m)}에게 두툼한 손편지 묶음이 도착했다. "언니 덕분에 힘든 시기를 버텼어요."`,
    choices: [{ t: '전해 준다', f: c => { addStress(c.m, -16); gainStat(c.m, 'me', 6); return `${J(c.m.name, '은', '는')} 편지를 한 장 한 장 읽다가 결국 울음을 터뜨렸다. 좋은 눈물이다.`; } }] },
  { id: 'stalker', w: 1, cond: () => S.debuted && fameOf() >= 45, who: null,
    title: '숙소 앞 낯선 사람들', text: () => `밤마다 숙소 앞을 서성이는 사람들이 있다. 멤버들이 불안해한다.`,
    choices: [
      { t: '경비를 강화한다 (500만 원)', f: () => { addMoney(-500); allM(m => { addStress(m, -8); addTrust(m, 3); }); return `경비 인력을 두고 출입을 관리하자 멤버들이 안심했다.`; } },
      { t: '숙소를 옮긴다 (1,500만 원)', f: () => { addMoney(-1500); allM(m => { addStress(m, -18); addTrust(m, 4); }); return `새 숙소는 조용하고 안전하다. 멤버들이 오랜만에 푹 잤다.`; } }
    ] },
  { id: 'faint', w: 3, cond: () => S.members.some(m => m.stress >= 90), who: 'stress',
    title: '무대 뒤에서', text: c => `${J(c.m.name, '이', '가')} 리허설을 마치고 대기실에서 쓰러졌다. 과로라고 한다.`,
    choices: [
      { t: '한 달 동안 완전히 쉬게 한다', f: c => { c.m.restLock = 1; addStress(c.m, -30); addTrust(c.m, 8); addMoney(-100); return `다음 달 ${J(c.m.name, '은', '는')} 일정 없이 쉰다. 회사가 자신을 아낀다는 걸 느꼈다. (신뢰 +8)`; } },
      { t: '치료만 받고 복귀시킨다', f: c => { addStress(c.m, -12); addTrust(c.m, -10); addMoney(-100); return `${J(c.m.name, '은', '는')} 링거를 맞고 다시 무대에 섰다. 하지만 대표님을 보는 눈빛이 예전 같지 않다. (신뢰 -10)`; } }
    ] },
  { id: 'composer', w: 1.2, cond: () => S.debuted, who: null,
    title: '작곡가의 제안', text: () => `히트곡 메이커로 유명한 작곡가가 아껴 둔 곡이 있다며 연락해 왔다.`,
    choices: [
      { t: '곡을 산다 (2,000만 원)', f: () => { addMoney(-2000); S.nextAlbumBonus += 70; return `다음 앨범의 완성도가 크게 오른다.`; } },
      { t: '사양한다', f: () => `우리만의 색을 찾기로 했다.` }
    ] },
  { id: 'festival', w: 1.2, cond: () => S.debuted && fameOf() >= 45, who: null,
    title: '해외 페스티벌 초청', text: () => `해외 대형 음악 페스티벌에서 초청장이 왔다. 낯선 무대지만 큰 기회다.`,
    choices: [
      { t: '참가한다 (+1,500만 원)', f: () => { addMoney(1500); const la = S.members.reduce((t, m) => t + m.s.la, 0) / S.members.length; const g = addFans(fanUnit() * (3 + la / 150)); allM(m => { addStress(m, 10); gainStat(m, 'la', 5); }); S.yearScore += 10; return `현지 관객들이 함께 춤을 췄다! 외국어 실력이 좋을수록 반응이 컸다. (팬 ${fmtFans(g)}명 증가)`; } },
      { t: '국내 활동에 집중한다', f: () => `다음 기회를 기약했다.` }
    ] },
  { id: 'solo', w: 1, cond: () => S.debuted && fameOf() >= 45 && S.members.some(m => m.trust >= 60), who: 'trusted',
    title: '솔로곡의 꿈', text: c => `${J(c.m.name, '이', '가')} 조심스럽게 자작곡 데모를 내밀었다. 언젠가 자기 이름으로 노래를 내고 싶다고 한다.`,
    choices: [
      { t: '솔로 싱글을 지원한다 (1,500만 원)', f: c => { addMoney(-1500); const g = addFans(fanUnit() * 4); c.m.pop += g * 2; addTrust(c.m, 10); gainStat(c.m, 'ex', 12); addTeam(-3); return `솔로 싱글이 좋은 반응을 얻었다! ${J(c.m.name, '은', '는')} 한층 성숙해졌다. (신뢰 +10)`; } },
      { t: '지금은 그룹이 먼저라고 설득한다', f: c => { addTrust(c.m, -5); return `${J(c.m.name, '은', '는')} 데모를 서랍 속에 넣었다. (신뢰 -5)`; } }
    ] },
  { id: 'campus', w: 1.5, cond: () => S.debuted && [5, 10].includes(monOf(S.month)), who: null,
    title: '대학 축제 시즌', text: () => `대학 축제 섭외 요청이 쏟아진다. 하루에 몇 곳씩 돌아야 하는 강행군이다.`,
    choices: [
      { t: '축제 투어를 돈다', f: () => { const inc = 300 + fameOf() * 40; addMoney(inc); const g = addFans(fanUnit() * 2.5); allM(m => addStress(m, 14)); return `대학생들의 떼창이 쏟아졌다! 수입 ${fmtMoney(inc)}, 팬 ${fmtFans(g)}명 증가. (전원 스트레스 증가)`; } },
      { t: '몇 곳만 골라 간다', f: () => { addMoney(200); addFans(500); return `무리하지 않고 즐겁게 다녀왔다.`; } }
    ] },
  { id: 'fanvote', w: 1, cond: () => S.debuted && !S.flags.fanConcept, who: null,
    title: '팬카페 콘셉트 투표', text: () => { S.flags.voteC = pick(Object.keys(CONCEPTS)); return `팬카페에서 ‘다음 앨범에서 보고 싶은 콘셉트’ 투표가 열렸다. 1위는 ‘${CONCEPTS[S.flags.voteC].name}’!`; },
    choices: [
      { t: '참고하겠다고 답한다', f: () => { S.flags.fanConcept = S.flags.voteC; return `다음 앨범을 ‘${CONCEPTS[S.flags.voteC].name}’ 콘셉트로 내면 완성도가 10% 오른다.`; } },
      { t: '우리 계획대로 간다', f: () => `팬들의 마음은 잘 알아 두었다.` }
    ] }
];

function eventWho(type) {
  const ms = S.members;
  if (!ms.length) return null;
  switch (type) {
    case 'random': case 'pair': return pick(ms);
    case 'best': return [...ms].sort((a, b) => perf(b) - perf(a))[0];
    case 'stress': return highStressMember();
    case 'dancer': return topBy('da');
    case 'funny': return topBy('va');
    case 'visual': return topBy('vi');
    case 'pop': return [...ms].sort((a, b) => b.pop - a.pop)[0];
    case 'leader': return ms.find(m => m.id === S.leader) || pick(ms);
    case 'trusted': return [...ms].sort((a, b) => b.trust - a.trust)[0];
  }
  return null;
}
function pickEvent() {
  const pool = EVENTS.filter(e => !(e.once && S.seen[e.id]) && e.cond() && (S.seen[e.id] || -99) < S.month - 4);
  if (!pool.length) return null;
  let tot = pool.reduce((t, e) => t + e.w, 0), r = R() * tot;
  for (const e of pool) { r -= e.w; if (r <= 0) return e; }
  return pool[0];
}
function removeMember(m, why) {
  S.members = S.members.filter(x => x.id !== m.id);
  S.left.push({ name: m.name, why, month: S.month, look: m.look });
  if (S.leader === m.id) S.leader = S.members[0] ? S.members[0].id : null;
  delete S.schedule[m.id];
}
