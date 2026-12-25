// 인생지구본: 태어날 나라를 고르고, 지구를 걸어 다니며 나무와 돌을 모은다.
// 땅과 바다는 earth.js, 나무와 돌은 nature.js, 사람은 walker.js, 동물과 말은 beasts.js, 동물이 사는 고장은 lands.js, 탈것은 rides.js, 집은 homes.js, 아파트와 공장 모형은 flats.js, 목장과 마구간과 묶은 동물은 ranch.js, 헬리콥터와 헬기장은 heli.js, 내가 깐 길은 roads.js, 내 마을은 town.js, 마을은 village.js, 가방과 만들기는 making.js, 다음 할 일은 todos.js, 되감기와 엔딩은 story.js, 낮밤은 daylight.js, 같이 쓰는 도구는 tools.js에 있다.

const RADIUS = 0.4624;
const EARTH_KM = 6371;

// 여기 숫자를 바꾸면 느낌이 달라진다. 사람 키(BODY)는 tools.js에 있다.
const LIFE = {
  startAge: 15,
  endAge: 80,
  startMonth: 3, // 0이 1월. 봄에 시작한다.
  monthSeconds: 45, // 걷거나 일하는 동안 몇 초에 한 달이 가는지. 가만히 있으면 나이를 먹지 않는다.
  speed: 3.7 * BODY, // 1초에 걷는 거리
  bag: 8, // 가방 칸 수. 한 칸에 같은 물건이 STACK개까지 쌓인다.
  swing: 0.52, // 한 번 휘두르는 시간(초)
  look: 14 * BODY, // 처음 카메라 거리
  touch: 12 * BODY, // 이보다 멀면 할 일에 가는 길을 화살표로 알려준다.
  hail: 60 * BODY, // 배가 이만큼 가까이 있으면 짐칸을 쓸 수 있다.
  work: 14 * BODY, // 일터가 이만큼 가까이 있으면 그곳에서 만들 수 있다.
  plan: 40 * BODY, // 지을 자리는 이만큼 떨어진 데까지 고를 수 있다.
  nearest: 5.8 * BODY, // 가장 가까이 볼 때
  farthest: 0.95, // 지구 전체를 볼 때
  close: 47 * BODY, // 이보다 멀어지면 지구를 위에서 보는 쪽으로 넘어간다.
  reach: 74 * BODY, // 이보다 멀면 채집하지 않는다.
  pitch: 31, // 내려다보는 각도
};

// 화면을 얼마나 촘촘하게 그릴지. 촘촘할수록 또렷하지만 느리다.
const SHARP = {
  most: 2, // 화면이 더 촘촘해도 이 배수까지만
  dots: 3e6, // 화면 전체의 점이 이보다 많으면 배수를 낮춘다. 1배 밑으로는 내리지 않는다.
  slow: 21, // 한 장에 이보다 오래 걸리면(ms) 느린 것으로 보고
  step: 0.8, // 이만큼씩 더 낮춘다.
  least: 0.6,
};

// 태어날 수 있는 나라와 처음 서는 자리
const HOMES = { 대한민국: [36.5, 127.8], 일본: [35.1, 136.6], 중국: [34.2, 112.5] };

const SAVE_KEY = 'life-globe-2'; // 나무와 돌의 자리가 바뀌면(NATURE_LOOK의 개수 등) 번호를 올린다. 벤 나무를 번호로 기억하기 때문이다.
const RELIC_KEY = 'life-globe-relics'; // 지난 생에서 하나씩 남긴 건물
const SACK_KEY = 'life-globe-sack'; // 재료창을 펼쳐뒀는지
const RELICS = 12; // 유적은 이만큼까지. 넘으면 오래된 것부터 사라진다.
const $ = (id) => document.getElementById(id);

/* ---------- 저장 ---------- */

// 저장이 막힌 브라우저에서도 게임은 돌아가야 한다.
function readSave() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    return save?.home in HOMES ? save : null;
  } catch {
    return null;
  }
}
function writeSave(save) {
  try {
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    else localStorage.removeItem(SAVE_KEY);
  } catch { /* 저장 공간이 없으면 이번 판만 이어진다. */ }
}
function readRelics() {
  try {
    const list = JSON.parse(localStorage.getItem(RELIC_KEY));
    return Array.isArray(list) ? list.filter(({ kind }) => kind in HOME_SIZE) : [];
  } catch {
    return [];
  }
}
function writeRelics(list) {
  try {
    localStorage.setItem(RELIC_KEY, JSON.stringify(list));
  } catch { /* 이번 판에만 남는다. */ }
}

/* ---------- 게임 ---------- */

