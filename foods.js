// 음식: 나라마다 실제로 먹는 요리와 재료, 먹으면 한동안 좋아지는 것, 그릇에 담긴 모형, 요리하는 부엌과 나라마다의 화덕
// 배고픔은 없다. 안 먹어도 아무렇지 않고, 먹으면 좋아지기만 한다.

const COOK = {
  perks: false, // 먹으면 한동안 좋아지는 것(PERKS)을 켤지. 끄면 요리하고 먹기만 하고, 좋아지는 것과 그것을 알리는 글과 그림이 모두 빠진다.
  months: 0.15, // 요리 한 번에 흐르는 시간(달)
  seconds: 2.8,
  meal: 240, // 먹은 기운이 이어지는 시간(초). 걷거나 일할 때만 줄어든다.
  taste: 8, // 맛본 음식이 한 가지 늘 때마다 기운이 이만큼(초) 더 오래간다.
  snack: 70, // 과일 하나
  eat: 2.6, // 먹는 시간(초)
  near: 15, // 다 만든 자리에서 이만큼(키) 안에 있으면 단추로 바로 먹는다.
};
// 먹으면 좋아지는 것. word: 먹은 다음에 하는 말, tip: 요리 화면에 적는 말
const PERKS = {
  gather: { word: '손이 척척 맞아요. 한동안 재료를 더 얻어요', tip: '먹으면 손이 빨라져서 재료를 더 얻어요', more: 0.6 },
  swift: { word: '발이 가벼워요. 한동안 더 빨리 걸어요', tip: '먹으면 발이 가벼워서 더 빨리 걸어요', times: 1.4 },
  climb: { word: '속이 후끈해요. 한동안 추위를 안 타고 산을 성큼성큼 올라요', tip: '먹으면 속이 후끈해서 추운 산도 성큼성큼 올라요', times: 1.7 },
  fish: { word: '손맛이 살아났어요. 한동안 물고기가 잘 물고 월척도 자주 와요', tip: '먹으면 손맛이 살아나서 물고기가 잘 물어요' },
  sail: { word: '바람이 읽혀요. 한동안 배가 더 빨리 나아가요', tip: '먹으면 바람이 읽혀서 배가 더 빨라요', times: 1.3 },
  trade: { word: '말이 술술 나와요. 한동안 물건값을 더 받아요', tip: '먹으면 말이 술술 나와서 물건값을 더 받아요', times: 1.4 },
};
// 그대로 먹을 수 있는 과일
const SNACKS = { mandarin: 'swift', grape: 'gather', date: 'climb' };

