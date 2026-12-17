// ===== 멤버별 성격·러브스토리·대표 일정·퀘스트 =====
// 그림 번호별 고정 성격
const CHAR = [
  { persona: 'bright', tag: '해맑은 분위기 메이커' },
  { persona: 'sensitive', tag: '수줍은 작사 소녀' },
  { persona: 'diligent', tag: '일곱 번 넘어진 노래 소녀' },
  { persona: 'cool', tag: '무뚝뚝한 새벽의 댄서' }
];
const LOVE_STEPS = [18, 32, 48, 62, 78, 90];
const LOVE_STAGE = m => m.lover ? (m.aff >= 90 ? '약속한 사이' : '비밀 연인') : m.aff >= 60 ? '설렘' : m.aff >= 40 ? '가까운 사이' : m.aff >= 20 ? '신경 쓰이는 사이' : '대표와 멤버';
const ph = m => m.look.photo % 4;
const BN = () => esc(S.boss);
const loversOf = () => S.members.filter(m => m.lover);

function addAff(m, v) { const b = m.aff; m.aff = clamp(Math.round(m.aff + v), 0, 100); return m.aff - b; }
function becomeLover(m) { m.lover = true; m.loverSince = S.month; addTrust(m, 10); }

// 고백 공통 선택지
const confess = (accept, wait) => [
  { t: '나도 좋아한다고 답한다', f: c => { becomeLover(c.m); addAff(c.m, 12); return accept(c); } },
  { t: '조금만 기다려 달라고 한다', f: c => { c.m.waiting = true; addAff(c.m, -6); addStress(c.m, 8); return wait(c); } }
];
const STORIES = [
  [ // 0 해맑음
    { title: '옥상의 비눗방울', text: c => `점심시간, 회사 옥상에서 ${J(c.m.name, '이', '가')} 비눗방울을 불고 있다. "대표님도 한번 불어 보세요! 소원 빌면서요!"`,
      choices: [
        { t: '같이 불며 소원을 빈다', f: c => { addAff(c.m, 8); addStress(c.m, -8); return `무슨 소원을 빌었냐고 묻자 그녀는 "비밀이에요!" 하고 계단으로 도망쳤다. 귀 끝이 빨갛다. (호감도 +8)`; } },
        { t: '사진을 찍어 준다', f: c => { addAff(c.m, 5); gainStat(c.m, 'ch', 4); return `비눗방울 사이로 웃는 사진이 꽤 잘 나왔다. 그녀는 그 사진을 휴대폰 배경 화면으로 바꿨다. (호감도 +5)`; } },
        { t: '연습 시간이라고 돌려보낸다', f: c => { addAff(c.m, 1); gainStat(c.m, 'da', 5); return `"네에…" 그녀는 아쉬운 듯 비눗방울 통을 주머니에 넣었다.`; } }
      ] },
    { title: '소나기', text: c => `갑자기 소나기가 쏟아졌다. 편의점 처마 밑에서 ${J(c.m.name, '이', '가')} 발을 동동 구르고 있다.`,
      choices: [
        { t: '우산을 같이 쓴다', f: c => { addAff(c.m, 10); return `우산 하나에 두 사람. 어깨가 닿을 때마다 그녀는 괜히 큰 소리로 웃었다. (호감도 +10)`; } },
        { t: '우산을 건네고 뛰어간다', f: c => { addAff(c.m, 6); return `다음 날 그녀가 뽀송하게 말린 우산과 직접 구운 쿠키를 들고 왔다. (호감도 +6)`; } },
        { t: '택시를 불러 준다', f: c => { addAff(c.m, 3); addMoney(-3); return `"역시 대표님!" 택시 창문 너머로 손을 흔들었다.`; } }
      ] },
    { title: '바다가 보이는 동네', text: c => `숙소 거실, ${J(c.m.name, '이', '가')} ${esc(c.m.home)} 이야기를 꺼낸다. "우리 동네 바다는 진짜 예뻐요. 언젠가 대표님한테 꼭 보여 주고 싶어요."`,
      choices: [
        { t: '꼭 같이 가자고 약속한다', f: c => { addAff(c.m, 9); c.m.promiseHome = true; return `그녀가 새끼손가락을 내밀었다. "약속이에요. 도장, 복사, 코팅까지!" (호감도 +9)`; } },
        { t: '데뷔하면 그 바다 앞에서 공연하자고 한다', f: c => { addAff(c.m, 5); addTrust(c.m, 6); return `"진짜요?" 그녀의 눈이 반짝였다. 그날 밤 그녀는 연습실에서 가장 늦게 나왔다. (호감도 +5, 신뢰 +6)`; } }
      ] },
    { confess: 1, title: '불꽃놀이 아래에서', text: c => `회사 야유회 날 밤, 모두 불꽃을 올려다보는 사이 ${J(c.m.name, '이', '가')} 대표님의 소매를 잡는다. "대표님, 저… 대표님 좋아해요. 장난 아니에요."`,
      choices: confess(c => `그녀는 울 것 같은 얼굴로 웃었다. 하늘에서 불꽃이 하나 더 터졌다. ${J(c.m.name, '과', '와')} 비밀 연애를 시작했다.`, c => `"괜찮아요, 저 기다리는 거 잘해요!" 씩씩하게 말했지만 목소리가 떨렸다.`) },
    { title: '바닷가 비밀 데이트', lover: 1, text: c => `${esc(c.m.home)}의 바닷가. 모자를 푹 눌러쓴 ${J(c.m.name, '이', '가')} 모래 위에 커다란 하트를 그리고 있다.`,
      choices: [
        { t: '하트 안에 두 사람 이름을 쓴다', f: c => { addAff(c.m, 9); addStress(c.m, -15); return `파도가 이름을 지울 때까지 두 사람은 말없이 앉아 있었다. (호감도 +9)`; } },
        { t: '파도에 지워지기 전에 사진을 찍는다', f: c => { addAff(c.m, 7); if (R() < .25) { S.flags.photoRisk = (S.flags.photoRisk || 0) + 1; return `사진은 예쁘게 나왔다. 그런데 멀리서 누군가 휴대폰을 들고 있었던 것 같다… (호감도 +7)`; } return `사진 속 그녀는 세상에서 제일 행복해 보였다. (호감도 +7)`; } }
      ] },
    { title: '조개껍데기 약속', lover: 1, text: c => `${J(c.m.name, '이', '가')} 작은 조개껍데기 목걸이 두 개를 내민다. "하나는 대표님 거예요. 우리 둘만 아는 커플 목걸이요."`,
      choices: [
        { t: '그 자리에서 목에 건다', f: c => { addAff(c.m, 10); c.m.ring = true; return `"절대 빼면 안 돼요!" 그녀는 목걸이를 걸어 주며 까치발을 들었다. (호감도 +10)`; } },
        { t: '반지로 답한다 (300만 원)', f: c => { addMoney(-300); addAff(c.m, 14); c.m.ring = true; return `작은 반지를 보자 그녀는 말을 잇지 못하고 고개만 끄덕였다. (호감도 +14)`; } }
      ] }
  ],
  [ // 1 섬세함
    { title: '불 꺼진 연습실의 피아노', text: c => `밤늦게 불 꺼진 연습실에서 피아노 소리가 들린다. ${J(c.m.name, '이', '가')} 서툰 멜로디에 가사를 붙이다가, 인기척에 놀라 노트를 덮는다.`,
      choices: [
        { t: '한 번만 들려 달라고 부탁한다', f: c => { addAff(c.m, 8); gainStat(c.m, 'ex', 6); return `그녀는 한참 망설이다 첫 소절을 불렀다. 작고 떨리는, 그런데 이상하게 오래 남는 목소리였다. (호감도 +8)`; } },
        { t: '모른 척 문을 닫아 준다', f: c => { addAff(c.m, 5); return `다음 날 책상 위에 '어제, 고마웠어요'라고 적힌 쪽지가 놓여 있었다. (호감도 +5)`; } },
        { t: '늦었으니 자라고 한다', f: c => { addAff(c.m, 2); addStress(c.m, -6); return `"네…" 그녀는 노트를 꼭 끌어안고 숙소로 돌아갔다.`; } }
      ] },
    { title: '노트 속 문장', text: c => `${J(c.m.name, '이', '가')} 회의실에 노트를 두고 갔다. 펼쳐진 쪽에 한 줄이 적혀 있다. ‘그 사람 뒤에서 걷는 게 좋아. 들키지 않을 만큼만.’`,
      choices: [
        { t: '읽지 않은 척 돌려준다', f: c => { addAff(c.m, 8); return `"혹시… 읽으셨어요?" "아니." 그녀는 안도한 듯, 조금은 아쉬운 듯 웃었다. (호감도 +8)`; } },
        { t: '좋은 가사라고 말해 준다', f: c => { addAff(c.m, 6); gainStat(c.m, 'ex', 8); return `얼굴이 새빨개진 그녀는 노트로 얼굴을 가린 채 "그 사람이 누군지는 안 물어보실 거죠?"라고 중얼거렸다. (호감도 +6)`; } }
      ] },
    { title: '같은 시집', text: c => `쉬는 날 들른 동네 서점. 손을 뻗은 시집 위로 다른 손이 겹친다. ${nm(c.m)}다.`,
      choices: [
        { t: '그 시집을 사서 선물한다', f: c => { addMoney(-2); addAff(c.m, 8); return `그녀는 시집 첫 장에 날짜를 적어 달라고 했다. (호감도 +8)`; } },
        { t: '카페에서 시 이야기를 나눈다', f: c => { addAff(c.m, 10); addStress(c.m, -10); return `해가 질 때까지 이야기가 끊기지 않았다. 그녀가 이렇게 말이 많은 사람인 줄 처음 알았다. (호감도 +10)`; } }
      ] },
    { confess: 1, title: '하늘색 편지', text: c => `책상 위에 하늘색 편지 한 통. ‘대표님 곁에 있으면 숨이 쉬어져요. 좋아해요. 대답은… 천천히 해 주셔도 괜찮아요. - ${nm(c.m)}’`,
      choices: confess(c => `직접 찾아가 대답하자 그녀는 편지를 쓸 때보다 더 많이 울었다. ${J(c.m.name, '과', '와')} 비밀 연애를 시작했다.`, c => `그녀는 "괜찮아요"라고 말하고 고개를 숙였다. 그날 밤 연습실 피아노 소리가 유난히 오래 이어졌다.`) },
    { title: '새벽의 벚꽃 터널', lover: 1, text: c => `사람이 없는 새벽, 벚꽃 터널. ${J(c.m.name, '이', '가')} 조용히 말한다. "이 길, 꼭 대표님이랑 걷고 싶었어요."`,
      choices: [
        { t: '말없이 손을 잡는다', f: c => { addAff(c.m, 9); addStress(c.m, -12); return `꽃잎이 떨어지는 소리까지 들릴 것 같은 새벽이었다. (호감도 +9)`; } },
        { t: '머리에 앉은 꽃잎을 떼어 준다', f: c => { addAff(c.m, 8); return `그녀는 그 꽃잎을 노트 사이에 끼워 두었다. (호감도 +8)`; } }
      ] },
    { title: '당신에게 쓴 노래', lover: 1, text: c => `${J(c.m.name, '이', '가')} 완성한 노래를 들려준다. 가사 속 ‘당신’이 누구인지, 듣는 순간 알 수 있었다.`,
      choices: [
        { t: '이 곡을 다음 앨범에 싣자고 한다', f: c => { addAff(c.m, 10); S.nextAlbumBonus += 60; gainStat(c.m, 'ex', 10); return `그녀의 자작곡이 다음 앨범에 실린다. (호감도 +10, 다음 앨범 완성도 상승)`; } },
        { t: '우리 둘만 듣자고 한다', f: c => { addAff(c.m, 13); c.m.ring = true; return `"그럼 이건 대표님한테만 부르는 노래예요. 평생." (호감도 +13)`; } }
      ] }
  ],
  [ // 2 성실함
    { title: '일곱 장의 번호표', text: c => `${J(c.m.name, '이', '가')} 낡은 오디션 번호표 일곱 장을 보여 준다. "다 떨어진 거예요. 여기 붙은 게 처음이에요. 대표님이 처음으로 저를 믿어 줬어요."`,
      choices: [
        { t: '여덟 번째는 성공이라고 말해 준다', f: c => { addAff(c.m, 8); gainStat(c.m, 'me', 8); return `그녀는 번호표를 지갑 깊숙이 넣었다. "그럼 여덟 번째 번호표는 대표님이 주신 거네요." (호감도 +8)`; } },
        { t: '번호표를 액자에 넣어 선물한다 (10만 원)', f: c => { addMoney(-10); addAff(c.m, 10); return `액자는 그녀의 침대 머리맡에 걸렸다. (호감도 +10)`; } }
      ] },
    { title: '목이 쉰 날', text: c => `무리하게 연습한 ${J(c.m.name, '이', '가')} 목이 쉬어 말을 못 한다. 메모장에 ‘괜찮아요’만 적어 보인다.`,
      choices: [
        { t: '직접 생강차를 끓여 준다', f: c => { addAff(c.m, 10); addStress(c.m, -10); return `그녀는 메모장에 ‘세상에서 제일 맛있어요’라고 적고, 밑줄을 세 번 그었다. (호감도 +10)`; } },
        { t: '사흘 동안 노래 금지령을 내린다', f: c => { addAff(c.m, 5); addStress(c.m, -16); return `그녀는 입을 삐죽였지만, 사흘 뒤 목소리는 더 맑아졌다. (호감도 +5)`; } }
      ] },
    { title: '노래방 듀엣', text: c => `회식 뒤 노래방. ${J(c.m.name, '이', '가')} 마이크를 내민다. "대표님, 듀엣 해요! 빼시면 안 돼요!"`,
      choices: [
        { t: '열창한다', f: c => { addAff(c.m, 9); addTeam(3); return `대표님의 음이탈에 그녀가 배를 잡고 웃었다. 그녀가 그렇게 크게 웃는 건 처음 봤다. (호감도 +9)`; } },
        { t: '탬버린 담당을 자처한다', f: c => { addAff(c.m, 6); return `그녀는 대표님만 바라보며 노래했다. 탬버린 박자가 자꾸 틀렸다. (호감도 +6)`; } }
      ] },
    { confess: 1, title: '첫 무대가 끝난 옥상', text: c => `공연장 옥상, 무대 의상 위에 점퍼를 걸친 ${J(c.m.name, '이', '가')} 말한다. "노래할 때마다 객석에서 대표님만 찾게 돼요. 저… 대표님을 좋아하나 봐요."`,
      choices: confess(c => `그녀는 마이크도 없이 노래 한 소절을 불렀다. 둘만 들을 수 있는 크기로. ${J(c.m.name, '과', '와')} 비밀 연애를 시작했다.`, c => `"알겠어요. 대신 그때까지 노래 더 잘할게요." 그녀는 웃었지만 눈가가 젖어 있었다.`) },
    { title: '한강의 밤', lover: 1, text: c => `한강 편의점 앞, 컵라면 두 개. ${J(c.m.name, '이', '가')} 강 건너 불빛을 보며 말한다. "가끔 이게 다 꿈일까 봐 무서워요."`,
      choices: [
        { t: '네 노래를 듣고 싶다고 한다', f: c => { addAff(c.m, 8); gainStat(c.m, 'vo', 6); return `그녀는 반주 없이 노래했다. 지나가던 사람들이 멈춰 섰다가 조용히 박수를 쳤다. (호감도 +8)`; } },
        { t: '말없이 어깨를 내어 준다', f: c => { addAff(c.m, 10); addStress(c.m, -15); return `그녀는 대표님 어깨에 기대 금세 잠이 들었다. 라면이 다 불었다. (호감도 +10)`; } }
      ] },
    { title: '당신을 위한 앙코르', lover: 1, text: c => `콘서트 앙코르. ${J(c.m.name, '이', '가')} 마지막 곡을 몰래 바꿔 불렀다. 객석 맨 뒤 대표님을 향한 노래였다.`,
      choices: [
        { t: '무대 뒤에서 꽃다발을 건넨다', f: c => { addAff(c.m, 10); c.m.ring = true; return `"들으셨어요?" "처음부터 끝까지." 그녀는 꽃다발에 얼굴을 묻었다. (호감도 +10)`; } },
        { t: '대기실에서 꼭 안아 준다', f: c => { addAff(c.m, 13); return `땀에 젖은 무대 의상 그대로, 그녀는 한참 동안 떨어지지 않았다. (호감도 +13)`; } }
      ] }
  ],
  [ // 3 시크함
    { title: '새벽 연습실의 커피', text: c => `새벽 다섯 시, 연습실에 혼자 남은 ${nm(c.m)}. 대표님이 건넨 커피를 보더니 "…단 거 안 마시는데요." 하고는 끝까지 다 마신다.`,
      choices: [
        { t: '내일도 가져오겠다고 한다', f: c => { addAff(c.m, 8); return `"…마음대로 하세요." 다음 날, 그녀는 대표님이 올 시간에 맞춰 문을 열어 두었다. (호감도 +8)`; } },
        { t: '너무 무리하지 말라고 한다', f: c => { addAff(c.m, 5); addStress(c.m, -8); return `"잔소리하러 오신 거예요?" 말은 그래도 그날은 일찍 연습을 마쳤다. (호감도 +5)`; } }
      ] },
    { title: '다친 손목', text: c => `${J(c.m.name, '이', '가')} 손목에 감은 붕대를 소매로 숨긴다. "별거 아니에요. 신경 쓰지 마세요."`,
      choices: [
        { t: '붕대를 다시 감아 준다', f: c => { addAff(c.m, 10); return `"…손재주는 진짜 없으시네요." 그래도 그녀는 그 엉성한 붕대를 사흘 동안 풀지 않았다. (호감도 +10)`; } },
        { t: '억지로 병원에 데려간다 (50만 원)', f: c => { addMoney(-50); addAff(c.m, 6); addStress(c.m, -10); return `진료실에서 나온 그녀가 작게 말했다. "…고마워요. 진짜로." (호감도 +6)`; } }
      ] },
    { title: '숙소 뒤 고양이', text: c => `숙소 뒤편, ${J(c.m.name, '이', '가')} 길고양이에게 몰래 밥을 주고 있다. 들키자 "얘가 따라온 거예요."`,
      choices: [
        { t: '같이 이름을 지어 준다', f: c => { addAff(c.m, 9); c.m.cat = pick(['새벽이', '까망이', '연습이', '대표']); return `고양이 이름은 ‘${c.m.cat}’가 되었다. 그녀가 지은 이름이다. (호감도 +9)`; } },
        { t: '비밀로 해 주겠다고 한다', f: c => { addAff(c.m, 7); return `"…그럼 이건 우리 둘만 아는 거예요." 그녀가 처음으로 먼저 눈을 맞췄다. (호감도 +7)`; } }
      ] },
    { confess: 1, title: '서툰 고백', text: c => `연습이 끝나자 ${J(c.m.name, '이', '가')} 수건을 던지듯 건네며 말한다. "좋아한다고요. 대표님을. …몰랐어요? 바보같이."`,
      choices: confess(c => `"…진짜죠? 무르기 없어요." 그녀는 고개를 돌렸지만 귀까지 새빨갰다. ${J(c.m.name, '과', '와')} 비밀 연애를 시작했다.`, c => `"…알았어요." 그녀는 아무렇지 않은 척 연습실을 나갔다. 그날 연습실 거울에 주먹 자국이 하나 남았다.`) },
    { title: '한밤의 자전거', lover: 1, text: c => `한밤의 한강 자전거 도로. ${J(c.m.name, '이', '가')} 뒷자리에 올라타며 말한다. "넘어지면 대표님 책임이에요."`,
      choices: [
        { t: '천천히 달린다', f: c => { addAff(c.m, 8); addStress(c.m, -12); return `그녀의 팔이 허리를 꼭 감았다. 바람 소리에 섞여 작은 콧노래가 들렸다. (호감도 +8)`; } },
        { t: '전속력으로 달린다', f: c => { addAff(c.m, 9); return `"꺄악! 미쳤어요?!" 비명이 웃음으로 바뀌는 데 10초도 걸리지 않았다. (호감도 +9)`; } }
      ] },
    { title: '처음 보는 웃음', lover: 1, text: c => `${J(c.m.name, '이', '가')} 처음으로 활짝 웃는다. "이 얼굴은 대표님만 보는 거예요. 다른 사람한테는 안 보여 줘요."`,
      choices: [
        { t: '사진으로 남기자고 한다', f: c => { addAff(c.m, 8); return `"한 장만이에요." 결국 스무 장을 찍었다. (호감도 +8)`; } },
        { t: '그대로 눈에 담는다', f: c => { addAff(c.m, 13); c.m.ring = true; return `"…뭘 그렇게 봐요." 그녀는 한 번 더 웃어 주었다. (호감도 +13)`; } }
      ] }
  ]
];
// 두 번째 고백
const SECOND_CONFESS = { title: '다시 한번, 용기', love: 1, text: c => `${J(c.m.name, '이', '가')} 대표실 문을 닫고 선다. "저, 아직도 좋아해요. 이번엔 대답 들을 때까지 안 나갈 거예요."`,
  choices: confess(c => `"…이번엔 진짜 대답 맞죠?" 그녀는 웃다가 울다가 했다. ${J(c.m.name, '과', '와')} 비밀 연애를 시작했다.`, c => `"…알았어요. 그래도 저 포기 안 해요." 그녀는 문을 닫고 나갔다.`) };

