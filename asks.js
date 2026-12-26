// 마을 사람의 부탁: 마을마다 사연이 다르다. 하는 일은 세 가지다.
//   item, n: 물건을 가져다준다. 그 나라에 없는 것이나 다른 나라의 물건이다.
//   see: 어떤 곳을 보고 와서 들려준다. 이름난 산(peaks.js의 PEAKS)이나 아래의 볼거리(SIGHTS)다. 벌써 가본 곳이면 바로 들려줄 수 있다.
//   lead: 어느 고장의 동물을 밧줄로 묶어 데려다준다. 동물을 부르는 이름(lands.js의 breed)으로 적는다.
// text: 부탁하는 말, saw: 그곳에 닿았을 때 뜨는 말, thanks: 들어줬을 때 하는 말
// 부탁을 TRUST.after번(rebuild.js) 들어주면 마지막으로 큰 부탁을 한다(아래의 BUILDS). 들어주면 마을을 맡고, 그다음에 나머지 부탁이 이어진다.

// 여기 숫자를 바꾸면 느낌이 달라진다. see와 lead: 처음 값, road: 1km 멀어질 때마다 더 주는 돈, most: 보고 온 값은 여기까지
const ASK_PAY = { see: 20, lead: 60, road: 0.02, most: 200, plain: { wood: 3, stone: 4, water: 4, seed: 6, hide: 12, iron: 16 }, special: 1.45, mined: 1.8 };

// 산 말고 보러 가는 곳. at: [위도, 경도], far: 이만큼(키) 가까이 가면 본 것이다. prop: 그 자리에 세워두는 것(아래 HOME_MODELS)
// find: 거기서 설계도를 줍는 특별한 건물(wonders.js). 마을이 없는 나라의 설계도는 여기서만 얻는다.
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
  angkor: { name: '앙코르', at: [12.95, 103.1], far: 6, prop: 'lot', find: 'angkorwat' },
  sydney: { name: '시드니', at: [-33.8, 150.9], far: 6, prop: 'lot', find: 'opera' },
  moscow: { name: '모스크바', at: [55.75, 37.6], far: 6, prop: 'lot', find: 'basil' },
  dubai: { name: '두바이', at: [24.9, 55], far: 6, prop: 'lot', find: 'burj' },
  rome: { name: '로마', at: [41.9, 12.7], far: 6, prop: 'lot', find: 'colosseum' },
  london: { name: '런던', at: [51.5, -0.2], far: 6, prop: 'lot', find: 'bigben' },
  newyork: { name: '뉴욕', at: [41.1, -74.3], far: 6, prop: 'lot', find: 'empire' },
  seattle: { name: '시애틀', at: [47.4, -122.3], far: 6, prop: 'lot', find: 'needle' },
  onega: { name: '오네가 호수', at: [62, 35.4], far: 6, prop: 'lot', find: 'kizhi' },
  melbourne: { name: '멜버른', at: [-37.4, 144.8], far: 6, prop: 'lot', find: 'flinders' },
};
const sightName = (id) => SIGHTS[id]?.name || PEAKS[id].name;