// 나라의 요리. 배운 나라(life.js의 learned)의 것만 만들 수 있고, from이 ''이면 어디서나 만든다. 실제로 그 나라에서 먹는 것만 넣는다. 이름(열쇠)은 저장되니 바꾸지 않는다.
// ware: 담는 그릇 [모양, 색]. 모양은 'bowl' 대접, 'plate' 접시, 'board' 나무 판, 'stick' 꼬치(그릇이 없다)
// fill: 그릇에 담긴 것의 색(없으면 비어 있다), bits: 위에 얹는 것 [모양, 색, 옆, 앞뒤, 크기, 돌린 각도]. 자리는 -1~1, 모양은 'dot' 동그란 것, 'slab' 네모난 것, 'strip' 가늘고 긴 것, 'half' 반달, 'ring' 고리, 'leaf' 잎
const DISHES = {
  broil: { name: '생선구이', from: '', perk: 'swift', needs: { bluefish: 2, wood: 1 }, effect: '소금 솔솔, 껍질은 바삭. 고양이가 먼저 알고 와요', ware: ['plate', '#e9e2d2'], bits: [['strip', '#8a6236', 0, -0.05, 1.5, 0.12], ['strip', '#4f3a22', -0.2, -0.05, 0.3, 1.5], ['strip', '#4f3a22', 0.15, -0.02, 0.3, 1.5], ['half', '#f2d24a', 0.55, 0.5, 0.45, 0.6]] },
  skewer: { name: '고기꼬치', from: '', perk: 'gather', needs: { meat: 2, wood: 1 }, effect: '불 앞에 앉으면 누구나 꼬치 돌리는 장인이 돼요', ware: ['stick', '#c9a26a'], bits: [['slab', '#8a4428', -0.45, 0, 0.55, 0], ['slab', '#a85a34', 0, 0, 0.55, 0.2], ['slab', '#8a4428', 0.45, 0, 0.55, 0]] },
  bakedspud: { name: '군감자', from: '', perk: 'climb', needs: { potato: 2, wood: 1 }, effect: '호호 불어도 뜨거워요. 그게 맛이에요', ware: ['plate', '#8a5c34'], bits: [['dot', '#b98449', -0.35, 0.05, 0.75], ['dot', '#a8743c', 0.35, -0.15, 0.7], ['dot', '#f4dc8a', -0.3, 0, 0.36], ['dot', '#f4dc8a', 0.36, -0.2, 0.32]] },
  roastcorn: { name: '군옥수수', from: '', perk: 'swift', needs: { corn: 2, wood: 1 }, effect: '한 줄씩 먹는 사람과 돌려 먹는 사람이 있어요', ware: ['stick', '#c9a26a'], bits: [['strip', '#f0b93a', 0, 0, 1.4, 0], ['strip', '#c98a2a', -0.2, 0, 0.3, 1.5], ['strip', '#c98a2a', 0.25, 0, 0.3, 1.5]] },
  shellgrill: { name: '조개구이', from: '', perk: 'fish', needs: { clam: 3, wood: 1 }, effect: '뚜껑이 톡 열리면 다 익었다는 뜻이에요', ware: ['plate', '#6f7378'], bits: [['half', '#e6d3b0', -0.45, -0.2, 0.7, 0.4], ['half', '#d9c39a', 0.4, -0.25, 0.7, -0.5], ['half', '#e6d3b0', 0, 0.4, 0.7, 0], ['dot', '#f0a860', -0.42, -0.15, 0.28], ['dot', '#f0a860', 0.4, -0.2, 0.28], ['dot', '#f0a860', 0, 0.42, 0.28]] },

  bibimbap: { name: '비빔밥', from: '대한민국', perk: 'gather', needs: { rice: 2, meat: 1 }, effect: '비비기 전에 한 번 구경하는 것이 예의예요', ware: ['bowl', '#4a4644'], fill: '#fbf7ec', bits: [['strip', '#5fa050', -0.6, -0.1, 0.55, 1.2], ['strip', '#e2803a', -0.25, -0.55, 0.55, 0.2], ['strip', '#8a4a30', 0.4, -0.45, 0.55, -0.6], ['strip', '#f3efdf', 0.6, 0.1, 0.55, 1.4], ['strip', '#7a5a3a', 0.25, 0.55, 0.55, 0.3], ['strip', '#e8c84f', -0.4, 0.45, 0.5, -0.5], ['dot', '#fffdf5', 0, 0, 0.62], ['dot', '#f5a623', 0, -0.02, 0.36]] },
  squidfry: { name: '오징어볶음', from: '대한민국', perk: 'swift', needs: { squid: 2, rice: 1 }, effect: '맵다 맵다 하면서 밥 한 그릇이 사라져요', ware: ['plate', '#f4efe4'], fill: '#c8321f', bits: [['ring', '#f0b8a0', -0.4, -0.15, 0.55], ['ring', '#f3c4ae', 0.25, -0.3, 0.55], ['ring', '#f0b8a0', 0.1, 0.35, 0.55], ['strip', '#5fa050', 0.5, 0.15, 0.4, 0.8], ['strip', '#f3efdf', -0.35, 0.4, 0.4, -0.5]] },
  crabstew: { name: '꽃게탕', from: '대한민국', perk: 'climb', needs: { crab: 2, wood: 1 }, effect: "국물 한 숟갈에 '어, 시원하다'가 저절로 나와요", ware: ['bowl', '#5f4129'], fill: '#d2562a', bits: [['half', '#e0603a', -0.35, -0.1, 0.85, 0.3], ['half', '#e0603a', 0.4, -0.05, 0.75, -0.6], ['strip', '#e0603a', 0.05, -0.5, 0.6, 0.9], ['strip', '#7fb05a', 0, 0.45, 0.5, 0.2], ['slab', '#fbf3de', 0.45, 0.45, 0.35, 0.4]] },

  sushi: { name: '초밥', from: '일본', perk: 'sail', needs: { rice: 2, tuna: 1 }, effect: '한입 크기에 바다 한 척이 들어 있어요', ware: ['board', '#c9a26a'], bits: [['slab', '#fbf7ec', -0.55, 0, 0.62, 1.2], ['slab', '#fbf7ec', 0, 0, 0.62, 1.2], ['slab', '#fbf7ec', 0.55, 0, 0.62, 1.2], ['strip', '#d0314a', -0.55, 0, 0.66, 1.2, 2], ['strip', '#f0906a', 0, 0, 0.66, 1.2, 2], ['strip', '#d0314a', 0.55, 0, 0.66, 1.2, 2], ['dot', '#8fc05a', 0.85, 0.55, 0.24]] },
  takoyaki: { name: '다코야키', from: '일본', perk: 'trade', needs: { wheat: 2, octopus: 1 }, effect: '겉은 바삭, 속은 용암. 급하면 입천장을 데어요', ware: ['board', '#d9b98a'], bits: [['dot', '#c98a45', -0.5, -0.25, 0.6], ['dot', '#b9793a', 0.05, -0.3, 0.6], ['dot', '#c98a45', 0.58, -0.2, 0.6], ['dot', '#b9793a', -0.25, 0.32, 0.6], ['dot', '#c98a45', 0.35, 0.34, 0.6], ['strip', '#5f2f1c', -0.1, -0.25, 1, 0.1, 3], ['strip', '#f4e7c8', 0.05, 0.3, 0.8, -0.15, 3], ['leaf', '#5fa050', 0.1, 0, 0.3, 0.5, 3]] },
  ochazuke: { name: '오차즈케', from: '일본', perk: 'fish', needs: { rice: 1, tealeaf: 1, salmon: 1 }, effect: '식은 밥에 차를 부었을 뿐인데 하루가 풀려요', ware: ['bowl', '#3f5f78'], fill: '#c9c27a', bits: [['dot', '#fbf7ec', 0, 0, 0.85], ['slab', '#f0805a', -0.12, -0.08, 0.42, 0.4, 2], ['slab', '#f0906a', 0.2, 0.1, 0.36, -0.5, 2], ['strip', '#26382c', 0.15, -0.3, 0.4, 0.9, 2], ['leaf', '#5fa050', -0.3, 0.25, 0.3, 0.2, 2]] },

  friedrice: { name: '양저우 볶음밥', from: '중국', perk: 'gather', needs: { rice: 2, shrimp: 1 }, effect: '밥알이 하나하나 따로 춤을 춰요', ware: ['plate', '#f2f4f2'], fill: '#f0d27a', bits: [['half', '#f08a5d', -0.3, -0.2, 0.42, 0.5, 2], ['half', '#f08a5d', 0.35, 0.15, 0.42, -0.8, 2], ['dot', '#5fa050', 0, 0.1, 0.18, 0, 2], ['dot', '#5fa050', 0.3, -0.3, 0.18, 0, 2], ['dot', '#5fa050', -0.35, 0.3, 0.18, 0, 2], ['slab', '#d2554b', 0.05, -0.35, 0.2, 0.3, 2], ['slab', '#fbe28a', -0.1, 0.35, 0.24, 0.7, 2]] },
  dumpling: { name: '만두', from: '중국', perk: 'swift', needs: { wheat: 2, meat: 1 }, effect: '빚는 데 한나절, 사라지는 데 한순간이에요', ware: ['plate', '#d6b98a'], bits: [['half', '#f6ecd6', -0.45, -0.3, 0.68, 0.2], ['half', '#f1e4c6', 0.25, -0.38, 0.68, -0.2], ['half', '#f6ecd6', -0.1, 0.12, 0.68, 0.1], ['half', '#f1e4c6', 0.55, 0.18, 0.68, -0.4], ['half', '#f6ecd6', -0.55, 0.4, 0.6, 0.4], ['dot', '#5f2f1c', 0.2, 0.6, 0.32]] },
  beefnoodle: { name: '란저우 우육면', from: '중국', perk: 'climb', needs: { wheat: 2, meat: 2 }, effect: '반죽 한 덩이를 늘리고 접으면 국수가 수백 가닥이에요', ware: ['bowl', '#f2f4f2'], fill: '#a8622f', bits: [['strip', '#f4e3b0', -0.25, 0.15, 1.1, 0.3], ['strip', '#f4e3b0', 0, 0.2, 1.2, 0.1], ['strip', '#f4e3b0', 0.15, 0, 1.1, -0.2], ['slab', '#7d3f26', -0.3, -0.35, 0.45, 0.3, 2], ['slab', '#8a4a30', 0.3, -0.35, 0.45, -0.3, 2], ['leaf', '#5fa050', 0, 0.45, 0.4, 0.2, 2], ['dot', '#d0312d', 0.55, 0.3, 0.2, 0, 2]] },

  plov: { name: '플로프', from: '우즈베키스탄', perk: 'gather', needs: { rice: 2, meat: 2 }, effect: '큰 가마솥 하나로 온 동네 몫을 지어요', ware: ['plate', '#2f7fa8'], fill: '#e8b85a', bits: [['strip', '#e2803a', -0.35, 0.1, 0.5, 0.6, 2], ['strip', '#e2803a', 0.3, 0.25, 0.5, -0.5, 2], ['strip', '#e2803a', 0.05, -0.35, 0.5, 0.2, 2], ['slab', '#7d3f26', -0.12, -0.05, 0.46, 0.3, 3], ['slab', '#8a4a30', 0.25, -0.15, 0.42, -0.4, 3], ['dot', '#f4efe0', -0.45, -0.35, 0.3, 0, 2]] },
  samsa: { name: '삼사', from: '우즈베키스탄', perk: 'swift', needs: { wheat: 2, meat: 1 }, effect: '화덕 벽에 척 붙여 구워요. 떨어지면 주운 사람이 임자예요', ware: ['plate', '#e9d9b8'], bits: [['half', '#c98a45', -0.4, -0.2, 0.85, 0.3], ['half', '#b9793a', 0.4, -0.1, 0.85, -0.4], ['half', '#c98a45', -0.02, 0.38, 0.85, 0.05], ['dot', '#3a2a1c', -0.4, -0.15, 0.1, 0, 2], ['dot', '#3a2a1c', 0.4, -0.05, 0.1, 0, 2]] },

  prawncurry: { name: '새우 커리', from: '인도', perk: 'climb', needs: { rice: 1, shrimp: 2 }, effect: '향신료가 열 가지. 이마에 땀이 송골송골 맺혀요', ware: ['bowl', '#c98a2a'], fill: '#d9782a', bits: [['half', '#f5a27a', -0.35, -0.2, 0.6, 0.6], ['half', '#f5a27a', 0.35, -0.1, 0.6, -0.6], ['half', '#f5a27a', 0, 0.38, 0.6, 0.1], ['leaf', '#4f8a3f', 0.05, 0.02, 0.4, 0.8, 2], ['strip', '#f8ecd0', 0.4, 0.4, 0.5, 0.4, 2]] },
  samosa: { name: '사모사', from: '인도', perk: 'trade', needs: { wheat: 1, potato: 2 }, effect: '세모난 주머니 안에 감자가 꽉. 기차역에서 먹으면 더 맛있어요', ware: ['plate', '#c9ced2'], bits: [['half', '#d29a4a', -0.38, -0.15, 0.95, 0.25], ['half', '#c4863a', 0.42, -0.1, 0.95, -0.3], ['half', '#d29a4a', 0, 0.4, 0.9, 0], ['dot', '#4f8a3f', 0.7, 0.45, 0.32]] },

  koshari: { name: '코샤리', from: '이집트', perk: 'gather', needs: { rice: 1, wheat: 2 }, effect: '밥이냐 국수냐. 카이로 사람들은 둘 다 고르기로 했어요', ware: ['bowl', '#c9ced2'], fill: '#c98a4f', bits: [['strip', '#f0dca0', -0.3, -0.25, 0.6, 0.4], ['strip', '#f0dca0', 0.3, -0.3, 0.6, -0.4], ['dot', '#7a5232', -0.35, 0.3, 0.22], ['dot', '#7a5232', 0.45, 0.2, 0.22], ['dot', '#c8321f', 0, 0.05, 0.62], ['strip', '#6b3f1c', -0.05, 0.05, 0.5, 0.7, 2], ['strip', '#6b3f1c', 0.12, -0.02, 0.45, -0.6, 2]] },
  kahk: { name: '카흐크', from: '이집트', perk: 'trade', needs: { wheat: 1, date: 2 }, effect: '대추야자를 품은 잔칫날 과자. 파라오도 먹었대요', ware: ['plate', '#3f7f9f'], bits: [['dot', '#f0dcae', -0.42, -0.2, 0.66], ['dot', '#ecd49c', 0.35, -0.3, 0.66], ['dot', '#f0dcae', 0.05, 0.32, 0.66], ['ring', '#fdf8ea', -0.42, -0.2, 0.42, 0, 2], ['ring', '#fdf8ea', 0.35, -0.3, 0.42, 0, 2], ['ring', '#fdf8ea', 0.05, 0.32, 0.42, 0, 2]] },

  bouillabaisse: { name: '부야베스', from: '프랑스', perk: 'sail', needs: { whitefish: 2, clam: 1 }, effect: '안 팔린 생선으로 끓인 어부의 국이 항구의 자랑이 됐어요', ware: ['bowl', '#f4efe4'], fill: '#e08a2e', bits: [['slab', '#f6e6cf', -0.3, -0.15, 0.55, 0.3], ['slab', '#f3dcc0', 0.3, -0.28, 0.5, -0.4], ['half', '#3a4058', 0.4, 0.3, 0.45, 0.4], ['half', '#3a4058', -0.4, 0.38, 0.45, -0.3], ['strip', '#d9a860', 0.05, 0.1, 0.8, 0.8, 2]] },
  bourguignon: { name: '뵈프 부르기뇽', from: '프랑스', perk: 'gather', needs: { meat: 2, grape: 2 }, effect: '포도주에 몇 시간. 서두르지 않는 것이 비법이에요', ware: ['bowl', '#a83a2e'], fill: '#5a2420', bits: [['slab', '#8a4a34', -0.32, -0.15, 0.5, 0.3], ['slab', '#7a3a28', 0.3, -0.25, 0.48, -0.5], ['slab', '#8a4a34', 0.05, 0.32, 0.48, 0.1], ['dot', '#e2803a', 0.5, 0.25, 0.26], ['dot', '#e2803a', -0.5, 0.32, 0.26], ['dot', '#f0dcc0', 0, -0.45, 0.24], ['leaf', '#5fa050', 0.02, 0.02, 0.3, 0.6, 2]] },
  croissant: { name: '크루아상', from: '프랑스', perk: 'swift', needs: { wheat: 3 }, effect: '부스러기를 흘리지 않고 먹은 사람은 아직 없어요', ware: ['plate', '#f4efe4'], bits: [['half', '#d2923f', -0.2, -0.12, 1.25, 0.15], ['strip', '#b0702a', -0.45, -0.1, 0.5, 1.3, 2], ['strip', '#b0702a', -0.1, -0.2, 0.55, 1.6, 2], ['strip', '#b0702a', 0.22, -0.1, 0.5, 1.9, 2], ['dot', '#c23f5a', 0.6, 0.5, 0.3]] },

  vongole: { name: '봉골레 파스타', from: '이탈리아', perk: 'fish', needs: { wheat: 2, clam: 2 }, effect: '빈 조개껍데기는 숟가락으로 써도 돼요', ware: ['plate', '#fbf8f0'], bits: [['ring', '#f0d68a', 0, 0, 1.35], ['ring', '#ecd07c', 0.08, 0.05, 0.95, 0, 1], ['strip', '#f0d68a', -0.05, 0.1, 0.9, 0.5, 2], ['half', '#d9cbb0', -0.55, -0.15, 0.42, 0.5, 2], ['half', '#cbb892', 0.5, -0.25, 0.42, -0.5, 2], ['half', '#d9cbb0', 0.15, 0.45, 0.42, 0.1, 2], ['leaf', '#5fa050', 0, -0.1, 0.3, 0.7, 3]] },
  pizza: { name: '피자', from: '이탈리아', perk: 'swift', needs: { wheat: 2, olive: 1 }, effect: '파인애플 이야기는 여기서 꺼내지 말아요', ware: ['board', '#b98449'], bits: [['dot', '#d9a452', 0, 0, 1.75], ['dot', '#d2452f', 0, 0, 1.45, 0, 1], ['dot', '#fbf3de', -0.32, -0.2, 0.42, 0, 2], ['dot', '#fbf3de', 0.35, -0.12, 0.42, 0, 2], ['dot', '#fbf3de', 0, 0.35, 0.42, 0, 2], ['leaf', '#3f8a3f', 0.05, -0.38, 0.32, 0.4, 2], ['leaf', '#3f8a3f', -0.32, 0.3, 0.32, -0.6, 2], ['ring', '#26382c', 0.42, 0.32, 0.24, 0, 2]] },
  inkrisotto: { name: '먹물 리소토', from: '이탈리아', perk: 'sail', needs: { rice: 2, squid: 1 }, effect: '까만 밥에 까만 이. 웃으면 다 같이 까매요', ware: ['plate', '#fbf8f0'], fill: '#2b2b33', bits: [['ring', '#f3dcc8', -0.3, -0.1, 0.5, 0, 2], ['ring', '#f3dcc8', 0.32, 0.1, 0.5, 0, 2], ['leaf', '#5fa050', 0.02, -0.35, 0.3, 0.5, 2], ['half', '#f2d24a', 0.7, 0.55, 0.4, 0.6, 1]] },

  fishchips: { name: '피시 앤드 칩스', from: '영국', perk: 'sail', needs: { whitefish: 2, potato: 2 }, effect: '갈매기가 노려보고 있어요. 빨리 먹어요', ware: ['board', '#dcd6c6'], bits: [['strip', '#d99a3a', -0.15, -0.3, 1.5, 0.15], ['strip', '#d99a3a', -0.1, -0.12, 1.35, 0.15], ['strip', '#f0c860', -0.4, 0.4, 0.6, 0.4], ['strip', '#ecc050', 0, 0.45, 0.6, -0.2], ['strip', '#f0c860', 0.35, 0.38, 0.6, 0.6], ['half', '#f2d24a', 0.72, -0.1, 0.38, 0.9]] },
  scone: { name: '홍차와 스콘', from: '영국', perk: 'trade', needs: { wheat: 1, tealeaf: 1 }, effect: '잼이 먼저냐 크림이 먼저냐. 아직 결론이 안 났어요', ware: ['plate', '#f6e6ea'], bits: [['dot', '#d9a860', -0.45, 0.1, 0.75], ['dot', '#fbf6e6', -0.45, 0.06, 0.5, 0, 2], ['dot', '#c2314a', -0.45, 0.04, 0.32, 0, 3], ['dot', '#fbfaf5', 0.42, -0.1, 0.85], ['dot', '#a8562a', 0.42, -0.12, 0.62, 0, 2]] },

  ukha: { name: '우하', from: '러시아', perk: 'climb', needs: { salmon: 1, potato: 1 }, effect: '강가에서 갓 잡아 끓인 맑은 국. 볼가 어부들의 아침이에요', ware: ['bowl', '#3f5fa8'], fill: '#e2b04f', bits: [['slab', '#f0906a', -0.28, -0.15, 0.55, 0.4], ['slab', '#f0805a', 0.32, 0.15, 0.5, -0.4], ['slab', '#f4e3a0', 0.28, -0.38, 0.32, 0.2], ['slab', '#f4e3a0', -0.32, 0.36, 0.32, 0.7], ['leaf', '#4f8a3f', 0, 0.02, 0.36, 0.4, 2], ['dot', '#e2803a', 0.55, -0.1, 0.2]] },
  blini: { name: '블리니', from: '러시아', perk: 'fish', needs: { wheat: 2, salmon: 1 }, effect: '둥글고 노란 게 꼭 해님 같대요. 겨울을 보내며 먹어요', ware: ['plate', '#eef2f8'], bits: [['dot', '#e2b05a', 0, 0.02, 1.35], ['dot', '#ecc274', 0, 0, 1.25, 0, 1], ['slab', '#f0805a', -0.1, -0.08, 0.5, 0.4, 2], ['dot', '#fbfaf2', 0.2, 0.12, 0.36, 0, 2], ['leaf', '#4f8a3f', 0.15, -0.2, 0.26, 0.7, 3]] },

  chowder: { name: '클램 차우더', from: '미국', perk: 'climb', needs: { clam: 2, potato: 1 }, effect: '크래커를 부숴 넣어요. 바닷바람이 이제 안 무서워요', ware: ['bowl', '#c98a45'], fill: '#f6ecd2', bits: [['slab', '#f4dc9a', -0.32, -0.2, 0.3, 0.4], ['slab', '#f4dc9a', 0.3, 0.28, 0.3, -0.3], ['dot', '#d9a074', 0.28, -0.25, 0.28], ['dot', '#d9a074', -0.25, 0.3, 0.28], ['slab', '#e8c274', 0.02, 0.02, 0.36, 0.8, 2], ['leaf', '#5fa050', 0.42, 0, 0.22, 0.5, 2]] },
  lobsterroll: { name: '바닷가재 롤', from: '미국', perk: 'fish', needs: { lobster: 1, wheat: 2 }, effect: '빵보다 살이 더 많아야 진짜 메인식이에요', ware: ['board', '#e6ecef'], bits: [['strip', '#d99a4a', 0, -0.22, 1.5, 0], ['strip', '#d99a4a', 0, 0.26, 1.5, 0], ['dot', '#e2543a', -0.42, 0, 0.46, 0, 2], ['dot', '#f3b8a0', -0.1, 0.02, 0.44, 0, 2], ['dot', '#e2543a', 0.2, 0, 0.46, 0, 2], ['dot', '#f3b8a0', 0.48, 0.02, 0.4, 0, 2], ['leaf', '#5fa050', 0.05, -0.05, 0.26, 0.5, 4]] },
  burger: { name: '햄버거', from: '미국', perk: 'gather', needs: { wheat: 1, meat: 2 }, effect: '입을 크게 벌려요. 체면은 잠깐 내려놓고요', ware: ['plate', '#c8442f'], bits: [['dot', '#c98a45', 0, 0.02, 1.15], ['dot', '#5fa050', 0, 0.02, 1.2, 0, 1], ['dot', '#6b3a24', 0, 0, 1.1, 0, 2], ['dot', '#f0b93a', 0, 0, 0.98, 0, 3], ['dot', '#d99a4a', 0, -0.02, 1.12, 0, 4], ['dot', '#f8ecd0', -0.18, -0.12, 0.1, 0, 7], ['dot', '#f8ecd0', 0.16, 0.05, 0.1, 0, 7]] },

  ceviche: { name: '세비체', from: '페루', perk: 'swift', needs: { whitefish: 2, corn: 1 }, effect: '불을 안 써요. 라임즙이 생선을 익혀줘요', ware: ['bowl', '#f2f4f2'], fill: '#eef0d8', bits: [['slab', '#fbf6ec', -0.3, -0.2, 0.42, 0.3], ['slab', '#f6ead8', 0.12, -0.35, 0.42, -0.3], ['slab', '#fbf6ec', -0.05, 0.2, 0.42, 0.6], ['strip', '#b0508a', -0.3, 0.12, 0.7, 0.3, 2], ['strip', '#b0508a', 0.2, -0.05, 0.7, -0.4, 2], ['dot', '#f5e29a', 0.5, 0.2, 0.24], ['dot', '#f5e29a', 0.4, 0.42, 0.24], ['dot', '#e2803a', 0.62, -0.15, 0.4]] },
  causa: { name: '카우사', from: '페루', perk: 'climb', needs: { potato: 2, bluefish: 1 }, effect: '노란 감자로 쌓은 작은 성이에요. 안데스엔 감자가 수천 가지래요', ware: ['plate', '#8a4f7a'], bits: [['slab', '#f2c23f', 0, 0, 1.05, 0], ['slab', '#f0d9c0', 0, 0, 1, 0, 2], ['slab', '#f2c23f', 0, 0, 1.02, 0, 4], ['dot', '#33283a', 0, 0, 0.26, 0, 6], ['leaf', '#5fa050', 0.18, -0.12, 0.28, 0.5, 6]] },

  barbie: { name: '새우 바비큐', from: '호주', perk: 'trade', needs: { shrimp: 2, wood: 1 }, effect: '뒷마당 철판 앞에 서면 누구와도 금세 친해져요', ware: ['stick', '#c9a26a'], bits: [['half', '#f0805a', -0.5, 0, 0.6, 0.3], ['half', '#f5a27a', 0, 0, 0.6, 0.3], ['half', '#f0805a', 0.5, 0, 0.6, 0.3]] },
  meatpie: { name: '미트 파이', from: '호주', perk: 'gather', needs: { wheat: 1, meat: 2 }, effect: '한 손에 쏙. 공 차는 걸 보면서 먹어야 제맛이래요', ware: ['plate', '#e6ecef'], bits: [['dot', '#c08038', 0, 0.02, 1.3], ['dot', '#dca050', 0, 0, 1.2, 0, 2], ['ring', '#b0702a', 0, 0, 1.18, 0, 3], ['dot', '#c8321f', 0, 0, 0.4, 0, 4]] },

  peppercrab: { name: '캄폿 후추 게볶음', from: '캄보디아', perk: 'swift', needs: { crab: 2, rice: 1 }, effect: '초록 후추가 톡톡 터져요. 손가락까지 다 맛있어요', ware: ['plate', '#e9e2d2'], bits: [['half', '#e0603a', -0.35, -0.12, 0.85, 0.3], ['half', '#d0522e', 0.4, -0.05, 0.8, -0.5], ['strip', '#e0603a', 0, 0.42, 0.7, 0.3], ['dot', '#5f8a3a', -0.1, 0.1, 0.16, 0, 2], ['dot', '#5f8a3a', 0.15, 0.2, 0.16, 0, 2], ['dot', '#5f8a3a', -0.35, 0.35, 0.16, 0, 1], ['dot', '#5f8a3a', 0.05, -0.35, 0.16, 0, 1]] },
  amok: { name: '아목', from: '캄보디아', perk: 'sail', needs: { whitefish: 2, rice: 1 }, effect: '바나나 잎을 접어 만든 그릇에 살포시 쪄내요', ware: ['bowl', '#4f8a3f'], fill: '#e8b04a', bits: [['slab', '#f8ecd0', -0.25, -0.1, 0.42, 0.3], ['slab', '#f8ecd0', 0.28, 0.12, 0.42, -0.4], ['dot', '#fffaf0', 0, 0.02, 0.4, 0, 1], ['strip', '#d0312d', 0.05, -0.08, 0.5, 0.6, 2], ['strip', '#3f7a35', -0.08, 0.12, 0.5, -0.5, 2]] },

  machboos: { name: '마흐부스', from: '아랍에미리트', perk: 'gather', needs: { rice: 2, whitefish: 1 }, effect: '말린 라임 향이 솔솔. 큰 접시 하나에 다 같이 둘러앉아요', ware: ['plate', '#c9a24f'], fill: '#e6a84a', bits: [['strip', '#8a5a34', 0, -0.08, 1.1, 0.2, 2], ['dot', '#3a2a1c', 0.5, 0.3, 0.26, 0, 2], ['dot', '#3a2a1c', -0.5, 0.3, 0.24, 0, 2], ['leaf', '#4f8a3f', 0.1, 0.35, 0.3, 0.4, 2], ['dot', '#e8c274', -0.2, 0.4, 0.14, 0, 2]] },
  gahwa: { name: '가흐와와 대추야자', from: '아랍에미리트', perk: 'trade', needs: { coffee: 1, date: 2 }, effect: '손님이 오면 이것부터. 잔을 살짝 흔들면 그만 마시겠다는 뜻이에요', ware: ['plate', '#d8a23a'], bits: [['dot', '#fbfaf5', 0.42, -0.1, 0.66], ['dot', '#b98a3a', 0.42, -0.12, 0.46, 0, 2], ['dot', '#6b3a20', -0.5, -0.2, 0.42], ['dot', '#7d4526', -0.15, 0.05, 0.42], ['dot', '#6b3a20', -0.45, 0.35, 0.42], ['dot', '#7d4526', -0.05, 0.5, 0.36]] },
};
const isDish = (item) => Boolean(DISHES[item]);
const canEat = (item) => isDish(item) || Boolean(SNACKS[item]);
const perkOf = (item) => DISHES[item]?.perk || SNACKS[item];