function storyEventFor() {
  for (const m of S.members) {
    const st = m.story || 0;
    if (st >= 6) continue;
    const step = STORIES[ph(m)][st];
    if (step.confess && m.waiting) { if (m.aff >= 80 && !m.second) return { e: SECOND_CONFESS, m, onDone: () => { m.second = true; if (m.lover) { m.story = 4; m.waiting = false; } } }; continue; }
    if (step.lover && !m.lover) continue;
    if (m.aff >= LOVE_STEPS[st]) return { e: Object.assign({ love: 1 }, step), m, onDone: () => { m.story = st + 1; if (m.lover) m.waiting = false; } };
  }
  return null;
}

// 연애 관련 무작위 이벤트
const LOVE_EVENTS = [
  { id: 'jealous', w: 3, love: 1, cond: () => loversOf().length >= 2 && !S.flags.fairRule, who: 'lovepair',
    title: '휴대폰 알림', text: c => `${J(c.m.name, '이', '가')} 대표님 휴대폰에 뜬 ${nm(c.m2)}의 메시지를 봤다. ‘오늘 고마웠어요♡’ 공기가 싸늘하다.`,
    choices: [
      { t: '둘 다 소중하다고 솔직하게 말한다', f: c => { addAff(c.m, -6); addAff(c.m2, -3); addTeam(-4); return `${J(c.m.name, '은', '는')} 한참 말이 없다가 "…생각 좀 할게요."라고만 했다. (호감도 감소, 팀워크 -4)`; } },
      { t: '둘을 데리고 맛집에 간다 (100만 원)', f: c => { addMoney(-100); addAff(c.m, 3); addAff(c.m2, 3); addTeam(2); return `처음엔 어색했지만 디저트가 나올 즈음엔 둘이 대표님 흉을 보며 웃고 있었다.`; } },
      { t: '업무 메시지라고 둘러댄다', f: c => { if (R() < .5) { addAff(c.m, -12); return `거짓말은 금방 들통났다. ${J(c.m.name, '은', '는')} 일주일 동안 말을 걸지 않았다. (호감도 -12)`; } return `${J(c.m.name, '은', '는')} 의심스러운 눈빛으로 넘어가 주었다.`; } }
    ] },
  { id: 'scandal', w: 2, love: 1, cond: () => S.debuted && fameOf() >= 25 && loversOf().length > 0, who: 'lover',
    title: '열애설 위기', text: c => `연예 기자가 ${J(c.m.name, '과', '와')} 대표님이 함께 있는 사진을 입수했다며 연락해 왔다. 기사는 내일 아침 나간다.`,
    choices: [
      { t: '사진을 사들인다 (3,000만 원)', f: c => { addMoney(-3000); return `사진은 세상에 나오지 않았다. 대신 회사 통장이 가벼워졌다.`; } },
      { t: '열애를 인정한다', f: c => { addFans(-S.fans * 0.12); addAff(c.m, 15); loversOf().filter(x => x !== c.m).forEach(x => addAff(x, -12)); S.flags.publicLove = c.m.id; return `팬들은 충격에 빠졌지만 ${J(c.m.name, '은', '는')} 당당한 대표님 모습에 펑펑 울었다. (팬 -12%, 호감도 +15, 다른 연인들 호감도 감소)`; } },
      { t: '업무 미팅이었다고 해명한다', f: c => { addAff(c.m, -10); if (R() < .5) addFans(-S.fans * 0.03); return `기사는 조용히 묻혔다. 하지만 ${J(c.m.name, '은', '는')} ‘업무’라는 말에 상처받은 눈치다. (호감도 -10)`; } }
    ] },
  { id: 'caught', w: 2, love: 1, cond: () => loversOf().length > 0 && S.members.length >= 2, who: 'loverother',
    title: '들켜 버린 비밀', text: c => `늦은 밤 숙소 앞. ${J(c.m.name, '과', '와')} 몰래 돌아오다 편의점에 다녀오던 ${J(c.m2.name, '과', '와')} 딱 마주쳤다.`,
    choices: [
      { t: '사실대로 털어놓는다', f: c => { addTrust(c.m2, 4); addAff(c.m2, c.m2.lover ? -8 : -2); return `${J(c.m2.name, '은', '는')} 한숨을 쉬더니 "…다른 멤버들한텐 비밀로 해 줄게요."라고 했다.`; } },
      { t: '야식 사러 나왔다고 둘러댄다', f: c => { addAff(c.m, -4); return `${J(c.m2.name, '은', '는')} 대표님 손에 들린 꽃다발을 한참 쳐다봤다.`; } }
    ] },
  { id: 'lonely', w: 3, love: 1, cond: () => loversOf().some(m => S.month - (m.lastBoss || 0) >= 4), who: 'lonely',
    title: '서운한 마음', text: c => `${J(c.m.name, '이', '가')} 메시지를 보냈다. ‘대표님 요즘 저한테만 바쁜 것 같아요.’`,
    choices: [
      { t: '이번 주말 데이트를 약속한다', f: c => { addAff(c.m, 6); c.m.lastBoss = S.month; return `답장에 하트가 열 개 붙어 왔다. (호감도 +6)`; } },
      { t: '바빴다고 사과만 한다', f: c => { addAff(c.m, -5); return `‘…네.’ 짧은 답장이 왔다. (호감도 -5)`; } }
    ] },
  { id: 'fourway', w: 5, once: 1, love: 1, cond: () => loversOf().length >= 3 && !S.flags.fairRule, who: 'lover',
    title: '숙소 거실의 회의', text: () => `숙소에 들어서자 멤버들이 거실에 팔짱을 끼고 나란히 앉아 있다. "대표님, 앉으세요. 우리 다 알아요."`,
    choices: [
      { t: '무릎 꿇고 사과한다', f: () => { loversOf().forEach(m => addAff(m, -8)); addTeam(-5); return `긴 침묵이 흘렀다. 멤버들은 각자 방으로 들어가 버렸다. (연인들 호감도 -8, 팀워크 -5)`; } },
      { t: '모두에게 진심이라고 말한다', f: () => { S.flags.fairRule = true; loversOf().forEach(m => addAff(m, 4)); addTeam(6); return `멤버들은 한참 서로 눈치를 보다 동시에 웃음을 터뜨렸다. "…그럼 공평하게 해 주세요. 데이트는 돌아가면서! 몰래 하기 없기!" 이제 질투 사건이 일어나지 않는다. (팀워크 +6)`; } }
    ] }
];
LOVE_EVENTS.forEach(e => EVENTS.push(e));
const _who = eventWho;
eventWho = function (type) {
  const L = loversOf();
  if (type === 'lover') return L.length ? pick(L) : null;
  if (type === 'lonely') return L.filter(m => S.month - (m.lastBoss || 0) >= 4)[0] || null;
  if (type === 'lovepair' || type === 'loverother') return L.length ? pick(L) : null;
  return _who(type);
};
function secondWho(type, m) {
  if (type === 'lovepair') return pick(loversOf().filter(x => x !== m));
  if (type === 'loverother' || type === 'pair') return pick(S.members.filter(x => x !== m));
  return null;
}