// 마을마다 부탁하는 차례. 다 들어주면 물건을 가져다주는 것만 다시 돌아온다.
// 가까운 나라 마을의 앞 세 개는 뗏목이나 돛단배로 할 수 있는 것으로, 먼 마을의 둘째는 그 나라 안에서 끝나는 것으로 둔다(한 번 가서 설계도를 받아 올 수 있게).
const ASKS = {
  han: [
    { see: 'seorak', text: '설악산에 흰 바위가 병풍처럼 늘어서 있대요. 무릎이 아파서 못 가는데, 대신 보고 와서 들려줄래요?', saw: '울산바위가 정말 병풍처럼 늘어서 있어요. 한강 마을에 들려줘요', thanks: '눈을 감고 들으니 저도 다녀온 것 같아요.' },
    { item: 'seed', n: 3, text: '뒷산이 휑해서 아이들이 그늘을 못 찾아요. 나무를 심으려고 해요.', thanks: '십 년만 기다리면 그늘이 생기겠어요.' },
    { item: 'tatami', n: 3, text: '사랑방에서 자고 간 손님마다 등이 배긴대요. 일본에는 푹신한 풀 바닥이 있다면서요?', thanks: '이러다 손님이 안 가면 어떡하죠?' },
    { see: 'baekdu', text: '백두산 꼭대기에 하늘을 담은 호수가 있대요. 정말 하늘빛인지 내기를 했어요. 보고 와줄래요?', saw: '천지에 하늘이 통째로 담겨 있어요. 내기 결과를 한강 마을에 알려줘요', thanks: '거봐요, 하늘빛이라니까요! 내기에 이겼어요.' },
    { item: 'salt', n: 8, text: '김장 날인데 소금 항아리가 텅 비었어요. 배추 백 포기가 기다려요.', thanks: '김치가 익으면 한 포기 드릴게요.' },
    { item: 'silk', n: 4, text: '딸아이 혼례에 입힐 활옷을 지어요. 중국 비단이 그렇게 곱다면서요?', thanks: '세상에서 가장 고운 신부가 될 거예요.' },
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
    { item: 'tile', n: 4, text: '도자기 가마를 새로 지어요. 할아버지 고향인 한국의 기와로 지붕을 얹고 싶어요.', thanks: '할아버지가 기와를 쓰다듬고 또 쓰다듬으세요.' },
    { item: 'salt', n: 6, text: '명란을 절이려는데 소금이 모자라요. 밥상에 명란이 없으면 큰일이에요.', thanks: '오늘 저녁은 밥을 두 그릇 먹을 거예요.' },
    { item: 'cloth', n: 6, text: '고깃배마다 풍어 깃발을 달 거예요. 바람에 찢기지 않을 옷감이 필요해요.', thanks: '물고기들이 깃발을 보고 몰려오겠어요.' },
    { see: 'sydney', text: '남쪽 끝 항구에 조개껍데기 같은 집을 지으려던 빈터가 있대요. 상상이 안 가요. 보고 와줄래요?', thanks: '조개가 노래까지 한다고요? 더 상상이 안 가요.' },
    { item: 'marble', n: 4, text: '온천탕 바닥이 거칠어서 엉덩이가 까져요. 매끈한 돌로 바꾸고 싶어요.', thanks: '이제 마음 놓고 앉아도 돼요.' },
    { item: 'coal', n: 10, text: '가마에 불을 사흘 밤낮으로 때야 해요. 장작으로는 어림없어요.', thanks: '사흘 뒤에 푸른 접시를 꺼낼 거예요.' },
    { see: 'fuji', text: '후지산이 삿갓구름을 쓰면 온 나라에 비가 온대요. 이불을 널어도 될지 보고 와줄래요?', saw: '후지산이 눈 모자만 쓰고 있어요. 이불을 널어도 되겠어요', thanks: '오늘 밤은 햇볕 냄새를 덮고 자겠어요!' },
    { lead: '와규', text: '논을 갈 소가 없어서 제가 쟁기를 끌어요. 고베의 검은 소 한 마리만 데려다줄래요?', thanks: '드디어 제 허리가 쉬겠어요.' },
    { see: 'klyuchi', text: '북쪽 끝에 지금도 불을 뿜는 산이 있대요. 후지산의 사촌 언니쯤 될까요? 보고 와줄래요?', saw: '산이 정말 불을 뿜고 있어요. 후지산보다 성격이 급해 보여요', thanks: '후지산은 순한 동생이었네요.' },
    { item: 'alpaca', n: 4, text: '겨울이면 이불 속에서 나오질 못해요. 구름처럼 폭신한 털이 있으면 더 못 나오겠죠?', thanks: '봄에 만나요.' },
  ],
  hwangha: [
    { see: 'nanyang', text: '난양의 황소는 걸음이 하도 느려서 그림자가 먼저 집에 간대요. 보고 와줄래요?', saw: '황소들이 꿈쩍도 안 해요. 그림자가 먼저 간다는 말이 맞나 봐요', thanks: '우리 할아버지랑 친구 하면 되겠어요.' },
    { item: 'seed', n: 4, text: '봄마다 모래바람이 마을을 덮쳐요. 나무로 벽을 세울 거예요.', thanks: '모래바람도 숲에서 길을 잃을 거예요.' },
    { item: 'tile', n: 4, text: '사당 지붕에 비가 새요. 한국 기와 색이 그렇게 은은하다면서요?', thanks: '조상님도 이제 우산을 접으시겠어요.' },
    { see: 'zhangjiajie', text: '돌기둥이 숲처럼 솟아서 구름 위에 떠 있대요. 그런 데서는 길을 어떻게 찾죠? 보고 와줄래요?', saw: '돌기둥이 정말 숲처럼 솟아 있어요. 길은 저도 못 찾겠어요', thanks: '길을 잃어도 심심하진 않겠어요.' },
    { item: 'hide', n: 6, text: '설날 사자춤에 쓸 사자탈이 다 해졌어요. 사자가 기침을 하면 먼지가 나요.', thanks: '사자가 십 년은 젊어졌어요.' },
    { see: 'gobi', text: '북쪽 초원에 주인 없는 말이 구름처럼 달린대요. 진짜 구름이랑 헷갈리지 말고 보고 와줄래요?', saw: '끝없는 초원이에요. 말발굽 소리가 구름보다 먼저 와요', thanks: '듣기만 해도 귀가 다 시원해요.' },
    { item: 'carpet', n: 3, text: '비단길 저쪽 끝에서는 꽃밭을 짜서 바닥에 깐다면서요? 우리도 보내기만 말고 받아보고 싶어요.', thanks: '아까워서 밟을 수가 없어요. 벽에 걸래요.' },
    { item: 'copper', n: 8, text: '조상님께 올릴 청동 솥을 새로 부어요. 구리가 모자라서 솥이 종지만 해졌어요.', thanks: '이번 솥은 온 마을이 먹고도 남겠어요.' },
  ],
  janggang: [
    { see: 'huangshan', text: '황산 바위틈에 손님을 맞는 소나무가 있대요. 저 대신 인사 좀 하고 올래요?', saw: '소나무가 가지를 벌리고 인사해요. 창장 마을에 안부를 전해줘요', thanks: '천 살이나 되셨는데 정정하시네요.' },
    { item: 'cloth', n: 6, text: '단오에 띄울 용머리 배의 깃발이 다 해졌어요. 작년에는 뒤에서 두 번째로 들어왔어요.', thanks: '올해 목표는 뒤에서 세 번째예요.' },
    { item: 'tatami', n: 4, text: '햇차를 널어 말릴 자리가 모자라요. 일본 풀 자리에 말리면 향이 깊어진대요.', thanks: '벌써 온 마을에 차 향기가 나요.' },
    { lead: '진화 돼지', text: '머리와 엉덩이만 까만 진화 돼지를 아세요? 볼 때마다 웃음이 나요. 한 마리만 데려다줄래요?', thanks: '아하하, 정말 까만 바지를 입었네요!' },
    { item: 'silver', n: 4, text: '할머니 은비녀를 잃어버렸어요. 아시기 전에 똑같이 만들어야 해요.', thanks: '할머니께는 비밀이에요.' },
    { see: 'everest', text: '세상에서 가장 높은 산에 서면 별을 딸 수 있대요. 발치에서라도 올려다보고 와줄래요?', saw: '고개를 끝까지 젖혀도 꼭대기가 안 보여요. 별은 다음에 따기로 해요', thanks: '목은 괜찮아요? 별은 천천히 따요.' },
    { item: 'marble', n: 5, text: '연못에 하얀 돌다리를 놓고 싶어요. 물에 비치면 다리가 둥근 달이 되거든요.', thanks: '이제 매일 밤 보름달이 떠요.' },
    { item: 'papyrus', n: 3, text: '시를 적을 종이가 다 떨어졌어요. 이집트 종이에서는 강물 냄새가 난다면서요?', thanks: '첫 줄은 당신 이야기로 쓸게요.' },
  ],
  dunhuang: [
    { see: 'crescent', text: '사막 한가운데에 초승달이 떨어져서 샘이 됐대요. 아직 안 말랐는지 보고 와줄래요?', saw: '모래 언덕 사이에 초승달 모양 샘이 반짝여요. 진짜 달은 하늘에 잘 있어요', thanks: '다행이다! 달이 물 마시러 왔다가 눌러앉은 거래요.' },
    { item: 'hide', n: 6, text: '물주머니가 새요. 사막을 건너고 나면 물은 모래가 다 마셨고 저만 목이 말라요.', thanks: '이제 모래랑 나눠 마시지 않아도 돼요.' },
    { item: 'tile', n: 5, text: '절벽에 동굴 절이 칠백 개나 있는데 처마가 없어서 모래가 그냥 들어와 앉아요.', thanks: '모래님, 이제부터는 노크하고 들어오세요.' },
    { lead: '젖소', text: '백 년째 낙타젖 차만 마셨어요. 얼룩무늬 젖소의 젖에서는 구름 맛이 난다면서요? 한 마리만 데려다줄래요?', thanks: '아이들이 하얀 수염을 달고 뛰어다녀요.' },
    { item: 'gold', n: 2, text: '동굴 천장에서 춤추는 선녀님의 금띠가 벗겨졌어요. 천 년이나 췄으니 그럴 만도 해요.', thanks: '선녀님이 앙코르를 받으셨어요.' },
    { see: 'seattle', text: '바다 건너 끝에 하늘을 콕 찌르는 바늘을 꽂으려던 빈터가 있대요. 하늘이 아야 하지 않을까요? 보고 와줄래요?', thanks: '아직 안 꽂았군요. 하늘한테 미리 말해둘게요.' },
    { item: 'salt', n: 8, text: '고비를 건너온 장사꾼들이 싱거운 국수를 먹고 울어요. 눈물이라도 떨어뜨려 간을 맞춘대요.', thanks: '이번에는 맛있어서 우네요.' },
    { item: 'glass', n: 4, text: '서쪽에는 햇빛을 물들이는 돌이 있다면서요? 어두운 동굴 그림에 그 빛을 비춰보고 싶어요.', thanks: '천 년 만에 부처님 볼이 발그레해지셨어요.' },
  ],
  samarkand: [
    { item: 'silk', n: 4, text: '비단길에 살면서 정작 비단은 구경도 못 했어요. 다들 지나가기만 해요.', thanks: '드디어 비단길에 비단이 왔어요!' },
    { see: 'chimgan', text: '침간산 풀밭에 튤립이 융단처럼 폈대요. 융단 장수로서 확인해야겠어요. 보고 와줄래요?', saw: '풀밭에 꽃 융단이 깔려 있어요. 솜씨가 보통이 아니에요', thanks: '산이 저보다 솜씨가 좋네요. 분발해야겠어요.' },
    { item: 'water', n: 20, text: '석 달째 비가 안 와요. 낙타도 빈 물통만 쳐다봐요.', thanks: '낙타가 웃는 건 처음 봐요.' },
    { item: 'tile', n: 6, text: '푸른 지붕에 얹을 기와를 새로 굽고 싶어요. 한국 기와를 본보기로 삼으려고요.', thanks: '천 년은 갈 지붕이 되겠어요.' },
    { see: 'moscow', text: '눈의 나라에 양파 지붕을 얹으려던 빈터가 있대요. 왜 하필 양파일까요? 보고 와줄래요?', thanks: '눈이 안 쌓이라고 양파였군요!' },
    { item: 'hide', n: 8, text: '말안장이 다 닳았어요. 탈 때마다 말이 저보다 먼저 한숨을 쉬어요.', thanks: '말이 먼저 타라고 앉아줬어요.' },
    { item: 'glass', n: 4, text: '별을 보는 천문대에 색유리를 끼우고 싶어요. 낮에도 별이 보이게요.', thanks: '오늘 낮에 별을 열두 개나 셌어요.' },
    { item: 'jade', n: 3, text: '장사꾼들이 옥 자랑만 하고 보여주지는 않아요. 진짜 옥을 한번 만져보고 싶어요.', thanks: '차가운데 이상하게 마음은 따뜻해요.' },
  ],
  gujarat: [
    { item: 'tile', n: 4, text: '곧 우기인데 지붕 틈으로 하늘이 보여요. 한국 기와는 빗소리도 듣기 좋대요.', thanks: '비 오는 날이 기다려지기는 처음이에요.' },
    { see: 'gir', text: '기르 숲의 소는 이마가 달처럼 둥글대요. 귀한 분들이니 놀라지 않게 보고 와줄래요?', saw: '이마가 둥근 기르 소들이 지나가요. 얼른 길을 비켜드렸어요', thanks: '올해는 좋은 일만 있겠어요.' },
    { item: 'water', n: 20, text: '계단 우물의 맨 아래 계단까지 드러났어요. 우기는 아직 멀었는데요.', thanks: '계단이 다시 물속으로 숨었어요.' },
    { item: 'silk', n: 6, text: '등불 축제에는 온 마을이 새 사리를 입어요. 작년 것은 다들 기억하거든요.', thanks: '올해 등불보다 우리가 더 반짝이겠어요.' },
    { see: 'dubai', text: '바다 건너 모래밭에 구름을 찌르는 탑을 세우려던 빈터가 있대요. 목 조심하면서 보고 와줄래요?', thanks: '구름보다 높으면 빨래는 잘 마르겠네요.' },
    { see: 'nandadevi', text: '히말라야에 여신이 사는 쌍둥이 봉우리가 있대요. 문 앞에서 인사만 하고 와줄래요?', saw: '쌍둥이 봉우리가 구름 사이로 내려다봐요. 인사를 받아준 것 같아요', thanks: '여신님이 손을 흔드셨다고 믿을래요.' },
    { item: 'copper', n: 10, text: '사원의 종에 금이 가서 댕 하고 안 울리고 덕 하고 울려요.', thanks: '댕! 들었어요? 댕이에요!' },
    { item: 'papyrus', n: 4, text: '할아버지의 옛이야기를 적어두고 싶어요. 천 년을 가는 종이가 있다면서요?', thanks: '천 년 뒤의 손주들도 웃겠어요.' },
  ],
  tamil: [
    { item: 'tatami', n: 4, text: '아침마다 문 앞에 쌀가루로 꽃을 그려요. 일본 풀 방석이 있으면 무릎이 안 아파서 온 마당에 그릴 텐데요.', thanks: '오늘은 대문에서 우물까지 꽃길이에요.' },
    { see: 'shore', text: '파도가 하루에 두 번씩 문을 두드리는 돌집이 바닷가에 있대요. 젖지는 않았는지 보고 와줄래요?', saw: '돌탑 둘이 나란히 파도 소리를 듣고 있어요. 발끝만 조금 젖었어요', thanks: '천 년이나 들었으니 파도랑 말이 통하겠어요.' },
    { item: 'water', n: 20, text: '벼가 고개를 숙였어요. 익어서가 아니라 목이 말라서래요.', thanks: '벼가 고개를 들고 두리번거려요.' },
    { see: 'onega', text: '눈 나라 호수의 섬에 못 하나 없이 나무로만 지붕 스물두 개를 얹으려던 빈터가 있대요. 고집으로는 우리도 안 지는데, 보고 와줄래요?', thanks: '정말 못이 없어요? 졌어요, 깨끗하게.' },
    { item: 'salt', n: 8, text: '망고 장아찌를 담글 철인데 소금이 없어요. 망고들이 자꾸 달콤해지려고 해요.', thanks: '간신히 시큼할 때 잡았어요.' },
    { item: 'gold', n: 3, text: '사원 코끼리의 이마 장식이 벗겨졌어요. 축제 날 맨얼굴은 싫다고 등을 돌려요.', thanks: '코끼리가 연못에 비친 얼굴만 보고 있어요.' },
    { see: 'melbourne', text: '남쪽 끝 나라에 노란 기차역을 지으려던 빈터가 있대요. 다들 그 시계 밑에서 만나자고 했는데 시계가 없대요. 보고 와줄래요?', thanks: '그럼 아직도 기다리는 사람이 있겠네요. 얼른 지어야겠어요.' },
    { item: 'glass', n: 4, text: '바닷바람이 세서 등불이 자꾸 꺼져요. 색유리로 감싸면 꺼지지도 않고 꽃처럼 빛나겠죠?', thanks: '배들이 등대인 줄 알고 인사하고 가요.' },
  ],
  nile: [
    { item: 'tatami', n: 4, text: '한낮의 모래가 뜨거워서 발을 못 디뎌요. 시원한 풀 바닥이 있다면서요?', thanks: '발바닥이 고맙대요.' },
    { see: 'sinai', text: '시나이산에서 보는 해돋이가 세상에서 가장 붉대요. 저는 늦잠이 많아서요. 보고 와줄래요?', saw: '붉은 바위산이 아침 해처럼 타올라요. 나일 마을에 들려줘요', thanks: '내일은 꼭 일찍 일어날래요. 아마도요.' },
    { item: 'water', n: 20, text: '강물이 줄어서 보리밭까지 물이 안 와요. 여기서는 물 한 동이가 금 한 동이예요.', thanks: '보리가 춤을 춰요. 저도 추고 있어요.' },
    { item: 'wood', n: 14, text: '여기는 돛대로 쓸 큰 나무가 없어요. 우리 돛단배는 아직도 발로 저어요.', thanks: '이제 바람이 대신 저어줄 거예요.' },
    { see: 'rome', text: '바다 건너에 둥근 경기장을 지으려던 빈터가 있대요. 사자가 없는지부터 살피고, 보고 와줄래요?', thanks: '사자가 없다니 저도 구경 가고 싶어요.' },
    { item: 'silk', n: 5, text: '고양이님 생신 잔치를 해요. 방석은 꼭 비단이어야 한대요. 고양이님이요.', thanks: '고양이님이 눈을 천천히 깜빡이셨어요. 마음에 드신대요.' },
    { see: 'kilimanjaro', text: '적도 옆인데 눈을 이고 있는 산이 있대요. 눈을 본 적이 없어요. 정말 하얀지 보고 와줄래요?', saw: '더운 들판 위로 하얀 꼭대기가 떠 있어요. 정말 눈이에요', thanks: '하얗고 차갑다고요? 꼭 소금 얼음 같네요.' },
    { item: 'gold', n: 2, text: '왕의 가면을 손보고 있어요. 금이 딱 코만큼 모자라요.', thanks: '코가 오뚝해지셨어요.' },
  ],
  bordeaux: [
    { item: 'silk', n: 4, text: '가면무도회가 코앞인데 제 드레스는 커튼으로 만든 거예요. 다들 눈치챘어요.', thanks: '이제 커튼은 창문에 돌려줄래요.' },
    { see: 'limousin', text: '리무쟁의 소는 포도주처럼 붉대요. 어느 해 포도주 색인지 보고 와줄래요?', saw: '붉은 소들이 언덕에서 풀을 뜯어요. 잘 익은 해의 색이에요', thanks: '틀림없이 볕이 좋았던 해예요.' },
    { item: 'wood', n: 14, text: '올해 포도가 대풍이에요! 포도주를 담을 나무통이 모자라서 발만 동동 굴러요. 발로는 포도도 밟아요.', thanks: '십 년 뒤에 첫 잔을 드릴게요.' },
    { item: 'tatami', n: 5, text: '화가 아저씨가 동쪽 나라 물건에 푹 빠졌어요. 방을 통째로 바꾸고 싶대요.', thanks: '그림마다 풀 바닥이 나오기 시작했어요.' },
    { see: 'london', text: '안개 낀 섬나라에 세상에서 제일 큰 시계를 세우려던 빈터가 있대요. 지각하지 말고 보고 와줄래요?', thanks: '그 시계가 서면 늦었다는 핑계는 끝이네요.' },
    { see: 'montblanc', text: '몽블랑은 하얀 산이라는 뜻이에요. 여름에도 이름값을 하는지 보고 와줄래요?', saw: '봉우리가 온통 하얘요. 이름값을 톡톡히 해요', thanks: '산도 이름을 지키는데, 저도 다이어트를 지켜야겠어요.' },
    { item: 'salt', n: 8, text: '치즈를 절일 소금이 떨어졌어요. 동굴 속에서 치즈가 삐치고 있어요.', thanks: '치즈가 화를 풀었어요. 냄새는 그대로예요.' },
    { item: 'carpet', n: 4, text: '성의 복도가 너무 길어서 발소리가 세 번씩 돌아와요. 융단을 깔고 싶어요.', thanks: '이제 밤에 몰래 부엌에 갈 수 있어요.' },
  ],
  nazca: [
    { item: 'silk', n: 4, text: '알파카 털은 따뜻한데 너무 간지러워요. 매끈한 옷도 한번 입어보고 싶어요.', thanks: '알파카한테는 비밀로 해주세요.' },
    { see: 'machu', text: '구름 위에 조상님들이 지은 돌 도시가 있대요. 문은 잘 닫혀 있는지 보고 와줄래요?', saw: '구름 위에 돌 도시가 그대로 있어요. 문은 처음부터 없었나 봐요', thanks: '조상님들은 서로 믿고 사셨군요.' },
    { item: 'water', n: 20, text: '여기는 비가 언제 왔는지 기억하는 사람이 없어요. 할머니도 들은 이야기래요.', thanks: '아이들이 물장구라는 걸 처음 쳐봤어요.' },
    { item: 'tile', n: 5, text: '우리 집은 갈대 지붕이라 라마가 자꾸 뜯어 먹어요. 못 먹는 지붕이 필요해요.', thanks: '라마가 실망한 얼굴로 돌아갔어요.' },
    { see: 'newyork', text: '북쪽 바닷가에 하늘을 긁는 집을 지으려던 빈터가 있대요. 하늘이 간지럽겠어요. 보고 와줄래요?', thanks: '하늘이 웃으면 비가 오겠네요. 좋아요!' },
    { lead: '젖소', text: '아이들이 우유라는 걸 마셔보고 싶대요. 젖소 한 마리만 데려다줄래요?', thanks: '아이들 입가에 하얀 수염이 생겼어요.' },
    { item: 'glass', n: 4, text: '땅에 그린 커다란 벌새의 눈에 색유리를 박고 싶어요. 하늘에서도 반짝이게요.', thanks: '벌새가 윙크하는 것 같아요.' },
    { item: 'iron', n: 5, text: '땅에 그림을 그리다가 괭이 날이 다 닳았어요. 콘도르의 한쪽 날개가 아직 없어요.', thanks: '콘도르가 이제 날 수 있겠어요.' },
  ],
};
// 예전에 있던 마을(village.js의 gone)을 맡은 인생에서는 같은 나라 마을의 부탁을 같이 쓴다.
Object.keys(VILLAGES).filter((id) => VILLAGES[id].gone).forEach((id) => { ASKS[id] = ASKS[seatIn(VILLAGES[id].home)]; });