/* ---------- 그림. 28×28 칸에 위에서 비스듬히 내려다본 모습 ---------- */

function dishIcon({ ware: [ware, tint], fill, bits }) {
  const dark = (color) => `color-mix(in srgb, ${color} 74%, #1c1410)`;
  const [cx, cy, rx, ry] = { bowl: [14, 11.5, 11, 6], plate: [14, 15, 12.5, 8.5], board: [14, 15, 12, 8], stick: [14, 14, 13, 8] }[ware];
  const dish = {
    bowl: `<path d="M3 11.500h22c0 6.500-3.500 11-7 12.500h-8c-3.500-1.500-7-6-7-12.500z" fill="${tint}"/><path d="M9.500 23.500h9v2h-9z" fill="${dark(tint)}"/><ellipse cx="14" cy="11.500" rx="11" ry="6" fill="${dark(tint)}"/><ellipse cx="14" cy="11.700" rx="9.800" ry="5" fill="${fill || dark(tint)}"/>`,
    plate: `<ellipse cx="14" cy="16.500" rx="12.800" ry="8.300" fill="${dark(tint)}"/><ellipse cx="14" cy="15.300" rx="12.800" ry="8.300" fill="${tint}"/>${fill ? `<ellipse cx="14" cy="14" rx="9.500" ry="6" fill="${fill}"/>` : `<ellipse cx="14" cy="15.600" rx="9.600" ry="5.800" fill="none" stroke="${dark(tint)}" stroke-opacity=".35"/>`}`,
    board: `<path d="M4 8.500h20l2.500 11.500h-25z" fill="${tint}"/><path d="M1.500 20h25v2.500h-25z" fill="${dark(tint)}"/>`,
    stick: `<path d="M1.500 21L26.500 7" stroke="${tint}" stroke-width="1.700" stroke-linecap="round"/>`,
  }[ware];
  const [wide, deep] = [rx * 0.72, ry * 0.72];
  const parts = bits.map(([shape, color, x, z, big = 0.5, turn = 0, lift = 0]) => {
    const stick = ware === 'stick';
    const [px, py] = stick ? [cx + x * 13, cy - x * 7.3] : [cx + x * wide, cy + z * deep - lift * 0.75 - (ware === 'plate' && fill ? 1.500 : 0.600)];
    const r = big * 5;
    const angle = stick ? (turn * 57.3 - 29) : turn * 40;
    const place = `transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${angle.toFixed(0)})"`;
    return {
      dot: `<g ${place}><ellipse cy="${(r * 0.18).toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.72).toFixed(1)}" fill="${dark(color)}"/><ellipse rx="${r.toFixed(1)}" ry="${(r * 0.7).toFixed(1)}" fill="${color}"/></g>`,
      slab: `<g ${place}><rect x="${(-r).toFixed(1)}" y="${(-r * 0.5).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 1.35).toFixed(1)}" rx="${(r * 0.28).toFixed(1)}" fill="${dark(color)}"/><rect x="${(-r).toFixed(1)}" y="${(-r * 0.6).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 1.1).toFixed(1)}" rx="${(r * 0.28).toFixed(1)}" fill="${color}"/></g>`,
      strip: `<g ${place}><rect x="${(-r).toFixed(1)}" y="-0.900" width="${(r * 2).toFixed(1)}" height="${(1.4 + r * 0.22).toFixed(1)}" rx="1" fill="${color}" stroke="${dark(color)}" stroke-width=".4"/></g>`,
      half: `<g ${place}><path d="M${(-r).toFixed(1)} ${(r * 0.35).toFixed(1)}a${r.toFixed(1)} ${(r * 1.05).toFixed(1)} 0 0 1 ${(r * 2).toFixed(1)} 0z" fill="${color}" stroke="${dark(color)}" stroke-width=".7" stroke-linejoin="round"/></g>`,
      ring: `<g ${place}><ellipse rx="${(r * 0.8).toFixed(1)}" ry="${(r * 0.55).toFixed(1)}" fill="none" stroke="${color}" stroke-width="${(0.9 + r * 0.2).toFixed(1)}"/></g>`,
      leaf: `<g ${place}><path d="M${(-r).toFixed(1)} 0q${r.toFixed(1)} ${(-r * 0.9).toFixed(1)} ${(r * 2).toFixed(1)} 0q${(-r).toFixed(1)} ${(r * 0.9).toFixed(1)} ${(-r * 2).toFixed(1)} 0z" fill="${color}"/></g>`,
    }[shape];
  });
  return dish + parts.join('');
}

