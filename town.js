// 내 마을: 이웃이 이사 오고, 일터에 재료가 쌓이고, 창고에 모인다. 우물이 가깝고 일터까지 길이 이어지면 더 빨리 쌓이고, 마을이 커지면 더 많이 쌓인다.
//
// 따로 목록을 두지 않고 homes.list에 있는 내 건물에 붙여 적는다. 저장도 건물과 같이 된다.
//   집: folks 사는 이웃들 [{ name, from 살던 마을, at 이사 온 때(달) }]   일터: stock 문 앞에 쌓인 개수, part 만들다 만 것(0~1)   창고: bag 담긴 것
// 층을 올린 집에는 이웃 여럿이 산다. 그래서 이웃은 건물이 아니라 한 집씩(mate) 센다: { house 사는 건물, folk, no, floor, up, way, kind, node }. 자리는 건물과 같다.
// 무엇이 얼마나 쌓이는지는 making.js의 RECIPES와 GROWS에 있다. yields: { item, month 한 달에 몇 개, keep 문 앞에 쌓아두는 한도 }, keeps: 창고의 칸 수
// 맡은 마을의 모닥불(rebuild.js)에는 folks가 새집을 기다리는 이웃들이다. 일터 없이 불 곁에서 지낸다.
// 이웃이 일하기 편한지(easeOf)와 마을이 얼마나 컸는지는 저장하지 않고, 지금 지어진 것을 보고 그때그때 정한다. 가장 크게 키운 단계(game.stage)만 저장한다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const TOWN = {
  near: 60 * BODY, // 집, 일터, 창고가 이만큼 가까우면 한 마을로 친다. 버스가 다니면 더 멀어도 된다(bus.js).
  wait: 1.5, // 살 집과 일터가 갖춰지고 이웃 한 집이 이사 올 때까지(달)
  hurry: 0.5, // 마을이 한 단계 커질 때마다 이사 오는 빠르기가 이만큼 는다. 작은 마을은 1.5배, 도시는 2.5배
  speed: 1.9 * BODY, // 이웃이 1초에 걷는 거리
  road: 1.3, // 길을 따라 걸으면 몇 배 빠른지
  commute: 22 * BODY, // 집이 일터에서 이보다 멀면 버스로 다니고, 버스가 없으면 밤에 일터에서 잔다. 나르는 이웃도 이 안에 있는 창고까지만 다닌다.
  see: 70 * BODY, // 이만큼 가까운 이웃만 그린다.
  handy: 0.5, // 집 가까이에 우물이 있으면, 그리고 집에서 일터까지 길이나 버스로 이어졌으면 저마다 이만큼 더 모은다. 둘 다면 두 배
  flag: 0.03, // 이름난 산에 꽂은 깃발마다 이만큼 더 모은다. 축제에서 배운 춤은 FEAST.dance(feasts.js)
  leave: 40, // 시멘트 공장이 재료를 꺼내 쓸 때 창고마다 남겨두는 개수. 집을 한 층 올릴 만큼은 남는다.
  dip: 20, // 우물에 남겨두는 물
  lion: 0.1, // 가까운 옥 사자상마다 이만큼 더 모은다.
  lions: 3, // 옥 사자상은 이만큼까지만 힘을 보탠다.
  place: 0.1, // 가까운 편의시설의 종류마다 이만큼 더 모은다.
  decor: 0.03, // 가까운 꾸미기의 종류마다 이만큼 더 모은다.
  decors: 10, // 꾸미기는 이만큼의 종류까지만 센다.
  quiet: 14 * BODY, // 시끄러운 일터(RECIPES의 loud)가 집에서 이보다 가까우면 잠을 설친다.
  homely: 20 * BODY, // 편의시설과 꾸미기가 집에서 이만큼 가까우면 그 동네의 것으로 친다.
  cozy: 0.15, // 조용한 동네에 있는 편의시설의 종류마다 거기 사는 이웃이 이만큼 더 모은다.
  trim: 0.05, // 그 동네에 있는 꾸미기의 종류마다
  coziest: 1, // 포근한 동네 덕분에 더 모으는 몫은 여기까지
  bell: 2, // 종탑이 가까우면 이웃이 몇 배 빨리 이사 오는지
  missed: 1.5, // 이만큼(달) 넘게 떠나 있다가 돌아오면 그동안 모인 것을 알려준다.
};

// 마을이 커지는 단계. folks: 이웃 수, kinds: 꾸미기를 뺀 건물의 가짓수, room: 창고의 칸이 몇 배가 되는지(크게 키운 창고일수록 많이 늘어난다), hands: 일터마다 일하는 이웃, lamps: 길에 등불이 켜지는지
// gift: 커졌을 때 좋아지는 점
const STAGES = [
  { name: '외딴집', called: '외딴집이', folks: 0, kinds: 0, room: 1, hands: 1 },
  { name: '작은 마을', called: '작은 마을이', folks: 2, kinds: 3, room: 1.25, hands: 1, gift: '창고가 조금 넓어져요' },
  { name: '마을', called: '마을이', folks: 5, kinds: 4, room: 1.5, hands: 2, lamps: true, gift: '일터마다 둘이 일하고, 길에 등불이 켜져요' },
  { name: '도시', called: '도시가', folks: 8, kinds: 6, room: 2, hands: 3, lamps: true, gift: '일터마다 셋이 일하고, 창고가 더 넓어져요' },
  { name: '대도시', called: '대도시가', folks: 20, kinds: 9, room: 2.5, hands: 4, lamps: true, gift: '일터마다 넷이 일하고, 크게 키운 창고일수록 훌쩍 넓어져요' },
  { name: '세계 도시', called: '세계 도시가', folks: 36, kinds: 15, room: 3, hands: 5, lamps: true, gift: '일터마다 다섯이 일하고, 창고가 처음의 세 배로 넓어져요. 온 세상이 이 도시를 알아요' },
];

// 이웃의 이름. 살던 마을의 나라에 맞춰 짓는다.
const NAMES = {
  대한민국: ['옥이', '돌쇠', '달래', '복동이', '분이', '만복이', '보름이', '막동이', '꽃님이', '차돌이'],
  일본: ['하나', '타로', '소라', '겐지', '유키', '사쿠라', '하루', '이치로', '나나', '켄타'],
  중국: ['메이', '웨이', '팡', '준', '란', '샤오', '밍', '리화', '타오', '진진'],
  우즈베키스탄: ['티무르', '굴리', '아지즈', '닐루', '라노', '다니요'],
  인도: ['프리야', '라지', '키란', '아누', '데브', '미라'],
  이집트: ['네페르', '하피', '누르', '오마르', '라일라', '사미'],
  프랑스: ['마리', '루이', '클로에', '엘로이', '소피', '장'],
  페루: ['마이타', '킬랴', '이낙', '수마', '와이라', '아마루'],
  러시아: ['이반', '나타샤', '미샤', '올가', '사샤', '안나'],
  미국: ['에밀리', '벤', '올리비아', '톰', '루시', '헨리'],
  호주: ['마틸다', '노아', '미아', '레오', '이슬라', '핀'],
};

// 눈에 보이게 쌓이는 것. HOME_SIZE의 pile 자리마다 하나씩 놓는다.
const PILE_MODELS = {
  wood: (kit) => kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.95, 7).rotateX(Math.PI / 2), (x, y, z) => (Math.abs(z) > 0.46 ? '#e0bd86' : '#a9763f')),
  stone(kit) {
    kit.box(0.42, 0.29, 0.36, 0, 0, 0, '#a5a6a5');
    kit.box(0.4, 0.02, 0.34, 0, 0.28, 0, '#cfccc2');
  },
  cloth(kit) {
    kit.add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 10).rotateZ(Math.PI / 2), (x) => (Math.abs(x) > 0.24 ? '#f7f0de' : (Math.abs(x) < 0.05 && '#f0c65c') || '#c8443a'));
  },
  // 개어서 끈으로 묶은 가죽
  hide(kit) {
    kit.box(0.4, 0.075, 0.3, 0, 0, 0, '#b5793f');
    kit.box(0.36, 0.02, 0.26, 0, 0.072, 0, '#d6a567');
    [-0.09, 0.09].forEach((x) => kit.box(0.03, 0.095, 0.31, x, 0, 0, '#f0e2c0'));
  },
  // 엇갈려 쌓은 벽돌 한 묶음
  brick(kit) {
    [0, 0.085, 0.17].forEach((y, i) => [-0.09, 0.09].forEach((at) => {
      if (i % 2) kit.box(0.16, 0.075, 0.34, at, y, 0, '#a84a34');
      else kit.box(0.34, 0.075, 0.16, 0, y, at, '#c2633f');
    }));
  },
  crate(kit) {
    kit.box(0.4, 0.36, 0.4, 0, 0.01, 0, '#b98449');
    [-0.19, 0.19].forEach((x) => [-0.19, 0.19].forEach((z) => kit.box(0.06, 0.39, 0.06, x, 0, z, '#6b4c34')));
    [0, 0.34].forEach((y) => [-0.2, 0.2].forEach((z) => kit.box(0.36, 0.05, 0.03, 0, y, z, '#8a5c34')));
    kit.box(0.34, 0.02, 0.34, 0, 0.36, 0, '#dcc79a');
  },
  ...ORE_PILES, // 광산에서 캔 것(mines.js)
  ...WORK_PILES, // 시멘트, 석유, 철광석(works.js)
  ...GIFT_PILES, // 모닥불에 모이는 특산물(rebuild.js)
  ...CROP_PILES, // 밭에서 거둔 것(crops.js)
};