// 마을마다 하나씩 있는 큰 부탁: 설계도를 줄 테니 나라의 명소를 세워달라고 한다. 다 지으면 마을을 통째로 맡긴다.
// build: 세울 것(wonders.js의 WONDERS), text: 부탁하는 말, wait: 짓는 동안 하는 말, thanks: 다 지었을 때 하는 말
const BUILDS = {
  han: { build: 'gyeongbok', text: '임금님이 떠난 마당에 풀만 무성해요. 박석을 다시 깔고 근정전을 세워줄래요? 설계도는 제가 땅에 묻어 지켜왔어요.', wait: '망치 소리에 해치가 하품을 멈췄어요.', thanks: '해치가 돌아왔어요! 이런 솜씨라면 마을도 맡길 수 있겠어요.' },
  kyushu: { build: 'himeji', text: '목수였던 할아버지는 하얀 새를 닮은 성을 평생 그리기만 하셨어요. 이 그림대로 세워줄래요?', wait: '할아버지가 매일 도시락을 싸서 구경 가세요.', thanks: '할아버지가 한참을 우셨어요. 이제 이 마을도 당신이 그려주세요.' },
  hwangha: { build: 'heaven', text: '해마다 풍년을 비는데 하늘이 못 들은 척해요. 하늘처럼 둥근 지붕에서 빌면 들리지 않을까요?', wait: '하늘이 벌써 귀를 기울이는 것 같아요.', thanks: '올해는 하늘이 고개를 끄덕였어요! 마을도 당신께 맡기라고 하시네요.' },
  janggang: { build: 'huanghe', text: '노란 학을 타고 떠난 손님이 돌아와도 앉을 데가 없어요. 강가에서도 보이는 높은 누각을 세워줄래요?', wait: '강 건너에서 학 우는 소리가 들렸어요.', thanks: '지붕 끝에 노란 게 앉아 있어요! 이 마을도 이제 당신 거예요.' },
  dunhuang: { build: 'greatwall', text: '장성의 서쪽 끝이 모래에 파묻혔어요. 봉화가 안 올라가니 밤마다 심심해요. 산등성이에 성벽을 다시 이어줄래요?', wait: '봉화대 자리에 벌써 까치가 앉았어요.', thanks: '첫 봉화를 올렸어요! 뜻은 "저녁밥 다 됐어요"예요. 이제 마을도 당신이 지켜주세요.' },
  samarkand: { build: 'registan', text: '비단길 장사꾼이 다 모이던 광장이 모래에 묻혔어요. 푸른 타일이 반짝이는 광장을 다시 열어줄래요?', wait: '낙타들이 먼저 소문을 듣고 왔어요.', thanks: '광장이 다시 시끌시끌해요! 마을 살림도 당신이 맡아주세요.' },
  gujarat: { build: 'taj', text: '달밤마다 하얗게 빛나는 궁전을 꿈에서 봐요. 깨고 나면 그림만 남아 있어요. 꿈을 지어줄래요?', wait: '요즘은 꿈에서 당신이 망치질을 해요.', thanks: '눈을 떠도 그대로 있어요! 이 마을도 꿈처럼 고쳐주세요.' },
  tamil: { build: 'meenakshi', text: '물고기 눈을 가진 여신님이 꿈에 나와서 탑마다 조각을 천오백 개씩 세워달래요. 색칠까지 해달라시는데, 어떡하죠?', wait: '앵무새가 벌써 탑 꼭대기를 찜했어요.', thanks: '조각들이 밤마다 몰래 춤을 춰요! 여신님이 마을도 당신께 맡기라고 하셨어요.' },
  nile: { build: 'pyramid', text: '사막이 너무 넓어서 다들 길을 잃어요. 어디서나 보이는 커다란 피라미드를 세워줄래요? 설계도는 모래 속에서 찾았어요.', wait: '낙타가 자꾸 그쪽만 쳐다봐요.', thanks: '이제 아무도 길을 잃지 않아요. 우리 마을의 길도 당신이 정해주세요.' },
  bordeaux: { build: 'eiffel', text: '온 세상 손님을 부르는 박람회를 여는데 보여줄 게 포도주뿐이에요. 하늘에 닿는 쇠 레이스를 떠줄래요?', wait: '손님들이 벌써 목 운동을 하고 있어요.', thanks: '다들 고개를 젖히고 입을 못 다물어요! 마을도 당신 손에 맡길래요.' },
  nazca: { build: 'inca', text: '해님이 쉬어 갈 집이 무너져서 저녁마다 서둘러 지세요. 금을 두른 태양의 집을 다시 세워줄래요?', wait: '해가 조금 천천히 지는 것 같아요.', thanks: '해님이 오늘은 한참을 머물다 가셨어요. 마을도 당신께 맡기래요.' },
};

