// 다음 할 일: 지금 해볼 만한 일을 골라 왼쪽 위에 보여준다.
// 여기에는 무엇을 어떤 순서로 보여줄지만 있다. 재료를 어디서 구하고 어디로 가야 하는지는 life.js의 '다음 할 일'에서 정한다.

const TODO_SHOWN = 5; // 펼쳤을 때 보여주는 일의 수

// 앞에 적은 것일수록 먼저 권한다.
// make: 만들면 끝나는 일(RECIPES의 이름), name: 할 일(make면 없어도 된다), why: 하면 좋은 점, after: 먼저 끝나야 하는 일, done(지금): 끝났는지
// beside: 이웃을 부르려면 일터 가까이에 지어야 하는 집, folk: 이웃을 기다리는 일, road: 이웃의 집에서 일터까지 길을 까는 일, stage: 키울 마을의 단계(town.js의 STAGES)
// grow: 키울 건물(making.js의 GROWS), tier: 몇 번째까지 키울지
// lure: 목장에 동물을 데려오는 일, climb: 이름난 산에 오르는 일, dig: 아직 안 캔 것이 나는 산맥에 광산을 짓는 일
// join: 차고('street')나 역('rail'), 정류장('bus')을 길로 잇는 일('port'는 바다 건너에 항구를 하나 더 짓는 일, 'send'는 이어둔 차고에서 보낼 물건을 고르는 일), widen: 차고의 길을 넓히는 일, cozy: 포근한 동네를 만드는 일(town.js의 cozyOf)
// wonder: 나라의 명소를 짓는 일(wonders.js), trust: 마을을 맡을 때까지 돕고 명소를 짓는 일, rebuild: 맡은 마을에 새집을 짓는 일(rebuild.js)
// help: 부탁을 들어줄 마을의 나라들(''이면 아무 마을이나), site: 찾아갈 곳(life.js의 sites)
// 지금(now): { home 태어난 나라, made(이름) 만들었거나 지었는지, horse 말이 있는지, houses 지은 집, folks 이사 온 이웃, paved 일터까지 길이 이어진 이웃이 있는지, stage 마을을 키운 단계, tiers 집과 대장간, 목장, 마구간을 가장 많이 키운 횟수 { home, forge, ranch, stable }, herd 한 목장에 가장 많이 있는 동물 수, breeds 목장에 있는 가축의 종류, steeds 가진 말의 종류, trees 심은 나무, lands 가본 나라, helps 들어준 부탁, trusts 맡은 마을의 수, rebuilt 맡은 마을에 새집을 지었는지, wonders 다 지은 나라의 명소 수, ship 큰 범선 설계도를 다 모았는지, plans 가진 설계도, hauling 짐차가 일터와 창고를 오가는지, garages 차도로 이어진 차고의 수, sending 차고에서 보낼 물건을 골랐는지, stations 한 기찻길로 이어진 역의 수, stops 한 노선으로 이어진 버스 정류장의 수, wide 4차선이나 8차선을 깔았는지, cozy 포근한 동네에 사는 이웃 수, peaks 깃발을 꽂은 산, charms 꾸민 종류, dresses 지은 건물의 나라 모습 수 }
const FAR_HOMES = Object.keys(COUNTRIES).filter((home) => COUNTRIES[home].far);
const NEAR_HOMES = Object.keys(COUNTRIES).filter((home) => !COUNTRIES[home].far);
const planTodos = (home, after) => {
  const { house } = COUNTRIES[home];
  return [
    { id: `plan ${home}`, name: `${RECIPES[house].name} 설계도 받기`, why: `${home} 마을을 도우면 줘요`, help: [home], after, done: ({ plans }) => Boolean(plans[house]) },
    { id: house, make: house, after: () => [`plan ${home}`] },
  ];
};
const stageTodo = (stage, after) => ({ id: `town ${stage}`, name: `${STAGES[stage].name}로 키우기`, why: STAGES[stage].gift, stage, after, done: (now) => now.stage >= stage });
const growTodo = (id, name, grow, tier, after) => ({ id, name, why: GROWS[grow][tier - 1].gift, grow, tier, after, done: ({ tiers }) => tiers[grow] >= tier });
const TODOS = [
  { id: 'axe', make: 'axe' },
  { id: 'pick', make: 'pick', after: () => ['axe'] },
  { id: 'cabin', make: 'cabin', name: '내 집 짓기', after: () => ['axe'], done: ({ houses }) => houses > 0 },
  { id: 'help', name: '마을 사람 도와주기', why: '돈을 벌고 마을도 커져요', help: '', after: () => ['axe'], done: ({ helps }) => helps > 0 },
  { id: 'bike', make: 'bike', after: () => ['pick', 'cabin'] },
  { id: 'lumber', make: 'lumber', after: () => ['cabin'] },
  { id: 'room', make: 'cabin', name: '이웃이 살 집 짓기', why: '일터 가까이에 빈집이 있으면 이웃이 와요', beside: true, after: () => ['lumber'], done: ({ houses, folks }) => houses > 1 || folks > 0 },
  { id: 'folk', name: '이웃 맞이하기', why: '이웃은 일터에서 재료를 모아줘요', folk: true, after: () => ['room'], done: ({ folks }) => folks > 0 },
  { id: 'depot', make: 'depot', after: () => ['folk'] },
  { id: 'well', make: 'well', after: () => ['folk'] },
  { id: 'flowers', make: 'flowers', name: '꽃밭 가꾸기', after: () => ['folk'] },
  { id: 'road', name: '집에서 일터까지 길 깔기', why: '길 위에서는 이웃도 나도 빨라져요', road: true, after: () => ['folk'], done: ({ paved }) => paved },
  stageTodo(1, () => ['depot', 'well', 'flowers', 'road']),
  growTodo('floor', '집에 한 층 올리기', 'home', 1, () => ['town 1']),
  growTodo('barn', '창고를 큰 창고로 키우기', 'depot', 1, () => ['depot', 'town 1']),
  { id: 'lamp', make: 'lamp', name: '가로등 세우기', after: () => ['town 1'] },
  { id: 'tea', make: 'tea', after: () => ['town 1'] },
  { id: 'cozy', name: '포근한 동네 만들기', why: '조용하고 놀 데가 가까운 집에 살면 이웃이 재료를 더 모아요', cozy: true, after: () => ['tea'], done: ({ cozy }) => cozy > 0 },
  // 일본에서는 바다를 건너야 철산에 갈 수 있다.
  { id: 'forge', make: 'forge', after: ({ home }) => ['pick', 'cabin', ...(home === '일본' ? ['raft'] : [])], done: ({ made }) => made('forge') || Object.keys(RECIPES).every((id) => RECIPES[id].at !== 'forge' || made(id)) },
  { id: 'ironpick', make: 'ironpick', after: () => ['forge'] },
  { id: 'ironaxe', make: 'ironaxe', after: () => ['forge'] },
  { id: 'quarry', make: 'quarry', after: () => ['folk'] },
  { id: 'loom', make: 'loom', after: () => ['folk'] },
  growTodo('sawmill', '나무꾼 집을 제재소로 키우기', 'lumber', 1, () => ['lumber', 'ironpick', 'town 1']),
  growTodo('cliff', '채석장을 큰 채석장으로 키우기', 'quarry', 1, () => ['quarry', 'ironpick', 'town 1']),
  growTodo('pump', '우물을 펌프 우물로 키우기', 'well', 1, () => ['well', 'ironpick', 'town 1']),
  growTodo('weavery', '베 짜는 집을 방직소로 키우기', 'loom', 1, () => ['loom', 'town 1']),
  { id: 'pit', make: 'pit', why: '산맥마다 나는 것이 달라요. 이웃이 캐서 쌓아둬요', after: () => ['pick', 'folk', 'quarry'] },
  { id: 'tunnel', make: 'tunnel', name: '산에 터널 뚫기', why: '산을 돌아가지 않고 곧장 지나가요', after: () => ['ironpick', 'quarry'] },
  { id: 'knife', make: 'knife', after: () => ['forge'] },
  { id: 'sack', make: 'sack', after: () => ['loom', 'knife'] },
  { id: 'rope', make: 'rope', after: () => ['knife', 'cabin'] },
  { id: 'ranch', make: 'ranch', after: () => ['rope'] },
  { id: 'herd', name: '목장에 동물 두 마리 데려오기', why: '같은 동물이 둘이면 새끼를 낳아요', lure: true, after: () => ['ranch'], done: ({ herd }) => herd > 1 },
  { id: 'saddle', make: 'saddle', after: () => ['knife'] },
  { id: 'horse', name: '야생마 길들이기', why: '걷는 것보다 두 배 넘게 빨라요', site: 'saddle', after: () => ['saddle'], done: ({ horse }) => horse },
  { id: 'stable', make: 'stable', after: () => ['horse', 'cabin'] },
  { id: 'peak', name: '이름난 산 꼭대기에 깃발 꽂기', why: '깃발마다 이웃이 재료를 더 모아요', climb: true, after: () => ['rope'], done: ({ peaks }) => peaks > 0 },
  { id: 'coat', make: 'coat', after: () => ['peak', 'loom'] },
  { id: 'level', make: 'level', name: '산 하나를 깎아 평평한 땅 만들기', why: '돌과 광물이 나오고 집 지을 땅이 생겨요', after: () => ['ironpick', 'town 1'], done: ({ hills }) => hills > 0 },
  { id: 'ironmine', make: 'ironmine', name: '이름난 철산에 철광산 짓기', after: () => ['ironpick', 'quarry', 'town 1'] },
  stageTodo(2, () => ['town 1', 'quarry', 'loom']),
  { id: 'market', make: 'market', after: () => ['tea', 'loom'] },
  { id: 'gate', make: 'gate', name: '마을 문 세우기', after: () => ['lamp', 'town 2'] },
  { id: 'wonder', name: '나라의 명소 짓기', why: '마을의 부탁을 들어주면 설계도를 줘요. 다 지으면 온 세상이 덕을 봐요', wonder: true, after: () => ['town 2', 'help'], done: ({ wonders }) => wonders > 0 },
  { id: 'trust', name: '마을 하나를 통째로 맡기', why: '바라던 명소를 세워주면 마을을 맡겨요. 헌 집을 허물고 마음대로 다시 지어요', trust: true, after: () => ['wonder'], done: ({ trusts }) => trusts > 0 },
  { id: 'rebuild', name: '맡은 마을에 새집 짓기', why: '마을을 잘 지을수록 모닥불에 특산물이 더 쌓여요', rebuild: true, after: () => ['trust'], done: ({ rebuilt }) => rebuilt },
  { id: 'bath', make: 'bath', after: () => ['tea', 'town 2'] },
  { id: 'play', make: 'play', after: () => ['market', 'town 2'] },
  growTodo('plaza', '모닥불 자리에 돌 광장 깔기', 'hearth', 1, () => ['trust', 'loom']),
  growTodo('farm', '목장을 큰 목장으로 키우기', 'ranch', 1, () => ['herd', 'town 2']),
  growTodo('deep', '광산을 더 깊이 파기', 'pit', 1, () => ['pit', 'town 2']),
  growTodo('smithy', '대장간을 철공소로 키우기', 'forge', 1, () => ['forge', 'town 2']),
  { id: 'digger', make: 'digger', after: () => ['smithy'] },
  { id: 'cement', make: 'cement', after: () => ['smithy', 'quarry', 'well'] },
  { id: 'garage', make: 'garage', after: () => ['smithy', 'depot'] },
  { id: 'street', name: '차고 둘을 차도로 잇기', why: '이쪽 창고의 물건을 저쪽 창고로 보낼 수 있어요', join: 'street', after: () => ['garage'], done: ({ garages, hauling }) => garages > 1 || hauling },
  { id: 'send', name: '차고에서 보낼 물건 고르기', why: '필요한 곳에 필요한 물건이 알아서 쌓여요', join: 'send', after: () => ['street'], done: ({ sending }) => sending },
  { id: 'stop', make: 'stop', after: () => ['smithy', 'town 1'] },
  { id: 'busline', name: '정류장끼리 차도로 잇기', why: '집이 멀어도 버스를 타고 일하러 가요', join: 'bus', after: () => ['stop'], done: ({ stops }) => stops > 1 },
  growTodo('bus', '버스 들이기', 'stop', 1, () => ['busline']),
  growTodo('trucks', '짐차 한 대 더 들이기', 'garage', 1, () => ['street']),
  { id: 'avenue', name: '짐차 다니는 길 4차선으로 넓히기', why: '길이 넓을수록 짐차가 더 많이 날라요', widen: true, after: () => ['trucks'], done: ({ wide }) => wide },
  { id: 'raft', make: 'raft', after: () => ['cabin'] },
  { id: 'sail', make: 'sail', after: () => ['raft'] },
  { id: 'harbor', make: 'harbor', after: () => ['sail', 'depot', 'town 1'] },
  { id: 'port', name: '바다 건너에 항구 하나 더 짓기', why: '항구끼리는 배를 타고 금방 가고, 짐도 서로 보내요', join: 'port', after: () => ['harbor'], done: ({ ports }) => ports > 1 },
  growTodo('dock', '항구를 큰 항구로 키우기', 'harbor', 1, () => ['port', 'smithy']),
  ...NEAR_HOMES.flatMap((home) => planTodos(home, (now) => ['help', ...(home === now.home ? [] : ['raft'])])),
  { id: 'balloon', make: 'balloon', after: () => ['raft', 'help'] },
  { id: 'steeds', name: '다른 고장의 말 길들이기', why: '고장마다 말의 털빛과 빠르기가 달라요', site: 'saddle', after: () => ['stable', 'sail'], done: ({ steeds }) => steeds > 1 },
  { id: 'ship', name: '큰 범선 설계도 받기', why: '세 나라 마을을 두 번씩 도우면 줘요', help: NEAR_HOMES, after: () => ['sail'], done: ({ ship }) => ship },
  { id: 'galleon', make: 'galleon', after: () => ['ship'] },
  stageTodo(3, () => ['town 2']),
  growTodo('stud', '마구간을 큰 마구간으로 키우기', 'stable', 1, () => ['steeds']),
  growTodo('factory', '철공소를 공장으로 키우기', 'forge', 2, () => ['smithy']),
  { id: 'car', make: 'car', after: () => ['factory'] },
  growTodo('flat', '집을 아파트로 키우기', 'home', 3, () => ['factory', 'floor', 'cement']),
  growTodo('watertower', '우물을 급수탑으로 키우기', 'well', 2, () => ['pump', 'factory', 'cement']),
  growTodo('fountain', '광장에 분수 놓기', 'hearth', 2, () => ['plaza', 'factory', 'cement']),
  growTodo('warehouse', '창고를 물류 창고로 키우기', 'depot', 2, () => ['barn', 'factory', 'cement']),
  { id: 'station', make: 'station', after: () => ['factory', 'pit'] },
  { id: 'rail', name: '두 역을 기찻길로 잇기', why: '아무리 멀어도 재료가 오가요', join: 'rail', after: () => ['station'], done: ({ stations }) => stations > 1 },
  growTodo('train', '기관차 들이기', 'station', 1, () => ['rail']),
  growTodo('wagons', '기차에 화차 더 달기', 'station', 2, () => ['train']),
  { id: 'dynamo', make: 'dynamo', after: () => ['factory', 'pit', 'cement'] },
  growTodo('steam', '광산에 증기 기관 들이기', 'pit', 2, () => ['deep', 'factory', 'cement']),
  growTodo('woodworks', '제재소에 기계 들이기', 'lumber', 2, () => ['sawmill', 'factory', 'cement', 'pit']),
  growTodo('stoneworks', '채석장에 돌 깨는 기계 들이기', 'quarry', 2, () => ['cliff', 'factory', 'cement', 'pit']),
  growTodo('spinning', '방직소를 방직 공장으로 키우기', 'loom', 2, () => ['weavery', 'factory', 'cement', 'pit']),
  growTodo('kiln', '시멘트 공장 크게 키우기', 'cement', 1, () => ['cement', 'factory', 'pit']),
  growTodo('redpit', '철광산을 더 깊이 파기', 'ironmine', 1, () => ['ironmine', 'town 2']),
  { id: 'derrick', make: 'derrick', name: '석유 시추탑 세우기', after: () => ['factory', 'cement'] },
  growTodo('oilpower', '발전소를 석유 발전소로 키우기', 'dynamo', 1, () => ['dynamo', 'derrick']),
  growTodo('oilfield', '시추탑을 유전으로 키우기', 'derrick', 1, () => ['derrick']),
  growTodo('cargo', '항구를 화물 항구로 키우기', 'harbor', 2, () => ['dock', 'factory', 'cement', 'derrick']),
  growTodo('shovel', '철광산에 증기 삽 들이기', 'ironmine', 2, () => ['redpit', 'derrick']),
  stageTodo(4, () => ['town 3', 'flat']),
  { id: 'bell', make: 'bell', name: '종탑 세우기', after: () => ['pit', 'town 2'] },
  { id: 'lion', make: 'lion', name: '옥 사자상 세우기', after: () => ['pit', 'town 2'] },
  { id: 'goldaxe', make: 'goldaxe', after: () => ['ironaxe', 'pit', 'town 2'] },
  { id: 'gempick', make: 'gempick', after: () => ['ironpick', 'pit', 'town 2'] },
  { id: 'helipad', make: 'helipad', after: () => ['factory', 'cement'], done: ({ made }) => made('helipad') || made('heli') },
  ...['몸통 조립하기', '엔진 달기', '날개 달기'].map((name, i) => ({ ...growTodo(`heli ${i + 1}`, `헬리콥터 ${name}`, 'helipad', i + 1, () => [i ? `heli ${i}` : 'helipad']), done: ({ tiers, made }) => made('heli') || tiers.helipad > i })),
  { id: 'airport', make: 'airport', after: () => ['factory', 'cement', 'town 2'] },
  { id: 'flight', name: '먼 나라에 비행장 하나 더 짓기', why: '아무리 먼 나라도 금방이고, 짐도 서로 보내요', join: 'flight', after: () => ['airport'], done: ({ airports }) => airports > 1 },
  growTodo('terminal', '비행장을 공항으로 키우기', 'airport', 1, () => ['flight']),
  growTodo('jets', '공항을 국제공항으로 키우기', 'airport', 2, () => ['terminal', 'derrick']),
  ...FAR_HOMES.flatMap((home) => planTodos(home, () => [home === '우즈베키스탄' ? 'balloon' : 'galleon'])),
];
// 끝없이 이어지는 일. steps: 다음 목표 수, count(지금): 지금까지 한 수
const ENDLESS = [
  { id: 'houses', steps: [3, 5, 8, 12, 16, 20, 30, 40, 60], count: ({ houses }) => houses, name: (n) => `집 ${n}채 짓기`, why: '멀리서도 보이는 내 마을을 만들어요', after: 'cabin' },
  { id: 'folks', steps: [2, 3, 5, 8, 12, 16, 20, 30, 40, 60], count: ({ folks }) => folks, name: (n) => `이웃 ${n}명과 살기`, why: '집과 일터가 있으면 계속 모여들어요', after: 'folk' },
  { id: 'trees', steps: [3, 10, 20, 40, 70, 100, 150, 200, 300], count: ({ trees }) => trees, name: (n) => `나무 ${n}그루 심기`, why: '베어낸 자리에 숲을 돌려줘요', after: 'axe' },
  { id: 'charms', steps: [3, 5, 8, 11], count: ({ charms }) => charms, name: (n) => `꾸미기 ${n}가지 해보기`, why: '여러 가지로 꾸밀수록 이웃이 신나서 더 모아요', after: 'lamp' },
  { id: 'dresses', steps: [2, 3, 5, 8, 12, 15], count: ({ dresses }) => dresses, name: (n) => `${n}개 나라의 모습으로 짓기`, why: '가본 나라의 모습은 어디서나 지을 수 있어요', after: 'cabin' },
  { id: 'breeds', steps: [2, 3, 5, 8, 12, 16, 20, 25], count: ({ breeds }) => breeds, name: (n) => `가축 ${n}종 기르기`, why: '고장마다 이름난 소와 돼지가 달라요', after: 'herd' },
  { id: 'peaks', steps: [2, 3, 5, 8, 12, 16, 20, 24], count: ({ peaks }) => peaks, climb: true, name: (n) => `이름난 산 ${n}곳 오르기`, why: '깃발마다 이웃이 재료를 더 모아요', after: 'peak' },
  { id: 'ores', steps: [2, 3, 4, 5, 6, 7], count: ({ ores }) => ores, dig: true, name: (n) => `산에서 ${n}가지 캐기`, why: '석탄, 소금, 구리, 은, 금, 옥, 보석이 있어요', after: 'pit' },
  { id: 'lodes', steps: [2, 3, 5, 7, 10, 13, 16, 20, 25, 30], count: ({ lodes }) => lodes, name: (n) => `광산 ${n}곳 열기`, why: '땅속의 것에는 끝이 있어요. 다 캐기 전에 다음 산을 열어둬요', after: 'pit' },
  { id: 'oils', steps: [2, 3, 4, 5, 7, 9], count: ({ oils }) => oils, name: (n) => `이름난 유전 ${n}곳에 시추탑 세우기`, why: '중동에서는 석유가 두 배로 나와요', after: 'derrick' },
  { id: 'pads', steps: [2, 3, 5, 8], count: ({ pads }) => pads, name: (n) => `헬기장 ${n}곳 잇기`, why: '헬기장마다 내릴 수 있고 창고도 함께 써요', after: 'heli 3' },
  { id: 'stations', steps: [3, 4, 5, 6, 8], count: ({ stations }) => stations, name: (n) => `기차역 ${n}곳 잇기`, why: '이어진 역에서는 창고도 함께 써요', after: 'train' },
  { id: 'ports', steps: [3, 4, 5, 7, 10], count: ({ ports }) => ports, name: (n) => `항구 ${n}곳 잇기`, why: '뱃길이 닿는 나라가 늘수록 세상이 가까워져요', after: 'port' },
  { id: 'airports', steps: [3, 4, 5, 7, 10, 13], count: ({ airports }) => airports, name: (n) => `공항 ${n}곳 잇기`, why: '하늘에는 국경도 신호등도 없어요', after: 'flight' },
  { id: 'stops', steps: [3, 4, 5, 6, 8, 10], count: ({ stops }) => stops, name: (n) => `버스 정류장 ${n}곳 잇기`, why: '노선이 길어질수록 이웃이 다닐 일터도 많아져요', after: 'bus' },
  { id: 'cozies', steps: [2, 4, 8, 12, 16, 24, 32, 48], count: ({ cozy }) => cozy, name: (n) => `포근한 동네에 이웃 ${n}명 살기`, why: '편의시설과 꾸미기가 여러 가지일수록 재료를 더 모아요', after: 'cozy' },
  { id: 'trusts', steps: [2, 3, 5, 8, 11], count: ({ trusts }) => trusts, trust: true, name: (n) => `마을 ${n}곳 맡기`, why: '나라마다 다른 특산물이 저절로 모여요', after: 'trust' },
  { id: 'wonders', steps: [2, 3, 5, 8, 11, 15, 18, 21], count: ({ wonders }) => wonders, wonder: true, name: (n) => `나라의 명소 ${n}곳 짓기`, why: '명소마다 다른 재료가 더 많이 모여요', after: 'wonder' },
  { id: 'lands', steps: [2, 4, 7, 10, 13, 15], count: ({ lands }) => lands, name: (n) => `나라 ${n}곳 가보기`, why: '나라마다 다른 재료가 나요', after: 'cabin' },
];