// 돌려주는 것: { mates() 이웃들(한 집씩), matesIn(건물) 그 건물에 사는 이웃들, works() 재료가 쌓이는 일터와 우물, jobs() 이웃이 일하는 일터들, depots() 창고들, start(지금 달), grow(지금 달, 내가 마을 곁에 있는지), update, … }
// onMove(이웃): 이웃이 이사 왔을 때, onHouse(이웃들): 모닥불 곁에서 기다리던 이웃들이 새집에 들어갔을 때, onStrike(일터, 자리, 사람 자리): 이웃이 한 번 두드릴 때
// onStage(단계): 마을이 커졌을 때, onBack(모인 것, 태어난 새끼들): 오래 떠나 있다가 돌아왔을 때, onBorn(목장, 새끼, 바로 알릴지): 새끼가 태어났을 때, onRipe(밭): 밭이 다 익었을 때, onSold(가게, 돈): 가게에서 물건을 팔았을 때
function buildTown({ scene, mergeGeometries, uniforms, rains, heightAt, nature, homes, roads, haul, packs, harbors, airports, bus, villages, lodes, game, onMove, onHouse, onStrike, onStage, onBack, onBorn, onLow, onRipe, onSold }) {
  const gap = (a, b) => a.up.distanceTo(b.up) * RADIUS;
  // 한 번 고른 것을 기억해둔다. 건물이 그대로면 다시 고르지 않는다. routes: 일터마다 모은 것이 가는 창고들, shares: 창고마다 나눈 칸, nears: 물어본 것마다 건물 → 답(nearTo, 편의시설, 포근한 정도). routes와 shares는 길이 바뀔 수 있어서 1초에 네 번 비운다.
  const kept = { news: -1, all: [], picks: new Map(), nears: new Map(), routes: new Map(), shares: new Map() };
  function keepNow() {
    if (kept.news !== homes.news()) Object.assign(kept, { news: homes.news(), all: homes.list.filter(({ mine: own, built }) => own && built === 1).sort((a, b) => a.no - b.no), picks: new Map(), nears: new Map(), routes: new Map(), shares: new Map() });
    return kept;
  }
  const mine = (fits) => keepNow().all.filter((item) => fits(RECIPES[item.kind], item));
  // 건물이 그대로면 답도 그대로인 것만 이걸로 고른다.
  function pickOnce(name, fits) {
    const { picks } = keepNow();
    if (!picks.has(name)) picks.set(name, mine(fits));
    return picks.get(name);
  }
  const houses = () => pickOnce('houses', ({ group }) => group === 'home');
  // 그 건물에 사는 이웃들. 하는 일과 걷는 자리를 붙여두므로 한 번 만든 것을 계속 쓴다.
  function matesIn(house) {
    const list = (house.mates ||= []); // 집을 옮기면 새로 만든다.
    (house.folks || []).forEach((folk, floor) => { list[floor] ||= { house, folk, floor, no: house.no + floor * 1000, up: house.up, way: house.way, kind: house.kind, node: house.node }; });
    return list;
  }
  const mates = () => houses().flatMap(matesIn);
  const hearths = () => pickOnce('hearths', (_, { seat }) => seat); // 맡은 마을의 모닥불들
  const campers = () => hearths().flatMap(matesIn); // 모닥불 곁에서 새집을 기다리는 이웃들
  const jobs = () => works().filter((item) => !item.dry && !item.off && !yieldsOf(item).alone && (!yieldsOf(item).herd || item.herd?.length)); // 이웃이 일하는 곳. 빈 목장에는 돌볼 것이 없고, 다 캔 광산(dry)에는 캘 것이 없고, 꺼둔 곳(off)의 일손은 다른 일터로 간다.
  const depots = () => pickOnce('depots', ({ keeps }) => keeps);
  const works = () => pickOnce('works', (_, item) => yieldsOf(item));
  const callers = () => pickOnce('callers', ({ group, keeps, yields, pad, power, trucks, rail, cooks, bus: stops }) => group === 'work' && !keeps && !pad && !power && !trucks && !rail && !cooks && !stops && !yields?.alone); // 이웃을 부르는 곳. 대장간도 들어간다.
  const plants = () => pickOnce('plants', ({ power }) => power); // 발전소들
  const helpers = () => pickOnce('helpers', (_, item) => stepOf(item)?.quick); // 일을 빠르게 해주는 철공소와 공장
  const stables = () => pickOnce('stables', (_, item) => stallsIn(item));
  const lions = () => pickOnce('lions', (_, { kind }) => kind === 'lion');
  const bells = () => pickOnce('bells', (_, { kind }) => kind === 'bell');
  const wells = () => pickOnce('wells', (_, { kind }) => kind === 'well');
  const louds = () => pickOnce('louds', ({ loud }) => loud);
  // 다 지은 나라의 명소들. 어디에 있든 온 세상을 돕는다(wonders.js). what: 무엇을 돕는지(WONDERS의 gain)
  const wonders = () => pickOnce('wonders', (_, item) => isWonder(item));
  const blessed = (what) => wonders().some(({ kind }) => WONDERS[kind].gain.includes(what));
  // 여러 단계로 나눠 짓는 명소는 지은 만큼만 돕는다. most: 다 지었을 때의 배수
  const parts = () => pickOnce('parts', (_, { kind }) => WONDERS[kind]?.stages);
  const blessBy = (what, most) => 1 + (most - 1) * (blessed(what) ? 1 : Math.max(0, ...parts().filter(({ kind }) => WONDERS[kind].gain.includes(what)).map(({ kind, tier = 0 }) => tier / WONDERS[kind].stages.length)));
  const blessOf = (item) => blessBy(item, WONDER.more);
  const spots = { place: () => pickOnce('places', ({ group, cooks, sells }, item) => group === 'place' || cooks || sells || (isWonder(item) && !isGrand(item))), decor: () => pickOnce('decors', ({ group, bore }) => group === 'decor' && !bore) };
  // 그 건물을 두고 한 번 셈한 것을 기억해둔다. 건물이 그대로면 답도 그대로인 것만 이걸로 센다. key: 무엇을 셈한 것인지
  function keepBy(key, place, make) {
    const { nears } = keepNow();
    if (!nears.has(key)) nears.set(key, new Map());
    const found = nears.get(key);
    if (!found.has(place)) found.set(place, make());
    return found.get(place);
  }
  // 고른 것(pick: plants처럼 pickOnce로 만든 것) 가운데 그 건물 가까이에 있는 것들. 건물이 그대로면 다시 찾지 않는다.
  // 어느 건물이 가까운지만 기억한다. 말의 수나 석탄처럼 저절로 바뀌는 것은 받아서 그때그때 읽는다. 받은 목록은 고치지 않는다.
  const nearTo = (pick, place) => keepBy(pick, place, () => pick().filter((item) => gap(item, place) < TOWN.near));
  const boxOf = (depot) => ({ things: (depot.bag ||= emptyBag()), size: Math.round(keepsIn(depot) * STAGES[stageBy(depot)].room * blessBy('keep', WONDER.keep)) });
  // 그 일터가 모은 것을 넣고 쓸 것을 꺼내는 창고들. 멀어도 기차가 다니면 된다. 꺼둔 창고는 뺀다.
  const reaches = (item, depot) => gap(depot, item) < TOWN.near || haul.joined(item, depot);
  function depotsBy(item) {
    const { routes } = keepNow();
    if (!routes.has(item)) routes.set(item, depots().filter((depot) => reaches(item, depot)).sort((a, b) => gap(a, item) - gap(b, item)));
    return routes.get(item).filter(({ off }) => !off);
  }
  const takenBy = (work) => depotsBy(work).some((depot) => takesIn(depot, yieldsOf(work).item)); // 그 일터에서 모은 것을 받아주는 창고가 있는지

  // 그 집에서 그 일터로 다닐 수 있는지. 가까우면 걸어서, 멀면 버스로
  const commutes = (house, work) => gap(house, work) < TOWN.near || Boolean(bus.trip(house, work));

  // 이웃이 들어올 집. 이웃이 사는 집의 빈 층부터, 그다음은 새로 지은 빈집부터 채운다. 마지막 한 자리는 언제나 내 집으로 남긴다.
  const spareIn = (house) => Math.max(roomsOf(house) - (house.folks || []).length, 0);
  function vacancy() {
    const open = houses().filter(spareIn).reverse();
    const near = callers();
    if (open.reduce((sum, house) => sum + spareIn(house), 0) < 2) return undefined;
    return [...open.filter(({ folks }) => folks?.length), ...open.filter(({ folks }) => !folks?.length)].find((house) => near.some((work) => commutes(house, work)));
  }
  // 그 나라의 이름 하나. 이름이 겹치면 다른 이름으로, 모두 겹치면 앞에 '작은'이나 '큰'을 붙인다. taken: 벌써 쓰는 이름들
  function nameFrom(home, seed, taken) {
    const names = NAMES[home];
    const first = Math.floor(scatter(seed + 0.7) * names.length);
    const turns = names.map((_, i) => names[(first + i) % names.length]);
    return ['', '작은 ', '큰 '].flatMap((front) => turns.map((each) => front + each)).find((each) => !taken.includes(each)) || names[first];
  }
  const namesNow = () => [...mates(), ...campers()].map(({ folk }) => folk.name);
  // 이웃을 그 집으로 들인다. was: 그 이웃이 있던 데(mate). 서 있던 자리에서 새집까지 걸어간다.
  function settleIn(house, folk, was) {
    (house.folks ||= []).push(folk);
    const mate = matesIn(house)[house.folks.length - 1];
    if (!was?.walk?.node) return mate;
    mate.walk = Object.assign(was.walk, { yard: null, checked: -9, to: '', path: [], leg: false, aboard: null });
    mate.walk.node.mate = mate;
    return mate;
  }
  // 허무는 집의 이웃이 기다릴 모닥불. 가까이에 맡은 마을이 없으면 undefined
  const campBy = (house) => hearths().filter((hearth) => gap(hearth, house) < TOWN.near).sort((a, b) => gap(a, house) - gap(b, house))[0];
  function camp(house) {
    const hearth = campBy(house);
    if (!hearth) return;
    matesIn(house).forEach((was) => settleIn(hearth, was.folk, was));
    house.folks = [];
  }
  // 도와준 마을에서 온다. 아직 도운 마을이 없으면 가장 가까운 마을에서
  function settler(house) {
    const seed = house.no + (house.folks || []).length * 37;
    const known = villages.list.filter(({ id }) => game.villages[id]);
    const from = known.length ? known[Math.floor(scatter(seed + 0.3) * known.length)] : villages.list.reduce((a, b) => (gap(b, house) < gap(a, house) ? b : a));
    return { name: nameFrom(from.home, seed, namesNow()), from: from.id, at: +game.coming.toFixed(2) };
  }

  // 그 집 이웃이 일하기 편한지 { well 우물이 가까운지, road 일터까지 길이나 버스로 이어졌는지 }
  const easeBy = (house) => ({ well: nearTo(wells, house).length > 0, road: roads.list.length > 0 && callers().some((work) => (gap(work, house) < TOWN.near && roads.linked(house, work)) || bus.trip(house, work)) });
  const easeOf = (house) => eases.get(house) || { well: false, road: false };
  const handyOf = (house) => TOWN.handy * (Number(easeOf(house).well) + Number(easeOf(house).road)); // 그 덕분에 더 모으는 몫
  // 집이 얼마나 포근한지 { quiet 시끄러운 일터가 가까이에 없는지, fun 동네에 있는 편의시설의 가짓수, more 그래서 거기 사는 이웃이 더 모으는 몫 }
  const cozyOf = (house) => keepBy('cozy', house, () => {
    const kinds = (list) => new Set(list.filter((item) => gap(item, house) < TOWN.homely).map(({ kind }) => kind)).size;
    const quiet = blessed('quiet') || !nearTo(louds, house).some((work) => gap(work, house) < TOWN.quiet);
    const fun = kinds(nearTo(spots.place, house));
    return { quiet, fun, more: quiet && fun ? Math.min(TOWN.cozy * fun + TOWN.trim * kinds(nearTo(spots.decor, house)), TOWN.coziest) : 0 };
  });
  // 가까운 건물끼리, 그리고 버스가 다니는 정류장끼리 묶은 내 마을들 { items 집과 일터, folks 이웃들, kinds 건물의 가짓수, stage 단계, up 한가운데 }
  let hamlets = [];
  let grouped = '';
  function group() {
    const key = `${homes.news()} ${bus.news()}`;
    if (key !== grouped) {
      grouped = key;
      const left = new Set(mine(({ group: kind }) => kind !== 'decor'));
      hamlets = [];
      left.forEach((first) => {
        left.delete(first);
        const items = [first];
        for (let i = 0; i < items.length; i += 1) left.forEach((item) => {
          if (gap(item, items[i]) >= TOWN.near && !bus.same(item, items[i])) return;
          items.push(item);
          left.delete(item);
        });
        hamlets.push({ items, kinds: new Set(items.map(({ kind }) => kind)).size, up: items.reduce((sum, { up }) => sum.add(up), new THREE.Vector3()).normalize() });
      });
    }
    hamlets.forEach((hamlet) => {
      const folks = hamlet.items.flatMap(matesIn);
      Object.assign(hamlet, { folks, stage: STAGES.findLastIndex((stage) => folks.length >= stage.folks && hamlet.kinds >= stage.kinds) });
    });
  }
  const hamletBy = (place) => hamlets.find(({ items }) => items.includes(place));
  const stageBy = (place) => hamletBy(place)?.stage || 0;
  // 그 자리에 지으면 어느 마을에 드는지, 그 마을의 단계. 가까이에 아무것도 없으면 0
  const stageAt = (up) => Math.max(0, ...hamlets.filter(({ items }) => items.some((item) => item.up.distanceTo(up) * RADIUS < TOWN.near)).map(({ stage }) => stage));

  // 일터마다 가까이 살거나 버스로 다닐 수 있는 이웃 한 명씩. 걸어서 다닐 이웃이 먼저다. 먼저 온 이웃이 먼저 지은 일터를 맡는다. 새 이웃이 와도 하던 일이 바뀌지 않는다.
  // 마을이 커지면 남는 이웃이 둘째, 셋째 일손이 되어 모은 것을 나른다.
  // 밭은 가까운 것끼리 셋씩 묶어서 한 이웃이 돌본다: 돌보는 데가 되는 첫 밭 → 같이 돌보는 밭들
  function farmsNow() {
    const { picks } = keepNow();
    if (picks.has('farms')) return picks.get('farms');
    const farms = new Map();
    const left = new Set(pickOnce('fields', (_, item) => isPatch(item)));
    left.forEach((first) => {
      const near = [...left].filter((field) => gap(field, first) < PATCH.tend).sort((a, b) => gap(a, first) - gap(b, first)).slice(0, PATCH.each);
      near.forEach((field) => left.delete(field));
      farms.set(first, near);
    });
    picks.set('farms', farms);
    return farms;
  }
  // '다 익었어요'를 띄울 밭인지. 같이 돌보는 밭들 가운데 하나에만 띄운다.
  const flagged = (field) => [...farmsNow().values()].some((fields) => fields.find(({ crop }) => crop > 0) === field);
  let crew = new Map(); // 일터 → 일하는 이웃들
  let jobBy = new Map(); // 이웃 → 일터
  let eases = new Map(); // 이웃이 사는 집 → 일하기 편한지(easeBy). 길을 깔면 달라져서 1초에 네 번 다시 센다.
  let rides = new Map(); // 버스로 출퇴근하는 이웃 → { line 노선, from 집 쪽 정류장, to 일터 쪽 정류장 }
  let gathered = false; // 방금 셈했는지. 한 장면에 두 번 셈하지 않는다.
  function gather() {
    haul.check();
    packs.check();
    harbors.check();
    airports.check();
    bus.check();
    gathered = true;
    [kept.routes, kept.shares] = [new Map(), new Map()];
    const folks = mates().sort((a, b) => a.folk.at - b.folk.at);
    eases = new Map(houses().filter((house) => matesIn(house).length).map((house) => [house, easeBy(house)]));
    group();
    const farms = farmsNow();
    const open = jobs().filter((job) => !isPatch(job) || farms.has(job));
    crew = new Map(open.map((job) => [job, []]));
    jobBy = new Map();
    const ways = [(job, mate) => gap(job, mate) < TOWN.near, ...(bus.linesNow().some(({ running }) => running) ? [(job, mate) => bus.trip(mate.house, job)] : [])];
    for (let turn = 0; turn < STAGES[STAGES.length - 1].hands; turn += 1) ways.forEach((fits) => folks.forEach((mate) => {
      const work = !jobBy.has(mate) && open.find((job) => crew.get(job).length === turn && turn < (isPatch(job) ? 1 : STAGES[stageBy(job)].hands) && fits(job, mate));
      if (!work) return;
      crew.get(work).push(mate);
      jobBy.set(mate, work);
    }));
    farms.forEach((fields, first) => fields.forEach((field) => crew.set(field, crew.get(first))));
    // 익은 밭부터 거두러 간다.
    jobBy.forEach((work, mate) => { if (farms.has(work)) jobBy.set(mate, farms.get(work).find(({ crop }) => crop > 0) || farms.get(work).find(({ sown }) => sown) || work); });
    rides = new Map([...jobBy].map(([mate, work]) => [mate, gap(work, mate) > TOWN.commute && bus.trip(mate.house, work)]).filter(([, trip]) => trip));
  }
  const handsOf = (work) => crew.get(work) || [];
  const workBy = (mate) => jobBy.get(mate);
  // 그 일터의 일을 돕는 가까운 철공소나 공장. 없으면 undefined
  const helperOf = (work) => nearTo(helpers, work).filter((item) => item !== work).sort((a, b) => stepOf(b).quick - stepOf(a).quick)[0];
  // 그 일터의 짐을 나르는 가까운 마구간. 쉬는 말이 가장 많은 곳 하나만 셈한다. 없으면 undefined
  const cartsBy = (work) => nearTo(stables, work).filter(({ herd }) => herd?.length).sort((a, b) => b.herd.length - a.herd.length)[0];
  const cartOf = (work) => 1 + RANCH.cart * (cartsBy(work)?.herd.length || 0);
  // 그 건물이 꺼내 쓸 수 있는 곳들: 가까운(길로 이어졌으면 먼) 창고, 그다음은 가까운 일터 앞에 쌓인 것. leave: 창고에 남겨두는 개수
  // leave: 창고에 남겨두는 개수. 우물의 물도 조금은 남겨둔다.
  function sourcesOf(work, item, leave = 0) {
    const kept = depotsBy(work).map((depot) => boxOf(depot).things).map((things) => ({ many: Math.max(things[item] - leave, 0), use: (n) => { things[item] -= n; } }));
    const piled = nearTo(works, work).filter((other) => other !== work && other.stock > 0 && yieldsOf(other).item === item).map((other) => ({ many: Math.max(other.stock - (leave && yieldsOf(other).alone ? TOWN.dip : 0), 0), use: (n) => { other.stock -= n; } }));
    return [...kept, ...piled].filter(({ many }) => many > 0);
  }
  function draw(work, item, n, leave) {
    let left = n;
    sourcesOf(work, item, leave).forEach(({ many, use }) => {
      const part = Math.min(many, left);
      if (part) use(part);
      left -= part;
    });
    return left <= 0;
  }
  // 재료를 써서 만드는 일터(uses)가 지금 몇 개까지 만들 수 있는지. 모자란 재료는 work.short에 적는다(저장하지 않는다).
  function makeable(work, { uses, leave = TOWN.leave }) {
    work.short = '';
    return Math.min(...Object.entries(uses).map(([item, n]) => {
      const many = Math.floor(sourcesOf(work, item, leave).reduce((sum, each) => sum + each.many, 0) / n);
      if (!many) work.short ||= item;
      return many;
    }));
  }
  // 발전소의 석탄과 석유, 목장의 소금, 시멘트 가마의 석탄, 짐차와 비행기의 기름. 하나씩 꺼내 쓴다. work.fuel: 꺼낸 것이 얼마나 남았는지(0~1)
  function feed(work, passed) {
    const burns = burnsOf(work);
    // 쉬고 있으면 태우지 않는다: 꺼둔 곳, 빈 목장, 재료가 떨어졌거나 넉넉히 쌓아둔 가마, 도울 일터가 없는 발전소, 나를 것이 없는 차고와 공항
    if (!burns || work.off || work.short || work.ample || (RECIPES[work.kind].power && !nearTo(works, work).some((item) => !item.dry && !item.off && !yieldsOf(item).alone && !isPatch(item))) || (RECIPES[work.kind].pens && !work.herd?.length) || (trucksIn(work) && !haul.yardOf(work)?.routes.length) || (planesIn(work) && !airports.portOf(work)?.routes.length)) return;
    work.fuel = (work.fuel || 0) - passed * burns.month * (blessed('fuel') ? WONDER.fuel : 1);
    while (work.fuel <= 0) {
      if (!draw(work, burns.item, 1)) {
        work.fuel = 0;
        return;
      }
      work.fuel += 1;
    }
  }
  // 밭에서 거둔 것을 꺼내 쓰는 편의시설과 일터(RECIPES의 treat). 창고에 가장 많은 것부터 쓴다. place.served: 꺼낸 것이 얼마나 남았는지(0~1)
  function serve(place, passed) {
    const { items, month } = RECIPES[place.kind].treat;
    if (place.off || (RECIPES[place.kind].pens && !place.herd?.length)) return;
    place.served = (place.served || 0) - passed * month;
    while (place.served <= 0) {
      const many = (item) => sourcesOf(place, item).reduce((sum, each) => sum + each.many, 0);
      const [best] = items.map((item) => [item, many(item)]).sort((a, b) => b[1] - a[1]);
      if (!best[1]) {
        place.served = 0;
        return;
      }
      draw(place, best[0], 1);
      place.served += 1;
    }
  }
  // 가게와 백화점의 장사. 그 마을에 사는 이웃이 손님이고, 같은 가게가 여럿이면 손님을 나눈다. 번 돈을 준다.
  const stores = () => pickOnce('stores', ({ sells }) => sells);
  function trade(passed) {
    return stores().reduce((all, store) => {
      const { items = [], folks = [] } = hamletBy(store) || {};
      const sum = sellAt(store, passed, {
        folks: folks.length,
        same: items.filter(({ kind }) => kind === store.kind).length || 1,
        stockOf: (id) => sourcesOf(store, id, CITY.leave).reduce((many, each) => many + each.many, 0),
        take: (id, n) => draw(store, id, n, CITY.leave),
      });
      if (sum) onSold(store, sum);
      return all + sum;
    }, 0);
  }
  const treats = () => pickOnce('treats', ({ treat }) => treat);
  const treatOf = (work) => (work.served > 0 ? RECIPES[work.kind].treat.boost : 1); // 목화를 받은 베 짜는 집, 여물을 받은 목장이 몇 배로 모으는지
  // 소금을 먹는 목장이나 석탄을 때는 시멘트 가마면 몇 배로 모으는지, 돌아가는 발전소가 가까우면 몇 배로 모으는지, 옥 사자상 덕분에 몇 배로 모으는지
  const saltOf = (work) => (RECIPES[work.kind].yields && !work.off && work.fuel > 0 ? burnsOf(work)?.boost || 1 : 1);
  // 가까운 발전소에 석탄이 있거나, 다 지은 댐의 전기가 닿으면 몇 배로 모으는지. 겹치면 큰 쪽만 센다.
  const dams = () => pickOnce('dams', (_, item) => Boolean(WONDERS[item.kind]?.gain.includes('power')) && isWonder(item));
  const wired = (work) => dams().some((dam) => gap(dam, work) < GRAND.power * BODY);
  const powerOf = (work) => Math.max(...nearTo(plants, work).filter(({ fuel, off }) => fuel > 0 && !off).map((plant) => burnsOf(plant).boost), wired(work) ? GRAND.boost : 1);
  const lionsOf = (work) => 1 + TOWN.lion * Math.min(nearTo(lions, work).length, TOWN.lions);
  // 가까운 편의시설과 꾸미기 덕분에 몇 배로 모으는지. 같은 것을 여럿 지어도 한 가지로 센다.
  const funBy = (place, name) => keepBy(name, place, () => [...new Map([...nearTo(spots[name], place)].sort((a, b) => funOf(a) - funOf(b)).map((item) => [item.kind, item])).values()]);
  // 일터 둘레의 것과 거기서 일하는 이웃의 집 둘레의 것을 합쳐서 센다. 백화점은 혼자서 여러 가지로 친다(funOf).
  function cheerOf(work) {
    const around = [work, ...new Set(handsOf(work).map(({ house }) => house))];
    const kinds = (name) => [...new Map(around.flatMap((place) => funBy(place, name).map((item) => [item.kind, funOf(item)])))].reduce((sum, [, fun]) => sum + fun, 0);
    const served = new Set(around.flatMap((place) => nearTo(spots.place, place).filter((item) => item.served > 0).map(({ kind }) => kind))).size; // 밭에서 거둔 것을 내놓는 곳은 두 가지로 친다.
    return 1 + (TOWN.place * (kinds('place') + served) + TOWN.decor * Math.min(kinds('decor'), TOWN.decors)) * (blessed('fun') ? WONDER.fun : 1);
  }
  // 한 달에 모으는 개수. 일하는 이웃마다, 그 이웃의 집 가까이에 우물이 있거나 일터까지 길이 이어졌으면, 그 동네가 포근할수록, 버스로 다니면, 산에 꽂은 깃발마다 늘고, 가까이에 철공소나 공장, 발전소, 쉬는 말, 옥 사자상이 있거나 짐차와 기차가 다니면 더 는다. 편의시설과 꾸미기도 종류마다 보태고, 그 재료를 돕는 나라의 명소가 있으면 또 는다. 기계(self)는 일손이 없어도 제 몫을 한다.
  // 가까운 빌딩 덕분에 몇 배로 모으는지. 가장 높은 빌딩 하나만 센다(city.js).
  const firms = () => pickOnce('firms', ({ firm }) => firm);
  const firmOf = (work) => 1 + Math.max(0, ...nearTo(firms, work).map(({ tier = 0 }) => CITY.firm[tier]));
  // 가까운 모닥불이나 놀이마당에 축제의 흥이 남아 있으면 몇 배로 모으는지. 축제에서 배운 춤마다 어디서나 조금씩 더 모은다.
  const joyful = () => pickOnce('joyful', (_, { seat, kind }) => seat || kind === 'play');
  const joyOf = (work) => (nearTo(joyful, work).some(({ joy }) => joy > game.months) ? FEAST.joy : 1) + FEAST.dance * Object.keys(game.feasts).length;
  // 보탬(1.5배, 2배, …)들을 한데 모은다. 곱하면 뒤로 갈수록 끝없이 불어나서, 저마다 처음 양에서 더해지는 만큼만 더한다.
  const heap = (...times) => times.reduce((sum, each) => sum + each - 1, 1);
  // 뜻밖의 일(chance.js): 태풍에 지붕이 뜯긴 집의 이웃은 잠을 설쳐서 덜 모으고, 고쳐주면 한동안 더 모은다. 달을 지켜냈으면 평생 조금 더 모은다.
  const roofOf = ({ torn }) => (torn ? CHANCE.slack : 1);
  const moonOf = () => (game.chance.moon.end === 'keep' ? 1 + MOON.bless : 1);
  function rateOf(work) {
    const { item, month, alone, herd, uses, self = 0 } = yieldsOf(work);
    if (work.seat) return month * (1 + TRUST.stage * stageBy(work)) * heap(cheerOf(work), joyOf(work)) * blessOf('gift'); // 모닥불의 특산물은 마을을 다시 잘 지을수록 많이 모인다.
    if (work.off) return 0;
    if (alone) return month * blessOf(item) * (rains(work.up) ? WEATHER.well : 1); // 비가 오면 우물이 빨리 찬다.
    if (work.dry) return 0;
    if (isPatch(work)) return work.crop ? month * (self + handsOf(work).length) : 0; // 밭은 익었을 때만 거둔다. 얼마나 나는지는 익을 때 정해진다(cropOn).
    const helper = helperOf(work);
    const hands = handsOf(work).reduce((sum, mate) => sum + (1 + handyOf(mate.house) + cozyOf(mate.house).more + BUS.gain * (rides.has(mate) ? rides.get(mate).line.buses * rides.get(mate).line.quick : 0)) * roofOf(mate.house) + (mate.house.glad > game.months ? CHANCE.thanks[1] : 0), 0);
    // 목장에는 돌보는 이웃이 없어도 동물마다 조금씩 모인다.
    const more = heap(helper ? stepOf(helper).quick : 1, powerOf(work), saltOf(work), lionsOf(work), cheerOf(work), cartOf(work), haul.gainOf(work), joyOf(work), 1 + TOWN.flag * game.peaks.length, treatOf(work), moonOf(), firmOf(work));
    const calm = blessOf(item) * hushOf(game.chance, game.months);
    if (herd) return calm * more * hidesOf(work, game.months) * (1 + RANCH.hand * hands);
    // 땅에 끝이 있는 것을 캐는 데와 그것으로 만드는 데(시멘트)는 이웃과 보탬이 늘어도 완만하게 빨라진다(mines.js의 LODE).
    const times = more * (self + hands);
    return calm * month * richOf(work) * (uses || lodes.holds(work) ? digPace(times) : times);
  }
  // 그 밭이 물을 먹고 있는지: 물길을 냈거나, 가까이에 우물이 있거나, 비가 온다.
  const wateredBy = (field) => Boolean(field.tier) || nearTo(wells, field).length > 0 || rains(field.up);
  // 익을 때 몇 개가 나는지. 모으는 것을 돕는 것들 가운데 밭에도 어울리는 것만 센다. 물을 얼마나 먹었는지는 tendPatch가 곱한다.
  const cropOn = (field) => cropOf(field).many * heap(cheerOf(field), cartOf(field), haul.gainOf(field), joyOf(field), 1 + TOWN.flag * game.peaks.length, field.tier > 1 ? PATCH.tractor : 1);
  // 흐른 시간만큼 밭을 돌본다. 한꺼번에 여러 달이 흘러도 익은 철에 거두게 조금씩 나눠 셈한다. room: 거둔 것을 둘 수 있는 개수. 거둔 개수를 준다.
  function farm(field, from, to, room) {
    let made = 0;
    for (let at = from; at < to; at += 0.25) {
      const next = Math.min(at + 0.25, to);
      if (tendPatch(field, at, next, wateredBy(field), () => cropOn(field)) && !made) onRipe(field);
      if (!field.crop) continue;
      field.part = (field.part || 0) + (next - at) * rateOf(field);
      const got = Math.min(Math.floor(field.part), field.crop, room - made);
      field.part = room > made + got ? field.part - got : 0;
      field.crop -= got;
      made += got;
    }
    return made;
  }
  // 커진 마을을 알린다.
  function cheer() {
    const top = Math.max(...hamlets.map(({ stage }) => stage), 0);
    if (top <= game.stage) return;
    game.stage = top;
    onStage(top);
  }
  // 그 창고로 저절로 오는 물건들. 받지 않기로 한 것까지 센다.
  function comingTo(depot) {
    const kinds = new Set(works().filter((work) => !work.off && (yieldsOf(work).piped || !yieldsOf(work).alone) && depotsBy(work).includes(depot)).map((work) => yieldsOf(work).item));
    hubs().forEach(({ routes }) => routes.forEach(({ item, to }) => { if (to.boxes.includes(depot)) kinds.add(item); })); // 다른 차고나 항구에서 보내오는 것
    return kinds;
  }
  // 한 창고에 모이는 재료의 가짓수로 칸을 나눠서, 한 가지가 창고를 다 차지하지 않게 한다. 가짓수가 칸보다 많아도 한 칸씩은 쓴다.
  function shareOf(depot) {
    const { shares } = keepNow();
    if (!shares.has(depot)) shares.set(depot, Math.max(Math.floor(boxOf(depot).size / Math.max([...comingTo(depot)].filter((id) => takesIn(depot, id)).length, 1)), 1) * STACK);
    return shares.get(depot);
  }

  // 차고끼리, 마구간끼리, 항구끼리, 공항끼리 보내기로 한 것(haul.js, packs.js, harbor.js, airport.js의 routes)을 옮긴다. 보내는 곳이 맡은 창고에서 꺼내, 받는 곳이 맡은 창고에 넣는다. 항구와 공항은 맡은 일터 앞에 쌓인 것도 가져간다. 옮긴 것이 있으면 true
  const hubs = () => [...haul.yardsNow(), ...packs.yardsNow(), ...harbors.portsNow(), ...airports.portsNow()];
  function ship(passed) {
    let moved = false;
    const sum = (list) => list.reduce((all, n) => all + n, 0);
    hubs().forEach((yard) => {
      const { loadOn } = (shipsIn(yard.garage) && harbors) || (planesIn(yard.garage) && airports) || (stallsIn(yard.garage) && packs) || haul;
      const ready = yard.routes.map((route) => {
        const { item, to } = route;
        const from = yard.boxes.filter(({ off }) => !off && !yard.garage.off);
        const piles = [...from.map((depot) => [boxOf(depot).things, item]), ...(trucksIn(yard.garage) || stallsIn(yard.garage) ? [] : yard.works).filter((work) => work.stock > 0 && yieldsOf(work).item === item).map((work) => [work, 'stock'])];
        const open = to.garage.off ? [] : to.boxes.filter(({ off }) => !off);
        const boxes = open.filter((depot) => takesIn(depot, item)).map((depot) => ({ ...boxOf(depot), share: shareOf(depot) }));
        const spaceIn = ({ things, size, share }) => Math.max(Math.min(roomFor(things, size, item), share - things[item]), 0);
        // 보내는 쪽에서도 쓰는 물건은 조금 남긴다.
        const many = () => Math.max(sum(piles.map(([place, key]) => place[key])) - (yard.eats.has(item) ? TOWN.leave : 0), 0);
        const space = () => sum(boxes.map(spaceIn));
        route.busy = Math.max(route.busy - passed, 0);
        route.why = (!yard.boxes.length && 'home') || (!to.boxes.length && 'box') || (!from.length && 'closed') || (!open.length && 'shut') || (!boxes.length && 'pick') || (!space() && 'full') || (!many() && 'none') || '';
        if (route.why) route.part = 0;
        return { route, piles, boxes, spaceIn, many, space };
      }).filter(({ route }) => !route.why);
      ready.forEach(({ route, piles, boxes, spaceIn, many, space }) => {
        route.part += (passed * loadOn(route) * (blessed('haul') ? WONDER.haul : 1)) / ready.length;
        const n = Math.min(Math.floor(route.part), many(), space());
        route.part -= Math.floor(route.part);
        if (!n) return;
        let left = n;
        piles.forEach(([place, key]) => {
          const part = Math.min(place[key], left);
          place[key] -= part;
          left -= part;
        });
        left = n;
        boxes.forEach((box) => {
          const part = Math.min(spaceIn(box), left);
          box.things[route.item] += part;
          left -= part;
        });
        route.busy = 1;
        moved = true;
      });
    });
    return moved;
  }

  let since = 0; // 여기까지 셈한 때(달)
  let trip = { left: 0, sums: {}, born: [], coins: 0 }; // 마을을 마지막으로 본 때, 그 뒤로 모인 것과 태어난 새끼와 가게에서 번 돈
  // 시간이 흐른 만큼 이웃이 오고 재료가 쌓인다. 달라진 것이 있으면 true
  function grow(now, here = true) {
    const passed = Math.max(now - since, 0);
    since = now;
    let changed = false;
    // 모닥불 곁에서 기다리던 이웃은 가까이에 새로 지은 집에 자리가 나면 바로 들어간다. 마을을 맡기 전부터 있던 빈집은 내 집이라 넘보지 않는다.
    hearths().forEach((hearth) => {
      const moved = [];
      while (hearth.folks?.length) {
        const [house] = houses().filter((each) => spareIn(each) && (each.no > hearth.no || each.folks?.length) && gap(each, hearth) < TOWN.near).sort((a, b) => gap(a, hearth) - gap(b, hearth));
        if (!house) break;
        const was = matesIn(hearth).pop();
        moved.push(settleIn(house, hearth.folks.pop(), was));
      }
      if (!moved.length) return;
      changed = true;
      gather();
      onHouse(moved);
    });
    const wait = (house) => TOWN.wait / (1 + TOWN.hurry * stageBy(house)) / (nearTo(bells, house).length ? TOWN.bell : 1) / (blessed('folks') ? WONDER.folks : 1);
    let house = vacancy();
    if (house) game.coming ||= now + wait(house);
    while (house && now >= game.coming) {
      (house.folks ||= []).push(settler(house));
      game.coming += wait(house);
      changed = true;
      gather();
      onMove(matesIn(house)[house.folks.length - 1]);
      house = vacancy();
    }
    if (!house) game.coming = 0;
    works().forEach((work) => { work.dry = lodes.spent(work); });
    gather();
    mine(({ burns }) => burns).forEach((work) => feed(work, passed));
    treats().forEach((place) => serve(place, passed));
    works().forEach((work) => {
      breedIn(work, passed * saltOf(work) * (blessed('breed') ? WONDER.breed : 1), now).forEach((baby) => {
        const close = here && now - trip.left < TOWN.missed;
        changed = true;
        if (!close) trip.born.push(baby);
        onBorn(work, baby, close);
      });
      const { item, keep, alone, piped, uses, most = Infinity, leave = TOWN.leave } = yieldsOf(work);
      const before = work.stock || 0;
      const kept = uses ? before + depotsBy(work).reduce((sum, depot) => sum + boxOf(depot).things[item], 0) : 0; // 재료를 써서 만드는 것은 모두 합쳐 most개까지만 만들어둔다. 끝이 있는 돌을 말없이 다 쓰지 않게 한다.
      const boxes = alone && !piped ? [] : depotsBy(work).filter((depot) => takesIn(depot, item)).map((depot) => ({ ...boxOf(depot), share: Math.min(shareOf(depot), most) }));
      const spare = () => Math.max(keep - before, 0) + boxes.reduce((sum, { things, size, share }) => sum + Math.max(Math.min(roomFor(things, size, item), share - things[item]), 0), 0); // 둘 수 있는 개수
      const field = isPatch(work);
      if (!field) work.part = (work.part || 0) + passed * rateOf(work);
      let made = field ? farm(work, now - passed, now, spare()) : Math.floor(work.part);
      if (!field) work.part -= made;
      if (work.off) Object.assign(work, { short: '', ample: false });
      else if (uses) {
        // 둘 자리가 없는데 재료만 쓰지 않게 한다.
        const free = spare();
        work.ample = kept >= most; // 저장하지 않는다.
        made = Math.min(made, free, makeable(work, yieldsOf(work)), Math.max(most - kept, 0));
        if (work.short || work.ample) work.part = 0;
        if (made) Object.entries(uses).forEach(([need, n]) => draw(work, need, n * made, leave));
      }
      // 땅속에 남은 만큼만 나온다. 나라의 명소가 도우면 같은 땅에서 더 많이 캔다.
      made = Math.min(made, Math.floor(lodes.leftOf(work) * blessOf(item)));
      // 창고가 있으면 창고로, 넘치면 문 앞에. 문 앞도 차면 쉰다.
      let left = before + made;
      boxes.forEach(({ things, size, share }) => {
        const n = Math.max(Math.min(left, roomFor(things, size, item), share - things[item]), 0);
        things[item] += n;
        left -= n;
        changed ||= n > 0;
      });
      work.stock = Math.min(left, Math.max(keep, before));
      if (work.stock >= keep && !field) work.part = 0;
      changed ||= work.stock !== before;
      const got = made - (left - work.stock); // 둘 데가 없으면 캐지 않은 것이다.
      trip.sums[item] = (trip.sums[item] || 0) + got;
      if (!got || lodes.leftOf(work) === Infinity) return;
      const was = lodes.low(work);
      lodes.take(work, got / blessOf(item));
      work.dry = lodes.spent(work);
      if (work.dry || (lodes.low(work) && !was)) onLow(work);
    });
    changed = ship(passed) || changed;
    const coins = trade(passed);
    trip.coins += coins;
    changed ||= coins > 0;
    cheer();
    if (here) {
      const sums = Object.entries(trip.sums).filter(([, n]) => n > 0);
      if (now - trip.left > TOWN.missed && (sums.length || trip.born.length || trip.coins)) onBack(sums, trip.born, trip.coins);
      trip = { left: now, sums: {}, born: [], coins: 0 };
    }
    return changed;
  }
  const fullOf = (work) => (work.stock || 0) >= yieldsOf(work).keep;

  // 그 물건을 n개 넘게 쌓아둔 가까운 곳. 재료가 모자랄 때 알려준다.
  function keeping(item, n, me) {
    const has = (place) => (RECIPES[place.kind].keeps ? boxOf(place).things[item] : (yieldsOf(place).item === item && place.stock) || 0) >= n;
    return [...depots(), ...works()].filter(has).sort((a, b) => gap(a, me) - gap(b, me))[0];
  }

  /* ---------- 이웃 그리기 ---------- */

  const paint = buildPaint(uniforms);
  const looks = Object.fromEntries(Object.keys(FOLK).map((home) => {
    const mesh = new THREE.InstancedMesh(buildFolk(mergeGeometries, paint, home).geometry, paint, 48);
    Object.assign(mesh, { count: 0, castShadow: true, frustumCulled: false, visible: false });
    scene.add(mesh);
    return [home, mesh];
  }));
  const stony = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'stone');
  const stacks = (most) => Object.fromEntries(Object.entries(PILE_MODELS).map(([kind, make]) => {
    const kit = landmarkKit(THREE);
    make(kit);
    const mesh = new THREE.InstancedMesh(mergeGeometries(kit.parts), stony, most);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false, visible: false });
    scene.add(mesh);
    return [kind, mesh];
  }));
  const [piles, loads] = [stacks(200), stacks(30)]; // 문 앞에 쌓인 것, 이웃이 들고 나르는 것
  const [goal, look, side, push, spot, aim] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [matrix, lean, held] = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()];
  // 들고 있는 모양: 통나무는 어깨에 가로로 멘다. [옆으로 돌린 각도, 위, 앞, 크기]
  const HOLD = { wood: [1.57, 0.9, 0.12, 0.9], stone: [0, 0.42, 0.34, 0.85], cement: [0, 0.5, 0.34, 1], oil: [0, 0.42, 0.36, 0.9], iron: [0, 0.5, 0.36, 0.9], steel: [1.57, 0.9, 0.12, 0.9], cloth: [0, 0.6, 0.34, 1], brick: [0, 0.44, 0.32, 0.9], hide: [0, 0.56, 0.32, 0.9], ...Object.fromEntries([...Object.keys(ORES), ...Object.keys(CROPS)].map((name) => [name, [0, 0.46, 0.34, 0.8]])) };
  const flat = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();

  // 집 앞에서 서성일 빈자리. 같은 집에 사는 이웃끼리는 저마다 다른 자리부터 찾는다.
  function yardOf(mate) {
    const { size } = HOME_SIZE[mate.kind];
    // 새집을 기다리는 이웃들은 모닥불에 빙 둘러선다. 앞은 마을 사람의 자리라 비워둔다.
    if (mate.house.seat) {
      const angle = 0.75 + ((mate.floor * 3) % 8) * 0.68;
      const far = size + 0.75 + 0.8 * Math.floor(mate.floor / 8);
      return [Math.sin(angle) * far, Math.cos(angle) * far];
    }
    const spots = [[0, size + 0.9], [1.1, size + 0.7], [-1.1, size + 0.7], [size + 0.9, 0.3], [-size - 0.9, 0.3], [2.1, size + 1.3], [-2.1, size + 1.3]];
    const open = [...spots.slice(mate.floor), ...spots.slice(0, mate.floor)].find((at) => {
      const up = spotBy(spot, mate, at);
      let free = heightAt(up) > 0 && nature.gentle(up);
      nature.around(up, 0.012, (node, distance) => { if (node !== mate.node) free &&= distance > (TREE_KINDS.includes(node.kind) ? node.size * 0.12 : node.size * 0.8) + BODY * 0.4; });
      return free;
    });
    return open || [0, size + 0.5];
  }
  // 나르는 이웃이 짐을 내리는 곳. 가까운 창고, 없으면 자기 집, 그것도 멀면 일터 앞
  const dropOf = (mate, work) => [...depotsBy(work).filter((depot) => takesIn(depot, yieldsOf(work).item)), mate].find((place) => gap(place, work) < TOWN.commute) || work;
  let routed = false; // 이번 장면에서 길을 찾았는지. 여럿이 한꺼번에 길을 찾아 끊기지 않게 한 명씩만 찾는다.
  // 이웃 하나를 옮긴다. walk: { up 자리, way 앞쪽, size 보이는 크기 0~1, beat 두드리는 박자, yard 서성일 자리, heed 나를 바라볼 시간(초), node 눌렀을 때, to 지금 가는 곳, path 거기까지 따라갈 길, aboard 타고 있는 버스, leg 나르는 이웃이 짐을 내리러 가는 중인지, rest 짐을 싣고 내리는 시간(초) }
  function stir(mate, { me, clock, seconds, seen }) {
    const work = workBy(mate);
    const turn = work ? handsOf(work).indexOf(mate) : 0;
    const porter = turn > 0; // 둘째 일손부터는 나른다.
    const night = !mate.house.seat && uniforms.uSun.value.dot(mate.up) < -0.05; // 집이 없는 이웃은 밤에도 불 곁에 있는다.
    const ride = rides.get(mate);
    const lodge = work && !ride && gap(work, mate) > TOWN.commute ? work : mate; // 밤에 들어가는 곳
    const walk = (mate.walk ||= { up: new THREE.Vector3(), way: new THREE.Vector3(), size: 0, beat: scatter(mate.no), chats: 0, heed: 0, yard: null, checked: -9, to: '', path: [], leg: false, rest: 0, aboard: null });
    // 아침에는 집 쪽 정류장에서 일터 쪽 정류장으로, 저녁에는 거꾸로 간다.
    const [from, dest] = (ride && (night ? [ride.to, ride.from] : [ride.from, ride.to])) || [];
    if (walk.aboard) {
      const car = walk.aboard;
      if (!ride || !bus.has(car)) Object.assign(walk, { aboard: null, seen: false }); // 타고 있던 버스가 없어졌다.
      else {
        walk.up.copy(car.up);
        if (car.track || car.at !== dest) {
          Object.assign(walk, { size: 0, inside: true });
          return;
        }
        Object.assign(walk, { aboard: null, to: '', path: [] });
      }
    }
    const leaving = Boolean(ride && walk.seen && gap(walk, from) < gap(walk, dest)); // 아직 버스를 타야 하는지
    const car = leaving && gap(walk, from) < BODY * 5 ? bus.at(from, dest) : null;
    if (!porter || night || leaving) walk.leg = false;
    const drop = porter && walk.leg ? dropOf(mate, work) : null;
    if (clock - walk.checked > 4 || clock < walk.checked) Object.assign(walk, { checked: clock, yard: yardOf(mate) });
    const slow = clock * 0.22 + mate.no;
    let to = '';
    if (leaving) {
      to = car ? '버스' : `정류장 ${from.no}`;
      if (car) goal.copy(car.up);
      else spotBy(goal, from, [((mate.no % 5) - 2) * 0.32, 0.82 + 0.3 * (mate.floor % 2)]);
    } else if (night) {
      to = `밤 ${lodge.no}`;
      spotBy(goal, lodge, [0, HOME_SIZE[lodge.kind].size * 0.8]);
    } else if (porter) {
      const { size, pile } = shapeOf(drop || work);
      to = `짐 ${(drop || work).no}`;
      spotBy(goal, drop || work, [drop ? 0.5 * (turn - 1.5) : Math.sign(pile[0][0]) * (1.05 + 0.7 * (turn - 1)), size + 0.55]);
    } else if (work) {
      to = `일 ${work.no}`;
      spotBy(goal, work, isPatch(work) ? farmSpot(work, clock, mate.no) : shapeOf(work).post);
    } else spotBy(goal, mate, [walk.yard[0] + 0.7 * Math.sin(slow), walk.yard[1] + 0.25 * Math.sin(slow * 1.7)]);
    let far = walk.up.distanceTo(goal) * RADIUS;
    // 처음 보이거나 너무 멀면 걸어오지 않고 바로 그 자리에 있는다.
    if (!walk.node || !walk.seen || far > TOWN.commute * 1.2) {
      walk.up.copy(goal);
      Object.assign(walk, { size: night ? 0 : 1, node: { kind: 'mate', up: walk.up, size: BODY, mate } });
      flat(walk.way.copy((work || mate).way), walk.up);
      Object.assign(walk, { to, path: [] });
      far = 0;
    }
    if (car && far < BODY * 0.85) {
      Object.assign(walk, { aboard: car, size: 0, inside: true });
      return;
    }
    // 가는 곳이 바뀌면 거기까지 깔린 길이 있는지 찾는다.
    if (walk.to !== to && !routed) {
      routed = true;
      Object.assign(walk, { to, path: to && far > BODY * 4 ? roads.aside(roads.route(walk.up, goal)) : [] });
    }
    walk.seen = true;
    const close = walk.up.distanceTo(me.up) * RADIUS;
    walk.heed = Math.max(walk.heed - seconds, 0);
    // 말을 걸면 잠깐 하던 일을 멈추고 바라본다. 일이 없는 이웃은 다가가기만 해도 바라본다.
    const wait = seen && !night && close < BODY * 1.7 && (walk.heed > 0 || !work);
    const there = !night && !wait && !leaving && work && far < BODY * 0.3;
    const working = there && !porter;
    // 짐을 싣거나 내리고 돌아선다. 쌓을 데가 없으면 쉰다.
    if (there && porter && walk.to === to) {
      walk.rest += seconds;
      if (walk.rest > 1.3 && !(fullOf(work) && !walk.leg)) Object.assign(walk, { rest: 0, leg: !walk.leg });
    }
    let moved = 0;
    if (!wait && far > BODY * 0.02) {
      while (walk.path.length && walk.up.distanceTo(walk.path[0]) * RADIUS < BODY * 0.45) walk.path.shift();
      aim.copy(walk.path[0] || goal);
      moved = Math.min(walk.path.length ? Infinity : far, (work || night || far > BODY * 1.5 ? TOWN.speed : TOWN.speed * 0.3) * (walk.path.length ? TOWN.road : 1) * seconds);
      flat(look.subVectors(aim, walk.up), walk.up);
      walk.up.addScaledVector(look, moved / RADIUS).normalize();
      // 나무나 건물은 옆으로 비켜 간다. 다 왔으면 그냥 들어선다.
      if (far > BODY * 2.6) nature.around(walk.up, 0.012, (node, distance) => {
        const room = (TREE_KINDS.includes(node.kind) ? node.size * 0.08 : node.size) + BODY * 0.2;
        if (distance >= room) return;
        flat(push.subVectors(walk.up, node.up), walk.up);
        side.crossVectors(walk.up, push).multiplyScalar(side.dot(look) < 0 ? -1 : 1);
        walk.up.copy(node.up).addScaledVector(push, room / RADIUS).addScaledVector(side, (moved * 0.9) / RADIUS).normalize();
      });
      if (!heightAt(walk.up)) walk.up.copy(goal);
    }
    const inside = night && !leaving && far < BODY * 0.6;
    walk.size += ((inside ? 0 : 1) - walk.size) * follow(inside ? 7 : 5, seconds);
    walk.inside = inside;
    // 바라보는 쪽
    if (wait) flat(look.subVectors(me.up, walk.up), walk.up);
    else if (working && isPatch(work)) flat(look.copy(work.way).negate().addScaledVector(side.crossVectors(work.up, work.way), work.crop ? 0 : Math.sign(Math.cos(clock * 0.19 + mate.no)) * 1.6), walk.up); // 줄을 따라 걸으며 들여다본다.
    else if (working) flat(look.subVectors(spotBy(spot, work, shapeOf(work).press || shapeOf(work).craft), walk.up), walk.up);
    else if (there) flat(look.subVectors((drop || work).up, walk.up), walk.up);
    else if (leaving && far < BODY * 0.1) look.copy(from.way); // 버스가 올 길을 바라본다.
    else if (!moved) look.copy(walk.way);
    walk.way.lerp(look, follow(9, seconds));
    flat(walk.way, walk.up);
    // 천천히 몸을 젖혔다가 빠르게 숙인다.
    let bow = 0;
    if (working && !fullOf(work)) {
      const before = walk.beat;
      walk.beat = (walk.beat + seconds / 1.25) % 1;
      const gentle = ['loom', 'ranch', 'patch'].includes(work.kind); // 베를 짜거나 여물을 주거나 밭을 돌볼 때는 두드리지 않는다.
      bow = isPatch(work) ? (work.crop ? 0.34 : 0.1) + 0.12 * Math.sin(walk.beat * Math.PI * 2) : gentle ? 0.1 + 0.08 * Math.sin(walk.beat * Math.PI * 4) : ease(0.42, 0.6, walk.beat) * 0.6 - ease(0, 0.42, walk.beat) * 0.22 - ease(0.7, 1, walk.beat) * 0.38;
      if (seen && !gentle && before < 0.58 && walk.beat >= 0.58 && close < BODY * 16) onStrike(work, spot, walk.up);
    }
    if (there && porter && !fullOf(work)) bow = 0.55 * Math.sin(clamp01(walk.rest / 1.3) * Math.PI); // 허리를 굽혀 싣고 내린다.
    const brisk = moved > BODY * 0.6 * seconds;
    const hop = brisk ? Math.abs(Math.sin(clock * 9 + mate.no)) * 0.07 : (wait && Math.abs(Math.sin(clock * 5)) * 0.05) || 0;
    const mesh = looks[VILLAGES[mate.folk.from].home];
    if (walk.size < 0.03 || mesh.count >= mesh.instanceMatrix.count) return;
    matrix.makeBasis(side.crossVectors(walk.up, walk.way), walk.up, walk.way).multiply(lean.makeRotationX(bow));
    matrix.scale(push.setScalar(BODY * walk.size)).setPosition(push.copy(walk.up).multiplyScalar((homes.bedAt(walk.up) || heightAt(walk.up) || RADIUS) + BODY * hop));
    mesh.setMatrixAt(mesh.count, matrix);
    mesh.count += 1;
    // 짐을 내리러 가는 동안에는 모은 것을 들고 간다.
    const { item } = porter ? yieldsOf(work) : {};
    const load = loads[item];
    if (!load || !(walk.leg ? walk.rest < 0.65 : there && walk.rest >= 0.65 && !fullOf(work)) || load.count >= load.instanceMatrix.count) return;
    const [angle, y, z, size] = HOLD[item];
    load.setMatrixAt(load.count, matrix.multiply(held.makeRotationY(angle).scale(push.setScalar(size)).setPosition(0, y, z)));
    load.count += 1;
  }

  let stacked = ''; // 지금 그려둔 더미
  function showPiles(near) {
    const list = near ? [...works().filter((work) => shapeOf(work).pile).map((work) => {
      const { item, keep } = yieldsOf(work);
      return { place: work, kind: item, part: (work.stock || 0) / keep };
    }), ...depots().map((depot) => {
      const { things, size } = boxOf(depot);
      return { place: depot, kind: 'crate', part: cellsOf(things) / size };
    })] : [];
    const words = list.map(({ place, part }) => `${place.no} ${Math.ceil(part * shapeOf(place).pile.length)}`).join();
    if (words === stacked) return;
    stacked = words;
    Object.values(piles).forEach((mesh) => { mesh.count = 0; });
    list.forEach(({ place, kind, part }) => {
      const { pile } = shapeOf(place);
      const mesh = piles[kind];
      const floor = (heightAt(place.up) || RADIUS) + (place.lift || 0);
      pile.slice(0, Math.ceil(part * pile.length)).forEach(([x, y, z], i) => {
        if (mesh.count >= mesh.instanceMatrix.count) return;
        flat(look.copy(place.way), place.up);
        side.crossVectors(place.up, look);
        matrix.makeBasis(side, place.up, look).multiply(lean.makeRotationY((scatter(place.no + i * 3.1) - 0.5) * 0.16)).scale(push.setScalar(BODY));
        matrix.setPosition(push.copy(place.up).multiplyScalar(floor + BODY * y).addScaledVector(side, BODY * x).addScaledVector(look, BODY * z));
        mesh.setMatrixAt(mesh.count, matrix);
        mesh.count += 1;
      });
    });
    Object.values(piles).forEach((mesh) => {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  let checked = -1;
  return {
    mates, matesIn, campBy, camp, works, jobs, depots, depotsBy, takenBy, comingTo, keeping, vacancy, boxOf, fullOf, rateOf, joyOf, helperOf, cartOf, powerOf, saltOf, lionsOf, cheerOf, funBy, plants, blessed, grow, wateredBy, cropOn, flagged,
    // 그 마을에 살던 사람들 many명. 마을을 맡으면 그 집들에 그대로 산다.
    natives({ id, home }, many) {
      const taken = namesNow();
      return Array.from({ length: many }, (_, i) => {
        const name = nameFrom(home, Object.keys(VILLAGES).indexOf(id) * 53 + i * 1.7, taken);
        taken.push(name);
        return { name, from: id, at: +game.months.toFixed(2) };
      });
    },
    crewOf: (work) => handsOf(work)[0], // 그 일터에서 일하는 이웃
    handsOf, // 나르는 이웃까지 모두
    workBy, // 그 이웃이 일하는 일터
    rideOf: (mate) => rides.get(mate), // 그 이웃이 버스로 다니는 노선. 걸어서 다니면 undefined
    cozyOf, // 그 집이 얼마나 포근한지
    commutes, // 그 집에서 그 일터로 다닐 수 있는지
    // 가까이에서 일하지 않는 이웃이 남는지
    idle: () => mates().filter((mate) => !jobBy.has(mate)),
    easeOf, // 그 집 이웃이 일하기 편한지
    hamlets: () => hamlets,
    stageAt,
    firmOf,
    around: (place) => callers().some((work) => commutes(place, work)),
    // 지금 보이는 이웃 가운데 말을 걸 수 있는 사람들
    folks: () => [...mates(), ...campers()].filter(({ walk }) => walk?.seen && !walk.inside).map(({ walk }) => walk.node),
    start(now) {
      since = now;
      grouped = '';
      gather();
      trip = { left: now, sums: {}, born: [], coins: 0 };
    },
    // seen: 놀이 중이라 조각이 튀고 바라봐도 되는지
    update({ away, me, clock, seconds, seen }) {
      if (Math.abs(clock - checked) > 0.25) {
        checked = clock;
        if (!gathered) gather();
        gathered = false;
        showPiles(away < HOME_LOOK.grow);
        const bright = hamlets.filter(({ stage }) => STAGES[stage].lamps);
        roads.light((at) => bright.some(({ items }) => items.some(({ up }) => up.distanceTo(at) * RADIUS < TOWN.near * 0.5)), bright.map(({ items }) => items.map(({ no }) => no)).join());
      }
      const near = away < TOWN.see;
      routed = false;
      [looks, loads].forEach((group) => Object.values(group).forEach((mesh) => { mesh.count = 0; }));
      [...mates(), ...campers()].forEach((mate) => {
        const by = near && (gap(mate, me) < TOWN.see || (mate.walk?.seen && gap(mate.walk, me) < TOWN.see) || (workBy(mate) && gap(workBy(mate), me) < TOWN.see));
        if (by) stir(mate, { me, clock, seconds, seen });
        else if (mate.walk) Object.assign(mate.walk, { seen: false, aboard: null });
      });
      [looks, loads].forEach((group) => Object.values(group).forEach((mesh) => {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = mesh.visible;
      }));
    },
  };
}

// 가까운 편의시설과 꾸미기를 두고 하는 말. name: 그 나라에서 부르는 이름
const FUN_CHATS = {
  fruiter: (name) => `${name} 앞을 지날 때마다 한 개만 먹고 가라잖아요. 벌써 세 바퀴째예요`,
  bakery: (name) => `${name}에서 갓 구운 걸 샀는데, 집에 오니 봉투만 남았어요`,
  fishmonger: (name) => `${name} 고양이가 저보다 단골이에요`,
  butcher: (name) => `오늘 저녁은 고기예요. ${name}에 줄을 서느라 다리가 좀 아파요`,
  florist: (name) => `${name}에서 꽃을 샀어요. 누구 줄 거냐고요? 저요`,
  tailor: (name) => `${name}에서 새 옷을 맞췄어요. 어때요, 못 알아볼 뻔했죠`,
  jeweler: (name) => `${name} 앞에서 한참 서 있었어요. 구경은 공짜잖아요`,
  mall: (name) => `${name}에서 양말 한 켤레 사러 갔다가 반나절이 갔어요`,
  kitchen: (name) => `${name}에서 맛있는 냄새가 솔솔 나요. 일이 손에 안 잡혀요`,
  tea: (name) => `일 끝나면 ${name}에서 한잔해요. 오늘은 제가 살게요`,
  market: (name) => `${name}에 다녀왔어요. 덤으로 하나 더 얻었지 뭐예요`,
  bath: (name) => `${name}에 푹 담갔다 왔더니 몸이 날아갈 것 같아요`,
  play: (name) => `${name}에서 오늘도 졌어요. 내일은 꼭 이길 거예요`,
  arbor: (name) => `${name}에 앉아 있으면 시간 가는 줄 몰라요`,
  pond: (name) => `${name} 앞에서 물멍 하다가 지각할 뻔했어요`,
  statue: (name) => `밤에 ${name}${subjectOf(name)} 윙크하는 걸 봤어요. 정말이에요`,
  lamp: () => '가로등이 생기고부터는 밤마실이 즐거워요',
  wonder: (name) => `아침마다 창을 열면 ${name}${subjectOf(name)} 보여요. 이 동네 살길 잘했죠`, // 나라의 명소는 모두 이 말
};

// 모닥불 곁에서 새집을 기다리는 이웃의 말
const CAMP_CHATS = ['헌 집이 정들긴 했는데, 새집은 또 얼마나 좋을까요', '불 곁이라 춥지는 않아요. 새집은 천천히 지어주세요', '저는 창이 큰 집이 좋아요. 그냥 말만 해보는 거예요', '짐은 벌써 다 싸뒀어요. 가까이에 집만 생기면 바로 들어갈게요'];
function campChat({ folk, no, walk }) {
  Object.assign(walk, { chats: walk.chats + 1, heed: 3 });
  return `${folk.name}: ${CAMP_CHATS[(no + walk.chats) % CAMP_CHATS.length]}`;
}
// 이웃이 건네는 말. work: 일하는 곳, full: 쌓아둘 데가 없는지, stored: 가까이에 창고가 있는지, ease: 일하기 편한지(easeOf), porter: 나르는 이웃인지, fun: 가까운 편의시설과 꾸미기, rider: 버스로 다니는지, cozy: 집이 얼마나 포근한지(cozyOf)
// 날씨마다 이웃이 하는 말
const SKY_CHATS = {
  rain: ['비 오는 날에는 우물이 금방 차요. 물 길으러 가기 좋은 날이에요', '빗소리를 들으면 부침개 생각이 나요'],
  drizzle: ['이 정도 비는 맞을 만해요. 심어둔 나무도 좋아할 거예요'],
  storm: ['천둥 치는 날에는 큰 나무 밑에 서 있지 마세요', '바람이 이렇게 불면 배는 날아가듯 간대요'],
  snow: ['눈이 쌓이면 집 앞에 눈사람을 만들 거예요', '첫 발자국은 제가 찍으려고 했는데요'],
  blizzard: ['눈보라가 치면 문이 안 열려요. 창으로 드나들어요'],
  fog: ['안개가 짙어서 우리 집도 두 번 지나쳤어요'],
  sand: ['모래바람이 부는 날에는 말을 아껴요. 입에 모래가 들어가거든요'],
};

// season: 고향에서 지금이 철인 축제. 없으면 undefined, yardless: 그 축제를 열려면 놀이마당이 있어야 하는데 아직 없는지
// torn: 지붕이 뜯겼는지, glad: 내가 지붕을 고쳐줬는지, moon: 그믐회의 이야기(game.chance.moon), hushed: 그믐회 때문에 뒤숭숭한지
function chatOf({ folk, no, floor, walk }, { sky, torn, glad, moon = {}, rumor, hushed, season, yardless, work, full, stored, ease, porter, fun, rider, cozy }) {
  const from = VILLAGES[folk.from].name;
  const thing = work ? ITEMS[yieldsOf(work).item].name : '재료';
  const lines = [
    ...(SKY_CHATS[sky] || []),
    ...(glad ? ['지붕 고쳐주신 거, 우리 식구가 두고두고 이야기해요. 오늘은 두 사람 몫을 할게요'] : []),
    ...(hushed ? ['밤마다 등불이 마을을 돌아다녀요. 다들 창문으로 내다보느라 잠을 못 자요', '두건 쓴 사람 이야기 들었어요? 다들 그 얘기만 하느라 일이 안 돼요'] : []),
    ...((moon.end === 'steal' && moon.back && ['달이 어디 갔을까요? 어제는 분명히 있었는데', '달이 없으니 밤길이 캄캄해요. 괜히 하늘만 자꾸 봐요']) || (moon.end === 'keep' && ['요즘 달이 유난히 밝지 않아요? 누가 닦아놓은 것 같아요']) || []),
    ...(rumor ? [`들으셨어요? ${rumor}`] : []),
    ...(season && yardless ? [`${season.name}인데 놀 데가 없으니 허전하네요. 놀이마당만 있으면 ${season.dance}${objectOf(season.dance)} 출 텐데요`] : []),
    ...(season && !yardless ? [`지금쯤 고향에서는 ${season.name}${subjectOf(season.name)} 한창이겠네요. ${season.dance}${objectOf(season.dance)} 추던 때가 그리워요`] : []),
    ...feastsOf(folk.from).map(({ hint }) => `${VILLAGES[folk.from].name} 이야기 하나 해드릴까요? ${hint}`),
    ...(porter ? ['둘이서 하니 훨씬 빨리 쌓여요. 나르는 건 저한테 맡겨주세요'] : []),
    ...((ease.well && ease.road && ['우물도 가깝고 길도 좋으니 힘이 절로 나요. 남들보다 두 배로 모으고 있어요']) || [ease.well ? '출근길에 풀이 무릎까지 와요. 길이 나면 날아다닐 텐데요' : '물 길으러 다녀오면 아침이 다 가요. 우물이 가까우면 좋겠어요']),
    ...((work && {
      lumber: ['도끼질은 저한테 맡기고 여행 다녀오세요', '오늘 벤 나무도 차곡차곡 쌓아뒀어요'],
      quarry: ['돌은 결을 보고 쪼개야 해요', '집 지을 때 쓸 돌은 걱정 마세요'],
      loom: ['이번 옷감은 색이 참 곱게 나왔어요', '옷감은 어느 마을에 가져가도 잘 팔려요'],
      ranch: ['여물을 잘 먹으니 털에 윤이 나요', '같은 동물이 둘이면 새끼를 낳아요. 자리만 비워두세요'],
      pit: [`갱도 안은 여름에도 서늘해요. ${thing}${objectOf(thing)} 잔뜩 캐둘게요`, '산을 두드려 보면 어디를 파야 할지 소리로 알아요'],
      cement: ['돌을 굽고 빻아서 물에 개면 돌보다 단단해져요', '시멘트만 있으면 하늘까지도 지을 수 있어요'],
      smelter: ['용광로 앞은 한겨울에도 땀이 나요. 대신 손은 시릴 틈이 없어요', '빨간 쇳물이 흐를 때는 다들 말없이 구경해요. 저도 아직 그래요'],
      ironmine: ['여기 땅은 파면 팔수록 붉은 철광석이 나와요', '이제 철 때문에 먼 길을 다니지 않아도 돼요'],
      patch: work.crop
        ? [`올해 ${thing} 좀 보세요. 이런 풍년은 저도 처음이에요`, '거둘 때는 허리가 아픈데 이상하게 콧노래가 나와요']
        : ['곡식은 농부의 발소리를 듣고 자란대요. 그래서 자꾸 들여다봐요', `꿈에 ${thing}${subjectOf(thing)} 산더미처럼 쌓였어요. 올해는 뭔가 될 것 같아요`, '밭은 거짓말을 안 해요. 물을 준 만큼 돌려주거든요'],
      derrick: ['땅속 깊은 데서 검은 기름이 올라와요', '밤에도 불빛이 환해서 외롭지 않아요'],
      forge: ['벽돌은 잘 말려서 구워야 단단해요', '벽돌이 넉넉하면 집을 아파트로 키울 수 있어요'],
    }[work.kind]) || ['저도 일할 곳이 있으면 좋겠어요. 일터를 지어주세요', '오늘은 집 앞에서 쉬고 있어요']),
    ...fun.map((item) => FUN_CHATS[RECIPES[item.kind].land ? 'wonder' : item.kind]?.(titleOf(item))).filter(Boolean),
    ...(floor ? ['위층이라 아침 해가 제일 먼저 들어요'] : []),
    ...(rider ? ['버스 맨 앞자리에 앉으면 마을이 한눈에 보여요', '출근길에 버스에서 한숨 더 잤어요. 내릴 곳은 몸이 알아요'] : []),
    ...((cozy.more && ['밤이면 풀벌레 소리만 들려요. 푹 자고 나면 일이 절로 돼요', '우리 동네 자랑 좀 할게요. 조용하지, 놀 데 많지, 이웃 좋지!']) || (!cozy.quiet && ['집 옆이 바로 일터라 지각은 안 하는데, 새벽부터 쿵쿵 소리에 깨요']) || []),
    `${from}에서 왔어요. 여기도 참 마음에 들어요`,
    '밤에 멀리서도 보이게 창에 불을 켜둘게요',
  ];
  // 모자란 것과 자리가 꽉 찬 것은 다른 말보다 먼저, 그다음부터는 다른 말과 번갈아 한다.
  const need = (torn && '지붕이 날아가서 누우면 별이 보여요. 낭만은 있는데 잠은 안 와요. 담장이라도 있었으면 바람이 비켜 갔을 텐데') || (work?.short && `${ITEMS[work.short].name}${subjectOf(ITEMS[work.short].name)} 모자라서 쉬고 있어요. 가까운 창고에 넣어주세요`) || (full && (stored ? `창고에 ${thing} 둘 자리가 없어서 쉬고 있어요. 좀 꺼내 가세요` : '쌓아둘 데가 없어서 쉬고 있어요. 가져가시거나 창고를 지어주세요'));
  const turn = need === walk.need ? walk.chats : 0;
  const line = need && turn % 2 === 0 ? need : lines[(no + (turn >> (need ? 1 : 0))) % lines.length];
  Object.assign(walk, { need, chats: turn + 1, heed: 3 });
  return `${folk.name}: ${line}`;
}
