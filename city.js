// 도시: 가게 일곱 가지와 백화점, 빌딩. 어디에 어떤 조건으로 짓고, 무엇을 어떻게 파는지. 모형은 shops.js와 towers.js에, 거리의 모습은 streets.js에 있다.
//
// 마을이 크면 가게가, 도시가 되면 백화점과 사무 빌딩이 선다(RECIPES와 GROWS의 city: 마을이 몇 단계여야 하는지. town.js의 STAGES).
// 가게는 이웃을 손님으로 받는다: 가까운 창고에 있는 '팔 물건'을 조금씩 꺼내 팔고, 번 돈은 내 주머니로 들어온다(sellAt). 많이 벌고 적게 버는 것은 이웃의 수가 정하고, 물건의 값은 얼마나 아껴 파는지를 정한다.
// 빌딩에서 일하는 사람들은 가까운 일터를 거든다(town.js의 firmOf). 가게는 편의시설 한 가지로, 백화점은 여러 가지로 친다(fun).
// 저장하는 것은 가게의 shelf(고른 '팔 물건'들) 하나다. 고른 적이 없으면 없다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const CITY = {
  spend: [3, 5.5], // 이웃 한 명이 한 달에 가게 한 곳에서 쓰는 돈. [처음, 크게 키운 다음]
  mall: [5, 9], // 백화점에서는 이만큼에
  range: 1, // 진열한 물건의 가짓수마다 이만큼 더 쓴다.
  ranges: 12, // 가짓수는 이만큼까지만 센다.
  dear: 1.5, // 가게에서는 제값의 몇 배에 파는지
  leave: 10, // 내가 쓸 것으로 창고에 남겨두는 개수
  gift: 4, // 백화점에서 사는 다른 나라 특산물은 그 나라에서 사는 값의 몇 배인지. 되팔아서는 남지 않게 한다.
  walk: 0.75, // 가게 앞에 비워두는 보도의 너비(키)
  deck: { high: 0.93, out: 2.7, down: [8, 62], pitch: 60, wide: 24, time: 1.9 }, // 전망대: 눈의 높이(건물 높이의 몇 배), 벽에서 앞으로 나온 거리(키), 내려다보는 각도의 끝과 끝(도), 처음에 기울인 정도, 렌즈를 넓히는 정도(도), 올라가는 시간(초)
  firm: [0.5, 1, 2], // 빌딩이 가까우면 일터가 이만큼 더 모은다. [사무 빌딩, 고층 빌딩, 마천루]. 가장 높은 것 하나만 센다.
};

/* ---------- 짓는 것 ---------- */

