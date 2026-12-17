// ===== 게임 데이터 =====
const STATS = [
  ['vo', '보컬'], ['da', '댄스'], ['ra', '랩'], ['ex', '표현력'], ['vi', '비주얼'], ['ch', '매력'],
  ['va', '예능감'], ['ac', '연기'], ['la', '외국어'], ['st', '체력'], ['me', '멘탈']
];
const STAT_NAME = Object.fromEntries(STATS);
STAT_NAME.stress = '스트레스'; STAT_NAME.trust = '신뢰'; STAT_NAME.pop = '개인 인기';

const SURNAMES = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍', '유', '고', '문', '양', '손', '배', '백', '허', '남', '심'];
const GIVEN = ['서연', '하린', '지우', '유나', '채원', '예린', '수아', '다인', '민서', '소율', '하은', '나연', '시은', '가윤', '아린', '연우', '리아', '세아', '다온', '서윤', '은채', '보라', '지안', '라희', '채이', '소이', '해솔', '여름', '나래', '가을', '이안', '로아', '주아', '도희', '선아', '유진', '혜원', '지수', '단비', '별이'];
const STAGE_NAMES = ['루나', '세리', '아리', '유키', '미오', '레아', '노아', '제이', '비비', '엘리', '하나', '키키', '로제타', '시엘', '모모', '니나', '엔젤', '라라', '솔', '이브', '제나', '코코', '벨', '앨리'];
const HOMETOWNS = ['서울', '부산', '대구', '광주', '대전', '제주', '전주', '강릉', '여수', '춘천', '청주', '포항', '목포', '수원', '인천', '창원'];

const PERSONAS = {
  bright: { name: '해맑음', stressMod: 0.9, lines: {
    good: ['오늘 완전 잘 된 것 같아요! 대표님 봤어요?', '헤헤, 저 오늘 칭찬 받았어요!'],
    normal: ['오늘도 열심히 했어요!', '내일은 더 잘할 거예요!'],
    tired: ['조금… 아주 조금 힘들어요.', '웃는 것도 힘이 드네요…'],
    rest: ['푹 쉬니까 날아갈 것 같아요!', '충전 완료! 다시 달려요!'],
    fail: ['오늘은 몸이 말을 안 들어요… 죄송해요.', '울면 안 되는데…'] } },
  cool: { name: '시크함', stressMod: 1.0, lines: {
    good: ['…괜찮았죠? 알아요.', '이 정도면 나쁘지 않네요.'],
    normal: ['할 만큼 했어요.', '내일 이어서 할게요.'],
    tired: ['…말 걸지 마세요. 피곤해요.', '오늘은 좀 쉬고 싶네요.'],
    rest: ['오랜만에 조용히 쉬었어요.', '…고마워요, 쉬게 해 줘서.'],
    fail: ['집중이 안 돼요. 오늘은 안 되겠어요.', '저답지 않네요.'] } },
  quirky: { name: '엉뚱함', stressMod: 0.95, lines: {
    good: ['저 방금 우주의 기운을 느꼈어요!', '선생님이 저보고 천재래요. 저도 알았어요!'],
    normal: ['오늘 연습실 거울이랑 친해졌어요.', '배운 거 꿈에서 복습할게요!'],
    tired: ['배터리 3%… 충전기 어디 있죠…', '뇌가 말랑말랑해졌어요…'],
    rest: ['구름 모양 세면서 놀았어요!', '숙소 화분한테 이름 지어 줬어요.'],
    fail: ['오늘은 발이 제 말을 안 들어요…', '음… 오늘은 외계인이 방해했어요.'] } },
  diligent: { name: '성실함', stressMod: 1.05, lines: {
    good: ['목표했던 만큼 해냈어요. 기록해 둘게요.', '연습한 보람이 있네요!'],
    normal: ['오늘 배운 내용 정리했어요.', '꾸준히 하면 늘 거예요.'],
    tired: ['조금만 더 하면 되는데… 몸이 무거워요.', '쉬어야 하는 걸 알면서도 불안해요.'],
    rest: ['쉬는 것도 연습이라고 하셨죠?', '덕분에 머리가 맑아졌어요.'],
    fail: ['제가 부족했어요. 다시 할게요.', '이러면 안 되는데…'] } },
  sensitive: { name: '섬세함', stressMod: 1.15, lines: {
    good: ['노래하는데 마음이 울렸어요.', '오늘은 제 표현이 전해진 것 같아요.'],
    normal: ['오늘 느낀 걸 일기에 적어 둘게요.', '조금씩 나아지고 있는 거겠죠?'],
    tired: ['요즘 자꾸 눈물이 나요…', '다들 저보다 잘하는 것 같아요.'],
    rest: ['따뜻한 차 마시며 쉬었어요.', '마음이 한결 편해졌어요.'],
    fail: ['오늘은… 아무것도 못 하겠어요.', '죄송해요, 마음이 너무 무거워요.'] } },
  easygoing: { name: '털털함', stressMod: 0.85, lines: {
    good: ['오, 오늘 좀 했다! 맛있는 거 사 주세요!', '이 정도면 데뷔각 아니에요?'],
    normal: ['무난무난~ 내일도 무난하게!', '배고파요. 그거 말곤 괜찮아요.'],
    tired: ['아이고 삭신이야…', '오늘은 진짜 빡셌어요.'],
    rest: ['자고 먹고 자고! 최고!', '역시 휴식이 최고예요.'],
    fail: ['에이, 오늘은 안 되는 날이에요.', '내일 두 배로 할게요, 진짜로요.'] } }
};