// 대표 일정
const BOSS_ACTS = {
  talk: { name: '개인 면담', cost: 0, aff: 3, trust: 4, stress: -6 },
  meal: { name: '단둘이 식사', cost: 50, aff: 6, trust: 2, stress: -10 },
  walk: { name: '드라이브·산책', cost: 20, aff: 5, trust: 2, stress: -12 },
  gift: { name: '선물', cost: 100, aff: 8, trust: 1, stress: -5 },
  date: { name: '비밀 데이트', cost: 100, aff: 10, trust: 3, stress: -18, lover: 1 }
};
const BOSS_LINES = [
  { n: ['대표님이랑 밥 먹으니까 두 배로 맛있어요!', '헤헤, 오늘 일은 멤버들한테 비밀이에요!'], c: ['오늘 진짜 재밌었어요. 또 해요, 꼭이요!', '대표님은 웃을 때 눈이 없어지는 거 알아요?'], l: ['오늘은 제가 대표님 독차지네요!', '집에 가기 싫어요… 딱 10분만 더요!'] },
  { n: ['…이야기 들어 주셔서 고마워요.', '대표님은 말을 참 따뜻하게 하세요.'], c: ['대표님이랑 있으면 시간이 빨리 가요.', '오늘 일, 노트에 적어 둘게요.'], l: ['오늘 일, 아무도 못 보게 노트 맨 뒤에 적어 둘게요.', '…손, 조금만 더 잡고 있어도 돼요?'] },
  { n: ['해 주신 조언 꼭 기억할게요!', '다음 평가 때 꼭 보여 드릴게요.'], c: ['대표님 덕분에 또 힘이 나요.', '대표님은 제 첫 번째 관객이에요.'], l: ['다음 무대도 대표님만 보면서 노래할게요.', '오늘 같은 날이 매일이면 좋겠어요.'] },
  { n: ['…뭐, 나쁘지 않았어요.', '바쁘신데 굳이 왜요. …고맙긴 해요.'], c: ['시간 내 주신 건… 고마워요.', '다음에도… 아니에요, 아무것도.'], l: ['다른 멤버한테는 이런 얼굴 안 보여 줘요.', '…가지 마요. 조금만 더 있어요.'] }
];
function doBossTime() {
  const p = S.bossPlan; S.bossPlan = null;
  if (!p) return null;
  const m = S.members.find(x => x.id === p.mid); const a = BOSS_ACTS[p.type];
  if (!m || !a || (a.lover && !m.lover)) return null;
  addMoney(-a.cost);
  let g = a.aff; if (S.flags.fairRule && m.lover) g += 1;
  const da = addAff(m, g * (0.8 + R() * 0.4)); addTrust(m, a.trust); addStress(m, a.stress);
  m.lastBoss = S.month;
  let risk = '';
  if (p.type === 'date' && S.debuted && fameOf() >= 30 && R() < .08) { addFans(-S.fans * .02); risk = ' 돌아오는 길에 누군가 사진을 찍은 것 같다는 소문이 돌았다. (팬 소폭 감소)'; }
  const L = BOSS_LINES[ph(m)], k = m.lover ? 'l' : m.aff >= 40 ? 'c' : 'n';
  return { m, a, da, line: pick(L[k]), risk };
}