/* ---------- 모형. 사람 키가 1. 접시 한가운데의 바닥이 원점 ---------- */

function dishParts(kit, { ware: [ware, tint], fill, bits }) {
  const R = 0.16;
  let top = 0.03;
  if (ware === 'bowl') {
    kit.add(new THREE.CylinderGeometry(R, R * 0.55, 0.1, 16, 1, true).translate(0, 0.05, 0), tint);
    kit.tube(R * 0.6, R * 0.55, 0.02, 0, 0, 0, tint, 14);
    kit.add(new THREE.TorusGeometry(R, 0.009, 5, 18).rotateX(Math.PI / 2), tint, 0, 0.1, 0);
    kit.tube(R * 0.97, R * 0.8, 0.02, 0, 0.068, 0, fill || tint, 16);
    top = 0.088;
  } else if (ware === 'plate') {
    kit.tube(R * 1.15, R * 0.75, 0.022, 0, 0, 0, tint, 18);
    top = 0.022;
    if (fill) {
      kit.add(new THREE.SphereGeometry(R * 0.86, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1), fill, 0, 0.018, 0);
      top = 0.066;
    }
  } else if (ware === 'board') {
    kit.box(R * 2.5, 0.022, R * 1.7, 0, 0, 0, tint);
    top = 0.022;
  } else {
    kit.beam([-R * 1.6, 0.05, 0], [R * 1.6, 0.05, 0], 0.012, tint);
    top = 0.024;
  }
  bits.forEach(([shape, color, x, z, big = 0.5, turn = 0, lift = 0]) => {
    const r = big * 0.075;
    const [px, pz] = [x * R * (ware === 'stick' ? 1.2 : 0.8), z * R * 0.8];
    const y = top + lift * 0.016 - (fill && ware === 'plate' ? 0.05 * (x * x + z * z) : 0);
    kit.within([px, y, pz], turn, 1, () => {
      if (shape === 'dot') kit.add(new THREE.SphereGeometry(r, 10, 7).scale(1, 0.62, 1), color, 0, r * 0.3, 0);
      else if (shape === 'slab') kit.box(r * 2, r * 0.75, r * 1.2, 0, 0, 0, color);
      else if (shape === 'strip') kit.box(r * 2, 0.012 + r * 0.22, 0.02 + r * 0.2, 0, 0, 0, color);
      else if (shape === 'half') kit.add(new THREE.CylinderGeometry(r, r, r * 0.55, 12, 1, false, 0, Math.PI).rotateY(-Math.PI / 2), color, 0, r * 0.3, r * 0.3);
      else if (shape === 'ring') kit.add(new THREE.TorusGeometry(r * 0.75, 0.006 + r * 0.18, 6, 14).rotateX(Math.PI / 2), color, 0, 0.008 + r * 0.12, 0);
      else kit.add(new THREE.SphereGeometry(r, 7, 4).scale(1, 0.14, 0.45), color, 0, 0.012, 0);
    });
  });
}
// 과일은 손에 하나만 든다.
function snackParts(kit, item) {
  const tint = { mandarin: '#f28a2a', grape: '#6b3f8a', date: '#7a4526' }[item];
  if (item === 'mandarin') {
    kit.ball(0.07, 0, 0.06, 0, tint, 12);
    kit.box(0.05, 0.01, 0.03, 0.01, 0.125, 0, '#4f8a3f', 0.5);
  } else for (let i = 0; i < 9; i += 1) kit.ball(item === 'grape' ? 0.032 : 0.028, (i % 3 - 1) * 0.045, 0.03 + Math.floor(i / 3) * 0.03, (Math.floor(i / 3) - 1) * 0.04 + (i % 2) * 0.015, tint, 7);
}
// 갈래마다 하나씩 만들어 두고 쓴다. 돌려주는 것: (음식 이름) → 손에 들 모형
function buildDishes(mergeGeometries, paint) {
  const made = new Map();
  return (item) => {
    if (!made.has(item)) {
      const kit = landmarkKit(THREE);
      if (isDish(item)) dishParts(kit, DISHES[item]);
      else snackParts(kit, item);
      const mesh = new THREE.Mesh(mergeGeometries(kit.parts), paint);
      mesh.castShadow = true;
      made.set(item, mesh);
    }
    return made.get(item);
  };
}

