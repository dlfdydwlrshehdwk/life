// 마을 사람의 부탁: 마을마다 하나로 이어지는 이야기(TALES)가 있고, 그다음에 저마다 다른 부탁(ASKS)이 이어진다. 하는 일은 여섯 가지다.
//   item과 n, 또는 needs: 물건을 가져다준다. needs에는 여러 가지나 돈(money)도 적는다.
//   see: 어떤 곳을 보고 와서 들려준다. 이름난 산(peaks.js의 PEAKS)이나 아래의 볼거리(SIGHTS)다. 벌써 가본 곳이면 바로 들려줄 수 있다.
//   lead: 어느 고장의 동물을 밧줄로 묶어 데려다준다. 동물을 부르는 이름(lands.js의 breed)으로 적는다.
//   raise: 마을 가까이(TOWN.near)에 그 건물을 지어준다. 벌써 있으면 바로 보여준다.
//   plant: 마을 가까이에 나무를 그만큼 심어준다. tree: 꼭 그 나무여야 할 때
// text: 부탁하는 말, saw: 그곳에 닿았을 때 뜨는 말, thanks: 들어줬을 때 하는 말, pay: 주는 돈(지어주기와 심어주기. 나머지는 저절로 정해진다)

// 여기 숫자를 바꾸면 느낌이 달라진다. see와 lead: 처음 값, road: 1km 멀어질 때마다 더 주는 돈, most: 보고 온 값은 여기까지
const ASK_PAY = { see: 20, lead: 60, road: 0.02, most: 200, plain: { wood: 3, stone: 4, water: 4, seed: 6, hide: 12, iron: 16 }, special: 1.45, mined: 1.8 };

// 산 말고 보러 가는 곳. at: [위도, 경도], far: 이만큼(키) 가까이 가면 본 것이다. prop: 그 자리에 세워두는 것(아래 HOME_MODELS)
// find: 그 터에 설 명소(wonders.js). 가까이 가는 것만으로는 안 되고 표지판(signs.js)을 읽어야 본 것이다. 마을이 없는 나라의 명소는 여기서만 알 수 있다.
const SIGHTS = {
  crescent: { name: '초승달 샘', at: [39.6, 93.6], far: 7, prop: 'crescent' },
  shore: { name: '바닷가 돌탑', at: [12.7, 79.9], far: 7, prop: 'shoretemple' },
  andong: { name: '안동', at: [36.4, 128.8], far: 9 },
  kagoshima: { name: '가고시마', at: [31.75, 130.75], far: 9 },
  nanyang: { name: '난양', at: [32.9, 112.4], far: 10 },
  gobi: { name: '몽골 초원', at: [45.5, 114], far: 14 },
  gir: { name: '기르 숲', at: [21.6, 70.9], far: 9 },
  limousin: { name: '리무쟁', at: [45.7, 1.4], far: 9 },
  baku: { name: '바쿠', at: [40.4, 49.5], far: 7, prop: 'burning' },
  angkor: { name: '앙코르', find: 'angkorwat' },
  sydney: { name: '시드니', find: 'opera' },
  moscow: { name: '모스크바', find: 'basil' },
  dubai: { name: '두바이', find: 'burj' },
  rome: { name: '로마', find: 'colosseum' },
  london: { name: '런던', find: 'bigben' },
  newyork: { name: '뉴욕', find: 'empire' },
  seattle: { name: '시애틀', find: 'needle' },
  onega: { name: '오네가 호수', find: 'kizhi' },
  melbourne: { name: '멜버른', find: 'flinders' },
};
const sightName = (id) => SIGHTS[id]?.name || PEAKS[id].name;