async function init() {
  THREE = await import('three');
  const [{ RoomEnvironment }, { mergeGeometries }] = await Promise.all([
    import('three/addons/environments/RoomEnvironment.js'),
    import('three/addons/utils/BufferGeometryUtils.js'),
  ]);
  const [canvas, stage] = [$('canvas'), $('stage')];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.002, 10);
  const room = new THREE.PMREMGenerator(renderer);
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  room.dispose();
  const key = new THREE.DirectionalLight('#fff4e2', 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0003;
  Object.assign(key.shadow.camera, { near: 0.1, far: 0.5 });
  const rim = new THREE.DirectionalLight('#dce6ff', 0.8);
  scene.add(key, key.target, rim, rim.target);

  const uniforms = {
    uTime: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uYear: { value: 0 },
    uAir: { value: new THREE.Color() }, uHaze: { value: 0 }, uWalker: { value: new THREE.Vector3(0, 1, 0) }, uAfloat: { value: 0 }, uAloft: { value: 0 }, uWide: { value: 0 }, // uAfloat: 배를 탄 정도(0~1), uAloft: 나는 정도(0~1), uWide: 멀리서 볼 때 길이 넓어지는 정도
  };
  const earth = buildEarth({ scene, radius: RADIUS, uniforms });
  const mountains = buildMountains({ scene, mergeGeometries, radius: RADIUS, uniforms, landAt: earth.heightAt });
  const { heightAt } = mountains; // 산비탈까지 센 땅의 높이
  const nature = buildNature({ scene, mergeGeometries, radius: RADIUS, uniforms, map: earth.map, heightAt, mountains });
  mountains.meet(nature);
  const daylight = buildDaylight({ scene, uniforms });
  const paint = buildPaint(uniforms);
  const walker = buildWalker(mergeGeometries, paint);
  const fleet = buildFleet({ scene, mergeGeometries, paint, glow: buildPaint(uniforms), glass: buildPaint(uniforms) });
  const gusts = buildGusts(scene);
  const homes = buildHomes({ scene, mergeGeometries, uniforms, heightAt, nature, mountains });
  const roads = buildRoads({ scene, mergeGeometries, uniforms, heightAt, nature });
  const villages = buildVillages({ scene, mergeGeometries, paint, heightAt, nature, homes, mountains, radius: RADIUS });
  villages.show({});
  const smoke = buildSmoke(scene, heightAt);
  const beasts = buildBeasts({ scene, mergeGeometries, uniforms, paint, heightAt, nature, villages, girth: (node) => girth(node) });
  const { steed } = beasts;
  const keeperOf = (node) => (node.beast ? beasts : nature); // 채집하는 동안 흔들고 쓰러뜨리는 일을 맡은 쪽
  // 지난 생의 유적. 자리에 있던 나무와 바위는 치운다.
  const relics = [];
  // 건물이 서는 자리. 산이 여기를 덮지 않게 비켜 세운다.
  const clearingOf = ({ kind, up }) => ({ up: up.isVector3 ? up : new THREE.Vector3().fromArray(up), far: (HOME_SIZE[kind].size + 0.5) * BODY });
  function addRelic({ kind, up, way, home, by, tier = 0 }) {
    const at = new THREE.Vector3().fromArray(up);
    nature.clear(at, HOME_SIZE[kind].size * BODY);
    relics.push(homes.add({ kind, up: at, way: new THREE.Vector3().fromArray(way), home, by, tier, relic: true }));
    if (relics.length > RELICS) homes.remove(relics.shift());
  }
  mountains.fit(readRelics().map(clearingOf));
  readRelics().forEach(addRelic);
  const coastAt = await buildCoast();
  walker.object.visible = false;
  scene.add(walker.object);
  const chips = buildChips(scene);
  // 지금 채집할 수 있는 것 둘레의 고리
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.85, depthWrite: false }));
  ring.visible = false;
  scene.add(ring);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let [width, height] = [1, 1];
  let clock = 0;
  let last = performance.now();
  let sinceSave = 0;
  let sunShift = 0.47; // 태어난 자리에서 아침에 시작한다.

  // 지금 상태. months: 시작하고 지난 달 수, bag: 가방, tools: 만든 도구, hold: 배의 짐칸, trunk: 헬리콥터의 짐칸, boat: 바다 탈것 { kind 종류, up 자리, way 앞쪽 }, sky: 하늘 탈것(boat와 같은 모양), horse: 지금 타는 말 { up, way, breed 이름, look 모습, aboard 배에 실었거나 헬리콥터에 매달았는지 }, playing: 시작 화면을 지났는지
  // money: 돈, villages: 마을마다 들어준 부탁 수, plans: 가진 설계도, trees: 심은 나무 { node, born 심은 때(달), no 번호 }. 지은 집은 homes.list에 mine으로 있다.
  // pin: 골라둔 다음 할 일(todos.js). 없으면 알아서 권한다.
  // coming: 다음 이웃이 이사 올 때(달). 올 사람이 없으면 0. 이웃과 일터에 쌓인 것은 homes.list에 붙어 있다(town.js). stage: 내 마을을 가장 크게 키운 단계(STAGES의 차례)
  // 깐 길은 roads.list에 있다.
  // peaks: 꼭대기에 깃발을 꽂은 이름난 산들(peaks.js의 이름), met: 만나본 이름난 산들
  // herd: 밧줄에 묶여 따라오는 동물들. 목장과 마구간의 동물은 homes.list에 붙어 있다(ranch.js).
  // log: 살아온 이야기(story.js), tally: 걷고(walk) 배 타고(sail) 날고(fly) 말 탄(ride) 거리(km), 번 돈
  const game = { playing: false, home: '', months: 0, bag: emptyBag(), hold: emptyBag(), trunk: emptyBag(), tools: {}, boat: null, sky: null, horse: null, herd: [], money: 0, villages: {}, plans: {}, trees: [], pin: '', coming: 0, stage: 0, peaks: [], met: [], log: [], tally: { walk: 0, sail: 0, fly: 0, ride: 0, earned: 0 } };
  const rideOf = () => RIDES[game.boat?.kind]; // 지금 가진 배의 성능
  const rideInSky = () => RIDES[game.sky?.kind]; // 지금 가진 하늘 탈것의 성능
  const heli = () => game.sky?.kind === 'heli';
  const slotOf = (id) => (RIDES[id].path === 'sky' ? 'sky' : 'boat'); // 배와 하늘 탈것은 따로 하나씩 가진다.
  const has = (id) => (RIDES[id] ? game[slotOf(id)]?.kind === id : Boolean(workOf(id)));
  const riding = () => me.sailing || me.flying;
  // forward: 바라보는 쪽, goal: 걸어가는 자리 { up, node, then 다 가서 할 일, rope 동물을 잡지 않고 묶으러 가는지 }, work: 하고 있는 채집 { node, hits, beat, rope }, stuck: 못 나아간 시간
  // sailing: 배를 타고 있는지, pace: 배가 나아가는 정도(0~1), lean: 배가 도는 쪽(-1~1), hop: 탈것과 땅 사이를 뛰는 중, craft: 만드는 중, show: 다 만든 도구를 들어 보이는 중
  // heading과 best: 지금 가는 goal과 거기에 가장 가까웠던 거리, fresh: 막 만들어서 먼저 타게 할 탈것('boat'나 'sky')
  // flying: 날고 있는지, air: 지구 중심에서 바구니까지, drift: 날아가는 속도, landing: 내려앉는 중 { up 자리, goal 내린 다음 갈 곳 }, landSpot: 지금 내릴 수 있는 자리
  // spin: 헬리콥터 날개가 도는 정도(0~1), summon: 불러서 내려오는 중이면 남은 높이(사람 키의 몇 배)
  // mounted: 말을 타고 있는지, brisk: 길 위라서 빨라진 정도(1이면 그대로)
  // pave: 길을 까는 중 { road 지금 깔고 있는 길, last 마지막으로 깐 자리, laid 이번에 깐 길들, used 이번에 쓴 돌, half 돌 하나로 한 토막 더 깔 수 있는지 }, 걷어내는 중이면 { lift: true, got 이번에 돌려받은 돌 }
  // odd: 걷어낸 토막이 홀수인지. 두 토막에 돌 하나를 돌려받는다.
  // bar: 산에서 더 못 가는 까닭(BARS의 이름, 막히지 않았으면 ''), barred: 그것을 알려줄 말, held: 막힌 시간, low와 high: 지금 가는 goal까지 오르내린 높이
  // cling: 비탈에 붙어 오르는지, grip: 비탈로 몸을 돌린 정도(0~1), flag: 깃발을 꽂는 중 { peak, time, stand 설 자리 }
  // eyed: 눌러서 고른 동물. 잡을지 데려갈지 단추로 정한다.
  // looked: 눌러서 고른 내 건물 { item, goal 그때 걸어가던 자리 }. '보기' 단추로 창을 연다.
  // plan: 지을 자리를 고르는 중 { id, kind, up, way, pinned 누른 자리에 놓였는지(아니면 내 앞을 따라다닌다), grab 끌고 있으면 손끝에서 모형까지, why 못 짓는 까닭 }. 이때 goal이 있으면 지으러 걸어가는 중이다.
  const me = { up: direction(...HOMES.대한민국), forward: new THREE.Vector3(), goal: null, work: null, target: null, stuck: 0, fall: null, ground: 0, sailing: false, pace: 0, lean: 0, hop: null, craft: null, show: null, wall: 0, heading: null, best: 0, fresh: '', plan: null, flying: false, air: 0, drift: new THREE.Vector3(), landing: null, landSpot: null, spin: 0, summon: 0, mounted: false, brisk: 1, pave: null, eyed: null, bar: '', barred: '', held: 0, low: 0, high: 0, cling: false, grip: 0, flag: null };
  // up: 보고 있는 자리, north: 화면 위쪽이 가리키는 쪽, away: 거리, start: 시작할 때 내려앉는 정도(0~1)
  const cam = { up: direction(24, 118), north: new THREE.Vector3(0, 1, 0), away: LIFE.farthest, goal: LIFE.farthest, pitch: LIFE.pitch, pitchGoal: LIFE.pitch, start: 1, from: new THREE.Vector3(), title: 1, ground: 0, back: 0, wide: 0, lift: 0, show: null };
  const held = new Set();
  // 접선 방향으로 눕힌다.
  const flatten = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  flatten(cam.north, cam.up);

  /* 화면 글자 */
  const shapes = Object.entries(COUNTRY_SHAPES).map(([name, shape]) => ({ name, up: direction(...shape.center), rings: shape.rings, map: projector(shape), wide: 1.1 / shape.scale }));
  const insideAt = (up, lat, lon) => shapes.find(({ up: middle, rings, map, wide }) => {
    if (middle.distanceTo(up) > wide) return false;
    const [x, z] = map.to([lat, lon]);
    return rings.some((line) => insideRing(line, x, z));
  })?.name;
  // 국경선이 해안보다 조금 안쪽이라, 어느 나라도 아니면 바로 옆까지 살펴본다.
  const countryAt = (up) => {
    const { lat, lon } = spotOf(up);
    const beside = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.6], [0, -0.6], [0.8, 0.9], [0.8, -0.9], [-0.8, 0.9], [-0.8, -0.9]];
    return beside.reduce((name, [a, b]) => name || insideAt(up, lat + a, lon + b), '') || '';
  };
  function tell(text) {
    shown.told = clock;
    $('hint').textContent = text;
    $('hint').classList.remove('on');
    void $('hint').offsetWidth; // 같은 애니메이션을 처음부터 다시 시작한다.
    $('hint').classList.add('on');
  }
  const spare = new THREE.Vector3();
  function pop(text, up) {
    spare.copy(up).multiplyScalar(heightAt(up) + BODY * 1.5).project(camera);
    const spot = document.createElement('span');
    spot.style.transform = `translate(${(spare.x / 2 + 0.5) * width}px, ${(0.5 - spare.y / 2) * height}px)`;
    const word = document.createElement('b');
    word.textContent = text;
    word.addEventListener('animationend', () => spot.remove());
    spot.append(word);
    $('pops').append(spot);
  }
  const store = buildStore({
    game,
    size: () => bagSize((id) => game.tools[id]),
    boxes: () => [
      ...(rideOf()?.hold ? [{ id: 'hold', things: game.hold, size: rideOf().hold, near: me.sailing || farFrom(game.boat) < LIFE.hail }] : []),
      ...(rideInSky()?.hold ? [{ id: 'trunk', things: game.trunk, size: rideInSky().hold, near: me.flying || farFrom(game.sky) < LIFE.hail }] : []),
      ...depotsNow().map((depot) => ({ id: 'depot', ...town.boxOf(depot), near: true })),
    ],
  });
  const pack = buildPack({
    game,
    store,
    locked: lockOf,
    blocked: whyNot,
    ride: () => game.boat?.kind,
    has,
    first: () => (todo.now?.make && pack.enough(todo.now.make) && !lockOf(todo.now.make) ? RECIPES[todo.now.make].group : ''),
    progress: (id) => (id === 'galleon' && !has(id) && shipPlanOf(game.villages).text) || standingOf(id),
    moved() {
      showBag();
      save();
    },
    make: (id) => ((RECIPES[id].lay && startPave()) || (['tool', 'ride'].includes(RECIPES[id].group) ? startCraft : startPlan)(id)),
    lift: startLift,
    whyLift,
    note: noteFor,
    drop(item, n, from) {
      store.drop(item, n, from);
      showBag();
      tell(`${ITEMS[item].name} ${n}개를 버렸어요`);
      save();
    },
    closed: () => canvas.focus({ preventScroll: true }),
  });
  const talk = buildTalk({
    game,
    store,
    deal(item, n, price) {
      if (!n || (n > 0 ? game.money < n * price || store.free(item) < n : store.have(item) < -n)) return;
      if (n > 0) store.put(item, n);
      else store.take(item, -n);
      game.money -= n * price;
      if (n < 0) game.tally.earned -= n * price;
      showBag();
      save();
    },
    give(village) {
      const { item, n, pay } = requestOf(village.id, game.villages[village.id] || 0);
      if (store.have(item) < n) return;
      store.take(item, n);
      game.money += pay;
      game.tally.earned += pay;
      note('help', { id: village.id }, village.folk.up);
      const done = (game.villages[village.id] || 0) + 1;
      const ship = shipPlanOf(game.villages).ready;
      game.villages[village.id] = done;
      const { house } = COUNTRIES[village.home];
      const before = village.huts.length;
      villages.show(game.villages, true);
      const drawn = !ship && shipPlanOf(game.villages).ready;
      if (done >= planAfter(village.home) && !game.plans[house]) {
        game.plans[house] = true;
        if (drawn) tell(`큰 범선과 ${RECIPES[house].name} 설계도를 받았어요`);
        else tell(`${RECIPES[house].name} 설계도를 받았어요. 이제 어느 나라에나 지을 수 있어요`);
      } else if (drawn) tell('세 나라가 힘을 모아 큰 범선 설계도를 줬어요');
      else tell(village.huts.length > before ? `고마워요! 덕분에 ${village.name}에 새 집이 생겼어요` : '고마워요! 정말 큰 도움이 됐어요');
      showBag();
      save();
    },
    closed: () => canvas.focus({ preventScroll: true }),
  });
  const told = new Set();
  function showBag() {
    pack.refresh();
    // 처음으로 재료가 모인 것은 한 번 알려준다.
    const id = [...Object.keys(RECIPES).filter((name) => ['tool', 'ride', 'work'].includes(RECIPES[name].group)), 'cabin'].find((name) => pack.enough(name) && !lockOf(name) && !game.tools[name] && !has(name) && !told.has(name));
    if (!id) return;
    told.add(id);
    const { called, group, at } = RECIPES[id];
    tell(`이제 ${called} ${['work', 'home'].includes(group) ? '지을' : '만들'} 수 있어요${(RIDES[id]?.path === 'sea' && '. 바닷가로 가보세요') || (at && farFrom(workOf(at)) > LIFE.work && `. ${titleOf(workOf(at))}${intoOf(titleOf(workOf(at)))} 가보세요`) || ''}`);
  }
  const shown = {};
  function showAge() {
    const total = LIFE.startMonth + game.months;
    const month = Math.floor(total) % 12;
    const age = LIFE.startAge + Math.floor(game.months / 12);
    const { lat } = spotOf(me.up);
    const season = Math.abs(lat) < 25 ? '' : ['겨울', '봄', '여름', '가을'][Math.floor(((month + (lat < 0 ? 7 : 1)) % 12) / 3)];
    const text = `${age} ${month} ${season}`;
    if (text === shown.age) return;
    shown.age = text;
    $('age').textContent = `${age}살`;
    if (shown.years !== undefined && age > shown.years) {
      const left = LIFE.endAge - age;
      if (left === 5 || left === 1) tell(`${age}살이 됐어요. 이제 ${left}년 남았어요`);
      else if (age % 10 === 0 && left > 0) tell(`${age}살이 됐어요`);
    }
    shown.years = age;
    $('month').textContent = `${month + 1}월${season && `, ${season}`}`;
    const part = clamp01((game.months / 12 + LIFE.startAge) / LIFE.endAge);
    $('lifeLine').firstElementChild.style.transform = `scaleX(${part})`;
    $('lifeLine').setAttribute('aria-label', `${LIFE.endAge}살까지 ${Math.max(LIFE.endAge - age, 0)}년 남았어요`);
  }
  // 작은 화면에서는 나이, 할 일, 처음부터 다시 하기를 톱니바퀴 메뉴 하나에 모은다. life.css의 맨 아래와 같은 조건이다.
  const small = window.matchMedia('(max-width: 700px), (max-height: 500px)');
  const narrow = () => small.matches;
  const menuOpen = () => narrow() && $('menu').classList.contains('up');
  function openMenu(open) {
    if (open) {
      talk.close();
      pack.close();
      Object.assign(todo, { news: false, fresh: false });
      $('gearDot').hidden = true;
    }
    $('menu').classList.toggle('up', open);
    $('gear').setAttribute('aria-expanded', String(open));
    openMine(false);
    openTodos(open);
  }
  $('gear').addEventListener('click', (event) => {
    openMenu(!menuOpen());
    if (event.detail) canvas.focus({ preventScroll: true });
  });
  // 오른쪽 아래의 재료창. 가방 단추를 누르면 펼쳐지고 다시 누르면 접힌다. 마지막 모습을 기억해두고, 처음에는 넓은 화면에서만 펼친다.
  function openSack(open, keep = true) {
    $('sack').hidden = !open;
    $('sackGo').setAttribute('aria-expanded', String(open));
    if (!keep) return; // 내가 누른 것만 기억한다.
    try {
      localStorage.setItem(SACK_KEY, open ? 'open' : 'shut');
    } catch {} // 저장이 막혀 있으면 다음에는 처음 모습으로 나온다.
  }
  function sackWas() {
    try {
      return localStorage.getItem(SACK_KEY);
    } catch {
      return null;
    }
  }
  openSack((sackWas() || (narrow() ? 'shut' : 'open')) === 'open', false);
  $('sackGo').addEventListener('click', (event) => {
    openSack($('sack').hidden);
    if (event.detail) canvas.focus({ preventScroll: true });
  });
  // 나이 칸을 누르면 지금까지의 기록을 펼친다.
  function showMine() {
    if ($('facts').hidden) return;
    showFacts($('facts'), lifeOf({ log: game.log, home: game.home, homes: homes.list.filter(({ mine, built }) => mine && built === 1), trees: game.trees.length, tally: game.tally }));
  }
  function openMine(open) {
    if (open) openTodos(false);
    $('facts').hidden = !open;
    $('mine').setAttribute('aria-expanded', String(open));
    showMine();
  }
  $('mine').addEventListener('click', (event) => {
    openMine($('facts').hidden);
    if (event.detail) canvas.focus({ preventScroll: true }); // 눌러서 열었으면 스페이스가 다시 채집에 쓰이게 한다.
  });
  function showWhere() {
    const name = countryAt(me.up);
    const slope = me.flying ? null : mountains.at(me.up);
    const text = slope?.m.id && slope.rise > 0.5 ? `${slope.m.look.name}, ${onTop(slope.m) ? '꼭대기' : `높이 ${(Math.round((Math.min(slope.rise / slope.m.top.high, 1) * slope.m.look.tall) / 10) * 10).toLocaleString('ko-KR')}m`}` : riding() && !heightAt(me.up) ? `${me.flying ? '하늘' : '바다'}, 땅까지 ${Math.max(Math.round(coastAt(me.up) * 11), 1) * 10}km` : me.flying ? `하늘, ${name || '이름 없는 땅'} 위` : `${name || '이름 없는 땅'}${name === game.home ? ', 태어난 곳' : ''}`;
    if (text !== shown.whereText) {
      shown.whereText = text;
      $('where').textContent = text;
    }
    if (riding() || name === shown.where) return;
    if (name && name !== game.home && !game.log.some((item) => item.k === 'land' && item.name === name)) note('land', { name }, me.up);
    if (name && shown.where !== undefined) tell(name === game.home ? `고향 ${name}에 돌아왔어요` : `${name}에 왔어요`);
    shown.where = name;
  }
  // 소나 돼지로 이름난 고장에 들어서면 처음 한 번 알려준다. 다른 말이 떠 있으면 기다린다.
  function meetLand() {
    if (riding() || me.craft || me.plan || me.pave || clock - (shown.told ?? -9) < 4) return;
    const { lat, lon } = spotOf(me.up);
    const land = landAt(lat, lon);
    if (!land || told.has(land.name)) return;
    told.add(land.name);
    tell(`${land.name}에 왔어요. ${SACRED.includes(land.name) ? '소를 신성하게 여기는 고장이에요' : `${land.breed}의 고장이에요`}`);
  }

  // 이름난 산에 다가서면 한 번 알려준다. 걸어서 처음 만났으면 산 전체를 보여준다.
  function meetPeak() {
    if (me.sailing || me.craft || me.plan || me.pave || clock - (shown.told ?? -9) < 2.2) return;
    const peak = mountains.peaks.find((m) => m.k && farFrom(m) < (m.wide * m.k + 5) * BODY);
    if (!peak || told.has(peak.id)) return;
    told.add(peak.id);
    const { name, tale, tall } = peak.look;
    tell(`${name}, ${tall.toLocaleString('ko-KR')}m. ${tale}`);
    if (me.flying || me.hop || me.work || game.met.includes(peak.id)) return;
    game.met.push(peak.id);
    if (!reducedMotion && cam.away < LIFE.reach) cam.show = { peak, time: 0 };
  }

  /* 다음 할 일 */
  // now: 지금 보여주는 일, praise: 해냈다고 보여주는 것이 끝나는 때, at: 가야 할 자리, text: 지금 화면에 적힌 글, picks: 마을 고르기가 자꾸 바뀌지 않게 적어둔 것
  // news: 새로 생긴 할 일을 아직 안내 글로 알려주지 않았는지, fresh: 아직 메뉴를 열어보지 않았는지, said: 이미 알려준 일들
  const todo = { now: null, praise: 0, at: null, text: '', picks: {}, news: false, fresh: false, said: new Set() };
  const springs = nature.nodes.filter(({ kind, pond, never }) => kind === 'spring' && !pond && !never);
  const beenTo = () => new Set([game.home, ...game.log.filter(({ k }) => k === 'land').map(({ name }) => name)]);
  // 만들었거나 지었는지. 더 좋은 배가 있으면 앞의 배는 만든 것이다.
  const madeIt = (id) => (RIDES[id] ? (RIDES[game[slotOf(id)]?.kind]?.rank || 0) >= RIDES[id].rank : Boolean(game.tools[id]) || homes.list.some(({ mine, built, kind }) => mine && built === 1 && kind === id));
  function lifeNow() {
    const mine = homes.list.filter((item) => item.mine && item.built === 1);
    const farms = mine.filter(pensOf);
    return {
      home: game.home, made: madeIt, horse: myHorses().length > 0, steeds: new Set(myHorses().map(({ breed }) => breed)).size,
      herd: Math.max(...farms.map(({ herd = [] }) => herd.length), 0), breeds: penBreeds().length, plans: game.plans, ship: shipPlanOf(game.villages).ready,
      pads: mine.filter(({ kind }) => RECIPES[kind].pad).length, houses: mine.filter(({ kind }) => RECIPES[kind].group === 'home').length, folks: town.mates().length, trees: game.trees.length, lands: beenTo().size, stage: game.stage, glad: town.gladBy(),
      tiers: Object.fromEntries(Object.keys(GROWS).map((kind) => [kind, Math.max(...growable(kind).map(({ tier = 0 }) => tier), 0)])),
      helps: Object.values(game.villages).reduce((sum, n) => sum + n, 0), peaks: game.peaks.length, ores: oresNow().length,
    };
  }
  const oresNow = () => [...new Set(homes.list.filter(({ mine, built, ore }) => mine && built === 1 && ore).map(({ ore }) => ore))]; // 내 광산들에서 나는 것
  // 키울 수 있는 내 건물들. kind: GROWS의 이름
  const growable = (kind) => homes.list.filter((item) => item.mine && item.built === 1 && stepsOf(item.kind) === GROWS[kind]);
  // 그 물건을 얻는 곳. lack: 모자란 개수. { text, at 가야 할 자리 }
  function whereIs(item, lack = 1) {
    // 쌓아둔 것이 있으면 그것부터. 흔한 재료는 가까울 때만 권한다.
    const kept = item !== 'money' && town.keeping(item, lack, me);
    if (kept && (sourceOf(item) || ['iron', 'hide', 'cloth', 'brick', ...Object.keys(ORES)].includes(item) || farFrom(kept) < LIFE.hail * 1.5)) {
      return { text: `${titleOf(kept)}에 쌓아둔 것이 있어요`, at: kept.up };
    }
    if (ORES[item]) {
      const pits = worksNow().filter(({ ore }) => ore === item);
      const pit = pits.length && nearestOf(pits);
      if (pit) return { text: town.crewOf(pit) ? `${titleOf(pit)}에서 이웃이 캐고 있어요` : `${titleOf(pit)}에서 일할 이웃이 있어야 해요`, at: pit.up };
      const { up, vein } = nearestOf(veins.filter(({ m, vein: { ore } }) => m.k && ore === item));
      return { text: `${vein.name}에 광산을 지으면 나와요`, at: up };
    }
    if (item === 'cloth') {
      const loom = workOf('loom');
      return loom ? { text: town.crewOf(loom) ? '베 짜는 집에서 이웃이 짜고 있어요' : '베 짜는 집에서 일할 이웃이 있어야 해요', at: loom.up } : { text: '베 짜는 집을 지으면 이웃이 짜줘요' };
    }
    if (item === 'brick') {
      const plant = growable('forge').find(yieldsOf);
      return plant ? { text: town.crewOf(plant) ? '공장에서 이웃이 굽고 있어요' : '공장에서 일할 이웃이 있어야 해요', at: plant.up } : { text: '대장간을 공장까지 키우면 이웃이 만들어줘요', at: workOf('forge')?.up };
    }
    if (item === 'water') {
      const well = workOf('well');
      const spring = nearestOf(springs.filter(({ never, bald }) => !never && !bald));
      if (well?.stock && farFrom(well) < farFrom(spring)) return { text: '우물에 고인 물을 길어요', at: well.up };
      return { text: '가까운 샘에서 떠요', at: spring.up };
    }
    if (item === 'iron') {
      const found = siteFor('pick');
      return found ? { text: `${found.site.name}에서 캐요`, at: found.site.up } : { text: '캘 수 있는 철광석이 없어요' };
    }
    if (item === 'hide') {
      const { name, breed, up, oval } = nearestOf(pastures.filter(({ kind }) => kind === 'cow'));
      const { lat, lon } = spotOf(me.up);
      const cattle = `${breed}${objectOf(breed)} 잡으면 많이 나와요`;
      if (insideOval(lat, lon, oval)) return { text: `둘레의 ${cattle}` };
      return farFrom({ up }) < 90 * BODY ? { text: `${breed.startsWith(name) ? '' : `${name}의 `}${cattle}`, at: up } : { text: '들판의 동물을 잡으면 나와요' };
    }
    const from = sourceOf(item);
    if (from) {
      const village = nearestOf(villages.list.filter(({ home }) => home === from));
      const { name } = ITEMS[item];
      return { text: `${village.name}에서 ${name}${objectOf(name)} 사요`, at: village.up };
    }
    return { text: { wood: '나무를 베면 나와요', stone: '바위를 캐면 나와요', seed: '나무를 베면 가끔 나와요', money: '부탁을 들어주거나 특산물을 팔아요' }[item] };
  }
  // 가장 가까운 바닷가쯤. 해안까지의 거리만큼 둘레를 살피며 바다 쪽으로 다가간다.
  function shoreNear() {
    const spot = me.up.clone();
    const [next, ahead] = [new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < 5 && coastAt(spot) < -0.1; i += 1) {
      const far = (THREE.MathUtils.degToRad(Math.max(-coastAt(spot), 0.3))) * RADIUS;
      const from = spot.clone();
      flatten(ahead.set(0, 1, 0.01), from);
      for (let k = 0; k < 16; k += 1) if (coastAt(beside(next, from, ahead, k * 0.3927, far)) > coastAt(spot)) spot.copy(next);
    }
    return spot;
  }
  const needOf = ([item, n]) => ({ item, n, have: Math.min(store.have(item), n) });
  const needsHtml = (needs) => needs.map(({ item, n, have }) => `<span class="${have < n ? 'short' : ''}" role="img" aria-label="${nameOf(item)} ${n} 중 ${have}">${svgOf(iconOf(item))}<span>${have}/${n}</span></span>`).join('');
  // 부탁을 들어줄 마을. help: 도울 나라들(''이면 아무 데나)
  // 한번 고르면 부탁을 들어줄 때까지 그대로 두고, 훨씬 가까운 곳이 생겼을 때만 바꾼다.
  const helpsOf = ({ id }) => game.villages[id] || 0;
  const villagesIn = (home) => villages.list.filter((village) => village.home === home);
  const enoughFor = (home) => villagesIn(home).reduce((sum, village) => sum + helpsOf(village), 0) >= SHIP_AFTER; // 큰 범선 설계도를 받을 만큼 도왔는지
  function villageFor(help) {
    const all = help ? help.flatMap(villagesIn) : villages.list;
    const most = Math.max(...all.map(helpsOf));
    // 나라 하나면 가장 많이 도운 마을을 계속 돕고(설계도는 한 마을이 준다), 여러 나라면 덜 도운 나라로 간다.
    const list = all.filter((village) => !help || (help.length > 1 ? !enoughFor(village.home) : helpsOf(village) === most));
    const total = list.map(helpsOf).join();
    const near = nearestOf(list);
    const old = todo.picks[help];
    if (!old || old.total !== total || farFrom(near) < farFrom(old.village) * 0.5) todo.picks[help] = { total, village: near };
    return todo.picks[help].village;
  }
  // 그 일을 하려면 무엇이 얼마나 모자라고 어디로 가야 하는지. { needs, text, at, tail 이름 뒤에 붙는 말 }
  function howTo({ make, help, site, kind, many, beside: besideWork, folk, wish, stage, grow, tier, lure, climb, dig }) {
    if (stage) return growTo(stage);
    if (climb) return climbTo();
    if (dig) {
      const mined = oresNow();
      const { up, vein } = nearestOf(veins.filter(({ m, vein: { ore } }) => m.k && !mined.includes(ore)));
      return { text: `${vein.name}에서 ${ITEMS[vein.ore].name}${subjectOf(ITEMS[vein.ore].name)} 나요`, at: up };
    }
    if (lure || kind === 'breeds') return bringTo(kind === 'breeds');
    if (grow) {
      // 가장 많이 키운 것, 그다음은 가까운 것
      const [item] = growable(grow).filter((each) => (each.tier || 0) < tier && growthOf(each)).sort((a, b) => (b.tier || 0) - (a.tier || 0) || farFrom(a) - farFrom(b));
      if (!item) return { text: grow === 'home' ? '먼저 집을 지어요' : `먼저 ${RECIPES[grow].called} 지어요` };
      const needs = Object.entries(nextOf(item).needs).map(needOf);
      const lack = needs.find(({ have, n }) => have < n);
      if (lack) return { needs, ...whereIs(lack.item, lack.n - lack.have) };
      const name = titleOf(item);
      return { needs, text: `다 모았어요. ${name}${objectOf(name)} 누르고 '보기'에서 ${grow === 'helipad' ? '조립해요' : '키워요'}`, at: farFrom(item) > LIFE.touch ? item.up : null };
    }
    if (wish) {
      const mate = town.longing(wish, me);
      if (!mate) return { text: '먼저 이웃이 이사 와야 해요' };
      const work = town.workBy(mate) || town.callersBy(mate)[0];
      if (!work) return { text: '이웃이 일할 일터가 있어야 해요', at: mate.up };
      const whose = `${mate.folk.name}네 집`;
      // 길은 이웃 집에서 일터까지 까는 데 드는 돌을 어림한다.
      const needs = Object.entries(wish === 'road' ? { stone: Math.max(Math.ceil((mate.up.distanceTo(work.up) * RADIUS) / ROAD.step * ROAD.stone) - 1, 2) } : RECIPES[wish].needs).map(needOf);
      const lack = needs.find(({ have, n }) => have < n);
      const paving = wish === 'road' && me.pave && !me.pave.lift;
      if (lack && !paving) return { needs, ...whereIs(lack.item, lack.n - lack.have) };
      const far = farFrom(mate) > (wish === 'well' ? TOWN.near : TOWN.garden) * 0.8;
      if (paving) return { needs, text: `${whose}에서 ${titleOf(work)}까지 걸어요`, at: farFrom(mate) < 5 * BODY ? work.up : null };
      if (far) return { needs, text: wish === 'road' ? `${whose} 앞에서 깔기 시작해요` : `${whose} 가까이에 있어야 해요`, at: mate.up };
      return { needs, text: placing(wish) || `다 모았어요. 만들기의 ${GROUPS[RECIPES[wish].group]}에 있어요` };
    }
    if (folk) {
      const left = town.coming();
      if (left === null) return { text: '일터 가까이에 빈집이 한 채 더 있어야 해요', at: town.callersBy(me)[0]?.up };
      return { text: `${left > 1 ? '한 달 남짓' : '며칠만'} 더 지나면 이사 와요. 그동안 나무와 돌을 모아두세요` };
    }
    if (make) {
      const needs = Object.entries(RECIPES[make].needs).map(needOf);
      const lack = needs.find(({ have, n }) => have < n);
      if (lockOf(make)) return { needs, text: lockOf(make) };
      if (lack) return { needs, ...whereIs(lack.item, lack.n - lack.have) };
      if (besideWork && !town.around(me)) return { needs, text: '일터 가까이에 지어야 이웃이 와요', at: town.callersBy(me)[0]?.up };
      // 광산은 산기슭까지 가서 짓는다.
      const { up: hill, m, vein } = nearestOf(veins.filter((each) => each.m.k));
      if (RECIPES[make].foot && !me.plan && farFrom({ up: hill }) > (m.wide + 12) * BODY) return { needs, text: `다 모았어요. ${vein.name} 기슭에 지어요`, at: hill };
      const why = whyNot(make);
      const place = RECIPES[make].at && workOf(RECIPES[make].at);
      const far = (place && farFrom(place) > LIFE.work && place.up) || (why && !riding() && RIDES[make]?.path === 'sea' && !me.craft && shoreNear());
      return { needs, text: placing(make) || why || '다 모았어요. 만들기를 눌러요', at: far || null };
    }
    if (help !== undefined) {
      const village = villageFor(help);
      const { item, n } = requestOf(village.id, helpsOf(village));
      const need = needOf([item, n]);
      const tail = (help.length === 1 && `${helpsOf(village)}/${planAfter(village.home)}`) || (help && `${help.filter(enoughFor).length}/${help.length}`) || '';
      const { text, at } = whereIs(item, n - need.have);
      if (need.have < n) return { needs: [need], tail, text: `${village.name} 부탁이에요. ${text}`, at };
      return { needs: [need], tail, text: `${village.name}에 가져다줘요`, at: village.up };
    }
    if (site) {
      const found = siteFor(site);
      if (!found) return { text: '' };
      return found.inside ? { text: '이 초원에 살아요. 둘레를 찾아봐요' } : { text: `${found.site.name}에 살아요`, at: found.site.up };
    }
    if (kind === 'trees') return { text: `지금까지 ${many}그루 심었어요. ${game.bag.seed ? '만들기의 꾸미기에서 심어요' : '씨앗은 나무를 베면 가끔 나와요'}` };
    if (kind === 'folks') {
      const left = town.coming();
      if (left !== null) return { text: `지금 ${many}명이에요. 한 집이 더 이사 오는 중이에요` };
      return { text: `지금 ${many}명이에요. 일터 가까이에 집을 더 짓거나 층을 올리면 와요`, at: town.around(me) ? null : town.callersBy(me)[0]?.up };
    }
    if (kind === 'lands') {
      const been = beenTo();
      const { name, up } = nearestOf(shapes.filter((shape) => !been.has(shape.name)));
      return { text: `${name}에는 아직 안 가봤어요`, at: up };
    }
    if (kind === 'pads') return { text: `지금 ${many}곳이에요. 다른 마을 창고 가까이에 지어요` };
    return { text: `지금까지 ${many}채 지었어요` };
  }
  // 다음에 오를 이름난 산. 가진 것으로 오를 수 있는 산부터 권한다.
  function climbTo() {
    const left = mountains.peaks.filter(({ id, k, look }) => k && !look.closed && !game.peaks.includes(id));
    if (!left.length) return { text: '' };
    const lackOf = ({ look }) => (look.cold && !game.tools.coat && '털옷') || (look.ice && !game.tools.ironpick && '쇠곡괭이') || '';
    const ready = left.filter((peak) => !lackOf(peak));
    const peak = nearestOf(ready.length ? ready : left);
    const { name } = peak.look;
    if (!ready.length) return { text: `${name}에 오르려면 ${lackOf(peak)}${subjectOf(lackOf(peak))} 있어야 해요`, at: peak.up };
    const here = mountains.at(me.up);
    if (here?.m !== peak) return { text: `${name} 꼭대기에 깃발을 꽂아요`, at: peak.up };
    return { text: `꼭대기까지 ${Math.max(Math.round(((1 - here.k) * peak.look.tall) / 10) * 10, 10).toLocaleString('ko-KR')}m 남았어요`, at: peak.top.up };
  }
  // 목장에 넣을 동물을 어디서 데려올지. fresh: 아직 기르지 않는 것만 찾는지
  function bringTo(fresh) {
    const farms = homes.list.filter((item) => item.mine && item.built === 1 && pensOf(item));
    const open = farms.filter(spaceIn);
    const tied = game.herd.filter((beast) => !ranch.waits(beast, me));
    if (tied.length && open.length) return { text: `${crowdOf(tied)}${objectOf(crowdOf(tied))} 목장에 넣어요`, at: nearestOf(open).up };
    if (!open.length) return { text: farms.length ? '목장에 자리가 없어요. 키우거나 하나 더 지어요' : '먼저 목장을 지어요', at: farms.length ? nearestOf(farms).up : null };
    const owned = penBreeds().map(({ breed }) => breed);
    const land = nearestOf(pastures.filter(({ breed }) => !fresh || !owned.includes(breed)));
    const { lat, lon } = spotOf(me.up);
    const call = `${land.breed}${objectOf(land.breed)} 묶어서 데려와요`;
    return insideOval(lat, lon, land.oval) ? { text: `둘레의 ${call}` } : { text: `${land.breed.startsWith(land.name) ? '' : `${land.name}의 `}${call}`, at: land.up };
  }
  // 마을을 그 단계로 키우려면 무엇이 모자란지
  function growTo(stage) {
    const { folks, glad } = STAGES[stage];
    const best = town.hamlets().reduce((a, b) => (!a || b.folks.length + b.glad > a.folks.length + a.glad ? b : a), null);
    const [many, happy] = [best?.folks.length || 0, best?.glad || 0];
    const count = `이웃 ${Math.min(many, folks)}/${folks}명, 소원을 다 이룬 이웃 ${Math.min(happy, glad)}/${glad}명.`;
    if (many < folks) return { text: `${count} ${town.coming() === null ? '집을 더 짓거나 층을 올려요' : '한 집이 이사 오는 중이에요'}`, at: best && farFrom(best) > TOWN.near ? best.up : null };
    // 소원이 가장 적게 남은 이웃부터
    const mate = best.folks.filter((each) => town.wishesOf(each).length).sort((a, b) => town.wishesOf(a).length - town.wishesOf(b).length || farFrom(a) - farFrom(b))[0];
    return { text: mate ? `${count} ${mate.folk.name}의 소원: ${town.wishesOf(mate).map((wish) => WISHES[wish].name).join(', ')}` : count, at: mate && farFrom(mate) > LIFE.touch ? mate.up : null };
  }
  function showTodo() {
    if (menuOpen() && (talk.at() || !$('pack').hidden)) openMenu(false);
    if (todo.news && clock - shown.told > 5 && !me.plan && !me.pave) {
      if (narrow() && todo.now?.id) tell(`다음 할 일: ${sayTodo()}`);
      todo.news = false;
    }
    if (clock < todo.praise) return;
    const { open, short, finished } = todosOf(lifeNow());
    if (todo.now && finished(todo.now.id)) {
      // 해낸 일은 잠깐 반짝이고 다음 일로 넘어간다.
      if (game.pin === todo.now.id) game.pin = '';
      Object.assign(todo, { praise: clock + 2.2, now: { ...todo.now, id: '' }, at: null, text: '' });
      $('todoName').textContent = todo.now.name;
      $('todoText').textContent = '해냈어요!';
      $('todoNeeds').replaceChildren();
      $('todoFar').hidden = true;
      $('todo').classList.add('done');
      openTodos(false);
      return;
    }
    $('todo').classList.remove('done');
    todo.now = open.find(({ id }) => id === game.pin) || open[0] || null;
    $('todo').hidden = !todo.now;
    if (!todo.now) return;
    const { needs = [], text, at, tail = '' } = howTo(todo.now);
    todo.at = at || null;
    const far = at ? kmTo(at) : 0;
    const words = [todo.now.name, tail, text, far, needs.map(({ item, n, have }) => `${item}${have}/${n}`)].join();
    if (words !== todo.text) {
      todo.text = words;
      $('todoName').innerHTML = `${todo.now.name}${tail && ` <small>${tail}</small>`}`;
      $('todoText').textContent = text;
      $('todoNeeds').innerHTML = needsHtml(needs);
      $('todoFar').hidden = !at;
      $('todoKm').textContent = far < 20 ? '바로 근처' : `${far.toLocaleString('ko-KR')}km`;
    }
    // 작은 화면에서는 할 일이 메뉴 안에 있어서, 새로 생기면 한 번 알려주고 톱니바퀴에 점을 찍는다.
    if (!todo.said.has(todo.now.id) && !menuOpen()) {
      todo.said.add(todo.now.id);
      Object.assign(todo, { news: true, fresh: true });
    }
    $('gearDot').hidden = !todo.fresh;
    if (!$('todoList').hidden) listTodos(short.some(({ id }) => id === todo.now.id) ? short : [todo.now, ...short.slice(0, -1)]);
  }
  const sayTodo = () => [todo.now.name, $('todoText').textContent].filter(Boolean).join('. ');
  function listTodos(list) {
    const words = list.map(({ id }) => id + (id === todo.now.id)).join();
    if ($('todoList').dataset.words === words) return;
    $('todoList').dataset.words = words;
    $('todoList').replaceChildren(...list.map(({ id, name, why }) => {
      const line = document.createElement('li');
      line.innerHTML = `<button type="button" aria-pressed="${id === todo.now.id}"><b>${name}</b><span>${why}</span></button>`;
      line.firstElementChild.addEventListener('click', () => {
        game.pin = id;
        todo.said.add(id);
        todo.praise = 0;
        if (narrow()) openMenu(false);
        else openTodos(false);
        showTodo();
        if (narrow() && todo.now) tell(sayTodo());
        save();
        canvas.focus({ preventScroll: true });
      });
      return line;
    }));
  }
  function openTodos(open) {
    $('todoList').hidden = !open;
    $('todoNow').setAttribute('aria-expanded', String(open));
    if (!open) return;
    openMine(false);
    $('todoList').dataset.words = '';
    showTodo();
  }
  $('todoNow').addEventListener('click', (event) => {
    openTodos($('todoList').hidden && clock > todo.praise);
    if (event.detail) canvas.focus({ preventScroll: true });
  });
  // 화살표는 화면에서 가야 할 쪽을 가리킨다.
  function pointTodo() {
    if (!todo.at || $('todoFar').hidden) return;
    flatten(push.subVectors(todo.at, me.up), me.up);
    const right = axis.crossVectors(cam.north, cam.up).dot(push);
    $('todoFar').firstElementChild.style.transform = `rotate(${Math.atan2(right, cam.north.dot(push))}rad)`;
  }

  /* 유적 */
  const tellRelic = (item) => tell(`지난 생의 ${titleOf(item)}${closedEnd(titleOf(item)) ? '이에요' : '예요'}. ${item.by}${subjectOf(item.by)} 남겼어요`);
  let near = null;
  // 가까이 다가가면 누가 남겼는지 한 번 알려준다.
  function meetRelic() {
    const relic = riding() ? null : relics.find(({ up, kind }) => up.distanceTo(me.up) * RADIUS < (HOME_SIZE[kind].size + 2.4) * BODY) || null;
    if (relic && relic !== near) tellRelic(relic);
    near = relic;
  }

  /* 이야기 적기 */
  const short = (up) => up.toArray().map((v) => +v.toFixed(5));
  const lastSpot = new THREE.Vector3();
  function step(at) {
    lastSpot.copy(me.up);
    game.log.push({ m: +game.months.toFixed(3), k: 'walk', up: short(me.up), ...(at && { at }), ...(me.flying && { by: game.sky.kind }), ...(me.mounted && { by: 'horse' }) });
  }
  // up이 있으면 그때 서 있던 자리도 함께 적는다.
  function note(k, data, up) {
    if (up) step(1);
    game.log.push({ m: +game.months.toFixed(3), k, ...data });
  }
  let count = 0; // 집과 심은 나무에 붙이는 번호

  /* 시작과 저장 */
  function save() {
    if (!game.playing || story.on) return;
    sinceSave = 0;
    writeSave(packLife());
  }
  function packLife() {
    // 짓다 만 탈것은 저장하지 않는다.
    const [boat, sky] = ['boat', 'sky'].map((slot) => (me.craft && RIDES[me.craft.id] && slotOf(me.craft.id) === slot ? me.craft.old : game[slot]))
      .map((ride) => ride && { kind: ride.kind, up: ride.up.toArray(), way: ride.way.toArray() });
    const beastly = ({ kind, up, way, aboard, breed, look }) => ({ ...(kind && { kind }), up: up.toArray(), way: way.toArray(), aboard: Boolean(aboard), breed, look });
    const horse = game.horse && beastly(game.horse);
    return { home: game.home, months: game.months, bag: game.bag, tools: game.tools, hold: game.hold, trunk: game.trunk, boat, sky, horse, sailing: me.sailing, flying: me.flying, mounted: me.mounted, money: game.money, villages: game.villages, plans: game.plans, pin: game.pin,
      coming: game.coming, stage: game.stage, peaks: game.peaks, met: game.met, herd: game.herd.map(beastly),
      roads: roads.list.map(({ no, points }) => ({ no, points: points.map(short) })),
      homes: homes.list.filter(({ mine, built }) => mine && built === 1).map(({ kind, up, way, home, no, tier, folks, stock, part, bag, herd, due, ore, fuel }) => ({
        kind, up: up.toArray(), way: way.toArray(), home, no, ...(tier && { tier }), ...(folks?.length && { folks }), ...(stock && { stock }), ...(part && { part: +part.toFixed(3) }), ...(bag && { bag }), ...(herd?.length && { herd, due }), ...(ore && { ore }), ...(fuel && { fuel: +fuel.toFixed(3) }),
      })),
      trees: game.trees.map(({ node, born, no }) => ({ kind: node.kind, up: node.up.toArray(), born, no })),
      log: game.log, tally: game.tally,
      up: me.up.toArray(), way: me.forward.toArray(), gone: nature.nodes.filter(({ gone }) => gone).map(({ id }) => id) };
  }
  function clearHomes() {
    roads.clear();
    homes.list.filter(({ mine }) => mine).forEach(homes.remove);
  }
  // 심은 나무는 한 해 동안 자란다.
  function growTrees() {
    game.trees.forEach(({ node, born }) => nature.grow(node, clamp01((game.months - born) / 12)));
  }
  function begin(home, old) {
    nature.restore();
    Object.assign(game, { playing: true, home, months: old?.months || 0, bag: { ...emptyBag(), ...old?.bag }, hold: { ...emptyBag(), ...old?.hold }, trunk: { ...emptyBag(), ...old?.trunk }, tools: { ...old?.tools }, boat: null, sky: null, horse: null, herd: [], money: old?.money || 0, villages: { ...old?.villages }, plans: { ...old?.plans }, trees: [], pin: old?.pin || '', coming: old?.coming || 0, stage: old?.stage || 0, peaks: [...(old?.peaks || [])], met: [...(old?.met || [])] });
    mountains.fit([...relics, ...(old?.homes || [])].map(clearingOf)); // 건물에 걸리는 산은 작게 세운다.
    game.log = old ? storyOf(old, direction(...HOMES[home]).toArray()) : [];
    game.tally = { fly: 0, ride: 0, ...(old?.tally || tallyOf(game.log, old?.money || 0)) };
    count = game.log.reduce((most, { no = 0 }) => Math.max(most, no), 0);
    clearHomes();
    // folk: 한 집에 이웃이 한 명뿐이던 때의 저장
    old?.homes?.forEach(({ kind, up, way, home: where, no, tier = 0, folk, folks = folk ? [folk] : [], stock = 0, part = 0, bag, herd, due, ore, fuel }) => homes.add({
      no, kind, up: new THREE.Vector3().fromArray(up), way: new THREE.Vector3().fromArray(way), home: where, mine: true, tier, folks, stock, part, ...(bag && { bag: { ...emptyBag(), ...bag } }), ...(herd && { herd, due }), ...(ore && { ore }), ...(fuel && { fuel }),
    }));
    old?.roads?.forEach(({ no, points }) => roads.add({ no, points: points.map((at) => new THREE.Vector3().fromArray(at).normalize()) }));
    town.start(game.months);
    old?.trees?.forEach(({ kind, up, born, no }) => {
      const node = nature.plant(kind, new THREE.Vector3().fromArray(up));
      if (node) game.trees.push({ node, born, no });
    });
    growTrees();
    villages.show(game.villages);
    old?.gone.forEach((id) => { if (nature.nodes[id]) nature.remove(nature.nodes[id]); });
    if (old) me.up.fromArray(old.up).normalize();
    else me.up.copy(direction(...HOMES[home]));
    const ship = old?.boat || (old?.raft && { kind: 'raft', ...old.raft }); // raft: 배가 뗏목뿐이던 때의 저장
    Object.entries({ boat: ship, sky: old?.sky }).forEach(([slot, ride]) => {
      if (!ride) return;
      const [up, way] = [ride.up, ride.way].map((list) => new THREE.Vector3().fromArray(list));
      game[slot] = { kind: ride.kind, up: up.normalize(), way: flatten(way, up) };
      fleet.build(ride.kind, 1);
    });
    me.forward.fromArray(old?.way || [0, -1, 0]);
    me.sailing = Boolean(old?.sailing && game.boat);
    me.flying = Boolean(old?.flying && game.sky);
    if (me.sailing) me.up.copy(game.boat.up);
    else if (me.flying) me.up.copy(game.sky.up);
    else if (!heightAt(me.up)) me.up.copy(direction(...HOMES[home]));
    const beastFrom = (saved) => {
      const [up, way] = [saved.up, saved.way].map((list) => new THREE.Vector3().fromArray(list));
      return { ...saved, up: up.normalize(), way: flatten(way, up), aboard: Boolean(saved.aboard && riding()) };
    };
    if (old?.horse) game.horse = beastFrom(old.horse);
    game.herd = (old?.herd || []).map((saved, i) => ({ ...beastFrom(saved), stride: i * 1.7, going: 0, nod: 0, shown: 1 }));
    me.mounted = Boolean(old?.mounted && game.horse && !riding());
    // 산이 지금처럼 크지 않던 때의 저장이면 산속에 묻히지 않게 산기슭으로 옮긴다.
    if (old && !old.peaks) [me, game.sky, game.horse, ...game.herd].forEach((each) => { if (each && !riding() && !each.aboard) toFoot(each.up); });
    showFlags();
    beasts.clear();
    ranch.clear();
    sling.hide();
    flatten(me.forward, me.up);
    Object.assign(me, { goal: null, work: null, target: null, eyed: null, looked: null, hop: null, craft: null, show: null, plan: null, pave: null, odd: false, brisk: 1, pace: 0, lean: 0, ground: 0, landing: null, landSpot: null, spin: me.flying ? 1 : 0, summon: 0, fresh: '', bar: '', cling: false, grip: 0, flag: null });
    me.drift.set(0, 0, 0);
    me.air = me.flying ? airOver(me.up) : 0;
    fleet.clear();
    walker.carry(game.tools);
    openMenu(false);
    todo.said.clear();
    Object.assign(todo, { now: null, praise: 0, text: '', news: false, fresh: false });
    told.clear();
    Object.keys(game.tools).forEach((id) => told.add(id));
    cam.from.copy(cam.up);
    Object.assign(cam, { start: reducedMotion ? 1 : 0, goal: LIFE.look, pitchGoal: LIFE.pitch, show: null });
    if (reducedMotion) cam.away = LIFE.look;
    Object.assign(shown, { where: undefined, years: undefined });
    if (game.log.length) lastSpot.copy(me.up);
    else step(1);
    walker.object.visible = true;
    $('title').classList.add('gone');
    $('title').inert = true;
    $('hud').hidden = false;
    canvas.focus({ preventScroll: true });
    showBag();
    showAge();
    showWhere();
    showTodo();
    tell(old ? '이어서 살아가요' : window.matchMedia('(hover: none)').matches ? '땅을 누르면 걸어가고, 나무를 누르면 베요' : '방향키나 클릭으로 걷고, 스페이스로 채집해요');
    save();
  }
  function openTitle() {
    const old = readSave();
    $('resume').hidden = !old;
    if (old) $('resume').textContent = old.months >= WHOLE ? '지난 인생 돌아보기' : `${LIFE.startAge + Math.floor(old.months / 12)}살부터 이어서 살기`;
    const relic = relics[relics.length - 1];
    $('lead').textContent = relic ? `지난 생의 ${titleOf(relic)}${subjectOf(titleOf(relic))} ${relic.home || '지구 어딘가'}에 유적으로 남아 있어요.` : '한 번 사는 동안 지구를 마음껏 꾸며보세요.';
    $('title').hidden = false;
    $('title').classList.remove('gone');
    $('title').inert = false;
    $('hud').hidden = true;
  }
  Object.keys(HOMES).forEach((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => {
      if (readSave()) ask(name);
      else begin(name);
    });
    $('homes').append(button);
  });
  $('resume').addEventListener('click', () => {
    const old = readSave();
    if (old) begin(old.home, old);
  });
  // 살던 인생을 지우기 전에 한 번 물어본다. next: 바로 태어날 나라. 없으면 시작 화면으로 간다.
  let next = '';
  function ask(home = '') {
    next = home;
    $('ask').returnValue = '';
    $('ask').showModal();
  }
  $('again').addEventListener('click', () => {
    if (narrow()) openMenu(false);
    ask();
  });
  $('ask').addEventListener('close', () => {
    if ($('ask').returnValue !== 'yes') return;
    if (next) begin(next);
    else leave();
  });
  // 이번 생을 비우고 시작 화면으로 간다.
  function leave() {
    stopWork();
    stopCraft();
    stopPlan();
    pack.close();
    talk.close();
    nature.restore();
    clearHomes();
    villages.show({});
    [...marks.map(({ mark }) => mark), ...ownMarks].forEach((mark) => { mark.hidden = true; });
    tags.forEach(({ tag }) => { tag.hidden = true; });
    beasts.clear();
    ranch.clear();
    sling.hide();
    me.mounted = false;
    game.playing = false;
    game.boat = null;
    game.horse = null;
    game.herd = [];
    game.peaks = [];
    showFlags();
    steed.object.visible = false;
    fleet.show(null);
    fleet.clear();
    writeSave(null);
    $('hint').classList.remove('on');
    walker.object.visible = false;
    ring.visible = false;
    $('here').hidden = true;
    $('moored').hidden = true;
    $('landed').hidden = true;
    $('tied').hidden = true;
    $('leash').hidden = true;
    Object.assign(cam, { goal: LIFE.farthest, start: 1 });
    openTitle();
    $('homes').firstElementChild.focus();
  }

  /* 되감기와 엔딩 */
  const WHOLE = (LIFE.endAge - LIFE.startAge) * 12;
  let filmRide = 'raft'; // 되감기에서 지금 타는 배
  let filmSky = ''; // 되감기에서 지금 타고 나는 것. 날고 있지 않으면 ''
  let filmHorse = false; // 되감기에서 지금 말을 타고 있는지
  let filmSteed = {}; // 되감기에서 마지막으로 길들인 말 { breed, look }
  const filmRoads = new Set(); // 되감기에서 그때까지 깐 길의 번호
  let filmPeaks = []; // 되감기에서 그때까지 깃발을 꽂은 산
  const turnsNow = () => clock / NIGHT_LOOK.seconds + sunShift;
  const story = buildStory({
    game, me, cam, homes, nature, reducedMotion,
    set: {
      blank() {
        nature.restore();
        homes.list.filter(({ mine }) => mine).forEach(homes.remove);
        roads.reveal(() => false);
        villages.show({});
        Object.assign(game, { trees: [], boat: null, sky: null, horse: null, herd: [] });
        filmRoads.clear();
        filmPeaks = [];
        filmSteed = {};
        fleet.show();
        filmRide = 'raft';
        filmSky = '';
        filmHorse = false;
        Object.assign(me, { sailing: false, flying: false, mounted: false, landing: null, lean: 0, summon: 0 });
        walker.carry({});
      },
      villages: (done, rise) => villages.show(done, rise),
      roads: roads.reveal,
      peaks(ids) { filmPeaks = ids; },
      peak(id) { filmPeaks = [...filmPeaks, id]; },
      road(no) {
        filmRoads.add(no);
        roads.reveal((each) => filmRoads.has(each));
      },
      // home: 헬리콥터를 조립한 헬기장
      tool(id, home) {
        if (home) {
          game.sky = { kind: id, up: home.up.clone(), way: home.way.clone() };
          fleet.build(id, 1);
        } else if (!RIDES[id]) walker.carry({ ...walker.owned(), [id]: true });
        else if (RIDES[id].path === 'sea') filmRide = id;
      },
      tame: ({ breed, look }) => { filmSteed = { breed, look }; },
      // id: 그때 타고 있던 하늘 탈것이나 말. 없으면 걷는다.
      ride(id) {
        filmSky = RIDES[id] ? id : '';
        filmHorse = id === 'horse';
      },
      // 바다를 지나는 동안은 그때 가지고 있던 배에 태운다.
      boat(seconds) {
        me.flying = Boolean(filmSky);
        me.mounted = filmHorse && heightAt(me.up) > 0;
        if (me.mounted) game.horse = Object.assign(game.horse || { up: new THREE.Vector3(), way: new THREE.Vector3() }, filmSteed);
        if (me.flying) {
          if (game.sky?.kind !== filmSky) {
            game.sky = { kind: filmSky, up: new THREE.Vector3(), way: new THREE.Vector3() };
            fleet.build(filmSky, 1);
            me.air = heightAt(me.up) || RADIUS;
          }
          me.air += (airOver(me.up) - me.air) * follow(3, seconds);
          game.sky.up.copy(me.up);
          game.sky.way.copy(me.forward);
          Object.assign(me, { sailing: false, pace: 1 });
          return;
        }
        me.sailing = !heightAt(me.up) && coastAt(me.up) > (me.sailing ? 0 : 0.12);
        me.pace = me.sailing ? 1 : 0;
        if (!me.sailing) return;
        if (game.boat?.kind !== filmRide) {
          game.boat = { kind: filmRide, up: new THREE.Vector3(), way: new THREE.Vector3() };
          fleet.build(filmRide, 1);
        }
        game.boat.up.copy(me.up);
        game.boat.way.copy(me.forward);
      },
    },
    onLeave(item) {
      closeStory();
      const relic = item && { kind: item.kind, up: item.up.toArray(), way: item.way.toArray(), home: item.home, by: story.name, tier: item.tier || 0 };
      leave();
      if (relic) {
        const list = [...readRelics(), relic].slice(-RELICS);
        mountains.fit(list.map(clearingOf));
        addRelic(relic);
        writeRelics(list);
        openTitle();
      }
    },
  });
  // 80살이 되면 살아온 인생을 되감아 보여준다.
  function look() {
    stopWork();
    stopCraft();
    stopPlan();
    pack.close();
    talk.close();
    if (me.fall) finishFall();
    held.clear();
    me.flag = null;
    cam.show = null;
    filmPeaks = [...game.peaks];
    me.goal = null;
    me.target = null;
    me.eyed = null;
    me.show = null;
    step(1);
    save();
    filmRide = game.boat?.kind || 'raft';
    filmSky = me.flying ? game.sky.kind : '';
    filmHorse = me.mounted;
    beasts.clear();
    me.landing = null;
    $('hud').hidden = true;
    $('hint').classList.remove('on');
    cam.pitchGoal = 40;
    story.start({ log: [...game.log], birth: direction(...HOMES[game.home]), turn: turnsNow() });
  }
  function closeStory() {
    sunShift = story.turn - clock / NIGHT_LOOK.seconds;
    story.stop();
  }
  window.addEventListener('pagehide', save);

  /* 걷기 */
  const [ahead, axis, push, wish] = Array.from({ length: 4 }, () => new THREE.Vector3());
  // 얼마나 다가서야 손이 닿는지, 얼마나 가까이는 못 가는지
  const girth = ({ kind, size }) => size * ({ mountain: 0.8, rock: 0.55, spring: 0.78, boat: 1.3, sky: 0.9, house: 1, folk: 0.2, mate: 0.2, iron: 0.6, steed: 0.9, leashed: 0.5, work: 1 }[kind] ?? BEASTS[kind]?.girth ?? 0.08);
  const reachOf = (node) => girth(node) + BODY * 0.42;
  const wallOf = (node) => node.slim ?? girth(node); // 걸을 때 부딪히는 크기

  // 세워둔 열기구나 헬리콥터를 비켜 간다. room: 이만큼(사람 키의 몇 배)보다 가까이 가지 않는다.
  function roundSky(up, room) {
    if (!game.sky || up.distanceTo(game.sky.up) * RADIUS >= room * BODY) return;
    push.subVectors(up, game.sky.up);
    if (!push.lengthSq()) push.copy(game.sky.way);
    up.copy(game.sky.up).addScaledVector(push.normalize(), (room * BODY) / RADIUS).normalize();
  }
  // 산에서 더 못 가는 까닭
  const BARS = {
    closed: () => mountains.at(ahead)?.m.look.closed || '이 산에는 오르지 않아요',
    cold: () => '너무 추워서 더 못 올라가요. 털옷을 만들면 갈 수 있어요',
    ice: () => '얼음벽이에요. 쇠곡괭이가 있으면 찍으면서 올라가요',
    steep: () => '너무 가팔라요. 밧줄이 있으면 타고 올라갈 수 있어요',
    horse: () => '말은 여기까지만 올라가요. 내려서 걸어가요',
  };
  // 산비탈의 그 자리에 못 가면 BARS의 이름, 갈 수 있으면 ''. tilt: 거기까지의 기울기(오르막이면 양수), trail: 산길 위인지
  function barAt(up, tilt, trail) {
    const there = mountains.at(up);
    if (!there || there.rise < 0.3) return '';
    const { cold = 9, ice = 9, closed } = there.m.look;
    if (closed && tilt > 0) return 'closed';
    if (tilt > 0 && there.k > cold && !game.tools.coat) return 'cold';
    if (tilt > 0 && there.k > ice && !game.tools.ironpick) return 'ice';
    const most = (trail && Infinity) || (me.mounted && CLIMB.horse) || (game.tools.rope ? Infinity : CLIMB.bare);
    if (mountains.steepAt(up) < most || (tilt <= 0 && mountains.steepAt(me.up) > most)) return ''; // 벌써 가파른 데 있으면 내려가게는 해준다.
    return me.mounted ? 'horse' : 'steep';
  }
  // 비탈에서는 느려진다. 걷는 빠르기의 몇 배인지
  const paceOn = (tilt) => (tilt > 0 ? Math.min(1 / (1 + CLIMB.slow * tilt), CLIMB.rise / tilt) : Math.min(1 / (1 - 0.35 * tilt), (2 * CLIMB.rise) / Math.max(-tilt, 0.1)));
  // 산에 있으면 산기슭으로 옮긴다.
  function toFoot(up) {
    const here = mountains.at(up);
    if (!here || here.rise < 0.3) return;
    const out = flatten(new THREE.Vector3().subVectors(up, here.m.up), up);
    for (let far = 0.5; far < here.m.wide * 2; far += 0.5) {
      const foot = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI].find((turn) => heightAt(beside(probe, up, out, turn, far * BODY)) && !mountains.at(probe));
      if (foot !== undefined) {
        up.copy(beside(probe, up, out, foot, (far + 0.6) * BODY));
        return;
      }
    }
  }
  // way 쪽으로 far만큼 걷는다. 바다나 가파른 산이면 옆으로 비켜 가고, 걸은 거리를 돌려준다.
  function walk(way, far) {
    const turns = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2];
    const edge = (far + BODY * CLIMB.look) / RADIUS;
    const low = heightAt(me.up);
    const trail = mountains.onTrail(me.up);
    me.bar = '';
    for (let i = 0; i < turns.length; i += 1) {
      axis.copy(way).applyAxisAngle(me.up, turns[i]);
      ahead.copy(me.up).multiplyScalar(Math.cos(edge)).addScaledVector(axis, Math.sin(edge)).normalize();
      const high = heightAt(ahead);
      const tilt = high && low ? (high - low) / (edge * RADIUS) : 0;
      const bar = high ? barAt(ahead, tilt, trail || mountains.onTrail(ahead)) : '';
      if (bar && !i) {
        me.bar = bar;
        me.barred = BARS[bar]();
      }
      if (high && !bar) {
        const angle = (far * paceOn(tilt * (trail ? CLIMB.trail : 1))) / RADIUS;
        ahead.copy(me.up).multiplyScalar(Math.cos(angle)).addScaledVector(axis, Math.sin(angle)).normalize();
        // 나무와 바위를 뚫고 지나가지 않게 밀어낸다.
        nature.around(ahead, NATURE_LOOK.mountain * 1.3, (node, distance) => {
          const room = wallOf(node) + BODY * 0.16;
          if (distance >= room) return;
          push.subVectors(ahead, node.up).normalize();
          ahead.copy(node.up).addScaledVector(push, room / RADIUS).normalize();
        });
        roundSky(ahead, 0.85);
        if (heightAt(ahead)) {
          const moved = ahead.distanceTo(me.up) * RADIUS;
          me.up.copy(ahead);
          return moved;
        }
      }
    }
    return 0;
  }
  // 돌아가는 길을 찾는다(paths.js). 나무는 가늘어서 그냥 비켜 가고, 건물과 바위, 바다, 못 오르는 비탈을 돌아간다.
  const paths = buildPaths({
    radius: RADIUS,
    dry: (up) => heightAt(up) > 0 && !barAt(up, 0.5, mountains.onTrail(up)),
    walls(up, far, visit) {
      nature.around(up, far, (node) => { if (!TREE_KINDS.includes(node.kind) && node.kind !== 'mountain') visit(node.up, wallOf(node)); });
      if (game.sky && game.sky.up.distanceTo(up) * RADIUS < far) visit(game.sky.up, 0.85 * BODY);
    },
  });
  // 그 자리가 건물이나 바위에 막혀 있으면 거기서 가장 가까운 빈 땅. 건물을 눌렀을 때 그 벽의 발치로 걸어가는 데 쓴다.
  function openSpot(up) {
    if (!heightAt(up)) return up;
    const walls = [];
    nature.around(up, 0.012, (node) => { if (!TREE_KINDS.includes(node.kind) && node.kind !== 'mountain') walls.push(node); });
    const free = (spot) => heightAt(spot) > 0 && walls.every((node) => node.up.distanceTo(spot) * RADIUS > wallOf(node) + 0.2 * BODY);
    if (free(up)) return up;
    const line = flatten(new THREE.Vector3(0, 1, 0.01), up);
    for (let far = 0.25; far < 8; far += 0.25) {
      // 같은 거리면 내 쪽에 가까운 자리
      const spots = Array.from({ length: 16 }, (_, i) => beside(new THREE.Vector3(), up, line, i * 0.3927, far * BODY)).filter(free);
      if (spots.length) return nearestOf(spots.map((spot) => ({ up: spot }))).up;
    }
    return up;
  }
  // goal까지 가는 동안 지금 향할 자리. 곧장 갈 수 있으면 goal이고, 막혔으면 돌아가는 길(goal.path)의 다음 자리다.
  function wayTo(goal) {
    const { up, node } = goal;
    const reach = node ? reachOf(node) / BODY : 0.15;
    while (goal.path?.length && goal.path[0].distanceTo(me.up) * RADIUS < BODY * 0.3) goal.path.shift();
    if (clock >= (goal.look || 0)) {
      goal.look = clock + PATHS.again;
      const old = goal.path?.length && goal.aim.distanceTo(up) * RADIUS < BODY * 1.5; // 동물처럼 자리를 옮기는 것이면 다시 찾는다.
      if (paths.clear(me.up, up, reach)) goal.path = null;
      else if (!old || !paths.clear(me.up, goal.path[0], 0.1)) Object.assign(goal, { path: paths.find(me.up, up, reach), aim: up.clone() });
    }
    return goal.path?.[0] || up;
  }
  // goal까지 걸어야 할 거리
  function leftTo({ up, path }) {
    if (!path?.length) return me.up.distanceTo(up) * RADIUS;
    return path.reduce((sum, spot, i) => sum + spot.distanceTo(i ? path[i - 1] : me.up), path[path.length - 1].distanceTo(up)) * RADIUS;
  }
  function face(way, seconds) {
    if (way.lengthSq() < 0.5) return;
    const angle = Math.atan2(axis.crossVectors(me.forward, way).dot(me.up), me.forward.dot(way));
    me.forward.applyAxisAngle(me.up, angle * follow(14, seconds));
    flatten(me.forward, me.up);
  }

  const KEYS = { ArrowUp: [1, 0], KeyW: [1, 0], ArrowDown: [-1, 0], KeyS: [-1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] };
  // goal에 더 가까워지지 못한 시간을 잰다. 해안을 따라 왔다 갔다 해도 막힌 것으로 친다.
  function trackGoal(seconds) {
    const left = riding() ? me.up.distanceTo(me.goal.up) * RADIUS : leftTo(me.goal);
    const high = heightAt(me.up);
    if (me.heading !== me.goal) Object.assign(me, { heading: me.goal, along: me.goal.path, best: Infinity, stuck: 0, low: high, high });
    // 돌아가는 길이 바뀌면 남은 거리도 달라지니 거기서부터 다시 잰다.
    if (me.along !== me.goal.path) Object.assign(me, { along: me.goal.path, best: left });
    // 절벽에서는 거의 제자리에서 오르내리니 높이가 달라지는 것도 나아가는 것으로 친다.
    const climbed = !riding() && (high > me.high + BODY * 0.15 || high < me.low - BODY * 0.15);
    if (climbed) Object.assign(me, { low: Math.min(me.low, high), high: Math.max(me.high, high) });
    if (left < me.best - BODY * 0.04) Object.assign(me, { best: left, stuck: 0 });
    else if (climbed) me.stuck = 0;
    else me.stuck += seconds;
  }
  function move(seconds) {
    if (me.hop || me.flag) return 0;
    const steer = [0, 0];
    held.forEach((code) => KEYS[code].forEach((n, i) => { steer[i] += n; }));
    wish.set(0, 0, 0);
    if (steer[0] || steer[1]) {
      me.goal = null;
      me.eyed = null;
      me.landing = null;
      stopWork();
      stopCraft();
      if (me.plan) me.plan.pinned = false; // 걸어 다니면 모형이 다시 내 앞으로 온다.
      wish.copy(cam.north).multiplyScalar(steer[0]).addScaledVector(axis.crossVectors(cam.north, me.up), steer[1]).normalize();
    } else if (me.goal) {
      const { up, node, then, rope } = me.goal;
      const left = me.up.distanceTo(up) * RADIUS;
      if (node?.gone) me.goal = null;
      else if (me.flying) {
        // 누른 자리 위까지 날아간다. 나무나 사람을 눌렀으면 가까이 내려서 걸어간다.
        if (left > BODY * (node ? 3 : 0.8)) flatten(wish.copy(up), me.up);
        else {
          const { goal } = me;
          me.goal = null;
          if (node) startLanding(goal);
        }
      } else if (node?.kind === 'steed' && left < BODY * 1.5) mount();
      else if (node?.kind === 'boat' && left < Math.max(BODY * 2.4, reachOf(node))) board();
      else if (node?.kind === 'sky' && left < BODY * 2) boardSky();
      else if (node?.kind === 'folk' && left < BODY * 1.4) openTalk(node);
      else if (node?.kind === 'mate' && left < BODY * 1.4) chat(node);
      else if (node?.kind === 'work' && left <= reachOf(node)) useWork(node.place);
      else if (node?.kind === 'summit' && left < BODY * 0.9) plantFlag(node.peak);
      else if (me.sailing) {
        if (left < BODY) me.goal = null;
        else flatten(wish.copy(up), me.up);
      } else if (left <= (node ? reachOf(node) : BODY * 0.15)) {
        me.goal = null;
        if (node) startWork(node, rope);
        else then?.();
      } else flatten(wish.copy(wayTo(me.goal)), me.up);
    }
    if (me.flying) return fly(seconds);
    if (me.sailing) return sail(seconds);
    if (me.hop || me.flag || !wish.lengthSq()) return 0;
    face(wish, seconds);
    const left = me.goal ? me.up.distanceTo(me.goal.up) * RADIUS : Infinity;
    // 깔아둔 길 위에서는 빨라진다. 까는 동안에는 그대로 걷는다.
    const paved = !me.pave && roads.near(me.up, ROAD.on);
    me.brisk += ((paved ? (me.mounted ? ROAD.ride : ROAD.walk) : 1) - me.brisk) * follow(7, seconds);
    const moved = walk(wish, Math.min((me.mounted ? HORSE.speed * swiftOf(game.horse) * BODY : LIFE.speed) * me.brisk * seconds, left));
    if (moved) game.months += seconds / LIFE.monthSeconds;
    // 방향키로 바다에 막혔을 때 한 번씩 알려준다.
    me.wall = !me.goal && moved < BODY * 0.2 * seconds ? me.wall + seconds : 0;
    // 산에서 막혔으면 무엇이 있어야 하는지 알려준다.
    me.held = me.bar ? me.held + seconds : 0;
    if (me.held > 0.3 && clock - (shown.bar ?? -99) > (shown.barred === me.barred ? 9 : 2)) {
      Object.assign(shown, { bar: clock, barred: me.barred });
      tell(me.barred);
    }
    if (me.wall > 0.8 && !me.bar && coastAt(me.up) > -0.35 && clock - (shown.wall ?? -99) > 12) {
      shown.wall = clock;
      tell(game.boat ? `${rideOf().called} 매어둔 곳으로 가면 바다로 나갈 수 있어요` : '나무로 뗏목을 만들면 바다를 건널 수 있어요');
    }
    // 바다나 산에 막혀 더 못 가면 그만 간다.
    if (me.goal) trackGoal(seconds);
    if (me.goal?.node?.kind === 'boat' && me.stuck > 0.15 && left < BODY * rideOf().board) board();
    else if (me.goal?.node?.kind === 'folk' && me.stuck > 0.2 && left < BODY * 2.8) openTalk(me.goal.node);
    else if (me.goal?.then && me.stuck > 0.5) {
      // 다른 것에 막혀 제자리에 못 서면 그 자리에서 한다.
      const { then } = me.goal;
      me.goal = null;
      then();
    } else if (me.goal && me.stuck > (me.goal.node?.beast ? 3 : 0.7)) {
      const sea = !heightAt(me.goal.up);
      if (sea && game.boat) tell(`${rideOf().called} 매어둔 곳으로 가면 바다로 나갈 수 있어요`);
      else if (sea) tell('나무로 뗏목을 만들면 바다를 건널 수 있어요');
      else if (me.bar) tell(me.barred);
      else if (left > BODY * 3) tell('이쪽으로는 더 갈 수 없어요');
      me.goal = null;
    }
    return moved;
  }

  /* 산꼭대기 */
  const flagNode = { kind: 'summit', up: null, size: BODY, peak: null };
  // 그 산의 꼭대기가 바로 곁인지
  const onTop = ({ top }) => farFrom(top) < CLIMB.flag * BODY && heightAt(me.up) > heightAt(top.up) - CLIMB.flag * BODY;
  // 깃발을 꽂을 자리. 아직 꽂지 않은 산의 꼭대기가 아니면 null
  function summitHere() {
    if (riding()) return null;
    const here = mountains.at(me.up);
    const peak = here?.m;
    if (!peak?.id || peak.look.closed || game.peaks.includes(peak.id)) return null;
    return onTop(peak) ? Object.assign(flagNode, { up: peak.top.up, peak }) : null;
  }
  function plantFlag(peak) {
    me.goal = null;
    if (me.mounted) {
      dismount(() => plantFlag(peak));
      return;
    }
    stopWork();
    // 깃발과 겹치지 않게 곁에서 가장 높은 자리에 선다.
    const { up } = peak.top;
    flatten(push.copy(me.forward), up);
    const stands = Array.from({ length: 10 }, (_, i) => beside(new THREE.Vector3(), up, push, i * 0.628, 0.75 * BODY));
    const worth = (spot) => heightAt(spot) - spot.distanceTo(me.up) * RADIUS * 0.3;
    me.flag = { peak, time: 0, stand: stands.reduce((a, b) => (worth(b) > worth(a) ? b : a)) };
  }
  function flagging(seconds) {
    if (!me.flag) return;
    const { peak } = me.flag;
    const { up } = peak.top;
    me.flag.time += seconds;
    me.up.lerp(me.flag.stand, follow(5, seconds)).normalize();
    face(flatten(wish.copy(up), me.up), seconds);
    if (me.flag.time < CLIMB.plant) return;
    me.flag = null;
    game.peaks.push(peak.id);
    note('peak', { id: peak.id }, me.up);
    me.show = { id: '', left: 2 };
    chips.burst({ up }, me.up, 'leaf');
    pop(`${peak.look.name} ${peak.look.tall.toLocaleString('ko-KR')}m`, up);
    tell(`${peak.look.name} 꼭대기에 깃발을 꽂았어요. 이웃들이 힘을 얻어 재료를 ${Math.round(TOWN.flag * 100 * game.peaks.length)}% 더 모아요`);
    save();
  }
  // 깃발을 그린다. 바람에 조금씩 흔들린다.
  function showFlags() {
    const ids = story.on ? filmPeaks : game.peaks;
    push.copy(wind.way).applyAxisAngle(me.up, reducedMotion ? 0 : 0.18 * Math.sin(clock * 1.7));
    mountains.flags(me.flag ? [...ids, me.flag.peak.id] : ids, push, me.flag ? ease(0.2, 1, me.flag.time / CLIMB.plant) : 1);
  }

  // 큰 산을 오르는 동안에는 산이 잘 보이게 물러나고, 내려오면 되돌린다. 직접 확대한 거리는 건드리지 않는다.
  function viewClimb() {
    if (riding() || me.plan || me.craft) return;
    const slope = mountains.at(me.up);
    const [near, wide] = [LIFE.look, CLIMB.view * BODY];
    if (slope && slope.m.high * slope.m.k > CLIMB.tall && slope.rise > 3 && cam.goal === near) cam.goal = wide;
    else if ((!slope || slope.rise < 2) && cam.goal === wide) cam.goal = near;
  }

  /* 배 */
  // 이웃한 자리. angle은 앞쪽에서 돌아간 각도, far는 거리
  const beside = (out, up, way, angle, far) => {
    axis.copy(way).applyAxisAngle(up, angle);
    return out.copy(up).multiplyScalar(Math.cos(far / RADIUS)).addScaledVector(axis, Math.sin(far / RADIUS)).normalize();
  };
  const [probe, north, spotFound, over] = Array.from({ length: 4 }, () => new THREE.Vector3());
  // 배가 땅에 걸리지 않고 뜰 수 있는 자리인지. wide: 땅에서 떨어져야 하는 거리
  function floats(up, wide = rideOf().wide) {
    if (heightAt(up)) return false;
    flatten(north.set(0, 1, 0.01), up);
    for (let i = 0; i < 8; i += 1) if (heightAt(beside(probe, up, north, i * 0.7854, wide * BODY))) return false;
    return true;
  }
  // 둘레를 가까운 곳부터 살펴서 맞는 자리를 찾는다. 없으면 null
  function search(from, to, fits) {
    for (let far = from; far <= to; far += 0.4) {
      for (let i = 0; i < 20; i += 1) {
        const angle = Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.314;
        if (fits(beside(spotFound, me.up, me.forward, angle, far * BODY))) return spotFound;
      }
    }
    return null;
  }
  const launchSpot = (id) => (Math.abs(coastAt(me.up)) < 1.2 ? search(1.4, RIDES[id].board - 0.2, (up) => floats(up, RIDES[id].wide)) : null);
  // 내려설 수 있는 땅. 가장자리에서 조금 안쪽이고, 나무나 바위가 없는 곳
  const shoreSpot = () => (coastAt(me.up) < 1.2 ? search(1.2, rideOf().board, (up) => {
    if (!heightAt(up) || mountains.steepAt(up) > CLIMB.horse) return false;
    let free = true;
    nature.around(up, 0.02, (node, distance) => { free &&= distance > girth(node) + BODY * 0.2; });
    flatten(north.set(0, 1, 0.01), up);
    for (let i = 0; i < 6 && free; i += 1) free = heightAt(beside(probe, up, north, i * 1.047, BODY * 0.4)) > 0;
    return free;
  }) : null);

  // 폴짝 뛴다. then: 내려앉은 다음 할 일
  function hopTo(up, high, then) {
    stopWork();
    me.hop = { from: me.up.clone(), up: up.clone(), low: me.ground, high, time: 0, then, long: Math.max((me.up.distanceTo(up) * RADIUS) / (5 * BODY), 1) };
  }
  function board() {
    const { boat } = game;
    me.goal = null;
    if (!boat) return;
    const waits = leaveHorse(rideOf().hold > 0, rideOf().by);
    if (waits) tell(waits);
    // 사람이 서는 자리로 뛰어오른다. 탄 다음부터는 배 한가운데가 내 자리다.
    hopTo(beside(probe, boat.up, boat.way, 0, rideOf().stand * BODY), seaAt(boat.up, clock) + BODY * rideOf().deck, () => {
      me.up.copy(boat.up);
      Object.assign(me, { sailing: true, pace: 0 });
      me.forward.copy(boat.way);
      flatten(me.forward, me.up);
      fleet.splash(boat.up, boat.way);
      // 바다가 넓게 보이게 조금 물러난다.
      const view = rideOf().view * BODY;
      if (cam.goal < view) cam.goal = view;
      save();
    });
  }
  // 배나 헬리콥터에 태워 온 말과 동물을 곁에 내린다. 매달려 와서 벌써 땅에 선 것은 그 자리에 둔다.
  function unload() {
    const landed = [];
    [game.horse, ...game.herd].filter((beast) => beast?.aboard).forEach((beast) => {
      const free = (each) => beasts.open(each, 0.4) && landed.every((other) => other.distanceTo(each) * RADIUS > BODY * 1.1);
      const up = (beast.hang && free(beast.hang.up) ? beast.hang.up : search(1.2, 4.4, free) || me.up).clone();
      landed.push(up);
      Object.assign(beast, { aboard: false, up, way: flatten((beast.hang?.way || me.forward).clone(), up), hang: null });
    });
    sling.hide();
  }
  function goAshore(spot) {
    me.sailing = false;
    me.pace = 0;
    me.up.copy(beside(probe, me.up, me.forward, 0, rideOf().stand * BODY));
    if (cam.goal === rideOf().view * BODY) cam.goal = LIFE.look;
    hopTo(spot, heightAt(spot), () => {
      unload();
      showWhere();
      save();
    });
  }
  function hop(seconds) {
    if (!me.hop) return;
    const { from, up, low, high, then, long } = me.hop;
    me.hop.time += seconds / (0.62 * long);
    const k = Math.min(me.hop.time, 1);
    me.up.copy(from).lerp(up, k).normalize();
    me.ground = mix(low, high, k) + Math.sin(k * Math.PI) * BODY * 1.5 * long;
    if (k < 1) {
      face(flatten(wish.copy(up), me.up), seconds);
      return;
    }
    me.hop = null;
    then();
  }

  // wish 쪽으로 천천히 돌면서 나아간다. 배라서 바로 서거나 돌지 못한다.
  function sail(seconds) {
    const ride = rideOf();
    let lean = 0;
    const want = wish.lengthSq() > 0;
    if (want) {
      const angle = Math.atan2(axis.crossVectors(me.forward, wish).dot(me.up), me.forward.dot(wish));
      me.forward.applyAxisAngle(me.up, angle * follow(ride.turn, seconds));
      lean = Math.min(Math.max(angle * 1.2, -1), 1);
      flatten(me.forward, me.up);
    }
    me.lean += (lean - me.lean) * follow(3, seconds);
    me.pace += ((want ? 1 : 0) - me.pace) * follow(want ? ride.start : ride.stop, seconds);
    if (me.pace < 0.01) return 0;
    const left = me.goal ? me.up.distanceTo(me.goal.up) : 0;
    // 땅에서 멀어질수록 파도가 막아선다. 돌아오는 쪽으로는 막지 않는다.
    const out = coastAt(me.up);
    beside(ahead, me.up, me.forward, 0, BODY * 3);
    const against = coastAt(ahead) > out ? ease(ride.calm, ride.limit, out) : 0;
    if (against > 0.6 && want && clock - (shown.warned ?? -99) > 7) {
      shown.warned = clock;
      tell(`파도가 높아서 ${ride.by}는 더 멀리 못 가요`);
    }
    const far = ride.speed * BODY * me.pace * (1 - against) * seconds;
    const turns = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.45, -1.45];
    const turn = turns.find((angle) => floats(beside(ahead, me.up, me.forward, angle, far)));
    let moved = 0;
    if (turn === undefined) me.pace *= Math.exp(-8 * seconds);
    else {
      beside(ahead, me.up, me.forward, turn, far);
      moved = ahead.distanceTo(me.up) * RADIUS;
      me.up.copy(ahead);
      flatten(me.forward, me.up);
      if (turn) me.forward.applyAxisAngle(me.up, turn * follow(2, seconds));
    }
    game.boat.up.copy(me.up);
    game.boat.way.copy(me.forward);
    if (want) game.months += seconds / LIFE.monthSeconds;
    if (!me.goal) return moved;
    // 누른 곳이 땅이면 닿는 데까지 가서 내린다.
    trackGoal(seconds);
    if (me.stuck < 1.4) return moved;
    const { goal } = me;
    const spot = heightAt(goal.up) && shoreSpot();
    me.goal = null;
    if (spot) {
      goAshore(spot);
      me.goal = goal;
    } else if (left * RADIUS > BODY * 4) tell('이쪽으로는 더 갈 수 없어요');
    return moved;
  }

  /* 하늘 */
  const wind = { way: new THREE.Vector3(1, 0, 0), ...windAt(0) };
  const [overSpot, overWay] = [new THREE.Vector3(), new THREE.Vector3()];
  // 떠 있을 높이. 둘레에 산이 있으면 부딪히지 않게 미리 올라간다.
  function airOver(up) {
    const at = overSpot.copy(up);
    let high = (heightAt(at) || RADIUS) + RIDES[game.sky?.kind || 'balloon'].high * BODY;
    flatten(overWay.set(0, 1, 0.01), at);
    [2.5, 6, 10].forEach((far) => {
      for (let i = 0; i < 8; i += 1) high = Math.max(high, heightAt(beside(over, at, overWay, i * 0.7854, far * BODY)) + (2.5 - (far - 2.5) * 0.5) * BODY);
    });
    return high;
  }
  // 산비탈인지. 여기에는 짓거나 내려앉지 못한다.
  const onSlope = (up) => (mountains.at(up)?.rise || 0) > 0.25;
  // 둘레 gap(사람 키의 몇 배) 안에 걸리는 것이 없는 땅인지
  function clearLand(up, gap) {
    if (!heightAt(up) || onSlope(up)) return false;
    let free = true;
    nature.around(up, 0.02, (node, distance) => { free &&= distance > (TREE_KINDS.includes(node.kind) ? (node.full || node.size) * 0.2 : girth(node)) + gap * BODY; });
    if (!free || villages.list.some(({ folk }) => folk.up.distanceTo(up) * RADIUS < (gap + 0.6) * BODY)) return false;
    flatten(north.set(0, 1, 0.01), up);
    for (let i = 0; i < 8; i += 1) if (!heightAt(beside(probe, up, north, i * 0.7854, (gap + 0.3) * BODY)) || onSlope(probe)) return false;
    return true;
  }
  const inflateSpot = (id) => search(2, RIDES[id].board - 0.4, (up) => clearLand(up, RIDES[id].wide));
  // 그 자리의 높이. 헬기장 위라면 판의 높이까지 센다.
  const floorAt = (up) => heightAt(up) + (homes.list.some(({ kind, up: at }) => HOME_SIZE[kind].deck && at.distanceTo(up) * RADIUS < HOME_SIZE[kind].size * BODY) ? HOME_SIZE.helipad.deck * BODY : 0);
  const padsNow = () => worksNow().filter(({ kind }) => RECIPES[kind].pad);
  // 지금 쓸 수 있는 창고들. 헬리콥터가 있으면 헬기장이 있는 마을끼리 창고를 함께 쓴다.
  function depotsNow() {
    const all = town.depots();
    const here = all.filter((depot) => farFrom(depot) < LIFE.hail);
    const pads = heli() ? padsNow() : [];
    if (pads.length < 2 || !pads.some((pad) => farFrom(pad) < LIFE.hail)) return here;
    return [...here, ...all.filter((depot) => !here.includes(depot) && pads.some((pad) => pad.up.distanceTo(depot.up) * RADIUS < TOWN.near))];
  }
  // 내릴 자리. 헬리콥터는 헬기장이 가까우면 그 한가운데에, 아니면 넓은 빈터에, 그것도 없으면 겨우 들어갈 만한 데라도 내린다.
  function landingSpot() {
    const { wide, tight } = rideInSky();
    const pad = tight && padsNow().find((item) => !item.tier && farFrom(item) < HELI.pad * BODY);
    if (pad) return pad.up;
    let close = null;
    return search(0, tight ? 8 : 6, (up) => {
      if (!tight) return clearLand(up, wide);
      if (!clearLand(up, tight)) return false;
      close ||= up.clone();
      return clearLand(up, wide);
    }) || close;
  }

  function boardSky() {
    const { sky } = game;
    me.goal = null;
    if (!sky) return;
    const ride = RIDES[sky.kind];
    const ground = heightAt(sky.up);
    const waits = leaveHorse(heli(), ride.by);
    const hung = [game.horse, ...game.herd].filter((beast) => beast?.aboard);
    hopTo(sky.up, floorAt(sky.up) + ride.deck * BODY, () => {
      me.up.copy(sky.up);
      Object.assign(me, { flying: true, air: ground, pace: 0, landing: null, landSpot: null });
      me.drift.set(0, 0, 0);
      const view = ride.view * BODY;
      if (cam.goal < view) cam.goal = view;
      step(1);
      const crowd = hung.length && crowdOf(hung.map((beast) => ({ breed: horseName(beast) })));
      tell(waits || (crowd && `${crowd}${objectOf(crowd)} 매달고 날아올라요`) || (heli() ? '지구를 멀리서 보고 가고 싶은 곳을 누르면 그리로 날아가요' : `${wind.name}이 불어요. ${wind.to}으로 갈 때 빨라요`));
      save();
    });
  }
  // goal: 내린 다음 이어서 갈 곳
  function startLanding(goal = null) {
    const spot = landingSpot();
    if (spot) me.landing = { up: spot.clone(), goal };
    else tell(onSlope(me.up) ? '산비탈에는 내릴 수 없어요. 산기슭에 내려요' : '여기에는 내릴 자리가 없어요');
  }
  function touchDown() {
    const { goal } = me.landing;
    const { sky } = game;
    const ride = RIDES[sky.kind];
    Object.assign(me, { flying: false, landing: null, landSpot: null, pace: 0 });
    me.drift.set(0, 0, 0);
    if (cam.goal === ride.view * BODY) cam.goal = LIFE.look;
    unload();
    const spot = search(1.4, 3, (up) => clearLand(up, 0.8)) || search(1.4, 3.2, (up) => clearLand(up, 0.2)) || search(1.2, 3.2, (up) => heightAt(up) > 0);
    const done = () => {
      step(1);
      showWhere();
      me.goal = goal;
      me.stuck = 0;
      save();
    };
    if (spot) hopTo(spot, floorAt(spot), done);
    else done();
  }
  // 헬리콥터를 그 헬기장으로 부른다. 하늘에서 내려온다.
  function summon(pad) {
    game.sky.up.copy(pad.up);
    game.sky.way.copy(pad.way);
    Object.assign(me, { summon: HELI.call, spin: 1 });
    tell(town.mates().length ? '이웃이 헬리콥터를 몰고 와요' : '헬리콥터가 헬기장으로 와요');
    save();
  }
  // 헬리콥터 날개를 돌리고, 땅 가까이에서는 바람에 풀잎과 흙먼지가 날린다.
  function whirl(seconds) {
    if (me.summon) me.summon = Math.max(me.summon - Math.min(me.summon * 1.3 + 0.35, 7) * seconds, 0);
    const turning = heli() && (me.flying || me.summon > 0);
    me.spin = heli() ? clamp01(me.spin + (turning ? seconds / rideInSky().spool : -seconds / HELI.rest)) : 0;
    if (!turning || me.spin < 0.5 || story.on || reducedMotion || Math.floor(clock * 7) === Math.floor((clock - seconds) * 7)) return;
    const { up } = game.sky;
    const ground = heightAt(up);
    if (!ground || (me.flying ? (me.air - ground) / BODY : me.summon) > 4) return;
    flatten(north.set(0, 1, 0.01), up);
    const angle = scatter(clock) * Math.PI * 2;
    chips.burst({ up: beside(new THREE.Vector3(), up, north, angle, 1.7 * BODY) }, beside(new THREE.Vector3(), up, north, angle, 4 * BODY), 'dust');
  }
  // 불을 피우거나 날개를 돌려 떠 있고, 바람에 밀리면서 나아간다.
  function fly(seconds) {
    const { sky, landing } = { sky: game.sky, landing: me.landing };
    const ride = RIDES[sky.kind];
    const ground = heightAt(me.up) || RADIUS;
    const want = !landing && wish.lengthSq() > 0;
    const tail = want ? wish.dot(wind.way) : 0;
    let lean = 0;
    if (want) {
      // 누른 곳으로 갈 때는 옆으로 밀리는 만큼 비스듬히 나아가서 똑바로 간다. 방향키로는 바람에 밀린다.
      const steady = Boolean(me.goal);
      push.copy(wind.way).addScaledVector(wish, -tail).multiplyScalar(ride.wind); // 옆바람
      const ahead1 = steady ? Math.sqrt(ride.speed ** 2 - push.lengthSq()) : ride.speed;
      const left = steady && ride.spool ? (me.goal.up.distanceTo(me.up) * RADIUS) / BODY : Infinity; // 빠른 헬리콥터는 다 와서 지나치지 않게 미리 늦춘다.
      spare.copy(wish).multiplyScalar(Math.min(ahead1 + tail * ride.wind, left * 1.1 + 1.5));
      if (!steady) spare.add(push);
      const angle = Math.atan2(axis.crossVectors(me.forward, wish).dot(me.up), me.forward.dot(wish));
      me.forward.applyAxisAngle(me.up, angle * follow(ride.turn, seconds));
      flatten(me.forward, me.up);
      lean = Math.min(Math.max(angle * 1.2, -1), 1);
    } else spare.set(0, 0, 0);
    me.lean += (lean - me.lean) * follow(3, seconds);
    if (landing) {
      const left = (landing.up.distanceTo(me.up) * RADIUS) / BODY;
      flatten(spare.copy(landing.up), me.up).multiplyScalar(left > 0.02 ? Math.min(left * 1.6 + 0.1, ride.spool ? 7 : 3) : 0);
    }
    me.drift.addScaledVector(me.up, -me.drift.dot(me.up)).lerp(spare, follow(landing ? 6 : want ? ride.start : ride.stop, seconds));
    me.pace = clamp01(me.drift.length() / ride.speed);

    // 뜨고 내리기. 충분히 떠오르기 전에는 천천히 나아가서 나무나 산에 걸리지 않는다.
    // 헬리콥터는 날개가 다 돌아야 뜨고, 빠른 만큼 앞에 있는 산까지 보고 미리 올라간다.
    const idle = Boolean(ride.spool) && !landing && me.spin < 1 && me.air - ground < BODY * 0.05;
    const goalAir = idle || (landing && landing.up.distanceTo(me.up) * RADIUS < BODY * 0.7) ? ground : Math.max(airOver(me.up), ride.scout ? airOver(beside(probe, me.up, me.forward, 0, ride.scout * me.pace * BODY)) : 0);
    const gap = (goalAir - me.air) / BODY;
    const [rise, sink] = ride.climb || [5, 3.2];
    const rate = Math.min(Math.abs(gap) * 1.5 + 0.25, gap > 0 ? rise : sink);
    me.air += Math.sign(gap) * Math.min(rate * seconds, Math.abs(gap)) * BODY;
    me.air = Math.max(me.air, ground);
    const risen = landing ? 1 : Math.min(ease(1.6, 5, (me.air - ground) / BODY), 1 - ease(4, 9, gap));

    // 땅에서 너무 멀면 불씨가 모자란다. 돌아오는 쪽으로는 막지 않는다.
    let moved = 0;
    const speed = me.drift.length();
    if (speed > 0.01) {
      axis.copy(me.drift).divideScalar(speed);
      push.copy(axis);
      const out = coastAt(me.up);
      ahead.copy(me.up).multiplyScalar(Math.cos((3 * BODY) / RADIUS)).addScaledVector(push, Math.sin((3 * BODY) / RADIUS)).normalize();
      const against = ride.limit && coastAt(ahead) > out ? ease(ride.calm, ride.limit, out) : 0;
      if (against > 0.6 && want && clock - (shown.warned ?? -99) > 7) {
        shown.warned = clock;
        tell(`불씨가 모자라서 ${ride.by}는 더 멀리 못 가요`);
      }
      const far = (speed * BODY * risen * (1 - against) * seconds) / RADIUS;
      ahead.copy(me.up).multiplyScalar(Math.cos(far)).addScaledVector(push, Math.sin(far)).normalize();
      moved = ahead.distanceTo(me.up) * RADIUS;
      me.up.copy(ahead);
      flatten(me.forward, me.up);
    }
    sky.up.copy(me.up);
    sky.way.copy(me.forward);
    if (want || landing) game.months += seconds / LIFE.monthSeconds;
    if (landing && goalAir === ground && me.air - ground < BODY * 0.03) {
      touchDown();
      return moved;
    }
    if (me.goal && want) {
      trackGoal(seconds);
      if (me.stuck > 4) {
        me.goal = null;
        tell('이쪽으로는 더 갈 수 없어요');
      }
    }
    if (Math.floor(clock * 4) !== Math.floor((clock - seconds) * 4)) me.landSpot = landing ? null : landingSpot()?.clone() || null;
    return moved;
  }
  // 바람 방향을 계절에 맞추고, 날고 있으면 화면에 보여준다.
  function blow() {
    Object.assign(wind, windAt(game.months));
    windWay(wind.way, me.up, wind);
    const windy = me.flying && rideInSky().wind > 0; // 헬리콥터는 바람을 타지 않는다.
    $('wind').hidden = !windy;
    if (!windy) return;
    const right = axis.crossVectors(cam.north, cam.up).dot(wind.way);
    $('wind').firstElementChild.style.transform = `rotate(${Math.atan2(right, cam.north.dot(wind.way))}rad)`;
    const tail = wish.lengthSq() && !me.landing ? wish.dot(wind.way) : 0;
    const feel = me.landing || !wish.lengthSq() ? '' : (tail > 0.5 && '순풍') || (tail < -0.5 && '맞바람') || '옆바람';
    if (shown.wind === wind.name + feel) return;
    shown.wind = wind.name + feel;
    $('windName').textContent = wind.name;
    $('windFeel').textContent = feel;
    $('wind').classList.toggle('good', feel === '순풍');
    $('wind').classList.toggle('bad', feel === '맞바람');
  }

  /* 말과 묶은 동물 */
  const ranch = buildRanch({ scene, mergeGeometries, paint, heightAt, homes, beasts, game });
  const sling = buildSling({ scene, mergeGeometries, paint, heightAt, beasts });
  const steedNode = { kind: 'steed', up: null, size: BODY };
  const horseFar = () => (game.horse && !game.horse.aboard ? (game.horse.up.distanceTo(me.up) * RADIUS) / BODY : Infinity);
  function mount() {
    const { horse } = game;
    me.goal = null;
    if (!horse || me.mounted) return;
    hopTo(horse.up, heightAt(horse.up) + HORSE.seat * BODY, () => {
      me.up.copy(horse.up);
      me.forward.copy(horse.way);
      flatten(me.forward, me.up);
      Object.assign(me, { mounted: true, ground: heightAt(me.up) });
      step(1);
      save();
    });
  }
  // 말에서 내려 곁에 선다. then: 내린 다음 할 일
  function dismount(then = () => {}) {
    if (!me.mounted) return;
    step(1);
    parkHorse();
    // 말에 가려지지 않게 화면 앞쪽 옆으로 내린다. 막혔으면 다른 쪽으로
    const hand = axis.copy(me.forward).applyAxisAngle(me.up, 1.57).dot(cam.north) > 0 ? -1 : 1;
    const angle = [1.57, -1.57, 2.2, -2.2, 3.14, 0.8, -0.8].map((turn) => turn * hand).find((turn) => beasts.open(beside(spotFound, me.up, me.forward, turn, 1.1 * BODY), 0.2));
    const spot = (angle === undefined ? me.up : beside(spotFound, me.up, me.forward, angle, 1.1 * BODY)).clone();
    hopTo(spot, heightAt(spot), () => {
      then();
      save();
    });
  }
  function parkHorse() {
    game.horse.up.copy(me.up);
    game.horse.way.copy(me.forward);
    Object.assign(me, { mounted: false, ground: me.ground + HORSE.seat * BODY });
  }
  // 배나 하늘 탈것으로 옮겨 탈 때. room: 동물을 싣거나 매달 수 있는지. 말이나 묶은 동물이 남으면 알려줄 말을 돌려준다.
  function leaveHorse(room, by) {
    if (me.mounted) {
      step(1);
      parkHorse();
    }
    const horse = horseFar() < HORSE.ship;
    const tied = game.herd.filter((beast) => !beast.aboard && farFrom(beast) < HORSE.ship * BODY);
    if (room) [...(horse ? [game.horse] : []), ...tied].forEach((beast) => { beast.aboard = true; });
    if (room || !(horse || tied.length)) return '';
    return `${[horse && '말', tied.length && '묶은 동물'].filter(Boolean).join('과 ')}은 ${by}는 못 데려가요. 여기서 기다려요`;
  }
  function toggleHorse() {
    if (me.hop || me.plan || me.pave || me.craft || riding() || !game.horse) return;
    if (me.mounted) {
      me.goal = null;
      dismount();
    } else if (horseFar() < HORSE.hear) {
      stopWork();
      steedNode.up = game.horse.up;
      me.goal = { up: steedNode.up, node: steedNode };
      me.stuck = 0;
    }
  }
  $('horse').addEventListener('click', toggleHorse);
  // 내 마구간과, 내가 가진 말 모두
  const stables = () => homes.list.filter((item) => item.mine && item.built === 1 && stallsIn(item));
  const myHorses = () => [...(game.horse ? [game.horse] : []), ...stables().flatMap(({ herd = [] }) => herd)];
  // 말을 더 둘 수 있는 가장 가까운 마구간. 없으면 undefined
  const freeStable = () => {
    const open = stables().filter((item) => spaceIn(item) > 0);
    return open.length ? nearestOf(open) : undefined;
  };
  // 지금 야생마를 길들일 수 있는지. 타는 말이 있으면 마구간에 자리가 있어야 한다.
  const canTame = () => horseFar() >= HORSE.hear || Boolean(freeStable());
  const horseName = ({ breed = '말' }) => breed;
  // 말을 마구간에 넣는다.
  function stall(place, { breed = '말', look = 'horse' }) {
    (place.herd ||= []).push({ kind: 'horse', breed, look });
    note('pen', { no: place.no, kind: 'horse', breed, look });
  }
  function tame(node) {
    const { breed, look } = node;
    const [old, home] = [game.horse, freeStable()];
    game.horse = { up: node.up.clone(), way: node.way.clone(), aboard: false, breed, look };
    beasts.remove(node);
    beasts.drop(node);
    me.work = null;
    note('tame', { breed, look }, me.up);
    if (old && home) {
      chips.burst({ up: old.up }, me.up, 'leaf');
      stall(home, old);
    }
    pop(`${breed}${closedEnd(breed) ? '과' : '와'} 친구가 됐어요`, me.up);
    const faster = (HORSE.speed * swiftOf(game.horse) * BODY) / LIFE.speed;
    tell(old && home ? `이제 ${breed}${objectOf(breed)} 타요. 타던 ${horseName(old)}${topicOf(horseName(old))} 마구간으로 돌아갔어요` : `이제 내 말이에요. 타면 걷는 것보다 ${faster.toFixed(1)}배 빨라요`);
    mount();
  }
  // 마구간에서 말을 꺼내 탄다. 타던 말이 있으면 그 자리에 넣는다.
  function takeHorse(place, horse) {
    const i = place.herd.indexOf(horse);
    if (i < 0 || riding() || me.hop) return;
    stopWork();
    stopPlan();
    place.herd.splice(i, 1);
    note('pen', { no: place.no, out: i });
    const old = game.horse;
    if (me.mounted) {
      step(1);
      parkHorse();
    }
    if (old) stall(place, old);
    const { breed, look } = horse;
    game.horse = { up: spotBy(new THREE.Vector3(), place, [0, shapeOf(place).size + 0.7]), way: place.way.clone(), aboard: false, breed, look };
    toggleHorse();
    save();
  }
  // 타던 말을 마구간에 넣는다. 멀리 두고 온 말도 불러들인다.
  function restHorse(place) {
    const { horse } = game;
    if (!horse || spaceIn(place) < 1) return;
    if (me.mounted) {
      dismount(() => restHorse(place));
      return;
    }
    game.horse = null;
    stall(place, horse);
    pop(`${horseName(horse)} ${place.herd.length}/${stallsIn(place)}`, place.up);
    tell(`${horseName(horse)}${subjectOf(horseName(horse))} 마구간에서 쉬어요. 쉬는 동안 가까운 일터의 짐을 날라요`);
    save();
  }

  // 목장에 있는 가축의 종류
  const penBreeds = () => breedsIn(homes.list.filter((item) => item.mine && item.built === 1 && pensOf(item)).flatMap(({ herd = [] }) => herd), game.months);
  // 묶은 동물 가운데 그 목장 곁에 있는 것들
  const broughtTo = (place) => game.herd.filter((beast) => !beast.aboard && beast.up.distanceTo(place.up) * RADIUS < RANCH.near * BODY);
  // 동물을 더 묶을 수 있는지. 두고 온 동물이 있으면 그 줄을 놓고 새로 묶는다.
  function canTie() {
    if (game.herd.length < RANCH.rope) return true;
    const left = game.herd.find((beast) => ranch.waits(beast, me));
    if (left) game.herd = game.herd.filter((beast) => beast !== left);
    else tell('한 번에 세 마리까지 묶을 수 있어요. 목장에 먼저 데려다줘요');
    return Boolean(left);
  }
  function tieUp(node) {
    const { kind, breed, look, up, way, stride, going, nod } = node;
    beasts.drop(node);
    beasts.remove(node);
    me.work = null;
    game.herd.push({ kind, breed, look, up, way, aboard: false, stride, going, nod, shown: 1 });
    pop(`${breed} ${game.herd.length}/${RANCH.rope}`, up);
    tell(`${breed}${subjectOf(breed)} 따라와요. ${homes.list.some((item) => item.mine && item.built === 1 && pensOf(item)) ? '목장으로 데려가요' : '목장을 지으면 넣어둘 수 있어요'}`);
    save();
  }
  function untie(beast) {
    game.herd = game.herd.filter((other) => other !== beast);
    me.eyed = null;
    beasts.release({ ...beast });
    tell(`${beast.breed}${objectOf(beast.breed)} 놓아줬어요`);
    save();
  }
  // 묶어 온 동물을 목장에 넣는다.
  function penIn(place) {
    const all = broughtTo(place);
    const list = all.slice(0, spaceIn(place));
    const pairs = () => Object.keys(BEASTS).filter((kind) => (place.herd || []).filter((beast) => beast.kind === kind).length > 1).length; // 새끼를 낳을 수 있는 종류의 수
    const before = pairs();
    list.forEach((beast, i) => {
      const { kind, breed, look, up } = beast;
      const kept = { kind, breed, look };
      (place.herd ||= []).push(kept);
      ranch.enter(place, kept, up, i);
      note('pen', { no: place.no, kind, breed, look });
    });
    game.herd = game.herd.filter((beast) => !list.includes(beast));
    pop(`동물 ${place.herd.length}/${pensOf(place)}`, place.up);
    if (list.length < all.length) tell(`목장이 꽉 차서 ${all.length - list.length}마리는 못 넣었어요. 목장을 키우면 더 넣을 수 있어요`);
    else if (pairs() > before) tell('같은 동물이 둘이니 시간이 지나면 새끼를 낳아요');
    else if (place.herd.length === 1) tell('이제 가죽이 저절로 모여요. 같은 동물이 하나 더 있으면 새끼도 낳아요');
    else tell('동물이 늘어서 가죽이 더 많이 모여요');
    town.grow(game.months);
    save();
  }
  // 목장에서 한 마리를 문 앞에 풀어놓는다.
  function letOut(place, breed) {
    const i = place.herd.findLastIndex((beast) => beast.breed === breed);
    if (i < 0) return;
    const [beast] = place.herd.splice(i, 1);
    note('pen', { no: place.no, out: i });
    const up = spotBy(new THREE.Vector3(), place, [(scatter(clock) - 0.5) * 3, shapeOf(place).size + 1.2]);
    beasts.release({ ...beast, up, way: place.way.clone() });
    save();
  }
  // 내 말을 옮긴다. 가까이 있으면 나를 따라온다.
  function lead(seconds) {
    ranch.follow({ me, still: riding() || Boolean(me.hop), seconds });
    const { horse } = game;
    if (!me.flying) [...game.herd, horse].forEach((beast) => { if (beast && !beast.aboard) roundSky(beast.up, heli() ? 1.3 : 0.9); });
    if (!horse) return;
    if (me.mounted || horse.aboard) {
      horse.up.copy(me.up);
      horse.way.copy(me.forward);
      return;
    }
    horse.moved = riding() || me.hop || me.work ? 0 : steed.follow(horse, me.up, seconds);
  }
  function showHorse() {
    const can = Boolean(game.horse) && !riding() && !me.hop && !me.plan && !me.pave && !me.craft && !me.work && cam.away < LIFE.reach && (me.mounted || horseFar() < HORSE.hear);
    const text = (can && (me.mounted ? '말에서 내리기' : '말 타기')) || '';
    if (text === shown.horse) return;
    shown.horse = text;
    $('horse').hidden = !text;
    $('horseVerb').textContent = text;
  }

  /* 철산과 초원 */
  // 돌곡괭이가 있으면 철산을, 안장이 있으면 야생마 초원을 지도에 보여준다. 마구간에 자리가 있으면 아직 없는 말의 초원도 보여준다.
  const HORSE_ICON = '<path d="M6 25c0-8 1-13 6-17l1-5 4 4c5 2 7 6 8 10l-3 3-6-2c-1 3 0 4 1 7z" fill="#b5793f"/><path d="M12 8c-5 4-6 9-6 17H3c0-9 2-15 7-18z" fill="#4a2f20"/><circle cx="17.500" cy="11.500" r="1.200" fill="#201815"/>';
  const sites = [
    ...IRON.map(({ name, at }, i) => ({ name, up: direction(...at), icon: ITEMS.iron.icon, tool: 'pick', on: () => Boolean(game.tools.pick) && nature.veinsAt(i) > 0 })),
    ...PLAINS.map(({ name, breed, oval }) => ({ name, oval, up: direction(oval[0], oval[1]), icon: HORSE_ICON, tool: 'saddle', on: () => Boolean(game.tools.saddle) && (!myHorses().length || (Boolean(freeStable()) && !myHorses().some((horse) => horse.breed === breed))) })),
  ];
  const nearestOf = (list) => list.reduce((a, b) => (b.up.dot(me.up) > a.up.dot(me.up) ? b : a));
  // 산줄기의 산마다 나는 것. 지도에는 산맥마다 가운데쯤에 하나씩 적는다.
  const veins = mountains.ranges.map((m) => ({ m, up: m.up, vein: veinOf(m) }));
  VEINS.forEach((rows, range) => rows.forEach(([name, ore]) => {
    const list = veins.filter(({ m, vein }) => m.range === range && vein.ore === ore && m.k);
    if (!list.length) return; // 이름난 산에 자리를 내준 산줄기
    const { up } = list[Math.floor(list.length / 2)];
    sites.push({ name, up, icon: ITEMS[ore].icon, vein: true, on: () => Boolean(game.tools.pick) && (madeIt('pit') || todo.now?.id === 'pit' || me.plan?.id === 'pit') });
  }));
  // 소와 돼지로 이름난 고장들. 신성한 소의 고장은 뺀다.
  const pastures = LANDS.filter(({ name }) => !SACRED.includes(name)).map((land) => ({ ...land, up: direction(land.oval[0], land.oval[1]) }));
  const kmTo = (up) => Math.round((up.angleTo(me.up) * EARTH_KM) / 10) * 10;
  // 지금 자리에서 가장 가까운 철산이나 초원. inside: 벌써 그 초원 안에 있는지
  function siteFor(tool) {
    const open = sites.filter((site) => site.tool === tool && site.on());
    if (!open.length) return null;
    const { lat, lon } = spotOf(me.up);
    const inside = open.find(({ oval }) => oval && insideOval(lat, lon, oval));
    return { site: inside || nearestOf(open), inside: Boolean(inside) };
  }
  // 그곳의 이름과 그쪽으로 가는 방향
  function nearestSite(tool) {
    const found = siteFor(tool);
    if (!found) return '';
    const { site, inside } = found;
    if (inside) return `${site.name}이 바로 여기예요. 둘레를 잘 찾아보세요`;
    const far = kmTo(site.up);
    flatten(push.subVectors(site.up, me.up), me.up);
    axis.set(0, 1, 0).cross(me.up).normalize();
    const degrees = THREE.MathUtils.radToDeg(Math.atan2(push.dot(axis), push.dot(axis.cross(me.up).negate())));
    return far < 60 ? `${site.name}이 바로 여기예요` : `${site.name}이 ${turnName(degrees)}쪽 ${far.toLocaleString('ko-KR')}km에 있어요`;
  }

  /* 마을 */
  function openTalk(node) {
    me.goal = null;
    stopPlan();
    pack.close();
    talk.open(villages.list.find(({ id }) => id === node.village));
  }

  /* 일터와 이웃 */
  const town = buildTown({
    scene, mergeGeometries, uniforms, heightAt, nature, homes, roads, villages, game,
    onGlad(wish, mates) {
      const { name } = mates[0].folk;
      shown.glad = clock;
      if (mates.length > 1) tell(`${WISHES[wish].thanks} 이웃 ${mates.length}명이 기뻐해요. 이제 재료를 더 많이 모아요`);
      else if (!town.wishesOf(mates[0]).length) tell(`${WISHES[wish].thanks} ${name}의 소원이 다 이뤄졌어요. 이제 두 배로 모아요`);
      else tell(`${WISHES[wish].thanks} ${name}${subjectOf(name)} 기뻐해요. 이제 재료를 더 많이 모아요`);
    },
    onStage(stage) {
      const { name, gift } = STAGES[stage];
      note('town', { stage });
      shown.glad = clock;
      tell(`이제 어엿한 ${name}${closedEnd(name) ? '이에요' : '예요'}. ${gift}`);
      save();
    },
    onBack(sums, born) {
      const things = sums.map(([item, n]) => `${ITEMS[item].name} ${n}개`).join(', ');
      const babies = `새끼 ${born.length}마리가 태어났어요`;
      tell(`떠나 있는 동안 ${(!born.length && `${things}가 모였어요`) || (things ? `${things}가 모이고 ${babies}` : babies)}`);
    },
    onBorn(work, { kind, breed, look }, close) {
      const { young } = BEASTS[kind];
      note('pen', { no: work.no, kind, breed, look, born: 1 });
      if (close) tell(`목장에 ${young}${subjectOf(young)} 태어났어요`);
    },
    onMove(mate) {
      const { name, from } = mate.folk;
      const work = town.workBy(mate);
      note('move', { no: mate.house.no, name, from });
      tell(`${VILLAGES[from].name}에서 ${name}${subjectOf(name)} 이사 왔어요${work ? `. 이제 ${titleOf(work)}에서 일해요` : ''}`);
    },
    onStrike: ({ kind }, up, from) => chips.burst({ up }, from, kind === 'lumber' ? 'wood' : 'stone'),
  });
  // 이웃에게 말을 건다.
  function chat({ mate, up }) {
    me.goal = null;
    face(flatten(wish.subVectors(up, me.up), me.up), 1);
    const work = town.workBy(mate);
    tell(chatOf(mate, { work, full: Boolean(work) && town.fullOf(work), stored: Boolean(work) && town.depotsBy(work).length > 0, wish: town.wishesOf(mate)[0], porter: Boolean(work) && town.crewOf(work) !== mate }));
  }
  // 그 일터에서 지금 할 수 있는 일. 없으면 ''
  function useOf(place) {
    if (RECIPES[place.kind].pad) return (canSummon(place) && '헬리콥터 부르기') || (growthOf(place) ? verbOfGrow(place) : '');
    if (RECIPES[place.kind].keeps) return '창고 열기';
    if (stallsIn(place)) {
      if (horseFar() < RANCH.near) return spaceIn(place) > 0 ? `${horseName(game.horse)} 넣기` : '';
      return place.herd?.length ? `${place.herd.at(-1).breed} 타기` : '';
    }
    const brought = pensOf(place) ? broughtTo(place).slice(0, spaceIn(place)) : [];
    if (brought.length) return `${crowdOf(brought)} 넣기`;
    if (place.stock) return `${ITEMS[yieldsOf(place).item].name} ${place.stock}개 챙기기`;
    return leftAt(place.kind) ? `${titleOf(place)} 쓰기` : '';
  }
  function useWork(place) {
    me.goal = null;
    if (!useOf(place)) return;
    if (RECIPES[place.kind].pad) {
      if (canSummon(place)) summon(place);
      else openBuilding(place);
      return;
    }
    if (stallsIn(place)) {
      if (horseFar() < RANCH.near) restHorse(place);
      else takeHorse(place, place.herd.at(-1));
      return;
    }
    if (pensOf(place) && spaceIn(place) > 0 && broughtTo(place).length) {
      penIn(place);
      return;
    }
    if (!place.stock) {
      stopPlan();
      talk.close();
      pack.open(RECIPES[place.kind].keeps ? 'bag' : 'tool');
      return;
    }
    const { item } = yieldsOf(place);
    const n = Math.min(place.stock, store.free(item));
    if (!n) {
      tell('가방에 자리가 없어요. 물건을 만들거나 버리면 자리가 나요');
      return;
    }
    store.put(item, n);
    place.stock -= n;
    pop(`${ITEMS[item].name} +${n}`, place.up);
    showBag();
    save();
  }
  // 두고 온 헬리콥터를 그 헬기장으로 부를 수 있는지
  const canSummon = (pad) => heli() && !me.flying && !me.summon && !pad.tier && game.sky.up.distanceTo(pad.up) * RADIUS > HELI.far * BODY;
  // 그 건물의 다음 단계. 헬기장은 헬리콥터가 없을 때만, 한 번에 한 곳에서만 조립한다.
  function growthOf(item) {
    if (!RECIPES[item.kind].pad) return nextOf(item);
    const begun = padsNow().find(({ tier }) => tier);
    return heli() || (begun && begun !== item) ? undefined : nextOf(item);
  }
  // 만들기 화면에 적는, 지은 일터의 형편
  function standingOf(id) {
    const { yields, keeps, pad, power, foot } = RECIPES[id];
    if (foot) {
      const { vein } = nearestOf(veins.filter(({ m }) => m.k));
      const pits = worksNow().filter(({ kind }) => kind === id).length;
      return `${pits ? `지금 ${pits}곳. ` : ''}가장 가까운 산은 ${vein.name}${closedEnd(vein.name) ? '이고' : '고'} ${ITEMS[vein.ore].name}${subjectOf(ITEMS[vein.ore].name)} 나요`;
    }
    if (power) return town.plants().length ? `지금 ${town.plants().length}곳, 돌아가는 곳 ${town.plants().filter(({ fuel }) => fuel > 0).length}곳` : '';
    const list = [...town.works(), ...town.depots(), ...stables(), ...padsNow()].filter(({ kind }) => kind === id);
    if (!list.length) return '';
    if (list[0].herd || pensOf(list[0]) || stallsIn(list[0])) return `지금 ${list.length}채, ${stallsIn(list[0]) ? '말' : '동물'} ${list.reduce((sum, { herd = [] }) => sum + herd.length, 0)}마리`;
    if (!yields && !keeps && !pad) return '';
    if (pad || yields?.alone) return `지금 ${list.length}곳 있어요`;
    return keeps ? `지금 ${list.length}채 있어요` : `지금 ${list.length}채, 일하는 이웃 ${list.reduce((sum, work) => sum + town.handsOf(work).length, 0)}명`;
  }
  // 만들기나 챙기기처럼 곁에서 할 일이 있는 건물. RECIPES의 at이 가리키는 대장간도 여기에 든다.
  const worksNow = () => homes.list.filter(({ mine, built, kind }) => mine && built === 1 && RECIPES[kind].group === 'work');
  // 그 종류의 일터 가운데 가장 가까운 것. 없으면 undefined
  function workOf(kind) {
    const list = worksNow().filter((item) => item.kind === kind);
    return list.length ? nearestOf(list) : undefined;
  }
  const farFrom = ({ up }) => up.distanceTo(me.up) * RADIUS;
  // 그 일터에서 아직 만들 것이 남았는지
  const leftAt = (kind) => Object.keys(RECIPES).some((id) => RECIPES[id].at === kind && !game.tools[id]);
  const nodeOfWork = (place) => { place.door ||= { kind: 'work', up: place.up, size: HOME_SIZE[place.kind].size * BODY, place }; return place.door; };
  // 일하는 자리까지 걸어간다. 옆이나 뒤에 있으면 건물을 돌아서 앞으로 간다. then: 다 가서 할 일
  function goToWork(place, then) {
    const { size, stand } = shapeOf(place);
    axis.crossVectors(place.up, place.way).normalize();
    push.subVectors(me.up, place.up).multiplyScalar(RADIUS / BODY);
    const [x, z] = [push.dot(axis), push.dot(place.way)];
    const beyond = (x < 0 ? -1 : 1) * (size + 0.7);
    const path = [...(z < -size * 0.3 ? [[beyond, -0.4]] : []), ...(z < size * 0.75 ? [[beyond, size * 0.8]] : []), stand];
    const next = () => {
      const spot = path.shift();
      if (spot) me.goal = { up: spotBy(new THREE.Vector3(), place, spot), then: next };
      else then();
    };
    next();
  }

  /* 집 자리 고르기 */
  const sizeOf = (id) => RECIPES[id].size || HOME_SIZE[id].size;
  const slotsOf = (home) => COUNTRIES[home]?.slots || OTHER_SLOTS;
  const housesIn = (home) => homes.list.filter((item) => item.mine && item.home === home && RECIPES[item.kind].group === 'home').length;
  function noteFor(group) {
    const home = countryAt(me.up);
    if (group === 'tool') {
      if (!game.tools.pick) return '돌곡괭이가 있으면 철광석도 캘 수 있어요';
      if (game.tools.saddle && !myHorses().length) return `가장 가까운 야생마: ${nearestSite('saddle')}`;
      const iron = nearestSite('pick');
      return iron && `가장 가까운 철광석: ${iron}`;
    }
    if (group === 'work') {
      const [many, idle, jobs] = [town.mates().length, town.idle().length, town.jobs().filter((work) => !town.crewOf(work)).length];
      if (!many) return '일터 가까이에 내 집 말고 빈집이 있으면, 이웃이 이사 와서 일해요';
      return `이웃 ${many}명${(jobs && `, 일손이 없는 일터 ${jobs}곳. 가까이에 집을 더 지어보세요`) || (idle && `, 쉬는 이웃 ${idle}명. 일터를 더 지어보세요`) || '이 모두 일하고 있어요'}`;
    }
    if (group === 'decor') {
      const wanted = ['flowers', 'road'].map((wish) => [WISHES[wish].name, town.mates().length - town.gladBy()[wish]]).filter(([, n]) => n);
      return `씨앗은 나무를 베면 가끔 나와요${wanted.length ? `. 이웃의 소원: ${wanted.map(([name, n]) => `${name} ${n}명`).join(', ')}` : ''}`;
    }
    if (group === 'ride' && rideInSky()?.wind) return `지금은 ${wind.name}이 불어요. ${wind.to}으로 날아갈 때 빨라요`;
    return group === 'home' && !riding() ? `${home || '이 땅'}에 지은 집 ${housesIn(home)}/${slotsOf(home)}${housesIn(home) ? ". 지은 집을 누르고 '보기'에서 층을 올려요" : ''}` : '';
  }
  const BLOCKS = { rock: '바위를 캐면 자리가 나요', iron: '철광석을 캐면 자리가 나요', spring: '샘이 있어서 안 돼요', mountain: '산이 있어서 안 돼요', house: '다른 집과 너무 붙어 있어요' };
  function whyPlan({ id, up, vein, famous }) {
    const size = sizeOf(id);
    if (RECIPES[id].foot && !vein) return famous ? '이름난 산은 아껴두고 다른 산을 파요' : '산기슭에만 지을 수 있어요. 산 쪽을 눌러요';
    if (!heightAt(up)) return '땅 위에만 할 수 있어요';
    flatten(north.set(0, 1, 0.01), up);
    if (RECIPES[id].size && mountains.barren({ kind: id, up })) return '너무 높거나 가팔라서 나무가 못 자라요';
    if (!RECIPES[id].size && onSlope(up)) return BLOCKS.mountain;
    for (let i = 0; i < 10; i += 1) {
      if (!heightAt(beside(probe, up, north, i * 0.628, (size + 0.25) * BODY))) return '땅 끝이라 자리가 모자라요';
      if (!RECIPES[id].size && onSlope(probe)) return BLOCKS.mountain;
    }
    let why = '';
    nature.around(up, 0.03, (node, distance) => {
      const tree = TREE_KINDS.includes(node.kind);
      const room = tree ? (node.full || node.size) * 0.26 : girth(node);
      if (distance < room + size * BODY * 0.94) why ||= tree ? '나무를 베면 자리가 나요' : BLOCKS[node.kind];
    });
    if (why) return why;
    if (homes.list.some(({ kind, up: at }) => HOME_SIZE[kind].deck && at.distanceTo(up) * RADIUS < (HOME_SIZE[kind].size + size * 0.94) * BODY)) return BLOCKS.house;
    if (villages.list.some(({ folk }) => folk.up.distanceTo(up) * RADIUS < (size + 1) * BODY)) return '마을 사람이 다니는 자리예요';
    if (roads.near(up, (size + 0.2) * BODY + ROAD.wide)) return '길이 지나가는 자리예요. 먼저 걷어내요';
    if (game.sky && game.sky.up.distanceTo(up) * RADIUS < (size + 1) * BODY) return `${rideInSky().name}${subjectOf(rideInSky().name)} 있는 자리예요`;
    const home = countryAt(up);
    return RECIPES[id].group === 'home' && housesIn(home) >= slotsOf(home) ? `${home || '이 땅'}에는 집을 더 지을 수 없어요` : '';
  }
  // 광산이 들어설 산기슭. near에서 가까운 산의 기슭에 등을 산에 대고 세운다. 못 찾으면 plan.vein이 null이다.
  function hugFoot(plan, near) {
    const m = mountains.at(near)?.m || mountains.closest(near, 12);
    Object.assign(plan, { near: near.clone(), vein: m ? veinOf(m) : null, famous: Boolean(m?.id) });
    plan.up.copy(near);
    if (!plan.vein) return;
    const out = flatten(new THREE.Vector3().subVectors(near, m.up), m.up);
    let second = null; // 자리는 되는데 나무 같은 것에 막힌 곳
    for (const turn of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.75, -0.75]) {
      for (let far = m.wide * m.k * 0.35; far < m.wide * m.k + sizeOf(plan.id) + 2; far += 0.3) {
        const up = beside(new THREE.Vector3(), m.up, out, turn, far * BODY);
        const why = whyPlan({ ...plan, up });
        if (why === BLOCKS.mountain) continue; // 아직 비탈에 걸린다.
        if (heightAt(up)) second ||= up;
        if (!why) second = up;
        if (!why || !heightAt(up)) break;
      }
      if (second && !whyPlan({ ...plan, up: second })) break;
    }
    if (second) plan.up.copy(second);
    else plan.vein = null;
    plan.way.copy(flatten(new THREE.Vector3().subVectors(plan.up, m.up), plan.up));
    if (!plan.vein || plan.told === plan.vein.name + plan.vein.ore) return;
    plan.told = plan.vein.name + plan.vein.ore;
    tell(`${plan.vein.name}${closedEnd(plan.vein.name) ? '이에요' : '예요'}. ${plan.vein.tale}`);
  }
  function startPlan(id) {
    if (!pack.enough(id) || whyNot(id)) return;
    if (me.mounted) {
      dismount(() => startPlan(id));
      return;
    }
    stopWork();
    me.goal = null;
    me.plan = { id, kind: id, up: new THREE.Vector3(), way: cam.north.clone().negate(), pinned: false, grab: null, why: '' };
    // 화면이 좁으면 모형이 옆으로 잘리지 않게 조금 물러난다. 다 짓고 걷기 시작하면 aim이 되돌린다.
    const wide = ((sizeOf(id) * 2 + 1.9) * BODY) / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    if (cam.goal < wide) Object.assign(cam, { back: (cam.goal === cam.wide && cam.back) || cam.goal, wide, goal: wide });
    pack.close();
    if (narrow()) openSack(false, false); // 작은 화면에서는 재료창이 모형을 가린다.
    tell(RECIPES[id].foot ? '산을 누르면 그 산기슭에 자리를 잡아요' : `${placing(id)}${RECIPES[id].size ? '' : '. 모형을 끌어도 돼요'}`);
  }
  // 그것을 지을 자리를 고르는 중이면 보여줄 말
  const placing = (id) => me.plan?.id === id && ((RECIPES[id].size && '심을 자리를 눌러요') || (RECIPES[id].foot && '산기슭을 눌러요') || '지을 자리를 눌러요');
  function stopPlan() {
    stopPave();
    if (!me.plan) return;
    me.plan = null;
    me.goal = null;
    homes.ghost(null);
  }
  // 모형을 그 자리로 옮긴다. 못 옮기면 까닭을 돌려준다.
  function pinPlan(up) {
    if (!heightAt(up)) return '땅 위에만 할 수 있어요';
    if (up.distanceTo(me.up) * RADIUS > LIFE.plan) return '너무 멀어요. 더 가까운 자리를 골라요';
    me.goal = null;
    me.plan.up.copy(up);
    if (RECIPES[me.plan.id].foot) hugFoot(me.plan, up);
    me.plan.pinned = true;
    return '';
  }
  // 문은 처음에 화면 쪽을 보고, 그다음에는 '돌리기'로만 돌아간다.
  function aim(moved) {
    const { plan } = me;
    ['turn', 'cancel', 'why'].forEach((id) => { $(id).hidden = !plan || (id === 'turn' && Boolean(RECIPES[plan.id].size || RECIPES[plan.id].foot)) || (id === 'why' && !plan.why); });
    if (!plan) {
      if (cam.back && !me.craft && moved) {
        if (cam.goal === cam.wide) cam.goal = cam.back;
        cam.back = 0;
      }
      return;
    }
    if (!plan.pinned) {
      beside(probe, me.up, me.forward, 0, (sizeOf(plan.id) + 1.1) * BODY);
      if (!RECIPES[plan.id].foot) plan.up.copy(probe);
      else if (!plan.near || plan.near.distanceTo(probe) * RADIUS > 0.4 * BODY) hugFoot(plan, probe.clone());
    }
    flatten(plan.way, plan.up);
    plan.why = whyPlan(plan);
    if (plan.why) $('why').textContent = plan.why;
    homes.ghost(plan);
  }
  // 지을 때 서는 자리. 내 쪽에서 가까운 데부터 빈 땅을 찾는다.
  // room: 가운데에서 이만큼 떨어져 선다. 없으면 건물 크기만큼
  function standBy({ id, up, way, room = sizeOf(id) }) {
    push.subVectors(me.up, up);
    if (push.length() * RADIUS < 0.2 * BODY) push.copy(way);
    flatten(push, up);
    const spots = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI].map((angle) => beside(new THREE.Vector3(), up, push, angle, (room + 1.1) * BODY));
    return spots.find((spot) => {
      let free = heightAt(spot) > 0 && mountains.steepAt(spot) < CLIMB.horse;
      nature.around(spot, NATURE_LOOK.mountain * 1.3, (node, distance) => { if (distance < girth(node) + BODY * 0.16) free = false; });
      return free;
    }) || spots[0];
  }
  // 그 자리 곁까지 걸어가서 then을 한다. 무엇에 막히면 옆으로 비켜서 다시 가본다. place: { id, up, way, room }
  function goBeside(place, then) {
    const left = () => (place.up.distanceTo(me.up) * RADIUS) / BODY - (place.room ?? sizeOf(place.id));
    const detours = [1.3, -1.3, 2, -2];
    const go = () => { me.goal = { up: standBy(place), then: arrive }; };
    const arrive = () => {
      if (left() < 2.2) then();
      else if (detours.length) me.goal = { up: beside(new THREE.Vector3(), me.up, flatten(push.subVectors(place.up, me.up), me.up), detours.shift(), 5 * BODY), then: go };
      else tell(`거기까지 걸어갈 수 없어요${me.plan ? '. 다른 자리를 골라요' : ''}`);
    };
    if (left() > 0.3 && left() < 2.2) then();
    else go();
  }
  function confirmPlan() {
    const { plan } = me;
    if (plan.why || me.goal || !pack.enough(plan.id)) return;
    goBeside(plan, raise);
  }
  function raise() {
    const { plan } = me;
    plan.why = whyPlan(plan); // 걸어오는 동안 달라졌을 수 있다.
    if (plan.why || !pack.enough(plan.id)) return;
    const { id, up, way, vein } = plan;
    count += 1;
    let item = null;
    if (RECIPES[id].size) {
      const node = nature.plant(id, up);
      if (!node) {
        tell('나무를 더 심을 수 없어요');
        return;
      }
      nature.grow(node, 0);
      item = { node, no: count };
    } else item = homes.add({ no: count, kind: id, up, way, home: countryAt(up), mine: true, built: 0, stock: 0, part: 0, ...(vein && { ore: vein.ore }) });
    stopPlan();
    me.craft = { id, time: 0, beat: 0, up: up.clone(), item };
  }

  /* 길 깔기와 걷어내기. 걸어가는 대로 깔리고 걷힌다. 한 걸음(ROAD.step)이 한 토막이다. 모양과 이어짐은 roads.js에 있다. */
  function startPave() {
    if (!pack.enough('road') || whyNot('road')) return true;
    if (onSlope(me.up)) {
      tell('산에는 길을 깔 수 없어요. 산에서 내려가서 깔아요');
      return true;
    }
    stopWork();
    stopPlan();
    me.goal = null;
    me.pave = { road: null, last: (roads.near(me.up, ROAD.on)?.point || me.up).clone(), laid: [], used: 0, half: false };
    pack.close();
    tell('걸어가는 대로 길이 깔려요. 집과 일터를 이어보세요');
    return true;
  }
  // 걷어낼 수 없는 까닭. 깐 길이 없으면 null, 걷어낼 수 있으면 ''
  function whyLift() {
    if (!roads.list.length) return null;
    return whyNot('road') || (roads.near(me.up, 40 * BODY) ? '' : '가까이에 깐 길이 없어요');
  }
  function startLift() {
    if (whyLift() !== '') return;
    stopWork();
    stopPlan();
    me.goal = null;
    me.pave = { lift: true, got: 0 };
    pack.close();
    tell('길 위를 걸으면 길이 걷히고 돌을 돌려받아요');
  }
  function stopPave() {
    if (!me.pave) return;
    const { lift, laid, got } = me.pave;
    me.pave = null;
    if (got) tell(`길을 걷어내고 돌 ${got}개를 돌려받았어요`);
    if (lift || laid.length) save();
  }
  // 걷어낸 토막만큼 돌을 돌려받는다. 넣을 자리가 없으면 false
  function regain(pieces) {
    const n = Math.floor((pieces + (me.odd ? 0 : 1)) * ROAD.stone);
    if (n > store.free('stone')) {
      tell('돌을 넣을 자리가 없어서 더 걷어낼 수 없어요');
      return false;
    }
    if (n) {
      store.put('stone', n);
      pop(`돌 +${n}`, me.up);
      showBag();
    }
    me.odd = me.odd !== (pieces % 2 > 0);
    me.pave.got += n;
    return true;
  }
  // 다 걷어낸 길은 기록에서도 지운다.
  const forget = (gone) => { game.log = game.log.filter(({ k, no }) => k !== 'road' || !gone.includes(no) || roads.list.some((road) => road.no === no)); };
  // 밟고 지나간 토막을 걷어낸다.
  function unpave() {
    const piece = roads.pieceAt(me.up, ROAD.lift);
    if (!piece) return;
    if (!regain(1)) {
      me.pave.got = 0; // 방금 한 말을 덮지 않게
      stopPave();
      return;
    }
    roads.cut(piece.road, piece.i);
    forget([piece.road.no]);
    if (!roads.list.length) stopPave();
  }
  // 한 토막 깐다. 돌이 없으면 false
  function lay(at) {
    const { pave: job } = me;
    if (!job.half) {
      if (store.have('stone') < 1) return false;
      store.take('stone', 1);
      job.used += 1;
      pack.refresh();
    }
    job.half = !job.half;
    if (job.road) roads.extend(job.road, at);
    else {
      count += 1;
      job.road = roads.add({ no: count, points: [job.last, at] });
      job.laid.push(job.road);
      note('road', { no: count });
    }
    job.last = at;
    if (job.road.points.length > ROAD.most) job.road = null;
    return true;
  }
  // moved: 이번에 걸은 거리
  function pave(moved) {
    const { pave: job } = me;
    if (!job || me.hop) return;
    if (riding() || me.craft || talk.at() || !$('pack').hidden) {
      stopPave();
      return;
    }
    if (job.lift) {
      if (moved) unpave();
      return;
    }
    if (onSlope(me.up)) {
      tell('산에는 길을 깔 수 없어요. 산기슭까지만 깔아요');
      stopPave();
      return;
    }
    if (me.up.distanceTo(job.last) * RADIUS < ROAD.step) return;
    // 이미 깔린 길에 닿으면 거기에 이어 붙이고, 그 길을 벗어날 때까지는 깔지 않는다.
    const met = roads.near(me.up, ROAD.on);
    if (met) {
      const back = met.road === job.road && job.road.points.length - met.i < 7; // 방금 깐 길을 되짚어 가는 것
      if (job.road && !back) lay(met.point.clone());
      Object.assign(job, { road: null, last: met.point.clone() });
      return;
    }
    if (lay(me.up.clone())) return;
    tell('돌이 떨어져서 여기까지 깔았어요');
    stopPave();
  }
  // 까는 중에 옆에 나오는 단추. 방금 깐 것이 있으면 되돌리고, 없으면 걷어내기로 바꾼다. 걷어내는 중에는 밟고 선 길을 통째로 걷어낸다.
  const roadHere = () => roads.pieceAt(me.up, ROAD.on)?.road;
  const LIFTS = {
    undo: { text: '깐 길 되돌리기', run: undoPave },
    turn: { text: '길 걷어내기', run: startLift },
    whole: { text: '통째로 걷어내기', run: liftWhole },
  };
  const liftNow = () => (me.pave?.lift && roadHere() && 'whole') || (me.pave?.laid?.length && 'undo') || (me.pave && !me.pave.lift && whyLift() === '' && 'turn') || '';
  function undoPave() {
    const { pave: job } = me;
    const { laid, used } = job;
    store.put('stone', used);
    laid.forEach(roads.remove);
    forget(laid.map(({ no }) => no));
    Object.assign(job, { road: null, last: (roads.near(me.up, ROAD.on)?.point || me.up).clone(), laid: [], used: 0, half: false });
    tell('이번에 깐 길을 되돌렸어요');
    showBag();
    save();
  }
  function liftWhole() {
    const road = roadHere();
    if (!regain(road.points.length - 1)) return;
    roads.remove(road);
    forget([road.no]);
    if (roads.list.length) save();
    else stopPave();
  }
  $('lift').addEventListener('click', () => LIFTS[liftNow()]?.run());
  function showLift() {
    const text = LIFTS[liftNow()]?.text || '';
    if (text === shown.lift) return;
    shown.lift = text;
    $('lift').hidden = !text;
    $('lift').textContent = text;
  }

  /* 건물 창: 내가 지은 것의 형편을 보여주고, 키우거나 쓰거나 허문다. 건물을 누르면 고르기만 하고, '보기' 단추를 눌러야 열린다. */
  // 눌러서 고른 건물. 다른 일을 시작하거나 멀어지면 잊는다.
  function lookedAt() {
    if (!me.looked) return null;
    const { item, goal } = me.looked;
    const gone = me.plan || me.pave || me.craft || riding() || story.on || !homes.list.includes(item);
    if (gone || (me.goal !== goal && farFrom(item) > (HOME_SIZE[item.kind].size + 4) * BODY)) me.looked = null;
    return me.looked && item;
  }
  function showLook() {
    const item = lookedAt();
    const name = item ? `${titleOf(item)} 보기` : '';
    homes.glow(item);
    if (name === shown.look) return;
    shown.look = name;
    $('look').hidden = !name;
    $('lookName').textContent = name;
  }
  function lookInside() {
    const item = lookedAt();
    if (item) openBuilding(item);
  }
  $('look').addEventListener('click', lookInside);
  let opened = null; // 창에 보이는 건물
  $('building').addEventListener('close', () => {
    const item = opened;
    opened = null;
    const { returnValue } = $('building');
    if (!item) return;
    if (returnValue === 'use') me.goal = { up: item.up, node: nodeOfWork(item) };
    if (returnValue === 'grow') startGrow(item);
    if (returnValue === 'yes') raze(item);
  });
  $('buildingAsk').addEventListener('click', () => askRaze(opened));
  // 드는 재료의 절반은 돌려받는다. 키우는 데 든 것까지 셈한다.
  function raze(item) {
    if (me.craft?.item === item) stopCraft();
    homes.remove(item);
    note('raze', { no: item.no });
    [RECIPES[item.kind], ...stepsOf(item.kind).slice(0, item.tier || 0)].forEach(({ needs }) => Object.entries(needs).forEach(([id, n]) => {
      if (id !== 'money') store.put(id, Math.floor(n / 2));
    }));
    // 기르던 동물은 들판으로 흩어진다.
    (item.herd || []).forEach((beast, i) => beasts.release({ ...beast, up: spotBy(new THREE.Vector3(), item, [Math.cos(i * 2.4) * (0.5 + i * 0.16), Math.sin(i * 2.4) * (0.5 + i * 0.16)]), way: item.way.clone().applyAxisAngle(item.up, i * 2.4) }));
    // 안에 있던 것은 들 수 있는 만큼 챙긴다.
    if (item.stock) store.put(yieldsOf(item).item, item.stock);
    Object.entries(item.bag || {}).forEach(([id, n]) => store.put(id, n));
    chips.burst({ up: item.up }, me.up, 'leaf');
    showBag();
    save();
  }
  // 그 건물의 지금 형편. 할 말이 없으면 ''
  function stateOf(item) {
    const { keeps, group } = RECIPES[item.kind];
    const yields = yieldsOf(item);
    if (group === 'home') {
      const mates = town.matesIn(item);
      const room = roomsOf(item) - mates.length;
      const homesFor = `${['', '한', '두', '세', '네', '다섯', '여섯'][room]} 집이`;
      if (!mates.length) return room > 1 ? `아직 이웃이 살지 않아요. ${homesFor} 살 수 있어요.` : '아직 이웃이 살지 않는 집이에요.';
      const wanted = town.wishesOf(mates[0]).map((wish) => WISHES[wish].name);
      const names = mates.slice(0, 3).map(({ folk }) => `${folk.name}네`).join(', ');
      return `${names}${mates.length > 3 ? ` 말고도 ${mates.length - 3}집이` : '가'} 살아요. ${room ? `${homesFor} 더 살 수 있어요. ` : ''}${wanted.length ? `소원: ${wanted.join(', ')}` : '소원을 다 이뤄서 두 배로 일해요.'}`;
    }
    const horses = Math.round((town.cartOf(item) - 1) * 100); // 쉬는 말 덕분에 몇 %를 더 모으는지
    if (RECIPES[item.kind].pad) {
      const pads = padsNow().length;
      if (heli()) return pads > 1 ? `헬기장 ${pads}곳이 이어져 있어요. 어느 헬기장에 있든 그 마을들의 창고를 함께 써요.` : '다른 마을에도 헬기장을 지으면, 두 마을의 창고를 어디서나 함께 쓸 수 있어요.';
      if (item.tier) return ['몸통을 얹었어요. 이제 엔진을 달 차례예요.', '엔진까지 달았어요. 날개만 달면 날 수 있어요.'][item.tier - 1];
      return growthOf(item) ? '여기서 헬리콥터를 세 번에 나눠서 조립해요. 철광석이 많이 들어서 먼 철산까지 다녀와야 해요.' : '다른 헬기장에서 헬리콥터를 조립하고 있어요.';
    }
    if (stallsIn(item)) {
      const n = item.herd?.length || 0;
      return n ? `말 ${n}마리가 쉬면서 짐을 날라요. 가까운 일터가 재료를 ${Math.round(RANCH.cart * n * 100)}% 더 모아요.` : '아직 쉬는 말이 없어요. 말을 넣어두면 가까운 일터의 짐을 날라서 재료가 더 빨리 모여요.';
    }
    if (pensOf(item)) {
      if (!item.herd?.length) return '아직 동물이 없어요. 소나 돼지를 밧줄로 묶어서 데려와요.';
      const [hands, helper] = [town.handsOf(item).length, town.helperOf(item)];
      return `동물 ${item.herd.length}/${pensOf(item)}마리, 한 달에 가죽 ${+town.rateOf(item).toFixed(1)}개쯤 모여요. ${hands ? `이웃 ${hands}명이 돌보고 있어요.` : '이웃이 와서 돌보면 더 많이 모여요.'}${town.saltOf(item) > 1 ? ' 소금을 먹여서 가죽도 새끼도 1.5배예요.' : ' 가까운 창고에 소금을 두면 1.5배로 모여요.'}${helper ? ` ${titleOf(helper)} 덕분에 ${timesOf(stepOf(helper).quick)}로 모여요.` : ''}`;
    }
    if (yields?.alone) return `한 달에 ${ITEMS[yields.item].name} ${yields.month}개쯤 고여요.`;
    if (item.kind === 'bell') return '종소리를 듣고 이웃이 두 배 빨리 이사 와요.';
    if (item.kind === 'lion') return `가까운 일터가 재료를 ${Math.round((town.lionsOf(item) - 1) * 100)}% 더 모으고 있어요.`;
    if (RECIPES[item.kind].power) return item.fuel > 0 ? '석탄을 때서 가까운 일터가 모두 1.5배로 모으고 있어요. 한 달에 석탄을 2개쯤 써요.' : '석탄이 없어서 멈췄어요. 가까운 창고에 석탄을 넣어두면 꺼내서 때요.';
    const quick = stepOf(item)?.quick;
    const helps = quick ? `가까운 일터가 ${timesOf(quick)}로 모으고 있어요. ` : '';
    if (yields) {
      const hands = town.handsOf(item);
      const [worker, helper] = [hands[0]?.folk.name, town.helperOf(item)];
      if (!worker) return `${helps}아직 여기서 일할 이웃이 없어요. 가까이에 집을 더 지으면 이사 와요.`;
      return `${helps}${hands.length > 1 ? `이웃 ${hands.length}명이` : `${worker}${subjectOf(worker)}`} 일해서 한 달에 ${ITEMS[yields.item].name} ${Math.round(town.rateOf(item))}개쯤 쌓여요.${helper ? ` ${titleOf(helper)} 덕분에 ${timesOf(stepOf(helper).quick)}로 모여요.` : ''}${town.powerOf(item) > 1 ? ' 발전소 덕분에 1.5배로 모여요.' : ''}${horses ? ` 마구간 말들이 도와서 ${horses}% 더 모여요.` : ''}`;
    }
    if (keeps) {
      const { size, things } = town.boxOf(item);
      return `${size}칸 가운데 ${cellsOf(things)}칸을 썼어요.`;
    }
    return helps.trim() || (item.kind === 'forge' ? '곁에서 쇠도구를 만들어요.' : '');
  }
  // 목장과 마구간에 있는 동물들. 목장에서는 내보내고, 마구간에서는 골라 탄다.
  function showHerd(item) {
    const row = (name, more, verb, run) => {
      const line = document.createElement('li');
      line.innerHTML = `<span>${name}<small>${more}</small></span><button type="button">${verb}</button>`;
      line.lastElementChild.setAttribute('aria-label', `${name} ${verb}`);
      line.lastElementChild.addEventListener('click', run);
      return line;
    };
    // 창을 닫고 이어서 한다.
    const then = (run) => () => {
      $('building').close('');
      run();
    };
    const pace = (horse) => `걷는 것보다 ${((HORSE.speed * swiftOf(horse) * BODY) / LIFE.speed).toFixed(1)}배 빨라요`;
    const left = stallsIn(item) && spaceIn(item) > 0 && game.horse && horseFar() >= RANCH.near;
    $('herd').replaceChildren(...(pensOf(item) ? breedsIn(item.herd, game.months).map(({ breed, many, young }) => row(`${breed} ${many}마리`, young ? `새끼 ${young}마리` : '', '내보내기', () => {
      letOut(item, breed);
      $('buildingText').textContent = stateOf(item);
      showHerd(item);
    })) : []), ...(stallsIn(item) ? (item.herd || []).map((horse) => row(horse.breed, pace(horse), game.horse ? '바꿔 타기' : '타기', then(() => takeHorse(item, horse)))) : []), ...(left ? [row(horseName(game.horse), '두고 온 곳에서 기다려요', '불러오기', then(() => restHorse(item)))] : []));
    $('herd').hidden = !$('herd').children.length;
  }
  function openBuilding(item) {
    opened = item;
    showHerd(item);
    const next = growthOf(item);
    const text = stateOf(item);
    // 꽃밭처럼 할 일이 허무는 것뿐이면 바로 물어본다.
    if (!next && !text) askRaze(item);
    else {
      const useful = RECIPES[item.kind].group === 'work' && !(RECIPES[item.kind].pad && next) && useOf(item);
      $('buildingName').textContent = titleOf(item);
      $('buildingText').textContent = text;
      $('grow').hidden = !next;
      if (next) {
        const needs = Object.entries(next.needs).map(needOf);
        const lack = needs.some(({ have, n }) => have < n);
        $('growName').textContent = verbOfGrow(item);
        $('growGift').textContent = next.gift;
        $('growNeeds').innerHTML = `${needsHtml(needs)}<span>${next.takes}</span>`;
        $('growGo').textContent = lack ? '재료가 모자라요' : next.go || '키우기';
        $('growGo').disabled = lack || Boolean(me.craft);
      }
      $('buildingAsk').hidden = false;
      $('buildingYes').hidden = true;
      $('buildingKeep').textContent = '닫기';
      $('buildingKeep').classList.remove('main');
      $('buildingUse').hidden = !useful;
      $('buildingUse').textContent = useful || '';
    }
    $('building').returnValue = '';
    $('building').showModal();
    // 스페이스를 잘못 눌러서 재료를 쓰거나 허무는 일이 없게 한다.
    ($('buildingUse').hidden ? $('buildingKeep') : $('buildingUse')).focus();
  }
  function askRaze(item) {
    const mates = town.matesIn(item);
    $('herd').hidden = true;
    const [name, { called }] = [titleOf(item), RECIPES[item.kind]];
    $('buildingName').textContent = `${name === RECIPES[item.kind].name ? called : `${name}${objectOf(name)}`} 허물까요?`;
    $('buildingText').textContent = `${mates.length ? `${mates.length > 1 ? `이웃 ${mates.length}명이` : `${mates[0].folk.name}${subjectOf(mates[0].folk.name)}`} 떠나요. ` : ''}${item.herd?.length ? `${stallsIn(item) ? '말' : '동물'}들은 들판으로 떠나요. ` : ''}${RECIPES[item.kind].keeps ? '안에 든 것은 들 수 있는 만큼만 챙겨요. ' : ''}재료의 절반을 돌려받아요.`;
    ['grow', 'buildingAsk', 'buildingUse'].forEach((id) => { $(id).hidden = true; });
    $('buildingYes').hidden = false;
    $('buildingKeep').textContent = '그대로 두기';
    $('buildingKeep').classList.add('main');
    $('buildingKeep').focus();
  }
  // 곁까지 걸어가서 다음 단계로 키운다.
  function startGrow(item) {
    const step = growthOf(item);
    if (!step || !pack.affords(step.needs) || riding() || me.hop || me.craft) return;
    if (me.mounted) {
      dismount(() => startGrow(item));
      return;
    }
    stopWork();
    stopPlan();
    me.goal = null;
    goBeside({ id: item.kind, up: item.up, way: item.way, ...(RECIPES[item.kind].pad && { room: 0.6 }) }, () => {
      if (!pack.affords(step.needs) || !homes.list.includes(item)) return;
      me.goal = null;
      me.craft = { id: item.kind, step, item, time: 0, beat: 0, up: item.up.clone() };
    });
  }

  /* 만들기 */
  // 아직 만들 수 없는 까닭: 설계도나 앞 단계나 일터가 없을 때, 이미 더 좋은 배가 있을 때
  function lockOf(id) {
    const { plan, after, at, first, base, on } = RECIPES[id];
    if (plan && !game.plans[id]) return `${plan} 마을을 도우면 설계도를 줘요`;
    if (after && !game.tools[after]) return `먼저 ${RECIPES[after].called} 만들어요`;
    if (first && !game.tools[first]) return `먼저 ${RECIPES[first].called} 만들어요`;
    if (at && !workOf(at)) return `먼저 ${RECIPES[at].called} 지어요`;
    if (base && !worksNow().some(({ kind, tier = 0 }) => kind === base.kind && tier >= base.tier)) return `먼저 ${RECIPES[base.kind].called} ${titleOf(base)}까지 키워요`;
    if (on && !has(id)) return workOf(on) ? `${RECIPES[on].called} 누르고 '보기'에서 조립해요` : `먼저 ${RECIPES[on].called} 지어요`;
    if (on) return '가지고 있어요';
    if ((RECIPES[id].yields || RECIPES[id].keeps || RECIPES[id].stalls) && !homes.list.some(({ mine, built, kind }) => mine && built === 1 && RECIPES[kind].group === 'home')) return '먼저 내 집을 지어요';
    if (!RIDES[id]) return '';
    if (id === 'galleon' && !has(id) && !shipPlanOf(game.villages).ready) return '세 나라 마을을 도우면 설계도를 줘요';
    const own = RIDES[game[slotOf(id)]?.kind];
    const mine = own?.rank || 0;
    if (mine > RIDES[id].rank) return `${own.name}${subjectOf(own.name)} 있어요`;
    const before = Object.keys(RIDES).find((name) => RIDES[name].path === RIDES[id].path && RIDES[name].rank === RIDES[id].rank - 1);
    return before && mine < RIDES[id].rank - 1 ? `먼저 ${RECIPES[before].called} 만들어요` : '';
  }
  // 지금 이 자리에서 만들 수 없는 까닭
  function whyNot(id) {
    if (riding() || me.hop) return '땅에 내려서 만들 수 있어요';
    if (me.craft) return '만드는 중이에요';
    const { at } = RECIPES[id];
    if (lockOf(id)) return lockOf(id);
    if (at && farFrom(workOf(at)) > LIFE.work) return `${titleOf(workOf(at))} 곁에서 만들 수 있어요`;
    if (!RIDES[id]) return '';
    if (RIDES[id].path === 'sky') return inflateSpot(id) ? '' : '넓은 빈터에서 만들 수 있어요';
    return launchSpot(id) ? '' : '바닷가에서 만들 수 있어요';
  }
  // there: 일터에서 만드는 것이면, 벌써 일하는 자리에 섰는지
  function startCraft(id, there = false) {
    if (!pack.enough(id) || whyNot(id)) return;
    if (me.mounted) {
      dismount(() => startCraft(id));
      return;
    }
    stopWork();
    const place = RECIPES[id].at && workOf(RECIPES[id].at);
    if (place && !there) {
      goToWork(place, () => startCraft(id, true));
      pack.close();
      return;
    }
    me.goal = null;
    me.craft = { id, time: 0, beat: 0, up: new THREE.Vector3(), old: RIDES[id] && game[slotOf(id)] };
    if (RIDES[id]) {
      me.craft.up.copy(RIDES[id].path === 'sky' ? inflateSpot(id) : launchSpot(id));
      // 앞쪽이 사람 반대쪽을 보게 놓는다. 배라면 바다 쪽이다.
      game[slotOf(id)] = { kind: id, up: me.craft.up.clone(), way: flatten(me.craft.up.clone().sub(me.up), me.craft.up) };
      fleet.build(id, 0);
      // 큰 탈것은 다 보이게 조금 물러난다.
      me.craft.near = cam.goal;
      cam.goal = Math.max(cam.goal, RIDES[id].view * BODY * 0.62);
    } else if (place) spotBy(me.craft.up, place, shapeOf(place).craft);
    else beside(me.craft.up, me.up, me.forward, 0, BODY * 0.7);
    pack.close();
  }
  // 다 만들기 전에 그만두면 재료는 그대로 남는다.
  function stopCraft() {
    if (!me.craft) return;
    if (RIDES[me.craft.id]) {
      const { id: made, old, near } = me.craft;
      if (cam.goal === RIDES[made].view * BODY * 0.62) cam.goal = near;
      game[slotOf(made)] = old;
      fleet.build(made, 1);
      if (old) fleet.build(old.kind, 1);
    }
    const { id, item, step } = me.craft;
    if (step) homes.raise(item, 0);
    else if (RECIPES[id].size) nature.uproot(item.node);
    else if (item) homes.remove(item);
    me.craft = null;
    pack.refresh();
  }
  // 건물을 다 지은 다음 무엇이 달라졌는지 알려준다.
  function settled(item) {
    const { group, keeps } = RECIPES[item.kind];
    const [name, yields, step] = [titleOf(item), yieldsOf(item), stepOf(item)];
    town.grow(game.months); // 새 건물까지 넣어 누가 어디서 일할지 바로 정한다.
    if (shown.glad === clock) return; // 이웃이 기뻐한다는 말을 덮지 않는다.
    const worker = town.crewOf(item)?.folk.name;
    if (RECIPES[item.kind].pad) {
      if (item.tier) tell(['이제 엔진을 달아요', '이제 날개만 달면 돼요'][item.tier - 1]);
      else if (heli()) tell(padsNow().length > 1 ? '이제 헬기장이 있는 마을끼리 창고를 함께 써요' : '이제 여기로 헬리콥터를 부를 수 있어요');
      else tell('이제 이 위에서 헬리콥터를 조립해요');
    } else if (stallsIn(item)) tell(game.horse ? '말을 데려와서 넣어요. 쉬는 말은 가까운 일터의 짐을 날라요' : `이제 말을 ${stallsIn(item)}마리까지 둘 수 있어요`);
    else if (pensOf(item)) tell(step ? `이제 동물을 ${pensOf(item)}마리까지 기를 수 있어요` : '이제 소나 돼지를 밧줄로 묶어서 데려와요');
    else if (item.kind === 'bell') tell('종소리가 멀리 퍼져요. 이웃이 두 배 빨리 이사 와요');
    else if (item.kind === 'lion') tell('옥 사자가 마을을 지켜요. 가까운 일터가 재료를 더 모아요');
    else if (RECIPES[item.kind].power) tell(item.fuel > 0 ? '발전소가 돌아가요. 가까운 일터가 모두 1.5배로 모아요' : '창고에 석탄을 넣어두면 발전소가 돌아가요');
    else if (item.ore && step) tell(`이제 ${ITEMS[item.ore].name}${objectOf(ITEMS[item.ore].name)} ${timesOf(step.yields.plus)}로 캐고 ${yields.keep}개까지 쌓아둬요`);
    else if (step?.quick) tell(`이제 가까운 일터가 재료를 ${timesOf(step.quick)}로 모아요${(worker && `. ${worker}${subjectOf(worker)} 벽돌을 만들어요`) || (yields && '. 벽돌을 만들 이웃이 필요해요') || ''}`);
    else if (step && town.vacancy()) tell('자리가 났으니 곧 이웃이 이사 올 거예요');
    else if (step) tell(town.around(item) ? '이제 이 집에 이웃이 더 살 수 있어요' : '가까이에 일터가 있으면 이웃이 더 이사 와요');
    else if (yields?.alone) tell('이제 물이 저절로 고여요. 목마를 일이 없겠어요');
    else if (group === 'work' && leftAt(item.kind)) tell(`이제 ${name} 곁에서 쇠도구를 만들 수 있어요`);
    else if (keeps) tell('가까운 일터에서 모은 재료가 이제 여기로 와요');
    else if (worker) tell(`${worker}${subjectOf(worker)} ${name}에서 일하기 시작했어요`);
    else if (town.vacancy()) tell('살 집과 일터가 있으니 곧 이웃이 이사 올 거예요');
    else if (yields) tell('일할 사람이 필요해요. 가까이에 집을 한 채 더 지으면 이웃이 이사 와요');
  }
  // 날개까지 달았으면 헬기장은 비고, 타고 다니는 헬리콥터가 생긴다. 열기구가 있었으면 대신한다.
  function takeOver(pad) {
    homes.grown(pad, 0);
    game.sky = { kind: 'heli', up: pad.up.clone(), way: pad.way.clone() };
    fleet.build('heli', 1);
    note('tool', { id: 'heli', no: pad.no });
    me.fresh = 'sky';
    tell('헬리콥터를 완성했어요! 이제 어디든 날아가서 내릴 수 있어요');
  }
  function craft(seconds) {
    if (!me.craft) return;
    const { id, up, time, item, step: growth } = me.craft; // growth: 건물을 키우는 중이면 그 단계(GROWS)
    const { group, name, called, size, at } = RECIPES[id];
    const { needs, months, seconds: whole } = growth || RECIPES[id];
    const step = Math.min(seconds, whole - time);
    const before = me.craft.beat;
    me.craft.time += step;
    me.craft.beat = (before + seconds / LIFE.swing) % 1;
    game.months += (months * step) / whole;
    face(flatten(wish.copy(up), me.up), seconds);
    if (before < 0.6 && me.craft.beat >= 0.6) {
      beside(probe, me.up, me.forward, 0, BODY * 0.7);
      if (at || RECIPES[id].pad) chips.burst({ up }, me.up, 'spark');
      else chips.burst({ up: heightAt(probe) ? probe : me.up }, me.up, 'wood');
    }
    if (RIDES[id]) fleet.build(id, me.craft.time / whole);
    else if (growth) homes.raise(item, ease(0, 1, me.craft.time / whole));
    else if (item && !size) homes.build(item, me.craft.time < whole ? ease(0, 1, me.craft.time / whole) : 1);
    if (me.craft.time < whole) return;
    Object.entries(needs).forEach(([need, n]) => store.take(need, n));
    if (RIDES[id]) {
      if (RIDES[id].path === 'sea') fleet.splash(game.boat.up, game.boat.way);
      if (RIDES[id].hold) tell(`${RIDES[id].name}에 짐칸 ${RIDES[id].hold}칸이 있어요. 배가 가까이 있으면 가방처럼 써요`);
      me.fresh = slotOf(id);
    } else if (size) game.trees.push({ node: item.node, born: game.months, no: item.no });
    else if (group === 'tool') {
      game.tools[id] = true;
      me.show = { id, left: 1.1 };
      if (id === 'pick') tell('지구를 멀리서 보면 철광석이 나는 곳이 보여요');
      if (id === 'knife') tell('이제 동물을 잡아 가죽을 얻을 수 있어요');
      if (id === 'rope') tell('이제 동물을 누르면 잡을지 데려갈지 고를 수 있어요');
      if (id === 'saddle' && !myHorses().length) tell('초원에 사는 야생마를 찾아보세요. 지도에 초원이 보여요');
    }
    if (growth) {
      homes.grown(item, (item.tier || 0) + 1);
      note('grow', { no: item.no, kind: id, land: item.home, tier: item.tier }, me.up);
    }
    if (size) note('tree', { no: item.no, kind: id, up: short(item.node.up) }, me.up);
    else if (item && !growth) note('home', { no: item.no, kind: id, up: item.up.toArray(), way: item.way.toArray(), land: item.home, ...(item.ore && { ore: item.ore }) }, me.up);
    else if (!item) note('tool', { id }, me.up);
    me.craft = null;
    told.add(id);
    walker.carry(game.tools);
    pop((size && `${called} 심었어요`) || (growth && !growth.name && (growth.done || '한 층 올렸어요')) || `${item && !size ? titleOf(item) : name} 완성`, me.up);
    showBag();
    // 새로 만들 수 있는 것보다 방금 지은 것 이야기를 먼저 보여준다.
    if (id === 'sack') tell(`이제 가방이 ${store.room()}칸이에요`);
    if (growth && RECIPES[id].pad && !nextOf(item)) takeOver(item);
    else if (item && !size) settled(item);
    save();
  }

  /* 채집 */
  // rope: 잡지 않고 묶어서 데려가려는지
  function startWork(node, rope = false) {
    const { item, must } = gatherOf(node);
    if (node.sacred) {
      tell('이 고장에서는 소를 신성하게 여겨서 잡거나 데려가지 않아요');
      return;
    }
    if (!rope && must && !game.tools[must]) {
      tell(MUST[must]);
      return;
    }
    if (rope && !canTie()) return;
    if (node.kind === 'horse' && !canTame()) {
      tell(stables().length ? '마구간에 자리가 없어서 말을 더 데려올 수 없어요' : '타는 말이 있어요. 마구간을 지으면 말을 더 데려올 수 있어요');
      return;
    }
    // 동물은 말을 탄 채로 잡고, 나머지는 내려서 한다. 새 말을 길들일 때도 타던 말에서 내린다.
    if (me.mounted && (!node.beast || node.kind === 'horse')) {
      dismount(() => { me.goal = { up: node.up, node }; });
      return;
    }
    if (item && !rope && store.free(item) < 1) {
      tell('가방에 자리가 없어요. 물건을 만들거나 버리면 자리가 나요');
      return;
    }
    if (me.fall) finishFall();
    me.eyed = null;
    me.work = { node, rope, hits: rope ? 0 : node.hits || 0, beat: 0, wobble: 0 };
    keeperOf(node).pick(node);
  }
  function stopWork() {
    if (!me.work) return;
    keeperOf(me.work.node).drop(me.work.node);
    me.work = null;
  }
  function finishFall() {
    keeperOf(me.fall.node).drop(me.fall.node);
    if (me.fall.node.planted) nature.uproot(me.fall.node);
    me.fall = null;
  }
  function work(seconds) {
    const { work: job } = me;
    if (!job) return;
    const { node } = job;
    const { item, name, amount, endless, tool, quick, best, swift, more: most, finest, fast, rich, hits: slow } = gatherOf(node);
    // 가장 좋은 도구에 맞춰 휘두르는 횟수와 더 얻는 개수
    const [hits, more] = (job.rope && [RANCH.hits, 0]) || (game.tools[finest] && [fast, rich]) || (game.tools[best] && [swift, most]) || (game.tools[tool] && [quick, 1]) || [slow, 0];
    face(flatten(wish.copy(node.up), me.up), seconds);
    const before = job.beat;
    job.beat += seconds / LIFE.swing;
    job.wobble *= Math.exp(-7 * seconds);
    game.months += seconds / LIFE.monthSeconds;
    if (before < 0.6 && job.beat >= 0.6) {
      job.hits += 1;
      job.wobble = 1;
      if (item && !job.rope) chips.burst(node, me.up, item);
      // 순한 동물은 처음 맞으면 달아난다. 쫓아가서 마저 잡는다.
      if (node.beast && item && !job.rope && beasts.strike(node, me.up)) {
        node.hits = job.hits;
        me.work = null;
        Object.assign(me, { goal: { up: node.up, node }, stuck: 0 });
        if (!shown.bolt) tell(`${node.breed}${subjectOf(node.breed)} 놀라서 달아나요. 조금만 쫓아가면 돼요`);
        shown.bolt = true;
        return;
      }
    }
    axis.crossVectors(node.up, me.forward).normalize(); // 때린 쪽 반대로 기운다.
    keeperOf(node).bend(node, axis, Math.sin(job.beat * 26) * 0.09 * job.wobble, 1 - (['rock', 'iron'].includes(node.kind) ? 0.45 * (job.hits / hits) : 0));
    if (job.beat < 1) return;
    job.beat -= 1;
    if (job.hits < hits) return;
    if (job.rope) {
      tieUp(node);
      return;
    }
    if (node.kind === 'horse') {
      tame(node);
      return;
    }
    const got = Math.min(amount[0] + Math.round(scatter(node.id + 0.77) * (amount[1] - amount[0])) + more, store.free(item));
    store.put(item, got);
    const seed = item === 'wood' && scatter(node.id + 0.31) < 0.6 && store.free('seed') > 0;
    if (seed) store.put('seed', 1);
    pop(`${name} +${got}${seed ? ', 씨앗 +1' : ''}`, node.up);
    me.work = null;
    if (!endless) {
      keeperOf(node).remove(node);
      if (node.beast) note('hunt', { id: node.kind, name: node.breed });
      else if (node.planted) note('fell', { no: game.trees.find((tree) => tree.node === node)?.no });
      else note('cut', { id: node.id });
      game.trees = game.trees.filter((tree) => tree.node !== node);
      me.fall = { node, axis: axis.clone(), time: 0 };
    } else if (game.bag[item] % STACK && store.free(item)) startWork(node); // 물은 한 칸이 찰 때까지 계속 뜬다.
    showBag();
    save();
  }
  // 나무는 넘어갔다가 사라지고, 바위는 부서져 가라앉는다.
  function fall(seconds) {
    if (!me.fall) return;
    const { node, axis: way } = me.fall;
    me.fall.time += seconds;
    const k = clamp01(me.fall.time / 0.75);
    const gone = 1 - ease(1.1, 1.5, me.fall.time);
    const { bend } = keeperOf(node);
    const stony = ['rock', 'iron'].includes(node.kind);
    if (stony) bend(node, way, 0, 0.55 * (1 - ease(0, 0.3, me.fall.time)));
    else bend(node, way, 1.5 * k * k - (k === 1 ? 0.12 * Math.sin((me.fall.time - 0.75) * 14) * Math.exp(-(me.fall.time - 0.75) * 8) : 0), gone);
    if (k === 1 && !me.fall.landed) {
      me.fall.landed = true;
      if (!stony) chips.burst(node, me.up, node.beast ? 'hide' : 'leaf');
    }
    if (me.fall.time > 1.5) finishFall();
  }
  // 손이 닿을 만한 것 중에 앞에 있는 것을 먼저 고른다.
  const boatNode = { kind: 'boat', up: null, size: BODY };
  const skyNode = { kind: 'sky', up: null, size: BODY };
  const verbOf = (node) => ({ boat: `${rideOf()?.name} 타기`, sky: `${RIDES[game.sky?.kind]?.name} 타기`, folk: '이야기하기', mate: '이야기하기', steed: '말 타기', summit: '깃발 꽂기', leashed: node.beast && `${node.beast.breed} 풀어주기`, work: node.place && (useOf(node.place) || ' ') }[node.kind] || (node.beast && node.kind !== 'horse' && `${node.breed} ${me.goal?.rope ? '데려가기' : '잡기'}`) || (node.kind === 'horse' && node.breed && `${node.breed} 길들이기`) || gatherOf(node).verb);
  function findTarget() {
    let best = null;
    let least = Infinity;
    const { boat } = game;
    if (boat && !me.craft) {
      Object.assign(boatNode, { up: boat.up, size: (BODY * rideOf().wide) / RIDES.raft.wide });
      const distance = boat.up.distanceTo(me.up) * RADIUS;
      if (!riding() && !me.hop && distance < rideOf().board * BODY) [best, least] = [boatNode, me.fresh === 'boat' ? -1 : distance - BODY * Math.max(rideOf().wide * 1.3, 2)];
      else if (me.fresh === 'boat') me.fresh = '';
    }
    if (game.sky && !me.craft && !me.summon) {
      skyNode.up = game.sky.up;
      const distance = game.sky.up.distanceTo(me.up) * RADIUS;
      const score = me.fresh === 'sky' ? -1 : distance - BODY * 1.6;
      if (!riding() && !me.hop && distance < RIDES[game.sky.kind].board * BODY) {
        if (score < least) [best, least] = [skyNode, score];
      } else if (me.fresh === 'sky') me.fresh = '';
    }
    if (!riding()) villages.list.forEach(({ node }) => {
      const score = node.up.distanceTo(me.up) * RADIUS - BODY * 2.2;
      if (score < BODY && score < least) [best, least] = [node, score];
    });
    if (!riding()) nature.around(me.up, BODY * 3.2, (node, distance) => {
      if (node.kind === 'mountain' || node.kind === 'house' || (node.planted && !node.grown)) return;
      push.subVectors(node.up, me.up).normalize();
      const score = distance - girth(node) - push.dot(me.forward) * BODY * 0.8;
      if (score < least) [best, least] = [node, score];
    });
    // 만들 것이나 챙길 것이 있는 일터
    if (!riding() && !me.craft) worksNow().forEach((place) => {
      const room = farFrom(place) - HOME_SIZE[place.kind].size * BODY;
      if (room > BODY * (pensOf(place) || stallsIn(place) ? RANCH.reach : 1.6) || !useOf(place)) return;
      push.subVectors(place.up, me.up).normalize();
      const score = room - push.dot(me.forward) * BODY * 0.8;
      if (score < least) [best, least] = [nodeOfWork(place), score];
    });
    // 칼이나 안장이 없거나 신성한 소면 고르지 않는다. 직접 누르면 까닭을 알려준다.
    if (!riding()) beasts.list.forEach((node) => {
      if (node.gone || node.sacred || !game.tools[gatherOf(node).must] || (node.kind === 'horse' && !canTame())) return;
      push.subVectors(node.up, me.up).normalize();
      const distance = node.up.distanceTo(me.up) * RADIUS;
      const score = distance - girth(node) - push.dot(me.forward) * BODY * 0.8;
      if (distance < BODY * (me.mounted ? 5 : 3.6) && score < least) [best, least] = [node, score];
    });
    // 이웃은 곁에 다른 할 일이 없을 때만 고른다. 직접 누르면 언제든 말을 건다.
    if (!best && !riding() && !me.craft) best = town.folks().find((node) => farFrom(node) < BODY * 1.8) || null;
    if (!me.craft && !me.hop) best = summitHere() || best;
    if (me.eyed && (me.eyed.gone || riding() || farFrom(me.eyed) > LIFE.plan)) me.eyed = null;
    me.target = me.plan || me.pave ? null : me.work?.node || me.goal?.node || me.landing?.goal?.node || me.eyed || best;
    const near = me.target && cam.away < LIFE.reach ? verbOf(me.target) : '';
    if (me.sailing) me.shore = Boolean(shoreSpot());
    const planting = me.plan && RECIPES[me.plan.id].size;
    const verb = (me.plan && (me.goal ? `${planting ? '심으러' : '지으러'} 가는 중` : `여기에 ${planting ? '심기' : '짓기'}`)) || (me.pave && (me.pave.lift ? '그만 걷어내기' : '그만 깔기')) || ((me.hop || me.flag) && ' ') || (me.sailing && (me.shore ? '내리기' : ' ')) || (me.flying && (me.landSpot && !me.landing ? '내리기' : ' ')) || (me.work || me.craft ? '그만하기' : near);
    if (verb !== shown.verb) {
      shown.verb = verb;
      $('act').hidden = !verb.trim();
      $('verb').textContent = verb;
    }
    $('act').disabled = Boolean(me.plan && (me.plan.why || me.goal));
  }
  function act() {
    if (me.plan) {
      confirmPlan();
      return;
    }
    if (me.pave) {
      stopPave();
      return;
    }
    if (me.work) {
      stopWork();
      return;
    }
    if (me.craft) {
      stopCraft();
      return;
    }
    if (me.hop || me.flag) return;
    if (me.sailing) {
      const spot = shoreSpot();
      me.goal = null;
      if (spot) goAshore(spot);
      return;
    }
    if (me.flying) {
      me.goal = null;
      if (!me.landing) startLanding();
      return;
    }
    if (!me.target) return;
    if (me.target.kind === 'leashed') {
      untie(me.target.beast);
      return;
    }
    me.goal = { up: me.target.up, node: me.target };
    me.stuck = 0;
  }
  $('act').addEventListener('click', act);
  // 밧줄이 있으면 잡는 단추 옆에 데려가는 단추가 같이 나온다.
  const tieable = (node) => Boolean(node?.beast) && node.kind !== 'horse' && node.kind !== 'leashed' && !node.sacred && Boolean(game.tools.rope);
  const canLead = () => tieable(me.target) && !me.work && !me.goal?.rope && !me.craft && !me.hop && !riding() && cam.away < LIFE.reach;
  function lasso() {
    if (!canLead()) return;
    me.goal = { up: me.target.up, node: me.target, rope: true };
    me.stuck = 0;
  }
  $('tether').addEventListener('click', lasso);
  function showLead() {
    const hide = !canLead();
    if ($('tether').hidden !== hide) $('tether').hidden = hide;
  }
  const turn = () => { me.plan?.way.applyAxisAngle(me.plan.up, Math.PI * 0.25); };
  $('turn').addEventListener('click', turn);
  $('cancel').addEventListener('click', stopPlan);

  /* 누르기, 끌기, 확대 */
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const ball = new THREE.Sphere(new THREE.Vector3(), RADIUS + EARTH_LOOK.land);
  const pointers = new Map();
  let dragged = 0;
  const [foot, tip] = [new THREE.Vector3(), new THREE.Vector3()];
  const toScreen = (spot) => {
    spot.project(camera);
    return spot.set((spot.x / 2 + 0.5) * width, (0.5 - spot.y / 2) * height, spot.z);
  };
  // 땅에 선 것이 화면의 그 자리에 있는지. tall과 wide는 사람 키의 몇 배
  function hits(up, tall, wide, x, y, slack) {
    const high = heightAt(up);
    toScreen(foot.copy(up).multiplyScalar(high));
    toScreen(tip.copy(up).multiplyScalar(high + tall * BODY));
    const unit = (foot.y - tip.y) / tall;
    return foot.z < 1 && Math.abs(foot.x - x) < unit * wide + slack && y > tip.y - slack && y < foot.y + unit * wide * 0.5 + slack;
  }
  // 화면의 그 자리에 있는 나무나 돌
  function nodeAt(x, y) {
    if (cam.away > LIFE.reach) return null;
    const slack = isTouch() ? 16 : 5;
    if (game.boat && !me.sailing && game.boat.up.dot(me.up) > 0.992) {
      const high = seaAt(game.boat.up, clock);
      toScreen(foot.copy(game.boat.up).multiplyScalar(high));
      toScreen(tip.copy(game.boat.up).multiplyScalar(high + BODY * 1.8 * Math.max(rideOf().wide / 1.6, 1)));
      const tall = foot.y - tip.y;
      if (Math.abs(foot.x - x) < tall * 0.7 + slack && y > tip.y - slack && y < foot.y + tall * 0.5 + slack) return Object.assign(boatNode, { up: game.boat.up });
    }
    if (game.sky && !me.flying && !me.summon && game.sky.up.dot(me.up) > 0.992 && hits(game.sky.up, heli() ? 2.3 : 5.6, heli() ? 1.1 : 1.5, x, y, slack)) return Object.assign(skyNode, { up: game.sky.up });
    if (!riding()) {
      const beast = beasts.list.find((node) => !node.gone && hits(node.up, BEASTS[node.kind].tall, 0.6, x, y, slack));
      if (beast) return beast;
      const tied = game.herd.find((each) => !each.aboard && hits(each.up, BEASTS[each.kind].tall, 0.6, x, y, slack));
      if (tied) return { kind: 'leashed', up: tied.up, size: BODY, beast: tied };
      if (!me.mounted && horseFar() < HORSE.hear && hits(game.horse.up, 1.5, 0.6, x, y, slack)) return Object.assign(steedNode, { up: game.horse.up });
    }
    const folk = villages.list.find(({ node }) => node.up.dot(me.up) > 0.992 && hits(node.up, 1.1, 0.5, x, y, slack));
    if (folk) return folk.node;
    const mate = !riding() && town.folks().find(({ up }) => hits(up, 1.1, 0.5, x, y, slack));
    if (mate) return mate;
    let best = null;
    let closest = Infinity;
    const check = (node) => {
      if (node.gone || node.never || node.bald || (node.planted && !node.grown)) return;
      const high = heightAt(node.up);
      toScreen(foot.copy(node.up).multiplyScalar(high));
      if (foot.z > 1 || Math.abs(foot.x - x) > 200) return;
      toScreen(tip.copy(node.up).multiplyScalar(high + node.size));
      const tall = foot.y - tip.y;
      const half = Math.max(tall * (TREE_KINDS.includes(node.kind) ? 0.3 : 0.75), 6);
      if (Math.abs((foot.x + tip.x) / 2 - x) < half + slack && y > tip.y - slack && y < foot.y + tall * 0.12 + slack && foot.z < closest) [best, closest] = [node, foot.z];
    };
    nature.within(me.up, 0.126, check);
    nature.planted.forEach((node) => { if (node.up.distanceTo(me.up) < 0.126) check(node); });
    return best && !veiled(best) ? best : null;
  }
  const [step1, sight] = [new THREE.Vector3(), new THREE.Vector3()];
  // 눈에서 aimed 쪽으로 from부터 to까지 나아가며 처음 만나는 산비탈까지의 거리. 없으면 0
  function slopeOn(eye, aimed, from, to) {
    for (let far = from; far < to;) {
      step1.copy(eye).addScaledVector(aimed, far);
      const high = step1.length();
      const gap = high - (heightAt(step1.divideScalar(high)) || RADIUS);
      if (gap <= 0) return far;
      far += Math.max(gap * 0.3, 0.12 * BODY);
    }
    return 0;
  }
  // 산에 가려 안 보이는 것인지
  function veiled(node) {
    sight.copy(node.up).multiplyScalar(heightAt(node.up) + node.size * 0.6).sub(camera.position);
    const far = sight.length();
    return slopeOn(camera.position, sight.divideScalar(far), 0, far - 1.6 * BODY) > 0;
  }
  const crest = RADIUS + EARTH_LOOK.land + (Math.max(...mountains.peaks.map(({ high }) => high)) + 1) * BODY; // 가장 높은 산꼭대기
  // 화면의 그 자리에 보이는 땅. 산비탈이 앞에 있으면 산비탈이다.
  function groundAt(x, y) {
    ray.setFromCamera(point.set((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const { origin, direction: aimed } = ray.ray;
    const hit = ray.ray.intersectSphere(ball, new THREE.Vector3());
    const middle = -origin.dot(aimed);
    const half = middle ** 2 - origin.lengthSq() + crest ** 2;
    if (half <= 0) return hit?.normalize();
    const far = slopeOn(origin, aimed, Math.max(middle - Math.sqrt(half), 0), hit ? hit.distanceTo(origin) : middle + Math.sqrt(half));
    return far ? new THREE.Vector3().copy(origin).addScaledVector(aimed, far).normalize() : hit?.normalize();
  }
  // 방금 누른 시선(groundAt이 맞춘 ray)이 건물에 닿기까지의 거리. 닿지 않으면 Infinity. 건물은 바닥 크기와 높이만큼의 상자로 본다.
  function sightTo(item) {
    const { size, tall } = item.kind ? shapeOf(item) : item; // 산에 있는 절이나 산장은 크기가 바로 적혀 있다.
    const { origin, direction: aimed } = ray.ray;
    foot.copy(item.up).multiplyScalar(heightAt(item.up));
    flatten(push.copy(item.way), item.up);
    let [near, far] = [0, Infinity];
    [[axis.crossVectors(item.up, push), -size * 0.8, size * 0.8], [item.up, 0, tall * 0.9], [push, -size * 0.8, size * 0.8]].forEach(([line, low, high]) => {
      const [start, slope] = [tip.subVectors(origin, foot).dot(line), aimed.dot(line) || 1e-9];
      const [a, b] = [(low * BODY - start) / slope, (high * BODY - start) / slope];
      [near, far] = [Math.max(near, Math.min(a, b)), Math.min(far, Math.max(a, b))];
    });
    return near <= far ? near : Infinity;
  }
  const isTouch = () => window.matchMedia('(hover: none)').matches;
  // 짓는 자리의 모형을 잡았으면 손끝에서 모형 바닥까지 얼마나 떨어졌는지, 아니면 null
  function grabAt(x, y) {
    const { id, up } = me.plan;
    if (!heightAt(up) || !hits(up, HOME_SIZE[id]?.tall ?? 0.4, sizeOf(id) * 0.9, x, y, isTouch() ? 14 : 4)) return null;
    toScreen(foot.copy(up).multiplyScalar(heightAt(up)));
    return { x: foot.x - x, y: foot.y - y };
  }
  // 산을 보여주는 중에 누르면 바로 돌아온다.
  function skipShow() {
    if (cam.show) cam.show.time = Math.max(cam.show.time, CLIMB.meet[0] + CLIMB.meet[1]);
  }
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) dragged = 0;
    // 메뉴가 열려 있으면 닫기만 하고 걷지 않는다.
    if (menuOpen()) {
      openMenu(false);
      dragged = 99;
    }
    skipShow();
    if (me.plan) me.plan.grab = pointers.size === 1 ? grabAt(event.offsetX, event.offsetY) : null;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!game.playing || (story.on && !story.card)) return;
    const old = pointers.get(event.pointerId);
    if (!old) {
      canvas.classList.toggle('over', !story.on && !me.pave && Boolean((me.plan ? grabAt : nodeAt)(event.offsetX, event.offsetY)));
      return;
    }
    const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
    const [dx, dy] = [event.clientX - old.x, event.clientY - old.y];
    dragged += Math.hypot(dx, dy);
    if (other) {
      const [was, now] = [Math.hypot(old.x - other.x, old.y - other.y), Math.hypot(event.clientX - other.x, event.clientY - other.y)];
      zoomBy(Math.max(was, 20) / Math.max(now, 20));
    } else if (story.card) {
      const turn = (Math.min(cam.away, 0.7) * 1.3) / height;
      story.drag(dx * turn, dy * turn);
    } else if (dragged > 6 && me.plan?.grab) {
      const up = groundAt(event.offsetX + me.plan.grab.x, event.offsetY + me.plan.grab.y);
      if (up) pinPlan(up);
    } else if (dragged > 6) {
      flatten(cam.north.applyAxisAngle(cam.up, (dx / height) * 3.2), cam.up);
      cam.pitchGoal = Math.min(Math.max(cam.pitchGoal + (dy / height) * 90, 20), 78);
    }
    Object.assign(old, { x: event.clientX, y: event.clientY });
  });
  const release = (event) => {
    const single = pointers.size === 1 && pointers.has(event.pointerId);
    pointers.delete(event.pointerId);
    if (me.plan) me.plan.grab = null;
    if (!game.playing || story.on || !single || dragged > 6 || event.type === 'pointercancel') return;
    // 지을 자리를 고르는 동안에는 무엇을 누르든 모형이 그 자리로 간다.
    if (me.plan) {
      const spot = groundAt(event.offsetX, event.offsetY);
      const why = spot && pinPlan(spot);
      if (why) tell(why);
      return;
    }
    // 길을 까는 동안에는 무엇을 누르든 그 자리로 걸어가기만 한다.
    const found = me.pave ? null : nodeAt(event.offsetX, event.offsetY);
    const eyeTo = (spot) => foot.copy(spot).multiplyScalar(heightAt(spot) || RADIUS).distanceTo(camera.position);
    const under = groundAt(event.offsetX, event.offsetY);
    const wall = under ? eyeTo(under) + 0.5 * BODY : Infinity; // 언덕 뒤에 가려진 건물은 누르지 않은 것으로 친다.
    // 정말로 누른 건물. 촘촘한 집들 사이로 보이는 땅을 누르면 건물이 아니라 땅이다.
    const roof = cam.away < LIFE.reach && !riding() ? homes.hitBy(ray) : null;
    const hit = roof && roof.distance < wall ? roof : null;
    const mine = hit && !me.pave && hit.item.mine && hit.item.built === 1 ? hit.item : null;
    const seen = (list) => list.filter((item) => farFrom(item) < LIFE.reach).map((item) => ({ item, far: sightTo(item) })).filter(({ far }) => far < wall).sort((a, b) => a.far - b.far)[0]?.item;
    // 산에 있는 절이나 산장
    const sight = hit || me.pave || cam.away > LIFE.reach ? undefined : seen(mountains.peaks.flatMap(({ k, sights }) => (k && sights) || []));
    // 건물 뒤에 가려진 동물이나 나무는 누르지 않은 것으로 친다.
    const wallAt = (hit && hit.distance + 0.5 * BODY) || (sight && eyeTo(sight.up)) || Infinity;
    const node = found && wallAt < eyeTo(found.up) ? null : found;
    if (me.hop) return;
    // 건물을 눌러도 창을 띄우지 않고, 누른 벽의 발치로 걸어간다. 창은 그때 나오는 '보기' 단추로 연다.
    const front = sight && !node ? spotBy(new THREE.Vector3(), sight, sight.stand) : null;
    const spot = (front && heightAt(front) && front) || (hit && hit.point.clone().normalize()) || under;
    const up = node ? node.up : spot && (riding() ? spot : openSpot(spot));
    if (!up) return;
    const relic = !node && !mine && !me.pave && cam.away < LIFE.reach && seen(relics);
    if (relic) tellRelic(relic);
    if (sight && !node && !relic && (sight.say !== shown.sight || clock - shown.told > 12)) {
      tell(sight.say);
      shown.sight = sight.say;
    }
    if (me.work?.node === node && node) return;
    stopWork();
    stopCraft();
    me.landing = null;
    me.looked = null;
    // 잡을지 데려갈지 정할 것이 있는 동물은 고르기만 하고, 단추를 누르면 다가간다.
    me.eyed = node && (tieable(node) || node.kind === 'leashed') ? node : null;
    if (me.eyed) {
      me.goal = null;
      return;
    }
    me.goal = { up, node };
    me.stuck = 0;
    if (mine && !node) me.looked = { item: mine, goal: me.goal };
  };
  ['pointerup', 'pointercancel'].forEach((name) => canvas.addEventListener(name, release));
  // 손가락을 뗀 뒤 따라오는 클릭을 막는다. 막지 않으면 방금 뜬 창의 단추가 같이 눌린다.
  canvas.addEventListener('touchend', (event) => { if (event.cancelable) event.preventDefault(); });
  function zoomBy(times) {
    if (!game.playing || (story.on && !story.card)) return;
    cam.goal = Math.min(Math.max(cam.goal * times, LIFE.nearest), LIFE.farthest);
  }
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const amount = event.deltaY * [1, 33, 400][event.deltaMode];
    zoomBy(Math.exp(Math.min(Math.max(amount, -240), 240) * 0.0016));
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    if (!game.playing || story.on || $('ask').open || $('building').open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.matches('input') && event.code !== 'Escape') return; // 개수 막대를 움직이는 중
    if (event.repeat && ['KeyE', 'KeyR', 'KeyF', 'KeyQ', 'KeyV', 'KeyB', 'Escape'].includes(event.code)) return;
    if (!event.repeat) skipShow();
    if (event.code === 'KeyR') turn();
    if (event.code === 'KeyF') toggleHorse();
    if (event.code === 'KeyQ') lasso();
    if (event.code === 'KeyV') lookInside();
    if (event.code === 'KeyB') openSack($('sack').hidden);
    if (event.code === 'Escape') {
      stopPlan();
      talk.close();
      pack.close();
      openMenu(false);
      return;
    }
    if (event.code === 'KeyE') {
      stopPlan();
      talk.close();
      pack.toggle();
      return;
    }
    if (event.code in KEYS) {
      event.preventDefault();
      held.add(event.code);
    } else if (event.code === 'Space' && !event.target.closest('button')) {
      event.preventDefault();
      if (!event.repeat) act();
    }
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  /* 마을 이름표. 가까이서는 부탁을, 멀리서는 이름을 보여준다. */
  // 이름난 산은 멀리서 지도를 볼 때와, 가까이 가서 꼭대기가 보일 때 이름을 보여준다.
  const PEAK_ICON = '<path d="M2 24 11 7l5 8 3-4 8 13z" fill="#8f9aa8"/><path d="m11 7-4 7.500 3-1 2 2 2-2 .600.500z" fill="#fff"/>';
  const FLAG_ICON = `${PEAK_ICON}<path d="M11 8V0l9 3-8 3.500z" fill="#e2453b"/>`;
  const peakSites = mountains.peaks.map((peak) => ({ name: peak.look.name, up: peak.up, peak, icon: PEAK_ICON, on: () => peak.k > 0 }));
  const marks = [...villages.list.map((village) => ({ village })), ...[...sites, ...peakSites].map((site) => ({ site }))].map((item) => {
    const mark = document.createElement('p');
    mark.className = (item.site?.peak && 'mark peak') || (item.site ? 'mark site' : 'mark');
    mark.hidden = true;
    if (item.site) mark.innerHTML = `${svgOf(item.site.icon)}${item.site.name}`;
    $('marks').append(mark);
    return { ...item, mark, text: '' };
  });
  const ownMarks = []; // 내가 키운 마을의 이름표
  // 철산과 초원, 마을과 이름난 산, 산맥에서 나는 것의 차례로 자리를 잡는다.
  const rankOf = ({ site }) => (site?.vein && 2) || (site && !site.peak ? 0 : 1);
  const sitesFirst = [...marks].sort((a, b) => rankOf(a) - rankOf(b));
  function placeMarks() {
    const far = cam.away > LIFE.reach * 1.5;
    const boxes = [];
    if (far) {
      spare.copy(me.up).multiplyScalar(RADIUS).project(camera);
      boxes.push([(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - 30, 56]); // '나 여기' 자리는 넉넉히 비운다.
    }
    const eye = camera.position.length();
    const open = game.playing && !story.on && cam.start === 1 && !talk.at() && !me.plan;
    const inFront = (up) => up.dot(camera.position) / eye > RADIUS / eye + 0.03;
    // 멀리서는 내가 키운 마을도 보여준다.
    const own = open && far ? town.hamlets().filter(({ stage, up }) => stage && inFront(up)).sort((a, b) => b.stage - a.stage).slice(0, 6) : [];
    while (ownMarks.length < own.length) {
      const mark = document.createElement('p');
      mark.className = 'mark own';
      $('marks').append(mark);
      ownMarks.push(mark);
    }
    ownMarks.forEach((mark, i) => {
      let visible = i < own.length;
      if (visible) {
        spare.copy(own[i].up).multiplyScalar(RADIUS + EARTH_LOOK.land + BODY * 2).project(camera);
        const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - 14];
        visible = x > 0 && x < width && y > 30 && y < height && !boxes.some(([a, b, gap = 30]) => Math.abs(a - x) < 104 && Math.abs(b - y) < gap);
        if (visible) {
          boxes.push([x, y]);
          mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
          const text = `내 ${STAGES[own[i].stage].name}`;
          if (mark.textContent !== text) mark.textContent = text;
        }
      }
      mark.hidden = !visible;
    });
    // 이름표가 겹치면 앞의 것만 남긴다. 쇠나 말을 찾는 동안에는 철산과 초원이 먼저다.
    const seeking = (game.tools.pick && !game.tools.knife) || (game.tools.saddle && !myHorses().length);
    (seeking ? sitesFirst : marks).forEach((item) => {
      const { village, site, mark } = item;
      if (site) {
        const { peak } = site;
        const text = peak && `${svgOf(game.peaks.includes(peak.id) ? FLAG_ICON : PEAK_ICON)}${peak.look.name}${far ? '' : ` <small>${peak.look.tall.toLocaleString('ko-KR')}m</small>`}`;
        if (peak && text !== item.text) {
          item.text = text;
          mark.innerHTML = text;
        }
        let visible = open && site.on() && (far ? inFront(site.up) : Boolean(peak) && !cam.show && farFrom(site) < (peak.wide + 50) * BODY && farFrom(peak.top) > 4 * BODY);
        if (visible) {
          spare.copy(peak ? peak.top.up : site.up).multiplyScalar((peak ? heightAt(peak.top.up) : RADIUS + EARTH_LOOK.land) + BODY * 2).project(camera);
          const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - 14];
          visible = spare.z < 1 && x > 0 && x < width && y > 30 && y < height && !boxes.some(([a, b, gap = 30]) => Math.abs(a - x) < 112 && Math.abs(b - y) < gap);
          if (visible) {
            boxes.push([x, y]);
            mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
          }
        }
        mark.hidden = !visible;
        return;
      }
      const { id, name, up, folk } = village;
      const { item: want, n } = requestOf(id, game.villages[id] || 0);
      const ready = game.bag[want] >= n;
      const text = far ? `${name}${svgOf(ITEMS[want].icon)}` : `${svgOf(ITEMS[want].icon)}${Math.min(game.bag[want], n)}/${n}`;
      if (`${text}${ready}` !== item.text) {
        item.text = `${text}${ready}`;
        mark.innerHTML = text;
        mark.classList.toggle('ready', ready);
      }
      const spot = far ? up : folk.up;
      let visible = open && (far ? inFront(up) : up.distanceTo(me.up) * RADIUS < 45 * BODY);
      if (visible) {
        spare.copy(spot).multiplyScalar(RADIUS + EARTH_LOOK.land + BODY * (far ? 2 : 1.5)).project(camera);
        const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - (far ? 14 : 0)];
        visible = spare.z < 1 && x > 0 && x < width && y > 30 && y < height && !boxes.some(([a, b, gap = 30]) => Math.abs(a - x) < 104 && Math.abs(b - y) < gap);
        if (visible) {
          if (far) boxes.push([x, y]);
          mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        }
      }
      mark.hidden = !visible;
    });
  }

  /* 일터와 이웃 이름표. 가까이 가면 얼마나 쌓였는지, 이웃이 무엇을 바라는지 보여준다. */
  const tags = [];
  function placeTags() {
    const open = game.playing && !story.on && cam.start === 1 && cam.away < LIFE.reach && !talk.at() && !me.plan;
    // 이웃의 소원은 가까운 세 명까지, 하나씩만
    const folks = open && !me.pave ? town.folks().filter((node) => farFrom(node) < 14 * BODY && town.wishesOf(node.mate).length).sort((a, b) => farFrom(a) - farFrom(b)).slice(0, 3) : [];
    const list = open ? [...[...town.works(), ...town.depots(), ...stables(), ...town.plants()].filter((place) => farFrom(place) < 26 * BODY), ...folks] : [];
    while (tags.length < list.length) {
      const tag = document.createElement('p');
      tag.className = 'mark';
      $('marks').append(tag);
      tags.push({ tag, text: '' });
    }
    tags.forEach((item, i) => {
      const { tag } = item;
      const place = list[i];
      let [text, ready] = ['', false];
      if (place?.mate) text = `${svgOf(RECIPES[town.wishesOf(place.mate)[0]].icon)}?`;
      else if (place) {
        const { keeps, icon } = RECIPES[place.kind];
        const yields = yieldsOf(place);
        if (keeps) {
          const { things, size } = town.boxOf(place);
          text = `${svgOf(icon)}${cellsOf(things)}/${size}칸`;
        } else if (RECIPES[place.kind].power) text = place.fuel > 0 ? '' : `${svgOf(ITEMS.coal.icon)}석탄이 없어요`;
        else if (stallsIn(place)) text = `${svgOf(HORSE_ICON)}${place.herd?.length || 0}/${stallsIn(place)}`;
        else if (yields.herd && !place.herd?.length && !place.stock) text = '동물이 없어요';
        else if (!yields.alone && !yields.herd && !town.crewOf(place) && !place.stock) text = '일손이 없어요';
        else if (place.stock || !town.depotsBy(place).length) {
          ready = town.fullOf(place);
          text = `${svgOf(ITEMS[yields.item].icon)}${place.stock || 0}/${yields.keep}`;
        }
      }
      let visible = Boolean(text);
      if (visible) {
        spare.copy(place.up).multiplyScalar(heightAt(place.up) + BODY * (place.mate ? 1.25 : shapeOf(place).tall + 0.25)).project(camera);
        const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height];
        visible = spare.z < 1 && x > 0 && x < width && y > 30 && y < height;
        if (visible) tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      }
      tag.hidden = !visible;
      if (!visible || item.text === `${text}${ready}`) return;
      item.text = `${text}${ready}`;
      tag.innerHTML = text;
      tag.classList.toggle('ready', ready);
      tag.classList.toggle('wish', Boolean(place.mate));
    });
  }

  /* 카메라와 빛 */
  const [here, target, way] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const farness = () => clamp01(Math.log(cam.away / LIFE.close) / Math.log(LIFE.farthest / LIFE.close)); // 0이면 캐릭터 곁, 1이면 지구 전체
  // 산이 사이를 가리지 않으려면 얼마나 위에서 내려다봐야 하는지. pitch는 원래 각도
  function liftOver(pitch) {
    let least = pitch;
    for (let i = 1; i <= 16; i += 1) {
      const far = (cam.away * Math.cos(pitch) * i) / 16;
      if (far > cam.away * Math.cos(least)) break; // 더 위에서 내려다보면 카메라가 가까워져서 뒤의 산은 상관없다.
      const rise = heightAt(beside(over, cam.up, cam.north, Math.PI, far)) - here.length();
      if (rise > -BODY) least = Math.max(least, Math.min(Math.atan2(rise + BODY, far), 1.42));
    }
    return least;
  }
  // 이름난 산을 처음 만났을 때 잠깐 물러나서 산 전체를 보여준다. 그동안 게임은 멈춘다.
  const [gazeUp, gazeAt, gazeFrom] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function gaze(seconds) {
    const { peak } = cam.show;
    const [go, stay] = CLIMB.meet;
    cam.show.time += seconds;
    const { time } = cam.show;
    if (time > go * 2 + stay) {
      cam.show = null;
      return;
    }
    const k = ease(0, 1, time / go) * (1 - ease(0, 1, (time - go - stay) / go));
    const high = peak.top.high * BODY;
    const far = Math.max(peak.wide * peak.k * BODY, high, 9 * BODY) * CLIMB.frame * (camera.aspect < 1 ? 1.5 : 1);
    flatten(gazeUp.subVectors(me.up, peak.up), peak.up);
    const foot = (heightAt(me.up) || RADIUS) - (mountains.at(me.up)?.rise || 0) * BODY; // 이미 산에 올라와 있어도 산기슭부터 잰다.
    gazeAt.copy(peak.up).multiplyScalar(foot + high * 0.56);
    gazeFrom.copy(gazeAt).addScaledVector(gazeUp, Math.cos(0.24) * far).addScaledVector(peak.up, Math.sin(0.24) * far);
    camera.position.lerp(gazeFrom, k);
    // 둘레의 다른 산에 들어가지 않게 한다.
    gazeUp.copy(camera.position).normalize();
    const low = heightAt(gazeUp) + 3 * BODY * k;
    if (camera.position.length() < low) camera.position.setLength(low);
    camera.up.lerp(peak.up, k).normalize();
    camera.lookAt(gazeAt.lerp(here, 1 - k));
  }
  function moveCamera(seconds) {
    const launching = game.playing && me.craft && RIDES[me.craft.id]; // 배를 짓는 중
    if (!game.playing) {
      if (!reducedMotion) cam.up.applyAxisAngle(axis.set(0, 1, 0), 0.05 * seconds);
      cam.north.set(0, 1, 0);
    } else if (cam.start < 1) {
      // 지구 전체에서 태어난 자리로 내려앉는다.
      cam.start = Math.min(cam.start + seconds / 3.6, 1);
      const k = ease(0, 0.7, cam.start);
      cam.up.copy(cam.from).lerp(me.up, k).normalize();
      cam.away = Math.exp(mix(Math.log(LIFE.farthest), Math.log(LIFE.look), ease(0.08, 1, cam.start)));
      cam.north.set(0, 1, 0);
    } else if (story.on) {
      cam.up.lerp(story.look, reducedMotion ? 1 : follow(4, seconds)).normalize();
      cam.north.lerp(axis.set(0, 1, 0), follow(2, seconds));
    } else {
      // 배를 짓는 동안에는 배가 화면에 들어오게 사람과 배 사이를 본다.
      axis.copy(me.up);
      if (launching) axis.lerp(me.craft.up, 0.6).normalize();
      // 지을 자리를 누르면 그 자리를 본다. 모형을 끄는 동안에는 화면이 따라 움직이지 않는다.
      const aiming = me.plan?.pinned && !me.goal;
      if (aiming) axis.copy(me.plan.grab ? cam.up : me.plan.up);
      cam.up.lerp(axis, reducedMotion ? 1 : follow(launching || aiming ? 4 : 9, seconds)).normalize();
    }
    flatten(cam.north, cam.up);
    if (cam.start === 1) cam.away *= (cam.goal / cam.away) ** (reducedMotion ? 1 : follow(story.on && !story.card ? 2 : 6, seconds));
    cam.pitch += (cam.pitchGoal - cam.pitch) * follow(9, seconds);
    cam.title += ((game.playing && !story.card ? 0 : 1) - cam.title) * (reducedMotion ? 1 : follow(3, seconds));

    const far = farness();
    // 절벽을 뛰어내릴 때 화면이 덜컥하지 않게 천천히 따라간다.
    const level = (launching && (launching.path === 'sky' ? heightAt(me.craft.up) + BODY * 1.6 : mix(me.ground, seaAt(me.craft.up, clock), 0.6))) || (me.plan?.pinned && heightAt(cam.up)) || (game.playing && !story.on && cam.start === 1 && me.ground) || heightAt(cam.up) || RADIUS + EARTH_LOOK.land;
    cam.ground = cam.ground ? mix(cam.ground, level, follow(8, seconds)) : level;
    const { ground } = cam;
    here.copy(cam.up).multiplyScalar(ground + BODY * (0.9 + 1.5 * uniforms.uAloft.value));
    const flat = THREE.MathUtils.degToRad(mix(cam.pitch, 89.9, ease(0, 0.75, far)));
    const lift = game.playing && cam.away < LIFE.reach * 2 ? liftOver(flat) - flat : 0;
    cam.lift += (lift - cam.lift) * follow(lift > cam.lift ? 9 : 2.5, seconds);
    const pitch = flat + cam.lift;
    camera.position.copy(here).addScaledVector(cam.up, Math.sin(pitch) * cam.away).addScaledVector(cam.north, -Math.cos(pitch) * cam.away);
    camera.up.copy(cam.north).multiplyScalar(Math.sin(pitch)).addScaledVector(cam.up, Math.cos(pitch));
    camera.lookAt(here);
    if (cam.show) gaze(seconds);
    camera.near = Math.min(cam.away * 0.12, 0.05);
    // 시작 화면에서는 지구를 글자 옆으로 민다.
    const [aside, above] = width > 700 ? [-0.23 * width, 0] : [0, 0.2 * height];
    camera.setViewOffset(width, height, aside * cam.title, above * cam.title, width, height);
    camera.updateMatrixWorld();
  }

  const [DAY_AIR, DUSK_AIR, NIGHT_AIR, SPACE] = ['#a5d8f0', '#f2b48c', '#141f45', '#0b1230'].map((color) => new THREE.Color(color));
  function placeLights() {
    const near = 1 - farness();
    const { uSun, uAir, uHaze } = uniforms;
    const high = uSun.value.dot(cam.up);
    const day = ease(-0.12, 0.2, high);
    uAir.value.copy(NIGHT_AIR).lerp(DAY_AIR, day).lerp(DUSK_AIR, Math.exp(-(((high - 0.02) / 0.12) ** 2)) * 0.6);
    uHaze.value = ease(0.35, 0.95, near);
    scene.background.copy(SPACE).lerp(uAir.value, uHaze.value);
    earth.stars.material.opacity = 0.75 * (1 - uHaze.value * day);

    // 가까이서는 해가 있는 쪽에서, 멀리서는 화면 왼쪽 위에서 비춘다.
    const { elements } = camera.matrixWorld;
    const [right, up, back] = [0, 4, 8].map((i) => new THREE.Vector3().fromArray(elements, i));
    const studio = right.clone().multiplyScalar(-0.75).addScaledVector(up, 0.8).addScaledVector(back, 0.55).normalize();
    way.copy(uSun.value).addScaledVector(cam.up, -high);
    if (way.lengthSq() < 0.01) way.copy(cam.north);
    way.normalize().multiplyScalar(high < -0.05 ? -0.6 : 1).addScaledVector(cam.up, Math.max(high, 0.62) * 1.1).normalize();
    way.lerp(studio, 1 - uHaze.value).normalize();
    const focus = target.copy(here).multiplyScalar(mix(0.0, 1, ease(0.2, 0.7, near)));
    key.target.position.copy(focus);
    key.position.copy(focus).addScaledVector(way, 0.3);
    key.intensity = mix(2.3, mix(1.1, 2.5, day), uHaze.value);
    rim.target.position.copy(focus);
    rim.position.copy(focus).addScaledVector(right, 0.8).addScaledVector(up, 0.1).addScaledVector(back, -0.7);
    rim.intensity = mix(1.1, 0.35, uHaze.value);
    const wide = Math.min(Math.max(cam.away * 1.5, 16 * BODY), 0.13);
    Object.assign(key.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = wide * 0.002;
    key.shadow.intensity = ease(0.3, 0.8, near) * mix(0.5, 0.9, day);
    renderer.shadowMap.autoUpdate = key.shadow.intensity > 0; // 그림자가 안 보일 만큼 멀면 그리지 않는다.
  }

  const basis = new THREE.Matrix4();
  // 멀리서도 어디 있는지 보이게 조금씩 커진다.
  const bigger = () => BODY * Math.max(1, (cam.away / (32 * BODY * ((me.sailing && rideOf().far) || 1))) ** 0.8);
  // 헬리콥터에 매달린 동물과 말. 말은 안장이 있어서 따로 그린다.
  function hang(seconds) {
    const list = [game.horse, ...game.herd].filter((beast) => beast?.aboard);
    if (!me.flying || !list.length || story.on || cam.away > LIFE.reach) {
      sling.hide();
      return [];
    }
    return sling.carry({ list, up: me.up, way: me.forward, air: me.air, pace: me.pace, scale: bigger(), clock: reducedMotion ? 0 : clock, seconds }).filter((beast) => beast !== game.horse);
  }
  const uphill = new THREE.Vector3();
  function placeWalker(moved, seconds) {
    let climbed = 0; // 이번에 오르내린 높이
    const { object } = walker;
    const { boat } = game;
    const ride = rideOf();
    const scale = bigger();
    object.scale.setScalar(scale);
    const { sky } = game;
    const light = ease(-0.12, 0.2, uniforms.uSun.value.dot(me.up));
    fleet.show(boat?.kind, sky?.kind);
    if (boat) {
      const rough = reducedMotion ? 0 : ease(ride.calm * 0.44, ride.limit, coastAt(boat.up));
      const [pace, lean] = me.sailing ? [me.pace, me.lean] : [0, 0];
      fleet.place({ ...boat, clock: reducedMotion ? 0 : clock, rough, scale: me.sailing ? scale : BODY, pace, lean, load: ride.hold && !story.on ? store.used('hold') / ride.hold : 0, night: 1 - light });
    }
    fleet.wake(boat?.kind, me.up, me.forward, me.sailing ? moved : 0, seconds, clock, light);
    whirl(seconds);
    if (sky) {
      const floor = floorAt(sky.up);
      fleet.float({
        ...sky, high: me.flying ? Math.max(me.air, floor) : floor + me.summon * BODY, seconds: reducedMotion ? 0 : seconds, spin: me.spin, lean: me.flying && !story.on ? me.lean : 0, load: heli() && !story.on ? store.used('trunk') / rideInSky().hold : 0, clock: reducedMotion ? 0 : clock, scale: me.flying ? scale : BODY, wind: wind.way, night: 1 - light,
        pace: me.flying ? me.pace : 0, fire: me.flying ? (me.landing ? 0.25 : (heli() && 1) || 0.55 + 0.45 * clamp01((airOver(me.up) - me.air) / (4 * BODY))) : 0,
      });
    }
    if (me.flying) {
      const basket = fleet.objectOf(sky.kind);
      object.position.set(0, RIDES[sky.kind].deck, RIDES[sky.kind].stand).applyMatrix4(basket.matrixWorld);
      object.quaternion.copy(basket.quaternion);
      me.ground = object.position.length();
    } else if (me.sailing) {
      object.position.set(0, ride.deck, ride.stand).applyMatrix4(fleet.objectOf(boat.kind).matrixWorld);
      object.quaternion.copy(fleet.objectOf(boat.kind).quaternion);
      me.ground = object.position.length();
    } else if (me.mounted) {
      me.ground = me.ground ? mix(me.ground, heightAt(me.up) || me.ground, follow(18, seconds)) : heightAt(me.up);
      steed.place({ up: me.up, way: me.forward, ground: me.ground, scale, moved: moved / BODY, clock: reducedMotion ? 0 : clock, seconds, eating: false });
      object.position.set(0, HORSE.seat, 0.02).applyMatrix4(steed.object.matrixWorld);
      object.quaternion.copy(steed.object.quaternion);
    } else {
      const before = me.ground;
      if (!me.hop) me.ground = me.ground ? mix(me.ground, floorAt(me.up) || me.ground, follow(18, seconds)) : floorAt(me.up);
      if (!me.hop && moved) climbed = Math.abs(me.ground - before);
      object.position.copy(me.up).multiplyScalar(me.ground);
      // 가파른 데서는 어느 쪽으로 가든 비탈을 마주 보고 붙어서 오르내린다.
      const steep = me.hop ? 0 : mountains.steepAt(me.up, 0.5, uphill);
      me.cling = steep > CLIMB.grip[me.cling ? 0 : 1];
      me.grip += ((me.cling ? 1 : 0) - me.grip) * follow(8, seconds);
      push.copy(me.forward);
      if (steep && me.grip > 0.01) push.applyAxisAngle(me.up, me.grip * Math.atan2(axis.crossVectors(me.forward, uphill).dot(me.up), me.forward.dot(uphill)));
      flatten(push, me.up);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(axis.crossVectors(me.up, push), me.up, push));
    }
    // 타지 않은 말은 곁에서 풀을 뜯는다.
    const { horse } = game;
    if (horse) steed.wear(horse.look || 'horse');
    steed.object.visible = Boolean(horse) && (me.mounted || ((!horse.aboard || Boolean(me.flying && horse.hang)) && !story.on));
    const hung = me.flying && horse?.aboard && horse.hang; // 헬리콥터에 매달린 자리
    if (steed.object.visible && !me.mounted) steed.place({ up: horse.up, way: horse.way, ground: heightAt(horse.up) || RADIUS, scale: BODY, ...(hung && { up: hung.up, way: hung.way, ground: hung.high, scale: hung.big * BODY }), moved: horse.moved || 0, clock: reducedMotion ? 0 : clock, seconds, eating: !horse.moved });
    uniforms.uWalker.value.copy(object.position);
    const pose = (me.work && (me.work.rope ? 'lasso' : gatherOf(me.work.node).pose)) || (me.craft && 'craft') || (me.sailing && ride.pose) || (me.flying && RIDES[sky.kind].pose) || (me.flag && 'craft') || (me.show && 'show') || (me.grip > 0.5 && !riding() && !me.mounted && !me.hop && 'climb') || null;
    if (me.show) {
      me.show.left -= seconds;
      if (me.show.left < 0 || moved) me.show = null;
    }
    // 추운 산이나 눈 덮인 땅에서는 털옷을 입고, 얼음벽에서는 쇠곡괭이를 쥔다.
    const slope = mountains.at(me.up);
    const { lat, lon } = spotOf(me.up);
    walker.wear(Boolean(walker.owned().coat) && ((slope && slope.k > (slope.m.look.cold ?? 9) * 0.9) || biomeAt(lat, lon).color === SNOW));
    const icy = pose === 'climb' && slope && slope.k > (slope.m.look.ice ?? 9) && 'ironpick';
    walker.animate({ moved: (me.sailing && me.pace * ride.speed * seconds) || (me.flying || me.mounted ? 0 : Math.hypot(moved, climbed) / BODY), pose, beat: me.work?.beat || me.craft?.beat || (me.flag && (me.flag.time / 0.5) % 1) || 0, clock, seconds, holding: me.show?.id || icy, seated: me.mounted });
    uniforms.uAfloat.value += ((me.sailing ? 1 : 0) - uniforms.uAfloat.value) * follow(6, seconds);
    if (!me.sailing && uniforms.uAfloat.value < 0.01) uniforms.uAfloat.value = 0;
    uniforms.uAloft.value += ((me.flying ? 1 : 0) - uniforms.uAloft.value) * follow(2.5, seconds);
    gusts.update({ at: object.position, up: me.up, way: wind.way, on: me.flying && rideInSky().wind > 0 && !me.landing && !story.on && !reducedMotion && cam.away < LIFE.reach, light, seconds });
    const far = cam.away > LIFE.reach * 1.5;
    $('here').hidden = !far || story.on;
    if (far) {
      spare.copy(me.up).multiplyScalar(me.ground + object.scale.x * 1.1).project(camera);
      $('here').style.transform = `translate(${(spare.x / 2 + 0.5) * width}px, ${(0.5 - spare.y / 2) * height - 8}px) translate(-50%, -100%)`;
    }
    // 두고 온 탈것. 내 자리나 다른 탈것과 글자가 겹치면 뺀다.
    const taken = [[spare.x, spare.y]];
    const left = game.herd.find((beast) => !beast.aboard && ranch.waits(beast, me));
    [['moored', boat, me.sailing], ['landed', sky, me.flying], ['tied', horse, me.mounted || horse?.aboard], ['leash', left, false]].forEach(([id, parked, used]) => {
      let mark = false;
      if (far && !story.on && parked && !used && parked.up.dot(cam.up) > 0.5) {
        $(id).textContent = id === 'leash' ? `묶어둔 ${parked.breed}` : `내 ${RIDES[parked.kind]?.name || parked.breed || '말'}`;
        spare.copy(parked.up).multiplyScalar(RADIUS + BODY * 2).project(camera);
        mark = taken.every(([x, y]) => Math.hypot((spare.x - x) * width, (spare.y - y) * height) > 170);
        if (mark) taken.push([spare.x, spare.y]);
        $(id).style.transform = `translate(${(spare.x / 2 + 0.5) * width}px, ${(0.5 - spare.y / 2) * height - 8}px) translate(-50%, -100%)`;
      }
      $(id).hidden = !mark;
    });
    ring.material.color.set(me.plan?.why ? '#ff7a68' : '#fff6d8');
    if (me.plan) {
      const { id, up } = me.plan;
      ring.visible = heightAt(up) > 0;
      ring.position.copy(up).multiplyScalar(heightAt(up) + BODY * 0.095);
      ring.quaternion.setFromUnitVectors(push.set(0, 1, 0), up);
      ring.scale.setScalar(sizeOf(id) * BODY * 1.1);
      return;
    }
    const node = me.target;
    ring.visible = Boolean(node) && cam.away < LIFE.reach && !me.craft && !me.hop;
    if (!node) return;
    ring.position.copy(node.up).multiplyScalar((floorAt(node.up) || seaAt(node.up, clock)) + BODY * 0.095);
    // 산비탈에서는 비탈에 맞춰 기울인다.
    const steep = Math.min(mountains.steepAt(node.up, 0.6, uphill), 1.2);
    ring.quaternion.setFromUnitVectors(push.set(0, 1, 0), axis.copy(node.up).addScaledVector(uphill, steep ? -steep : 0).normalize());
    ring.scale.setScalar((girth(node) + BODY * 0.3) * (1 + (reducedMotion ? 0 : 0.05 * Math.sin(clock * 5))));
  }

  // 베거나 캘 때 튀는 조각들
  function buildChips(world) {
    const COUNT = 60;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.9 }), COUNT);
    const tint = new THREE.Color();
    const list = Array.from({ length: COUNT }, (_, i) => {
      mesh.setColorAt(i, tint);
      return { left: 0, at: new THREE.Vector3(), speed: new THREE.Vector3(), up: new THREE.Vector3(), floor: 0, size: 0 };
    });
    mesh.frustumCulled = false;
    world.add(mesh);
    const pose = new THREE.Object3D();
    const paints = { wood: ['#e0bd86', '#a9763f', '#5fa050'], stone: ['#b4b6b8', '#8f9294'], iron: ['#b5623c', '#8d9cb0', '#7d4a37'], hide: ['#d9c39a', '#b9a47c'], water: ['#8fd8f2', '#d9f3fb'], spark: ['#ffd45e', '#ff8a2e', '#fff1c0'], leaf: ['#5fa050', '#4f8f46', '#7ab35c'], dust: ['#e6d9bd', '#cbb98f', '#8fb070'] };
    let next = 0;
    return {
      burst(node, from, kind) {
        const many = { leaf: 18, dust: 4 }[kind] || 8;
        const high = heightAt(node.up);
        for (let i = 0; i < many; i += 1) {
          const chip = list[next];
          const seed = clock * 60 + i * 3.1;
          chip.up.copy(node.up);
          chip.floor = high;
          chip.at.copy(node.up).multiplyScalar(high + BODY * ({ leaf: 0.3, spark: 0.85 }[kind] ?? 0.5));
          chip.speed.set(scatter(seed) - 0.5, scatter(seed + 0.3) - 0.5, scatter(seed + 0.6) - 0.5).multiplyScalar(3.7 * BODY);
          if (kind !== 'leaf') chip.speed.addScaledVector(push.subVectors(from, node.up).normalize(), 1.2 * BODY);
          chip.speed.addScaledVector(node.up, (2.1 + 1.6 * scatter(seed + 0.9)) * BODY);
          chip.size = BODY * (0.05 + 0.06 * scatter(seed + 0.5)) * (kind === 'spark' ? 0.6 : 1);
          chip.left = 0.9;
          mesh.setColorAt(next, tint.set(paints[kind][i % paints[kind].length]));
          next = (next + 1) % COUNT;
        }
        mesh.instanceColor.needsUpdate = true;
      },
      update(seconds) {
        list.forEach((chip, i) => {
          chip.left = Math.max(chip.left - seconds, 0);
          if (chip.left) {
            chip.speed.addScaledVector(chip.up, -11.6 * BODY * seconds);
            chip.at.addScaledVector(chip.speed, seconds);
            if (chip.at.length() < chip.floor) chip.at.setLength(chip.floor);
          }
          pose.position.copy(chip.at);
          pose.rotation.set(chip.left * 9 + i, chip.left * 7, i);
          pose.scale.setScalar(chip.size * ease(0, 0.3, chip.left));
          pose.updateMatrix();
          mesh.setMatrixAt(i, pose.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      },
    };
  }

  // 느린 컴퓨터에서는 화면을 덜 촘촘하게 그린다. 그래도 빨라지지 않으면 까닭이 딴 데 있는 것이니 되돌리고 그만둔다.
  const pace = { ratio: window.devicePixelRatio, cut: 1, time: 0, frames: 0, was: 0, done: false };
  function watchPace(gap) {
    // 다른 화면으로 창을 옮기면 처음부터 다시 잰다.
    if (window.devicePixelRatio !== pace.ratio) {
      Object.assign(pace, { ratio: window.devicePixelRatio, cut: 1, time: 0, frames: 0, was: 0, done: false });
      resize();
    }
    if (pace.done) return;
    // 창을 가렸다 연 것처럼 뚝 끊긴 때는 빼고 잰다.
    if (gap > 250) Object.assign(pace, { time: 0, frames: 0 });
    else Object.assign(pace, { time: pace.time + gap, frames: pace.frames + 1 });
    if (pace.time < 2000) return;
    const mean = pace.time / pace.frames;
    Object.assign(pace, { time: 0, frames: 0 });
    if (pace.was && mean > pace.was * 0.95) Object.assign(pace, { cut: pace.cut / SHARP.step, done: true });
    else if (mean > SHARP.slow && pace.cut * SHARP.step > SHARP.least) Object.assign(pace, { cut: pace.cut * SHARP.step, was: mean });
    else {
      pace.was = 0;
      return;
    }
    resize();
  }

  // 연기 나는 화산. 굴뚝 연기와 같이 그린다.
  const craters = mountains.peaks.filter(({ look }) => look.smoke).map((peak) => ({ peak, up: peak.up, way: peak.south, smoke: [0, 0.4, 0], big: 7 }));
  function frame(now) {
    watchPace(now - last);
    const seconds = Math.min(Math.max(now - last, 0) / 1000, 0.1);
    last = now;
    clock += seconds;
    let moved = 0;
    if (story.on) {
      moved = story.update(seconds);
      growTrees();
    } else if (game.playing && !$('ask').open && !$('building').open && cam.start > 0.6) {
      moved = cam.show ? 0 : move(seconds);
      pave(moved);
      blow();
      hop(seconds);
      lead(seconds);
      work(seconds);
      craft(seconds);
      flagging(seconds);
      aim(moved);
      if (talk.at() && talk.at().folk.up.distanceTo(me.up) * RADIUS > 4.5 * BODY) talk.close();
      findTarget();
      showLift();
      showLead();
      showLook();
      showHorse();
      showAge();
      if (Math.floor(clock * 4) !== Math.floor((clock - seconds) * 4)) {
        showWhere();
        meetLand();
        meetPeak();
        viewClimb();
        growTrees();
        meetRelic();
        const beside = Object.keys(BOXES).filter(store.open).join(); // 짐칸과 창고가 가까워지거나 멀어지면 가방 줄을 다시 쓴다.
        if (town.grow(game.months, !me.flying && town.around(me)) || beside !== shown.beside || !$('pack').hidden) pack.refresh();
        shown.beside = beside;
        showMine();
        showTodo();
      }
      sinceSave += seconds;
      if (sinceSave > 8) save();
      game.tally[(me.sailing && 'sail') || (me.flying && 'fly') || (me.mounted && 'ride') || 'walk'] += (moved / RADIUS) * EARTH_KM;
      if (lastSpot.distanceTo(me.up) * RADIUS > FILM.step) step(0);
      if (game.months >= WHOLE && cam.start === 1 && !me.craft && !me.work && !me.hop) look();
    }
    fall(seconds);
    chips.update(seconds);
    uniforms.uTime.value = clock;
    uniforms.uYear.value = story.on ? story.year : ((LIFE.startMonth + game.months) / 12) % 1;
    daylight.point(story.on ? story.turn : turnsNow(), uniforms.uYear.value);
    moveCamera(seconds);
    beasts.update({ me: { up: me.up, steps: moved > 0 || Boolean(me.work) }, seen: game.playing && !story.on && cam.start === 1 && cam.away < LIFE.reach && !me.flying, guests: game.playing ? [...ranch.guests({ me, away: cam.away, film: story.on, clock, seconds }), ...hang(seconds)] : [], clock, seconds });
    if (game.playing) placeWalker(moved, seconds);
    placeLights();
    if (game.playing && !story.on) pointTodo();
    smoke.update({ list: game.playing && !reducedMotion && cam.away < LIFE.reach * 2 ? [...craters.filter(({ peak }) => peak.k && farFrom(peak) < 160 * BODY), ...(cam.away < LIFE.close ? worksNow().filter((place) => shapeOf(place).smoke && (!RECIPES[place.kind].power || place.fuel > 0) && farFrom(place) < LIFE.reach) : [])] : [], wind: wind.way, clock, light: ease(-0.12, 0.2, uniforms.uSun.value.dot(cam.up)) });
    nature.update(camera.position, cam.away);
    mountains.update(camera.position);
    if (game.peaks.length || me.flag || filmPeaks.length) showFlags();
    homes.update(cam.away, seconds);
    roads.update(cam.away);
    villages.update({ away: cam.away, me, clock, seconds });
    town.update({ away: cam.away, me, clock, seconds, seen: game.playing && !story.on && cam.start === 1 && !me.flying });
    placeMarks();
    placeTags();
    earth.clouds.update(clock, story.on ? [{ up: story.look, wide: 0.34 }] : (game.playing && [{ up: me.up, wide: mix(0.3, 0.05, farness()) }]) || [], 1, camera);
    renderer.render(scene, camera);
  }
  function resize() {
    [width, height] = [stage.clientWidth, stage.clientHeight];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, SHARP.most, Math.max(Math.sqrt(SHARP.dots / (width * height)), 1)) * pace.cut);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < height ? 52 : 40;
    camera.updateProjectionMatrix();
  }

  resize();
  new ResizeObserver(resize).observe(stage);
  openTitle();
  await renderer.compileAsync(scene, camera);
  let hidden = 3; // 처음 몇 장면은 느려서 로딩 화면 뒤에서 그린다.
  last = performance.now();
  renderer.setAnimationLoop((now) => {
    frame(now);
    if (!hidden) return;
    hidden -= 1;
    if (!hidden) $('status').classList.add('done');
  });
  return { game, me, cam, nature, heightAt, uniforms, renderer, scene, camera, begin, coastAt, act, pack, homes, villages, story, look, relics, store, fleet, wind, beasts, ranch, town, roads, mountains };
}

// 콘솔에서 들여다볼 때 쓴다.
const life = init().catch((error) => {
  console.error(error);
  $('status').textContent = '지구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.';
});