// 그 마을의 done번째 부탁과 들어주면 받는 돈(pay)
function requestOf(id, done) {
  const list = ASKS[id];
  const again = list.filter(({ item }) => item);
  const ask = list[done] || again[(done - list.length) % again.length];
  const { item, n, see, lead } = ask;
  if (item) {
    const each = ASK_PAY.plain[item] || Math.round(worthOf(item, id) * (sourceOf(item) ? ASK_PAY.special : ASK_PAY.mined));
    return { ...ask, pay: each * n };
  }
  const at = see ? SIGHTS[see]?.at || PEAKS[see].at : LANDS.find(({ breed }) => breed === lead).oval;
  const road = direction(...VILLAGES[id].at).angleTo(direction(at[0], at[1])) * EARTH_KM * ASK_PAY.road;
  return { ...ask, pay: Math.round(Math.min((see ? ASK_PAY.see : ASK_PAY.lead) + road, ASK_PAY.most) / 5) * 5 };
}

const EYE_ICON = '<path d="M1.500 14C5 8 9 5.500 14 5.500S23 8 26.500 14C23 20 19 22.500 14 22.500S5 20 1.500 14z" fill="#fff"/><path d="M1.500 14C5 8 9 5.500 14 5.500S23 8 26.500 14C23 20 19 22.500 14 22.500S5 20 1.500 14z" fill="none" stroke="#4a5360" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="#3f7fc4"/><circle cx="14" cy="14" r="2.300" fill="#191c22"/><circle cx="16" cy="12" r="1.300" fill="#fff"/>';