// 퀘스트
const memberByPhoto = p => S.members.find(m => ph(m) === p);
const QUESTS = [
  { id: 'basic', title: '기초 다지기', desc: '멤버 전원 보컬·댄스 100 이상', prog: () => [S.members.filter(m => m.s.vo >= 100 && m.s.da >= 100).length, S.members.length], reward: () => { addMoney(500); return '500만 원'; } },
  { id: 'debut', title: '꿈의 무대', desc: '데뷔하기', prog: () => [S.debuted ? 1 : 0, 1], reward: () => { addMoney(2000); S.members.forEach(m => addTrust(m, 5)); return '2,000만 원, 전원 신뢰 +5'; } },
  { id: 'team70', title: '원 팀', desc: '팀워크 70 이상', prog: () => [Math.round(S.teamwork), 70], reward: () => { S.members.forEach(m => addStress(m, -15)); return '전원 스트레스 -15'; } },
  { id: 'fan1', title: '첫 팬클럽', desc: '팬 1만 명', prog: () => [S.fans, 10000], reward: () => { addMoney(1000); return '1,000만 원'; } },
  { id: 'fan10', title: '대세의 시작', desc: '팬 10만 명', prog: () => [S.fans, 100000], reward: () => { addMoney(3000); return '3,000만 원'; } },
  { id: 'fan100', title: '국민 그룹의 조건', desc: '팬 100만 명', prog: () => [S.fans, 1000000], reward: () => { addMoney(10000); return '1억 원'; } },
  { id: 'fan500', title: '글로벌 팬덤', desc: '팬 500만 명', prog: () => [S.fans, 5000000], reward: () => { addMoney(30000); return '3억 원'; } },
  { id: 'win1', title: '첫 1위', desc: '음악방송 1위', prog: () => [S.wins, 1], reward: () => { addMoney(2000); return '2,000만 원'; } },
  { id: 'win5', title: '1위 단골', desc: '음악방송 1위 5회', prog: () => [S.wins, 5], reward: () => { S.nextAlbumBonus += 60; return '다음 앨범 완성도 상승'; } },
  { id: 'award', title: '시상식의 주인공', desc: '연말 시상식에서 상 받기', prog: () => [S.awards.length, 1], reward: () => { addMoney(2000); return '2,000만 원'; } },
  { id: 'daesang', title: '대상', desc: '연말 시상식 대상', prog: () => [S.awards.filter(a => a.name === '대상').length, 1], reward: () => { addMoney(20000); return '2억 원'; } },
  { id: 'album5', title: '디스코그래피', desc: '앨범 5장 발매', prog: () => [S.albums.length, 5], reward: () => { addMoney(3000); return '3,000만 원'; } },
  { id: 'album12', title: '장수 그룹', desc: '앨범 12장 발매', prog: () => [S.albums.length, 12], reward: () => { addMoney(10000); return '1억 원'; } },
  { id: 'concert', title: '응원봉 바다', desc: '단독 콘서트 열기', prog: () => [S.concerts, 1], reward: () => { addMoney(2000); return '2,000만 원'; } },
  { id: 'tour3', title: '월드 투어', desc: '해외 투어 3회', prog: () => [S.tours, 3], reward: () => { addMoney(15000); return '1억 5,000만 원'; } },
  { id: 'fac2', title: '꿈의 사옥', desc: '모든 시설 2단계 이상', prog: () => [Object.values(S.fac).filter(v => v >= 2).length, 4], reward: () => { S.members.forEach(m => addStress(m, -20)); return '전원 스트레스 -20'; } },
  { id: 'lover1', title: '비밀 연애', desc: '멤버 한 명과 연인 되기', prog: () => [loversOf().length, 1], reward: () => { addMoney(100); return '데이트 비용 100만 원'; } },
  { id: 'lover4', title: '네 사람의 대표님', desc: '멤버 네 명 모두와 연인 되기', prog: () => [loversOf().length, 4], reward: () => { S.members.forEach(m => addAff(m, 5)); return '전원 호감도 +5'; } },
  { id: 'q0', who: 0, title: '고향 바다 무대', desc: '해맑은 멤버의 매력 300, 인지도 35', prog: () => { const m = memberByPhoto(0); return m ? [Math.min(m.s.ch, 300) + Math.min(fameOf(), 35) * (300 / 35), 600] : [0, 1]; }, reward: () => { const m = memberByPhoto(0); if (m) { addAff(m, 15); m.pop += 30000; } addFans(fanUnit() * 3); return '고향 바닷가 무대 성공, 호감도 +15'; } },
  { id: 'q1', who: 1, title: '그녀의 자작곡', desc: '작사 소녀의 표현력 300, 보컬 250', prog: () => { const m = memberByPhoto(1); return m ? [Math.min(m.s.ex, 300) + Math.min(m.s.vo, 250), 550] : [0, 1]; }, reward: () => { const m = memberByPhoto(1); if (m) addAff(m, 15); S.nextAlbumBonus += 80; return '자작곡 수록 확정, 호감도 +15'; } },
  { id: 'q2', who: 2, title: '솔로 무대', desc: '노래 소녀의 보컬 450, 인지도 40', prog: () => { const m = memberByPhoto(2); return m ? [Math.min(m.s.vo, 450) + Math.min(fameOf(), 40) * (450 / 40), 900] : [0, 1]; }, reward: () => { const m = memberByPhoto(2); if (m) { addAff(m, 15); m.pop += 50000; } addFans(fanUnit() * 4); return '단독 솔로 무대, 호감도 +15'; } },
  { id: 'q3', who: 3, title: '댄스 대회 우승', desc: '새벽의 댄서의 댄스 400', prog: () => { const m = memberByPhoto(3); return m ? [Math.min(m.s.da, 400), 400] : [0, 1]; }, reward: () => { const m = memberByPhoto(3); if (m) { addAff(m, 15); m.pop += 30000; } addMoney(1000); return '세계 댄스 대회 우승, 상금 1,000만 원, 호감도 +15'; } }
];
function checkQuests() {
  S.quests = S.quests || {};
  const done = [];
  QUESTS.forEach(q => {
    if (S.quests[q.id]) return;
    if (q.who != null && !memberByPhoto(q.who)) return;
    const [a, b] = q.prog();
    if (a >= b) { const r = q.reward(); S.quests[q.id] = S.month + 1; done.push({ q, r }); }
  });
  return done;
}