// 마을마다 하나씩 있는 이야기. 부탁 세 개(steps, TRUST.after와 같은 수)가 실마리처럼 이어지고, 마지막(wish)에 나라의 명소를 세워달라고 한다. 다 지으면 마을을 통째로 맡긴다.
// 그 나라에 실제로 전해오는 이야기와 역사에서 가져오고, 앞의 부탁이 다음 부탁의 까닭이 되게 쓴다. 셋째는 조금 어렵게 둔다.
// title: 이야기의 제목(메뉴의 의뢰에 나온다), name: 그 장의 제목, thanks: 들어줬을 때 하는 말. 의뢰를 펼치면 지나온 장에 이 말이 남는다.
// wish의 build: 세울 것(wonders.js의 WONDERS), upto: 거기까지만 지어도 되는 단계(없으면 다 지어야 한다), wait: 짓는 동안 하는 말
// 가까운 나라 마을(한강, 규슈, 황허, 창장, 둔황)의 앞 두 개는 뗏목이나 돛단배로 할 수 있는 것으로, 먼 마을의 둘째는 그 나라 안에서 끝나는 것으로 둔다(한 번 가서 설계도를 받아 올 수 있게).
const TALES = {
  // 임진왜란 때 불탄 경복궁. 다시 지을 때 강원도 소나무를 썼고, 임금의 자리 뒤에는 일월오봉도 병풍을 쳤다.
  han: {
    title: '임금님의 빈 마당',
    steps: [
      { name: '기둥이 될 나무', see: 'seorak', text: '여기는 원래 임금님이 사시던 동네예요. 그런데 궁궐이 불타고 빈 마당만 남았어요. 옛 기둥은 설악산 소나무였대요. 아직도 그렇게 곧은 나무가 있는지 보고 와줄래요?', saw: '흰 바위 사이로 소나무가 자를 댄 듯 곧게 서 있어요. 한강 마을에 들려줘요', thanks: '아직 있군요! 그 말 한마디에 기둥 하나가 선 것 같아요.' },
      { name: '베기 전에 심기', plant: 3, tree: 'pine', pay: 30, text: '큰 나무를 베려면 어린 나무부터 심는 게 우리 동네 법이에요. 마을 곁에 소나무를 세 그루만 심어줄래요?', thanks: '백 년 뒤에 누가 또 궁궐을 고칠 때 쓰겠죠. 그때까지 잘 클 거예요.' },
      { name: '해와 달의 병풍', needs: { silk: 6 }, text: '임금님 자리 뒤에는 늘 해와 달과 다섯 봉우리를 그린 병풍이 있었어요. 그림은 제가 그릴게요. 바탕으로 쓸 중국 비단을 구해줄래요?', thanks: '해도 달도 제자리에 떴어요. 이제 임금님 자리만 있으면 돼요.' },
    ],
    wish: { name: '근정전을 세우는 날', build: 'gyeongbok', text: '나무도 심었고 병풍도 섰는데, 지붕이 없어서 비를 맞아요. 땅에 묻어 지켜온 설계도를 드릴게요. 근정전을 다시 세워줄래요?', wait: '망치 소리에 문 앞의 해치가 하품을 멈췄어요.', thanks: '해치가 꼬리를 흔들어요! 이런 솜씨라면 우리 마을도 맡기고 싶어요.' },
  },
  // 하얀 새의 성이라고 부르는 히메지성. 일본에 처음 기와를 가르친 사람은 백제의 기와 장인이다.
  kyushu: {
    title: '할아버지의 하얀 성',
    steps: [
      { name: '후지산의 등허리', see: 'fuji', text: '우리 할아버지는 성을 짓는 목수였어요. 성의 돌담은 후지산 등허리처럼 휘어야 안 무너진대요. 이제 멀리 못 가시니, 대신 보고 와서 들려줄래요?', saw: '산등성이가 부채를 편 듯 부드럽게 휘어 있어요. 규슈 마을 할아버지께 들려줘요', thanks: '할아버지가 눈을 감고 손가락으로 허공에 그 선을 그리셨어요.' },
      { name: '스승님의 기와', needs: { tile: 4 }, text: '할아버지 스승님의 스승님은 바다 건너 백제에서 온 기와 장인이었대요. 첫 기와만은 한국 것으로 얹고 싶으시대요.', thanks: '할아버지가 기와를 쓰다듬고 또 쓰다듬으세요. 스승님 손 같대요.' },
      { name: '굽은 허리 펴기', raise: 'bath', pay: 200, text: '설계도를 그리려면 엎드려야 하는데 할아버지 허리가 안 펴져요. 규슈는 땅만 파면 온천이라잖아요. 마을 곁에 목욕탕을 하나 지어줄래요?', thanks: '한 시간 만에 나오시더니 붓부터 찾으셨어요!' },
    ],
    wish: { name: '하얀 새가 앉은 언덕', build: 'himeji', text: '할아버지가 평생 그리던 성을 드디어 다 그리셨어요. 하얀 새가 날개를 편 모습이에요. 이 그림대로 세워줄래요?', wait: '할아버지가 매일 도시락을 싸서 구경 가세요.', thanks: '할아버지가 한참을 우셨어요. 그러고는 이 마을도 당신이 그려줬으면 좋겠대요.' },
  },
  // 황제가 풍년을 빌던 톈탄. 소가 누우면 비가 온다는 말이 있고, 봄이면 황사가 온다.
  hwangha: {
    title: '하늘이 못 들은 기도',
    steps: [
      { name: '비를 아는 소', see: 'nanyang', text: '해마다 풍년을 비는데 하늘이 못 들은 척해요. 소는 비가 오기 전에 먼저 눕는대요. 난양의 황소들이 누웠는지 보고 와줄래요?', saw: '난양 황소들이 모두 서서 풀만 뜯어요. 비 소식은 아직인가 봐요', thanks: '한 마리도요? 하늘이 정말 못 들었나 봐요. 더 크게 말해야겠어요.' },
      { name: '모래바람 막기', plant: 4, pay: 40, text: '봄마다 모래바람이 불어서 기도 소리가 다 날아가요. 마을 곁에 나무를 네 그루만 심어줄래요?', thanks: '바람이 나무에 걸려서 조용해졌어요. 이제 제 목소리가 들려요.' },
      { name: '온 산이 울리는 북', needs: { hide: 10 }, text: '아무래도 하늘이 귀가 어두우신 것 같아서 집채만 한 북을 만들려고요. 북에 씌울 가죽이 많이 필요해요.', thanks: '둥! 방금 구름이 움찔한 것 보셨어요?' },
    ],
    wish: { name: '하늘을 닮은 지붕', build: 'heaven', text: '북소리에 하늘이 돌아보긴 했는데, 누가 불렀는지 못 찾겠대요. 하늘처럼 둥글고 파란 지붕을 세우면 여기구나 하지 않을까요?', wait: '하늘이 벌써 이쪽으로 귀를 기울이는 것 같아요.', thanks: '오늘 아침에 단비가 왔어요! 하늘이 드디어 들었나 봐요. 마을도 당신께 맡기라고 하시네요.' },
  },
  // 황학루의 전설: 주막 주인이 반년 동안 술을 거저 주자, 손님이 벽에 노란 학을 그려주고 떠났다. 손뼉을 치면 학이 춤을 췄다.
  janggang: {
    title: '노란 학을 기다리며',
    steps: [
      { name: '학이 쉬던 소나무', see: 'huangshan', text: '옛날에 우리 주막에 온 손님이 벽에 노란 학을 그려줬어요. 손뼉을 치면 학이 나와 춤을 췄대요. 지금은 황산의 소나무에서 쉰다는데, 보고 와줄래요?', saw: '바위틈의 소나무가 손님을 맞듯 가지를 벌리고 있어요. 학은 없고 구름만 앉아 있어요', thanks: '아직 자리를 비워뒀다는 뜻이에요. 돌아올 거예요!' },
      { name: '학이 내려앉을 물', raise: 'pond', pay: 120, text: '학은 맑은 물이 있어야 내려앉는대요. 우리 주막 앞에는 흙탕물뿐이에요. 마을 곁에 연못을 하나 파줄래요?', thanks: '연못에 달이 먼저 내려앉았어요. 학도 곧 오겠죠?' },
      { name: '손님의 외상값', needs: { money: 300 }, text: '그 손님은 반년이나 외상으로 마셨대요. 술값은 나중에 올 마음씨 좋은 사람이 낼 거라고 했다는데, 아무리 봐도 당신이에요. 300냥이에요.', thanks: '정말 내시네요! 벽의 학이 방금 눈을 깜빡였어요.' },
    ],
    wish: { name: '돌아온 노란 학', build: 'huanghe', text: '학이 돌아와도 앉을 데가 없어요. 손님이 술값 대신 두고 간 설계도가 있어요. 강 건너에서도 보이는 높은 누각을 세워줄래요?', wait: '강 건너에서 학 우는 소리가 들렸어요.', thanks: '지붕 끝에 노란 게 앉아 있어요! 손님 말이 맞았어요. 이 마을도 당신에게 맡길래요.' },
  },
  // 둔황의 봉수대에서는 옛 병사들이 나무 조각에 적은 글이 정말로 나왔다. 이 둘레의 장성은 갈대와 모래를 번갈아 쌓았다.
  dunhuang: {
    title: '만리장성의 비밀',
    steps: [
      { name: '모래 속의 쪽지', see: 'crescent', text: '모래 속에서 옛 봉화지기가 나무에 적은 쪽지가 나왔어요. "달이 떨어진 곳에서 물을 마셨다." 사막에 달이 떨어진 곳이 있을까요? 보고 와줄래요?', saw: '모래 언덕 사이에 초승달 모양 샘이 반짝여요. 쪽지의 달이 여기 있었어요', thanks: '초승달 샘이었군요! 쪽지는 진짜예요. 다음 쪽지도 읽어볼게요.' },
      { name: '낮에는 연기, 밤에는 불', needs: { wood: 20 }, text: '둘째 쪽지예요. "낮에는 연기, 밤에는 불. 하루도 거르지 않았다." 누구한테 보낸 걸까요? 따라 해보고 싶은데 사막에는 땔나무가 없어요.', thanks: '연기가 곧게 올라갔어요. 그런데 받아줄 봉화대가 다 무너지고 없어요.' },
      { name: '담장을 쌓는 법', needs: { tatami: 6 }, text: '셋째 쪽지예요. "갈대를 깔고 모래를 덮고, 또 갈대를 깐다." 장성을 쌓는 법이에요! 갈대밭은 말라버렸는데, 일본의 풀 자리라면 되지 않을까요?', thanks: '밟아도 뛰어도 끄떡없어요. 이천 년 전 사람이 저보다 낫네요.' },
    ],
    wish: { name: '마지막 쪽지', build: 'greatwall', upto: 1, text: '마지막 쪽지를 읽었어요. "오늘도 연기가 이어진다. 집에서도 보이겠지." 봉화는 집에 보내는 안부였어요. 우웨이까지만이라도 장성을 다시 이어줄래요?', wait: '봉화대 자리에 벌써 까치가 앉았어요. 답장을 기다리나 봐요.', thanks: '첫 봉화를 올렸어요! 뜻은 "저녁밥 다 됐어요"예요. 이제 마을도 당신이 지켜주세요.' },
  },
  // 레기스탄은 '모래가 덮인 곳'이라는 뜻이다. 비단길 장사꾼이 다 모이던 광장이었다.
  samarkand: {
    title: '모래에 묻힌 광장',
    steps: [
      { name: '비단 없는 비단길', needs: { silk: 4 }, text: '비단길에 사는데 비단은 구경도 못 했어요. 광장이 모래에 묻힌 뒤로 장사꾼들이 그냥 지나가거든요. 문에 비단이라도 걸면 한 명쯤 돌아보지 않을까요?', thanks: '벌써 한 명이 멈춰 섰어요! 길을 물어보긴 했지만요.' },
      { name: '낙타의 입맛', raise: 'well', pay: 90, text: '길손이 묵을지 말지는 낙타가 정한대요. 낙타는 물맛만 봐요. 마을 곁에 우물을 하나 파줄래요?', thanks: '낙타가 세 통을 비우고 눌러앉았어요. 합격이래요!' },
      { name: '동쪽 끝의 물건들', needs: { tile: 4, tatami: 4, silk: 4 }, text: '장사꾼들이 물어요. "거기 가면 뭐가 있는데?" 동쪽 끝 세 나라의 물건을 한 상에 차려놓으면 소문이 사막을 건널 거예요.', thanks: '소문이 벌써 바그다드까지 갔대요. 낙타보다 빨라요.' },
    ],
    wish: { name: '다시 시끄러운 광장', build: 'registan', text: '장사꾼들은 몰려오는데 상을 펼 데가 없어요. 모래를 걷어내고 푸른 타일이 반짝이던 광장을 다시 열어줄래요?', wait: '낙타들이 먼저 소문을 듣고 줄을 섰어요.', thanks: '광장이 시끌시끌해서 낮잠을 못 자겠어요. 최고예요! 마을 살림도 당신이 맡아주세요.' },
  },
  // 타지마할은 샤자한 황제가 먼저 떠난 왕비를 그리며 지었다. 벽에는 옥과 보석을 얇게 깎아 끼운 돌꽃이 피어 있다.
  gujarat: {
    title: '꿈에서 본 하얀 궁전',
    steps: [
      { name: '달빛이 새는 지붕', needs: { tile: 4 }, text: '요즘 밤마다 하얀 궁전이 나오는 꿈을 꿔요. 그런데 꼭 문 앞에서 깨요. 지붕 틈으로 달빛이 새거든요. 한국 기와로 덮으면 끝까지 꿀 수 있을까요?', thanks: '푹 잤어요! 드디어 문이 열렸는데, 소가 먼저 나왔어요.' },
      { name: '꿈속의 문지기', see: 'gir', text: '꿈속 궁전의 문지기는 이마가 달처럼 둥근 소였어요. 기르 숲에 그런 분들이 산대요. 귀한 분들이니 놀라지 않게 보고 와줄래요?', saw: '이마가 둥근 기르 소들이 지나가요. 얼른 길을 비켜드렸어요', thanks: '그분이 맞아요! 어젯밤에는 궁전 안까지 들여보내 주셨어요.' },
      { name: '시들지 않는 꽃', needs: { jade: 3 }, text: '궁전 벽에 꽃이 피어 있었는데, 만져보니 돌이었어요. 옥을 얇게 깎아 끼운 꽃이에요. 한 송이만 깨어 있을 때 만들어보고 싶어요.', thanks: '시들지 않는 꽃이에요. 누가 누구에게 주려던 걸까요?' },
    ],
    wish: { name: '꿈의 주인', build: 'taj', text: '어젯밤에 궁전의 주인을 만났어요. 먼저 떠난 왕비를 잊지 못한 임금님이었어요. 그 마음이 깨지 않게, 꿈속의 궁전을 지어줄래요?', wait: '요즘은 꿈에서 당신이 망치질을 해요. 임금님이 물을 떠다 주세요.', thanks: '눈을 떠도 그대로 있어요! 이 마을도 꿈처럼 고쳐주세요.' },
  },
  // 미낙시는 물고기 눈을 가진 여신이다. 사원에는 황금 연꽃 연못이 있고, 해마다 여신의 혼례 잔치를 연다. 문 앞의 쌀가루 그림은 콜람이라고 한다.
  tamil: {
    title: '물고기 눈을 가진 여신님',
    steps: [
      { name: '문 앞에 핀 꽃', needs: { tatami: 4 }, text: '아침마다 문 앞에 쌀가루로 꽃을 그려요. 여신님이 그 꽃을 밟고 오신대요. 일본 풀 방석이 있으면 무릎이 안 아파서 온 마당에 그릴 텐데요.', thanks: '대문에서 우물까지 꽃길이에요. 개미들이 제일 신났어요. 쌀가루거든요.' },
      { name: '황금 연꽃 연못', raise: 'pond', pay: 120, text: '꽃길 끝에서 기다렸는데 여신님이 안 오셨어요. 여신님은 연꽃 연못가에서 글을 읽으신대요. 마을 곁에 연못을 하나 파줄래요?', thanks: '물 위에 눈이 비쳤어요! 물고기처럼 한 번도 깜빡이지 않는 눈이요.' },
      { name: '여신님의 혼수', needs: { silk: 8, gold: 2 }, text: '여신님이 곧 시집을 가신대요! 온 마을이 혼수를 준비해요. 신부 옷을 지을 비단과 코끼리 이마에 붙일 금이 모자라요.', thanks: '코끼리가 연못에 비친 제 얼굴만 보고 있어요. 신부보다 먼저 꾸몄거든요.' },
    ],
    wish: { name: '조각 천오백 개', build: 'meenakshi', text: '신랑 신부가 살 집이 없어요. 여신님이 꿈에 나와서 탑마다 조각을 천오백 개씩 세워달래요. 색칠까지요. 어떡하죠?', wait: '앵무새가 벌써 탑 꼭대기를 찜했어요.', thanks: '조각들이 밤마다 몰래 잔치를 해요! 여신님이 마을도 당신께 맡기라고 하셨어요.' },
  },
  // 이집트에는 배를 만들 큰 나무가 없어서 들여왔다. 고양이를 받들었고, 대피라미드의 네 면은 동서남북을 바라본다.
  nile: {
    title: '모래가 삼킨 길',
    steps: [
      { name: '발로 젓는 돛단배', needs: { wood: 14 }, text: '모래가 발자국을 다 먹어서 사막에서는 모두 길을 잃어요. 강을 따라가면 되는데, 여기에는 돛대로 쓸 큰 나무가 없어요. 지금은 발로 저어요.', thanks: '바람이 대신 저어줘요! 발이 할 일이 없어서 춤을 춰요.' },
      { name: '해가 뜨는 쪽', see: 'sinai', text: '배가 못 가는 데서는 해를 보고 길을 찾아요. 시나이산에서는 해가 어느 쪽에서 뜨는지 똑똑히 보인대요. 저는 늦잠이 많아서요. 보고 와줄래요?', saw: '붉은 바위산이 해를 받아 타올라요. 저쪽이 동쪽이에요. 틀림없어요', thanks: '저쪽이 동쪽이군요! 여태 반대로 다녔어요.' },
      { name: '설계도를 깔고 앉은 고양이', needs: { silk: 5, gold: 2 }, text: '어디서나 보이는 산을 사막에 세우려던 설계도를 찾았어요. 그런데 고양이님이 깔고 앉아 계세요. 비단 방석과 금방울이 아니면 안 비키신대요.', thanks: '고양이님이 천천히 방석으로 옮기셨어요. 설계도에 털이 조금 묻었어요.' },
    ],
    wish: { name: '길을 알려주는 산', build: 'pyramid', upto: 2, text: '설계도를 펴보니 네 면이 동서남북을 딱 맞게 바라봐요. 이것만 보이면 아무도 길을 안 잃겠어요. 대피라미드를 세워줄래요?', wait: '낙타가 자꾸 그쪽만 쳐다봐요. 고양이님도요.', thanks: '이제 아무도 길을 잃지 않아요. 우리 마을의 길도 당신이 정해주세요.' },
  },
  // 에펠탑은 만국박람회 때 세웠다. 처음에는 고철 덩어리라고 반대하는 사람이 많았다.
  bordeaux: {
    title: '콧대 높은 박람회',
    steps: [
      { name: '커튼으로 만든 드레스', needs: { silk: 4 }, text: '온 세상 손님을 부르는 박람회를 열 거예요. 초대장을 돌리러 가야 하는데, 제 드레스가 커튼으로 만든 거예요. 다들 눈치챘어요.', thanks: '커튼은 창문에 돌려줬어요. 이제 초대장을 돌리러 가요!' },
      { name: '포도주 빛깔의 소', see: 'limousin', text: '박람회에 내놓을 자랑거리를 찾아요. 리무쟁의 소는 포도주처럼 붉다던데, 정말 그런지 보고 와줄래요?', saw: '붉은 소들이 언덕에서 풀을 뜯어요. 잘 익은 해의 포도주 색이에요', thanks: '합격이에요! 그런데 박람회장 한가운데가 아직 텅 비었어요.' },
      { name: '위원회의 성의', needs: { money: 500 }, text: '한가운데에 무얼 세우려면 위원회의 허락이 있어야 해요. 콧대가 하늘을 찌르는 분들이죠. "당신의 성의를 봐야겠소." 500냥이래요.', thanks: '"흠, 제법이군." 도장을 벌써 찍어놓고 저러시는 거예요.' },
    ],
    wish: { name: '하늘에 뜬 쇠 레이스', build: 'eiffel', text: '위원회가 자기들 콧대보다 높은 것을 세워보래요. 쇠로 레이스를 뜨듯 하늘까지 올리면 어떨까요? 다들 말도 안 된다지만 저는 보고 싶어요.', wait: '"고철 덩어리가 될 거요." 위원회가 매일 와서 구경하며 하는 말이에요.', thanks: '다들 고개를 젖히고 입을 못 다물어요. 콧대도 같이 젖혀졌고요! 마을도 당신 손에 맡길래요.' },
  },
  // 잉카 사람들은 금을 해의 땀, 은을 달의 눈물이라고 불렀다. 마추픽추에는 해를 묶는 돌기둥(인티와타나)이 있고, 코리칸차는 벽에 금을 두른 태양의 집이었다.
  nazca: {
    title: '해님이 서두르는 까닭',
    steps: [
      { name: '가려운 옷', needs: { silk: 4 }, text: '해님이 요즘 서둘러 지세요. 인사를 드리러 가야겠는데, 알파카 옷은 너무 간지러워서 절을 하다가 자꾸 긁어요. 매끈한 비단옷이 있으면 좋겠어요.', thanks: '끝까지 안 긁고 절했어요! 그래도 해님은 일찍 가셨어요.' },
      { name: '해님을 묶는 돌', see: 'machu', text: '구름 위 마추픽추에는 해님을 묶어두는 돌기둥이 있대요. 혹시 줄이 풀린 게 아닐까요? 보고 와줄래요?', saw: '구름 위에 돌 도시가 있어요. 기둥은 그대로인데 줄은 어디에도 없어요', thanks: '역시 풀렸군요! 묶는 것 말고, 머물고 싶게 해드려야겠어요.' },
      { name: '해님의 땀, 달님의 눈물', needs: { gold: 2, silver: 4 }, text: '금은 해님의 땀이고 은은 달님의 눈물이래요. 그걸로 목걸이를 만들어 걸어드리면 조금은 더 계시지 않을까요?', thanks: '오늘은 해가 산 위에서 한참을 머뭇거렸어요. 봤어요?' },
    ],
    wish: { name: '해님이 쉬어 갈 집', build: 'inca', text: '해님이 그러는데, 앉을 데가 없어서 빨리 가셨대요. 옛집이 무너졌거든요. 벽에 금을 두른 태양의 집을 다시 세워줄래요?', wait: '해가 공사장을 구경하느라 늦게 져요.', thanks: '해님이 저녁까지 드시고 가셨어요. 마을도 당신께 맡기래요.' },
  },
};