const TRAITS = {
  hard: { name: '노력파', desc: '레슨 효과 20% 증가' },
  iron: { name: '강철 체력', desc: '스트레스가 덜 쌓임' },
  glass: { name: '여린 마음', desc: '스트레스가 잘 쌓이지만 표현력이 빨리 오름' },
  mood: { name: '분위기 메이커', desc: '매달 팀워크 상승' },
  camera: { name: '카메라 체질', desc: '팬 증가 25% 증가' },
  abroad: { name: '해외파', desc: '외국어가 뛰어나고 해외 활동에 강함' },
  funny: { name: '예능 천재', desc: '예능 출연 수입과 효과 증가' },
  practice: { name: '연습 벌레', desc: '자율 연습 효과 두 배' },
  stage: { name: '무대 체질', desc: '음악방송·공연 효과 증가' },
  late: { name: '대기만성', desc: '처음 2년은 더디지만 그 뒤 크게 성장' },
  visual: { name: '얼굴 천재', desc: '비주얼이 뛰어나고 광고에 강함' },
  leader: { name: '리더십', desc: '리더일 때 팀워크와 멘탈이 오름' }
};

// 일정 활동
// cat: lesson / rest / work, when: pre(연습생만) post(데뷔 후) any
const ACTS = [
  { id: 'vocal', name: '보컬 레슨', sym: '♪', cat: 'lesson', cost: 30, stress: 9, gain: { vo: 14, ex: 2, la: 0 }, when: 'any' },
  { id: 'dance', name: '댄스 레슨', sym: '✧', cat: 'lesson', cost: 30, stress: 11, gain: { da: 14, st: 3 }, when: 'any' },
  { id: 'rap', name: '랩 레슨', sym: '♬', cat: 'lesson', cost: 25, stress: 9, gain: { ra: 14, ex: 2 }, when: 'any' },
  { id: 'acting', name: '연기 수업', sym: '❦', cat: 'lesson', cost: 35, stress: 9, gain: { ac: 13, ex: 4 }, when: 'any' },
  { id: 'lang', name: '외국어 수업', sym: '✈', cat: 'lesson', cost: 25, stress: 7, gain: { la: 15 }, when: 'any' },
  { id: 'fitness', name: '피트니스', sym: '♨', cat: 'lesson', cost: 20, stress: 8, gain: { st: 15, vi: 2 }, when: 'any' },
  { id: 'media', name: '미디어 트레이닝', sym: '◎', cat: 'lesson', cost: 30, stress: 7, gain: { va: 12, me: 4 }, when: 'any' },
  { id: 'beauty', name: '뷰티·스타일 수업', sym: '❀', cat: 'lesson', cost: 40, stress: 4, gain: { vi: 10, ch: 5 }, when: 'any' },
  { id: 'express', name: '무대 표현 수업', sym: '☾', cat: 'lesson', cost: 35, stress: 9, gain: { ex: 13, ch: 3 }, when: 'any' },
  { id: 'team', name: '합동 연습', sym: '✿', cat: 'lesson', cost: 15, stress: 10, gain: { da: 6, vo: 5, ex: 2 }, team: 1, when: 'any' },
  { id: 'self', name: '자율 연습', sym: '✎', cat: 'lesson', cost: 0, stress: 7, gain: {}, self: 1, when: 'any' },
  { id: 'counsel', name: '멘탈 코칭', sym: '♡', cat: 'lesson', cost: 30, stress: -8, gain: { me: 12 }, trust: 1, when: 'any' },
  { id: 'rest', name: '숙소 휴식', sym: '☁', cat: 'rest', cost: 0, stress: -24, gain: {}, trust: 1, when: 'any' },
  { id: 'outing', name: '외출·쇼핑', sym: '♣', cat: 'rest', cost: 30, stress: -38, gain: { ch: 2 }, trust: 3, when: 'any' },
  { id: 'vlog', name: '브이로그 촬영', sym: '▶', cat: 'work', cost: 0, stress: 5, gain: { va: 3, ch: 3 }, fan: { base: 120, rate: .006, stat: ['ch', 'va'] }, income: () => 0, when: 'any' },
  { id: 'musicshow', name: '음악방송', sym: '★', cat: 'work', cost: 0, stress: 13, gain: { ex: 4, da: 2, vo: 2 }, fan: { base: 700, rate: .02, stat: ['vo', 'da', 'ex'] }, income: () => 10, promo: 1, when: 'post', req: S => S.promo > 0 ? null : '앨범 활동 기간에만' },
  { id: 'event', name: '행사 무대', sym: '♫', cat: 'work', cost: 0, stress: 12, gain: { ex: 2, st: 2 }, fan: { base: 150, rate: .004, stat: ['vo', 'da'] }, income: f => 80 + f * 6, when: 'post' },
  { id: 'radio', name: '라디오 출연', sym: '◉', cat: 'work', cost: 0, stress: 6, gain: { vo: 3, va: 3 }, fan: { base: 150, rate: .003, stat: ['vo', 'va'] }, income: f => 40 + f * 2, when: 'post' },
  { id: 'variety', name: '예능 출연', sym: '☺', cat: 'work', cost: 0, stress: 11, gain: { va: 6, me: 2 }, fan: { base: 400, rate: .01, stat: ['va', 'ch'] }, income: f => 100 + f * 8, when: 'post', req: S => fameOf(S) >= 15 ? null : '인지도 15 이상' },
  { id: 'photo', name: '화보 촬영', sym: '◇', cat: 'work', cost: 0, stress: 7, gain: { vi: 3, ch: 3 }, fan: { base: 200, rate: .004, stat: ['vi', 'ch'] }, income: f => 100 + f * 8, when: 'post', req: S => fameOf(S) >= 20 ? null : '인지도 20 이상' },
  { id: 'cf', name: '광고 촬영', sym: '♛', cat: 'work', cost: 0, stress: 8, gain: { vi: 2, ch: 3 }, fan: { base: 300, rate: .005, stat: ['vi', 'ch'] }, income: f => 300 + f * 25, when: 'post', req: (S, m) => fameOf(S) < 35 ? '인지도 35 이상' : m.s.vi < 200 ? '비주얼 200 이상' : null },
  { id: 'drama', name: '드라마 출연', sym: '❖', cat: 'work', cost: 0, stress: 13, gain: { ac: 8, ex: 3 }, fan: { base: 800, rate: .015, stat: ['ac', 'vi'] }, income: f => 200 + f * 15, when: 'post', req: (S, m) => fameOf(S) < 30 ? '인지도 30 이상' : m.s.ac < 220 ? '연기 220 이상' : null },
  { id: 'abroadpr', name: '해외 프로모션', sym: '✈', cat: 'work', cost: 0, stress: 13, gain: { la: 4 }, fan: { base: 500, rate: .012, stat: ['la', 'ch'] }, income: f => 150 + f * 10, when: 'post', req: (S, m) => fameOf(S) < 30 ? '인지도 30 이상' : m.s.la < 150 ? '외국어 150 이상' : null },
  { id: 'fansign', name: '팬사인회', sym: '✉', cat: 'work', cost: 0, stress: 3, gain: { ch: 4 }, fan: { base: 100, rate: .006, stat: ['ch'] }, income: () => 0, trust: 1, when: 'post' }
];
const ACT = Object.fromEntries(ACTS.map(a => [a.id, a]));