// 지금 할 수 있는 일을 앞의 것부터 돌려준다. { open 할 수 있는 일 모두, short 펼쳤을 때 보여줄 것, finished(이름) 끝난 일인지 }
// 이어지는 일은 이름에 목표 수가 붙는다: 'trees 10'
function todosOf(now) {
  const done = Object.fromEntries(TODOS.map((todo) => [todo.id, todo.done ? todo.done(now) : now.made(todo.make)]));
  const chain = TODOS.filter((todo) => !done[todo.id] && (todo.after?.(now) || []).every((id) => done[id]))
    .map((todo) => ({ ...todo, name: todo.name || `${RECIPES[todo.make].name} ${['work', 'home', 'place'].includes(RECIPES[todo.make].group) ? '짓기' : '만들기'}`, why: todo.why || RECIPES[todo.make].effect }));
  const more = ENDLESS.filter(({ after }) => done[after]).map((todo) => {
    const many = todo.count(now);
    const goal = todo.steps.find((n) => n > many);
    return { ...todo, kind: todo.id, id: `${todo.id} ${goal}`, name: goal && todo.name(goal), many, goal };
  }).filter(({ goal }) => goal).sort((a, b) => b.many / b.goal - a.many / a.goal);
  return {
    open: [...chain, ...more],
    short: [...chain.slice(0, TODO_SHOWN - Math.min(more.length, 1)), ...more].slice(0, TODO_SHOWN),
    finished(id) {
      const [kind, goal] = id.split(' ');
      const endless = ENDLESS.find((todo) => todo.id === kind);
      return endless ? endless.count(now) >= Number(goal) : Boolean(done[id]);
    },
  };
}