// 마을을 맡은 다음에 이어지는 부탁의 차례. 다 들어주면 물건을 가져다주는 것만 다시 돌아온다.
const ASKS = {
  han: [
    { item: 'tatami', n: 3, text: '사랑방에서 자고 간 손님마다 등이 배긴대요. 일본에는 푹신한 풀 바닥이 있다면서요?', thanks: '이러다 손님이 안 가면 어떡하죠?' },
    { see: 'baekdu', text: '백두산 꼭대기에 하늘을 담은 호수가 있대요. 정말 하늘빛인지 내기를 했어요. 보고 와줄래요?', saw: '천지에 하늘이 통째로 담겨 있어요. 내기 결과를 한강 마을에 알려줘요', thanks: '거봐요, 하늘빛이라니까요! 내기에 이겼어요.' },
    { item: 'salt', n: 8, text: '김장 날인데 소금 항아리가 텅 비었어요. 배추 백 포기가 기다려요.', thanks: '김치가 익으면 한 포기 드릴게요.' },
    { see: 'baku', text: '땅에서 불이 솟아 꺼지지 않는 곳이 있대요. 거짓말 같은데, 정말인지 보고 와줄래요?', saw: '땅에서 정말 불이 솟고 있어요. 비가 와도 안 꺼진대요', thanks: '거기 살면 군불 땔 걱정은 없겠네요.' },
    { item: 'glass', n: 4, text: '연등회에 걸 등을 만들어요. 프랑스 색유리를 끼우면 달빛도 알록달록할 거예요.', thanks: '올해 연등은 무지개색이에요.' },
    { see: 'andong', text: '안동에 집채만 한 황소가 나왔대요. 소문이 부풀려진 건지 보고 와줄래요?', saw: '누런 한우들이 풀을 뜯고 있어요. 집채까지는 아니고 장독대만 해요', thanks: '장독대라니! 집채보다는 믿음이 가네요.' },
    { see: 'halla', text: '바다 건너 한라산 꼭대기에서 흰 사슴이 물을 마신대요. 정말 있나 보고 와줄래요?', saw: '백록담에 물이 고여 있어요. 흰 사슴은 방금 마시고 갔나 봐요', thanks: '발자국만 봤어도 본 거나 다름없죠.' },
    { lead: '흑돼지', text: '잔칫날 자랑할 까만 돼지를 키우고 싶어요. 지리산 흑돼지 한 마리만 데려다줄래요?', thanks: '이름은 먹구름이라고 지었어요.' },
    { see: 'angkor', text: '밀림 속에 돌로 된 사원을 지으려던 빈터가 있대요. 누가 무엇을 지으려던 건지 보고 와줄래요?', thanks: '연꽃 같은 탑이라니, 꼭 지어주세요.' },
  ],
  kyushu: [
    { see: 'kagoshima', text: '가고시마에 먹물에 빠진 것처럼 까만 돼지가 산대요. 씻으면 하얘지는지 보고 와줄래요?', saw: '흑돼지들이 뒹굴고 있어요. 씻어도 까말 것 같아요', thanks: '괜히 씻길 뻔했네요.' },
    { item: 'seed', n: 4, text: '화산재가 덮은 언덕에 다시 꽃을 피우고 싶어요.', thanks: '봄이 되면 언덕부터 보러 와요.' },
    { item: 'salt', n: 6, text: '명란을 절이려는데 소금이 모자라요. 밥상에 명란이 없으면 큰일이에요.', thanks: '오늘 저녁은 밥을 두 그릇 먹을 거예요.' },
    { item: 'cloth', n: 6, text: '고깃배마다 풍어 깃발을 달 거예요. 바람에 찢기지 않을 옷감이 필요해요.', thanks: '물고기들이 깃발을 보고 몰려오겠어요.' },
    { see: 'sydney', text: '남쪽 끝 항구에 조개껍데기 같은 집을 지으려던 빈터가 있대요. 상상이 안 가요. 보고 와줄래요?', thanks: '조개가 노래까지 한다고요? 더 상상이 안 가요.' },
    { item: 'marble', n: 4, text: '온천탕 바닥이 거칠어서 엉덩이가 까져요. 매끈한 돌로 바꾸고 싶어요.', thanks: '이제 마음 놓고 앉아도 돼요.' },
    { item: 'coal', n: 10, text: '가마에 불을 사흘 밤낮으로 때야 해요. 장작으로는 어림없어요.', thanks: '사흘 뒤에 푸른 접시를 꺼낼 거예요.' },
    { lead: '와규', text: '논을 갈 소가 없어서 제가 쟁기를 끌어요. 고베의 검은 소 한 마리만 데려다줄래요?', thanks: '드디어 제 허리가 쉬겠어요.' },
    { see: 'klyuchi', text: '북쪽 끝에 지금도 불을 뿜는 산이 있대요. 후지산의 사촌 언니쯤 될까요? 보고 와줄래요?', saw: '산이 정말 불을 뿜고 있어요. 후지산보다 성격이 급해 보여요', thanks: '후지산은 순한 동생이었네요.' },
    { item: 'alpaca', n: 4, text: '겨울이면 이불 속에서 나오질 못해요. 구름처럼 폭신한 털이 있으면 더 못 나오겠죠?', thanks: '봄에 만나요.' },
  ],
  hwangha: [
    { item: 'tile', n: 4, text: '사당 지붕에 비가 새요. 한국 기와 색이 그렇게 은은하다면서요?', thanks: '조상님도 이제 우산을 접으시겠어요.' },
    { see: 'zhangjiajie', text: '돌기둥이 숲처럼 솟아서 구름 위에 떠 있대요. 그런 데서는 길을 어떻게 찾죠? 보고 와줄래요?', saw: '돌기둥이 정말 숲처럼 솟아 있어요. 길은 저도 못 찾겠어요', thanks: '길을 잃어도 심심하진 않겠어요.' },
    { item: 'hide', n: 6, text: '설날 사자춤에 쓸 사자탈이 다 해졌어요. 사자가 기침을 하면 먼지가 나요.', thanks: '사자가 십 년은 젊어졌어요.' },
    { see: 'gobi', text: '북쪽 초원에 주인 없는 말이 구름처럼 달린대요. 진짜 구름이랑 헷갈리지 말고 보고 와줄래요?', saw: '끝없는 초원이에요. 말발굽 소리가 구름보다 먼저 와요', thanks: '듣기만 해도 귀가 다 시원해요.' },
    { item: 'carpet', n: 3, text: '비단길 저쪽 끝에서는 꽃밭을 짜서 바닥에 깐다면서요? 우리도 보내기만 말고 받아보고 싶어요.', thanks: '아까워서 밟을 수가 없어요. 벽에 걸래요.' },
    { item: 'copper', n: 8, text: '조상님께 올릴 청동 솥을 새로 부어요. 구리가 모자라서 솥이 종지만 해졌어요.', thanks: '이번 솥은 온 마을이 먹고도 남겠어요.' },
  ],
  janggang: [
    { item: 'cloth', n: 6, text: '단오에 띄울 용머리 배의 깃발이 다 해졌어요. 작년에는 뒤에서 두 번째로 들어왔어요.', thanks: '올해 목표는 뒤에서 세 번째예요.' },
    { item: 'tatami', n: 4, text: '햇차를 널어 말릴 자리가 모자라요. 일본 풀 자리에 말리면 향이 깊어진대요.', thanks: '벌써 온 마을에 차 향기가 나요.' },
    { lead: '진화 돼지', text: '머리와 엉덩이만 까만 진화 돼지를 아세요? 볼 때마다 웃음이 나요. 한 마리만 데려다줄래요?', thanks: '아하하, 정말 까만 바지를 입었네요!' },
    { item: 'silver', n: 4, text: '할머니 은비녀를 잃어버렸어요. 아시기 전에 똑같이 만들어야 해요.', thanks: '할머니께는 비밀이에요.' },
    { see: 'everest', text: '세상에서 가장 높은 산에 서면 별을 딸 수 있대요. 발치에서라도 올려다보고 와줄래요?', saw: '고개를 끝까지 젖혀도 꼭대기가 안 보여요. 별은 다음에 따기로 해요', thanks: '목은 괜찮아요? 별은 천천히 따요.' },
    { item: 'marble', n: 5, text: '연못에 하얀 돌다리를 놓고 싶어요. 물에 비치면 다리가 둥근 달이 되거든요.', thanks: '이제 매일 밤 보름달이 떠요.' },
    { item: 'papyrus', n: 3, text: '시를 적을 종이가 다 떨어졌어요. 이집트 종이에서는 강물 냄새가 난다면서요?', thanks: '첫 줄은 당신 이야기로 쓸게요.' },
  ],
  dunhuang: [
    { item: 'hide', n: 6, text: '물주머니가 새요. 사막을 건너고 나면 물은 모래가 다 마셨고 저만 목이 말라요.', thanks: '이제 모래랑 나눠 마시지 않아도 돼요.' },
    { item: 'tile', n: 5, text: '절벽에 동굴 절이 칠백 개나 있는데 처마가 없어서 모래가 그냥 들어와 앉아요.', thanks: '모래님, 이제부터는 노크하고 들어오세요.' },
    { lead: '젖소', text: '백 년째 낙타젖 차만 마셨어요. 얼룩무늬 젖소의 젖에서는 구름 맛이 난다면서요? 한 마리만 데려다줄래요?', thanks: '아이들이 하얀 수염을 달고 뛰어다녀요.' },
    { item: 'gold', n: 2, text: '동굴 천장에서 춤추는 선녀님의 금띠가 벗겨졌어요. 천 년이나 췄으니 그럴 만도 해요.', thanks: '선녀님이 앙코르를 받으셨어요.' },
    { see: 'seattle', text: '바다 건너 끝에 하늘을 콕 찌르는 바늘을 꽂으려던 빈터가 있대요. 하늘이 아야 하지 않을까요? 보고 와줄래요?', thanks: '아직 안 꽂았군요. 하늘한테 미리 말해둘게요.' },
    { item: 'salt', n: 8, text: '고비를 건너온 장사꾼들이 싱거운 국수를 먹고 울어요. 눈물이라도 떨어뜨려 간을 맞춘대요.', thanks: '이번에는 맛있어서 우네요.' },
    { item: 'glass', n: 4, text: '서쪽에는 햇빛을 물들이는 돌이 있다면서요? 어두운 동굴 그림에 그 빛을 비춰보고 싶어요.', thanks: '천 년 만에 부처님 볼이 발그레해지셨어요.' },
  ],
  samarkand: [
    { see: 'chimgan', text: '침간산 풀밭에 튤립이 융단처럼 폈대요. 융단 장수로서 확인해야겠어요. 보고 와줄래요?', saw: '풀밭에 꽃 융단이 깔려 있어요. 솜씨가 보통이 아니에요', thanks: '산이 저보다 솜씨가 좋네요. 분발해야겠어요.' },
    { item: 'water', n: 20, text: '석 달째 비가 안 와요. 낙타도 빈 물통만 쳐다봐요.', thanks: '낙타가 웃는 건 처음 봐요.' },
    { item: 'tile', n: 6, text: '푸른 지붕에 얹을 기와를 새로 굽고 싶어요. 한국 기와를 본보기로 삼으려고요.', thanks: '천 년은 갈 지붕이 되겠어요.' },
    { see: 'moscow', text: '눈의 나라에 양파 지붕을 얹으려던 빈터가 있대요. 왜 하필 양파일까요? 보고 와줄래요?', thanks: '눈이 안 쌓이라고 양파였군요!' },
    { item: 'hide', n: 8, text: '말안장이 다 닳았어요. 탈 때마다 말이 저보다 먼저 한숨을 쉬어요.', thanks: '말이 먼저 타라고 앉아줬어요.' },
    { item: 'glass', n: 4, text: '별을 보는 천문대에 색유리를 끼우고 싶어요. 낮에도 별이 보이게요.', thanks: '오늘 낮에 별을 열두 개나 셌어요.' },
    { item: 'jade', n: 3, text: '장사꾼들이 옥 자랑만 하고 보여주지는 않아요. 진짜 옥을 한번 만져보고 싶어요.', thanks: '차가운데 이상하게 마음은 따뜻해요.' },
  ],
  gujarat: [
    { item: 'water', n: 20, text: '계단 우물의 맨 아래 계단까지 드러났어요. 우기는 아직 멀었는데요.', thanks: '계단이 다시 물속으로 숨었어요.' },
    { item: 'silk', n: 6, text: '등불 축제에는 온 마을이 새 사리를 입어요. 작년 것은 다들 기억하거든요.', thanks: '올해 등불보다 우리가 더 반짝이겠어요.' },
    { see: 'dubai', text: '바다 건너 모래밭에 구름을 찌르는 탑을 세우려던 빈터가 있대요. 목 조심하면서 보고 와줄래요?', thanks: '구름보다 높으면 빨래는 잘 마르겠네요.' },
    { see: 'nandadevi', text: '히말라야에 여신이 사는 쌍둥이 봉우리가 있대요. 문 앞에서 인사만 하고 와줄래요?', saw: '쌍둥이 봉우리가 구름 사이로 내려다봐요. 인사를 받아준 것 같아요', thanks: '여신님이 손을 흔드셨다고 믿을래요.' },
    { item: 'copper', n: 10, text: '사원의 종에 금이 가서 댕 하고 안 울리고 덕 하고 울려요.', thanks: '댕! 들었어요? 댕이에요!' },
    { item: 'papyrus', n: 4, text: '할아버지의 옛이야기를 적어두고 싶어요. 천 년을 가는 종이가 있다면서요?', thanks: '천 년 뒤의 손주들도 웃겠어요.' },
  ],
  tamil: [
    { see: 'shore', text: '파도가 하루에 두 번씩 문을 두드리는 돌집이 바닷가에 있대요. 젖지는 않았는지 보고 와줄래요?', saw: '돌탑 둘이 나란히 파도 소리를 듣고 있어요. 발끝만 조금 젖었어요', thanks: '천 년이나 들었으니 파도랑 말이 통하겠어요.' },
    { item: 'water', n: 20, text: '벼가 고개를 숙였어요. 익어서가 아니라 목이 말라서래요.', thanks: '벼가 고개를 들고 두리번거려요.' },
    { see: 'onega', text: '눈 나라 호수의 섬에 못 하나 없이 나무로만 지붕 스물두 개를 얹으려던 빈터가 있대요. 고집으로는 우리도 안 지는데, 보고 와줄래요?', thanks: '정말 못이 없어요? 졌어요, 깨끗하게.' },
    { item: 'salt', n: 8, text: '망고 장아찌를 담글 철인데 소금이 없어요. 망고들이 자꾸 달콤해지려고 해요.', thanks: '간신히 시큼할 때 잡았어요.' },
    { see: 'melbourne', text: '남쪽 끝 나라에 노란 기차역을 지으려던 빈터가 있대요. 다들 그 시계 밑에서 만나자고 했는데 시계가 없대요. 보고 와줄래요?', thanks: '그럼 아직도 기다리는 사람이 있겠네요. 얼른 지어야겠어요.' },
    { item: 'glass', n: 4, text: '바닷바람이 세서 등불이 자꾸 꺼져요. 색유리로 감싸면 꺼지지도 않고 꽃처럼 빛나겠죠?', thanks: '배들이 등대인 줄 알고 인사하고 가요.' },
  ],
  nile: [
    { item: 'tatami', n: 4, text: '한낮의 모래가 뜨거워서 발을 못 디뎌요. 시원한 풀 바닥이 있다면서요?', thanks: '발바닥이 고맙대요.' },
    { item: 'water', n: 20, text: '강물이 줄어서 보리밭까지 물이 안 와요. 여기서는 물 한 동이가 금 한 동이예요.', thanks: '보리가 춤을 춰요. 저도 추고 있어요.' },
    { see: 'rome', text: '바다 건너에 둥근 경기장을 지으려던 빈터가 있대요. 사자가 없는지부터 살피고, 보고 와줄래요?', thanks: '사자가 없다니 저도 구경 가고 싶어요.' },
    { see: 'kilimanjaro', text: '적도 옆인데 눈을 이고 있는 산이 있대요. 눈을 본 적이 없어요. 정말 하얀지 보고 와줄래요?', saw: '더운 들판 위로 하얀 꼭대기가 떠 있어요. 정말 눈이에요', thanks: '하얗고 차갑다고요? 꼭 소금 얼음 같네요.' },
    { item: 'gold', n: 2, text: '왕의 가면을 손보고 있어요. 금이 딱 코만큼 모자라요.', thanks: '코가 오뚝해지셨어요.' },
  ],
  bordeaux: [
    { item: 'wood', n: 14, text: '올해 포도가 대풍이에요! 포도주를 담을 나무통이 모자라서 발만 동동 굴러요. 발로는 포도도 밟아요.', thanks: '십 년 뒤에 첫 잔을 드릴게요.' },
    { item: 'tatami', n: 5, text: '화가 아저씨가 동쪽 나라 물건에 푹 빠졌어요. 방을 통째로 바꾸고 싶대요.', thanks: '그림마다 풀 바닥이 나오기 시작했어요.' },
    { see: 'london', text: '안개 낀 섬나라에 세상에서 제일 큰 시계를 세우려던 빈터가 있대요. 지각하지 말고 보고 와줄래요?', thanks: '그 시계가 서면 늦었다는 핑계는 끝이네요.' },
    { see: 'montblanc', text: '몽블랑은 하얀 산이라는 뜻이에요. 여름에도 이름값을 하는지 보고 와줄래요?', saw: '봉우리가 온통 하얘요. 이름값을 톡톡히 해요', thanks: '산도 이름을 지키는데, 저도 다이어트를 지켜야겠어요.' },
    { item: 'salt', n: 8, text: '치즈를 절일 소금이 떨어졌어요. 동굴 속에서 치즈가 삐치고 있어요.', thanks: '치즈가 화를 풀었어요. 냄새는 그대로예요.' },
    { item: 'carpet', n: 4, text: '성의 복도가 너무 길어서 발소리가 세 번씩 돌아와요. 융단을 깔고 싶어요.', thanks: '이제 밤에 몰래 부엌에 갈 수 있어요.' },
  ],
  nazca: [
    { item: 'water', n: 20, text: '여기는 비가 언제 왔는지 기억하는 사람이 없어요. 할머니도 들은 이야기래요.', thanks: '아이들이 물장구라는 걸 처음 쳐봤어요.' },
    { item: 'tile', n: 5, text: '우리 집은 갈대 지붕이라 라마가 자꾸 뜯어 먹어요. 못 먹는 지붕이 필요해요.', thanks: '라마가 실망한 얼굴로 돌아갔어요.' },
    { see: 'newyork', text: '북쪽 바닷가에 하늘을 긁는 집을 지으려던 빈터가 있대요. 하늘이 간지럽겠어요. 보고 와줄래요?', thanks: '하늘이 웃으면 비가 오겠네요. 좋아요!' },
    { lead: '젖소', text: '아이들이 우유라는 걸 마셔보고 싶대요. 젖소 한 마리만 데려다줄래요?', thanks: '아이들 입가에 하얀 수염이 생겼어요.' },
    { item: 'glass', n: 4, text: '땅에 그린 커다란 벌새의 눈에 색유리를 박고 싶어요. 하늘에서도 반짝이게요.', thanks: '벌새가 윙크하는 것 같아요.' },
    { item: 'iron', n: 5, text: '땅에 그림을 그리다가 괭이 날이 다 닳았어요. 콘도르의 한쪽 날개가 아직 없어요.', thanks: '콘도르가 이제 날 수 있겠어요.' },
  ],
};
// 예전에 있던 마을(village.js의 gone)을 맡은 인생에서는 같은 나라 마을의 부탁을 같이 쓴다.
Object.keys(VILLAGES).filter((id) => VILLAGES[id].gone).forEach((id) => {
  const seat = seatIn(VILLAGES[id].home);
  TALES[id] = TALES[seat];
  ASKS[id] = ASKS[seat];
});