const CONCEPTS = {
  fresh: { name: '청량', w: { vo: .35, ch: .35, st: .3 }, color: '#7fd6ff' },
  crush: { name: '걸크러시', w: { da: .4, ra: .3, ex: .3 }, color: '#ff5f7a' },
  cute: { name: '큐트', w: { ch: .4, va: .3, vi: .3 }, color: '#ff9ec7' },
  dreamy: { name: '몽환', w: { vo: .4, ex: .35, vi: .25 }, color: '#b9a3ff' },
  retro: { name: '레트로', w: { vo: .35, da: .35, ex: .3 }, color: '#ffc46b' },
  elegant: { name: '우아', w: { vo: .3, vi: .35, ex: .35 }, color: '#c9e7d6' }
};
const ALBUM_TYPES = {
  single: { name: '싱글', cost: 1200, q: .8, sales: .6 },
  mini: { name: '미니 앨범', cost: 2500, q: 1, sales: 1 },
  full: { name: '정규 앨범', cost: 6000, q: 1.3, sales: 1.8 }
};
const SONG_WORDS1 = ['별빛', '여름', '첫사랑', '은하수', '체리', '라일락', '파도', '달빛', '유리구슬', '네온', '꿈결', '솜사탕', '불꽃', '초콜릿', '무지개', '새벽', '레몬', '비밀', '오로라', '하늘'];
const SONG_WORDS2 = ['신호', '소나타', '편지', '정원', '파티', '열차', '마법', '왈츠', '여행', '고백', '리듬', '노을', '약속', '퍼레이드', '탐험', '판타지', '스텝', '선물'];
const GROUP_NAME_IDEAS = ['STELLA', 'Lumière', 'PRISMA', 'Miracle Ribbon', 'aurora:B', 'Sugar Comet', 'LUNEA', 'Polaris', 'Twinkle Days', 'CELESTE', 'Rosette', 'Moonlit', 'NOVA:4', 'Lilia', 'Starry Mint', 'Crystal Bell'];