/* ---------- 부엌 ---------- */

// 요리는 부엌에서만 한다. 뒤에는 그 나라의 벽과 지붕을 한 찬방이 있고, 앞마당에는 그 나라에서 실제로 쓰던 화덕이 있다.
Object.assign(STYLE_NAMES, {
  kitchen: { 대한민국: '부뚜막', 일본: '가마도 부엌', 중국: '큰솥 부엌', 우즈베키스탄: '탄디르 부엌', 인도: '탄두르 부엌', 이집트: '흙가마 부엌', 프랑스: '마을 빵가마', 페루: '파차망카 마당', 미국: '바비큐 마당', 러시아: '페치카 부엌', 영국: '무쇠 레인지 부엌', 이탈리아: '피자 화덕', 호주: '뒷마당 바비큐', 캄보디아: '숯 화로 부엌', 아랍에미리트: '탄누르 부엌' },
});
// 앞(+Z)으로 난 둥근 아궁이와 그 안의 불
const mouthOf = (kit, x, y, z, r) => [['#2a2422', 1, 0], [LAMP, 0.66, -0.2], ['#ff7a1f', 0.4, -0.34]].forEach(([color, k, low], i) => kit.add(new THREE.CylinderGeometry(r * k, r * k, 0.05, 16).rotateX(Math.PI / 2), color, x, y + low * r, z + i * 0.012));
// 장작더미. rows: 몇 층인지
const firewood = (kit, x, z, turn = 0, rows = 3) => kit.within([x, 0, z], turn, 1, () => {
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < 4 - (j % 2); i += 1) kit.add(new THREE.CylinderGeometry(0.062, 0.062, 0.42, 7).rotateX(Math.PI / 2), ['#8a5c34', '#9a6a3e', '#7a4d2b'][(i + j) % 3], (i - 1.5 + (j % 2) * 0.5) * 0.128, 0.062 + j * 0.112, 0);
});
// 가마솥: 배가 부른 무쇠솥과 뚜껑
const cauldron = (kit, x, y, z, r, lid = '#33363b') => {
  kit.spun([[r * 0.7, 0], [r * 1.02, r * 0.3], [r, r * 0.52]], x, y, z, '#2c2f34', 18, 6);
  kit.spun([[r * 1.04, 0], [r * 0.8, r * 0.2], [0.001, r * 0.3]], x, y + r * 0.52, z, lid, 18, 6);
  kit.ball(r * 0.13, x, y + r * 0.88, z, lid, 8);
};
const HEARTHS = {
  대한민국(kit) {
    kit.box(1.7, 0.5, 0.72, -0.1, 0, 0.42, '#c79f74');
    kit.box(1.78, 0.07, 0.8, -0.1, 0.5, 0.42, '#d8b58a');
    [-0.52, 0.32].forEach((x, i) => {
      cauldron(kit, x, 0.54, 0.42, 0.34 - i * 0.06);
      mouthOf(kit, x, 0.2, 0.8, 0.17);
    });
    firewood(kit, 1.2, 0.62, 0.3);
    [[-1.25, 0.3, 1], [-1.38, 0.72, 0.8]].forEach(([x, z, k]) => {
      potBy(kit, x, z, k, '#6b4030');
      kit.tube(0.1 * k, 0.14 * k, 0.05, x, 0.42 * k, z, '#5a3526', 10);
    });
    kit.within([0.7, 0.57, 0.36], 0.4, 1, () => { // 바가지
      kit.ball(0.1, 0, 0.06, 0, '#e0c07a', 10);
      kit.beam([0.06, 0.08, 0], [0.24, 0.1, 0], 0.035, '#e0c07a');
    });
  },
  일본(kit) {
    kit.box(1.72, 0.12, 0.86, 0, 0, 0.45, '#6f7072');
    [-0.48, 0.42].forEach((x) => {
      kit.spun([[0.42, 0], [0.42, 0.36], [0.34, 0.5], [0.24, 0.53]], x, 0.12, 0.45, '#e6dcc6', 20, 10);
      mouthOf(kit, x, 0.33, 0.86, 0.15);
      // 날개 달린 솥과 나무 뚜껑
      kit.tube(0.31, 0.31, 0.035, x, 0.65, 0.45, '#2c2f34', 20);
      kit.spun([[0.2, 0], [0.25, 0.12], [0.2, 0.22]], x, 0.66, 0.45, '#34373c', 18, 6);
      kit.tube(0.24, 0.24, 0.05, x, 0.87, 0.45, '#c9a26a', 16);
      kit.box(0.3, 0.05, 0.06, x, 0.92, 0.45, '#a8824e');
    });
    firewood(kit, 1.24, 0.5, 0, 2);
    kit.tube(0.18, 0.15, 0.26, -1.24, 0, 0.6, '#c9a26a', 14); // 쌀통
    kit.tube(0.16, 0.16, 0.02, -1.24, 0.25, 0.6, '#fbf7ec', 14);
    kit.beam([-1.02, 0, 0.98], [-1.02, 0.62, 0.8], 0.04, '#8fae5a'); // 불 부는 대롱
  },
  중국(kit) {
    kit.box(1.8, 0.56, 0.78, 0, 0, 0.42, '#f3efe6');
    kit.box(1.88, 0.08, 0.86, 0, 0.56, 0.42, '#8f5a44');
    kit.box(1.8, 0.1, 0.02, 0, 0.4, 0.82, '#c8323c');
    [-0.45, 0.48].forEach((x) => mouthOf(kit, x, 0.2, 0.83, 0.16));
    // 웍과 피어오르는 볶음
    kit.spun([[0.05, 0], [0.26, 0.07], [0.4, 0.2]], -0.45, 0.6, 0.42, '#2c2f34', 20, 8);
    kit.tube(0.32, 0.32, 0.02, -0.45, 0.74, 0.42, '#e8a83a', 16);
    [[0.1, 0.06, '#5fa050'], [-0.12, 0.1, '#c8443a'], [0.02, -0.12, '#fbf0c8']].forEach(([x, z, color]) => kit.ball(0.05, x - 0.45, 0.77, z + 0.42, color, 7));
    kit.beam([-0.3, 0.76, 0.5], [0.05, 1.02, 0.72], 0.035, '#8a5c34');
    // 대나무 찜통
    [0, 1, 2].forEach((i) => kit.tube(0.27, 0.27, 0.13, 0.48, 0.64 + i * 0.14, 0.42, i % 2 ? '#d9b878' : '#e4c88e', 18));
    kit.spun([[0.28, 0], [0.18, 0.08], [0.001, 0.11]], 0.48, 1.06, 0.42, '#cfa964', 18, 5);
    firewood(kit, 1.28, 0.6, 0.2, 2);
    kit.within([-1.25, 0, 0.6], 0, 1, () => [[0, 0], [0.2, 0.12]].forEach(([x, z], i) => kit.spun([[0.09, 0], [0.15, 0.14], [0.1, 0.3], [0.12, 0.34]], x, 0, z, i ? '#c8323c' : '#6b4030', 12, 7)));
  },
  우즈베키스탄(kit) {
    kit.box(1.02, 0.34, 0.86, -0.45, 0, 0.45, '#c99e66');
    kit.spun([[0.42, 0], [0.47, 0.2], [0.36, 0.46], [0.24, 0.56]], -0.45, 0.34, 0.42, '#dcb47c', 22, 12); // 항아리를 엎은 모양의 탄디르
    mouthOf(kit, -0.45, 0.58, 0.88, 0.17);
    kit.tube(0.2, 0.2, 0.02, -0.45, 0.89, 0.42, '#3a2a22', 16);
    // 플로프를 짓는 카잔
    kit.tube(0.38, 0.42, 0.34, 0.62, 0, 0.5, '#7b7d80', 16);
    mouthOf(kit, 0.62, 0.15, 0.91, 0.12);
    kit.spun([[0.2, 0], [0.4, 0.14], [0.44, 0.24]], 0.62, 0.32, 0.5, '#2c2f34', 20, 7);
    kit.tube(0.4, 0.4, 0.03, 0.62, 0.52, 0.5, '#e8b85a', 18);
    [[0.1, 0.08], [-0.14, 0.05], [0, -0.14], [0.18, -0.1]].forEach(([x, z], i) => kit.box(0.09, 0.06, 0.05, 0.62 + x, 0.54, 0.5 + z, i % 2 ? '#e2803a' : '#7d3f26', i));
    // 갓 구운 논
    kit.box(0.5, 0.03, 0.42, -1.32, 0.3, 0.5, '#2f9fae');
    kit.box(0.44, 0.3, 0.36, -1.32, 0, 0.5, '#8a5c34');
    [[0, 0, 0], [0.04, 0.05, 0.02], [-0.03, 0.1, -0.02]].forEach(([x, y, z]) => kit.tube(0.16, 0.17, 0.045, -1.32 + x, 0.33 + y, 0.5 + z, y > 0.09 ? '#d99a4a' : '#e2ac5c', 16));
    kit.tube(0.06, 0.06, 0.012, -1.35, 0.475, 0.48, '#c4863a', 10);
  },
  인도(kit) {
    kit.box(1.02, 0.52, 0.8, -0.42, 0, 0.44, '#c0683f');
    kit.box(1.08, 0.06, 0.86, -0.42, 0.52, 0.44, '#f3eee4');
    kit.spun([[0.33, 0], [0.36, 0.1], [0.25, 0.26], [0.23, 0.3]], -0.42, 0.56, 0.44, '#b5764a', 20, 9); // 탄두르의 목
    kit.tube(0.2, 0.2, 0.02, -0.42, 0.85, 0.44, LAMP, 16);
    mouthOf(kit, -0.42, 0.2, 0.86, 0.13);
    [-0.1, 0.02, 0.13].forEach((x, i) => { // 쇠꼬챙이에 꿴 닭고기
      kit.beam([-0.42 + x, 0.8, 0.4], [-0.42 + x * 2.6, 1.42, 0.3 + i * 0.06], 0.022, '#c9ccd0');
      [0.35, 0.5, 0.65].forEach((k) => kit.ball(0.05, -0.42 + x + x * 1.6 * k, 0.8 + 0.62 * k, 0.4 + (i * 0.06 - 0.1) * k, '#d2552e', 7));
    });
    // 향신료 좌판
    kit.box(0.92, 0.36, 0.5, 0.72, 0, 0.5, '#8a5c34');
    ['#e8a02e', '#c8323c', '#8a5c34', '#e8752e', '#6f8f3a', '#f0c65c'].forEach((color, i) => {
      const [x, z] = [0.42 + (i % 3) * 0.3, i < 3 ? 0.38 : 0.62];
      kit.tube(0.12, 0.1, 0.07, x, 0.36, z, '#c98f33', 12);
      kit.tube(0.001, 0.1, 0.1, x, 0.42, z, color, 12);
    });
    [0, 1, 2].forEach((i) => kit.add(new THREE.SphereGeometry(0.17, 12, 6).scale(1, 0.16, 0.72), '#e8c48c', -1.24, 0.34 + i * 0.045, 0.55, i * 0.5)); // 난
    kit.tube(0.22, 0.18, 0.3, -1.24, 0, 0.55, '#c98f33', 14);
  },
  이집트(kit) {
    kit.spun([[0.62, 0], [0.64, 0.24], [0.5, 0.62], [0.26, 0.86], [0.001, 0.92]], -0.35, 0, 0.36, speckle(['#c08e58', '#c99a63', '#b8854f']), 22, 14); // 진흙 가마
    mouthOf(kit, -0.35, 0.34, 0.98, 0.2);
    kit.box(0.6, 0.06, 0.2, -0.35, 0.1, 1.02, '#a9763f');
    firewood(kit, -1.28, 0.62, 0.2, 2);
    // 종려 잎 쟁반에 널어둔 에이시 빵
    [0, 0.3].forEach((x) => [0, 1].forEach((j) => kit.tube(0.14, 0.14, 0.04, 0.62 + x, 0.37, 0.4 + j * 0.3, '#d9a860', 14)));
    kit.box(0.76, 0.05, 0.68, 0.77, 0.32, 0.55, '#c9a45c');
    [[0.46, 0.28], [1.08, 0.28], [0.46, 0.82], [1.08, 0.82]].forEach(([x, z]) => kit.tube(0.03, 0.03, 0.32, x, 0, z, '#8a6236', 6));
    kit.spun([[0.12, 0], [0.24, 0.16], [0.14, 0.4], [0.09, 0.46], [0.11, 0.5]], 1.36, 0, 0.96, '#b8683c', 14, 10); // 풀 냄비
  },
  프랑스(kit) {
    kit.box(1.24, 0.5, 0.9, -0.3, 0, 0.36, speckle(['#c9b89a', '#bfae90', '#d2c2a4']));
    kit.spun([[0.6, 0], [0.58, 0.2], [0.4, 0.44], [0.001, 0.54]], -0.3, 0.5, 0.34, speckle(['#c9a582', '#bf9a76', '#d2b08c']), 22, 12);
    kit.box(0.72, 0.46, 0.22, -0.3, 0.5, 0.78, '#b86a48');
    mouthOf(kit, -0.3, 0.68, 0.9, 0.19);
    kit.tube(0.1, 0.12, 0.5, -0.3, 0.92, 0.14, '#a5624a', 10);
    kit.box(0.5, 0.2, 0.03, -0.3, 0.12, 0.82, '#3a2a22');
    // 바게트를 꽂은 바구니와 넓적한 삽
    kit.spun([[0.17, 0], [0.22, 0.3]], 0.72, 0, 0.62, '#b98449', 14, 3);
    [[0, 0, 0], [0.09, 0.05, 0.2], [-0.09, 0.04, -0.22], [0.02, -0.09, 0.1], [-0.05, 0.1, -0.08]].forEach(([x, z, lean]) => kit.beam([0.72 + x, 0.1, 0.62 + z], [0.72 + x + lean * 0.7, 0.72, 0.62 + z * 1.6], 0.07, '#d2923f'));
    kit.beam([0.3, 0, 0.94], [0.3, 1.02, 0.56], 0.04, '#a8743f');
    kit.box(0.26, 0.36, 0.03, 0.3, 0.98, 0.5, '#c9a26a');
    kit.box(0.42, 0.4, 0.36, 1.2, 0, 0.42, '#8a5c34');
    [[1.12, 0.36], [1.28, 0.46]].forEach(([x, z], i) => kit.ball(0.11, x, 0.46, z, i ? '#c98a45' : '#b9793a', 10));
  },
  페루(kit) {
    // 달군 돌로 묻어 익히는 구덩이
    kit.spun([[0.74, 0], [0.62, 0.16], [0.3, 0.32], [0.001, 0.36]], -0.25, 0, 0.55, '#7a5638', 20, 9);
    for (let i = 0; i < 13; i += 1) kit.ball(0.11 + 0.03 * scatter(i), -0.25 + Math.cos(i * 0.483) * 0.62, 0.05, 0.55 + Math.sin(i * 0.483) * 0.62, i % 3 ? '#8f8d88' : '#6f6e6a', 7);
    for (let i = 0; i < 6; i += 1) kit.ball(0.1, -0.25 + Math.cos(i * 1.05) * 0.27, 0.27, 0.55 + Math.sin(i * 1.05) * 0.27, i % 2 ? '#a0503a' : '#77736c', 7);
    [[0.12, 0.05, 0.4], [-0.16, 0.08, 1.8], [0.02, -0.15, 3]].forEach(([x, z, turn]) => kit.add(new THREE.SphereGeometry(0.2, 9, 5).scale(1, 0.12, 0.45), '#4f8a3f', x - 0.25, 0.37, z + 0.55, turn));
    [['#c98a5a', 0, 0], ['#7a3f6a', 0.1, 0.1], ['#e0b04a', -0.1, 0.08], ['#b9793a', 0.02, -0.1]].forEach(([color, x, z]) => kit.ball(0.06, x - 0.25, 0.41, z + 0.55, color, 7));
    // 색동 보자기에 부어둔 감자와 옥수수
    kit.box(0.66, 0.02, 0.5, 0.88, 0.02, 0.62, '#c8323c');
    [-0.2, 0, 0.2].forEach((x, i) => kit.box(0.07, 0.025, 0.5, 0.88 + x, 0.021, 0.62, ['#e8a02e', '#2f8f8a', '#f0c65c'][i]));
    for (let i = 0; i < 9; i += 1) kit.ball(0.06, 0.78 + (i % 3) * 0.1, 0.07 + (i > 7 ? 0.08 : 0), 0.52 + Math.floor(i / 3) * 0.09, ['#7a3f6a', '#c98a5a', '#e0b04a'][i % 3], 7);
    potBy(kit, -1.32, 0.4, 1.1, '#b8623a');
    potBy(kit, 1.3, 0.3, 0.8, '#a8542f');
  },
  미국(kit) {
    // 드럼통 훈제기
    const drum = (r, long, x, y, color) => kit.add(new THREE.CylinderGeometry(r, r, long, 18).rotateZ(Math.PI / 2), color, x, y, 0.45);
    drum(0.31, 1.06, -0.1, 0.72, '#2b2d31');
    drum(0.315, 0.05, -0.1, 0.72, '#5a5f66');
    drum(0.23, 0.42, 0.64, 0.56, '#33363b');
    mouthOf(kit, 0.64, 0.54, 0.69, 0.12);
    [[-0.5, 0.25], [-0.5, 0.65], [0.3, 0.25], [0.3, 0.65]].forEach(([x, z]) => kit.beam([x, 0, z], [x, 0.5, 0.45], 0.05, '#4a4e55'));
    kit.tube(0.07, 0.07, 0.62, -0.52, 0.94, 0.45, '#33363b', 10);
    kit.tube(0.1, 0.1, 0.03, -0.52, 1.55, 0.45, '#4a4e55', 10);
    kit.beam([-0.3, 0.9, 0.76], [0.1, 0.9, 0.76], 0.035, '#c9ccd0');
    kit.box(1, 0.04, 0.24, -0.1, 0.5, 0.86, '#a5683c');
    [-0.4, -0.12, 0.16].forEach((x, i) => { // 갈비와 옥수수
      if (i < 2) kit.box(0.22, 0.05, 0.14, x, 0.54, 0.86, '#7a3322');
      else kit.beam([x - 0.1, 0.57, 0.86], [x + 0.1, 0.57, 0.86], 0.07, '#f0b93a');
    });
    firewood(kit, 1.28, 0.6, 0.1);
    kit.box(0.34, 0.3, 0.26, -1.22, 0, 0.62, '#b8332b'); // 얼음 상자
    kit.box(0.36, 0.07, 0.28, -1.22, 0.3, 0.62, '#f3efe4');
  },
  러시아(kit) {
    kit.box(1.3, 0.9, 0.86, -0.3, 0, 0.3, '#f4f0e6');
    kit.box(1.4, 0.08, 0.96, -0.3, 0.9, 0.3, '#e2dccb');
    kit.box(0.72, 0.62, 0.66, -0.55, 0.98, 0.18, '#f4f0e6');
    kit.box(0.34, 0.5, 0.34, -0.55, 1.6, 0.14, '#b5624a');
    mouthOf(kit, -0.42, 0.55, 0.74, 0.24);
    kit.box(0.66, 0.05, 0.16, -0.42, 0.26, 0.8, '#8d8577');
    [-0.82, -0.62, -0.42, -0.22, -0.02, 0.18].forEach((x, i) => { // 파란 꽃무늬 타일
      kit.box(0.16, 0.12, 0.02, x, 0.06, 0.735, i % 2 ? '#3f6fb8' : '#eef3fa');
      kit.box(0.06, 0.05, 0.03, x, 0.095, 0.735, i % 2 ? '#eef3fa' : '#3f6fb8');
    });
    // 따뜻한 데를 아는 고양이
    kit.add(new THREE.SphereGeometry(0.13, 10, 7).scale(1.4, 0.8, 1), '#d98a3a', 0.1, 1.06, 0.4);
    kit.ball(0.08, 0.27, 1.1, 0.44, '#e09a4a', 9);
    [-0.03, 0.05].forEach((z) => kit.tube(0.001, 0.03, 0.06, 0.27, 1.15, 0.44 + z, '#d98a3a', 4));
    // 사모바르
    kit.box(0.5, 0.42, 0.42, 0.86, 0, 0.5, '#94613c');
    kit.spun([[0.06, 0], [0.1, 0.05], [0.16, 0.18], [0.12, 0.34], [0.06, 0.4], [0.05, 0.5]], 0.86, 0.42, 0.5, GILT, 14, 12);
    firewood(kit, 1.32, 0.5, 0, 2);
  },
  영국(kit) {
    kit.box(1.7, 0.94, 0.3, -0.1, 0, 0.16, '#a5624a');
    kit.box(1.8, 0.07, 0.42, -0.1, 0.94, 0.18, '#e8d9b0');
    kit.box(1.32, 0.62, 0.6, -0.1, 0, 0.5, '#26282c');
    kit.box(1.38, 0.05, 0.66, -0.1, 0.62, 0.5, '#3a3d42');
    kit.box(0.36, 0.3, 0.03, -0.1, 0.2, 0.81, LAMP);
    [-0.14, -0.06, 0.02].forEach((x) => kit.box(0.02, 0.3, 0.05, -0.12 + x, 0.2, 0.815, '#26282c'));
    [-0.52, 0.32].forEach((x) => { // 놋쇠 손잡이가 달린 오븐 문
      kit.box(0.34, 0.4, 0.03, x, 0.13, 0.81, '#34373c');
      kit.beam([x - 0.1, 0.44, 0.84], [x + 0.1, 0.44, 0.84], 0.025, GILT);
    });
    kit.spun([[0.12, 0], [0.16, 0.08], [0.1, 0.2], [0.001, 0.24]], -0.48, 0.67, 0.5, '#c97a4a', 14, 8); // 구리 주전자
    kit.beam([-0.36, 0.74, 0.5], [-0.24, 0.86, 0.5], 0.035, '#c97a4a');
    kit.tube(0.17, 0.17, 0.18, 0.26, 0.67, 0.5, '#8d9cb0', 16);
    [-0.7, -0.45, -0.2, 0.05, 0.3].forEach((x, i) => kit.tube(0.08 - (i % 2) * 0.02, 0.07 - (i % 2) * 0.02, 0.1, x, 1.01, 0.18, i % 2 ? '#c97a4a' : '#f3efe4', 10)); // 시렁의 그릇
    kit.box(0.4, 0.34, 0.34, 1.12, 0, 0.6, '#8a5c34');
    for (let i = 0; i < 6; i += 1) kit.ball(0.07, 1.02 + (i % 3) * 0.1, 0.36, 0.52 + Math.floor(i / 3) * 0.14, '#b98449', 7);
    kit.spun([[0.12, 0], [0.16, 0.26]], -1.24, 0, 0.6, '#4a4e55', 12, 3); // 석탄 양동이
    [0, 1, 2, 3].forEach((i) => kit.ball(0.06, -1.24 + Math.cos(i * 1.6) * 0.07, 0.27, 0.6 + Math.sin(i * 1.6) * 0.07, '#1f2023', 6));
  },
  이탈리아(kit) {
    kit.box(1.16, 0.56, 0.92, -0.35, 0, 0.36, '#c9714a');
    kit.box(0.5, 0.36, 0.04, -0.35, 0.04, 0.82, '#3a2a22');
    firewood(kit, -0.35, 0.68, 0, 2);
    kit.box(1.26, 0.07, 1.04, -0.35, 0.56, 0.38, '#e8dcc4');
    kit.spun([[0.54, 0], [0.55, 0.22], [0.36, 0.48], [0.001, 0.58]], -0.35, 0.62, 0.32, speckle(['#f3e6cc', '#e8862e', '#d8472f', '#f0c65c', '#f3e6cc', '#f3e6cc']), 24, 14); // 모자이크를 붙인 돔
    mouthOf(kit, -0.35, 0.8, 0.86, 0.2);
    kit.tube(0.08, 0.09, 0.4, -0.35, 1.12, 0.1, '#4a4e55', 10);
    // 피자가 올라간 긴 삽
    kit.beam([0.94, 0.62, 1.1], [0.42, 0.72, 0.66], 0.04, '#a8743f');
    kit.tube(0.2, 0.2, 0.025, 0.32, 0.72, 0.58, '#c9a26a', 16);
    kit.tube(0.17, 0.17, 0.02, 0.32, 0.745, 0.58, '#d2452f', 16);
    [[0.06, 0.04], [-0.07, 0.02], [0.01, -0.08]].forEach(([x, z]) => kit.tube(0.035, 0.035, 0.012, 0.32 + x, 0.765, 0.58 + z, '#fbf3de', 8));
    // 토마토와 바질
    kit.box(0.6, 0.34, 0.4, 1.02, 0, 0.5, '#a5683c');
    for (let i = 0; i < 6; i += 1) kit.ball(0.07, 0.84 + (i % 3) * 0.13, 0.38, 0.42 + Math.floor(i / 3) * 0.14, '#e2453b', 8);
    potBy(kit, 1.18, 0.5, 0.36, '#c9714a', 0.34);
    kit.ball(0.11, 1.18, 0.56, 0.5, '#4f9a45', 8);
  },
  호주(kit) {
    [-0.72, 0.42].forEach((x) => kit.box(0.24, 0.62, 0.62, x, 0, 0.46, '#a5523c'));
    kit.box(0.94, 0.1, 0.5, -0.15, 0.2, 0.46, '#3a2a22');
    [-0.42, -0.2, 0.02, 0.2].forEach((x, i) => kit.ball(0.09, x, 0.32, 0.46, i % 2 ? LAMP : '#ff7a1f', 7));
    kit.box(1.44, 0.05, 0.7, -0.15, 0.62, 0.46, '#4a4e55'); // 두툼한 철판
    [-0.62, -0.5, -0.38].forEach((x) => kit.beam([x, 0.7, 0.3], [x, 0.7, 0.6], 0.06, '#9a4a2c'));
    for (let i = 0; i < 6; i += 1) kit.add(new THREE.TorusGeometry(0.055, 0.024, 6, 9, 4.2).rotateX(Math.PI / 2), '#f0805a', -0.12 + (i % 3) * 0.15, 0.7, 0.36 + Math.floor(i / 3) * 0.2, i);
    kit.tube(0.11, 0.11, 0.04, 0.42, 0.67, 0.46, '#7a3f26', 12);
    kit.beam([0.62, 0.62, 0.72], [0.98, 0.7, 0.98], 0.03, '#c9ccd0'); // 뒤집개
    kit.box(0.46, 0.32, 0.3, 1.18, 0, 0.5, '#2f8fae');
    kit.box(0.48, 0.08, 0.32, 1.18, 0.32, 0.5, '#f3efe4');
    kit.within([-1.28, 0, 0.6], 0.3, 1, () => { // 뒷마당 의자
      kit.box(0.4, 0.05, 0.36, 0, 0.26, 0, '#3f9fb8');
      kit.box(0.4, 0.4, 0.05, 0, 0.3, -0.18, '#fbf0c8');
      [[-0.17, 0.14], [0.17, 0.14], [-0.17, -0.16], [0.17, -0.16]].forEach(([x, z]) => kit.tube(0.02, 0.02, 0.27, x, 0, z, '#c9ccd0', 5));
    });
  },
  캄보디아(kit) {
    kit.box(1.8, 0.24, 0.72, -0.1, 0, 0.44, '#8a5c34');
    kit.box(1.86, 0.05, 0.78, -0.1, 0.24, 0.44, '#a8743f');
    // 흙으로 빚은 숯 화로 셋
    [-0.7, -0.1, 0.5].forEach((x, i) => {
      kit.spun([[0.17, 0], [0.15, 0.08], [0.23, 0.26], [0.24, 0.3]], x, 0.29, 0.44, '#c0683f', 16, 7);
      mouthOf(kit, x, 0.42, 0.64, 0.075);
      kit.tube(0.19, 0.19, 0.02, x, 0.57, 0.44, i === 2 ? '#ff7a1f' : '#2a2422', 14);
      if (i === 0) kit.spun([[0.12, 0], [0.24, 0.12], [0.17, 0.26], [0.2, 0.3]], x, 0.58, 0.44, '#4a4e55', 16, 8);
      if (i === 1) {
        kit.spun([[0.14, 0], [0.22, 0.14], [0.24, 0.18]], x, 0.58, 0.44, '#c9ccd0', 16, 6);
        kit.tube(0.21, 0.21, 0.02, x, 0.72, 0.44, '#e8b03a', 14);
        [[0.06, 0.04], [-0.08, 0], [0.02, -0.09]].forEach(([a, b]) => kit.ball(0.04, x + a, 0.75, 0.44 + b, '#5fa050', 6));
      }
      if (i === 2) [-0.07, 0, 0.07].forEach((a) => kit.beam([x + a, 0.63, 0.24], [x + a, 0.63, 0.68], 0.045, '#9a5434'));
    });
    kit.spun([[0.14, 0], [0.12, 0.1], [0.2, 0.3], [0.17, 0.3]], 1.15, 0, 0.6, '#8d8577', 14, 8); // 절구
    kit.beam([1.13, 0.2, 0.6], [1.28, 0.62, 0.7], 0.06, '#7a5232');
    [[-0.2, 0.5], [0.15, 1.9], [0, 3.2]].forEach(([x, turn], i) => kit.add(new THREE.SphereGeometry(0.26, 9, 5).scale(1, 0.1, 0.36), i % 2 ? '#5fa050' : '#4f8a3f', -1.28 + x * 0.3, 0.06 + i * 0.03, 0.62, turn));
  },
  아랍에미리트(kit) {
    kit.spun([[0.66, 0], [0.6, 0.18], [0.4, 0.3]], -0.42, 0, 0.44, '#dcc49a', 20, 7);
    kit.spun([[0.4, 0], [0.42, 0.24], [0.3, 0.46], [0.24, 0.52]], -0.42, 0.2, 0.44, '#c9976a', 20, 11); // 탄누르
    kit.tube(0.2, 0.2, 0.02, -0.42, 0.71, 0.44, LAMP, 16);
    mouthOf(kit, -0.42, 0.34, 0.88, 0.13);
    // 큰 쟁반의 밥과 고기
    kit.box(0.86, 0.03, 0.74, 0.72, 0.01, 0.6, '#8a2f3c');
    kit.box(0.7, 0.035, 0.58, 0.72, 0.012, 0.6, '#f3efe4');
    kit.tube(0.32, 0.26, 0.05, 0.72, 0.05, 0.6, GILT, 20);
    kit.spun([[0.28, 0], [0.2, 0.08], [0.001, 0.13]], 0.72, 0.1, 0.6, '#f0d48a', 18, 6);
    [[0.08, 0.05], [-0.1, 0.02], [0.02, -0.1]].forEach(([x, z], i) => kit.box(0.12, 0.08, 0.08, 0.72 + x, 0.2, 0.6 + z, '#7d3f26', i));
    [0, 1, 2, 3].forEach((i) => kit.tube(0.16, 0.16, 0.025, -1.28, 0.3 + i * 0.03, 0.56, i % 2 ? '#e8c48c' : '#dcb070', 14));
    kit.tube(0.2, 0.16, 0.3, -1.28, 0, 0.56, '#8a5c34', 12);
    kit.spun([[0.09, 0], [0.12, 0.08], [0.05, 0.22], [0.08, 0.3], [0.001, 0.4]], 1.32, 0, 0.36, GILT, 12, 12);
  },
};
Object.keys(HEARTHS).forEach((land) => {
  HOME_MODELS[`kitchen ${land}`] = (kit) => {
    shopOf(kit, land, { w: 2.1, d: 0.66, h: 1.3, z: -0.98 });
    HEARTHS[land](kit);
  };
});
HOME_MODELS.kitchen = HOME_MODELS['kitchen 이집트'];
Object.assign(HOME_SIZE, { kitchen: { size: 1.7, tall: 2.3, rank: 1, slim: 0.72, stand: [0, 1.95], craft: [-0.2, 0.7], smoke: [-0.35, 1.2, 0.3] } });