const [CITY_VILLAGE, CITY_TOWN, CITY_METRO, CITY_WORLD] = [2, 3, 4, 5]; // STAGES의 '마을', '도시', '대도시', '세계 도시'
// 가게마다: 이름, 한마디, 재료, 파는 것, 처음부터 모두 내놓는지(open). 귀한 것을 파는 가게는 내가 골라야 판다.
const STORES = {
  fruiter: { name: '과일 가게', called: '과일 가게를', effect: '제철 과일이 반짝반짝. 이웃이 장바구니를 들고 나와요', needs: { wood: 30, stone: 24, money: 30 }, sells: ['grape', 'mandarin', 'olive', 'date', 'corn', 'potato'], open: true,
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#4f9a4a"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="M5 18h18v3H5z" fill="#8a5c34"/><circle cx="8" cy="17" r="2.300" fill="#e0483a"/><circle cx="12.500" cy="17" r="2.300" fill="#f0a02e"/><circle cx="17" cy="17" r="2.300" fill="#7fb84a"/><circle cx="21" cy="17" r="2" fill="#8a4a9a"/>' },
  bakery: { name: '빵집', called: '빵집을', effect: '골목 끝까지 고소한 냄새가 나요. 다이어트는 내일부터예요', needs: { wood: 30, stone: 34, money: 40 }, sells: ['wheat', 'corn', 'rice'], open: true,
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#c98a4a"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="M6 20c0-5 4-6 8-6s8 1 8 6c0 2-1 3-2 3H8c-1 0-2-1-2-3z" fill="#d99a4a"/><path d="m10 16 2 4M14 15.500l1.500 4M18 16l1 3.500" stroke="#8a5c2e" stroke-width="1.500" stroke-linecap="round"/>' },
  fishmonger: { name: '생선 가게', called: '생선 가게를', effect: '바다가 얼음 위에 누워 있어요. 고양이 손님은 외상이에요', needs: { wood: 36, stone: 28, money: 40 }, sells: ['bluefish', 'whitefish', 'salmon', 'tuna', 'squid', 'octopus', 'shrimp', 'crab', 'lobster', 'clam'], open: true,
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#3f7fb5"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="M4 21h20v3H4z" fill="#dcecf4"/><path d="M6 18.500c3-4 9-4 12-.500l4-2.500-1 3.500 1 3.500-4-2.500c-3 3.500-9 3-12-1.500z" fill="#7fa6bf"/><circle cx="9.500" cy="18" r=".900" fill="#1f2229"/>' },
  butcher: { name: '정육점', called: '정육점을', effect: '저울 바늘이 살짝 넘어도 웃으며 싸줘요', needs: { wood: 36, stone: 28, money: 40 }, sells: ['meat'], open: true,
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#c8443a"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="M8 19c0-4 4-5 7-4s5 3 4 6-5 3-8 2-3-2-3-4z" fill="#c8443a"/><path d="M10 19c0-2 3-3 5-2s3 2 2 3.500-7 .500-7-1.500z" fill="#f7d7cc"/><path d="m18 17 3.500-2.500" stroke="#f7f1e3" stroke-width="2" stroke-linecap="round"/>' },
  florist: { name: '꽃집', called: '꽃집을', effect: '사과할 일이 있는 이웃이 유난히 자주 들러요', needs: { wood: 30, stone: 24, money: 30 }, sells: ['tulip', 'lavender', 'sunflower'], open: true,
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#d9779a"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="M10 24v-5M14 24v-7M18 24v-5" stroke="#5f9a48" stroke-width="1.500"/><circle cx="10" cy="18" r="2.500" fill="#e8413c"/><circle cx="14" cy="16" r="2.500" fill="#f7c32e"/><circle cx="18" cy="18" r="2.500" fill="#8a6cc4"/><path d="M8 22h12l-1 3H9z" fill="#c9703f"/>' },
  tailor: { name: '옷 가게', called: '옷 가게를', effect: '거울 앞에서는 누구나 한 바퀴 돌아봐요', needs: { wood: 44, stone: 34, money: 60 }, sells: ['cloth', 'cotton', 'hide', 'silk', 'alpaca'],
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#7a5fa8"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#f7f1e3"/><path d="m10 14 4 1.500 4-1.500 3 3-2 2-1-1v6h-8v-6l-1 1-2-2z" fill="#4f8fc4"/><path d="M14 15.500v8.500" stroke="#f7f1e3" stroke-width="1"/>' },
  jeweler: { name: '보석 가게', called: '보석 가게를', effect: '유리 너머가 밤하늘보다 반짝여요. 지문은 남기지 말아주세요', needs: { wood: 40, stone: 50, iron: 3, money: 100 }, sells: ['silver', 'jade', 'gold', 'gem', 'opal'],
    icon: '<path d="M4 12h20v13H4z" fill="#f3ead8"/><path d="M2 6h24l1 7H1z" fill="#2f4a6b"/><path d="M6 6h4l-.500 7h-4zM14 6h4l.300 7h-4.300zM22 6h4l1 7h-4.200z" fill="#e8b94a"/><path d="M10 15h8l3 3.500-7 6.500-7-6.500z" fill="#7fd6e8"/><path d="M10 15h8l3 3.500H7z" fill="#c3f0f7"/><path d="m11 18.500 3 6 3-6" fill="none" stroke="#3f9ab5"/>' },
};
const GROWN_STORE_ICON = (icon) => `<path d="M5 1h18v7H5z" fill="#e6d3b8"/><path d="M7 2.500h3v4H7zM12.500 2.500h3v4h-3zM18 2.500h3v4h-3z" fill="#ffd968"/>${icon}`;
const landOf = ({ home, style }) => style || home;
Object.entries(STORES).forEach(([kind, { name, called, effect, needs, sells, open, icon }]) => {
  RECIPES[kind] = { group: 'city', city: CITY_VILLAGE, name, called, effect, needs, months: 3, takes: '석 달', seconds: 4.8, sells, open, icon };
  GROWS[kind] = [{
    city: CITY_TOWN, name: (item) => `큰 ${STYLE_NAMES[kind][landOf(item)] || name}`, gift: '위층까지 물건이 가득해요. 손님도 곱절이에요', needs: { brick: 40, cement: 20, money: Math.round(needs.money * 3) }, months: 5, takes: '다섯 달', seconds: 5.6, icon: GROWN_STORE_ICON(icon),
  }];
  GROWN[kind] = [kind, `${kind} 1`];
});
// nations: 퀘스트를 모두 끝낸 나라가 이만큼은 있어야 짓거나 키운다(life.js의 finishedNow). 어느 나라에서 끝냈는지는 상관없다.
// local: 어느 나라 모습인지 고르지 않는다. 그 나라의 백화점과 마천루는 그 나라에 가서 지어야 볼 수 있다.
RECIPES.mall = {
  group: 'city', city: CITY_TOWN, nations: 3, local: true, name: '백화점', called: '백화점을', effect: '무엇이든 다 있어요. 잠깐만 구경하자던 이웃이 해 질 녘에 나와요', needs: { brick: 120, cement: 80, iron: 8, money: 500 }, months: 9, takes: '아홉 달', seconds: 7, clears: true, sells: true, fun: 3,
  icon: '<path d="M2 9h24v17H2z" fill="#ece2cc"/><path d="M1 6h26v3.500H1z" fill="#8a3f4a"/><path d="M4 11.500h4v4H4zM10 11.500h8v4h-8zM20 11.500h4v4h-4z" fill="#ffd968"/><path d="M4 18h5v5H4zM19 18h5v5h-5z" fill="#7fb6cc"/><path d="M11 17.500h6V26h-6z" fill="#5f4129"/><path d="M12 19h1.700v6H12zM14.400 19H16v6h-1.600z" fill="#ffd968"/><path d="M3 17h7v1.300H3zM18 17h7v1.300h-7z" fill="#c8443a"/><path d="M14 1v5" stroke="#8a8f96" stroke-width="1.200"/><path d="M14 1c2 .500 3 1 5 .500v3c-2 .500-3 0-5-.500z" fill="#c8323c"/>',
};
GROWS.mall = [{
  city: CITY_METRO, nations: 4, name: ({ home }) => MALL_NAMES[home] || '대형백화점', gift: '이 나라에서 가장 이름난 백화점이 돼요. 문 열기 전부터 줄을 서요', needs: { brick: 200, cement: 160, stone: 120, iron: 16, money: 1400 }, months: 11, takes: '열한 달', seconds: 8, fun: 6,
  icon: '<path d="M1 11h26v15H1z" fill="#ece2cc"/><path d="M0 9h28v2.500H0z" fill="#8a3f4a"/><path d="M8 9c0-4 2.500-6 6-6s6 2 6 6z" fill="#3f8f8a"/><path d="M13.500 0h1v3.500h-1z" fill="#e8b94a"/><path d="M3 13h3.500v3.500H3zM8 13h3.500v3.500H8zM16.500 13H20v3.500h-3.500zM21.500 13H25v3.500h-3.500zM3 18.500h3.500V24H3zM8 18.500h3v5.500H8zM17 18.500h3V24h-3zM21.500 18.500H25V24h-3.500z" fill="#ffd968"/><path d="M12 13h4v13h-4z" fill="#8a3f4a"/><path d="M12.700 18h1v7h-1zM14.300 18h1v7h-1z" fill="#ffd968"/><circle cx="14" cy="7" r="1.700" fill="#fbf8f0" stroke="#8a5c34" stroke-width=".700"/>',
}];
RECIPES.hirise = {
  group: 'city', city: CITY_TOWN, nations: 2, local: true, firm: true, name: '사무 빌딩', called: '사무 빌딩을', effect: '넥타이를 맨 이웃들이 가까운 일터의 일을 척척 거들어요', needs: { brick: 90, cement: 80, iron: 8, money: 300 }, months: 8, takes: '여덟 달', seconds: 6.6, clears: true,
  icon: '<path d="M5 6h18v20H5z" fill="#d9d3c3"/><path d="M4 4h20v2.500H4z" fill="#8a8f96"/><path d="M7 9h14v2.500H7zM7 13h14v2.500H7zM7 17h14v2.500H7z" fill="#7fb6cc"/><path d="M7 9h3v2.500H7zM14 13h3v2.500h-3zM18 17h3v2.500h-3zM10 17h2v2.500h-2z" fill="#ffd968"/><path d="M11.500 21h5v5h-5z" fill="#4a5360"/>',
};
GROWS.hirise = [
  { city: CITY_METRO, nations: 3, name: () => '고층 빌딩', gift: '유리창에 구름이 비쳐요. 승강기를 타면 귀가 먹먹해요', needs: { cement: 160, brick: 60, steel: 16, money: 800 }, months: 10, takes: '열 달', seconds: 7.4,
    icon: '<path d="M8 2h12v24H8z" fill="#7fa6bf"/><path d="M8 2h12v1.500H8zM8 6.500h12V8H8zM8 11h12v1.500H8zM8 15.500h12V17H8zM8 20h12v1.500H8z" fill="#e6edf0"/><path d="M9 4h3v2H9zM16 8.500h3v2h-3zM12 13h3v2h-3zM9 17.500h3v2H9z" fill="#ffd968"/><path d="M4 22h20v4H4z" fill="#c9c5ba"/><path d="M11 22h6v4h-6z" fill="#4a5360"/>' },
  { city: CITY_WORLD, nations: 5, name: ({ home }) => TOWER_NAMES[home] || '마천루', gift: '이 나라에서 가장 이름난 마천루가 돼요. 꼭대기에는 전망대가 있어요', needs: { cement: 300, stone: 160, steel: 36, money: 2400 }, months: 12, takes: '한 해', seconds: 9,
    icon: '<path d="M14 0v5" stroke="#8a8f96" stroke-width="1.200"/><path d="m10 8 4-5 4 5v18h-8z" fill="#5f8fb5"/><path d="M6 13h5v13H6zM17 11h5v15h-5z" fill="#7fa6bf"/><path d="M11.500 9h1.500v2h-1.500zM15 13h1.500v2H15zM11.500 17H13v2h-1.500zM15 21h1.500v2H15zM7.500 15H9v2H7.500zM8 20h1.500v2H8zM18.500 14H20v2h-1.500zM19 19h1.500v2H19z" fill="#ffd968"/><path d="M2 25h24v2H2z" fill="#c9c5ba"/><circle cx="14" cy="1" r="1" fill="#ff5a4a"/>' },
];
Object.assign(GROWN, { mall: ['mall', 'mall 1'], hirise: ['hirise', 'hirise 1', 'hirise 2'] });

const isStore = ({ kind }) => Boolean(RECIPES[kind].sells); // 가게와 백화점
const hasDeck = ({ kind, tier = 0 }) => kind === 'hirise' && tier === GROWS.hirise.length; // 전망대가 있는 마천루인지

/* ---------- 장사 ---------- */

// 진열장에 내놓은 것들
const shelfOf = (store) => store.shelf || (RECIPES[store.kind].open ? RECIPES[store.kind].sells : []);
// 가게에서 하나를 파는 값
const priceIn = (item) => Math.max(Math.round(plainWorth(item) * CITY.dear), 2);
// 이웃 한 명이 한 달에 그 가게에서 쓰는 돈. kinds: 지금 살 수 있는 물건의 가짓수
const spendAt = ({ kind, tier = 0 }, kinds) => (RECIPES[kind].sells === true ? CITY.mall : CITY.spend)[tier] + CITY.range * (Math.min(kinds, CITY.ranges) - 1);
// passed달 동안 판다. folks: 그 마을의 이웃 수, same: 손님을 나눠 갖는 같은 가게의 수, stockOf(물건): 내줄 수 있는 개수, take(물건, 개수): 창고에서 꺼내기
// 번 돈을 준다. 팔 것이 없으면 store.bare가 켜진다. store.till: 손님이 쓰려고 들고 온 돈(둘 다 저장하지 않는다)
function sellAt(store, passed, { folks, same, stockOf, take }) {
  const wares = shelfOf(store).map((id) => ({ id, price: priceIn(id), many: stockOf(id) })).filter(({ many }) => many > 0);
  store.bare = !wares.length;
  if (!wares.length || !folks) {
    store.till = 0;
    return 0;
  }
  store.till = (store.till || 0) + (passed * folks * spendAt(store, wares.length)) / same;
  let sum = 0;
  for (;;) {
    const [best] = wares.filter(({ price, many }) => many > 0 && price <= store.till).sort((a, b) => b.many - a.many); // 많이 쌓인 것부터 나간다.
    if (!best) break;
    const n = Math.min(best.many, Math.floor(store.till / best.price), 5);
    take(best.id, n);
    best.many -= n;
    store.till -= n * best.price;
    sum += n * best.price;
  }
  if (wares.every(({ many }) => !many)) store.till = 0;
  return sum;
}

/* ---------- 길가에 나란히 세우기 ---------- */

const FRONTS = { mall: 2.35, hirise: 2.3 }; // 건물 한가운데에서 앞쪽 끝까지(키). 가게는 땅 크기만큼이다.
// 차도의 가장자리에서 건물 한가운데까지. 보도가 지나갈 자리를 남긴다.
const setbackOf = (kind) => Math.max(HOME_SIZE[kind].size + 0.25, (FRONTS[kind] || HOME_SIZE[kind].size) + CITY.walk + 0.05);
// 가까운 차도를 바라보고, 옆 가게가 있으면 틈 없이 나란히 붙는 자리 { up, way }를 준다. 차도가 멀면 null
// near: 누른 자리, me: 내가 선 자리(길 한가운데를 누르면 내가 있는 쪽에 세운다), except: 옮기는 중인 건물
function buildFronts({ roads, homes }) {
  const [side, off] = [new THREE.Vector3(), new THREE.Vector3()];
  return (kind, near, me, except) => {
    const { size } = HOME_SIZE[kind];
    const footOf = (at) => roads.footOf(at, (road) => WAYS[road.kind].lanes, (road) => WAYS[road.kind].wide / BODY + setbackOf(kind) + 1.8);
    let foot = footOf(near);
    if (!foot) return null;
    side.crossVectors(foot.way, foot.point).normalize();
    const which = Math.sign(off.subVectors(near, foot.point).dot(side)) || Math.sign(off.subVectors(me, foot.point).dot(side)) || 1;
    const seat = () => foot.point.clone().addScaledVector(side.crossVectors(foot.way, foot.point).normalize(), (which * (WAYS[foot.road.kind].wide + setbackOf(kind) * BODY)) / RADIUS).normalize();
    let up = seat();
    const roomBy = (item) => ((size + HOME_SIZE[item.kind].size - 0.03) * BODY) / RADIUS;
    let next = null;
    let least = Infinity;
    homes.list.forEach((item) => {
      if (item === except || item.relic || RECIPES[item.kind]?.group !== 'city') return;
      const gap = item.up.distanceTo(up) - roomBy(item);
      if (gap < (0.9 * BODY) / RADIUS && gap < least) [next, least] = [item, gap];
    });
    // 길이 휘어 있으면 한 번에 맞지 않아서 몇 번 되풀이한다.
    for (let i = 0; next && i < 3; i += 1) {
      off.subVectors(up, next.up);
      const along = off.dot(foot.way);
      const want = (Math.sign(along) || 1) * Math.sqrt(Math.max(roomBy(next) ** 2 - (off.lengthSq() - along * along), 0));
      const moved = footOf(foot.point.clone().addScaledVector(foot.way, want - along).normalize());
      if (!moved) break;
      foot = moved;
      up = seat();
    }
    return { up, way: foot.point.clone().sub(up) };
  };
}