/* ---------- 볼거리에 세워두는 것 ---------- */

Object.assign(HOME_MODELS, {
  // 무언가를 지으려다 만 빈터: 주춧돌, 줄을 친 말뚝, 쌓아둔 돌, 설계도가 놓인 탁자
  lot(kit) {
    kit.box(2.5, 0.05, 2.1, 0, 0, 0, '#b9a87c');
    [-0.85, 0, 0.85].forEach((x) => [-0.62, 0.3].forEach((z) => kit.box(0.34, 0.16, 0.34, x, 0.04, z, '#c4c1b8', x * 0.2)));
    const corners = [[-1.2, -1], [1.2, -1], [1.2, 1], [-1.2, 1]];
    corners.forEach(([x, z], i) => {
      kit.box(0.07, 0.46, 0.07, x, 0, z, '#a9763f');
      kit.box(0.08, 0.08, 0.08, x, 0.4, z, '#d8443a');
      const [a, b] = corners[(i + 1) % 4];
      kit.beam([x, 0.36, z], [a, 0.36, b], 0.018, '#f3ead2');
    });
    [[0.62, 0, 0.78, 0.2], [0.98, 0, 0.7, -0.1], [0.78, 0.24, 0.74, 0.3]].forEach(([x, y, z, turn]) => kit.box(0.34, 0.24, 0.26, x, y + 0.04, z, '#a5a6a5', turn));
    kit.within([-0.7, 0.04, 0.72], 0.35, 1, () => {
      [-0.24, 0.24].forEach((x) => kit.box(0.05, 0.36, 0.3, x, 0, 0, '#6b4c34'));
      kit.box(0.66, 0.04, 0.42, 0, 0.36, 0, '#a9763f');
      kit.box(0.46, 0.012, 0.3, 0, 0.4, 0, '#3f7fc4');
      [-0.08, 0.02].forEach((z) => kit.box(0.34, 0.006, 0.016, 0, 0.412, z, '#f4f1e8'));
      kit.box(0.1, 0.006, 0.1, 0.1, 0.412, 0.09, '#f4f1e8');
    });
  },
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
Object.assign(HOME_SIZE, { lot: { size: 1.55, tall: 0.8, rank: 4 }, burning: { size: 1.2, tall: 1, rank: 4 }, crescent: { size: 2.6, tall: 1.9, rank: 4 }, shoretemple: { size: 1.7, tall: 3.2, rank: 4 } });

// 볼거리의 자리를 정하고, 세워둘 것을 놓는다.
// 돌려주는 것: { list [{ id, name, up, far, find }], byId, tidy() 내 건물이 들어선 빈터를 치우고, 비면 다시 놓는다 }
function buildSights({ homes, heightAt, mountains }) {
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
  const list = Object.entries(SIGHTS).map(([id, { name, at, far, prop, find }]) => ({ id, name, far, prop, find, up: settle(at, prop ? 4 : 2), item: null }));
  let counted = -1;
  return {
    list,
    byId: Object.fromEntries(list.map((sight) => [sight.id, sight])),
    tidy() {
      if (counted === homes.news()) return;
      list.filter(({ prop }) => prop).forEach((sight) => {
        const taken = homes.list.some(({ mine, relic, kind, up }) => (mine || relic) && (kind === sight.find || up.distanceTo(sight.up) * RADIUS < (HOME_SIZE[kind].size + 2) * BODY));
        if (taken && sight.item) homes.remove(sight.item);
        if (taken) sight.item = null;
        else sight.item ||= homes.add({ kind: sight.prop, up: sight.up.clone(), way: new THREE.Vector3(0, -1, 0).addScaledVector(sight.up, sight.up.y).normalize(), home: '', built: 1 });
      });
      counted = homes.news();
    },
  };
}