// 그 마을의 done번째 부탁: 이야기의 세 장, 그다음은 나머지 부탁. needs: 가져다줄 것들, pay: 들어주면 받는 돈
function requestOf(id, done) {
  const { steps } = TALES[id];
  const [list, i] = done < steps.length ? [steps, done] : [ASKS[id], done - steps.length];
  const again = list.filter(({ item }) => item);
  const ask = list[i] || again[(i - list.length) % again.length];
  const { item, n, see, lead } = ask;
  const needs = ask.needs || (item && { [item]: n });
  if (needs) {
    const each = (id2) => ASK_PAY.plain[id2] || Math.round(worthOf(id2, id) * (sourceOf(id2) ? ASK_PAY.special : ASK_PAY.mined));
    return { ...ask, needs, pay: Object.entries(needs).reduce((sum, [id2, many]) => sum + (id2 === 'money' ? 0 : each(id2) * many), 0) };
  }
  if (ask.pay) return ask;
  const at = see ? SIGHTS[see]?.at || PEAKS[see].at : LANDS.find(({ breed }) => breed === lead).oval;
  const road = direction(...VILLAGES[id].at).angleTo(direction(at[0], at[1])) * EARTH_KM * ASK_PAY.road;
  return { ...ask, pay: Math.round(Math.min((see ? ASK_PAY.see : ASK_PAY.lead) + road, ASK_PAY.most) / 5) * 5 };
}

