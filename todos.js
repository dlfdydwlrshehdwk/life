// 다음 할 일: 지금 해볼 만한 일을 골라 왼쪽 위에 보여준다.
// 여기에는 무엇을 어떤 순서로 보여줄지만 있다. 재료를 어디서 구하고 어디로 가야 하는지는 life.js의 '다음 할 일'에서 정한다.

const TODO_SHOWN = 5; // 펼쳤을 때 보여주는 일의 수

// 앞에 적은 것일수록 먼저 권한다.
// make: 만들면 끝나는 일(RECIPES의 이름), name: 할 일(make면 없어도 된다), why: 하면 좋은 점, after: 먼저 끝나야 하는 일, done(지금): 끝났는지
// beside: 이웃을 부르려면 일터 가까이에 지어야 하는 집, folk: 이웃을 기다리는 일, wish: 들어줄 이웃의 소원(town.js의 WISHES), stage: 키울 마을의 단계(town.js의 STAGES)
// grow: 키울 건물(making.js의 GROWS), tier: 몇 번째까지 키울지
// lure: 목장에 동물을 데려오는 일, climb: 이름난 산에 오르는 일, dig: 아직 안 캔 것이 나는 산맥에 광산을 짓는 일
// help: 부탁을 들어줄 마을의 나라들(''이면 아무 마을이나), site: 찾아갈 곳(life.js의 sites)
// 지금(now): { home 태어난 나라, made(이름) 만들었거나 지었는지, horse 말이 있는지, houses 지은 집, folks 이사 온 이웃, glad 소원마다 이뤄진 이웃 수, stage 마을을 키운 단계, tiers 집과 대장간, 목장, 마구간을 가장 많이 키운 횟수 { home, forge, ranch, stable }, herd 한 목장에 가장 많이 있는 동물 수, breeds 목장에 있는 가축의 종류, steeds 가진 말의 종류, trees 심은 나무, lands 가본 나라, helps 들어준 부탁, ship 큰 범선 설계도를 다 모았는지, plans 가진 설계도, peaks 깃발을 꽂은 산 }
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
  { id: 'lumber', make: 'lumber', after: () => ['cabin'] },
  { id: 'room', make: 'cabin', name: '이웃이 살 집 짓기', why: '일터 가까이에 빈집이 있으면 이웃이 와요', beside: true, after: () => ['lumber'], done: ({ houses, folks }) => houses > 1 || folks > 0 },
  { id: 'folk', name: '이웃 맞이하기', why: '이웃은 일터에서 재료를 모아줘요', folk: true, after: () => ['room'], done: ({ folks }) => folks > 0 },
  { id: 'depot', make: 'depot', after: () => ['folk'] },
  { id: 'well', name: '이웃 집 가까이에 우물 짓기', why: '소원을 들어주면 재료를 더 많이 모아요', wish: 'well', after: () => ['folk'], done: ({ glad }) => glad.well > 0 },
  { id: 'flowers', name: '이웃 집 앞에 꽃밭 가꾸기', why: '소원을 들어주면 재료를 더 많이 모아요', wish: 'flowers', after: () => ['folk'], done: ({ glad }) => glad.flowers > 0 },
  { id: 'road', name: '집에서 일터까지 길 깔기', why: '길 위에서는 이웃도 나도 빨라져요', wish: 'road', after: () => ['folk'], done: ({ glad }) => glad.road > 0 },
  stageTodo(1, () => ['depot', 'well', 'flowers', 'road']),
  growTodo('floor', '집에 한 층 올리기', 'home', 1, () => ['town 1']),
  // 일본에서는 바다를 건너야 철산에 갈 수 있다.
  { id: 'forge', make: 'forge', after: ({ home }) => ['pick', 'cabin', ...(home === '일본' ? ['raft'] : [])], done: ({ made }) => made('forge') || Object.keys(RECIPES).every((id) => RECIPES[id].at !== 'forge' || made(id)) },
  { id: 'ironpick', make: 'ironpick', after: () => ['forge'] },
  { id: 'ironaxe', make: 'ironaxe', after: () => ['forge'] },
  { id: 'quarry', make: 'quarry', after: () => ['folk'] },
  { id: 'loom', make: 'loom', after: () => ['folk'] },
  { id: 'pit', make: 'pit', why: '산맥마다 나는 것이 달라요. 이웃이 캐서 쌓아둬요', after: () => ['pick', 'folk', 'quarry'] },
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
  stageTodo(2, () => ['town 1', 'quarry', 'loom']),
  growTodo('farm', '목장을 큰 목장으로 키우기', 'ranch', 1, () => ['herd', 'town 2']),
  growTodo('deep', '광산을 더 깊이 파기', 'pit', 1, () => ['pit', 'town 2']),
  growTodo('smithy', '대장간을 철공소로 키우기', 'forge', 1, () => ['forge', 'town 2']),
  { id: 'raft', make: 'raft', after: () => ['cabin'] },
  { id: 'sail', make: 'sail', after: () => ['raft'] },
  ...NEAR_HOMES.flatMap((home) => planTodos(home, (now) => ['help', ...(home === now.home ? [] : ['raft'])])),
  { id: 'balloon', make: 'balloon', after: () => ['raft', 'help'] },
  { id: 'steeds', name: '다른 초원의 말 길들이기', why: '초원마다 말의 털빛과 빠르기가 달라요', site: 'saddle', after: () => ['stable', 'sail'], done: ({ steeds }) => steeds > 1 },
  { id: 'ship', name: '큰 범선 설계도 받기', why: '세 나라 마을을 두 번씩 도우면 줘요', help: NEAR_HOMES, after: () => ['sail'], done: ({ ship }) => ship },
  { id: 'galleon', make: 'galleon', after: () => ['ship'] },
  stageTodo(3, () => ['town 2']),
  growTodo('stud', '마구간을 큰 마구간으로 키우기', 'stable', 1, () => ['steeds']),
  growTodo('factory', '철공소를 공장으로 키우기', 'forge', 2, () => ['smithy']),
  growTodo('flat', '집을 아파트로 키우기', 'home', 3, () => ['factory', 'floor']),
  { id: 'dynamo', make: 'dynamo', after: () => ['factory', 'pit'] },
  growTodo('steam', '광산에 증기 기관 들이기', 'pit', 2, () => ['deep', 'factory']),
  stageTodo(4, () => ['town 3', 'flat']),
  { id: 'bell', make: 'bell', name: '종탑 세우기', after: () => ['pit', 'town 2'] },
  { id: 'lion', make: 'lion', name: '옥 사자상 세우기', after: () => ['pit', 'town 2'] },
  { id: 'goldaxe', make: 'goldaxe', after: () => ['ironaxe', 'pit', 'town 2'] },
  { id: 'gempick', make: 'gempick', after: () => ['ironpick', 'pit', 'town 2'] },
  { id: 'helipad', make: 'helipad', after: () => ['factory'], done: ({ made }) => made('helipad') || made('heli') },
  ...['몸통 조립하기', '엔진 달기', '날개 달기'].map((name, i) => ({ ...growTodo(`heli ${i + 1}`, `헬리콥터 ${name}`, 'helipad', i + 1, () => [i ? `heli ${i}` : 'helipad']), done: ({ tiers, made }) => made('heli') || tiers.helipad > i })),
  ...FAR_HOMES.flatMap((home) => planTodos(home, () => [home === '우즈베키스탄' ? 'balloon' : 'galleon'])),
];
// 끝없이 이어지는 일. steps: 다음 목표 수, count(지금): 지금까지 한 수
const ENDLESS = [
  { id: 'houses', steps: [3, 5, 8, 12, 16, 20, 30, 40, 60], count: ({ houses }) => houses, name: (n) => `집 ${n}채 짓기`, why: '멀리서도 보이는 내 마을을 만들어요', after: 'cabin' },
  { id: 'folks', steps: [2, 3, 5, 8, 12, 16, 20, 30, 40, 60], count: ({ folks }) => folks, name: (n) => `이웃 ${n}명과 살기`, why: '집과 일터가 있으면 계속 모여들어요', after: 'folk' },
  { id: 'trees', steps: [3, 10, 20, 40, 70, 100, 150, 200, 300], count: ({ trees }) => trees, name: (n) => `나무 ${n}그루 심기`, why: '베어낸 자리에 숲을 돌려줘요', after: 'axe' },
  { id: 'breeds', steps: [2, 3, 5, 8, 12, 16, 20, 25], count: ({ breeds }) => breeds, name: (n) => `가축 ${n}종 기르기`, why: '고장마다 이름난 소와 돼지가 달라요', after: 'herd' },
  { id: 'peaks', steps: [2, 3, 5, 8, 12, 16, 20, 24], count: ({ peaks }) => peaks, climb: true, name: (n) => `이름난 산 ${n}곳 오르기`, why: '깃발마다 이웃이 재료를 더 모아요', after: 'peak' },
  { id: 'ores', steps: [2, 3, 4, 5, 6, 7], count: ({ ores }) => ores, dig: true, name: (n) => `산에서 ${n}가지 캐기`, why: '석탄, 소금, 구리, 은, 금, 옥, 보석이 있어요', after: 'pit' },
  { id: 'pads', steps: [2, 3, 5, 8], count: ({ pads }) => pads, name: (n) => `헬기장 ${n}곳 잇기`, why: '헬기장이 있는 마을끼리 창고를 함께 써요', after: 'heli 3' },
  { id: 'lands', steps: [2, 4, 7, 10, 13, 15], count: ({ lands }) => lands, name: (n) => `나라 ${n}곳 가보기`, why: '나라마다 다른 재료가 나요', after: 'cabin' },
];

// 지금 할 수 있는 일을 앞의 것부터 돌려준다. { open 할 수 있는 일 모두, short 펼쳤을 때 보여줄 것, finished(이름) 끝난 일인지 }
// 이어지는 일은 이름에 목표 수가 붙는다: 'trees 10'
function todosOf(now) {
  const done = Object.fromEntries(TODOS.map((todo) => [todo.id, todo.done ? todo.done(now) : now.made(todo.make)]));
  const chain = TODOS.filter((todo) => !done[todo.id] && (todo.after?.(now) || []).every((id) => done[id]))
    .map((todo) => ({ ...todo, name: todo.name || `${RECIPES[todo.make].name} ${['work', 'home'].includes(RECIPES[todo.make].group) ? '짓기' : '만들기'}`, why: todo.why || RECIPES[todo.make].effect }));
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