// 러브 엔딩
const LOVE_ENDINGS = [
  { id: 'all4', title: '네 사람의 대표님', text: () => `은퇴 기자회견 날, 네 사람은 나란히 서서 말했다. "저희 넷 다 대표님 편이에요." 기자들은 그 말의 진짜 뜻을 끝내 알아채지 못했다. 그 뒤로도 회사 옥상에서는 돌아가며 정해진 데이트 날마다 웃음소리가 들렸다.` },
  { id: 'r0', title: '바닷가 마을의 약속', text: n => `무대를 내려온 ${J(n, '은', '는')} 고향 바닷가에 작은 카페를 열었다. 카운터 옆에는 조개껍데기 목걸이 두 개가 나란히 걸려 있다. 주말마다 서울에서 오는 단골손님 한 명이 있다.` },
  { id: 'r1', title: '둘만의 노래', text: n => `${nm({ name: n })}의 자작곡은 수많은 사람의 사랑을 받았지만, 단 한 곡만은 어디에도 발표되지 않았다. 그 노래는 두 사람의 결혼식에서 처음이자 마지막으로 불렸다.` },
  { id: 'r2', title: '마지막 앙코르', text: n => `${J(n, '은', '는')} 마지막 콘서트 앙코르에서 객석 맨 뒤를 바라보며 노래했다. 노래가 끝나고 그녀가 말했다. "이 노래의 주인공, 이제 대답해 주세요." 객석이 뒤집혔다.` },
  { id: 'r3', title: '그녀의 웃음', text: n => `${J(n, '은', '는')} 은퇴 후 댄스 스튜디오를 열었다. 학생들 앞에서는 여전히 무뚝뚝하지만, 문을 열고 들어오는 단 한 사람에게만은 활짝 웃는다.` },
  { id: 'public', title: '세상이 아는 연인', text: n => `열애를 인정한 그날부터 ${J(n, '과', '와')} 대표는 숨지 않았다. 처음엔 비난도 많았지만, 10년 뒤 두 사람의 결혼식에는 팬들이 보낸 꽃이 가득했다.` },
  { id: 'secret', title: '비밀로 남은 마음', text: () => `두 사람의 사랑은 끝내 세상에 알려지지 않았다. 하지만 가끔 그룹의 옛 무대 영상에는, 카메라 너머 누군가를 향한 눈빛이 남아 있다.` },
  { id: 'solo', title: '무대 뒤의 대표', text: () => `대표는 끝까지 멤버들의 가장 든든한 보호자로 남았다. 멤버들은 지금도 명절마다 회사로 찾아와 꾸벅 인사를 한다.` }
];
function loveEnding() {
  const L = loversOf();
  if (L.length === 4 && L.every(m => m.aff >= 80)) return { id: 'all4', m: null };
  const pub = L.find(m => m.id === S.flags.publicLove);
  if (pub && pub.aff >= 70) return { id: 'public', m: pub };
  const top = [...L].sort((a, b) => b.aff - a.aff)[0];
  if (top && top.aff >= 90) return { id: 'r' + ph(top), m: top };
  if (L.length) return { id: 'secret', m: top };
  return { id: 'solo', m: null };
}