const EYE_ICON = '<path d="M1.500 14C5 8 9 5.500 14 5.500S23 8 26.500 14C23 20 19 22.500 14 22.500S5 20 1.500 14z" fill="#fff"/><path d="M1.500 14C5 8 9 5.500 14 5.500S23 8 26.500 14C23 20 19 22.500 14 22.500S5 20 1.500 14z" fill="none" stroke="#4a5360" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="#3f7fc4"/><circle cx="14" cy="14" r="2.300" fill="#191c22"/><circle cx="16" cy="12" r="1.300" fill="#fff"/>';

/* ---------- 볼거리에 세워두는 것 ---------- */

Object.assign(HOME_MODELS, {
  // 모래 언덕에 안긴 초승달 모양 샘과 정자
  crescent(kit) {
    const dune = (x, z) => {
      const far = Math.hypot(x, z) / 2.7;
      const ridge = (px, pz, high, wide) => high * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / wide);
      return (ridge(-1.5, -1.1, 0.95, 0.9) + ridge(0.2, -1.7, 1.15, 0.8) + ridge(1.7, -0.8, 0.8, 0.7) + 0.04) * Math.max(1 - far ** 8, 0) - 0.4 * far ** 14;
    };
    kit.land(2.7, dune, (x, y, z) => (Math.sin(x * 2.2 + z * 5 + y * 9) > 0 ? '#e0bd82' : '#d6b076'));
    const moon = (k, y, color) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, 1.15 * k, Math.PI * 0.06, Math.PI * 0.94, true).absarc(0, 0.62, 1.22 / k ** 2, Math.PI * 1.16, Math.PI * 1.84, false).closePath();
      kit.add(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2), color, 0, y, 0.15);
    };
    moon(1.1, 0.035, '#b9a35e');
    moon(1, 0.055, '#3fa3b4');
    [[-1.15, 0.5], [-0.8, 1.15], [0.1, 1.5], [0.85, 1.2], [1.2, 0.45]].forEach(([x, z], i) => [0, 1, 2, 3].forEach((k) => kit.box(0.03, 0.26 + 0.06 * (k % 2), 0.03, x + (k % 2) * 0.09, dune(x, z), z + Math.floor(k / 2) * 0.09, i % 2 ? '#7f9a4a' : '#93a855')));
    kit.within([0.15, 0.1, -0.15], 0, 0.72, () => {
      kit.box(1, 0.12, 0.8, 0, 0, 0, '#c9bda2');
      [-0.38, 0.38].forEach((x) => [-0.28, 0.28].forEach((z) => kit.tube(0.04, 0.045, 0.72, x, 0.12, z, '#a8432e', 7)));
      kit.box(0.5, 0.5, 0.34, 0, 0.12, -0.08, '#b8452f');
      kit.box(0.24, 0.3, 0.03, 0, 0.18, 0.1, LAMP);
      kit.tileRoof(1.35, 1.15, 0.44, 0.5, 0.16, 0.82, '#5b5f58');
      kit.box(0.42, 0.42, 0.34, 0, 1.12, 0, '#b8452f');
      kit.box(0.2, 0.2, 0.36, 0, 1.2, 0, LAMP);
      kit.tileRoof(0.95, 0.85, 0.4, 0.24, 0.14, 1.52, '#5b5f58');
    });
  },
  // 바닷가의 돌탑 사원. 층층이 깎은 탑 둘과 엎드린 돌소들
  shoretemple(kit) {
    const [stone, pale, dark] = ['#a8927a', '#bca78c', '#5a4c40'];
    kit.box(3.1, 0.42, 2.7, 0, -0.32, 0, '#cbb58e');
    kit.box(2.5, 0.1, 1.9, 0, 0.1, -0.15, pale);
    const tower = (x, z, k, levels) => kit.within([x, 0.2, z], 0, k, () => {
      kit.box(1, 0.62, 1, 0, 0, 0, stone);
      [0, 1, 2, 3].forEach((i) => kit.within([Math.sin(i * Math.PI / 2) * 0.5, 0, Math.cos(i * Math.PI / 2) * 0.5], i * Math.PI / 2, 1, () => {
        [-0.4, -0.2, 0.2, 0.4].forEach((d) => kit.box(0.07, 0.6, 0.06, d, 0, 0.01, pale));
        kit.box(0.26, 0.44, 0.04, 0, 0, 0, dark);
        kit.box(0.12, 0.2, 0.03, 0, 0.1, 0.015, LAMP);
      }));
      for (let i = 0; i < levels; i += 1) {
        const [w, y] = [1.08 - i * 0.17, 0.62 + i * 0.3];
        kit.box(w, 0.09, w, 0, y, 0, pale);
        kit.box(w - 0.18, 0.22, w - 0.18, 0, y + 0.09, 0, i % 2 ? stone : '#9c8770');
        [-1, 0, 1].forEach((a) => [-1, 0, 1].forEach((b) => { if (a || b) kit.box(0.12, 0.13, 0.12, a * (w / 2 - 0.09), y + 0.09, b * (w / 2 - 0.09), pale); }));
      }
      const top = 0.62 + levels * 0.3;
      kit.tube(0.2, 0.2, 0.1, 0, top, 0, dark, 8);
      kit.spun([[0.16, 0], [0.24, 0.1], [0.18, 0.24], [0.05, 0.3], [0.001, 0.44]], 0, top + 0.08, 0, pale, 8, 8);
    });
    tower(0.42, -0.3, 1.15, 5);
    tower(-0.68, -0.05, 0.72, 4);
    for (let i = 0; i < 7; i += 1) kit.within([-1.2 + i * 0.4, 0.1, 1.05], 0, 1, () => { kit.box(0.17, 0.13, 0.26, 0, 0, 0, i % 2 ? stone : pale); kit.box(0.1, 0.12, 0.1, 0, 0.1, 0.13, pale); });
    [[1.35, -1.1], [-1.4, -1.15]].forEach(([x, z]) => {
      kit.beam([x, 0, z], [x + 0.12, 0.95, z], 0.07, '#8a6a48');
      for (let i = 0; i < 7; i += 1) kit.beam([x + 0.12, 0.95, z], [x + 0.12 + Math.cos(i * 0.9) * 0.42, 0.82 + 0.1 * (i % 2), z + Math.sin(i * 0.9) * 0.42], 0.06, i % 2 ? '#5f8f48' : '#6fa052');
    });
  },
  // 바위틈에서 꺼지지 않고 타는 불
  burning(kit) {
    for (let i = 0; i < 11; i += 1) {
      const [a, r] = [i * 0.571, 0.95 + 0.25 * scatter(i + 0.2)];
      kit.add(new THREE.DodecahedronGeometry(0.2 + 0.12 * scatter(i + 0.7)), i % 2 ? '#6a5f58' : '#857a70', Math.cos(a) * r, 0.08, Math.sin(a) * r, i);
    }
    kit.tube(1.05, 1.1, 0.04, 0, 0, 0, '#3b3432', 16);
    for (let i = 0; i < 9; i += 1) {
      const [a, r] = [i * 2.4, 0.24 * Math.sqrt(i)];
      const high = 0.95 - 0.07 * i;
      kit.tube(0.001, 0.17, high, Math.cos(a) * r, 0.02, Math.sin(a) * r, i % 2 ? '#ff7a26' : '#ff9b3a', 6, i);
      kit.tube(0.001, 0.09, high * 0.62, Math.cos(a) * r + 0.03, 0.03, Math.sin(a) * r + 0.08, LAMP, 5, i);
    }
  },
});
Object.assign(HOME_SIZE, { burning: { size: 1.2, tall: 1, rank: 4 }, crescent: { size: 2.6, tall: 1.9, rank: 4 }, shoretemple: { size: 1.7, tall: 3.2, rank: 4 } });