/* ---------- 물건과 만들기에 넣기 ---------- */

ITEMS.meat = { name: '고기', icon: '<path d="M5 17c-2.500-5 1-11.500 8-12 6.500-0.500 11 4 10 9-1 5-6 5-8 8-2.500 3.500-8 1-10-5z" fill="#c2453f"/><path d="M7.500 15.500c-1.500-4 1.500-8 6-8.300 4.500-0.300 7.500 2.800 6.800 6-0.700 3-4.800 3.300-6.800 6-1.700 2.300-4.800 0-6-3.700z" fill="#e27a6c"/><circle cx="12.500" cy="12.500" r="2.300" fill="#f7efe2"/><circle cx="12.500" cy="12.500" r="1" fill="#d9c3ae"/><path d="M5 17c2 6 7.500 8.500 10 5" fill="none" stroke="#f7e3d3" stroke-width="1.600" stroke-linecap="round"/>' };
PRICES.worth.meat = 4;
Object.entries(DISHES).forEach(([id, dish]) => {
  const { name, needs, effect } = dish;
  const icon = dishIcon(dish);
  ITEMS[id] = { name, icon };
  PRICES.worth[id] = Math.round(Object.entries(needs).reduce((sum, [item, n]) => sum + n * (PRICES.worth[item] || PRICES.plain), 0) * 1.4);
  RECIPES[id] = { group: 'food', at: 'kitchen', name, called: `${name}${objectOf(name)}`, effect, needs, months: COOK.months, takes: '한나절', seconds: COOK.seconds, icon };
});