const FACILITIES = {
  practice: { name: '연습실', desc: '레슨 효과 +12%/단계', cost: [0, 2000, 5000, 12000] },
  dorm: { name: '숙소', desc: '스트레스 덜 쌓이고 휴식 효과 증가', cost: [0, 1500, 4000, 10000] },
  studio: { name: '녹음 스튜디오', desc: '앨범 완성도 +15%/단계', cost: [0, 3000, 7000, 15000] },
  manager: { name: '매니지먼트팀', desc: '활동 수입 +15%/단계 (월급 단계당 100만 원)', cost: [0, 1000, 3000, 8000] }
};

const RIVALS = [
  { name: 'HALO:N', co: '스카이원 엔터', base: 300, growth: 5.4, color: '#5b6cff' },
  { name: 'Peachlet', co: '모모 뮤직', base: 240, growth: 4.4, color: '#ff8aa8' },
  { name: 'VIOLETTA', co: 'V&M', base: 200, growth: 4.9, color: '#9b6bff' },
  { name: 'ORBIT9', co: '블루웨일', base: 160, growth: 4.1, color: '#2fb6c9' },
  { name: 'Candy Sol', co: '해밀 엔터', base: 120, growth: 3.6, color: '#ffb23f' }
];

// 그룹 엔딩 (위에서부터 먼저 맞는 것)
const GROUP_ENDINGS = [
  { id: 'bankrupt', title: '꿈의 끝, 파산', text: '회사 통장이 바닥을 드러냈다. 멤버들은 각자 다른 회사로 흩어졌지만, 연습실에서 함께 흘린 땀은 아무도 잊지 않았다.' },
  { id: 'nodebut', title: '데뷔하지 못한 별들', text: '3년의 연습생 생활 끝에 그룹은 끝내 무대에 서지 못했다. 그래도 그 시간은 네 소녀에게 평생의 친구를 남겼다.' },
  { id: 'apart', title: '각자의 자리에서', text: '그룹은 끝내 다시 모이지 않았다. 네 사람은 각자의 무대에서 빛나고 있고, 가끔 서로의 작품에 몰래 축하 화환을 보낸다.' },
  { id: 'reunion', title: '다시 모인 별들', text: '긴 휴식기 끝에 돌아온 완전체 무대. 팬들은 그 첫 소절에서 모두 울었다. 흩어져 봤기에 더 단단해진 그룹이 되었다.' },
  { id: 'disband', title: '흩어진 퍼즐', text: '멤버들이 하나둘 팀을 떠나면서 그룹은 사실상 해체되었다. 대표는 텅 빈 연습실에서 오래도록 불을 끄지 못했다.' },
  { id: 'legend', title: '전설이 된 걸그룹', text: '대상을 몇 번이나 거머쥔 그들은 K팝 역사에 이름을 새겼다. 작은 기획사의 기적은 이제 교과서처럼 이야기된다.' },
  { id: 'global', title: '세계를 홀린 소녀들', text: '월드 투어 매진 행렬. 세계 곳곳의 팬들이 한국어로 노래를 따라 부른다. 그들의 무대에는 국경이 없다.' },
  { id: 'national', title: '국민 걸그룹', text: '아이부터 어르신까지 모두가 그들의 노래를 흥얼거린다. 길거리에서, 운동회에서, 결혼식에서 그들의 노래가 흐른다.' },
  { id: 'artist', title: '실력파 아티스트', text: '화려한 수상은 많지 않았지만, 음악을 아는 사람들은 그들을 최고의 라이브 그룹으로 꼽는다.' },
  { id: 'miracle', title: '중소의 기적', text: '음악방송 1위를 몇 번이고 차지하며 작은 기획사의 반란을 증명했다. 업계는 이제 대표의 다음 그룹을 기다린다.' },
  { id: 'longrun', title: '오래도록 함께', text: '큰 영광은 없었지만 네 사람은 여전히 함께 무대에 선다. 팬들은 그들의 우정을 가장 큰 자랑으로 여긴다.' },
  { id: 'quiet', title: '조용한 작별', text: '계약 기간이 끝나고 그룹은 조용히 활동을 마무리했다. 마지막 콘서트에서 네 사람은 웃으며 손을 흔들었다.' }
];
// 멤버 엔딩
const MEMBER_ENDINGS = [
  { id: 'bigactor', title: '대배우', cond: m => (m.awards || []).some(a => a.name === '연기대상 대상') },
  { id: 'nationalmc', title: '국민 MC', cond: m => (m.awards || []).some(a => a.name === '연예대상 대상') },
  { id: 'soloqueen', title: '솔로 퀸', cond: m => (m.soloWins || 0) >= 3 },
  { id: 'filmstar', title: '스크린 스타', cond: m => (m.works || []).filter(w => w.kind === '영화').length >= 2 },
  { id: 'musical', title: '뮤지컬 디바', cond: m => m.s.vo >= 420 && m.s.ac >= 320 },
  { id: 'worldstar', title: '월드 스타', cond: m => m.s.la >= 450 && m.pop >= 300000 },
  { id: 'diva', title: '솔로 디바', cond: m => m.s.vo >= 650 },
  { id: 'performer', title: '퍼포먼스 퀸', cond: m => m.s.da >= 650 },
  { id: 'actress', title: '주연 배우', cond: m => m.s.ac >= 520 },
  { id: 'rapper', title: '힙합 아티스트', cond: m => m.s.ra >= 600 },
  { id: 'mc', title: '예능 대세', cond: m => m.s.va >= 520 },
  { id: 'model', title: '톱 모델', cond: m => m.s.vi >= 600 },
  { id: 'producer', title: '프로듀서', cond: m => m.s.ex >= 500 && m.s.vo >= 400 },
  { id: 'director', title: '기획사 이사', cond: m => m.trust >= 95 },
  { id: 'trainer', title: '아이돌 트레이너', cond: m => (m.s.vo + m.s.da) >= 700 },
  { id: 'abroad', title: '해외 활동가', cond: m => m.s.la >= 400 },
  { id: 'ordinary', title: '평범한 행복', cond: () => true }
];
const MEMBER_ENDING_TEXT = {
  worldstar: n => `${J(n, '은', '는')} 세계 무대에서 이름만으로 공연장을 채우는 월드 스타가 되었다.`,
  diva: n => `${esc(n)}의 솔로 앨범은 발매하자마자 음원 차트를 휩쓸었다. 사람들은 그녀를 '시대의 목소리'라고 부른다.`,
  performer: n => `${J(n, '은', '는')} 무대 위 한 동작 한 동작이 화제가 되는 퍼포먼스 퀸이 되었다.`,
  actress: n => `${J(n, '은', '는')} 연기력을 인정받아 영화 주연을 맡았고, 신인 연기상을 받았다.`,
  rapper: n => `${esc(n)}의 랩은 힙합 팬들까지 인정했다. 직접 쓴 가사로 낸 앨범이 큰 호평을 받았다.`,
  mc: n => `${J(n, '은', '는')} 주말 예능 고정 MC가 되어 안방극장의 웃음을 책임지고 있다.`,
  model: n => `${J(n, '은', '는')} 해외 명품 브랜드의 얼굴이 되어 런웨이와 화보를 누빈다.`,
  producer: n => `${J(n, '은', '는')} 후배 그룹의 곡을 만드는 프로듀서로 새로운 길을 열었다.`,
  director: n => `${J(n, '은', '는')} 대표 곁에 남아 기획사의 이사가 되었다. 다음 세대 연습생들의 든든한 언니다.`,
  trainer: n => `${J(n, '은', '는')} 자신이 배운 모든 것을 나누는 트레이너가 되어 후배들을 길러 내고 있다.`,
  abroad: n => `${J(n, '은', '는')} 해외로 건너가 현지 그룹의 멤버이자 MC로 활약하고 있다.`,
  bigactor: n => `${J(n, '은', '는')} 연기대상 대상을 받은 뒤 할리우드 영화의 주연까지 맡았다. 아이돌 출신이라는 말은 이제 아무도 하지 않는다.`,
  nationalmc: n => `${J(n, '은', '는')} 연예대상을 거머쥐고 국민 MC가 되었다. 주말 저녁마다 온 가족이 그녀의 진행을 보며 웃는다.`,
  soloqueen: n => `${J(n, '은', '는')} 솔로 앨범마다 1위를 휩쓸며 ‘솔로 퀸’이라는 별명을 얻었다. 그룹 앨범이 나올 때면 다시 막내처럼 연습실에 나타난다.`,
  filmstar: n => `${J(n, '은', '는')} 극장가의 흥행 보증 수표가 되었다. 첫 영화 시사회 날 대표님이 보낸 꽃다발은 아직도 말려서 간직하고 있다.`,
  musical: n => `${J(n, '은', '는')} 뮤지컬 무대에 서서 매 공연 기립 박수를 받는 디바가 되었다.`,
  ordinary: n => `${J(n, '은', '는')} 평범한 일상으로 돌아가 대학에 진학했다. 가끔 노래방에서 그 시절 노래를 부른다.`
};