// 볼거리와 명소가 설 터의 자리를 정하고, 세워둘 것을 놓는다.
// 돌려주는 것: { list [{ id, name, up, far, find }], byId, plots 명소가 설 터 [{ id 명소, step 몇 번째 단계의 자리인지, up, way, far 반지름, stand 표지판을 읽는 자리, item 세워둔 것(짓기 시작하면 null) }], tidy() 내 건물이 들어선 빈터를 치우고, 비면 다시 놓는다, plotBy(자리, 여유) 그 자리가 걸리는 터 }
function buildSights({ homes, heightAt, mountains, nature }) {
  // 바다나 산에 걸리지 않는 가장 가까운 자리
  function settle([lat, lon], room) {
    const start = direction(lat, lon);
    const [east, north] = [new THREE.Vector3(0, 1, 0).cross(start).normalize(), new THREE.Vector3()];
    north.copy(start).cross(east);
    const from = (x, z) => start.clone().addScaledVector(east, (x * BODY) / RADIUS).addScaledVector(north, (z * BODY) / RADIUS).normalize();
    for (let i = 0; i < 500; i += 1) {
      const [x, z] = [Math.cos(i * 2.4) * Math.sqrt(i) * 1.4, Math.sin(i * 2.4) * Math.sqrt(i) * 1.4];
      const free = (up) => heightAt(up) > 0 && !mountains.at(up);
      if (free(from(x, z)) && Array.from({ length: 10 }, (_, k) => from(x + Math.cos(k * 0.628) * room, z + Math.sin(k * 0.628) * room)).every(free)) return from(x, z);
    }
    return start;
  }
  const list = Object.entries(SIGHTS).map(([id, { name, at, far, prop, find }]) => ({ id, name, prop, find, far: find ? HOME_SIZE[find].size + 5 : far, up: find ? plotAt(find).up : settle(at, prop ? 4 : 2), item: null }));
  const plots = wondersNow.flatMap((id) => plotsOf(id).map((plot) => {
    const far = HOME_SIZE[id].size;
    return { id, prop: `plot ${id}`, ...plot, far, item: null, stand: spotBy(new THREE.Vector3(), plot, [SIGN_AT[0] * far, SIGN_AT[1] * far + 1.3]) };
  }));
  plots.forEach(({ up, far }) => nature.clear(up, (far + 0.6) * BODY)); // 터에는 처음부터 나무와 바위가 없다.
  let counted = -1;
  const southOf = (up) => new THREE.Vector3(0, -1, 0).addScaledVector(up, up.y).normalize();
  return {
    list,
    plots,
    byId: Object.fromEntries(list.map((sight) => [sight.id, sight])),
    plotBy: (up, spare = 0) => plots.find((plot) => plot.up.distanceTo(up) * RADIUS < (plot.far + spare) * BODY),
    tidy() {
      if (counted === homes.news()) return;
      // 터는 그 명소가 들어서면, 볼거리는 무엇이든 가까이에 들어서면 치운다.
      const mine = homes.list.filter((item) => item.mine || item.relic);
      const show = (sight, taken) => {
        if (taken && sight.item) homes.remove(sight.item);
        if (taken) sight.item = null;
        else sight.item ||= homes.add({ kind: sight.prop, up: sight.up.clone(), way: sight.way?.clone() || southOf(sight.up), home: '', built: 1 });
      };
      plots.forEach((plot) => show(plot, mine.some(({ kind, tier = 0 }) => kind === plot.id && tier >= plot.step)));
      list.filter(({ prop }) => prop).forEach((sight) => show(sight, mine.some(({ kind, up }) => up.distanceTo(sight.up) * RADIUS < (HOME_SIZE[kind].size + 2) * BODY)));
      counted = homes.news();
    },
  };
}
