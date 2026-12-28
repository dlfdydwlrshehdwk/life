// 인생지구본: 한국에서 태어나, 지구를 걸어 다니며 나무와 돌을 모은다.
// 땅과 바다는 earth.js, 나무와 돌은 nature.js, 사람은 walker.js, 동물과 말은 beasts.js, 동물이 사는 고장은 lands.js, 탈것은 rides.js, 집은 homes.js, 아파트와 공장 모형은 flats.js, 목장과 마구간과 묶은 동물은 ranch.js, 헬리콥터와 헬기장은 heli.js, 내가 깐 길은 roads.js, 내 마을은 town.js, 마을은 village.js, 가방과 만들기는 making.js, 의뢰 화면은 quests.js, 머리와 옷은 guise.js, 되감기와 엔딩은 story.js, 낮밤은 daylight.js, 같이 쓰는 도구는 tools.js에 있다.

const RADIUS = 0.4624;
const EARTH_KM = 6371;

// 여기 숫자를 바꾸면 느낌이 달라진다. 사람 키(BODY)는 tools.js에 있다.
const LIFE = {
  startAge: 15,
  endAge: 80,
  startMonth: 3, // 0이 1월. 봄에 시작한다.
  monthSeconds: 45, // 몇 초에 한 달이 가는지. 가만히 있어도 흐른다.
  sleep: 5, // 집에서 자는 모습을 보여주는 시간(초). 그동안 해만 돌아서 아침이 되고, 달은 건너뛰지 않는다.
  speed: 3.7 * BODY, // 1초에 걷는 거리
  bag: 8, // 가방 칸 수. 한 칸에 같은 물건이 STACK개까지 쌓인다.
  swing: 0.52, // 한 번 휘두르는 시간(초)
  dig: 2, // 포크레인이 한 바퀴 돌며 싹 미는 시간(초)
  look: 14 * BODY, // 처음 카메라 거리
  nigh: 2.6, // 건물의 가장자리에서 이만큼(키) 안에 서면 '보기' 단추가 뜬다.
  peek: 6, // 의뢰의 자리를 이만큼(초) 보여주고 돌아온다.
  trips: 90, // 잇달아 이만큼(장면) 탈이 나면 새로고침하라고 말한다.
  hail: 60 * BODY, // 배가 이만큼 가까이 있으면 짐칸을 쓸 수 있다.
  work: 14 * BODY, // 일터가 이만큼 가까이 있으면 그곳에서 만들 수 있다.
  plan: 40 * BODY, // 지을 자리는 이만큼 떨어진 데까지 고를 수 있다.
  nearest: 5.8 * BODY, // 가장 가까이 볼 때
  farthest: 0.95, // 지구 전체를 볼 때
  close: 47 * BODY, // 이보다 멀어지면 지구를 위에서 보는 쪽으로 넘어간다.
  reach: 74 * BODY, // 이보다 멀면 채집하지 않는다.
  coast: 210 * BODY, // 지도의 이름표. 이보다 멀리서 보면 어장을,
  atlas: 420 * BODY, // 이보다 멀리서 보면 산과 땅에서 나는 것까지 빼고 마을과 내 것과 부탁받은 곳만 남긴다.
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

// 태어나는 나라. 예전에는 셋 가운데 골랐다. 그때의 저장도 이어지게 HOMES에는 처음 서던 자리가 모두 있다.
const BORN = '대한민국';
const HOMES = { 대한민국: [36.5, 127.8], 일본: [35.1, 136.6], 중국: [34.2, 112.5] };

// 처음 만든 도구를 어디에 쓰는지. 평생 한 번만 말한다.
const TOOL_WORDS = {
  pick: '지구를 멀리서 보면 철광석이 나는 곳이 보여요',
  knife: '이제 동물 곁에 가면 사냥하기가 나와요. 가죽을 얻어요',
  rope: '이제 동물 곁에 가면 데려가기가 나와요',
  saddle: '들판에 사는 말을 찾아보세요. 말이 많은 초원은 지도에도 보여요',
  rod: '물가나 배 위에 서면 낚시하기가 나와요. 이름난 어장은 지도에도 보여요',
};

const SAVE_KEY = 'life-globe-2'; // 나무와 돌의 자리가 바뀌면(NATURE_LOOK의 개수 등) 번호를 올린다. 벤 나무를 번호로 기억하기 때문이다.
const RELIC_KEY = 'life-globe-relics'; // 지난 생에서 하나씩 남긴 건물
const SACK_KEY = 'life-globe-sack'; // 재료창을 펼쳐뒀는지
const FACE_KEY = 'life-globe-face'; // 마지막에 고른 얼굴과 머리. 다시 태어나도 그 얼굴이다. 옷은 새로 마련한다.
const TOLD_KEY = 'life-globe-told'; // 한 번 보여준 설명들. 다시 태어나도 남는다.
const RELICS = 12; // 유적은 이만큼까지. 넘으면 오래된 것부터 사라진다.
const $ = (id) => document.getElementById(id);

/* ---------- 저장 ---------- */

// 저장이 막힌 브라우저에서도 게임은 돌아가야 한다. writeSave는 저장했는지를 돌려준다.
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
    return true;
  } catch {
    return false; // 저장 공간이 없으면 이번 판만 이어진다.
  }
}
// 명소를 아무 데나 짓던 때의 것을 제자리로 옮긴다. 그때는 tier 2가 다 지은 것이라, 단계가 늘어난 명소도 다 지은 것으로 친다.
function toSite(item) {
  const tier = (item.tier || 0) >= 2 ? GROWS[item.kind].length : item.tier || 0;
  const plot = plotAt(item.kind, tier);
  return plot ? { ...item, tier, up: plot.up.toArray(), way: plot.way.toArray() } : item;
}
// 저장을 통째로 고친다. 살아온 기록도 같이 고쳐서 되감기에서도 그 자리에 짓는다.
function toSites(old) {
  const fixed = ({ kind }) => Boolean(WONDERS[kind]?.at);
  const log = old.log || [];
  const seated = new Set(log.filter((item) => item.k === 'home' && fixed(item)).map(({ no }) => no));
  return {
    ...old,
    homes: old.homes.map((item) => (fixed(item) ? toSite(item) : item)),
    ...(old.log && { log: log.filter(({ k, no }) => k !== 'shift' || !seated.has(no)).map((item) => {
      if (item.k === 'home' && fixed(item)) return { ...toSite({ ...item, tier: 0 }), tier: undefined };
      return item.k === 'grow' && fixed(item) && item.tier >= 2 ? { ...item, tier: GROWS[item.kind].length } : item;
    }) }),
  };
}
function readRelics() {
  try {
    const list = JSON.parse(localStorage.getItem(RELIC_KEY))?.map((relic) => (WONDERS[relic.kind] ? toSite(relic) : relic));
    return Array.isArray(list) ? list.filter(({ kind }) => kind in HOME_SIZE) : [];
  } catch {
    return [];
  }
}
function readFace() {
  try {
    const { skin, hair, tint, low } = JSON.parse(localStorage.getItem(FACE_KEY)) || {};
    return { ...BARE, ...(skin && { skin, tint }), ...(hair in HAIRS && { hair }), ...(low === 'skirt' && { low }) };
  } catch {
    return { ...BARE };
  }
}
function writeFace({ skin, hair, tint, low }) {
  try {
    localStorage.setItem(FACE_KEY, JSON.stringify({ skin, hair, tint, low }));
  } catch { /* 이번 생에만 이 얼굴이다. */ }
}
function readTold() {
  try {
    const list = JSON.parse(localStorage.getItem(TOLD_KEY));
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}
function writeTold(told) {
  try {
    localStorage.setItem(TOLD_KEY, JSON.stringify([...told]));
  } catch { /* 다음에 켜면 한 번 더 나온다. */ }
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
  // 사방에서 은은하게 비치는 빛. 그래픽카드 안에서 만든 것이라, 폰에서 다른 앱을 오래 쓰다 와서 그림판이 새로 생기면 다시 만든다.
  function lightRoom() {
    const room = new THREE.PMREMGenerator(renderer);
    scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
    room.dispose();
  }
  lightRoom();
  scene.environmentIntensity = 0.42;
  canvas.addEventListener('webglcontextrestored', lightRoom);
  const key = new THREE.DirectionalLight('#fff4e2', 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0003;
  Object.assign(key.shadow.camera, { near: 0.1, far: 0.5 });
  const rim = new THREE.DirectionalLight('#dce6ff', 0.8);
  scene.add(key, key.target, rim, rim.target);

  const uniforms = {
    uTime: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uYear: { value: 0 },
    uAir: { value: new THREE.Color() }, uHaze: { value: 0 }, uWalker: { value: new THREE.Vector3(0, 1, 0) }, uAfloat: { value: 0 }, uAloft: { value: 0 }, uFit: { value: 0 }, uWide: { value: 0 }, ...Object.fromEntries(['uGloom', 'uFog', 'uWet', 'uFresh', 'uFlash', 'uPolar'].map((name) => [name, { value: 0 }])), // uAfloat: 배를 탄 정도(0~1), uAloft: 나는 정도(0~1), uWide: 멀리서 볼 때 길이 넓어지는 정도
  };
  const earth = buildEarth({ scene, radius: RADIUS, uniforms });
  const mountains = buildMountains({ scene, mergeGeometries, radius: RADIUS, uniforms, landAt: earth.heightAt });
  const { heightAt } = mountains; // 산비탈까지 센 땅의 높이
  const nature = buildNature({ scene, mergeGeometries, radius: RADIUS, uniforms, map: earth.map, heightAt, mountains });
  openNarrows(); // 지도에는 막혀 있지만 실제로는 바다인 곳(canals.js)
  mountains.meet(nature);
  const daylight = buildDaylight({ scene, uniforms });
  const paint = buildPaint(uniforms);
  const walker = buildWalker(mergeGeometries, paint);
  const fleet = buildFleet({ scene, mergeGeometries, paint, glow: buildPaint(uniforms), glass: buildPaint(uniforms) });
  const wheels = buildWheels({ scene, mergeGeometries, paint, glass: buildPaint(uniforms), heightAt });
  const gusts = buildGusts(scene);
  const homes = buildHomes({ scene, mergeGeometries, uniforms, heightAt, nature, mountains });
  const crops = buildCrops({ scene, mergeGeometries, uniforms, homes });
  const roads = buildRoads({ scene, mergeGeometries, uniforms, heightAt, nature, landOf: (up) => countryAt(up) });
  const tunnels = buildTunnels({ scene, mergeGeometries, uniforms, landAt: earth.heightAt, heightAt, mountains, homes, nature, roads, oreOf: (m) => ORES[veinOf(m)?.ore]?.colors[1] });
  const villages = buildVillages({ scene, mergeGeometries, paint, heightAt, nature, homes, mountains, radius: RADIUS });
  villages.show({});
  const smoke = buildSmoke(scene, heightAt);
  const beasts = buildBeasts({ scene, mergeGeometries, uniforms, paint, heightAt, nature, villages, girth: (node) => girth(node) });
  const { steed } = beasts;
  const keeperOf = (node) => (node.beast ? beasts : nature); // 채집하는 동안 흔들고 쓰러뜨리는 일을 맡은 쪽
  // 접선 방향으로 눕힌다.
  const flatten = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  // 지난 생의 유적. 자리에 있던 나무와 바위는 치운다.
  const relics = [];
  // 건물이 서는 자리. 산이 여기를 덮지 않게 비켜 세운다.
  const clearingOf = ({ kind, up }) => ({ up: up.isVector3 ? up : new THREE.Vector3().fromArray(up), far: (HOME_SIZE[kind].size + 0.5) * BODY });
  // 돌산을 다 캔 땅에 지었던 유적은, 다시 솟은 산에 파묻히지 않게 산기슭 밖으로 비켜 세운다.
  function offCrag(relic) {
    const at = new THREE.Vector3().fromArray(relic.up);
    const m = mountains.crags.find(({ up, wide }) => up.distanceTo(at) * RADIUS < (wide + HOME_SIZE[relic.kind].size) * BODY);
    if (!m) return relic;
    const out = flatten(at.sub(m.up).addScaledVector(m.south, 1e-6), m.up);
    for (const turn of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.2, -2.2, 3.1]) {
      const spot = m.up.clone().addScaledVector(out.clone().applyAxisAngle(m.up, turn), (m.wide + HOME_SIZE[relic.kind].size + 0.6) * BODY / RADIUS).normalize();
      if (heightAt(spot)) return { ...relic, up: spot.toArray(), way: flatten(new THREE.Vector3().fromArray(relic.way), spot).toArray() };
    }
    return relic;
  }
  const oldRelics = () => readRelics().map(offCrag);
  function addRelic({ kind, up, way, home, by, tier = 0, style }) {
    const at = new THREE.Vector3().fromArray(up);
    nature.clear(at, HOME_SIZE[kind].size * BODY);
    relics.push(homes.add({ kind, up: at, way: new THREE.Vector3().fromArray(way), home, by, tier, relic: true, ...(style && { style }) }));
    if (relics.length > RELICS) homes.remove(relics.shift());
  }
  mountains.fit(oldRelics().map(clearingOf));
  const sights = buildSights({ homes, heightAt, mountains, nature });
  const halls = buildHalls({ homes, heightAt });
  const wall = buildWall({ scene, mergeGeometries, homes, heightAt, nature, roads });
  const canals = buildCanals({ scene, mergeGeometries, paint: homes.paint, homes, nature, roads, heightAt });
  oldRelics().forEach(addRelic);
  // 명소는 자리가 하나뿐이라, 같은 명소를 이번 생에 짓기 시작하면 지난 생의 유적은 걷어둔다.
  function mindRelics() {
    relics.filter(({ kind }) => RECIPES[kind].land).forEach((relic) => {
      const stands = homes.list.includes(relic);
      const wanted = !myWonder(relic.kind);
      if (stands && !wanted) homes.remove(relic);
      else if (!stands && wanted) homes.add(relic);
    });
  }
  const coastBy = await buildCoast();
  const coastAt = (up) => dugCoast(up, coastBy(up)); // 파낸 물길까지 센 해안까지의 거리
  walker.object.visible = false;
  scene.add(walker.object);
  const chips = buildChips(scene);
  const sound = buildSound({ place: hearAt }); // 소리와 음악
  // 지금 채집할 수 있는 것 둘레의 고리
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.85, depthWrite: false }));
  ring.visible = false;
  scene.add(ring);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weather = buildWeather({ scene, mergeGeometries, uniforms, paint, heightAt, coastAt, still: reducedMotion, roomFor, onBolt });
  const playYards = () => homes.list.filter(({ mine, built, kind }) => mine && built === 1 && kind === 'play');
  const noFeast = (seat) => VILLAGES[seat].home === game.home || Boolean(villages.seatOf(seat)); // 태어난 마을과 내가 맡은 마을에서는 축제가 저절로 열리지 않는다. 놀이마당을 지으면 거기서 열린다.
  const feasts = buildFeasts({
    scene, mergeGeometries, paint: homes.paint, homes, villages, heightAt, fits: feastRoom, hush: reducedMotion,
    yards: playYards,
    quiet: noFeast,
    onSound: (name, up, late = 0) => sound.play(name, { up, late, pitch: 0.85 + 0.3 * Math.random() }),
  });
  let [width, height] = [1, 1];
  let clock = 0;
  let last = performance.now();
  let sinceSave = 0;
  let sunShift = 0.47; // 태어난 자리에서 아침에 시작한다.

  // 지금 상태. months: 시작하고 지난 달 수, bag: 가방, tools: 만든 도구, hold: 배의 짐칸, trunk: 헬리콥터의 짐칸, boat: 바다 탈것 { kind 종류, up 자리, way 앞쪽 }, sky: 하늘 탈것(boat와 같은 모양), horse: 지금 타는 말 { up, way, breed 이름, look 모습, aboard 배에 실었거나 헬리콥터에 매달았는지 }, playing: 시작 화면을 지났는지
  // money: 돈, villages: 마을마다 들어준 부탁 수, plans: 가진 설계도, trees: 심은 나무 { node, born 심은 때(달), no 번호 }. 지은 집은 homes.list에 mine으로 있다.
  // heard: 마을마다 몇 번째 부탁까지 들었는지. 들은 마을만 메뉴의 의뢰(quests.js)에 나온다.
  // coming: 다음 이웃이 이사 올 때(달). 올 사람이 없으면 0. 이웃과 일터에 쌓인 것은 homes.list에 붙어 있다(town.js). stage: 내 마을을 가장 크게 키운 단계(STAGES의 차례)
  // 깐 길은 roads.list에 있다.
  // peaks: 꼭대기에 깃발을 꽂은 이름난 산들(peaks.js의 이름), met: 만나본 이름난 산들
  // saw: 보고 온 볼거리(asks.js의 SIGHTS)와 부탁받아 보고 온 산, heard: 마을마다 몇 번째 부탁까지 들었는지
  // herd: 밧줄에 묶여 따라오는 동물들. 목장과 마구간의 동물은 homes.list에 붙어 있다(ranch.js).
  // hills: 깎은 산 { 산줄기 산의 번호: 남은 크기 }, dug: 땅속에서 캔 양 { 산의 번호나 철산, 유전의 이름: 개수 }(mines.js의 LODE)
  // glut: 마을마다 내가 많이 팔아서 값이 내려간 물건(village.js의 buildMarket)
  // log: 살아온 이야기(story.js), tally: 걷고(walk) 배 타고(sail) 날고(fly) 말 탄(ride) 거리(km), 번 돈
  // guise: 지금 모습(guise.js의 BARE와 같은 모양), closet: 옷감으로 지은 나라 옷들과 비밀 옷(moonthief, moonlight)
  // chance: 뜻밖의 일. 상인과 보물 지도, 그믐회(chance.js의 freshChance)
  // fished: 어장마다 낚은 개수와 그때 { 어장: [개수, 달] }, caught: 잡아본 물고기마다 가장 큰 것 { 종류: [cm, 어장] }(fishing.js), meal: 지금 기운이 나는 음식 { id, left 남은 시간(초) }(foods.js)
  // ended: 80살의 이야기와 되감기를 한 번 보고 더 살기로 했는지. 그러면 저절로 다시 나오지 않는다.
  // load: 화물차의 짐. 차고에 넣어둔 차에는 in(차고의 번호)이, 차고에서 꺼내 온 길 까는 차에는 base(재료를 꺼내 쓸 차고의 번호)가 있다.
  const game = { playing: false, home: '', months: 0, ended: false, bag: emptyBag(), hold: emptyBag(), trunk: emptyBag(), load: emptyBag(), tools: {}, boat: null, sky: null, horse: null, car: null, digger: null, truck: null, paver: null, herd: [], money: 0, villages: {}, plans: {}, trees: [], pin: '', coming: 0, stage: 0, peaks: [], met: [], saw: [], heard: {}, hills: {}, dug: {}, face: {}, feasts: {}, glut: {}, fished: {}, caught: {}, meal: null, chance: freshChance(0), guise: { ...BARE }, closet: [], log: [], tally: { walk: 0, sail: 0, fly: 0, ride: 0, car: 0, digger: 0, truck: 0, paver: 0, earned: 0 } };
  // 뜻밖의 일(chance.js): 떠돌이 상인, 보물 지도, 태풍에 뜯긴 지붕, 그믐회
  const chance = buildChance({
    scene, mergeGeometries, homes, heightAt, game, fits: bareAt, landAt: (up) => countryAt(up), moon: daylight.moon, still: reducedMotion,
    depots: () => town.depots().map((item) => ({ up: item.up, things: town.boxOf(item).things })),
    folks: () => town.mates().length,
    pack: (land) => packOf({ land, months: game.months, have: store.have, map: mapFor(), found: Object.values(game.chance.maps).filter(Boolean).length }),
    onCome({ land }) {
      const { name } = PEDDLERS[peddlerIn(land)];
      sound.play('bell', { up: chance.stall()?.up, loud: 0.8, pitch: 1.5 });
      tell(`방울 소리가 들려요. ${name}${subjectOf(name)} 가까이에 좌판을 폈어요`);
    },
    onLight(fresh) {
      if (!fresh) return;
      sound.play('bell', { loud: 0.4, pitch: 0.6 });
      tell('어둠 속에 등불 하나가 서서 이쪽을 보고 있어요');
    },
    onBlow([house]) {
      sound.play('crack', { up: house.up, pitch: 0.7 });
      sound.play('thud', { up: house.up, late: 0.35 });
      tell('거센 바람에 이웃의 지붕이 뜯겼어요. 나무를 들고 가면 고쳐줄 수 있어요');
      save();
    },
    onTheft({ item }) {
      tell(`간밤에 창고에서 ${ITEMS[item].name}${subjectOf(ITEMS[item].name)} 조금 사라졌어요. 바닥에 검은 발자국이 찍혀 있어요`);
      showBag();
      save();
    },
    onBack() {
      shown.news = { title: '달이 돌아왔어요', text: "문 앞에 쪽지가 한 장 있어요. '막상 훔치고 보니 둘 데가 없네요. 도로 걸어놨어요. 그믐회'", more: '달은 제자리에 있을 때 제일 예쁜가 봐요' };
      save();
    },
  });
  const lodes = buildLodes({ mountains, game, deep: () => (town.blessed('deep') ? WONDER.deep : 1) }); // 땅속에 묻힌 것이 얼마나 남았는지(mines.js)
  const rideOf = () => RIDES[game.boat?.kind]; // 지금 가진 배의 성능
  const rideInSky = () => RIDES[game.sky?.kind]; // 지금 가진 하늘 탈것의 성능
  const heli = () => game.sky?.kind === 'heli';
  const slotOf = (id) => ({ sky: 'sky', land: id }[RIDES[id].path] || 'boat'); // 배와 하늘 탈것은 하나씩, 바퀴 달린 것은 저마다 하나씩 가진다.
  const LAND = Object.keys(RIDES).filter((id) => RIDES[id].path === 'land'); // 자동차, 포크레인, 화물차, 길 까는 차
  const MOUNTS = ['horse', ...LAND]; // 땅에서 타는 것. game에 같은 이름의 칸이 있다.
  const SLOTS = ['boat', 'sky', ...LAND]; // 만드는 탈것이 들어가는 칸
  const mountName = (id) => RIDES[id]?.name || '말';
  const has = (id) => (RIDES[id] ? game[slotOf(id)]?.kind === id : Boolean(workOf(id)));
  const placeFor = (id) => RECIPES[id].at && workOf(RECIPES[id].at, RECIPES[id].base?.kind === RECIPES[id].at ? RECIPES[id].base.tier : 0); // 그것을 만드는 일터
  const riding = () => me.sailing || me.flying;
  // forward: 바라보는 쪽, goal: 걸어가는 자리 { up, node, then 다 가서 할 일, rope 동물을 잡지 않고 묶으러 가는지 }, work: 하고 있는 채집 { node, hits, beat, rope }, stuck: 못 나아간 시간
  // sailing: 배를 타고 있는지, pace: 배가 나아가는 정도(0~1), lean: 배가 도는 쪽(-1~1), hop: 탈것과 땅 사이를 뛰는 중, craft: 만드는 중, show: 다 만든 도구를 들어 보이는 중
  // heading과 best: 지금 가는 goal과 거기에 가장 가까웠던 거리, fresh: 막 만들어서 먼저 타게 할 탈것('boat'나 'sky')
  // flying: 날고 있는지, air: 지구 중심에서 바구니까지, drift: 날아가는 속도, landing: 내려앉는 중 { up 자리, goal 내린 다음 갈 곳 }, landSpot: 지금 내릴 수 있는 자리
  // spin: 헬리콥터 날개가 도는 정도(0~1), summon: 불러서 내려오는 중이면 남은 높이(사람 키의 몇 배)
  // atop: 만리장성 위를 걷는지
  // mounted: 땅에서 타고 있는 것('horse', 'car', 'digger', 'truck', 'paver', 걸으면 ''), last: 마지막에 탄 것, brisk: 길 위라서 빨라진 정도(1이면 그대로)
  // roll: 자동차가 달리는 정도(0~1), veer: 막혀서 옆으로 비킨 각도
  // pave: 길을 까는 중 { kind 길의 종류(WAYS), road 지금 깔고 있는 길, last 마지막으로 깐 자리, prev 그 앞의 자리, wait 이어 깔 끝보다 앞으로 나아가기를 기다리는지, laid 이번에 깐 길들, changed 넓힌 길이 있는지, used 이번에 쓴 재료, left 낸 재료로 몇 토막 더 깔 수 있는지, spare 덮인 길에서 돌려받다 남은 토막 수, before 깔기 전의 길들, steps 눌러서 정한 길에서 아직 깔지 않은 자리들, course 그 길(courseTo), idle 깔지 않고 걷기만 하는 중인지, hover 마우스가 있는 자리 }, 걷어내는 중이면 { lift: true, got 이번에 돌려받은 돌 }
  // odd: 길의 종류마다, 재료를 돌려받고 나서 더 걷어낸 토막 수. 재료를 낼 때처럼 몇 토막(RECIPES의 span)에 한 번씩 돌려받는다.
  // bar: 산에서 더 못 가는 까닭(BARS의 이름, 막히지 않았으면 ''), barred: 그것을 알려줄 말, held: 막힌 시간, low와 high: 지금 가는 goal까지 오르내린 높이
  // cling: 비탈에 붙어 오르는지, grip: 비탈로 몸을 돌린 정도(0~1), flag: 깃발을 꽂는 중 { peak, time, stand 설 자리 }
  // fit: 옷을 고르는 중 { way 바라볼 쪽, turn 카메라가 더 돌 각도, back 닫으면 돌아갈 카메라, was 열었을 때의 모습 }
  // eyed: 눌러서 고른 동물이나 물건. 무엇을 할지는 단추로 정한다. prey: 지금 단추가 가리키는 들판의 동물, ways: 그 동물에게 할 수 있는 일들('tame' 길들이기, 'rope' 데려가기, 'hunt' 사냥하기)
  // lookout: 전망대에 올라 있으면 그 마천루
  // fish: 낚시하는 중(fishing.js의 start가 준 것) { spot 찌의 자리, back 끝나면 돌아갈 카메라, close 낚는 동안의 카메라, lazy 잇달아 놓친 횟수, full 가방이 꽉 찼는지 }, cast: 지금 던질 수 있는 자리(1초에 네 번 찾는다)
  // sleep: 집에서 자는 중 { house, time, from 누웠을 때의 sunShift, turn 아침까지 해가 돌 정도(바퀴) }
  // eat: 먹는 중 { item 음식, things 어디에 있던 것인지, time }, plate: 방금 만든 음식, aside: 배 위에서 바다 쪽으로 몸을 돌린 정도(0~1)
  // dig: 포크레인으로 싹 미는 중 { time, list 밀 것들 }, scoop: 밀어서 얻은 것 { got 물건마다 개수, full 못 담은 것이 있는지, left 알리기까지 남은 시간 }
  // looked: 눌러서 고른 내 건물 { item, goal 그때 걸어가던 자리 }. '보기' 단추로 창을 연다.
  // plan: 지을 자리를 고르는 중 { id, kind, up, way, pinned 누른 자리에 놓였는지(아니면 내 앞을 따라다닌다), grab 끌고 있으면 손끝에서 모형까지, why 못 짓는 까닭, near 누른 자리(담장과 문은 거기서 조금 옮겨 선다), style 고른 나라의 모습 }. 이때 goal이 있으면 지으러 걸어가는 중이다.
  const me = { up: direction(...HOMES.대한민국), forward: new THREE.Vector3(), goal: null, work: null, target: null, stuck: 0, fall: null, ground: 0, sailing: false, pace: 0, lean: 0, hop: null, ferry: null, craft: null, show: null, wall: 0, heading: null, best: 0, fresh: '', plan: null, flying: false, air: 0, drift: new THREE.Vector3(), landing: null, landSpot: null, spin: 0, summon: 0, mounted: '', last: '', prey: null, ways: [], dig: null, scoop: null, roll: 0, veer: 0, brisk: 1, pave: null, eyed: null, bar: '', barred: '', held: 0, low: 0, high: 0, cling: false, grip: 0, flag: null, under: null, atop: false, taste: {}, laid: '', lookout: null, fish: null, cast: null, eat: null, plate: '', aside: 0 }; // taste: 건물마다 마지막에 고른 나라의 모습, laid: 마지막에 깐 길의 종류
  // up: 보고 있는 자리, north: 화면 위쪽이 가리키는 쪽, deck: 전망대로 올라간 정도(0~1), tower: 그 마천루, level: 내려오면 돌아갈 기울기, swing: 저절로 더 돌 각도, away: 거리, start: 시작할 때 내려앉는 정도(0~1)
  const cam = { up: direction(24, 118), north: new THREE.Vector3(0, 1, 0), away: LIFE.farthest, goal: LIFE.farthest, pitch: LIFE.pitch, pitchGoal: LIFE.pitch, start: 1, from: new THREE.Vector3(), title: 1, ground: 0, back: 0, wide: 0, lift: 0, show: null, peek: null, fit: 0, fitHigh: 0.5, fitAside: [0, 0], swing: 0, deck: 0, tower: null, level: 0 };
  const held = new Set();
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
  // 설명은 평생 한 번만 보여준다. 결과나 안 되는 까닭은 tell로 바로 말한다.
  const told = readTold();
  function first(key) {
    if (told.has(key)) return false;
    told.add(key);
    writeTold(told);
    return true;
  }
  function teach(key, text) {
    if (text && first(key)) tell(text);
  }
  const spare = new THREE.Vector3();
  function pop(text, up) {
    spare.copy(up).multiplyScalar(heightAt(up) + BODY * 1.5).project(camera);
    const spot = document.createElement('span');
    const side = Math.min(text.length * 7 + 16, width / 2); // 글이 화면 밖으로 나가지 않게
    spot.style.transform = `translate(${Math.min(Math.max((spare.x / 2 + 0.5) * width, side), width - side)}px, ${(0.5 - spare.y / 2) * height}px)`;
    const word = document.createElement('b');
    word.textContent = text;
    word.addEventListener('animationend', () => spot.remove());
    spot.append(word);
    $('pops').append(spot);
  }
  const store = buildStore({
    game,
    size: () => bagSize((id) => game.tools[id]),
    // far: 길 까는 차가 꺼내 쓰는 먼 창고까지 넣을지
    boxes: (distant = Boolean(me.pave)) => [
      ...(game.truck ? [{ id: 'load', things: game.load, size: loadRoom(), near: Boolean(game.truck.aboard) || (!game.truck.trip && farFrom(game.truck) < LIFE.hail) }] : []),
      ...(rideOf()?.hold ? [{ id: 'hold', things: game.hold, size: rideOf().hold, near: me.sailing || farFrom(game.boat) < LIFE.hail }] : []),
      ...(rideInSky()?.hold ? [{ id: 'trunk', things: game.trunk, size: rideInSky().hold, near: me.flying || farFrom(game.sky) < LIFE.hail }] : []),
      ...depotsNow(distant).map((depot) => ({ id: 'depot', ...town.boxOf(depot), near: true, takes: (id) => takesIn(depot, id) })),
    ],
  });
  const pack = buildPack({
    game,
    store,
    locked: lockOf,
    blocked: whyNot,
    ride: () => game.boat?.kind,
    has,
    opened() {
      endTalk();
      quests.close();
      lore.close();
      wardrobe.close();
      openMenu(false);
    },
    progress: (id) => (id === 'office' && startWord()) || (id === 'galleon' && !has(id) && shipPlanOf(game.villages).text) || (COOK.perks && PERKS[DISHES[id]?.perk]?.tip) || '',
    moved() {
      showBag();
      save();
    },
    make: (id) => ((RECIPES[id].lay && startPave(RECIPES[id].lay)) || (['tool', 'ride', 'food'].includes(RECIPES[id].group) ? startCraft : startPlan)(id)),
    eat: (item, place) => eat(item, place),
    hides: (id) => Boolean(DISHES[id]?.from) && !learned(DISHES[id].from),
    spanOf: (id) => spanOf(id, landHere()),
    lift: startLift,
    whyLift,
    scrap,
    whyScrap,
    chest: () => chestNow(),
    drop(item, n, { things }) {
      things[item] -= n;
      showBag();
      tell(`${ITEMS[item].name} ${n}개를 버렸어요`);
      save();
    },
    closed() {
      chestAt = null;
      loadAt = null;
      canvas.focus({ preventScroll: true });
    },
  });
  const market = buildMarket(() => game.glut, () => game.months);
  // 상인과 그믐회를 만나는 창. 마을 사람과의 이야기와 같은 자리에 뜨므로, 한쪽이 닫힐 때는 둘 다 닫는다.
  const meet = buildMeet({
    opened() {
      talk.close();
      pack.close();
      quests.close();
      lore.close();
      wardrobe.close();
      openMenu(false);
      stopPlan();
    },
    closed: () => canvas.focus({ preventScroll: true }),
  });
  const talking = () => talk.at() || meet.at();
  function endTalk() {
    talk.close();
    meet.close();
  }
  const talk = buildTalk({
    game,
    store,
    market,
    ask: askOf,
    needsHtml: (needs) => needsHtml(needs),
    markup: () => (town.blessed('price') ? WONDER.price : 1) * (perked('trade') ? PERKS.trade.times : 1),
    deal(item, n, sum) {
      if (!n || (n > 0 ? game.money < sum || store.free(item) < n : store.have(item) < -n)) return;
      if (n > 0) {
        store.put(item, n);
        game.money -= sum;
      } else {
        store.take(item, -n);
        game.money += sum;
        game.tally.earned += sum;
        market.add(talk.at().id, item, -n);
        if (market.over(talk.at().id, item) >= GLUT.lot) teach('glut', '한곳에 많이 팔면 값이 내려가요. 다른 마을에도 팔고, 시간이 지나면 다시 올라요');
      }
      sound.play('coin');
      showBag();
      save();
    },
    give(village) {
      const { needs = [], pay, thanks, ready, beast, build } = askOf(village);
      if (build) {
        // 마지막 장을 맡으면 무엇을 지을지 알게 되고, 터에 다 지은 모습을 비춰본다.
        game.heard[village.id] = helpsOf(village);
        endTalk();
        seePlan(build);
        save();
        return;
      }
      if (!ready) return;
      needs.forEach(({ item, n }) => store.take(item, n));
      if (beast) {
        // 데려온 동물은 마을 곁에서 산다.
        game.herd.splice(game.herd.indexOf(beast), 1);
        beasts.release({ ...beast });
      }
      game.money += pay;
      game.tally.earned += pay;
      note('help', { id: village.id }, village.folk.up);
      sound.cheer();
      if (pay) sound.play('coin', { late: 0.5 });
      const lesson = learned(village.home) ? '' : ` ${village.home}의 집과 옷, 요리도 배웠어요`;
      const done = (game.villages[village.id] || 0) + 1;
      const ship = shipPlanOf(game.villages).ready;
      game.villages[village.id] = done;
      hear(village.id); // 다음 부탁이 이야기 창에 바로 나온다.
      const { house } = COUNTRIES[village.home];
      const before = village.huts.length;
      villages.show(game.villages, true);
      const drawn = !ship && shipPlanOf(game.villages).ready;
      const next = askOf(village);
      if (done >= PLAN_AFTER && !game.plans[house]) {
        game.plans[house] = true;
        tell(`${thanks} ${drawn ? '큰 범선과 ' : ''}${RECIPES[house].name} 설계도를 받았어요`);
      } else if (drawn) tell(`${thanks} 세 나라가 힘을 모아 큰 범선 설계도를 줬어요${lesson && `.${lesson}`}`);
      else if (next.build) tell(thanks);
      else tell(`${thanks}${village.huts.length > before ? ' 마을에 새 집도 생겼어요' : ''}${lesson}`);
      showBag();
      save();
    },
    take: (village) => takeOn(village),
    trusted: ({ id }) => Boolean(villages.seatOf(id)),
    known: (land) => learned(land),
    closed: () => canvas.focus({ preventScroll: true }),
  });
  const quests = buildQuests({
    list: () => store.still(questsNow),
    needsHtml: (needs) => needsHtml(needs),
    show({ build, up, spot }) {
      quests.close();
      if (build) seePlan(build);
      else if (up) peekAt(up, spot);
    },
    opened() {
      stopPlan();
      endTalk();
      pack.close();
      lore.close();
      wardrobe.close();
      openMenu(false);
    },
    closed: () => canvas.focus({ preventScroll: true }),
  });
  const lore = buildLore({
    opened() {
      stopPlan();
      endTalk();
      pack.close();
      quests.close();
      wardrobe.close();
      openMenu(false);
    },
    closed: () => canvas.focus({ preventScroll: true }),
  });

  /* 내 모습 */
  // 처음부터 있는 옷, 백화점에서 산 옷, 배운 나라(learned)의 옷(옷감으로 한 벌 지으면 계속 입는다), 춤을 배운 축제의 옷. 아직 배우지 않은 나라의 옷은 있다고 알려주지 않는다.
  function wearsNow() {
    return [
      ...Object.keys(WEARS).filter((id) => !WEARS[id].land && (!(WEARS[id].secret || WEARS[id].mall) || game.closet.includes(id))).map((id) => ({ id, made: true })),
      ...Object.keys(WEARS).filter((id) => WEARS[id].land && (game.closet.includes(id) || learned(WEARS[id].land))).map((id) => ({ id, made: game.closet.includes(id) })),
      ...Object.keys(game.feasts).filter((id) => FEASTS[id]).map((id) => ({ id: `feast ${id}`, made: true })),
    ];
  }
  const fitting = () => me.up.dot(cam.up) > 0.5 && !riding() && !me.mounted && !me.ferry && !me.hop && !me.under && !me.cling && !me.craft && !me.flag && !me.dig && !me.dance && !me.fish && !me.eat && !me.sleep && !me.lookout && !me.fall && !cam.show && cam.start === 1 && Boolean(heightAt(me.up)); // 땅에 편히 서 있는지
  // 거울 보듯 카메라 쪽으로 돌아선다. 나무나 건물, 비탈에 덜 가리는 쪽을 고른다.
  function faceMirror() {
    const things = [];
    nature.around(me.up, 0.006, (node) => { if (!node.gone && node.kind !== 'mountain') things.push(node); });
    const high = heightAt(me.up);
    const back = cam.north.clone().negate();
    const [gap, side] = [new THREE.Vector3(), new THREE.Vector3()];
    const inWayOf = (angle) => {
      const out = back.clone().applyAxisAngle(me.up, angle);
      side.crossVectors(me.up, out);
      const hidden = things.reduce((sum, node) => {
        gap.subVectors(node.up, me.up).multiplyScalar(RADIUS / BODY);
        const [far, off, close] = [gap.dot(out), Math.abs(gap.dot(side)), gap.length()];
        if (close < 1.3) return sum + 1.5 * (1 + far / (close || 1)); // 바로 곁의 나무는 등지고 선다.
        return sum + (far > 0 && far < 4.5 && off < girth(node) / BODY + 0.9 ? 1 + 1 / (far + 0.3) : 0);
      }, 0);
      const slope = [1.5, 3].reduce((most, far) => Math.max(most, ((heightAt(beside(gap, me.up, out, 0, far * BODY)) || high) - high) / (far * BODY)), 0);
      return hidden + Math.max(slope - 0.12, 0) * 4 + Math.abs(angle) * 0.12;
    };
    const turn = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.7, -2.7, 3.1].map((angle) => [inWayOf(angle), angle]).sort((a, b) => a[0] - b[0])[0][1];
    return { way: back.applyAxisAngle(me.up, turn), turn };
  }
  const wardrobe = buildGuise({
    now: () => game.guise,
    wears: wearsNow,
    hats: () => [...Object.keys(PLAIN_HATS), ...wearsNow().filter(({ id, made }) => made && !PLAIN_HATS[id] && hatBy(id)).map(({ id }) => id)],
    costHtml: () => needsHtml([{ item: 'cloth', n: GUISE.cloth, have: store.have('cloth') }]),
    enough: () => store.have('cloth') >= GUISE.cloth,
    wear(guise) {
      game.guise = guise;
      walker.dress(guise);
    },
    tryOn: (guise) => walker.dress(guise),
    sew(id) {
      if (store.have('cloth') < GUISE.cloth) return false;
      store.take('cloth', GUISE.cloth);
      game.closet = [...game.closet, id];
      sound.play('loom');
      sound.play('gain', { late: 0.3 });
      showBag();
      return true;
    },
    focus(tab) {
      if (!me.fit) return;
      const [far, high] = GUISE.frame[tab];
      cam.goal = far * BODY * (width < height ? 1.35 : 1); // 세운 폰은 위쪽 절반만 보인다.
      cam.fitHigh = high;
    },
    opened() {
      if (!fitting()) {
        openMenu(false);
        tell('땅에 편히 섰을 때 갈아입을 수 있어요');
        return false;
      }
      stopWork();
      stopPlan();
      endTalk();
      pack.close();
      quests.close();
      lore.close();
      openMenu(false);
      endPeek();
      held.clear();
      Object.assign(me, { goal: null, eyed: null, looked: null, target: null, show: null, fit: { ...faceMirror(), back: { goal: cam.goal, pitch: cam.pitchGoal }, was: JSON.stringify(game.guise) } });
      cam.pitchGoal = GUISE.pitch;
      return true;
    },
    closed() {
      if (!me.fit) return;
      const { back, was } = me.fit;
      me.fit = null;
      Object.assign(cam, { goal: back.goal, pitchGoal: back.pitch });
      if (was !== JSON.stringify(game.guise)) noteGuise(JSON.parse(was).wear !== game.guise.wear);
      canvas.focus({ preventScroll: true });
      save();
    },
  });
  // 되감기에서도 그때의 모습으로 걷게 적어둔다. 그 자리에서 여러 번 갈아입었으면 마지막 것만 남긴다.
  function noteGuise(changed) {
    writeFace(game.guise);
    const last = game.log[game.log.length - 1];
    const again = last?.k === 'dress' && last.m === +game.months.toFixed(3);
    if (again) game.log.pop();
    note('dress', { guise: { ...game.guise }, ...((changed || (again && last.fresh)) && { fresh: 1 }) });
  }
  // 따로 연 창고. 가방 창에는 이것 하나만 가방 곁에 나온다. 창을 닫거나 멀어지면 닫힌다. 없으면 몸이 닿아 있는 배나 헬리콥터, 화물차의 짐칸이 나온다.
  let chestAt = null;
  let loadAt = null; // 차고에서 화물차에 짐을 싣고 내리는 중이면 그 차고. 이때는 가방 대신 화물차의 짐칸이 창고 곁에 나온다.
  // 화물차 짐칸의 칸 수. 자동차 공장을 크게 키우면 늘어난다.
  const wideLoad = { news: -1, more: 0 };
  function loadRoom() {
    if (wideLoad.news !== homes.news()) Object.assign(wideLoad, { news: homes.news(), more: Math.max(0, ...worksNow().map((item) => (item.kind === 'carworks' && stepOf(item)?.hold) || 0)) });
    return RIDES.truck.hold + wideLoad.more;
  }
  const loadBox = () => (game.truck ? { name: BOXES.load.name, put: BOXES.load.put, things: game.load, size: loadRoom() } : null);
  const holdBox = () => (rideOf()?.hold ? { name: `${rideOf().name} 짐칸`, put: BOXES.hold.put, things: game.hold, size: rideOf().hold } : null);
  const trunkBox = () => (rideInSky()?.hold ? { name: BOXES.trunk.name, put: BOXES.trunk.put, things: game.trunk, size: rideInSky().hold } : null);
  const touches = (ride, box) => Boolean(box) && !me.ferry && farFrom(ride) < RIDES[ride.kind].board * BODY; // 배나 헬리콥터에 닿을 만큼 가까운지
  function chestNow() {
    if (me.sailing) return holdBox();
    if (me.flying) return trunkBox();
    if (chestAt) {
      const by = loadAt || chestAt;
      if ([chestAt, by].every((item) => homes.list.includes(item)) && farFrom(by) < (HOME_SIZE[by.kind].size + 5) * BODY && (!loadAt || truckBy(loadAt))) {
        return { name: titleOf(chestAt), put: BOXES.depot.put, ...town.boxOf(chestAt), ...(loadAt && { put: '내리기', pull: '싣기', from: loadBox() }) };
      }
      chestAt = null;
      loadAt = null;
    }
    if (touches(game.boat, holdBox())) return holdBox();
    if (touches(game.sky, trunkBox())) return trunkBox();
    return touches(game.truck, loadBox()) && !stowed('truck') ? loadBox() : null;
  }
  // garage: 그 차고에서 화물차와 짐을 주고받으려고 여는 것이면
  function openChest(depot = null, garage = null) {
    stopPlan();
    endTalk();
    chestAt = depot;
    loadAt = garage;
    pack.open('bag');
  }
  const signs = buildSigns({ needsHtml: (needs) => needsHtml(needs), go: (id) => seePlan(id), closed: () => canvas.focus({ preventScroll: true }) }); // 터의 표지판과 알림 창
  const showBag = () => pack.refresh();
  const shown = {};
  function showAge() {
    const total = LIFE.startMonth + game.months;
    const month = Math.floor(total) % 12;
    const age = LIFE.startAge + Math.floor(game.months / 12);
    const { lat } = spotOf(me.up);
    const season = Math.abs(lat) < 25 ? '' : ['겨울', '봄', '여름', '가을'][Math.floor(((month + (lat < 0 ? 7 : 1)) % 12) / 3)];
    const sky = me.under ? '' : weather.name();
    const text = `${age} ${month} ${season} ${sky}`;
    if (text === shown.age) return;
    shown.age = text;
    $('age').textContent = `${age}살`;
    if (shown.years !== undefined && age > shown.years) {
      const left = LIFE.endAge - age;
      if (left === 5) tell(`${age}살이 됐어요. 요즘은 한번 앉으면 일어나기가 싫어요`);
      else if (left === 1) tell(`${age}살이 됐어요. 비 오는 날은 무릎이 하늘보다 먼저 알아요`);
      else if (age % 10 === 0 && left) tell(`${age}살이 됐어요`);
    }
    shown.years = age;
    $('month').textContent = `${month + 1}월${(sky || season) && `, ${sky || season}`}`;
    const part = clamp01((game.months / 12 + LIFE.startAge) / LIFE.endAge);
    $('lifeLine').firstElementChild.style.transform = `scaleX(${part})`;
    $('lifeLine').setAttribute('aria-label', age < LIFE.endAge ? `${LIFE.endAge}살까지 ${LIFE.endAge - age}년 남았어요` : '덤으로 사는 중이에요');
  }
  // 메뉴에는 의뢰와 처음부터 다시 하기가 있다. 작은 화면에서는 나이까지 이 안에 넣는다. narrow는 life.css의 맨 아래와 같은 조건이다.
  const small = window.matchMedia('(max-width: 700px), (max-height: 500px)');
  const narrow = () => small.matches;
  const menuOpen = () => $('menu').classList.contains('up');
  function openMenu(open) {
    $('again').textContent = game.ended ? '살아온 날 돌아보기' : '처음부터 다시 하기'; // 한 번 돌아본 다음에는 거기서 다시 태어난다.
    if (open) {
      endTalk();
      pack.close();
      quests.close();
      lore.close();
      wardrobe.close();
    }
    $('menu').classList.toggle('up', open);
    $('gear').setAttribute('aria-expanded', String(open));
    openMine(false);
  }
  $('gear').addEventListener('click', (event) => {
    openMenu(!menuOpen());
    if (event.detail) canvas.focus({ preventScroll: true });
  });
  // 음악과 소리의 크기. 얼마로 했는지는 sound.js가 인생과 따로 기억한다.
  function showLoud() {
    $('musicLoud').value = sound.set.music;
    $('soundLoud').value = sound.set.sound;
    $('hushVerb').textContent = sound.set.hush ? '소리 다시 켜기' : '모두 조용히';
    $('menu').classList.toggle('hushed', sound.set.hush);
  }
  function hushAll() {
    sound.change({ hush: !sound.set.hush });
    showLoud();
  }
  [['musicLoud', 'music'], ['soundLoud', 'sound']].forEach(([id, name]) => {
    $(id).addEventListener('input', () => {
      sound.change({ [name]: Number($(id).value), hush: false });
      showLoud();
    });
    // 얼마나 큰지 바로 들려준다. 손을 떼면 다시 자판으로 걸을 수 있다.
    $(id).addEventListener('change', () => { if (name === 'sound') sound.play('gain'); });
    $(id).addEventListener('pointerup', () => canvas.focus({ preventScroll: true }));
  });
  $('hush').addEventListener('click', hushAll);
  window.addEventListener('keydown', ({ code, repeat, target, ctrlKey, metaKey, altKey }) => {
    if (code === 'KeyM' && !repeat && !ctrlKey && !metaKey && !altKey && !target.matches('input:not([type="range"])')) hushAll();
  });
  document.addEventListener('click', ({ target }) => { if (target.closest('button, summary, [role="switch"]')) sound.play('tick'); });
  showLoud();
  const toggleQuests = () => (quests.shown() ? quests.close() : quests.open());
  $('questGo').addEventListener('click', toggleQuests);
  const toggleGuise = () => (wardrobe.shown() ? wardrobe.close() : wardrobe.open());
  $('guiseGo').addEventListener('click', toggleGuise);
  const toggleLore = () => (lore.shown() ? lore.close() : lore.open());
  $('loreGo').addEventListener('click', toggleLore);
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
    const aloft = me.flying || me.ferry?.air;
    const afloat = riding() || Boolean(me.ferry); // 지나치기만 한 나라는 가본 것으로 치지 않는다.
    const text = slope?.m.id && slope.rise > 0.5 ? `${slope.m.look.name}${onTop(slope.m) ? ' 꼭대기' : ''}` : afloat && !heightAt(me.up) ? `${aloft ? '하늘' : '바다'} 위` : aloft ? `하늘, ${name || '이름 없는 땅'} 위` : `${name || '이름 없는 땅'}${name === game.home ? ', 태어난 곳' : ''}`;
    if (text !== shown.whereText) {
      shown.whereText = text;
      $('where').textContent = text;
    }
    if (afloat || name === shown.where) return;
    // 처음 간 나라만 말해준다. 지금 어디인지는 왼쪽 위에 늘 적혀 있다.
    if (name && name !== game.home && !game.log.some((item) => item.k === 'land' && item.name === name)) {
      note('land', { name }, me.up);
      if (shown.where !== undefined) tell(`${name}에 왔어요`);
    }
    shown.where = name;
  }
  // 소나 돼지로 이름난 고장에 들어서면 평생 한 번 알려준다. 다른 말이 떠 있으면 기다린다.
  function meetLand() {
    if (riding() || me.ferry || me.craft || me.plan || me.pave || clock - (shown.told ?? -9) < 4) return;
    const { lat, lon } = spotOf(me.up);
    const land = landAt(lat, lon);
    if (land) teach(`land ${land.name}`, `${land.name}에 왔어요. ${SACRED.includes(land.name) ? '소를 신성하게 여기는 고장이에요' : `${land.breed}의 고장이에요`}`);
  }

  // 이름난 산에 처음 다가서면 이름을 말하고 산 전체를 보여준다. 날아가면서 본 것은 평생 한 번만 말한다.
  function meetPeak() {
    if (me.sailing || me.craft || me.plan || me.pave || clock - (shown.told ?? -9) < 2.2) return;
    const peak = mountains.peaks.find((m) => m.k && farFrom(m) < (m.wide * m.k + 5) * BODY);
    if (!peak || me.hop || me.work || game.met.includes(peak.id)) return;
    const { name, tale, tall } = peak.look;
    const words = `${name}, ${tall.toLocaleString('ko-KR')}m. ${tale}`;
    if (me.flying) {
      teach(`peak ${peak.id}`, words);
      return;
    }
    game.met.push(peak.id);
    tell(words);
    sound.play('gong', { pitch: 0.8, loud: 0.6 });
    if (!reducedMotion && cam.away < LIFE.reach) cam.show = { peak, time: 0 };
  }

  /* 부탁과 볼거리 */
  // 그 마을의 지금 부탁이 어디까지 됐는지 { ...부탁(asks.js), tale 어느 이야기의 몇째 장인지, ready 들어줄 수 있는지, beast 데려다줄 동물, needs 가져다줄 것들, say 하는 말, icon과 words 이야기 창의 그림과 글, go 단추의 글 }
  // 부탁을 다 들어주고 아직 맡지 않은 마을이면 명소를 지어달라는 큰 부탁이다. build: 지을 것, drawn: 맡아서 무엇인지 알게 됐는지, begun: 짓기 시작했는지, ready: 다 지었는지
  function askOf(village) {
    const { id, home } = village;
    const { title, steps, wish } = TALES[id];
    const done = game.villages[id] || 0;
    const going = done < steps.length || !villages.seatOf(id); // 아직 끝나지 않은 이야기인지
    const tale = going ? `${title} ${Math.min(done, steps.length) + 1}/${steps.length + 1}, ${(steps[done] || wish).name}` : '';
    if (going && done >= steps.length) {
      const { text, wait, thanks, build, upto = Infinity } = wish;
      const own = myWonder(build) || homes.list.find((item) => item.mine && isWonder(item) && WONDERS[item.kind].gone && WONDERS[item.kind].land === home); // 작은 나라에 명소가 둘이던 때에 지은 것도 쳐준다.
      const ready = Boolean(own) && (isWonder(own) || own.tier >= upto);
      return { tale, name: wish.name, build, begun: Boolean(own), ready, thanks, drawn: drawnFor(build), say: (ready && thanks) || (own ? wait : text), icon: drawnFor(build) ? RECIPES[build].icon : SIGN_ICON, words: `${RECIPES[build].name} 세우기`, go: (own && '짓는 중이에요') || (drawnFor(build) ? '터 미리 보기' : '내가 지을게요') };
    }
    const ask = { ...requestOf(id, done), tale };
    const nearby = ({ up }) => up.distanceTo(village.up) * RADIUS < TOWN.near;
    if (ask.see) {
      const ready = game.saw.includes(ask.see) || game.met.includes(ask.see);
      return { ...ask, ready, say: `${ask.text}${ready ? ' 벌써 다녀왔다고요? 얼른 들려줘요!' : ''}`, icon: EYE_ICON, words: sightName(ask.see), go: ready ? '본 것 들려주기' : '아직 못 봤어요' };
    }
    if (ask.lead) {
      const beast = game.herd.find((each) => each.breed === ask.lead && !ranch.waits(each, me));
      return { ...ask, ready: Boolean(beast), beast, say: ask.text, icon: RECIPES.rope.icon, words: ask.lead, go: beast ? '데려다주기' : '아직 못 데려왔어요' };
    }
    if (ask.raise) {
      const ready = homes.list.some((item) => item.mine && item.built === 1 && item.kind === ask.raise && nearby(item));
      return { ...ask, ready, say: ask.text, icon: RECIPES[ask.raise].icon, words: STYLE_NAMES[ask.raise]?.[home] || RECIPES[ask.raise].name, go: ready ? '보여주기' : '아직 못 지었어요' };
    }
    if (ask.plant) {
      const many = game.trees.filter(({ node }) => (!ask.tree || node.kind === ask.tree) && nearby(node)).length;
      return { ...ask, ready: many >= ask.plant, many, say: ask.text, icon: RECIPES[ask.tree || 'round'].icon, words: `${Math.min(many, ask.plant)}/${ask.plant}`, go: many >= ask.plant ? '보여주기' : '아직 모자라요' };
    }
    const needs = costOf(ask.needs);
    const ready = needs.every(({ have, n }) => have >= n);
    const goods = listOf(Object.fromEntries(needs.filter(({ item }) => item !== 'money').map(({ item, n }) => [item, n])));
    return { ...ask, needs, ready, say: `${ask.text}${goods && ` ${goods}${objectOf(goods)} 가져다줄래요?`}`, icon: iconOf(needs[0].item), go: ready ? '건네주기' : '아직 모자라요' };
  }
  // 이야기를 듣고 아직 보러 가지 않은 곳들 { 이름: 부탁 }
  const askedNow = () => Object.fromEntries(villages.list.filter(({ id }) => game.heard[id] === (game.villages[id] || 0)).map(askOf).filter(({ see }) => see && !game.saw.includes(see)).map((ask) => [ask.see, ask]));
  // 이야기를 들었다고 적는다. 명소를 세워달라는 마지막 장은 '내가 지을게요'를 눌러야 적는다.
  function hear(id) {
    const done = game.villages[id] || 0;
    if (done < TALES[id].steps.length || villages.seatOf(id)) game.heard[id] = done;
  }
  // 둘레에 보러 온 곳이 있는지. 배에서나 하늘에서 봐도 된다. 명소의 터는 표지판을 읽어야 본 것이다. 다른 말이 떠 있으면 그 말이 지나간 다음에 알린다.
  function lookAround() {
    if (shown.saw && clock - shown.told > 3) {
      tell(shown.saw);
      shown.saw = '';
    }
    if (me.craft || me.hop || me.under) return;
    const asked = askedNow();
    const sight = sights.list.find(({ id, up, far, find }) => !find && !game.saw.includes(id) && farFrom({ up }) < far * BODY);
    const peak = sight ? null : mountains.peaks.find((m) => asked[m.id] && m.k && farFrom(m) < (m.wide * m.k + 5) * BODY);
    const id = sight?.id || peak?.id;
    if (!id) return;
    game.saw.push(id);
    if (asked[id]) shown.saw = asked[id].saw;
    save();
  }

  /* 의뢰와 재료를 얻는 곳 */
  const beenTo = () => new Set([game.home, ...game.log.filter(({ k }) => k === 'land').map(({ name }) => name)]);
  // 만들었거나 지었는지. 더 좋은 배가 있으면 앞의 배는 만든 것이고, 해체한 것도 만들어 본 것으로 친다.
  let scrapped = new Set(); // 해체한 탈것의 이름(예전에는 도구도 해체했다)
  const madeIt = (id) => scrapped.has(id) || (RIDES[id] ? Math.max(...[game[slotOf(id)]?.kind, ...scrapped].filter((kind) => RIDES[kind] && slotOf(kind) === slotOf(id)).map((kind) => RIDES[kind].rank), 0) >= RIDES[id].rank : Boolean(game.tools[id]) || homes.list.some((item) => item.mine && item.built === 1 && item.kind === id && !isOld(item)));
  // 키울 수 있는 내 건물들. kind: GROWS의 이름
  const growable = (kind) => homes.list.filter((item) => item.mine && item.built === 1 && stepsOf(item.kind) === GROWS[kind]);
  // 그 물건을 얻는 곳. lack: 모자란 개수. { text, at 가야 할 자리 }
  function whereIs(item, lack = 1) {
    // 쌓아둔 것이 있으면 그것부터. 흔한 재료는 가까울 때만 권한다.
    const kept = item !== 'money' && town.keeping(item, lack, me);
    if (kept && (sourceOf(item) || CROPS[item] || ['iron', 'steel', 'hide', 'meat', 'cloth', 'brick', 'cement', 'oil', 'water', ...Object.keys(ORES), ...Object.keys(CATCHES)].includes(item) || farFrom(kept) < LIFE.hail * 1.5)) {
      return { text: `${titleOf(kept)}에 쌓아둔 것이 있어요`, at: kept.up };
    }
    if (ORES[item]) {
      const pits = worksNow().filter(({ ore, dry }) => ore === item && !dry);
      const pit = pits.length && nearestOf(pits);
      if (pit) return { text: town.crewOf(pit) ? `${titleOf(pit)}에서 이웃이 캐고 있어요` : `${titleOf(pit)}에서 일할 이웃이 있어야 해요`, at: pit.up };
      const deep = worksNow().filter((work) => work.ore === item && nextOf(work)); // 다 캤지만 더 깊이 팔 수 있는 광산
      if (deep.length) return { text: `${titleOf(nearestOf(deep))}${objectOf(titleOf(nearestOf(deep)))} 더 깊이 파면 또 나와요`, at: nearestOf(deep).up };
      const rest = veinsLeft().filter(({ vein: { ore } }) => ore === item);
      if (!rest.length) return { text: `땅속의 ${ITEMS[item].name}${objectOf(ITEMS[item].name)} 다 캤어요. 이제 아껴 써요` };
      const { up, vein } = nearestOf(rest);
      return { text: `${vein.name}에 광산을 지으면 나와요`, at: up };
    }
    if (CROPS[item]) {
      const fields = homes.fieldsNow().filter((field) => field.mine && soilOf(field).crop === item);
      const field = fields.length && nearestOf(fields);
      if (field) return { text: `${titleOf(field)}${field.crop ? '에서 거두면 돼요' : '에서 자라고 있어요'}`, at: field.up };
      const { name, up } = nearestOf(SOILS.filter(({ crop }) => crop === item).map(({ name: soil, area: [lat, lon] }) => ({ name: soil, up: direction(lat, lon) })));
      return { text: `${name}${subjectOf(name)} 이름났어요. 그 고장에서 밭을 일궈요`, at: up };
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
      if (!well) return { text: '우물을 지으면 물이 고여요' };
      return well.stock ? { text: `${titleOf(well)}에 고인 물을 길어요`, at: well.up } : { text: `${titleOf(well)}에 물이 고이고 있어요` };
    }
    if (item === 'cement') {
      const plant = workOf('cement');
      if (!plant) return { text: '시멘트 공장을 지으면 만들 수 있어요' };
      if (plant.short) return { text: `시멘트 공장에 ${ITEMS[plant.short].name}${subjectOf(ITEMS[plant.short].name)} 모자라요. ${plant.short === 'water' ? '가까이에 우물이 있어야 해요' : '가까운 창고에 돌을 넣어요'}`, at: plant.up };
      return { text: town.rateOf(plant) ? '시멘트 공장에서 만들고 있어요' : '시멘트 공장에서 일할 이웃이 있어야 해요', at: plant.up };
    }
    if (item === 'steel') {
      const plant = workOf('smelter');
      if (!plant) return { text: '제련소에서 철광석과 석탄을 녹여 만들어요' };
      const name = titleOf(plant);
      if (plant.short) return { text: `${name}에 ${ITEMS[plant.short].name}${subjectOf(ITEMS[plant.short].name)} 모자라요. 가까운 창고에 넣어요`, at: plant.up };
      return { text: town.rateOf(plant) ? `${name}에서 녹이고 있어요` : `${name}에서 일할 이웃이 있어야 해요`, at: plant.up };
    }
    if (item === 'oil') {
      const wells = worksNow().filter(({ kind, dry }) => kind === 'derrick' && !dry);
      const well = wells.length && nearestOf(wells);
      const spot = spotFor('derrick');
      return well ? { text: `${titleOf(well)}에서 퍼 올리고 있어요`, at: well.up } : { text: `${spot.full}에 시추탑을 지으면 나와요`, at: spot.up };
    }
    if (item === 'iron') {
      const mines = worksNow().filter((work) => work.kind === 'ironmine' && town.rateOf(work));
      const mine = mines.length && nearestOf(mines);
      if (mine) return { text: `${titleOf(mine)}에서 이웃이 캐고 있어요`, at: mine.up };
      const left = sites.filter(({ iron }) => iron?.());
      return left.length ? { text: `${nearestOf(left).name}에서 캐요`, at: nearestOf(left).up } : { text: '캘 수 있는 철광석이 없어요' };
    }
    if (CATCHES[item]) {
      const { name, up, mud } = nearestOf(GROUNDS.filter((ground) => Boolean(ground.mud) === (item === 'clam') && Object.keys(ground.fish).some((breed) => BREEDS[breed][0] === item)));
      return { text: mud ? `${name}에서 주워요` : `${name} 어장에서 낚아요`, at: up };
    }
    if (isDish(item)) {
      const kitchen = workOf('kitchen');
      return kitchen ? { text: `${titleOf(kitchen)}에서 만들어요`, at: kitchen.up } : { text: '부엌을 지으면 만들 수 있어요' };
    }
    if (item === 'hide' || item === 'meat') {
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
    if (item === 'wood' || item === 'stone') {
      const kind = item === 'wood' ? 'lumber' : 'quarry';
      const camps = worksNow().filter((work) => work.kind === kind && !work.dry && town.rateOf(work));
      const camp = camps.length && nearestOf(camps);
      if (camp) return { text: `${titleOf(camp)}에서 이웃이 모으고 있어요`, at: camp.up };
      const { full, up } = spotFor(kind);
      const hand = item === 'wood' ? '들판의 나무를 베면 나와요' : '돌은 바위나 돌산을 캐면 나와요';
      return lack > 40 ? { text: `${hand}. ${full} 곁에 ${RECIPES[kind].called} 지으면 이웃이 모아줘요`, at: up } : { text: hand };
    }
    return { text: { seed: '씨앗은 나무를 베면 가끔 나와요', money: '돈은 부탁을 들어주거나 특산물을 팔아서 벌어요' }[item] };
  }
  const needOf = ([item, n]) => ({ item, n, have: Math.min(store.have(item), n) });
  const needsHtml = (needs) => needs.map(({ item, n, have }) => `<span class="${have < n ? 'short' : ''}" role="img" aria-label="${nameOf(item)} ${n} 중 ${have}">${svgOf(iconOf(item))}<span>${have}/${n}</span></span>`).join('');
  const costOf = (list) => Object.entries(list).map(needOf); // 드는 재료마다 { item, n, have }
  const helpsOf = ({ id }) => game.villages[id] || 0;
  const villagesIn = (home) => villages.list.filter((village) => village.home === home);
  const helpsIn = (home) => villagesIn(home).reduce((sum, village) => sum + helpsOf(village), 0);
  // 나라의 명소: 그것을 바라는 마을(표지판만 읽으면 되는 것이면 없다), 내가 짓고 있거나 지은 것
  const wisherOf = (id) => villages.list.find((village) => village.id === seatFor(id));
  const myWonder = (id) => homes.list.find((item) => item.mine && item.kind === id);
  // 무엇이 설 자리인지 아는지. 마을이 바라는 명소는 이야기의 마지막 장을 맡아야, 나머지는 표지판을 읽어야 안다. 모르는 동안에는 이름을 어디에도 적지 않는다.
  // game.saw에 명소의 이름이 그대로 있으면, 마을이 없던 때에 표지판을 읽고 벌써 안 것이다.
  const drawnFor = (id) => Boolean(myWonder(id)) || game.saw.includes(id) || (seatFor(id) ? Boolean(villages.seatOf(seatFor(id))) || (game.heard[seatFor(id)] ?? -1) >= TRUST.after : game.saw.includes(lotOf(id)));
  const emptyFor = (id) => (drawnFor(id) ? `${RECIPES[id].name}${subjectOf(RECIPES[id].name)} 설 자리예요. 비워둬요` : '표지판이 서 있는 빈터예요. 비워둬요');
  // 터에 다 지은 모습을 비춰본다. 지금 못 보면 까닭을 알려준다.
  function seePlan(id) {
    const why = whyNot(id);
    if (why) tell(why);
    else startPlan(id);
  }
  // 모자란 재료 하나를 얻는 곳. 다 모았으면 undefined
  function lackOf(needs) {
    const lack = needs.find(({ have, n }) => have < n);
    return lack && whereIs(lack.item, lack.n - lack.have);
  }
  // 명소를 짓는 단계마다 { name, done, needs }. upto: 거기까지만 지어도 되는 단계
  function stagesOf(id, upto = Infinity) {
    const own = myWonder(id);
    const tier = own?.built === 1 ? own.tier || 0 : -1;
    return [{ verb: '터 닦기', needs: RECIPES[id].needs }, ...GROWS[id]].slice(0, upto + 1).map(({ verb, needs }, i) => ({ name: verb, done: i <= tier, needs: costOf(needs) }));
  }
  // 명소를 짓는 의뢰에 적을 것. 시작하지 않았으면 터를 미리 보고, 짓는 중이면 어디인지 보여준다.
  function buildQuest(id, upto) {
    const own = myWonder(id);
    const stages = stagesOf(id, upto);
    const next = stages.find(({ done }) => !done);
    const { land, name } = RECIPES[id];
    const lack = next && lackOf(next.needs)?.text;
    const ready = own ? `다 모았어요. ${titleOf(own)} 곁에서 '보기'를 눌러 이어 지어요` : `다 모았어요. ${land}의 터로 가서 지어요`;
    return { stages, hint: lack || ready, ...(own ? { up: own.up, spot: titleOf(own), go: '어디인지 보기' } : { build: id, spot: name, go: '터 미리 보기' }) };
  }
  // 마을의 지금 부탁을 어떻게 들어주는지 { needs 드는 재료, hint 한마디, up과 spot 보여줄 자리와 그 이름, go 단추의 글 }
  function questOf(village) {
    const ask = askOf(village);
    const { ready, see, lead, raise, plant, many, needs, build } = ask;
    const home = { up: village.up, spot: village.name, go: '어디인지 보기' };
    if (ready) return { ...home, needs, hint: build ? `${village.name} 사람들이 기다리고 있어요` : `${village.name}에 ${(needs && '가져다줘요') || (lead && '데려다줘요') || (see && '본 것을 들려줘요') || '알려줘요'}` };
    if (build) return buildQuest(build, TALES[village.id].wish.upto);
    if (see) return { up: (sights.byId[see] || mountains.peaks.find(({ id }) => id === see)).up, spot: sightName(see), go: '어디인지 보기', hint: SIGHTS[see]?.find ? '지도에 눈 모양으로 떠 있어요. 가서 표지판을 읽어봐요' : '지도에 눈 모양으로 떠 있어요' };
    if (lead) {
      const herd = nearestOf(pastures.filter(({ breed }) => breed === lead));
      return { up: herd.up, spot: herd.name, go: '어디인지 보기', hint: game.tools.rope ? `${lead}${objectOf(lead)} 밧줄로 묶어서 데려와요` : `${lead}${objectOf(lead)} 데려오려면 밧줄부터 만들어요` };
    }
    const cost = raise ? costOf(RECIPES[raise].needs) : plant ? costOf(Object.fromEntries(Object.entries(RECIPES[ask.tree || 'round'].needs).map(([item, n]) => [item, n * (plant - many)]))) : needs;
    const lack = lackOf(cost);
    if (raise || plant) return { ...home, needs: cost, hint: [`${village.name} 가까이에 ${raise ? '지어요' : '심어요'}. 만들기의 ${GROUPS[tabOf(raise || 'round')]}에 있어요`, lack?.text].filter(Boolean).join('. ') };
    return { ...home, ...(lack?.at && { up: lack.at, spot: '여기예요' }), needs: cost, hint: lack.text }; // 재료를 얻는 곳부터 보여준다.
  }
  // 메뉴의 의뢰에 보여줄 것들(quests.js): 이야기를 들은 마을, 표지판을 읽은 명소, 맡은 마을의 차례다.
  function questsNow() {
    const met = villages.list.filter(({ id }) => game.heard[id] !== undefined || game.villages[id]);
    const tales = met.map((village) => {
      const { id, name: place } = village;
      const { title, steps, wish } = TALES[id];
      const done = helpsOf(village);
      const kept = Boolean(villages.seatOf(id)); // 맡은 마을은 이야기가 끝났다.
      const at = Math.min(done, steps.length);
      const ask = askOf(village);
      const past = kept ? [...steps, wish] : steps.slice(0, at);
      const heard = game.heard[id] === done || Boolean(ask.begun); // 지금 부탁을 들었는지
      const now = heard ? { name: ask.name, text: ask.say, ...questOf(village) } : { hint: `${place} 사람이 할 이야기가 있대요. 말을 걸어봐요`, up: village.up, spot: place, go: '어디인지 보기' };
      if (!kept) return { id, title, count: `${at + 1}/${steps.length + 1}`, ready: heard && ask.ready, order: 0, past, ...now };
      return { id, title: `${place}의 부탁`, count: '', ready: heard && ask.ready, order: 2, past, ...now };
    });
    // 표지판을 읽은 명소와, 마을을 맡은 뒤에도 남은 단계가 있는 명소. 마을의 이야기가 그 명소까지 왔으면 거기에 나오니 뺀다.
    const alone = (id) => {
      const village = wisherOf(id);
      if (!village) return drawnFor(id);
      return Boolean(myWonder(id) || game.saw.includes(id)) && (Boolean(villages.seatOf(village.id)) || helpsOf(village) < TRUST.after);
    };
    const plots = wondersNow.filter((id) => alone(id) && !(myWonder(id) && isWonder(myWonder(id))))
      .map((id) => ({ id, title: SIGNS[id].title || `${RECIPES[id].name}${myWonder(id) ? ' 마저 짓기' : ''}`, count: '', order: 1, name: RECIPES[id].name, text: SIGNS[id].title ? SIGNS[id].text : RECIPES[id].effect, ...buildQuest(id) }));
    return [...tales, ...plots, ...oddQuests()].sort((a, b) => a.order - b.order);
  }
  // 터의 표지판을 읽는다. 아직 모르는 명소면 적힌 글만 나온다. 바라는 마을이 없는 것은 읽으면 바로 의뢰가 된다.
  function readSign({ id }) {
    sound.play('page');
    const lot = lotOf(id);
    if (lot && !game.saw.includes(lot)) {
      game.saw.push(lot);
      save();
    }
    const { title, text } = SIGNS[id];
    if (!drawnFor(id)) {
      signs.read({ id, title: '오래된 표지판', text });
      return;
    }
    const { name, effect, needs } = RECIPES[id];
    const own = myWonder(id);
    store.still(() => signs.read({ id, ...(title ? { title, text, name } : { title: name }), effect: own ? '지금 성벽이 끝난 관문에서 이어 지어요' : effect, stages: stagesOf(id), go: own ? '' : pack.affords(needs) ? '지으러 가기' : '터 미리 보기' }));
  }
  // 큰일을 해냈다고 알리는 창. 카메라가 다 보여준 다음에 뜬다. news: { title, text, more, ok }
  function showNews() {
    if (!shown.news || cam.show || me.craft || me.hop || document.querySelector('dialog[open]')) return;
    signs.tell(shown.news);
    shown.news = null;
  }
  // 의뢰의 '어디인지 보기': 카메라가 그 자리로 갔다가, 무엇이든 누르거나 잠시 뒤에 돌아온다.
  function peekAt(up, name) {
    stopPlan();
    const back = cam.peek ? cam.peek.back : cam.goal;
    cam.peek = { up: up.clone(), time: 0, back };
    cam.goal = Math.min(Math.max(up.distanceTo(me.up) * RADIUS * 1.6, LIFE.reach * 1.8), LIFE.farthest * 0.75);
    $('spot').textContent = name;
  }
  function endPeek() {
    if (!cam.peek) return;
    cam.goal = cam.peek.back;
    cam.peek = null;
  }

  /* 뜻밖의 일: 언제 무엇이 찾아오는지는 chance.js가, 상인의 물건과 보물은 peddlers.js가 정한다 */
  const GUEST_VERBS = { peddler: '구경하기', moon: '말 걸기', hoard: '땅 파기', sack: '자루 열기' };
  // 곁까지 걸어가서 할 일을 한다. 상인은 좌판 앞에서 만난다.
  const goalTo = (node) => ({ up: (node.stand || node.up).clone(), node: null, stop: node.stand ? 0 : reachOf(node), then: () => meetGuest(node.guest) });
  function meetGuest(guest) {
    me.goal = null;
    const node = guestBy(guest);
    if (!node) return;
    // 물이나 벼랑에 막혀 곁까지 못 갔으면 만나지 않는다.
    if (farFrom(node) > 3.4 * BODY) {
      tell('이쪽으로는 더 갈 수 없어요');
      return;
    }
    if (guest === 'hoard') {
      if (me.mounted) dismount(() => meetGuest(guest));
      else digHoard();
    } else if (guest === 'sack') openLoot();
    else {
      reply = '';
      sound.play(guest === 'peddler' ? 'chain' : 'door', { up: node.up, loud: 0.6 });
      if (guest === 'moon' && !game.chance.moon.met) game.chance.moon.met = true;
      face(flatten(wish.copy(node.up).sub(me.up), me.up), 1);
      meet.open(guest === 'peddler' ? stallView : moonView, node.up);
    }
  }
  function earn(coins) {
    game.money += coins;
    game.tally.earned += coins;
  }
  // 잠깐 걸리는 일(땅 파기, 지붕 고치기). errand: { pose 몸짓, noise 소리, chip 튀는 조각, seconds와 months 걸리는 시간, done 다 했을 때 }. 그만두면 아무것도 들지 않는다.
  function startErrand(errand, up) {
    stopPlan();
    Object.assign(me, { goal: null, craft: { id: 'cabin', errand, time: 0, beat: 0.2, up: up.clone() } });
  }
  function doErrand(seconds) {
    const { errand, time, beat, up } = me.craft;
    const { seconds: whole, months, noise, chip, done } = errand;
    const step = Math.min(seconds, whole - time);
    Object.assign(me.craft, { time: time + step, beat: (beat + seconds / LIFE.swing) % 1 });
    game.months += (months * step) / whole;
    face(flatten(wish.copy(up), me.up), seconds);
    if (beat < 0.6 && me.craft.beat >= 0.6) {
      chips.burst({ up: beside(probe, me.up, me.forward, 0, BODY * 0.6) }, me.up, chip);
      sound.play(noise);
    }
    if (me.craft.time < whole) return;
    me.craft = null;
    done();
  }

  // 상인
  let reply = ''; // 방금 한 일에 대한 대답. 창을 다시 열면 비운다.
  // 팔 지도: 아직 안 산 것 가운데 가장 가까운 보물. 산 지도를 아직 못 찾았으면 팔지 않는다.
  const mapFor = () => (game.chance.peds && Math.random() < 0.25 ? '' : mapNear());
  function mapNear() {
    if (chance.hoardNow()) return '';
    const far = (id) => direction(...HOARDS[id].at).distanceTo(me.up);
    return Object.keys(HOARDS).filter((id) => !(id in game.chance.maps)).sort((a, b) => far(a) - far(b))[0] || '';
  }
  // 하나와 살 수 있는 만큼 모두의 단추 둘. act(개수)가 할 일을 돌려준다.
  const pairOf = (each, most, verb, act) => [1, Math.max(most, 1)].slice(0, most > 1 ? 2 : 1).map((n, i) => ({ word: i ? `${n}개 ${verb}` : verb, small: `${each * n}냥`, off: most < 1, run: act(n) }));
  function stallView() {
    const { ped } = game.chance;
    const land = peddlerIn(ped?.land || '');
    const { name, from, say } = PEDDLERS[land];
    if (!ped) return { name, tale: from, text: '이만 길을 떠날 때가 됐네요. 또 만나요' };
    const { goods, want, map } = ped;
    const iconFor = (item) => svgOf(ITEMS[item].icon);
    const pay = (sum, words) => {
      sound.play('coin');
      reply = words;
      showBag();
      save();
      return sum;
    };
    const buy = (row, n) => () => {
      store.put(row.item, n);
      row.left -= n;
      game.money -= pay(row.cost * n, ['좋은 눈을 가지셨네요', '그건 저도 아끼던 건데, 잘 가져가세요', '포장은 못 해드려도 이야기는 얹어드려요'][Math.floor(Math.random() * 3)]);
    };
    const sell = (n) => () => {
      store.take(want.item, n);
      want.left -= n;
      earn(pay(want.pay * n, '이걸 찾아서 고개를 셋이나 넘었어요. 고마워요'));
    };
    const rows = [
      ...(want.left ? [{ icon: iconFor(want.item), name: ITEMS[want.item].name, more: '찾는 물건', buttons: pairOf(want.pay, Math.min(want.left, store.have(want.item)), '팔기', sell) }] : []),
      ...goods.map((row) => ({ icon: iconFor(row.item), name: ITEMS[row.item].name, more: !row.left ? '다 팔림' : store.free(row.item) ? `${row.left}개 있음` : '넣을 칸이 없음', buttons: pairOf(row.cost, Math.min(row.left, Math.floor(game.money / row.cost), store.free(row.item)), '사기', (n) => buy(row, n)) })),
      ...(map ? [{ icon: svgOf(MAP_ICON), name: '낡은 지도', more: '진짜래요', buttons: [{ word: '사기', small: `${map.cost}냥`, off: game.money < map.cost, run() {
        const { name: treasure, where } = HOARDS[map.id];
        game.money -= pay(map.cost, `'${treasure}'${subjectOf(treasure) === '이' ? '이' : ''}라고 적혀 있네요. ${where}${subjectOf(where) === '이' ? '이' : ''}래요. 의뢰에 끼워뒀으니 천천히 보세요`);
        sound.play('page');
        game.chance.maps[map.id] = 0;
        ped.map = null;
        save();
      } }] }] : []),
    ];
    return { name, from: `내 돈 ${game.money}냥`, tale: from, text: reply || say, rows };
  }

  // 백화점: 여기서만 파는 옷과, 가본 나라의 특산물. 옷은 사면 바로 입고 나온다. 갈아입는 것은 '내 모습'에서 한다.
  const coatIcon = ([coat, , trim]) => svgOf(`<path d="m10 4 4 2.500 4-2.500 7 4-3 6.500-3-1.500V25H9V13l-3 1.500L3 8z" fill="${coat}"/><path d="m10 4 4 2.500 4-2.500-4 6zM13.400 11h1.200v14h-1.200z" fill="${trim}"/>`);
  function shop(mall) {
    reply = '';
    sound.play('door', { up: mall.up, loud: 0.6 });
    meet.open(() => mallView(mall), me.up.clone());
  }
  function mallView(mall) {
    const pay = (sum, words) => {
      game.money -= sum;
      sound.play('coin');
      reply = words;
      showBag();
      save();
    };
    const buyWear = (id) => () => {
      const { name, mall: cost } = WEARS[id];
      game.closet = [...game.closet, id];
      game.guise = { ...game.guise, wear: id, hat: id, coat: '', skirt: '', trim: '' };
      walker.dress(game.guise);
      noteGuise(true);
      pay(cost, `${name}${objectOf(name)} 입고 가신다고요? 헌 옷은 '내 모습'에 걸어둘게요`);
    };
    const buyGift = (item, cost) => (n) => () => {
      store.put(item, n);
      pay(cost * n, ['포장은 리본으로 해드렸어요', '먼 길 가실 걸 여기서 다 사셨네요', '영수증은 버려드릴까요?'][Math.floor(Math.random() * 3)]);
    };
    const been = beenTo();
    const rows = [
      ...Object.keys(WEARS).filter((id) => WEARS[id].mall && !game.closet.includes(id)).map((id) => ({ icon: coatIcon(WEARS[id].colors), name: WEARS[id].name, more: '한 벌', buttons: [{ word: '사 입기', small: `${WEARS[id].mall}냥`, off: game.money < WEARS[id].mall, run: buyWear(id) }] })),
      ...Object.entries(COUNTRIES).filter(([land]) => been.has(land)).map(([land, { special, cost }]) => ({ icon: svgOf(ITEMS[special].icon), name: ITEMS[special].name, more: store.free(special) ? land : '넣을 칸이 없음', buttons: pairOf(cost * CITY.gift, Math.min(Math.floor(game.money / (cost * CITY.gift)), store.free(special), 10), '사기', buyGift(special, cost * CITY.gift)) })),
    ];
    return { name: titleOf(mall), from: `내 돈 ${game.money}냥`, tale: aboutOf(mall), text: reply || '어서 오세요. 아래층은 옷, 위층은 온 세상에서 온 특산물이에요', rows };
  }

  // 보물
  function digHoard() {
    const id = chance.hoardNow();
    startErrand({
      ...CHANCE.dig, pose: 'scoop', noise: 'soil', chip: 'dust',
      done() {
        const { name, found, loot, money } = HOARDS[id];
        game.chance.maps[id] = 1;
        chance.dugUp(id);
        // 가방에 다 안 들어가는 것은 돈으로 바꾼 셈 친다.
        let coins = money;
        const got = Object.entries(loot).map(([item, n]) => {
          const kept = Math.min(n, store.free(item));
          store.put(item, kept);
          coins += (n - kept) * plainWorth(item);
          return kept ? `${ITEMS[item].name} ${kept}개` : '';
        }).filter(Boolean);
        earn(coins);
        note('hoard', { id }, me.up);
        sound.cheer(true);
        shown.news = { title: name, text: found, more: [...got, `${coins}냥`].join(', ') };
        showBag();
        save();
      },
    }, chance.hoardAt(id).up);
  }

  // 태풍에 뜯긴 지붕
  function mendRoof(house) {
    const { needs, ...rest } = CHANCE.mend;
    if (!pack.affords(needs)) {
      tell(`나무 ${needs.wood}개가 있으면 고칠 수 있어요`);
      return;
    }
    if (me.mounted) {
      dismount(() => mendRoof(house));
      return;
    }
    startErrand({
      ...rest, pose: 'craft', noise: 'hammer', chip: 'wood',
      done() {
        if (!homes.list.includes(house) || !pack.affords(needs)) return;
        Object.entries(needs).forEach(([item, n]) => store.take(item, n));
        Object.assign(house, { torn: 0, glad: game.months + CHANCE.thanks[0] });
        note('mend', { no: house.no }, me.up);
        sound.cheer();
        const [mate] = town.matesIn(house);
        tell(mate ? `${mate.folk.name}: 이제 비가 와도 끄떡없겠어요. 이 은혜는 일로 갚을게요` : '지붕이 다시 튼튼해졌어요');
        showBag();
        save();
      },
    }, house.up);
  }

  // 그믐회
  function moonView() {
    const { moon } = game.chance;
    const name = '그믐회';
    if (reply) return { name, text: reply, picks: [{ word: '돌아서기', run: () => meet.close() }] };
    const { name: tale, needs, text } = MOON_TALE[moon.step];
    const from = `${moon.step + 1}/${MOON_TALE.length}`;
    if (!needs) return { name, from, tale, text, picks: [{ word: '함께 달을 훔치기', run: stealMoon }, { word: '달은 그냥 두자고 하기', run: keepMoon }] };
    const cost = costOf(needs);
    const pay = Object.entries(needs).reduce((sum, [item, n]) => sum + plainWorth(item) * n * MOON.pay, 0);
    return { name, from, tale, text, needs: needsHtml(cost), pay: `${pay}냥`, picks: [
      { word: '몰래 건네주기', main: true, off: !pack.affords(needs), run() {
        Object.entries(needs).forEach(([item, n]) => store.take(item, n));
        earn(pay);
        reply = MOON_TALE[moon.step].yes;
        Object.assign(moon, { step: moon.step + 1, at: game.months + between(MOON.next), hush: game.months + MOON.hush[0] });
        sound.play('coin');
        showBag();
        save();
      } },
      { word: '못 본 걸로 하기', run() {
        moon.no += 1;
        if (moon.no >= MOON.no) {
          moon.end = 'left';
          reply = '세 번을 물었는데 세 번 다 고개를 젓네요. 알겠어요. 여기는 달을 두고 가기에 좋은 동네예요';
        } else {
          reply = MOON_TALE[moon.step].no;
          Object.assign(moon, { theft: game.months + between(MOON.theft), at: game.months + between(MOON.next) });
        }
        save();
      } },
    ] };
  }
  function stealMoon() {
    const { moon } = game.chance;
    Object.assign(moon, { end: 'steal', dim: game.months + MOON.dim[0], back: game.months + MOON.away });
    earn(MOON.prize);
    game.closet = [...game.closet, 'moonthief'];
    note('moon', { id: 'steal' }, me.up);
    meet.close();
    showBag();
    save();
    const done = () => {
      sound.cheer(true);
      shown.news = { title: '달을 훔쳤어요', text: '밤하늘에 동그란 자리만 남았어요. 이웃들은 일하다 말고 자꾸 하늘을 올려다봐요', more: `${MOON.prize.toLocaleString('ko-KR')}냥, 그믐회 망토와 두건` };
    };
    // 화면 안쪽의 빈 하늘에서 달을 끌어 내린다.
    const stagePlace = [9, 7, 5, 3].map((far) => beside(new THREE.Vector3(), me.up, cam.north, 0, far * BODY)).find((up) => heightAt(up) && !onSlope(up));
    if (reducedMotion || !stagePlace) {
      done();
      return;
    }
    cam.show = { peak: { up: stagePlace, wide: 9, k: 1, top: { high: 17 } }, time: 0, meet: [1.2, 5.4] };
    sound.play('chain', { late: 2.6, loud: 0.7 });
    sound.play('thud', { late: 5.6 });
    chance.rob(stagePlace, flatten(new THREE.Vector3().subVectors(me.up, stagePlace), stagePlace), done);
  }
  function keepMoon() {
    const { moon } = game.chance;
    moon.end = 'keep';
    reply = MOON_TALE[moon.step].no;
    game.closet = [...game.closet, 'moonlight'];
    note('moon', { id: 'keep' }, me.up);
    shown.news = { title: '달을 지켰어요', text: '그믐회는 이제 달구경 모임이 됐대요. 달빛이 전보다 환해서 이웃들도 밤늦게까지 신나게 일해요', more: '달빛 망토와 초승달 머리띠' };
    sound.cheer(true);
    save();
  }
  // 발자국 끝에 떨어져 있는 자루
  function openLoot() {
    const { moon } = game.chance;
    if (!moon.loot) return;
    const { item, n } = moon.loot;
    const kept = Math.min(n, store.free(item));
    store.put(item, kept);
    earn(MOON.tip + (n - kept) * plainWorth(item));
    moon.loot = null;
    sound.play('coin');
    tell(`${ITEMS[item].name}${objectOf(ITEMS[item].name)} 되찾았어요. 자루 밑에 은화도 들어 있네요. 미안하긴 했나 봐요`);
    showBag();
    save();
  }
  // 의뢰에 나오는 것: 산 지도와 그믐회의 이야기
  function oddQuests() {
    const id = chance.hoardNow();
    const { moon } = game.chance;
    const step = MOON_TALE[moon.step];
    return [
      ...(id ? [{ id: `map ${id}`, title: '낡은 보물 지도', count: '', order: 1, name: HOARDS[id].name, text: HOARDS[id].tale, hint: `${HOARDS[id].where}. 붉은 X를 찾아 땅을 파요`, up: direction(...HOARDS[id].at), spot: HOARDS[id].where, go: '어디인지 보기' }] : []),
      ...(moon.met && (!moon.end || moon.loot) ? [{
        id: 'moon', title: '그믐회의 비밀', count: moon.end ? '' : `${moon.step + 1}/${MOON_TALE.length}`, order: 1, past: MOON_TALE.slice(0, moon.step).map(({ name, yes }) => ({ name, thanks: yes })),
        ...(!moon.end && moon.told === moon.step && { name: step.name, text: step.text, ...(step.needs && { needs: costOf(step.needs) }) }),
        hint: moon.loot ? '창고 앞의 검은 발자국을 따라가요' : '밤이 되면 내 마을 가까이로 등불이 찾아와요',
        ...(moon.loot && { up: new THREE.Vector3().fromArray(moon.loot.from), spot: '발자국이 시작된 곳', go: '어디인지 보기' }),
      }] : []),
    ];
  }

  /* 유적 */
  const tellRelic = (item) => tell(`지난 생의 ${titleOf(item)}${closedEnd(titleOf(item)) ? '이에요' : '예요'}. ${item.by}${subjectOf(item.by)} 남겼어요`);
  let near = null;
  // 가까이 다가가면 누가 남겼는지 한 번 알려준다.
  function meetRelic() {
    const relic = riding() ? null : relics.find((each) => homes.list.includes(each) && each.up.distanceTo(me.up) * RADIUS < (HOME_SIZE[each.kind].size + 2.4) * BODY) || null;
    if (relic && relic !== near) tellRelic(relic);
    near = relic;
  }

  /* 이야기 적기 */
  const short = (up) => up.toArray().map((v) => +v.toFixed(5));
  const lastSpot = new THREE.Vector3();
  function step(at) {
    lastSpot.copy(me.up);
    game.log.push({ m: +game.months.toFixed(3), k: 'walk', up: short(me.up), ...(at && { at }), ...(me.flying && { by: game.sky.kind }), ...(me.mounted && { by: me.mounted }), ...(me.ferry && { by: me.ferry.air ? 'plane' : 'ferry' }) });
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
    if (writeSave(packLife())) shown.unsaved = false;
    else if (!shown.unsaved && !shown.news) {
      shown.unsaved = true; // 막혀 있는 동안 한 번만 말한다.
      shown.news = { title: '저장이 안 되고 있어요', text: '이대로 창을 닫으면 지금까지 산 이야기가 사라져요', more: '브라우저의 저장 공간을 비우거나, 시크릿 창이면 보통 창으로 열어주세요', ok: '알겠어요' };
    }
  }
  function packLife() {
    // 여객선이나 비행기를 타고 가는 중이면 나도, 실은 것도 벌써 내린 것으로 적는다.
    // 바다 밑 터널 속이면 가까운 문 앞에 나와 있는 것으로 적는다.
    const { spots } = me.ferry || {};
    const mouth = me.under?.sea ? me.under.lane.spot(new THREE.Vector3(), me.under.lane.local(me.up).s < me.under.lane.length / 2 ? -1.2 : me.under.lane.length + 1.2) : null;
    let ashore = 0;
    const placeOf = ({ up, aboard }) => {
      ashore += aboard && spots ? 1 : 0;
      return ((aboard && spots ? spots[ashore % spots.length] : mouth && sunkAt(up) && mouth) || up).toArray();
    };
    // 짓다 만 탈것은 저장하지 않는다.
    const rides = Object.fromEntries(SLOTS.map((slot) => [slot, me.craft && RIDES[me.craft.id] && slotOf(me.craft.id) === slot ? me.craft.old : game[slot]])
      .map(([slot, ride]) => [slot, ride && { kind: ride.kind, up: placeOf(ride), way: ride.way.toArray(), ...(ride.aboard && !spots && { aboard: true }), ...(ride.in && { in: ride.in }), ...(ride.base && { base: ride.base }), ...(ride.trip && { trip: ride.trip }) }]));
    const beastly = ({ kind, up, way, aboard, breed, look }) => ({ ...(kind && { kind }), up: placeOf({ up, aboard }), way: way.toArray(), aboard: Boolean(aboard) && !spots, breed, look });
    const horse = game.horse && beastly(game.horse);
    return { sites: 5, home: game.home, months: game.months, ...(game.ended && { ended: true }), bag: game.bag, tools: game.tools, hold: game.hold, trunk: game.trunk, ...(game.truck && { load: game.load }), ...rides, horse, sailing: me.sailing, flying: me.flying, mounted: me.mounted, money: game.money, villages: game.villages, plans: game.plans,
      coming: game.coming, stage: game.stage, peaks: game.peaks, met: game.met, saw: game.saw, heard: game.heard, hills: game.hills, dug: game.dug, face: game.face, feasts: game.feasts, glut: game.glut, fished: game.fished, caught: game.caught, ...(game.meal && { meal: { id: game.meal.id, left: Math.round(game.meal.left) } }), chance: game.chance, guise: game.guise, closet: game.closet, under: Boolean(me.under && !mouth), ...(me.atop && { atop: true }), herd: game.herd.map(beastly),
      roads: roads.list.map(({ no, kind, points }) => ({ no, ...(kind !== 'path' && { kind }), points: points.map(short) })),
      homes: homes.list.filter(({ mine, built }) => mine && built === 1).map(({ kind, up, way, home, no, tier, folks, stock, part, bag, herd, due, ore, lode, field, fuel, to, style, label, sends, seat, old, joy, sown, care, full, crop, reaped, served, torn, glad, shelf, off, only }) => ({
        ...(torn && { torn }), ...(shelf && { shelf }), ...(off && { off }), ...(only && { only }), ...(glad > game.months && { glad }), ...(style && { style }), ...(label && { label }), ...(sends && { sends }), ...(seat && { seat }), ...(old && { old }), ...(joy > game.months && { joy }),
        ...(sown && { sown: +sown.toFixed(3), care: +(care || 0).toFixed(3) }), ...(full && { full, crop }), ...(reaped && { reaped }), ...(served > 0 && { served: +served.toFixed(3) }),
        kind, up: up.toArray(), way: way.toArray(), home, no, ...(tier && { tier }), ...(folks?.length && { folks }), ...(stock && { stock }), ...(part && { part: +part.toFixed(3) }), ...(bag && { bag }), ...(herd?.length && { herd, due }), ...(ore && { ore, lode }), ...(field && { field }), ...(fuel && { fuel: +fuel.toFixed(3) }), ...(to && { to }),
      })),
      trees: game.trees.map(({ node, born, no }) => ({ kind: node.kind, up: node.up.toArray(), born, no })),
      log: game.log, tally: game.tally,
      up: (spots?.[0] || mouth || me.up).toArray(), way: me.forward.toArray(), gone: nature.nodes.filter(({ gone }) => gone).map(({ id }) => id) };
  }
  function clearHomes() {
    roads.clear();
    homes.list.filter(({ mine }) => mine).forEach(homes.remove);
  }
  // 건물 하나를 up에서 far(사람 키의 몇 배) 밖의 빈 땅으로 옮긴다.
  function budge(item, up, far) {
    const out = flatten(new THREE.Vector3().subVectors(item.up, up).addScaledVector(item.way, 1e-6), up);
    for (let room = far + HOME_SIZE[item.kind].size + 0.4; room < far + 40; room += 1.6) {
      for (const turn of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.1, -2.1, 3.1]) {
        const spot = beside(new THREE.Vector3(), up, out, turn, room * BODY);
        const way = flatten(item.way.clone(), spot);
        if (whyPlan({ id: item.kind, up: spot, way, moving: item, ...(item.ore && { vein: item.ore, lode: item.lode }) })) continue;
        homes.move(item, spot, way, countryAt(spot));
        note('shift', { no: item.no, up: spot.toArray(), way: way.toArray(), land: item.home, ...(item.style && { style: item.style }) }, me.up);
        return;
      }
    }
  }
  // 제자리로 옮겨 온 명소나 새로 생긴 마을에 걸리는 내 건물은 비켜 세우고, 길은 걷어낸다.
  // but: 그대로 둘 것들
  function clearPlot({ kind, up, far = sizeOf(kind) }, but = []) {
    homes.list.filter((item) => item.mine && item.up !== up && !but.includes(item) && !RECIPES[item.kind].bore && item.up.distanceTo(up) * RADIUS < (far + HOME_SIZE[item.kind].size) * BODY).forEach((item) => budge(item, up, far));
    for (let met = roads.near(up, far * BODY); met; met = roads.near(up, far * BODY)) roads.cut(met.road, Math.min(met.i, met.road.points.length - 2)); // 맨 끝점에서 만나면 그 앞 토막을 걷는다.
  }
  // 나중에 생긴 마을(late)의 자리에 먼저 지은 내 건물과 세워둔 것은 비켜 세운다.
  // 마을이 없던 때에 표지판을 읽고 알게 된 명소는 그대로 아는 것으로 친다.
  function settleIn() {
    Object.keys(WONDERS).filter((id) => VILLAGES[seatFor(id)]?.late && game.saw.includes(lotOf(id)) && !game.saw.includes(id)).forEach((id) => game.saw.push(id));
    villages.list.filter(({ id }) => VILLAGES[id].late).forEach(({ up }) => {
      clearPlot({ up, far: VILLAGE_ROOM });
      const off = VILLAGE_ROOM * BODY;
      [me, ...MOUNTS.map((id) => game[id]), ...game.herd].forEach((each) => {
        if (!each || each.aboard || each.in || (each === me && (riding() || me.under || me.atop)) || each.up.distanceTo(up) * RADIUS > off) return;
        const out = flatten(new THREE.Vector3().subVectors(each.up, up).addScaledVector(new THREE.Vector3(0.3, 0, 0.7), 1e-6), up);
        for (let turn = 0; turn < 12; turn += 1) {
          const spot = beside(new THREE.Vector3(), up, out, turn * 0.524, off * 1.1);
          if (heightAt(spot) && !onSlope(spot)) {
            each.up.copy(spot);
            break;
          }
        }
      });
    });
  }
  // 큰 공사가 생기기 전의 저장: 새 터와 운하가 지나갈 자리, 새로 트인 좁은 바다에 걸리는 것을 비켜 세운다.
  function makeRoom() {
    Object.keys(GRANDS).filter((id) => !myWonder(id)).forEach((id) => clearPlot({ kind: id, up: plotAt(id).up }));
    homes.list.filter((item) => item.mine && !isGrand(item) && !RECIPES[item.kind].bore).forEach((item) => {
      const { size } = HOME_SIZE[item.kind];
      const id = canals.keeps(item.up, size);
      const cut = id ? null : dugAt(item.up, size + 0.4)?.cut;
      const lane = id ? canals.laneBy(id) : cut?.lane;
      if (lane) budge(item, lane.spot(new THREE.Vector3(), Math.min(Math.max(lane.local(item.up).s, 0), lane.length)), (cut?.half || CANALS[id]?.half || TUNNEL.wide) + 0.4);
    });
    game.trees.filter(({ node }) => canals.keeps(node.up, 0.4) || sights.plotBy(node.up, 0.4) || dugAt(node.up, 0.4)).forEach(({ node, no }) => {
      nature.uproot(node);
      game.log = game.log.filter((item) => item.k !== 'tree' || item.no !== no);
      game.trees = game.trees.filter((each) => each.node !== node);
    });
    dryOff();
  }
  // 돌산이 바위 더미이던 때의 저장: 산이 들어설 자리에 있던 것을 비켜 세우고, 채석장은 산기슭에 다시 붙인다.
  function roundCrags() {
    const camps = homes.list.filter(({ mine, kind, field }) => mine && kind === 'quarry' && QUARRIES.some(({ name }) => name === field));
    mountains.crags.filter(({ most }) => most).forEach(({ up, wide }) => {
      clearPlot({ up, far: wide }, camps);
      game.trees.filter(({ node }) => node.up.distanceTo(up) * RADIUS < (wide + 0.4) * BODY).forEach(({ node, no }) => {
        nature.uproot(node);
        game.log = game.log.filter((item) => item.k !== 'tree' || item.no !== no);
        game.trees = game.trees.filter((each) => each.node !== node);
      });
    });
    const settle = () => mountains.fit([...relics, ...homes.list.filter(({ mine, kind }) => mine && kind !== 'tunnel' && !camps.some((camp) => camp.kind === kind))].map(clearingOf));
    settle();
    camps.forEach((item) => {
      const { up } = FIELDS.stone.spots.find(({ name }) => name === item.field);
      const plan = { id: 'quarry', up: item.up.clone(), way: item.way.clone(), moving: item, told: '', seen: mountains.crags.find(({ crag }) => crag === item.field) };
      hugField(plan, beside(new THREE.Vector3(), up, flatten(new THREE.Vector3().subVectors(item.up, up), up), 0, plan.seen.wide * BODY));
      if (whyPlan(plan)) return;
      clearSpot(plan.up, sizeOf('quarry') + 1.1);
      homes.move(item, plan.up, flatten(plan.way, plan.up), countryAt(plan.up));
      note('shift', { no: item.no, up: plan.up.toArray(), way: plan.way.toArray(), land: item.home, ...(item.style && { style: item.style }) }, me.up);
    });
    [me, ...MOUNTS.map((id) => game[id]), ...game.herd].forEach((each) => { if (each && !each.aboard && !each.in && !(each === me && (riding() || me.under || me.atop))) toFoot(each.up); });
  }
  // 이름난 숲을 지나다니던 때의 저장: 숲속에 지은 것과 깔아둔 길은 그대로 두고, 둘레의 나무를 치워 바깥까지 오솔길을 낸다. 나와 탈것과 동물은 숲 밖으로 나온다.
  function openWoods() {
    FIELDS.wood.spots.forEach(({ name, up, wide }) => {
      const near = (spot, more) => spot.distanceTo(up) * RADIUS < (wide + more) * BODY;
      homes.list.filter((item) => item.mine && nature.woodAt(item.up) === name).forEach((item) => {
        const { size } = HOME_SIZE[item.kind];
        clearSpot(item.up, size + 1.4);
        const out = flatten(new THREE.Vector3().subVectors(item.up, up).addScaledVector(item.way, 1e-7), item.up);
        for (let far = size; far < wide * 2 && near(beside(probe, item.up, out, 0, far * BODY), 1); far += 0.8) clearSpot(probe.clone(), 1.7);
      });
      roads.list.forEach(({ kind, points }) => points.forEach((spot) => { if (near(spot, 2)) clearSpot(spot, Math.max(WAYS[kind].wide / BODY + 0.9, 1.6)); }));
    });
    [me, ...MOUNTS.map((id) => game[id]), ...game.herd].forEach((each) => { if (each && !each.aboard && !each.in && !(each === me && (riding() || me.under || me.atop))) toFoot(each.up); });
  }
  // 새로 판 물길에 걸린 길은 걷어서 재료를 돌려받고, 물에 빠진 것은 물가로 건져낸다.
  function dryOff() {
    const got = {};
    ditches.filter(({ sunk }) => !sunk).forEach(({ lane, half, from, to }) => {
      const banks = [me, ...(riding() ? [] : MOUNTS.map((id) => game[id])), ...game.herd].filter((each) => each && !each.aboard && !each.in && !(each === me && riding()));
      banks.forEach(({ up }) => {
        const { s, t } = lane.local(up);
        if (s > from - 0.4 && s < to + 0.4 && Math.abs(t) < half + 0.4 && !bridgeAt(up)) lane.spot(up, s, (t < 0 ? -1 : 1) * (half + 1.2));
      });
      beasts.list.forEach((beast) => {
        const { s, t } = lane.local(beast.up);
        if (s > from && s < to && Math.abs(t) < half + 0.2) beast.gone = true;
      });
      alongLane(lane, 1, (up) => {
        for (let met = roads.near(up, (half + 0.3) * BODY); met; met = roads.near(up, (half + 0.3) * BODY)) {
          const { kind, no } = met.road;
          roads.cut(met.road, Math.min(met.i, met.road.points.length - 2));
          forget([no]);
          got[kind] = (got[kind] || 0) + 1;
        }
      }, from, to);
    });
    const kinds = Object.entries(got);
    if (!kinds.length) return;
    const lost = kinds.map(([kind, pieces]) => {
      const { needs, span } = RECIPES[WAYS[kind].id];
      return Object.entries(needs).reduce((sum, [item, n]) => sum + store.put(item, n * Math.ceil(pieces / span)), 0);
    }).some((n) => n);
    showBag();
    tell(`물길이 지나가는 데의 길을 걷고 재료를 ${lost ? '담을 수 있는 만큼만 ' : ''}돌려받았어요`);
  }
  // 심은 나무는 한 해 동안 자란다.
  /* 날씨. 무엇이 언제 오는지는 weather.js가 정하고, 여기서는 게임에 어떤 일이 생기는지를 맡는다. */
  const WETS = ['rain', 'drizzle', 'storm'];
  const charred = { up: null, left: 0 }; // 벼락 맞은 나무토막이 놓인 자리
  const lump = new THREE.InstancedMesh(mergeGeometries(charredParts()), shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'home'), 1);
  Object.assign(lump, { castShadow: true, visible: false, frustumCulled: false });
  scene.add(lump);
  // 아무것도 없는 땅인지. 눈사람과 금항아리가 설 자리를 고를 때 쓴다.
  function roomFor(up) {
    return heightAt(up) > 0 && !onSlope(up) && !roads.near(up, BODY) && openSpot(up).distanceTo(up) * RADIUS < 0.3 * BODY;
  }
  // 번개가 칠 자리를 받아 정말로 떨어질 자리를 준다. 가끔 나무에 떨어지면 까맣게 탄 토막이 남는다.
  function onBolt(up) {
    let tree = null;
    if (!charred.up && Math.random() < WEATHER.bolt) {
      nature.around(up, 4 * BODY, (node) => { if (!node.gone && !node.planted && !node.wood && TREE_KINDS.includes(node.kind) && ![me.goal?.node, me.work?.node, me.target].includes(node)) tree = node; });
    }
    const at = tree ? tree.up.clone() : up;
    sound.play('thunder', { up: at, late: 0.2 + (farFrom({ up: at }) / BODY) * 0.06, pitch: 0.85 + 0.3 * Math.random() });
    if (tree) {
      nature.remove(tree);
      note('cut', { id: tree.id });
      chips.burst(tree, me.up, 'leaf');
      Object.assign(charred, { up: at, left: 90 });
    }
    return at;
  }
  // 벼락 맞은 나무토막과 무지개 끝의 금항아리는 곁에 가면 줍는다.
  function findLuck() {
    if (riding() || me.under) return;
    if (charred.up && farFrom(charred) < 1.4 * BODY) {
      if (store.free('charred') < 1) return;
      store.put('charred', 1);
      pop('+1', charred.up);
      sound.play('gain');
      teach('charred', '벼락 맞은 나무예요. 행운이 깃든다고 마을마다 비싸게 사요');
      charred.up = null;
    }
    const bow = weather.bow();
    if (bow?.pot && farFrom({ up: bow.pot }) < 1.3 * BODY) {
      game.money += WEATHER.pot;
      game.tally.earned += WEATHER.pot;
      pop(`+${WEATHER.pot}`, bow.pot);
      sound.play('coin');
      sound.cheer();
      tell('무지개 끝에는 정말로 금항아리가 있었어요');
      bow.pot = null;
    }
  }
  // 비를 맞는 동안에는 심은 나무가 더 빨리 자란다.
  function rainTrees() {
    const passed = game.months - (shown.rained ?? game.months);
    shown.rained = game.months;
    if (passed > 0 && passed < 3) game.trees.forEach((tree) => { if (tree.born > game.months - 12 && WETS.includes(weather.over(tree.node.up))) tree.born -= passed * WEATHER.grow; });
  }
  // 매 장면. 돌려주는 것: 멀리서 보이는 비구름들
  function airing(moved, seconds) {
    const light = ease(-0.12, 0.2, uniforms.uSun.value.dot(cam.up));
    const slope = game.playing && mountains.at(me.up);
    const { lat, lon } = spotOf(me.up);
    if (charred.up) charred.left -= seconds;
    if (charred.left < 0) charred.up = null;
    lump.visible = Boolean(charred.up) && cam.away < LIFE.reach && !story.on;
    if (lump.visible) {
      flatten(push.set(0.3, 1, 0.2), charred.up);
      lump.setMatrixAt(0, basis.makeBasis(axis.crossVectors(charred.up, push), charred.up, push).scale(spare.setScalar(BODY)).setPosition(spare.copy(charred.up).multiplyScalar(heightAt(charred.up))));
      lump.instanceMatrix.needsUpdate = true;
    }
    if (Math.floor(clock * 4) !== Math.floor((clock - seconds) * 4)) shown.foot = footing(lat, lon);
    return weather.update({
      on: game.playing && !story.on && cam.start === 1, up: cam.up, ground: cam.ground, north: cam.north, away: cam.away, close: ease(0.35, 0.95, 1 - farness()), light, months: game.months, clock, seconds, indoor: Boolean(me.under), home: countryAt(me.up), fair: feasts.fair(), camera,
      me: { up: me.up, way: me.forward, ground: me.ground, moved: moved / BODY, walks: !riding() && !me.mounted && !me.hop && shown.foot !== 'road' }, high: Boolean(slope && slope.k > (slope.m.look.cold ?? 9) * 0.9), wind: wind.way, sandy: shown.foot === 'sand', aloft: Boolean(me.flying || me.ferry?.air),
      yards: () => homes.list.filter(({ kind, up, built }) => built === 1 && (kind === 'hut' || RECIPES[kind]?.group === 'home') && up.distanceTo(me.up) * RADIUS < 30 * BODY).map(({ kind, up, way, no }) => ({ up, way, no, size: HOME_SIZE[kind].size })),
    });
  }
  function growTrees() {
    game.trees.forEach(({ node, born }) => nature.grow(node, clamp01((game.months - born) / 12)));
  }
  // 자전거가 있던 때의 저장: 타고 다닌 길은 걸은 것으로 치고, 가지고 있던 자전거는 재료값으로 돌려준다.
  function dropBike(old) {
    if (old.bike) old.money = (old.money || 0) + 20;
    if (old.tally?.bike) old.tally.walk += old.tally.bike;
    delete old.bike;
    delete old.tally?.bike;
    old.log = old.log?.filter(({ k, id }) => id !== 'bike' || (k !== 'tool' && k !== 'scrap'));
    old.log?.forEach((each) => { if (each.by === 'bike') delete each.by; });
  }
  function begin(home, saved) {
    // sites: 1이면 명소를 정해진 자리에만 짓게 된 다음의 저장, 2면 러시아와 미국과 호주에도 마을이 생긴 다음의 저장, 3이면 큰 공사가 생긴 다음의 저장, 4면 돌산이 바위 더미가 아니라 산이 된 다음의 저장, 5면 이름난 숲을 못 지나가게 된 다음의 저장
    const old = saved?.homes && !saved.sites ? toSites(saved) : saved;
    if (old) dropBike(old);
    wrecks.length = 0;
    leaveFish();
    stopEat();
    me.sleep = null;
    me.plate = null;
    nature.restore();
    tunnels.shut();
    Object.assign(game, { playing: true, home, months: old?.months || 0, ended: Boolean(old?.ended), bag: { ...emptyBag(), ...old?.bag }, hold: { ...emptyBag(), ...old?.hold }, trunk: { ...emptyBag(), ...old?.trunk }, load: { ...emptyBag(), ...old?.load }, tools: { ...old?.tools }, boat: null, sky: null, horse: null, car: null, digger: null, truck: null, paver: null, herd: [], money: old?.money || 0, villages: { ...old?.villages }, plans: { ...old?.plans }, trees: [], coming: old?.coming || 0, stage: old?.stage || 0, peaks: [...(old?.peaks || [])], met: [...(old?.met || [])], hills: { ...old?.hills }, dug: { ...old?.dug }, face: { ...old?.face }, feasts: { ...old?.feasts }, glut: structuredClone(old?.glut || {}), fished: structuredClone(old?.fished || {}), caught: structuredClone(old?.caught || {}), meal: COOK.perks && canEat(old?.meal?.id) ? { ...old.meal } : null, chance: chanceFrom(structuredClone(old?.chance), old?.months || 0), guise: old ? { ...BARE, ...old.guise } : readFace(), closet: [...(old?.closet || [])], saw: [...(old?.saw || [])], heard: { ...old?.heard } });
    mountains.shave(game.hills); // 내가 깎은 산
    QUARRIES.forEach(({ name }) => mountains.quarry(name, lodes.wornAt('quarry', name), game.face[name])); // 내가 캔 돌산
    mountains.fit([...relics, ...(old?.homes || []).filter(({ kind }) => kind !== 'tunnel')].map(clearingOf)); // 건물에 걸리는 산은 작게 세운다. 터널은 산에 붙어 있어야 한다.
    game.log = old ? storyOf(old, direction(...HOMES[home]).toArray()) : [];
    scrapped = new Set(game.log.filter(({ k }) => k === 'scrap').map(({ id }) => id));
    game.tally = { fly: 0, ride: 0, car: 0, digger: 0, truck: 0, paver: 0, ...(old?.tally || tallyOf(game.log, old?.money || 0)) };
    count = game.log.reduce((most, { no = 0 }) => Math.max(most, no), 0);
    clearHomes();
    weather.clear();
    feasts.clear();
    chance.clear();
    charred.up = null;
    // folk: 한 집에 이웃이 한 명뿐이던 때의 저장. field: 나무꾼 집과 채석장이 아무 데나 서던 때의 저장이면 비어 있다. 마침 이름난 숲이나 돌산 곁이면 거기 것으로 친다.
    old?.homes?.forEach(({ kind, up, way, home: where, no, tier = 0, folk, folks = folk ? [folk] : [], stock = 0, part = 0, bag, herd, due, ore, lode = lodes.lodeBy(new THREE.Vector3().fromArray(up)), field = RECIPES[kind].field && fieldAt(RECIPES[kind].field, new THREE.Vector3().fromArray(up))?.name, fuel, to, style, label, sends, seat, old: from, joy, sown, care, full, crop, reaped, served, torn, glad, shelf, off, only }) => homes.add({
      ...(torn && { torn }), ...(shelf && { shelf }), ...(off && { off }), ...(only && { only }), ...(glad && { glad }), ...(style && { style }), ...(label && { label }), ...(sends && { sends }), ...(seat && { seat }), ...(from && { old: from }), ...(joy && { joy }), ...(sown && { sown, care }), ...(full && { full, crop }), ...(reaped && { reaped }), ...(served && { served }),
      no, kind, up: new THREE.Vector3().fromArray(up), way: new THREE.Vector3().fromArray(way), home: where, mine: true, tier, folks, stock, part, ...(bag && { bag: { ...emptyBag(), ...bag } }), ...(herd && { herd, due }), ...(kind === 'pit' && { ore, lode }), ...(field && { field }), ...(fuel && { fuel }), ...(to && { to }),
    }));
    tidyVeins();
    homes.list.filter(({ mine }) => mine).sort((a, b) => a.no - b.no).forEach(nameHub); // 이름이 없던 때의 저장
    canals.plan(); // 내가 뚫은 운하를 열고 해저터널의 문을 놓는다.
    tunnels.sync();
    old?.roads?.forEach(({ no, kind, points }) => roads.add({ no, kind, points: points.map((at) => new THREE.Vector3().fromArray(at).normalize()) }, true));
    roads.settle();
    mindRelics();
    freight.clear();
    packs.clear();
    harbors.clear();
    airports.clear();
    parcels.clear();
    transit.clear();
    town.start(game.months);
    old?.trees?.forEach(({ kind, up, born, no }) => {
      const node = nature.plant(kind, new THREE.Vector3().fromArray(up));
      if (node) game.trees.push({ node, born, no });
    });
    growTrees();
    sights.tidy();
    // 마을이 나라마다 둘이던 때의 저장: 이제 없는 마을을 도운 것은 그 나라의 마을을 도운 것으로 친다. 벌써 맡은 마을은 그대로 둔다.
    villages.all.filter(({ id, gone }) => gone && game.villages[id] && !villages.seatOf(id)).forEach(({ id, home: land }) => {
      const stay = seatIn(land);
      const own = game.villages[stay] || 0;
      game.villages[stay] = Math.max(own, Math.min(own + game.villages[id], TRUST.after));
      delete game.villages[id];
    });
    Object.entries(COUNTRIES).forEach(([land, { house }]) => { if (helpsIn(land) >= PLAN_AFTER) game.plans[house] = true; });
    villages.show(game.villages);
    const known = (old?.sites || 0) < 4 ? nature.from : nature.nodes.length; // 숲을 다시 심기 전의 저장이면 숲의 나무는 번호가 다르다.
    if (known < nature.nodes.length) game.log = game.log.filter(({ k, id }) => k !== 'cut' || id < known);
    old?.gone.filter((id) => id < known).forEach((id) => nature.remove(nature.nodes[id]));
    // 나중에 더한 철산의 광맥이나 숲의 나무가 먼저 지은 건물이나 길에 걸리면 치운다.
    if (old) nature.late.filter(({ gone, up }) => !gone && (homes.list.some((item) => item.mine && item.up.distanceTo(up) * RADIUS < (HOME_SIZE[item.kind].size + 0.7) * BODY) || roads.near(up, ({ wide }) => wide + 0.7 * BODY))).forEach((node) => nature.remove(node));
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
    LAND.forEach((id) => {
      if (old?.[id]) game[id] = beastFrom(old[id]);
      if (game[id]?.in && !garageOf(id)) delete game[id].in; // 차고가 없어졌으면 그 자리에 세워둔다.
      wheels.build(id, 1);
    });
    game.herd = (old?.herd || []).map((saved, i) => ({ ...beastFrom(saved), stride: i * 1.7, going: 0, nod: 0, shown: 1 }));
    const seat = old?.mounted === true ? 'horse' : old?.mounted || ''; // true: 탈 것이 말뿐이던 때의 저장
    me.mounted = game[seat] && !riding() ? seat : '';
    me.last = me.mounted;
    // 산이 지금처럼 크지 않던 때의 저장이면 산속에 묻히지 않게 산기슭으로 옮긴다.
    if (old && !old.peaks) [me, game.sky, game.horse, ...game.herd].forEach((each) => { if (each && !riding() && !each.aboard) toFoot(each.up); });
    showFlags();
    beasts.clear();
    ranch.clear();
    sling.hide();
    flatten(me.forward, me.up);
    Object.assign(cam, { deck: 0, tower: null });
    Object.assign(me, { lookout: null, dig: null, scoop: null, prey: null, ways: [], goal: null, work: null, target: null, eyed: null, looked: null, hop: null, ferry: null, craft: null, show: null, plan: null, pave: null, odd: {}, fit: null, brisk: 1, roll: 0, veer: 0, pace: 0, lean: 0, ground: 0, landing: null, landSpot: null, spin: me.flying ? 1 : 0, summon: 0, fresh: '', bar: '', cling: false, grip: 0, flag: null, under: null, atop: false, taste: {} });
    // 만리장성 위에서 저장했으면 그 위에서 이어간다.
    wall.plan();
    me.atop = Boolean(old?.atop && !me.mounted && !riding() && wall.topAt(me.up));
    // 터널 속에서 저장했으면 그 안에서 이어간다.
    if (old?.under && tunnels.inside(me.up)) goIn(tunnels.inside(me.up), true);
    else if (old?.under) toFoot(me.up);
    me.drift.set(0, 0, 0);
    me.air = me.flying ? airOver(me.up) : 0;
    fleet.clear();
    walker.carry(game.tools);
    walker.dress(game.guise);
    openMenu(false);
    quests.close();
    lore.close();
    wardrobe.close();
    // 하던 인생에서 이미 만들어 본 것은 설명하지 않는다.
    if (old) {
      ['walk', ...(game.boat ? ['sea', 'moored'] : [])].forEach((key) => told.add(key));
      Object.keys(game.tools).filter((id) => game.tools[id]).forEach((id) => told.add(`made ${id}`));
      homes.list.filter(({ mine }) => mine).forEach(({ kind, tier = 0 }) => { for (let i = 0; i <= tier; i += 1) told.add(`built ${kind} ${i}`); });
      writeTold(told);
    }
    if (old !== saved) homes.list.filter(({ kind, mine }) => mine && WONDERS[kind]?.at).forEach((item) => clearPlot(item));
    if (old && (old.sites || 0) < 2) settleIn();
    if (old && (old.sites || 0) < 3) makeRoom();
    if (old && (old.sites || 0) < 4) roundCrags();
    thinStands(true);
    if (old && (old.sites || 0) < 5) openWoods();
    cam.from.copy(cam.up);
    Object.assign(cam, { start: reducedMotion ? 1 : 0, goal: LIFE.look, pitchGoal: LIFE.pitch, show: null, peek: null });
    if (reducedMotion) cam.away = LIFE.look;
    Object.assign(shown, { where: undefined, years: undefined });
    if (game.log.length) lastSpot.copy(me.up);
    else {
      step(1);
      if (Object.keys(BARE).some((part) => game.guise[part] !== BARE[part])) note('dress', { guise: { ...game.guise }, pair: 1 });
    }
    walker.object.visible = true;
    $('title').classList.add('gone');
    $('title').inert = true;
    $('hud').hidden = false;
    canvas.focus({ preventScroll: true });
    showBag();
    showAge();
    showWhere();
    $('hint').classList.remove('on');
    teach('walk', window.matchMedia('(hover: none)').matches ? '땅을 누르면 걸어가고, 나무를 누르면 베요' : '방향키나 클릭으로 걷고, 스페이스로 채집해요');
    save();
  }
  // 시작 화면에 있는 동안, 들어가자마자 보일 건물의 모형을 조금씩 미리 만든다. 그래야 '시작하기'를 눌렀을 때 덜 멈칫한다.
  const soon = []; // 미리 만들 건물들
  function preview(seconds) {
    const until = performance.now() + seconds * 1000;
    while (soon.length && performance.now() < until) homes.shapeBy(soon.shift());
  }
  function openTitle() {
    const old = readSave();
    const lots = [...sights.plots, ...sights.list.filter(({ prop }) => prop)].map(({ prop, up }) => ({ kind: prop, up }));
    soon.splice(0, soon.length, ...lots, ...(old?.homes || []).map((item) => ({ ...item, up: new THREE.Vector3().fromArray(item.up) })));
    $('resume').hidden = !old;
    $('born').classList.toggle('main', !old);
    if (old) $('resume').textContent = `${LIFE.startAge + Math.floor(old.months / 12)}살부터 이어서 살기`;
    const relic = relics[relics.length - 1];
    $('lead').textContent = relic ? `지난 생의 ${titleOf(relic)}${subjectOf(titleOf(relic))} ${relic.home || '지구 어딘가'}에 유적으로 남아 있어요.` : '한 번 사는 동안 지구를 마음껏 꾸며보세요.';
    $('title').hidden = false;
    $('title').classList.remove('gone');
    $('title').inert = false;
    $('hud').hidden = true;
  }
  $('born').addEventListener('click', () => {
    if (readSave()) ask(BORN);
    else begin(BORN);
  });
  $('resume').addEventListener('click', () => {
    const old = readSave();
    if (old) begin(old.home, old);
  });
  // 살던 인생을 지우기 전에 한 번 물어본다. next: 바로 다시 태어나는 나라. 없으면 시작 화면으로 간다.
  let [next, legacy] = ['', null]; // legacy: 되감기를 보고 다시 태어날 때 유적으로 남길 건물
  function ask(home = '', relic = null) {
    [next, legacy] = [home, relic];
    $('ask').returnValue = '';
    $('ask').showModal();
  }
  $('again').addEventListener('click', () => {
    openMenu(false);
    if (!game.ended) ask();
    else if (me.hop || me.ferry) tell('내린 다음에 천천히 돌아봐요');
    else look();
  });
  $('ask').addEventListener('close', () => {
    if ($('ask').returnValue !== 'yes') return;
    if (next) begin(next);
    else if (story.on) rebirth(legacy);
    else leave();
  });
  // 이번 생을 비우고 시작 화면으로 간다.
  function leave() {
    wrecks.length = 0;
    stopWork();
    stopCraft();
    stopPlan();
    pack.close();
    endTalk();
    nature.restore();
    clearHomes();
    weather.clear();
    feasts.clear();
    chance.clear();
    charred.up = null;
    tunnels.sync();
    villages.show({});
    [...marks.map(({ mark }) => mark), ...ownMarks].forEach((mark) => { mark.hidden = true; });
    tags.forEach(({ tag }) => { tag.hidden = true; });
    beasts.clear();
    ranch.clear();
    sling.hide();
    Object.assign(me, { mounted: '', hop: null, ferry: null });
    game.playing = false;
    game.boat = null;
    MOUNTS.forEach((id) => { game[id] = null; });
    LAND.forEach((id) => wheels.show(id, false));
    game.herd = [];
    game.peaks = [];
    Object.assign(game, { hills: {}, dug: {}, face: {} });
    me.under = null;
    tunnels.shut();
    mountains.shave(game.hills);
    QUARRIES.forEach(({ name }) => mountains.quarry(name, 0));
    mountains.fit();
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
    ['tied', 'parked', 'dug'].forEach((id) => { $(id).hidden = true; });
    $('leash').hidden = true;
    Object.assign(cam, { goal: LIFE.farthest, start: 1 });
    openTitle();
    $('born').focus();
  }

  /* 되감기와 엔딩 */
  const WHOLE = (LIFE.endAge - LIFE.startAge) * 12;
  let filmRide = 'raft'; // 되감기에서 지금 타는 배
  let filmSky = ''; // 되감기에서 지금 타고 나는 것. 날고 있지 않으면 ''
  let filmFerry = ''; // 되감기에서 지금 타고 가는 것: 'ferry' 여객선, 'plane' 비행기. 아니면 ''
  let filmMount = ''; // 되감기에서 지금 땅에서 타고 있는 것(MOUNTS의 이름). 걸으면 ''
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
        Object.assign(game, { trees: [], boat: null, sky: null, ...Object.fromEntries(MOUNTS.map((id) => [id, null])), herd: [] });
        filmRoads.clear();
        game.hills = {};
        mountains.shave(game.hills);
        mountains.fit();
        filmPeaks = [];
        filmSteed = {};
        fleet.show();
        filmRide = 'raft';
        filmSky = '';
        filmMount = '';
        filmFerry = '';
        Object.assign(me, { sailing: false, flying: false, mounted: '', landing: null, lean: 0, summon: 0, ferry: null });
        walker.carry({});
        walker.dress(BARE);
      },
      dress: (guise) => walker.dress({ ...BARE, ...guise }),
      villages: (done, rise) => villages.show(done, rise),
      roads: roads.reveal,
      peaks(ids) { filmPeaks = ids; },
      peak(id) { filmPeaks = [...filmPeaks, id]; },
      hill: levelHill,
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
      scrap(id) {
        if (!RIDES[id]) walker.carry({ ...walker.owned(), [id]: false });
        else if (filmRide === id) filmRide = 'raft';
      },
      tame: ({ breed, look }) => { filmSteed = { breed, look }; },
      // id: 그때 타고 있던 하늘 탈것이나 말, 자동차. 없으면 걷는다.
      ride(id) {
        filmSky = RIDES[id]?.path === 'sky' ? id : '';
        filmMount = MOUNTS.includes(id) ? id : '';
        filmFerry = id === 'ferry' || id === 'plane' ? id : '';
      },
      // 바다를 지나는 동안은 그때 가지고 있던 배에 태운다.
      boat(seconds) {
        me.flying = Boolean(filmSky);
        me.mounted = heightAt(me.up) > 0 ? filmMount : '';
        if (me.mounted) game[me.mounted] = Object.assign(game[me.mounted] || { up: new THREE.Vector3(), way: new THREE.Vector3() }, me.mounted === 'horse' ? filmSteed : { kind: me.mounted });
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
        if (filmFerry === 'plane') {
          const port = homes.list.find((item) => item.mine && planesIn(item));
          if (!me.ferry?.air) me.air = heightAt(me.up) || RADIUS;
          me.air += (airOver(me.up) + 3 * BODY - me.air) * follow(3, seconds);
          me.ground = me.air;
          me.ferry = { air: true, kind: port ? airports.kindOf(port) : 'twin', land: game.home, up: me.up, way: me.forward, high: me.air, pitch: 0, lean: 0, k: 1, s: 100, lane: { long: 1000 } };
          Object.assign(me, { sailing: false, pace: 0 });
          return;
        }
        me.ferry = filmFerry && !heightAt(me.up) ? { up: me.up, way: me.forward, k: 1, s: 100, lane: { long: 1000 } } : null;
        if (me.ferry) {
          me.ground = harbors.floorOf(me.up) + HARBOR.deck * bigger();
          Object.assign(me, { sailing: false, pace: 0 });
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
    // 되감는 동안 지구를 바꿔가며 보여줬으므로, 시작할 때 챙겨둔 것으로 되돌린다.
    onStay() {
      closeStory();
      begin(kept.home, { ...kept, ended: true });
      tell('여기서부터는 덤이에요. 하고 싶은 것만 하면서 살아요');
    },
    onLeave: (item) => ask('', item),
  });
  // 살던 인생을 비우고, 고른 건물을 다음 지구에 유적으로 남긴다.
  function rebirth(item) {
    closeStory();
    const relic = item && offCrag({ kind: item.kind, up: item.up.toArray(), way: item.way.toArray(), home: item.home, by: story.name, tier: item.tier || 0, ...(item.style && { style: item.style }) });
    leave();
    if (!relic) return;
    const list = [...oldRelics(), relic].slice(-RELICS);
    mountains.fit(list.map(clearingOf));
    addRelic(relic);
    writeRelics(list);
    openTitle();
  }
  // 80살이 되면 짧은 이야기를 읽고, 살아온 인생을 되감아 보고, 그다음에 더 살지 다시 태어날지 고른다.
  function growOld() {
    const first = town.mates().reduce((best, { folk }) => (best && best.at <= folk.at ? best : folk), null); // 가장 먼저 이사 온 이웃
    $('duskFolk').textContent = first
      ? `${VILLAGES[first.from].name}에서 온 ${first.name}${subjectOf(first.name)} 슬며시 망치를 가져가며 말해요. "앉아서 쉬세요. 나머지는 저희가 할게요."`
      : '마을 사람들이 모닥불 곁에 자리를 하나 비워뒀어요. "앉아서 쉬세요. 먼 길 오셨잖아요."';
    held.clear();
    $('dusk').showModal();
    sound.play('bell', { loud: 0.5, pitch: 0.7 });
  }
  $('dusk').addEventListener('close', () => look());
  let kept = null; // 되감기가 끝나면 이어서 살 인생. 저장과 같은 모양이다.
  function look() {
    while (wrecks.length) homes.sink(wrecks.pop().item, 0);
    stopWork();
    stopCraft();
    stopPlan();
    pack.close();
    endTalk();
    quests.close();
    lore.close();
    wardrobe.close();
    openMenu(false);
    endPeek();
    leaveDeck();
    if (me.fall) finishFall();
    held.clear();
    me.flag = null;
    me.dance = null;
    leaveFish();
    stopEat();
    me.sleep = null;
    me.plate = null;
    cam.show = null;
    filmPeaks = [...game.peaks];
    me.goal = null;
    me.target = null;
    me.eyed = null;
    me.show = null;
    step(1);
    kept = JSON.parse(JSON.stringify(packLife()));
    save();
    filmRide = game.boat?.kind || 'raft';
    filmFerry = '';
    filmSky = me.flying ? game.sky.kind : '';
    filmMount = me.mounted;
    me.under = null;
    tunnels.shut();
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
  // 폰은 다른 앱을 쓰는 동안 말없이 창을 닫아버리기도 한다.
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  /* 걷기 */
  const [ahead, axis, push, wish] = Array.from({ length: 4 }, () => new THREE.Vector3());
  // 얼마나 다가서야 손이 닿는지, 얼마나 가까이는 못 가는지
  const girth = ({ kind, size }) => size * ({ mountain: 0.8, rock: 0.55, spring: 0.78, boat: 1.3, sky: 0.9, house: 1, folk: 0.2, mate: 0.2, iron: 0.6, steed: 0.9, leashed: 0.5, work: 1, guest: 1 }[kind] ?? BEASTS[kind]?.girth ?? 0.08);
  const reachOf = (node) => girth(node) + BODY * 0.42;
  const wallOf = (node) => node.slim ?? girth(node); // 걸을 때 부딪히는 크기

  // 세워둔 자동차와 포크레인. 타고 있거나 배에 싣거나 차고에 넣은 것은 뺀다.
  const parkedCars = () => LAND.filter((id) => RIDES[id].heavy && me.mounted !== id && game[id] && !game[id].aboard && !stowed(id)).map((id) => game[id]);
  // 세워둔 열기구나 헬리콥터, 자동차를 비켜 간다. room: 이만큼(사람 키의 몇 배)보다 가까이 가지 않는다.
  function roundRides(up, room) {
    [game.sky, ...parkedCars()].forEach((ride) => {
      if (!ride || up.distanceTo(ride.up) * RADIUS >= room * BODY) return;
      push.subVectors(up, ride.up);
      if (!push.lengthSq()) push.copy(ride.way);
      up.copy(ride.up).addScaledVector(push.normalize(), (room * BODY) / RADIUS).normalize();
    });
  }
  // 산과 이름난 숲에서 더 못 가는 까닭
  const BARS = {
    shut: () => '동물이 터널에서 나오고 있어요',
    wood: () => '나무가 빽빽해서 못 들어가요. 나무꾼 집이 베어낸 데부터 길이 나요',
    closed: () => mountains.at(ahead)?.m.look.closed || '이 산에는 오르지 않아요',
    cold: () => '너무 추워서 더 못 올라가요. 털옷을 만들면 갈 수 있어요',
    ice: () => '얼음벽이에요. 쇠곡괭이가 있으면 찍으면서 올라가요',
    steep: () => '너무 가팔라요. 밧줄이 있으면 타고 올라갈 수 있어요',
    mount: () => `${mountName(me.mounted)}${topicOf(mountName(me.mounted))} 여기까지만 올라가요. 내려서 걸어가요`,
  };
  // 산비탈의 그 자리에 못 가면 BARS의 이름, 갈 수 있으면 ''. tilt: 거기까지의 기울기(오르막이면 양수), trail: 산길 위인지
  function barAt(up, tilt, trail) {
    if (!me.under && (mountains.covered(up) || sunkAt(up))) return 'shut'; // 방금 나온 터널의 산이나 바다가 아직 열려 있다.
    if (nature.woodAt(up) && !nature.woodAt(me.up)) return 'wood'; // 어쩌다 숲속에 있으면 나올 수 있게 둔다.
    const there = mountains.at(up);
    if (!there || there.rise < 0.3) return '';
    const { cold = 9, ice = 9, closed } = there.m.look;
    if (closed && tilt > 0) return 'closed';
    if (tilt > 0 && there.k > cold && !game.tools.coat && !perked('climb')) return 'cold';
    if (tilt > 0 && there.k > ice && !game.tools.ironpick) return 'ice';
    const most = (trail && !RIDES[me.mounted]?.heavy && Infinity) || (me.mounted && (RIDES[me.mounted]?.hill ?? CLIMB.horse)) || (game.tools.rope ? Infinity : CLIMB.bare);
    if (mountains.steepAt(up) < most || (tilt <= 0 && mountains.steepAt(me.up) > most)) return ''; // 벌써 가파른 데 있으면 내려가게는 해준다.
    return me.mounted ? 'mount' : 'steep';
  }
  // 비탈에서는 느려진다. 걷는 빠르기의 몇 배인지
  const paceOn = (tilt) => (tilt > 0 ? Math.min(Math.min(1 / (1 + CLIMB.slow * tilt), CLIMB.rise / tilt) * (perked('climb') ? PERKS.climb.times : 1), 1) : Math.min(1 / (1 - 0.35 * tilt), (2 * CLIMB.rise) / Math.max(-tilt, 0.1)));
  // 이름난 숲의 어귀에서 near에 가까운 빈 땅. 같은 값이면 내 쪽이다.
  function skirtOf(name, near, free = (spot) => heightAt(spot) > 0) {
    const { up, wide } = FIELDS.wood.spots.find((spot) => spot.name === name);
    const line = flatten(new THREE.Vector3(0, 1, 0.01), up);
    let [best, least] = [near, Infinity];
    for (let i = 0; i < 32; i += 1) {
      for (let far = 0.5; far < wide + 4; far += 0.4) {
        const spot = beside(new THREE.Vector3(), up, line, i * 0.1963, far * BODY);
        const sum = spot.distanceTo(near) + spot.distanceTo(me.up);
        if (sum < least && !nature.woodAt(spot) && free(spot)) [best, least] = [spot, sum];
      }
    }
    return best;
  }
  // 산이나 이름난 숲에 있으면 산기슭과 숲 어귀로 옮긴다.
  function toFoot(up) {
    const wood = nature.woodAt(up);
    if (wood) up.copy(skirtOf(wood, up));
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
  /* 포크레인. 타고 지나가면 앞의 나무와 바위가 밀리고, 단추를 누르면 한 바퀴 돌며 둘레를 싹 민다. 심은 나무와 철광맥, 이름난 숲은 건드리지 않는다. */
  const digs = () => RIDES[me.mounted]?.digs || 0; // 얼마나 멀리까지 미는지. 포크레인을 타고 있지 않으면 0
  const plows = () => digs() || (RIDES[me.mounted]?.lays && me.pave && !me.pave.lift); // 지나가면서 앞의 것을 미는지. 길 까는 차는 까는 동안에만 민다.
  const plowable = (node) => !node.planted && !node.gone && !node.wood && (TREE_KINDS.includes(node.kind) || node.kind === 'rock');
  function plow(node) {
    const { item, amount } = gatherOf(node);
    nature.remove(node);
    note('cut', { id: node.id });
    chips.burst(node, me.up, item);
    sound.play(item === 'stone' ? 'crumble' : 'crack', { up: node.up, loud: 0.5, pitch: 1.2 });
    const n = Math.min(amount[0] + Math.round(scatter(node.id + 0.77) * (amount[1] - amount[0])) + 1, store.free(item));
    store.put(item, n);
    me.scoop ||= { got: {}, full: false };
    me.scoop.got[item] = (me.scoop.got[item] || 0) + n;
    me.scoop.full ||= !n;
    me.scoop.left = 0.5;
  }
  function startDig() {
    const [side, list] = [axis.crossVectors(me.up, me.forward).normalize().clone(), []];
    nature.around(me.up, digs() * BODY, (node) => {
      if (!plowable(node)) return;
      push.subVectors(node.up, me.up);
      list.push({ node, k: ((Math.atan2(push.dot(side), push.dot(me.forward)) / (Math.PI * 2)) + 1) % 1 });
    });
    if (list.length) Object.assign(me, { goal: null, eyed: null, roll: 0, dig: { time: 0, list } });
  }
  // 팔이 지나간 쪽부터 밀린다. 민 것은 조금 모았다가 한꺼번에 알려준다.
  function dig(seconds) {
    if (me.dig && !digs()) me.dig = null;
    if (me.dig) {
      me.dig.time += seconds;
      game.months += seconds / LIFE.monthSeconds;
      const k = clamp01(me.dig.time / LIFE.dig);
      const swept = ease(0.1, 0.9, k);
      me.dig.list = me.dig.list.filter(({ node, k: at }) => {
        if (at > swept) return true;
        if (!node.gone) plow(node);
        return false;
      });
      if (k === 1) me.dig = null;
    }
    const { scoop } = me;
    if (!scoop || me.dig) return;
    scoop.left -= seconds;
    if (scoop.left > 0) return;
    me.scoop = null;
    const words = Object.entries(scoop.got).filter(([, n]) => n).map(([item, n]) => `${ITEMS[item].name} +${n}`).join(', ');
    if (words) pop(words, me.up);
    if (scoop.full) tell('가방이 꽉 차서 나머지는 못 담았어요');
    showBag();
    save();
  }
  // way 쪽으로 far만큼 걷는다. 바다나 가파른 산이면 옆으로 비켜 가고, 걸은 거리를 돌려준다.
  function walk(way, far) {
    if (!me.under) {
      const angle = far / RADIUS;
      ahead.copy(me.up).multiplyScalar(Math.cos(angle)).addScaledVector(way, Math.sin(angle)).normalize();
      const tunnel = tunnels.list.length && tunnels.gate(me.up, ahead);
      if (tunnel) goIn(tunnel);
    }
    if (me.under) return bore(way, far);
    if (me.atop) return stroll(way, far);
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
          if (!wallOf(node)) return; // 헬기장과 터널의 문은 막지 않는다.
          const room = wallOf(node) + BODY * (RIDES[me.mounted]?.room ?? 0.16);
          if (distance >= room) return;
          if (plows() && plowable(node)) {
            plow(node);
            return;
          }
          push.subVectors(ahead, node.up).normalize();
          ahead.copy(node.up).addScaledVector(push, room / RADIUS).normalize();
        });
        roundRides(ahead, 0.85);
        if (heightAt(ahead) && (!shutAt(ahead) || shutAt(me.up))) {
          const moved = ahead.distanceTo(me.up) * RADIUS;
          me.up.copy(ahead);
          me.veer = turns[i];
          return moved;
        }
      }
    }
    return 0;
  }
  // 돌아가는 길을 찾는다(paths.js). 나무는 가늘어서 그냥 비켜 가고, 건물과 바위, 바다, 못 오르는 비탈을 돌아간다.
  // 명소의 벽이나 지붕에 막힌 자리인지. 말과 자동차는 계단을 오르지 않는다. 이미 막힌 데 서 있으면(막 다 지었을 때) 나갈 수 있게 둔다.
  function shutAt(up) {
    const hall = halls.at(up);
    return Boolean(hall && (hall.shut || (me.mounted && hall.high > HALLS.ride)));
  }
  const paths = buildPaths({
    radius: RADIUS,
    dry: (up) => heightAt(up) > 0 && !shutAt(up) && !barAt(up, 0.5, mountains.onTrail(up)),
    fine: (up) => halls.near(up),
    rise: (up) => halls.at(up)?.high || 0,
    step: HALLS.step + 0.05,
    walls(up, far, visit) {
      nature.around(up, far, (node) => { if (!TREE_KINDS.includes(node.kind) && node.kind !== 'mountain' && wallOf(node) && !(plows() && plowable(node))) visit(node.up, wallOf(node)); });
      [game.sky, ...parkedCars()].forEach((ride) => { if (ride && ride.up.distanceTo(up) * RADIUS < far) visit(ride.up, 0.85 * BODY); });
    },
  });
  // 그 자리가 건물이나 바위에 막혀 있으면 거기서 가장 가까운 빈 땅. 건물을 눌렀을 때 그 벽의 발치로 걸어가는 데 쓴다.
  function openSpot(up) {
    if (!heightAt(up)) return up;
    const walls = [];
    nature.around(up, 0.012, (node) => { if (!TREE_KINDS.includes(node.kind) && node.kind !== 'mountain' && wallOf(node) && !(plows() && plowable(node))) walls.push(node); });
    const free = (spot) => heightAt(spot) > 0 && !shutAt(spot) && !nature.woodAt(spot) && walls.every((node) => node.up.distanceTo(spot) * RADIUS > wallOf(node) + 0.2 * BODY);
    if (free(up)) return up;
    const line = flatten(new THREE.Vector3(0, 1, 0.01), up);
    for (let far = 0.25; far < 8; far += 0.25) {
      // 같은 거리면 내 쪽에 가까운 자리
      const spots = Array.from({ length: 16 }, (_, i) => beside(new THREE.Vector3(), up, line, i * 0.3927, far * BODY)).filter(free);
      if (spots.length) return nearestOf(spots.map((spot) => ({ up: spot }))).up;
    }
    const wood = nature.woodAt(up); // 큰 숲의 한가운데
    return wood ? skirtOf(wood, up, free) : up;
  }
  // goal까지 가는 동안 지금 향할 자리. 곧장 갈 수 있으면 goal이고, 막혔으면 돌아가는 길(goal.path)의 다음 자리다. 터널로 질러갈 수 있으면 그리로 간다.
  function wayTo(goal) {
    const { up, node } = goal;
    if (me.atop) return wallWay(up);
    const reach = (node ? reachOf(node) : goal.stop || 0.15 * BODY) / BODY;
    const bored = throughTunnel(goal);
    if (bored) return bored;
    while (goal.path?.length && goal.path[0].distanceTo(me.up) * RADIUS < BODY * (RIDES[me.mounted] ? 0.5 : 0.3)) goal.path.shift();
    if (!goal.set && clock >= (goal.look || 0)) {
      goal.look = clock + PATHS.again;
      const old = goal.path?.length && goal.aim.distanceTo(up) * RADIUS < BODY * 1.5; // 동물처럼 자리를 옮기는 것이면 다시 찾는다.
      if (paths.clear(me.up, up, reach)) goal.path = null;
      else if (!old || !paths.clear(me.up, goal.path[0], 0.1)) Object.assign(goal, { path: paths.find(me.up, up, reach), aim: up.clone() });
    }
    return goal.path?.[0] || up;
  }
  // goal까지 걸어야 할 거리
  function leftTo({ up, path, via }) {
    if (via) {
      const { lane } = via.tunnel;
      const { s } = lane.local(me.up);
      const rest = me.under ? (via.end ? s : lane.length - s) * BODY : ((via.near && Math.max(via.end ? s - lane.length : -s, 0) * BODY) || (via.front ? leftTo(via.front) : 0)) + lane.length * BODY;
      return rest + (via.end ? lane.a : lane.b).distanceTo(up) * RADIUS;
    }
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
    const { via } = me.goal;
    const path = via ? me.under || via.front?.path || via : me.goal.path;
    if (me.heading !== me.goal) Object.assign(me, { heading: me.goal, along: path, best: Infinity, stuck: 0, low: high, high });
    // 돌아가는 길이 바뀌면 남은 거리도 달라지니 거기서부터 다시 잰다.
    if (me.along !== path) Object.assign(me, { along: path, best: left });
    // 절벽에서는 거의 제자리에서 오르내리니 높이가 달라지는 것도 나아가는 것으로 친다.
    const climbed = !riding() && (high > me.high + BODY * 0.15 || high < me.low - BODY * 0.15);
    if (climbed) Object.assign(me, { low: Math.min(me.low, high), high: Math.max(me.high, high) });
    if (left < me.best - BODY * 0.04) Object.assign(me, { best: left, stuck: 0 });
    else if (climbed) me.stuck = 0;
    else me.stuck += seconds;
  }
  function move(seconds) {
    if (me.hop || me.flag || me.dig || me.dance) return 0;
    if (me.lookout) {
      if (held.size) leaveDeck();
      return 0;
    }
    if (me.sleep) {
      if (held.size) wakeUp();
      return 0;
    }
    if (me.fit) {
      face(me.fit.way, seconds);
      return 0;
    }
    if (me.atop && (me.mounted || riding() || me.under || !wall.topAt(me.up))) me.atop = false;
    if (me.atop && me.goal && !me.goal.wall) {
      leaveWall(me.goal.up); // 땅에 볼일이 있으면 내려가서 마저 간다.
      return 0;
    }
    const steer = [0, 0];
    held.forEach((code) => KEYS[code].forEach((n, i) => { steer[i] += n; }));
    wish.set(0, 0, 0);
    if (steer[0] || steer[1]) {
      me.goal = null;
      me.eyed = null;
      me.landing = null;
      stopWork();
      stopCraft();
      if (me.plan?.fixed) stopPlan(); // 터를 보다가 걸으면 다시 나를 본다.
      else if (me.plan) me.plan.pinned = false; // 걸어 다니면 모형이 다시 내 앞으로 온다.
      wish.copy(cam.north).multiplyScalar(steer[0]).addScaledVector(axis.crossVectors(cam.north, me.up), steer[1]).normalize();
    } else if (me.goal) {
      const { up, node, then, how } = me.goal;
      const left = me.up.distanceTo(up) * RADIUS;
      if (node?.gone) me.goal = null;
      else if (me.flying) {
        // 누른 자리 위까지 날아간다. 나무나 사람을 눌렀으면 가까이 내려서 걸어간다.
        if (left > BODY * (node ? 3 : 0.8)) flatten(wish.copy(up), me.up);
        else {
          const { goal } = me;
          me.goal = null;
          if (node || goal.land) startLanding(node ? goal : null);
        }
      } else if (node?.kind === 'steed' && left < BODY * (RIDES[node.ride]?.heavy ? 2 : 1.5)) mount(node.ride);
      else if (node?.kind === 'boat' && left < Math.max(BODY * 2.4, reachOf(node))) board();
      else if (node?.kind === 'sky' && left < BODY * 2) boardSky();
      else if (node?.kind === 'folk' && left < BODY * 1.4) openTalk(node);
      else if (node?.kind === 'mate' && left < BODY * 1.4) chat(node);
      else if (node?.kind === 'work' && left <= reachOf(node)) useWork(node.place, me.goal.inside);
      else if (node?.kind === 'summit' && left < BODY * 0.9) plantFlag(node.peak);
      else if (me.sailing) {
        if (left < BODY) me.goal = null;
        else flatten(wish.copy(up), me.up);
      } else if (left <= (node ? reachOf(node) : me.goal.stop || BODY * (RIDES[me.mounted] ? 0.45 : 0.15))) {
        me.goal = null;
        if (node) startWork(node, how);
        else then?.();
      } else flatten(wish.copy(wayTo(me.goal)), me.up);
    }
    if (me.flying) return fly(seconds);
    if (me.sailing) return sail(seconds);
    const ride = RIDES[me.mounted]; // 자동차를 타고 있으면
    if (me.hop || me.flag || (!wish.lengthSq() && !(ride && me.roll > 0.02))) return 0;
    if (!ride) face(wish, seconds);
    const left = me.goal ? Math.max(me.up.distanceTo(me.goal.up) * RADIUS - (me.goal.stop || 0) * 0.97, 0) : Infinity;
    // 깔아둔 길 위에서는 빨라진다. 까는 동안에는 그대로 걷는다.
    const way = WAYS[me.under || me.atop ? 'path' : !me.pave && roads.under(me.up)]; // 터널 바닥에도 돌이 깔려 있다.
    const quick = ((ride && (way?.wheel ? ride.paved * way.wheel : 1)) || (me.mounted ? way?.ride : way?.walk) || 1) * (me.mounted && town.blessed('ride') ? WONDER.ride : 1) * (!me.mounted && perked('swift') ? PERKS.swift.times : 1);
    me.brisk += (quick - me.brisk) * follow(7, seconds);
    const moved = ride ? drive(ride, seconds, left) : walk(wish, Math.min((me.mounted ? HORSE.speed * swiftOf(game.horse) * BODY : LIFE.speed) * me.brisk * seconds, left));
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
      tellSea();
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
    } else if (me.goal && me.stuck > (me.goal.node?.beast ? 3 : ride ? 1.5 : 0.7)) {
      const sea = !heightAt(me.goal.up);
      if (sea) tellSea();
      else if (me.bar) tell(me.barred);
      else if (left > BODY * 3) tell('이쪽으로는 더 갈 수 없어요');
      me.goal = null;
    }
    return moved;
  }

  // 자동차를 몬다. 바퀴라서 서서히 빨라지고 둥글게 돌고, 크게 꺾거나 다 와서는 늦춘다. left: 가는 곳까지 남은 거리
  function drive(ride, seconds, left) {
    const want = wish.lengthSq() > 0;
    const angle = want ? Math.atan2(axis.crossVectors(me.forward, wish).dot(me.up), me.forward.dot(wish)) : 0;
    const most = ride.speed * me.brisk;
    const corner = me.goal?.path?.[0]; // 돌아가는 길의 다음 모퉁이
    const near = (corner ? corner.distanceTo(me.up) * RADIUS : left) / BODY;
    const pace = want ? Math.min(Math.min(Math.max(1.15 - Math.abs(angle) * 0.7, 0.28), 1), (near * 2.4 + (corner ? 3 : 1)) / most) : 0;
    me.roll += (pace - me.roll) * follow(pace > me.roll ? ride.start : ride.stop, seconds);
    me.lean += (Math.min(Math.max(angle * 1.6, -1), 1) - me.lean) * follow(7, seconds);
    const bend = angle * follow((ride.turn + 2 / (near + 0.5)) * Math.min(0.35 + me.roll * 2.5, 1), seconds);
    let far = Math.min(most * me.roll * seconds * BODY, left);
    const steps = Math.max(Math.ceil(far / (0.25 * BODY)), 1); // 빠를수록 잘게 나눠 가야 나무를 뚫고 지나가지 않는다.
    far /= steps;
    let moved = 0;
    for (let i = 0; i < steps; i += 1) {
      me.forward.applyAxisAngle(me.up, bend / steps);
      flatten(me.forward, me.up);
      me.veer = 0;
      moved += walk(me.forward, far);
      if (me.veer) me.forward.applyAxisAngle(me.up, me.veer * follow(9, seconds / steps)); // 바다나 비탈에 막히면 비킨 쪽으로 머리를 돌린다.
    }
    flatten(me.forward, me.up);
    if (moved < far * steps * 0.3) me.roll *= Math.exp(-5 * seconds);
    // 흙길에서는 뒤에 먼지가 인다.
    const dusty = ride.speed > 10 && me.roll > 0.5 && me.brisk < 1.05 && !reducedMotion && cam.away < LIFE.close;
    if (dusty && Math.floor(clock * 5) !== Math.floor((clock - seconds) * 5)) chips.burst({ up: beside(new THREE.Vector3(), me.up, me.forward, Math.PI + (scatter(clock) - 0.5) * 0.9, 1.2 * BODY) }, me.up, 'dust');
    return moved;
  }

  /* 터널. 모양과 자리 셈은 tunnels.js에 있다. 들어가 있으면 me.under가 그 터널이고, 지나는 산들이 열려서 땅 높이로 다닌다. */
  function goIn(tunnel, now = false) {
    me.under = tunnel;
    tunnels.open(tunnel, now || reducedMotion);
    beasts.list.filter(({ up }) => mountains.covered(up)).forEach((beast) => { beast.gone = true; }); // 산비탈에 있던 들짐승은 보이지 않게 치운다.
    if (me.pave) me.pave.road = null; // 터널은 그대로 길이라서 깔지 않는다.
    late = 0;
  }
  let late = 0; // 나온 다음 동물을 기다린 시간(초)
  // 통로를 걷는다. 벽에 닿으면 벽을 따라 미끄러지고, 끝까지 가면 밖으로 나온다.
  function bore(way, far) {
    const { lane } = me.under;
    const angle = far / RADIUS;
    ahead.copy(me.up).multiplyScalar(Math.cos(angle)).addScaledVector(way, Math.sin(angle)).normalize();
    const { s, t } = lane.local(ahead);
    const room = TUNNEL.half - (RIDES[me.mounted]?.room ?? 0.12) - 0.16;
    const side = Math.min(Math.max(t, -room), room);
    lane.spot(ahead, s, side);
    const moved = ahead.distanceTo(me.up) * RADIUS;
    me.bar = '';
    // 벽에 닿으면 머리를 통로 쪽으로 돌린다.
    if (side !== t) {
      lane.way(push, s);
      if (push.dot(way) < 0) push.negate();
      me.veer = Math.atan2(axis.crossVectors(way, push).dot(me.up), way.dot(push));
    }
    me.up.copy(ahead);
    if (s < -0.1 || s > lane.length + 0.1) {
      me.under = null;
      if (me.pave) Object.assign(me.pave, { last: me.up.clone(), prev: null });
    }
    return moved;
  }
  const trailing = () => game.herd.filter((beast) => !beast.aboard);
  // 나왔으면 따라오던 동물까지 나온 다음 산을 덮는다. 너무 늦으면 문 앞으로 데려온다.
  function mindTunnel(seconds) {
    tunnels.sync();
    tunnels.glide(seconds);
    const tunnel = tunnels.opened();
    if (!tunnel || me.under) return;
    const { lane } = tunnel;
    late += seconds;
    const inside = trailing().filter(({ up }) => {
      const { s, t } = lane.local(up);
      return s > 0 && s < lane.length && Math.abs(t) < 6;
    });
    if (inside.length && late < 4) return;
    const { s } = lane.local(me.up);
    inside.forEach(({ up }, i) => lane.spot(up, s < lane.length / 2 ? -0.8 : lane.length + 0.8, (i - 1) * 0.6));
    tunnels.close();
  }
  // 터널을 드나들 때 따라오는 동물이 문으로 지나가게 이끈다. goal: 앞선 것의 자리
  const guideSpot = new THREE.Vector3();
  function guide({ up }, goal) {
    const tunnel = tunnels.opened();
    if (!tunnel) return goal;
    const { lane } = tunnel;
    const [mine, its] = [lane.local(up), lane.local(goal)];
    const within = (s) => s > 0 && s < lane.length;
    if (!within(its.s) || within(mine.s) || Math.abs(mine.t) < 0.6) return goal;
    return lane.spot(guideSpot, mine.s <= 0 ? Math.min(its.s, 2.4) : Math.max(its.s, lane.length - 2.4));
  }
  // 터널 속의 동물이 벽을 뚫지 않게 통로 안으로 밀어 넣는다.
  function squeeze({ up }, seconds) {
    const { lane } = tunnels.opened();
    const { s, t } = lane.local(up);
    const most = TUNNEL.half - 0.35;
    if (s > 0 && s < lane.length && Math.abs(t) > most && Math.abs(t) < 8) lane.spot(up, s, mix(t, Math.sign(t) * most, follow(12, seconds)));
  }
  // 터널로 지나가려면 지금 향할 자리. 터널로 가지 않으면 null
  function throughTunnel(goal) {
    const { up } = goal;
    if (me.under && !goal.via) {
      const { lane } = me.under;
      const { s } = lane.local(up);
      if (s > 0 && s < lane.length) return null; // 통로 안의 자리
      goal.via = { tunnel: me.under, end: s <= 0 ? 1 : 0, went: true };
    }
    if (!goal.via && !goal.passed && !me.pave && tunnels.list.length && clock >= (goal.look || 0)) goal.via = shortcut(up);
    if (!goal.via) return null;
    const { tunnel, end } = goal.via; // end: 어느 문으로 들어가는지
    const { lane } = tunnel;
    const at = (far) => lane.spot(new THREE.Vector3(), end ? lane.length - far : far); // 들어가는 문에서 잰 자리
    if (me.under === tunnel) {
      goal.via.went = true;
      return at(lane.length + 1);
    }
    if (goal.via.went || !tunnels.list.includes(tunnel)) {
      Object.assign(goal, { via: null, passed: true, path: null, look: 0 });
      return null;
    }
    const wide = RIDES[me.mounted]?.heavy ? 2.6 : me.mounted ? 1.6 : 0.9; // 바퀴는 조금 앞에서부터 곧게 들어간다.
    const front = goal.via.front ||= { up: at(-wide), node: null, passed: true };
    const { s, t } = lane.local(me.up);
    const before = end ? s - lane.length : -s;
    if (goal.via.near || front.up.distanceTo(me.up) * RADIUS < 0.7 * BODY || (before < wide && before > -0.3 && Math.abs(t) < 0.7)) {
      goal.via.near = before < wide + 2;
      return at(1.6);
    }
    return wayTo(front);
  }
  // 곧장 갈 때 바다에 빠지는 몫(0~1)
  function wetOn(from, to) {
    const steps = Math.min(Math.ceil((from.distanceTo(to) * RADIUS) / BODY / 1.2), 120);
    let wet = 0;
    for (let i = 1; i < steps; i += 1) if (!heightAt(probe.lerpVectors(from, to, i / steps).normalize())) wet += 1;
    return wet * from.distanceTo(to) / Math.max(steps, 1);
  }
  // 산을 넘거나 돌아가는 것보다 터널이 가까우면 { tunnel, end }
  function shortcut(up) {
    const far = farFrom({ up }) / BODY;
    if (far < 6) return null;
    const steps = Math.min(Math.ceil(far / 1.2), 120);
    let climb = 0;
    // 바다 건너편이면 바다 밑 터널을 찾는다. 들어가기 전과 나온 다음에는 바다가 없어야 한다.
    if (tunnels.list.some(({ sea }) => sea)) {
      const wet = wetOn(me.up, up);
      const best = wet ? tunnels.short(me.up, up, far * 4, true) : null;
      if (best) {
        const [door, leave] = [best.tunnel.doors[best.end], best.tunnel.doors[1 - best.end]];
        if (wetOn(me.up, door.up) + wetOn(leave.up, up) < wet * 0.7) return best;
      }
    }
    for (let i = 1; i < steps; i += 1) if (mountains.at(probe.lerpVectors(me.up, up, i / steps).normalize())?.rise > 0.3) climb += 1;
    return climb ? tunnels.short(me.up, up, far * (1 + (climb / steps) * (TUNNEL.climb - 1))) : null;
  }
  const gateNode = { kind: 'gate', up: null, size: BODY, door: null };
  // 그 문으로 들어가서 반대쪽으로 나간다.
  function passTunnel(door) {
    const tunnel = tunnels.list.find(({ doors }) => doors.includes(door));
    if (!tunnel) return;
    const end = tunnel.doors.indexOf(door);
    const { lane } = tunnel;
    me.goal = { up: lane.spot(new THREE.Vector3(), end ? -2 : lane.length + 2), node: null, via: { tunnel, end } };
    me.stuck = 0;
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
    sound.play('flap');
    sound.cheer();
    me.show = { id: '', left: 2 };
    chips.burst({ up }, me.up, 'leaf');
    pop(`${peak.look.name} ${peak.look.tall.toLocaleString('ko-KR')}m`, up);
    tell(`${peak.look.name} 꼭대기에 깃발을 꽂았어요${first('flag') ? `. 이웃들이 힘을 얻어 재료를 ${Math.round(TOWN.flag * 100 * game.peaks.length)}% 더 모아요` : ''}`);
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

  /* 축제에서 함께 춤추기. 언제 어디서 열리는지는 feasts.js가 정한다. */
  // 축제 마당을 차릴 만큼 비고 평평한 땅인지. strict: 길이 지나가는 데도 안 되는지
  function feastRoom(up, strict) {
    const line = flatten(new THREE.Vector3(0, 1, 0.01), up);
    const dry = Array.from({ length: 18 }, (_, i) => beside(new THREE.Vector3(), up, line, i * 0.524, (i < 12 ? 4.7 : 2.4) * BODY)).every((spot) => heightAt(spot) > 0 && !onSlope(spot));
    if (!dry || onSlope(up) || sights.plotBy(up, 4.6) || canals.keeps(up, 3.6) || (strict && roads.near(up, 3.4 * BODY))) return false;
    if (homes.list.some((item) => item.up.distanceTo(up) * RADIUS < (HOME_SIZE[item.kind].size + 3.4) * BODY)) return false;
    if (homes.fieldsNow().some((field) => overPatch(field, up, 3.6))) return false;
    let wild = 0;
    nature.around(up, 3.6 * BODY, ({ gone, id, kind }) => { if (!gone && id !== undefined && kind !== 'mountain') wild += 1; });
    return !wild;
  }
  // 상인이 좌판을 펴거나 등불이 설 만한 빈 땅인지. room: 둘레로 이만큼(키) 비어 있어야 한다. 0이면 걸어서 지나갈 수 있기만 하면 된다.
  function bareAt(up, room) {
    if (!heightAt(up) || onSlope(up)) return false;
    if (!room) return openSpot(up) === up;
    const line = flatten(new THREE.Vector3(0, 1, 0.01), up);
    for (let i = 0; i < 10; i += 1) {
      const spot = beside(new THREE.Vector3(), up, line, i * 0.628, (room + 0.4) * BODY);
      if (!heightAt(spot) || onSlope(spot)) return false;
    }
    if (sights.plotBy(up, room) || canals.keeps(up, room) || roads.near(up, ({ wide }) => wide + room * BODY)) return false;
    if (homes.list.some((item) => item.up.distanceTo(up) * RADIUS < (HOME_SIZE[item.kind].size + room + 0.3) * BODY)) return false;
    if (homes.fieldsNow().some((field) => overPatch(field, up, room))) return false;
    if (MOUNTS.some((id) => farOf(id) < Infinity && game[id].up.distanceTo(up) * RADIUS < (room + 1.6) * BODY)) return false;
    let bare = true;
    nature.around(up, (room + 0.4) * BODY, ({ gone, id, kind }) => { if (!gone && id !== undefined && kind !== 'mountain') bare = false; });
    return bare;
  }
  // 지금 함께 춤출 수 있는 축제. 없으면 null
  function feastHere() {
    const open = feasts.now();
    return open && !me.dance && !me.fish && !me.eat && !me.sleep && !me.flag && !me.hop && !me.dig && !me.plan && !me.pave && !me.craft && !me.under && !me.atop && !riding() && farFrom(open) < FEAST.join * BODY && cam.away < LIFE.reach ? open : null;
  }
  function startDance() {
    const open = feastHere();
    if (!open || story.on) return;
    if (me.mounted) {
      dismount(startDance);
      return;
    }
    stopWork();
    Object.assign(me, { goal: null, eyed: null, show: null });
    const wide = Math.max(cam.goal, FEAST.view * BODY);
    feasts.welcome(me.up);
    me.dance = { feast: open.feast, year: feasts.year(), up: open.up, host: open.host, time: 0, hop: 0, moved: 0, night: 0, back: { goal: cam.goal, pitch: cam.pitchGoal, wide } };
    Object.assign(cam, { goal: wide, pitchGoal: FEAST.low });
  }
  function leaveDance() {
    const { goal, pitch, wide } = me.dance.back;
    if (cam.goal === wide) cam.goal = goal; // 춤추는 동안 직접 고친 것은 그대로 둔다.
    if (cam.pitchGoal === FEAST.low) cam.pitchGoal = pitch;
    me.dance = null;
  }
  function dancing(seconds) {
    const { dance } = me;
    if (!dance) return;
    if (held.size || me.goal || me.plan || me.pave || me.craft || !feasts.now()) {
      if (!me.plan) me.goal = null;
      leaveDance();
      return;
    }
    dance.time += seconds;
    game.months += seconds / LIFE.monthSeconds;
    dance.hop = feasts.slot(spare, wish) * ease(0.6, 1.2, dance.time);
    push.copy(me.up);
    me.up.lerp(spare, follow(dance.time < 1 ? 4 : 13, seconds)).normalize();
    dance.moved = (push.distanceTo(me.up) * RADIUS) / BODY;
    face(flatten(wish, me.up), seconds);
    // 밤의 축제면 춤추는 동안 해가 진다.
    if (dance.feast.night) {
      const high = uniforms.uSun.value.dot(me.up);
      dance.night += ((high > -0.1 ? 1 : 0) - dance.night) * follow(3.5, seconds);
      sunShift += dance.night * FEAST.dusk * mix(0.4, 1, ease(0, 0.4, high)) * seconds; // 해가 높으면 성큼, 노을에서는 천천히
    }
    if (dance.time > FEAST.time) doneDance();
  }
  function doneDance() {
    const { feast: { id, name, home, done, dance: called }, year, host } = me.dance;
    const [learned, fresh] = [!(id in game.feasts), game.feasts[id] !== year];
    leaveDance();
    game.feasts[id] = year;
    if (host) host.joy = game.months + FEAST.after; // 내 마을에서 놀았으면 둘레 일터에 흥이 남는다.
    const gift = COUNTRIES[home].special;
    const n = fresh ? Math.min(FEAST.gift, store.free(gift)) : 0;
    if (n) {
      store.put(gift, n);
      pop(`${ITEMS[gift].name} +${n}`, me.up);
    }
    if (learned) note('feast', { id }, me.up);
    sound.cheer(learned);
    sound.play('claps', { late: 0.2 });
    feasts.cheer();
    chips.burst({ up: me.up }, me.up, 'leaf');
    const thanks = n ? `. ${name} 선물로 ${ITEMS[gift].name} ${n}개를 받았어요` : '';
    tell(`${learned ? done : `${called}${objectOf(called)} 신나게 추었어요`}${thanks}`);
    if (learned) teach('dance', '춤을 하나 배울 때마다 온 마을 이웃들이 콧노래를 부르며 더 모아요. 축제 옷은 내 모습에 걸어뒀어요');
    else if (host) teach('joy', '내 마을에서 축제를 즐기면 둘레 일터에 몇 달 동안 흥이 넘쳐요');
    save();
    pack.refresh();
  }
  // 처음 만난 축제가 무엇인지, 왜 춤을 추는지 한 번만 알려준다.
  function meetFeast() {
    const open = feasts.now();
    if (!open || me.dance || riding() || farFrom(open) > 13 * BODY) return;
    const { seat, name } = open.feast;
    teach('feast', `${open.host ? `${name}${subjectOf(name)} 돌아와서 놀이마당에 이웃들이 모였어요` : `${VILLAGES[seat].name}에서 해마다 이맘때 여는 ${name} 축제예요`}. 곁에서 함께 추면 선물을 주고, 춤을 배울수록 이웃들이 신나서 재료를 더 모아요`);
  }
  function showDance() {
    const text = feastHere() ? `함께 ${feasts.now().feast.dance}` : '';
    if (text === shown.dance) return;
    shown.dance = text;
    $('dance').hidden = !text;
    $('danceVerb').textContent = text;
  }

  /* 낚시와 음식. 무엇이 언제 무는지는 fishing.js, 요리와 기운은 foods.js가 정한다. */
  const fishing = buildFishing({
    scene, mergeGeometries, paint, flock: homes.paint, heightAt, coastAt, tipOf: walker.tip, game, lucky: () => perked('fish'), still: reducedMotion,
    onSound: (name, up, more) => sound.play(name, { up, ...more }),
    onCatch({ breed, item, n, cm, big, record, fresh, ground, spent }) {
      const got = Math.min(n, store.free(item));
      me.fish.full = store.free(item) <= got;
      if (!got) {
        tell('가방에 자리가 없어서 놓아줬어요');
        return;
      }
      store.put(item, got);
      pop(`${(big && '월척! ') || (record && '기록 경신! ') || ''}${breed} ${cm}cm${fresh && breed !== ITEMS[item].name ? `, ${ITEMS[item].name}` : ''} +${got}`, me.up);
      if (big) sound.cheer();
      else sound.play('gain');
      if (fresh) note('fish', { id: breed, cm }, me.up);
      if (spent) tell(`${ground.name} 어장이 이제 뜸해요. 잠시 쉬게 두면 다시 모여들어요`);
      else if (fresh) tell(first('caught') ? `${breed}${objectOf(breed)} 처음 낚았어요. 낚시 수첩은 부엌에 걸어둬요` : `${breed}${subjectOf(breed)} 낚시 수첩에 올랐어요`);
      showBag();
      save();
    },
    onMiss(why) {
      if (why === 'late') me.fish.lazy += 1;
      pop({ early: '아직이에요', late: '먹이만 먹고 갔어요', lost: '줄이 툭, 놓쳤어요' }[why], me.up);
    },
    onOdd(kind) {
      const map = kind === 'bottle' && mapNear();
      if (map) {
        game.chance.maps[map] = 0;
        tell('유리병 속에 낡은 지도가 들어 있어요. 의뢰에 끼워뒀어요');
        save();
      } else tell(ODD_WORDS[kind === 'boot' ? 'boot' : 'letter'][Math.floor(Math.random() * ODD_WORDS[kind === 'boot' ? 'boot' : 'letter'].length)]);
      sound.play(kind === 'boot' ? 'thud' : 'page');
    },
  });
  const dishOf = buildDishes(mergeGeometries, paint);
  // 서서 하는 일을 새로 시작할 수 있는지
  const idle = () => !me.hop && !me.flag && !me.dig && !me.dance && !me.fish && !me.eat && !me.sleep && !me.plan && !me.pave && !me.craft && !me.work && !me.fit && !me.ferry && !me.lookout && !cam.show && cam.away < LIFE.reach;
  // 찌를 던질 자리. 물가에 섰을 때와 배 위에서만 있다. 배에서는 뱃전 너머로 던진다. 없으면 null
  function castSpot() {
    if (!game.tools.rod || !idle() || me.flying || me.under || me.atop || me.cling || (!me.sailing && coastAt(me.up) < -FISHING.shore / 16)) return null;
    const turns = me.sailing ? [1.57, -1.57, 1.1, -1.1, 2, -2, 0.5, -0.5] : [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, 3.1];
    for (const turn of turns) {
      const far = (me.sailing ? [rideOf().wide + 1.5] : FISHING.far).find((keys) => afloat(beside(probe, me.up, me.forward, turn, keys * BODY)));
      if (far) return probe.clone();
    }
    return null;
  }
  function startFish() {
    const spot = !story.on && castSpot();
    if (!spot) return;
    if (me.mounted) {
      dismount(startFish);
      return;
    }
    Object.assign(me, { goal: null, eyed: null, show: null, looked: null, pace: Math.min(me.pace, 0.2) });
    const close = Math.min(cam.goal, (me.sailing ? Math.max(FISHING.view, rideOf().view * 0.62) : FISHING.view) * BODY);
    // 나와 찌가 옆으로 나란히 보이게 화면을 돌린다. 덜 돌아도 되는 쪽으로
    flatten(wish.copy(spot), me.up);
    const now = Math.atan2(axis.crossVectors(cam.north, wish).dot(me.up), cam.north.dot(wish));
    // 배에서는 돛에 가리지 않게 배 뒤쪽에서 본다.
    const stern = me.sailing && Math.sign(axis.crossVectors(me.forward, wish).dot(me.up));
    const [swing] = (stern ? [stern] : [1, -1]).map((side) => Math.atan2(Math.sin(now - side * FISHING.side), Math.cos(now - side * FISHING.side))).sort((a, b) => Math.abs(a) - Math.abs(b));
    me.fish = Object.assign(fishing.start(spot), { back: { goal: cam.goal, pitch: cam.pitchGoal }, close, swing, lazy: 0, full: false });
    Object.assign(cam, { goal: close, pitchGoal: FISHING.pitch, swing });
    teach('cast', `찌가 쑥 잠기면 ${matchMedia('(pointer: coarse)').matches ? '화면을 톡 눌러서' : '스페이스를 눌러서'} 낚아채요`);
  }
  function leaveFish() {
    if (!me.fish) return;
    // 화면을 되돌린다. 낚는 동안 직접 고친 것은 그대로 둔다.
    if (cam.goal === me.fish.close) cam.goal = me.fish.back.goal;
    if (cam.pitchGoal === FISHING.pitch) cam.pitchGoal = me.fish.back.pitch;
    if (!me.fish.turned) cam.swing = cam.swing - me.fish.swing;
    me.fish = null;
    fishing.stop();
  }
  function strike() {
    me.fish.lazy = 0;
    fishing.pull(me.fish);
    if (me.fish.stage === 'fight') teach('fight', '월척이에요! 잇달아 눌러서 끌어당겨요');
  }
  function angling(seconds) {
    const { fish } = me;
    if (!fish || !$('pack').hidden) return; // 가방을 보는 동안에는 기다려준다.
    if (held.size || me.goal || me.plan || me.pave || me.craft || me.work || me.hop || me.mounted || fish.lazy >= FISHING.lazy) {
      fish.turned ||= Boolean(held.size); // 걸어가면서 화면이 돌면 어지러우니 그대로 둔다.
      leaveFish();
      return;
    }
    game.months += seconds / LIFE.monthSeconds;
    if (!me.sailing) face(flatten(wish.copy(fish.spot), me.up), seconds);
    if (fishing.step(fish, seconds) && fish.full) {
      leaveFish();
      tell('가방이 꽉 찼어요');
    }
  }
  // 갯벌에서는 낚싯대 없이 조개를 줍는다. 물가에서 가까운 갯벌이 아니면 null
  function clamHere() {
    if (me.mounted || me.atop || coastAt(me.up) < -FISHING.flat / 16) return null;
    const ground = fishAt(me.up, true);
    return ground && fishing.left(ground) > 0 ? { kind: 'clam', ground, up: beside(new THREE.Vector3(), me.up, me.forward, 0, 0.6 * BODY), size: BODY * 0.5, id: Math.floor(clock * 7) } : null;
  }
  // 한 번 주웠다. 한 칸이 찰 때까지 이어서 줍는다.
  function gotClam({ ground }, breed) {
    const [small, large] = BREEDS[breed][1];
    const cm = +mix(small, large, Math.random()).toFixed(1);
    fishing.use(ground, 1);
    if (fishing.keep(breed, cm, ground.name)) {
      note('fish', { id: breed, cm }, me.up);
      tell(`${breed}${objectOf(breed)} 처음 주웠어요`);
    }
    if (fishing.left(ground) <= 0) tell('이 갯벌은 다 뒤졌어요. 잠시 쉬게 두면 다시 자라요');
    else if (game.bag.clam % STACK && store.free('clam')) {
      const next = clamHere();
      if (next) startWork(next);
    }
  }

  // 먹기. 배고픔은 없다. 먹으면 한동안 좋아지기만 한다. place: 음식이 든 곳
  const perked = (name) => COOK.perks && Boolean(game.meal) && perkOf(game.meal.id) === name;
  function eat(item, { things } = { things: game.bag }) {
    if (!canEat(item) || !things[item] || me.eat || me.sleep || me.hop || story.on) return;
    pack.close();
    if (me.mounted) {
      dismount(() => eat(item, { things }));
      return;
    }
    if (me.flying || me.ferry || me.cling) {
      eaten(item, things); // 앉을 데가 없으면 서서 바로 먹는다.
      return;
    }
    stopWork();
    stopCraft();
    stopPlan();
    leaveFish();
    if (me.dance) leaveDance();
    Object.assign(me, { goal: null, eyed: null, show: null, looked: null, eat: { item, things, time: 0 } });
    walker.hold(dishOf(item));
  }
  // 다 먹기 전에 그만두면 음식은 그대로 남는다.
  function stopEat() {
    me.eat = null;
    walker.hold(null);
  }
  function eating(seconds) {
    if (!me.eat) return;
    if (held.size || me.goal || me.plan || me.pave || me.craft || me.work || me.hop || me.mounted) {
      stopEat();
      return;
    }
    const { item, things, time } = me.eat;
    me.eat.time += seconds;
    if (Math.floor(time / 0.62) !== Math.floor(me.eat.time / 0.62)) sound.play('munch', { pitch: 0.9 + 0.2 * Math.random() });
    if (me.eat.time < COOK.eat) return;
    stopEat();
    eaten(item, things);
  }
  function eaten(item, things) {
    things[item] -= 1;
    const tasted = new Set(game.log.filter(({ k }) => k === 'food').map(({ id }) => id));
    const fresh = isDish(item) && !tasted.has(item);
    if (fresh) note('food', { id: item }, me.up);
    pop('잘 먹었습니다', me.up);
    sound.play('gain', { pitch: 0.9 });
    if (COOK.perks) energize(item, tasted.size + (fresh ? 1 : 0), fresh);
    showBag();
    save();
  }
  // 먹은 것의 기운을 얻는다. many: 지금까지 맛본 음식의 가짓수(많을수록 기운이 오래간다), fresh: 방금 처음 맛봤는지
  function energize(item, many, fresh) {
    if (isDish(item)) game.meal = { id: item, left: COOK.meal + COOK.taste * many };
    else if (!game.meal) game.meal = { id: item, left: COOK.snack };
    else game.meal.left = Math.max(game.meal.left, Math.min(game.meal.left + COOK.snack, COOK.meal * 1.5));
    const perk = perkOf(game.meal.id);
    if (first(`perk ${perk}`)) tell(PERKS[perk].word);
    else if (fresh && many > 1) teach('taste', '맛본 음식이 늘수록 기운이 더 오래가요');
  }
  /* 잠자기. 밤에 내 집 곁에서 할 수 있다. 자는 동안 해만 빨리 돌아 아침이 되고, 달은 여느 때처럼 흐른다. */
  const darkAt = (up) => uniforms.uSun.value.dot(up) < -0.05;
  // 밤에 들어가서 잘 집: '보기' 단추가 가리키는 내 집. 없으면 null
  function bedHere() {
    const item = idle() && !riding() && !me.under && !me.atop && darkAt(me.up) && lookedAt();
    return item && item.mine && RECIPES[item.kind].group === 'home' && !item.torn && farFrom(item) < (HOME_SIZE[item.kind].size + LIFE.nigh) * BODY ? item : null;
  }
  // 그 자리에 아침이 올 때까지 해가 얼마나 돌아야 하는지(바퀴). 해가 뜨지 않는 철이면 가장 밝을 때까지
  function tillMorning(up) {
    const high = (turn) => sunBy(turnsNow() + turn, uniforms.uYear.value).dot(up);
    const turns = Array.from({ length: 200 }, (_, i) => i / 200);
    return turns.find((turn) => high(turn) >= 0.16 && high(turn + 0.005) > high(turn)) ?? turns.reduce((a, b) => (high(b) > high(a) ? b : a));
  }
  function lieDown(house) {
    stopWork();
    stopPlan();
    Object.assign(me, { goal: null, eyed: null, show: null, looked: null, sleep: { house, time: 0, from: sunShift, turn: tillMorning(house.up) } });
    sound.play('door', { up: house.up });
  }
  function wakeUp() {
    if (!me.sleep) return;
    const { house, time } = me.sleep;
    me.sleep = null;
    sound.play('door', { up: house.up });
    if (time >= LIFE.sleep) pop('잘 잤다!', me.up);
  }
  function sleeping(seconds) {
    if (!me.sleep) return;
    const { house, time, from, turn } = me.sleep;
    if (me.goal || me.plan || me.pave || me.craft || me.hop || me.fit || me.ferry || cam.peek || talking() || !$('pack').hidden || !homes.list.includes(house)) {
      wakeUp();
      return;
    }
    me.sleep.time += seconds;
    sunShift = from + turn * ease(0.12, 0.94, me.sleep.time / LIFE.sleep);
    if (Math.floor(time / 1.1) !== Math.floor(me.sleep.time / 1.1) && time < LIFE.sleep - 1) pop('쿨쿨…', house.up);
    if (me.sleep.time >= LIFE.sleep) wakeUp();
  }


  // 걷거나 일하는 동안에만 기운이 줄어든다. since: 이번 장면이 시작될 때의 달
  function digest(since, seconds) {
    if (!game.meal || game.months === since || me.craft || me.ferry) return;
    game.meal.left -= seconds;
    if (game.meal.left > 0) return;
    game.meal = null;
    pop('든든하던 기운이 다 했어요', me.up);
    pack.refresh();
  }

  // 낚시하기, 그만 낚기, 방금 만든 음식 먹기는 한 단추(T)다.
  // me.plate: 방금 만든 음식 { id, up 만든 자리 }
  const plateNow = () => (me.plate && farFrom(me.plate) < COOK.near * BODY && game.bag[me.plate.id] > 0 && idle() && !me.goal ? me.plate.id : '');
  function castGo() {
    if (me.fish) leaveFish();
    else if (plateNow()) eat(plateNow());
    else startFish();
  }
  $('cast').addEventListener('click', castGo);
  function showCast() {
    const plate = plateNow();
    const text = (me.fish && '그만 낚기') || (plate && `${ITEMS[plate].name} 먹기`) || (me.cast && idle() && '낚시하기') || '';
    if (text === shown.cast) return;
    shown.cast = text;
    $('cast').hidden = !text;
    $('castVerb').textContent = text;
  }

  /* 만리장성 위 걷기 */
  const wallNode = { kind: 'wall', up: null, size: BODY };
  // 곁의 망루나 관문에서 올라설 자리(처음 관문에서 몇 칸째인지). 올라갈 수 없으면 null
  const stairHere = () => (me.atop || me.mounted || riding() || me.under || me.hop ? null : wall.stairBy(me.up));
  function climbWall() {
    const at = stairHere();
    if (at === null) return;
    if (trailing().length) {
      tell('묶은 동물이 계단 앞에서 버텨요. 풀어주면 혼자 올라갈 수 있어요');
      return;
    }
    me.goal = null;
    const up = wall.spot(new THREE.Vector3(), at);
    hopTo(up, wall.topAt(up), () => { me.atop = true; });
  }
  // 성벽에서 뛰어내린다. toward: 그쪽으로 내린다. 없으면 가까운 쪽
  function leaveWall(toward) {
    const { s, t } = wall.courseBy(me.up);
    const side = toward ? wall.courseBy(toward).t : t;
    const spot = openSpot(wall.spot(new THREE.Vector3(), s, (side < 0 ? -1 : 1) * (WALL.half + 1.1)));
    me.atop = false;
    hopTo(spot, floorAt(spot), () => {});
  }
  // 성벽을 따라서만 걷는다. 비스듬한 쪽으로 걸어도 성벽을 따라 제 빠르기로 가고, 옆으로 떨어지지 않는다.
  function stroll(way, far) {
    const { s } = wall.courseBy(me.up);
    ahead.copy(me.up).addScaledVector(way, far / RADIUS).normalize();
    const to = wall.courseBy(ahead);
    const share = (Math.abs(to.s - s) * WALL.piece * BODY) / far;
    const next = wall.along(s, s + (to.s - s) * (share > 0.3 ? 1 / share : 1));
    wall.spot(ahead, next, Math.min(Math.max(to.t, -WALL.lane), WALL.lane));
    const moved = ahead.distanceTo(me.up) * RADIUS;
    me.up.copy(ahead);
    me.veer = 0;
    me.bar = '';
    return moved;
  }
  // 성벽 위의 그 자리까지 가는 동안 지금 향할 자리
  function wallWay(up) {
    const { s } = wall.courseBy(me.up);
    const to = wall.courseBy(up);
    return Math.abs(to.s - s) < 0.4 ? up : wall.spot(new THREE.Vector3(), s + Math.sign(to.s - s) * 0.4, to.t);
  }
  // 성벽 위에 서서 누른 데가 성벽 위이면 그 자리. 아니면 null
  function wallSpot() {
    const top = new THREE.Vector3();
    if (!me.atop || !ray.ray.intersectSphere(crown.set(crown.center, me.ground), top)) return null;
    const { s, t, far } = wall.courseBy(top.normalize());
    if (far > WALL.half + 0.6) return null;
    const { s: from } = wall.courseBy(me.up);
    return wall.spot(top, wall.along(from, s), Math.min(Math.max(t, -WALL.lane), WALL.lane));
  }
  const crown = new THREE.Sphere(new THREE.Vector3(), RADIUS);

  /* 배 */
  // 이웃한 자리. angle은 앞쪽에서 돌아간 각도, far는 거리
  const beside = (out, up, way, angle, far) => {
    axis.copy(way).applyAxisAngle(up, angle);
    return out.copy(up).multiplyScalar(Math.cos(far / RADIUS)).addScaledVector(axis, Math.sin(far / RADIUS)).normalize();
  };
  const [probe, north, spotFound, over] = Array.from({ length: 4 }, () => new THREE.Vector3());
  // 배가 땅에 걸리지 않고 뜰 수 있는 자리인지. wide: 땅에서 떨어져야 하는 거리
  const afloat = (up) => !heightAt(up) || wetAt(up); // 다리 밑도 바다다.
  function floats(up, wide = rideOf().wide) {
    if (!afloat(up)) return false;
    const room = canals.narrow(up) ? Math.min(wide, DIG.slim) : wide; // 운하와 좁은 바다에서는 큰 배도 바짝 붙어 지나간다.
    flatten(north.set(0, 1, 0.01), up);
    for (let i = 0; i < 8; i += 1) if (!afloat(beside(probe, up, north, i * 0.7854, room * BODY))) return false;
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

  // 바다에 막혔을 때
  const tellSea = () => (game.boat ? teach('moored', `${rideOf().called} 매어둔 곳으로 가면 바다로 나갈 수 있어요`) : teach('sea', '나무로 뗏목을 만들면 바다를 건널 수 있어요'));
  // 폴짝 뛴다. then: 내려앉은 다음 할 일
  function hopTo(up, high, then) {
    stopWork();
    me.hop = { from: me.up.clone(), up: up.clone(), low: me.ground, high, time: 0, then, long: Math.max((me.up.distanceTo(up) * RADIUS) / (5 * BODY), 1) };
  }
  function board() {
    const { boat } = game;
    me.goal = null;
    if (!boat) return;
    const waits = leaveMount(rideOf().hold > 0, rideOf().by);
    if (waits) tell(waits);
    // 사람이 서는 자리로 뛰어오른다. 탄 다음부터는 배 한가운데가 내 자리다.
    hopTo(beside(probe, boat.up, boat.way, 0, rideOf().stand * BODY), seaAt(boat.up, clock) + BODY * rideOf().deck, () => {
      me.up.copy(boat.up);
      Object.assign(me, { sailing: true, pace: 0 });
      me.forward.copy(boat.way);
      flatten(me.forward, me.up);
      fleet.splash(boat.up, boat.way);
      sound.play('splash', { loud: 0.4, pitch: 1.2 });
      // 바다가 넓게 보이게 조금 물러난다.
      const view = rideOf().view * BODY;
      if (cam.goal < view) cam.goal = view;
      save();
    });
  }
  // 배나 헬리콥터에 실어 온 말, 자동차, 동물을 곁에 내린다. 매달려 와서 벌써 땅에 선 것은 그 자리에 둔다.
  function unload() {
    const landed = [];
    [...MOUNTS.map((id) => game[id]), ...game.herd].filter((beast) => beast?.aboard).forEach((beast) => {
      const free = (each) => beasts.open(each, RIDES[beast.kind]?.heavy ? 0.8 : 0.4) && landed.every((other) => other.distanceTo(each) * RADIUS > BODY * (LAND.some((id) => RIDES[id].heavy && game[id]) ? 1.9 : 1.1));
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
    if (me.hop.trip) {
      (me.ferry.air ? airTrip : voyage)(seconds);
      return;
    }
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
    sound.play(riding() || me.ferry || me.mounted ? 'deck' : 'grass', { loud: 1.4 });
  }

  /* 항구와 공항: 여객선을 타고 바다로 이어진 다른 항구로, 비행기를 타고 다른 공항으로 간다. 바닷길과 배의 모습은 harbor.js, 하늘길과 비행기의 모습은 airport.js */
  const portsBy = (item) => (planesIn(item) ? airports : harbors);
  const peersOf = (item) => ((shipsIn(item) || planesIn(item)) && portsBy(item).portOf(item)?.peers) || []; // 거기서 타고 갈 수 있는 곳들
  // me.ferry: { lane 바닷길, ends [떠난 항구, 가는 항구], s 간 거리, up, way, k 배의 크기, spots 내릴 자리들(첫째가 내 자리), time 지난 정도(0~1), long 걸리는 시간(초), out 부두에서 떨어져 댄 거리, view 돌아갈 카메라 거리 }
  // 비행기면 air가 참이고 time, long, out 대신 { kind 비행기, land 어느 나라의 색, tier, high 지구 한가운데에서 잰 높이, wait 활주로가 비기를 기다릴 시간 }이 있다.
  const PIERS = [[2.9, 0.2], [-2.9, 0.2], [2.9, -1.2], [-2.9, -1.2], [2.2, -3], [-2.2, -3], [0, -3.2]]; // 항구에서 내려서는 자리. 바다에서 가까운 데부터
  const STEPS = [[0, 3.6], [2.4, 3.6], [-2.4, 3.6], [1.2, 3.8], [-1.2, 3.8], [4.6, 0.6], [-4.6, 0.6]]; // 공항에서 내려서는 자리. 활주로 앞
  function piersBy(item) {
    const free = (up) => beasts.open(up, 0.4) && !onSlope(up);
    const spots = (planesIn(item) ? STEPS : PIERS).map((at) => spotBy(new THREE.Vector3(), item, at)).filter((up) => heightAt(up));
    return spots.length ? [...spots.filter(free), ...spots.filter((up) => !free(up)).reverse()] : [item.up.clone()]; // 모두 물이면 한가운데
  }
  function setOff(from, to) {
    const lane = portsBy(from).laneOf(from, to);
    if (!lane || me.hop || riding() || me.craft || me.under) return;
    stopWork();
    stopPlan();
    me.goal = null;
    leaveMount(true, planesIn(from) ? '비행기' : '여객선');
    if (planesIn(from)) {
      const plane = { air: true, kind: airports.kindOf(from), land: from.home, tier: from.tier || 0, lane, ends: [from, to], s: 0, up: new THREE.Vector3(), way: new THREE.Vector3(), high: 0, k: 1, spots: piersBy(to), wait: 6, view: cam.goal };
      airports.place(plane);
      hopTo(plane.up, plane.high + 0.7 * BODY, () => {
        me.up.copy(plane.up);
        me.forward.copy(plane.way);
        me.hop = { trip: true };
        pop('슈웅!', me.up);
        sound.play('bell', { pitch: 0.36 });
      });
      me.ferry = plane;
      step(1); // 되감기에서 여기부터 비행기를 탄다.
      return;
    }
    const far = clamp01(lane.long / 2600) ** 0.6;
    const ferry = { lane, ends: [from, to], s: 0, up: new THREE.Vector3(), way: harbors.portOf(from).side.clone(), k: 1, spots: piersBy(to), time: 0, long: mix(...HARBOR.trip, far), out: harbors.outBy(from), view: cam.goal };
    harbors.place(ferry, { out: ferry.out, seconds: 0 });
    hopTo(beside(probe, ferry.up, ferry.way, 0, HARBOR.stand * BODY), harbors.floorOf(ferry.up) + HARBOR.deck * BODY, () => {
      me.up.copy(ferry.up);
      me.forward.copy(ferry.way);
      me.hop = { trip: true };
      pop('뿌우!', me.up);
      sound.play('horn');
    });
    me.ferry = ferry;
    step(1); // 되감기에서 여기부터 여객선을 탄다.
  }
  function voyage(seconds) {
    const { ferry } = me;
    const { lane, ends: [, to], spots: [land] } = ferry;
    ferry.time = Math.min(ferry.time + seconds / ferry.long, 1);
    const k = ferry.time;
    const before = ferry.s;
    ferry.s = lane.long * k * k * (3 - 2 * k);
    const pace = (lane.long * 6 * k * (1 - k)) / ferry.long; // 1초에 가는 거리(사람 키의 몇 배)
    if (k > 0.5) ferry.out = harbors.outBy(to, ferry);
    harbors.place(ferry, { out: ferry.out, far: 2.2 + pace * 0.1, turn: 5, seconds });
    me.up.copy(ferry.up);
    me.forward.copy(ferry.way);
    me.ground = harbors.floorOf(me.up) + HARBOR.deck * bigger();
    const moved = ferry.s - before;
    game.months += moved / HARBOR.sail / LIFE.monthSeconds;
    game.tally.sail += ((moved * BODY) / RADIUS) * EARTH_KM;
    cam.goal = (HARBOR.view + pace * 1.1) * BODY; // 빠를수록 더 높은 데서 내려다본다.
    if (k < 1) return;
    cam.goal = ferry.view;
    me.up.copy(beside(probe, ferry.up, ferry.way, 0, HARBOR.stand * BODY));
    hopTo(land, heightAt(land), () => {
      harbors.sendOff(ferry);
      sound.play('horn', { loud: 0.45 });
      me.ferry = null;
      step(1);
      unload();
      showWhere();
      pop(titleOf(to), me.up);
      save();
    });
  }
  // 활주로를 달려 떠오르고, 멀리 갈수록 빨라지고, 저쪽 활주로에 내려앉는다.
  function airTrip(seconds) {
    const { ferry } = me;
    const { lane, ends: [from, to], spots: [land], tier } = ferry;
    ferry.wait -= seconds;
    const held = !ferry.s && ferry.wait > 0 && airports.held(from); // 짐 싣는 비행기가 먼저 뜨게 기다린다.
    const left = lane.long - ferry.s;
    const gain = AIRPORT.gain[tier] * starry();
    const pace = held ? 0 : Math.min((1.3 + ferry.s) * gain, (0.8 + left) * gain, AIRPORT.most[tier] * starry());
    const moved = Math.min(pace * seconds, left);
    ferry.s += moved;
    airports.place(ferry, { seconds });
    me.up.copy(ferry.up);
    me.forward.copy(ferry.way);
    me.ground = ferry.high + 0.7 * BODY;
    game.months += moved / AIRPORT.sail / LIFE.monthSeconds;
    game.tally.fly += ((moved * BODY) / RADIUS) * EARTH_KM;
    cam.goal = (AIRPORT.view + Math.max(pace - 4, 0) * 0.9) * BODY;
    if (left > 0.03) return;
    cam.goal = ferry.view;
    hopTo(land, heightAt(land), () => {
      airports.sendOff(ferry);
      me.ferry = null;
      step(1);
      unload();
      showWhere();
      pop(titleOf(to), me.up);
      save();
    });
  }
  // 멀리 매어둔 내 배를 부두 곁으로 부른다.
  function callBoat(item) {
    const up = [[7.6, 6], [-7.6, 6], [0, 10.5], [7, 11], [-7, 11], [0, 15]].map((at) => spotBy(new THREE.Vector3(), item, at)).find((spot) => floats(spot));
    if (!up) {
      tell('부두 앞이 좁아서 배를 댈 자리가 없어요');
      return;
    }
    game.boat.up.copy(up);
    game.boat.way.copy(flatten(new THREE.Vector3().crossVectors(up, item.way), up));
    tell(`${rideOf().name}${subjectOf(rideOf().name)} 부두로 들어왔어요`);
    save();
  }

  // wish 쪽으로 천천히 돌면서 나아간다. 배라서 바로 서거나 돌지 못한다.
  const starry = () => (town.blessed('sail') ? WONDER.sail : 1); // 첨성대를 지으면 별길을 읽어서 더 빨리 간다.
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
    const far = ride.speed * starry() * (perked('sail') ? PERKS.sail.times : 1) * (1 + WEATHER.sail * weather.now.wind) * BODY * me.pace * (1 - against) * seconds; // 바람이 거센 날에는 배가 더 빠르다.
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
    const spot = !goal.stay && heightAt(goal.up) && shoreSpot();
    me.goal = null;
    if (spot) {
      goAshore(spot);
      me.goal = goal;
    } else if (left * RADIUS > BODY * 4 && !(goal.stay && shoreSpot())) tell('이쪽으로는 더 갈 수 없어요');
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
  // 산비탈인지. 돌산은 캔 자리의 평평한 바닥도 다 캘 때까지는 산이다.
  function hilly(up) {
    const here = mountains.at(up);
    return Boolean(here) && here.rise > (here.m.crag ? 0.03 : 0.25);
  }
  const onSlope = (up) => hilly(up) || nature.woodAt(up) !== ''; // 산비탈이거나 이름난 숲속인지. 여기에는 짓거나 길을 깔거나 내려앉지 못한다.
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
  // 헬기장의 판까지 센 땅 높이. 되감을 때 터널을 지나는 사람은 산속에 있으니 보이지 않는다.
  // 헬기장의 판, 공항의 바닥, 명소의 기단과 계단까지 센 바닥의 높이
  const floorAt = (up) => {
    const top = up === me.up && (me.atop || story.on) && wall.topAt(up, story.on); // 만리장성 위
    if (top) return top;
    const hall = halls.at(up);
    return hall && !hall.shut && hall.high ? Math.max(hall.floor, heightAt(up)) : deckAt(up);
  };
  const deckAt = (up) => (story.on && tunnels.inside(up) ? earth.heightAt(up) || RADIUS - EARTH_LOOK.sea - 1.4 * BODY : homes.bedAt(up) || heightAt(up)) + (homes.list.some(({ kind, up: at }) => HOME_SIZE[kind].deck && at.distanceTo(up) * RADIUS < HOME_SIZE[kind].size * BODY) ? HOME_SIZE.helipad.deck * BODY : 0) + homes.list.reduce((most, item) => (planesIn(item) ? Math.max(most, apronOf(item, up)) : most), 0) * BODY;
  const padsNow = () => worksNow().filter(({ kind }) => RECIPES[kind].pad);
  const openPads = () => padsNow().filter(({ tier }) => !tier); // 헬리콥터가 내릴 수 있는 헬기장
  // 헬리콥터가 헬기장 위에 있는지. 헬기장을 모두 허물었으면 어디서든 타고 내린다.
  const onPad = () => !openPads().length || openPads().some(({ up }) => up.distanceTo(game.sky.up) * RADIUS < HELI.far * BODY);
  // 길 까는 차를 타고 있으면 꺼내 온 차고가 맡은 창고들을 멀리서도 쓴다. 차고에서 꺼내지 않았으면 가장 가까운 차고의 것
  function paverDepots() {
    if (!RIDES[me.mounted]?.lays) return [];
    const yards = freight.yardsNow().filter(({ boxes }) => boxes.length);
    if (!yards.length) return [];
    return (yards.find(({ garage }) => garage.no === game.paver.base) || yards.reduce((a, b) => (farFrom(b.garage) < farFrom(a.garage) ? b : a))).boxes;
  }
  // 지금 쓸 수 있는 창고들. 헬리콥터가 있으면 헬기장이 있는 마을끼리, 기차가 다니면 이어진 역끼리 창고를 함께 쓴다. distant: 길 까는 차가 꺼내 쓰는 창고까지 넣을지
  function depotsNow(distant) {
    const near = depotsNear();
    return distant ? [...near, ...paverDepots().filter((depot) => !near.includes(depot))] : near;
  }
  function depotsNear() {
    const all = town.depots();
    const here = all.filter((depot) => farFrom(depot) < LIFE.hail);
    const pads = heli() ? padsNow() : [];
    const posts = [...(pads.length > 1 && pads.some((pad) => farFrom(pad) < LIFE.hail) ? pads : []), ...freight.sharing(me)];
    if (!posts.length) return here;
    return [...here, ...all.filter((depot) => !here.includes(depot) && posts.some((post) => post.up.distanceTo(depot.up) * RADIUS < TOWN.near))];
  }
  // 내릴 자리. 헬리콥터는 가까운 헬기장 한가운데에만 내린다. 헬기장을 모두 허물었으면 빈터에 내린다.
  function landingSpot() {
    const { wide, tight } = rideInSky();
    if (tight && openPads().length) return openPads().find((item) => farFrom(item) < HELI.pad * BODY)?.up || null;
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
    if (heli() && !onPad()) {
      tell('헬리콥터는 헬기장에서만 탈 수 있어요. 헬기장에서 부르면 와요');
      return;
    }
    const ride = RIDES[sky.kind];
    const ground = heightAt(sky.up);
    const waits = leaveMount(heli(), ride.by);
    const hung = [game.horse, ...game.herd].filter((beast) => beast?.aboard);
    const cargo = [...(hung.length ? [crowdOf(hung.map((beast) => ({ breed: horseName(beast) })))] : []), ...LAND.filter((id) => RIDES[id].heavy && game[id]?.aboard).map((id) => RIDES[id].name)];
    hopTo(sky.up, floorAt(sky.up) + ride.deck * BODY, () => {
      me.up.copy(sky.up);
      Object.assign(me, { flying: true, air: ground, pace: 0, landing: null, landSpot: null });
      me.drift.set(0, 0, 0);
      const view = ride.view * BODY;
      if (cam.goal < view) cam.goal = view;
      step(1);
      if (waits) tell(waits);
      else if (cargo.length) teach('sling', `${joined(cargo)}${objectOf(cargo.at(-1))} 매달고 날아올라요`);
      else if (heli()) teach('fly', '지구를 멀리서 보고 내 헬기장을 누르면 그리로 날아가서 내려요');
      else teach(`wind ${wind.name}`, `${wind.name}이 불어요. ${wind.to}으로 갈 때 빨라요`);
      save();
    });
  }
  // 그쪽으로 가는 방향: '남서쪽'
  function sideOf(up) {
    flatten(push.subVectors(up, me.up), me.up);
    axis.set(0, 1, 0).cross(me.up).normalize();
    return `${turnName(THREE.MathUtils.radToDeg(Math.atan2(push.dot(axis), push.dot(axis.cross(me.up).negate()))))}쪽`;
  }
  // goal: 내린 다음 이어서 갈 곳
  function startLanding(goal = null) {
    const spot = landingSpot();
    if (spot) me.landing = { up: spot.clone(), goal };
    else if (heli() && openPads().length) tell(`헬기장에만 내릴 수 있어요. 가장 가까운 헬기장은 ${sideOf(nearestOf(openPads()).up)}에 있어요`);
    else tell(nature.woodAt(me.up) ? '숲 위에는 내릴 수 없어요. 숲 어귀에 내려요' : onSlope(me.up) ? '산비탈에는 내릴 수 없어요. 산기슭에 내려요' : '여기에는 내릴 자리가 없어요');
  }
  function touchDown() {
    const { goal } = me.landing;
    const { sky } = game;
    const ride = RIDES[sky.kind];
    Object.assign(me, { flying: false, landing: null, landSpot: null, pace: 0 });
    me.drift.set(0, 0, 0);
    if (cam.goal === ride.view * BODY) cam.goal = LIFE.look;
    unload();
    const apart = (up) => [...MOUNTS.map((id) => game[id]), ...game.herd].every((each) => !each || each.up.distanceTo(up) * RADIUS > 0.9 * BODY); // 방금 내려놓은 것과 겹치지 않게 선다.
    const spot = search(1.4, 3, (up) => clearLand(up, 0.8) && apart(up)) || search(1.4, 3.2, (up) => clearLand(up, 0.2) && apart(up)) || search(1.2, 3.2, (up) => heightAt(up) > 0);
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
  // 헬기장 위로 날아가서 저절로 내린다.
  function flyToPad(pad) {
    me.goal = { up: pad.up, node: null, land: true };
    me.stuck = 0;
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
    const top = ride.speed * starry(); // 가장 빠를 때
    const ground = heightAt(me.up) || RADIUS;
    const want = !landing && wish.lengthSq() > 0;
    const tail = want ? wish.dot(wind.way) : 0;
    let lean = 0;
    if (want) {
      // 누른 곳으로 갈 때는 옆으로 밀리는 만큼 비스듬히 나아가서 똑바로 간다. 방향키로는 바람에 밀린다.
      const steady = Boolean(me.goal);
      push.copy(wind.way).addScaledVector(wish, -tail).multiplyScalar(ride.wind); // 옆바람
      const ahead1 = steady ? Math.sqrt(top ** 2 - push.lengthSq()) : top;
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
    me.pace = clamp01(me.drift.length() / top);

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
  // 땅에서 타는 것마다 누를 때 쓰는 표시
  const mountNodes = Object.fromEntries(MOUNTS.map((id) => [id, { kind: 'steed', ride: id, up: null, size: BODY * (RIDES[id]?.heavy ? 1.4 : 1) }]));
  // 그것이 얼마나 떨어져 있는지(사람 키의 몇 배). 없거나 배에 싣거나 차고에 넣었거나 따로 보냈으면 Infinity
  const stowed = (id) => Boolean(game[id]?.in || game[id]?.trip); // 차고에 넣었거나 배나 비행기에 실어 보낸 차인지
  const farOf = (id) => (game[id] && !game[id].aboard && !stowed(id) ? (game[id].up.distanceTo(me.up) * RADIUS) / BODY : Infinity);
  const horseFar = () => farOf('horse');
  const joined = (names) => names.map((name, i) => (i < names.length - 1 ? `${name}${closedEnd(name) ? '과' : '와'} ` : name)).join(''); // '말과 자동차'
  function mount(id) {
    const ride = game[id];
    me.goal = null;
    if (!ride || me.mounted === id) return;
    if (me.mounted) {
      step(1);
      parkMount();
    }
    hopTo(ride.up, heightAt(ride.up) + (RIDES[id]?.seat ?? HORSE.seat) * BODY, () => {
      me.up.copy(ride.up);
      me.forward.copy(ride.way);
      flatten(me.forward, me.up);
      Object.assign(me, { mounted: id, last: id, ground: heightAt(me.up), roll: 0, lean: 0 });
      sound.play(id === 'horse' ? 'horse' : 'door', { loud: id === 'horse' ? 0.6 : 1 });
      // 빠른 만큼 앞이 넓게 보이게 조금 물러난다.
      const view = (RIDES[id]?.view || 0) * BODY;
      if (cam.goal < view) cam.goal = view;
      step(1);
      save();
    });
  }
  // 내려서 곁에 선다. then: 내린 다음 할 일
  function dismount(then = () => {}) {
    if (!me.mounted) return;
    const off = (RIDES[me.mounted]?.off || 1.1) * BODY;
    step(1);
    parkMount();
    // 타던 것에 가려지지 않게 화면 앞쪽 옆으로 내린다. 막혔으면 다른 쪽으로
    const hand = axis.copy(me.forward).applyAxisAngle(me.up, 1.57).dot(cam.north) > 0 ? -1 : 1;
    const angle = [1.57, -1.57, 2.2, -2.2, 3.14, 0.8, -0.8].map((turn) => turn * hand).find((turn) => beasts.open(beside(spotFound, me.up, me.forward, turn, off), 0.2));
    const spot = (angle === undefined ? me.up : beside(spotFound, me.up, me.forward, angle, off)).clone();
    hopTo(spot, heightAt(spot), () => {
      then();
      save();
    });
  }
  function parkMount() {
    const { up, way } = game[me.mounted];
    up.copy(me.up);
    way.copy(me.forward);
    const { seat = HORSE.seat, view } = RIDES[me.mounted] || {};
    if (view && cam.goal === view * BODY && cam.goal > LIFE.look) cam.goal = LIFE.look;
    Object.assign(me, { mounted: '', ground: me.ground + seat * BODY, roll: 0, lean: 0 });
  }
  // 배나 하늘 탈것으로 옮겨 탈 때. room: 동물과 자동차를 싣거나 매달 수 있는지. 두고 가는 것이 있으면 알려줄 말을 돌려준다.
  function leaveMount(room, by) {
    if (me.mounted) {
      step(1);
      parkMount();
    }
    const close = MOUNTS.filter((id) => farOf(id) < HORSE.ship);
    const tied = game.herd.filter((beast) => !beast.aboard && farFrom(beast) < HORSE.ship * BODY);
    if (room) [...close.map((id) => game[id]), ...tied].forEach((each) => { each.aboard = true; });
    const left = room ? [] : [...close.map(mountName), ...(tied.length ? ['묶은 동물'] : [])];
    return left.length ? `${joined(left)}${topicOf(left.at(-1))} ${by}는 못 데려가요. 여기서 기다려요` : '';
  }
  // 곁에 가서 탄다.
  function goMount(id) {
    stopWork();
    mountNodes[id].up = game[id].up;
    me.goal = { up: game[id].up, node: mountNodes[id] };
    me.stuck = 0;
  }
  // 단추로 탈 것. 가까운 것부터이고, 마지막에 탄 것을 조금 먼저 친다. 없으면 undefined
  const mountNear = () => MOUNTS.filter((id) => farOf(id) < HORSE.ship).sort((a, b) => farOf(a) - farOf(b) + (b === me.last ? 2.5 : 0) - (a === me.last ? 2.5 : 0))[0];
  function toggleMount() {
    if (me.hop || me.plan || me.pave || me.craft || me.dig || riding()) return;
    if (me.under) {
      tell('터널 안은 좁아서 타거나 내릴 수 없어요');
      return;
    }
    if (me.mounted) {
      me.goal = null;
      dismount();
    } else if (mountNear()) goMount(mountNear());
  }
  $('horse').addEventListener('click', toggleMount);
  // 두고 온 말이나 자동차를 그 집 앞으로 가져온다.
  function bring(id, item) {
    const { name, called, off, wide } = RIDES[id] || { name: horseName(game.horse), called: `${horseName(game.horse)}${objectOf(horseName(game.horse))}`, off: 1.1, wide: 0.6 };
    const spots = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI].map((angle) => beside(new THREE.Vector3(), item.up, item.way, angle, (shapeOf(item).size + off) * BODY));
    const up = spots.find((spot) => beasts.open(spot, wide * 0.7)) || search(1.2, 6, (spot) => beasts.open(spot, wide * 0.7))?.clone();
    if (!up) {
      tell('집 둘레에 세워둘 자리가 없어요');
      return;
    }
    game[id].up.copy(up);
    game[id].way.copy(flatten(new THREE.Vector3().crossVectors(up, item.way), up));
    chips.burst({ up }, me.up, 'leaf');
    tell(town.mates().length ? `이웃이 ${called} 집 앞에 ${RIDES[id] ? '가져다 놨어요' : '데려다 놨어요'}` : `${name}${subjectOf(name)} 집 앞에 있어요`);
    save();
  }
  /* 차고에 내 차 넣고 꺼내기. 넣어둔 차는 보이지도 길을 막지도 않는다. 여러 대를 넣어도 된다. */
  const garageOf = (id) => (game[id]?.in && homes.list.find(({ mine, no }) => mine && no === game[id].in)) || null;
  const loaded = () => Object.values(game.load).some(Boolean);
  // 화물차가 그 차고 안에 있거나 그 차고나 항구, 공항 곁에 서 있는지
  const truckBy = (garage) => Boolean(game.truck) && !game.truck.aboard && !game.truck.trip && (game.truck.in ? game.truck.in === garage.no : game.truck.up.distanceTo(garage.up) * RADIUS < (HOME_SIZE[garage.kind].size + 6) * BODY);
  // 짐을 실은 화물차를 그 차고까지 몰고 올 수 있는지. 차도가 이어져 있어야 한다.
  const towable = (id, garage) => id !== 'truck' || !loaded() || roads.linked(garageOf(id) || { kind: 'garage', up: game.truck.up.clone() }, garage, 'street');
  function putIn(garage, id) {
    if (me.mounted === id) {
      step(1);
      parkMount();
    }
    const ride = game[id];
    chips.burst({ up: ride.up }, me.up, 'dust');
    delete ride.base;
    ride.in = garage.no;
    ride.up.copy(garage.up);
    ride.way.copy(garage.way);
    save();
  }
  // 거기에 세워도 먼저 세워둔 차와 겹치지 않는지
  const apart = (id, spot) => MOUNTS.every((other) => other === id || farOf(other) === Infinity || game[other].up.distanceTo(spot) * RADIUS > (RIDES[id].wide + (RIDES[other]?.wide || 0.8)) * 0.75 * BODY);
  // 차고 앞에 꺼내 놓는다.
  function putOut(garage, id) {
    const { off, wide } = RIDES[id];
    const spots = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI].map((angle) => beside(new THREE.Vector3(), garage.up, garage.way, angle, (shapeOf(garage).size + off) * BODY));
    const up = spots.find((spot) => beasts.open(spot, wide * 0.6) && apart(id, spot)) || spots.find((spot) => heightAt(spot)) || spots[0];
    const ride = game[id];
    delete ride.in;
    if (RIDES[id].lays) ride.base = garage.no;
    ride.up.copy(up);
    ride.way.copy(flatten(garage.way.clone(), up));
  }
  function takeOut(garage, id) {
    if (riding() || me.hop || me.craft || game[id]?.in !== garage.no) return;
    putOut(garage, id);
    goMount(id);
    if (RIDES[id].lays) teach('paver', '멀리 가도 이 차고의 창고에서 재료를 꺼내 길을 깔아요');
    save();
  }
  // 차고를 허물면 안에 있던 차는 그 앞에 나온다.
  const emptyOut = (garage) => LAND.filter((id) => game[id]?.in === garage.no).forEach((id) => putOut(garage, id));
  /* 차만 따로 보내기: 항구에서는 배에, 공항에서는 비행기에 내 차를 실어 보내고, 저쪽에 세워둔 차를 불러온다. 짐칸의 짐도 실린 채로 간다. */
  // 가는 중인 차에는 trip { from, to 항구나 공항의 번호, k 지난 정도(0~1) }이 있다(저장한다). 내릴 때까지 차의 자리(up)는 떠난 곳에 남아 있다.
  // parcels: 차 이름 → 그 차를 실은 배나 비행기(저장하지 않는다) { id, air 비행기인지, kind 모형, land 어느 나라의 색, ends, lane, s 간 거리, up, way, high, k 크기, stage 'queue' 자리가 나기를 기다림, 'load' 싣는 중, 'go', 'drop' 내리는 중, time 그 단계에서 지난 시간, long 배가 가는 시간, out 부두에서 떨어진 거리, spot 차를 내릴 자리, car 실린 차의 자리와 크기, news }
  const PARCEL = { near: 12, hop: 1.1, rest: 0.6, trip: [9, 30], gap: 9, wait: 14, most: 170, slip: 6.2, watch: 8, view: 21 }; // 항구 곁으로 치는 거리, 차가 뛰어오르는 시간, 쉬는 시간, 배가 가는 시간, 앞배와 벌리는 거리, 활주로가 비기를 기다리는 시간, 비행기의 가장 빠른 빠르기, 다른 배와 비켜 가는 거리, 떠나는 모습을 비춰주는 시간과 그때의 카메라 거리
  const parcels = new Map();
  // 그 차가 그 항구나 공항에 있는지. 곁에 서 있거나 차도로 이어져 있으면 된다.
  function atPort(id, port) {
    if (!game[id] || game[id].aboard || game[id].trip) return false;
    const up = me.mounted === id ? me.up : game[id].up;
    return up.distanceTo(port.up) * RADIUS < (sizeOf(port.kind) + PARCEL.near) * BODY || roads.linked({ kind: 'garage', up: up.clone() }, port, 'street');
  }
  function sendCar(id, from, to) {
    if (!atPort(id, from) || me.hop || me.craft || !portsBy(from).laneOf(from, to)) return;
    if (me.mounted === id) {
      step(1);
      parkMount();
    }
    if (me.goal?.node === mountNodes[id]) me.goal = null;
    if (me.eyed === mountNodes[id]) me.eyed = null;
    if (garageOf(id)) putOut(garageOf(id), id);
    game[id].trip = { from: from.no, to: to.no, k: 0 };
    const [{ name }, by] = [RIDES[id], planesIn(from) ? '비행기' : '배'];
    tell(from === opened ? `${name}${objectOf(name)} 실은 ${by}가 ${titleOf(to)}까지 가요` : `${titleOf(from)}에서 ${name}${objectOf(name)} 실은 ${by}가 떠났어요`);
    save();
  }
  // 차를 내려놓을 항구나 공항 둘레의 빈 땅. 활주로는 비워둔다.
  function landFor(id, port) {
    const { off, wide } = RIDES[id];
    const [spots, air, near] = [[], planesIn(port), sizeOf(port.kind) + off];
    for (let far = near; far < near + 13; far += 1.2) {
      for (let i = 0; i < 15; i += 1) {
        const angle = (air ? 0 : Math.PI) + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.42;
        if (air && Math.abs(Math.cos(angle) * far - AIRPORT.strip) < 1.5 && Math.abs(Math.sin(angle) * far) < 7) continue;
        const up = beside(new THREE.Vector3(), port.up, port.way, angle, far * BODY);
        if (heightAt(up) && !onSlope(up)) spots.push(up);
      }
    }
    const roomy = spots.filter((up) => apart(id, up) && farFrom({ up }) > (wide * 0.6 + 0.6) * BODY);
    return roomy.find((up) => beasts.open(up, wide * 0.6)) || roomy[0] || spots[0] || port.up.clone();
  }
  function setDown(id, port, spot = landFor(id, port)) {
    const ride = game[id];
    delete ride.trip;
    parcels.delete(id);
    ride.up.copy(spot);
    flatten(ride.way.copy(port.way), spot);
    if ($('building').open) showHerd(opened);
    save();
  }
  // 차를 실은 배나 비행기를 마련한다. 항구나 공항이 없어졌으면 남은 데에 내려놓고 null을 돌려준다.
  function parcelOf(id) {
    const { trip } = game[id];
    harbors.check();
    airports.check();
    const ends = [trip.from, trip.to].map(hubBy);
    const left = ends.find((item) => item && portsBy(item).portOf(item));
    const ports = left && portsBy(left);
    const lane = ends.every((item) => item && ports?.portOf(item)) && ports.laneOf(...ends);
    if (!lane) {
      const { name } = RIDES[id];
      if (left) setDown(id, left);
      else {
        delete game[id].trip;
        parcels.delete(id);
      }
      tell(`갈 길이 끊겨서 ${name}${subjectOf(name)} ${left ? `${titleOf(left)}에 내렸어요` : '떠난 곳으로 돌아왔어요'}`);
      return null;
    }
    const air = ports === airports;
    const fresh = { id, air, kind: air ? 'belly' : 'roro', up: new THREE.Vector3(), way: air ? new THREE.Vector3() : harbors.portOf(ends[0]).side.clone(), high: 0, k: 0, out: 0, stage: trip.k ? 'go' : 'queue', time: 0, spot: null, car: null };
    const parcel = Object.assign(parcels.get(id) || fresh, { ends, lane, land: ends[0].home, long: mix(...PARCEL.trip, clamp01(lane.long / 2600) ** 0.6), news: homes.news() });
    parcel.s = lane.long * (air ? trip.k : trip.k * trip.k * (3 - 2 * trip.k));
    parcels.set(id, parcel);
    return parcel;
  }
  // 실린 차의 자리. t: 0이면 땅에, 1이면 갑판이나 비행기 안에 있다. land: 땅의 자리
  function seatCar(parcel, land, t) {
    const { air, up, way, k } = parcel;
    const [high, on] = air ? [0.4, 0] : HARBOR.car;
    const deck = beside(new THREE.Vector3(), up, way, 0, on * k * BODY);
    const top = (air ? parcel.high : harbors.floorOf(up)) + high * k * BODY;
    const hops = t < 1 && land.distanceTo(deck) * RADIUS < 16 * BODY; // 멀리서 실려 온 차는 뛰는 모습 없이 바로 실린다.
    if ((air && (t >= 1 || !hops)) || (!air && harbors.hides(up)) || (t < 1 && !hops && parcel.stage === 'drop')) {
      parcel.car = null;
      return;
    }
    if (hops) deck.lerpVectors(land, deck, t).normalize();
    const big = hops ? mix(1, air ? k * 0.55 : k, air ? t * t * t : t) : k;
    parcel.car = { up: deck, way: flatten(way.clone(), deck), high: hops ? mix(heightAt(land) || top, top, t) + Math.sin(t * Math.PI) * 1.5 * k * BODY : top, big };
  }
  function mindParcels(seconds) {
    if (!game.playing || story.on) return;
    LAND.forEach((id) => {
      if (!game[id]?.trip) {
        parcels.delete(id);
        return;
      }
      const old = parcels.get(id);
      const parcel = old?.news === homes.news() ? old : parcelOf(id);
      if (parcel) carry(parcel, game[id], seconds);
    });
  }
  function carry(parcel, ride, seconds) {
    const { id, air, lane, ends: [from, to] } = parcel;
    const { trip } = ride;
    const ports = air ? airports : harbors;
    const turnTo = (stage) => Object.assign(parcel, { stage, time: 0 });
    const place = () => {
      if (air) airports.place(parcel, { slip: 4.4, rise: 2, seconds });
      else harbors.place(parcel, { slip: PARCEL.slip * parcel.k, out: parcel.out, far: 2.2 + parcel.pace * 0.1, turn: 5, seconds });
    };
    parcel.pace = 0;
    parcel.time += seconds;
    if (parcel.stage === 'queue') {
      // 같은 데서 앞서 떠나는 배나 비행기가 비켜난 다음, 활주로가 비면
      const ahead = [...parcels.values()].some((other) => other !== parcel && other.stage !== 'queue' && other.ends[0] === from && other.s < PARCEL.gap);
      if (ahead || (air && parcel.time < PARCEL.wait && airports.held(from, parcel))) return;
      turnTo('load');
      parcel.out = air ? 0 : harbors.outBy(from, parcel);
      place();
      if (farFrom(parcel) < LIFE.reach) pop(air ? '슈웅!' : '뿌우!', from.up);
      // 내 곁에서 떠나면 싣고 나가는 모습을 잠깐 비춰준다. 누르거나 움직이면 바로 돌아온다.
      if (!reducedMotion && farFrom(from) < LIFE.work && !cam.peek && !me.hop && !me.goal && !me.plan && cam.away < LIFE.reach) {
        cam.peek = { up: parcel.up, time: 0, back: cam.goal, long: PARCEL.watch };
        cam.goal = Math.max(cam.goal, PARCEL.view * BODY);
      }
    }
    parcel.k = ports.swell(cam.away) * (parcel.stage === 'load' ? ease(0, 0.4, parcel.time) : 1);
    if (parcel.stage === 'load') {
      place();
      seatCar(parcel, ride.up, clamp01((parcel.time - 0.4) / PARCEL.hop));
      if (parcel.time > 0.4 + PARCEL.hop + PARCEL.rest) turnTo('go');
      return;
    }
    if (parcel.stage === 'go') {
      const left = lane.long - parcel.s;
      if (air) {
        const gain = starry();
        const held = left < AIRPORT.hold * 1.4 && airports.held(to, parcel); // 활주로를 누가 쓰고 있으면 천천히 다가간다.
        parcel.pace = Math.min((1.3 + parcel.s) * gain, (0.8 + left) * gain, PARCEL.most * gain, held ? Math.max((left - 12) * 0.4, 2.4) : Infinity);
        parcel.s = Math.min(parcel.s + parcel.pace * seconds, lane.long);
        trip.k = parcel.s / lane.long;
      } else {
        trip.k = Math.min(trip.k + (seconds * starry()) / parcel.long, 1);
        parcel.s = lane.long * trip.k * trip.k * (3 - 2 * trip.k);
        parcel.pace = (lane.long * 6 * trip.k * (1 - trip.k)) / parcel.long;
        if (trip.k > 0.5) parcel.out += (harbors.outBy(to, parcel) - parcel.out) * follow(1.5, seconds);
      }
      place();
      seatCar(parcel, ride.up, 1);
      if (cam.peek?.up === parcel.up && parcel.s > PARCEL.view) endPeek(); // 멀리 가버리면 더 쫓아가지 않는다.
      if (air ? lane.long - parcel.s > 0.03 : trip.k < 1) return;
      trip.k = 1;
      turnTo('drop');
      parcel.spot = landFor(id, to);
      return;
    }
    place();
    seatCar(parcel, parcel.spot, 1 - clamp01((parcel.time - PARCEL.rest) / PARCEL.hop));
    if (parcel.time < PARCEL.rest + PARCEL.hop) return;
    setDown(id, to, parcel.spot);
    ports.sendOff(parcel);
    tell(`${RIDES[id].name}${subjectOf(RIDES[id].name)} ${titleOf(to)}에 내렸어요`);
  }
  // 새로 짓는 자리에 세워둔 자동차는 곁으로 옮긴다. size: 짓는 것의 반지름
  function makeWay(up, size) {
    LAND.filter((id) => farOf(id) < Infinity && game[id].up.distanceTo(up) * RADIUS < (size + RIDES[id].wide * 0.6) * BODY).forEach((id) => {
      const ride = game[id];
      const out = new THREE.Vector3().subVectors(ride.up, up);
      if (out.length() * RADIUS < 0.05 * BODY) out.copy(ride.way);
      flatten(out, up);
      const spot = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI].map((angle) => beside(new THREE.Vector3(), up, out, angle, (size + RIDES[id].wide * 0.6 + 0.4) * BODY)).find((each) => beasts.open(each, 0.4));
      if (!spot) return;
      ride.up.copy(spot);
      flatten(ride.way, spot);
    });
  }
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
    sound.play('horse');
    sound.cheer();
    if (old && home) {
      chips.burst({ up: old.up }, me.up, 'leaf');
      stall(home, old);
    }
    pop(`${breed}${closedEnd(breed) ? '과' : '와'} 친구가 됐어요`, me.up);
    const faster = (HORSE.speed * swiftOf(game.horse) * BODY) / LIFE.speed;
    tell(old ? `이제 ${breed}${objectOf(breed)} 타요. 타던 ${horseName(old)}${topicOf(horseName(old))} ${home ? '마구간' : '들판'}으로 돌아갔어요` : `이제 내 말이에요${first('horse') ? `. 타면 걷는 것보다 ${faster.toFixed(1)}배 빨라요` : ''}`);
    mount('horse');
  }
  // 마구간에서 말을 꺼내 탄다. 타던 말이 있으면 그 자리에 넣는다.
  function takeHorse(place, horse) {
    const i = place.herd.indexOf(horse);
    if (i < 0 || riding() || me.hop) return;
    if (!game.tools.saddle) {
      tell('안장이 있어야 말을 탈 수 있어요');
      return;
    }
    stopWork();
    stopPlan();
    place.herd.splice(i, 1);
    note('pen', { no: place.no, out: i });
    const old = game.horse;
    if (me.mounted) {
      step(1);
      parkMount();
    }
    if (old) stall(place, old);
    const { breed, look } = horse;
    game.horse = { up: spotBy(new THREE.Vector3(), place, [0, shapeOf(place).size + 0.7]), way: place.way.clone(), aboard: false, breed, look };
    goMount('horse');
    save();
  }
  // 타던 말을 마구간에 넣는다. 멀리 두고 온 말도 불러들인다.
  function restHorse(place) {
    const { horse } = game;
    if (!horse || spaceIn(place) < 1) return;
    if (me.mounted === 'horse') {
      dismount(() => restHorse(place));
      return;
    }
    game.horse = null;
    stall(place, horse);
    pop(`${horseName(horse)} ${place.herd.length}/${stallsIn(place)}`, place.up);
    tell(`${horseName(horse)}${subjectOf(horseName(horse))} 마구간에서 쉬어요${first('stall') ? '. 쉬는 말은 가까운 일터를 돕고, 다른 마구간까지 짐도 날라요' : ''}`);
    save();
  }

  // 묶은 동물 가운데 그 목장이나 마구간 곁에 있어서 넣을 수 있는 것들. 말은 마구간에, 나머지는 목장에 넣는다.
  const broughtTo = (place) => game.herd.filter((beast) => !beast.aboard && (beast.kind === 'horse') === stallsIn(place) > 0 && beast.up.distanceTo(place.up) * RADIUS < RANCH.near * BODY);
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
    sound.play(kind, { up });
    if (kind === 'horse') teach('leash horse', `${breed}${subjectOf(breed)} 따라와요. ${stables().length ? '마구간에 넣으면' : '마구간을 지어 넣으면'} 창고끼리 짐을 날라줘요`);
    else teach('leash', `${breed}${subjectOf(breed)} 따라와요. ${homes.list.some((item) => item.mine && item.built === 1 && pensOf(item)) ? '목장으로 데려가요' : '목장을 지으면 넣어둘 수 있어요'}`);
    save();
  }
  function untie(beast) {
    game.herd = game.herd.filter((other) => other !== beast);
    me.eyed = null;
    beasts.release({ ...beast });
    tell(`${beast.breed}${objectOf(beast.breed)} 놓아줬어요`);
    save();
  }
  // 묶어 온 말을 마구간에 넣는다.
  function stallIn(place) {
    const list = broughtTo(place).slice(0, spaceIn(place));
    list.forEach((horse) => stall(place, horse));
    game.herd = game.herd.filter((beast) => !list.includes(beast));
    pop(`${crowdOf(list)} ${place.herd.length}/${stallsIn(place)}`, place.up);
    if (first('stall')) tell('쉬는 말은 가까운 일터를 돕고, 다른 마구간까지 짐도 날라요');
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
    else if (pairs() > before) teach('pair', '같은 동물이 둘이니 시간이 지나면 새끼를 낳아요');
    else teach('pen', '이제 가죽이 저절로 모여요. 같은 동물이 하나 더 있으면 새끼도 낳아요');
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
  // 내 말을 옮긴다. 타고 있지 않으면 세워둔 자리에서 풀을 뜯고, 내가 다가가면 기다린다. 타고 있거나 실은 자동차도 나와 같이 옮긴다.
  function lead(seconds) {
    ranch.follow({ me, still: riding() || Boolean(me.hop), seconds, guide });
    const { horse } = game;
    if (!me.flying) [...game.herd, horse].forEach((beast) => { if (beast && !beast.aboard) roundRides(beast.up, heli() ? 1.3 : 0.9); });
    MOUNTS.forEach((id) => {
      if (!game[id] || (me.mounted !== id && !game[id].aboard)) return;
      game[id].up.copy(me.up);
      game[id].way.copy(me.forward);
    });
    LAND.filter(garageOf).forEach((id) => game[id].up.copy(garageOf(id).up)); // 차고를 옮기면 안의 차도 따라간다.
    if (horse && me.mounted !== 'horse' && !horse.aboard) horse.moved = horseFar() < 3.5 || horseFar() > HORSE.hear || me.hop ? 0 : steed.idle(horse, seconds);
    if (tunnels.opened()) trailing().forEach((beast) => squeeze(beast, seconds));
  }
  function showMount() {
    const id = !riding() && !me.hop && !me.dig && !me.under && !me.plan && !me.pave && !me.craft && !me.work && !me.fish && !me.eat && !me.sleep && cam.away < LIFE.reach && (me.mounted || mountNear());
    const text = id ? `${mountName(id)}${me.mounted ? '에서 내리기' : ' 타기'}` : '';
    if (text === shown.horse) return;
    shown.horse = text;
    $('horse').hidden = !text;
    $('horseVerb').textContent = text;
  }

  /* 철산과 초원 */
  // 돌곡괭이가 있으면 철산을, 안장이 있으면 야생마 초원을 지도에 보여준다. 마구간에 자리가 있으면 밧줄만 있어도 아직 없는 말의 초원을 보여준다.
  const HORSE_ICON = '<path d="M6 25c0-8 1-13 6-17l1-5 4 4c5 2 7 6 8 10l-3 3-6-2c-1 3 0 4 1 7z" fill="#b5793f"/><path d="M12 8c-5 4-6 9-6 17H3c0-9 2-15 7-18z" fill="#4a2f20"/><circle cx="17.500" cy="11.500" r="1.200" fill="#201815"/>';
  placeFields();
  const sites = [
    ...IRON.map(({ name, at }, i) => ({ name, up: direction(...at), icon: ITEMS.iron.icon, iron: () => nature.veinsAt(i) > 0, on: () => Boolean(game.tools.pick) && nature.veinsAt(i) > 0 })),
    ...PLAINS.map(({ name, breed, oval }) => ({ name, oval, up: direction(oval[0], oval[1]), icon: HORSE_ICON, on: () => (game.tools.saddle && !myHorses().length) || (Boolean(game.tools.saddle || game.tools.rope) && Boolean(freeStable()) && !myHorses().some((horse) => horse.breed === breed)) })),
  ];
  const nearestOf = (list) => list.reduce((a, b) => (b.up.dot(me.up) > a.up.dot(me.up) ? b : a));
  // 산줄기의 산마다 나는 것. 지도에는 산맥마다 가운데쯤에 하나씩 적는다.
  const veins = mountains.ranges.map((m, i) => ({ i, m, up: m.up, vein: veinOf(m) }));
  const veinsLeft = () => veins.filter(({ i, m }) => m.k && lodes.has('pit', i)); // 아직 캘 것이 남은 산들
  VEINS.forEach((rows, range) => rows.forEach(([name, ore]) => {
    const list = veins.filter(({ m, vein }) => m.range === range && vein.ore === ore && m.k);
    if (!list.length) return; // 이름난 산에 자리를 내준 산줄기
    const { up } = list[Math.floor(list.length / 2)];
    sites.push({ name, up, list, icon: ITEMS[ore].icon, vein: true, on: () => sites.find((site) => site.list === list).left && Boolean(game.tools.pick) && mining });
  }));
  // 이름난 유전. 석유를 쓸 때가 되면 보여준다.
  FIELDS.oil.spots.forEach(({ name, full, up }) => sites.push({ name: full, up, icon: ITEMS.oil.icon, vein: true, on: () => lodes.has('derrick', name) && (madeIt('derrick') || me.plan?.id === 'derrick' || growable('forge').some(({ tier }) => tier > 1)) }));
  // 이름난 어장과 갯벌. 낚싯대가 있으면 보여준다. 다 잡아서 쉬는 바다는 뺀다.
  GROUNDS.forEach((ground) => sites.push({ name: ground.name, up: ground.up, icon: ITEMS[BREEDS[Object.keys(ground.fish)[0]][0]].icon, sea: true, on: () => Boolean(game.tools.rod) && fishing.left(ground) > 0 }));
  // 이름난 숲과 돌산. 도끼와 곡괭이를 쥐면 보여주고, 얼마나 남았는지 같이 적는다. spare: 거기서 나는 것이 남은 개수(1초에 네 번 다시 센다)
  const cragBy = (name) => mountains.crags.find(({ crag }) => crag === name);
  const STANDS = ['lumber', 'quarry'].flatMap((kind) => FIELDS[RECIPES[kind].field].spots.map((spot) => ({ kind, spot })));
  STANDS.forEach(({ kind, spot }) => sites.push({ name: spot.full, up: spot.up, icon: ITEMS[FIELDS[RECIPES[kind].field].icon].icon, stand: { kind, spot }, on: () => Boolean(game.tools[kind === 'lumber' ? 'axe' : 'pick']) && lodes.has(kind, spot.name) }));
  // 캔 만큼 숲이 비어가고 돌산이 파인다. 먼저 지은 일터 쪽부터이고, 일터가 없으면 내가 캐는 쪽이다.
  // 한번 파이기 시작한 쪽은 game.face에 적어둔다. 나중에 일터를 허물어도 캔 자리가 옮겨 다니지 않는다. still: 소리와 먼지 없이 바꿀지
  let handDug = ''; // 마지막으로 손으로 캔 돌산
  function thinStands(still) {
    const camps = worksNow().sort((a, b) => a.no - b.no);
    const dug = STANDS.filter(({ kind, spot: { name } }) => {
      const worn = lodes.wornAt(kind, name);
      const here = camps.filter(({ field }) => field === name).map(({ up }) => up);
      if (kind === 'lumber') {
        nature.thin(name, worn, here);
        return false;
      }
      const m = cragBy(name);
      const begun = worn * CRAG.steps >= 1;
      const side = game.face[name] ?? (here.length ? mountains.sideOf(name, here[0]) : begun && handDug === name && farFrom(m) < (m.wide + 3) * BODY ? mountains.sideOf(name, me.up) : m.turn);
      if (begun) game.face[name] = side;
      return mountains.quarry(name, worn, side);
    });
    if (!dug.length) return;
    mountains.fit();
    const [{ spot }] = dug;
    if (still || farFrom(spot) > (spot.wide + 14) * BODY || cam.away > LIFE.reach) return;
    // 가까이에서 보고 있으면 바위가 쏟아져 내린다.
    const { way, side, south } = cragBy(spot.name);
    const front = new THREE.Vector3().addScaledVector(side, way[0]).addScaledVector(south, way[1]);
    [-0.5, 0, 0.5].forEach((turn) => ['dust', 'stone'].forEach((kind) => chips.burst({ up: beside(new THREE.Vector3(), spot.up, front, turn, spot.wide * 0.6 * BODY) }, me.up, kind)));
    sound.play('crumble', { up: spot.up, loud: 0.8, pitch: 0.8 });
  }
  // 산맥의 이름표는 아직 캘 것이 남은 산에 둔다. 다 캔 산맥과 유전은 지도에서 뺀다. 저장을 열 때와 무엇을 다 캤을 때 부른다.
  function tidyVeins() {
    sites.filter(({ list }) => list).forEach((site) => {
      const rest = site.list.filter(({ i, m }) => m.k && lodes.has('pit', i));
      site.left = rest.length > 0;
      if (rest.length) site.up = rest[Math.floor(rest.length / 2)].up;
    });
  }
  // 그것을 지을 수 있는 가장 가까운 곳. 다 캔 곳은 뺀다.
  function spotFor(id) {
    const { spots } = FIELDS[RECIPES[id].field];
    const rest = spots.filter(({ name }) => lodes.has(id, name));
    return nearestOf(rest.length ? rest : spots);
  }
  // 소와 돼지로 이름난 고장들. 신성한 소의 고장은 뺀다.
  // 마을 사람이 보고 와달라고 한 곳
  sights.list.forEach(({ id, name, up }) => sites.push({ name, up, icon: EYE_ICON, on: () => Boolean(asked[id]) }));
  // 무엇이 설지 아는 명소의 터. 짓기 시작하면 뺀다. 모르는 터는 지도에 나오지 않아서 찾아다녀야 한다.
  sights.plots.forEach(({ id, up }) => sites.push({ name: RECIPES[id].name, up, icon: RECIPES[id].icon, on: () => drawnFor(id) && !myWonder(id) }));
  // 뜻밖의 일. 자리가 그때그때 달라진다. live: 가까이에서도 이만큼(키) 안이면 이름을 띄운다.
  const guestBy = (name) => chance.guests().find(({ guest }) => guest === name);
  const roofNear = () => (chance.torn().length ? nearestOf(chance.torn()) : null);
  [
    ['떠돌이 상인', PEDDLER_ICON, 45, () => chance.stall()],
    ['지도의 X 표시', MAP_ICON, CHANCE.hoard, () => (chance.hoardNow() ? { up: direction(...HOARDS[chance.hoardNow()].at) } : null)],
    ['등불', LANTERN_ICON, 30, () => !farMarks() && guestBy('moon')],
    ['뜯긴 지붕', ROOF_ICON, CHANCE.wide, () => !farMarks() && !me.craft && roofNear()],
  ].forEach(([name, icon, live, at]) => sites.push({ name, icon, live, get up() { return at()?.up || me.up; }, on: () => Boolean(at()) }));
  // asked: 이야기를 들은 볼거리들(askedNow), mining: 광산을 지을 수 있어서 산맥에서 나는 것을 보여줄 때인지. 모두 1초에 네 번 다시 센다.
  let [asked, mining] = [{}, false];
  const pastures = LANDS.filter(({ name, kind }) => !SACRED.includes(name) && kind !== 'horse').map((land) => ({ ...land, up: direction(land.oval[0], land.oval[1]) }));
  /* 마을 */
  function openTalk(node) {
    me.goal = null;
    meet.close();
    stopPlan();
    pack.close();
    quests.close();
    lore.close();
    openMenu(false);
    hear(node.village);
    talk.open(villages.list.find(({ id }) => id === node.village));
  }
  // 마을을 통째로 맡는다. 마을 집과 모닥불이 그 자리에서 내 건물이 되고, 살던 이웃들도 그대로 산다.
  // title과 done: 방금 명소를 다 지었으면 알림 창에 같이 적을 말
  function takeOn(village, { title = `이제 ${village.name}은 내 마을`, done = '' } = {}) {
    const { build, ready, thanks } = askOf(village);
    if (!build || !ready) return;
    endTalk();
    note('trust', { id: village.id }, village.folk.up);
    sound.cheer(true);
    const parts = villages.partsOf(village);
    const folks = town.natives(village, parts.length - 1);
    parts.forEach((part, i) => {
      count += 1;
      makeWay(part.up, sizeOf(part.kind));
      const item = homes.add({ ...part, no: count, mine: true, built: 1, stock: 0, part: 0, folks: i ? [folks[i - 1]] : [] });
      note('home', { no: item.no, kind: item.kind, up: item.up.toArray(), way: item.way.toArray(), land: item.home, pair: 1, ...(item.seat ? { seat: item.seat } : { old: item.old, folks: item.folks.map((folk) => ({ ...folk })) }) });
    });
    game.heard[village.id] = helpsOf(village) - 1; // 맡은 다음의 부탁은 다시 말을 걸어야 듣는다.
    villages.show(game.villages);
    town.grow(game.months);
    shown.news = { title, text: thanks || done, more: [thanks && done, `이제 ${village.name}을 마음대로 가꿀 수 있어요. 집을 허물고, 옮기고, 새로 지어봐요`].filter(Boolean).join('. ') };
    showBag();
    save();
  }

  /* 일터와 이웃 */
  const transit = buildBus({ scene, mergeGeometries, paint: homes.paint, heightAt, landAt: earth.heightAt, homes, roads, tunnels }); // 버스
  const freight = buildHaul({ scene, mergeGeometries, paint: homes.paint, heightAt, landAt: earth.heightAt, homes, roads, tunnels, wind,
    // 짐차가 창고에 짐을 내리면 무엇을 날라왔는지 곁에서 보인다.
    onDrop(depot, item) {
      if (story.on || cam.away > LIFE.reach || farFrom(depot) > 14 * BODY) return;
      pop(ITEMS[item].name, depot.up);
      sound.play('door', { up: depot.up, loud: 0.6 });
    },
  }); // 짐차와 기차
  const harbors = buildHarbors({ scene, mergeGeometries, paint: homes.paint, heightAt, coastAt, homes, roads, opens: canals.openNow }); // 항구와 화물선
  const airports = buildAirports({ scene, mergeGeometries, paint: homes.paint, heightAt, homes, roads }); // 공항과 비행기
  const packs = buildPacks({ scene, mergeGeometries, paint: homes.paint, heightAt, gentle: nature.gentle, nature, homes, roads, beasts, wallOf: (node) => wallOf(node), hides: (up) => { const tunnel = tunnels.inside(up); return Boolean(tunnel) && me.under !== tunnel; }, opens: canals.openNow,
    onDrop(place, item) {
      if (story.on || cam.away > LIFE.reach || farFrom(place) > 14 * BODY) return;
      pop(ITEMS[item].name, place.up);
      sound.play('horse', { up: place.up, loud: 0.5 });
    },
  }); // 마구간에서 짐을 지고 걸어가는 말
  // 물건을 보내는 곳들: 차고와 마구간과 항구와 공항
  const hubsNow = () => [...freight.yardsNow(), ...packs.yardsNow(), ...harbors.portsNow(), ...airports.portsNow()];
  const yardOf = (item) => freight.yardOf(item) || packs.yardOf(item) || harbors.portOf(item) || airports.portOf(item);
  const town = buildTown({
    lodes, scene, mergeGeometries, uniforms, rains: (up) => WETS.includes(weather.over(up)), haul: freight, packs, harbors, airports, bus: transit, heightAt: (up) => (tunnels.inside(up) ? earth.heightAt(up) : heightAt(up)), nature, homes, roads, villages, game, // 이웃도 터널로 지나다닌다.
    onStage(stage) {
      const { name, gift } = STAGES[stage];
      note('town', { stage });
      sound.cheer(true);
      shown.glad = clock;
      tell(`이제 어엿한 ${name}${closedEnd(name) ? '이에요' : '예요'}. ${gift}`);
      save();
    },
    onBack(sums, born, coins) {
      const things = sums.map(([item, n]) => `${ITEMS[item].name} ${n}개`).join(', ');
      const babies = `새끼 ${born.length}마리가 태어났어요`;
      const news = [things && `${things}가 모였어요`, born.length && babies, coins && `가게에서 ${coins}냥을 벌었어요`].filter(Boolean);
      tell(`떠나 있는 동안 ${news.join('. ')}`);
    },
    // 광산이나 유전의 바닥이 보이거나 다 캤을 때
    onLow(work) {
      const title = titleOf(work);
      tidyVeins();
      if (lodes.grove(work.kind)) {
        const { low, gone } = FIELDS[RECIPES[work.kind].field];
        if (work.dry) tell(gone);
        else teach(`low ${work.kind}`, `${low}. 여기에도 끝이 있으니 다음 자리를 미리 찾아봐요. 먼 나라일수록 넉넉해요`);
      } else if (!work.dry) teach('lode', `${title}의 바닥이 보여요. 땅속의 것에는 끝이 있으니 다음 자리를 미리 찾아봐요`);
      else tell(`${title}${subjectOf(title)} 텅 비었어요. ${nextOf(work) ? '더 깊이 파면 또 나와요' : '새 자리를 찾아 떠날 때예요'}`);
      save();
    },
    // 가게에서 번 돈. 가까이에 있으면 얼마 벌었는지 가끔 모아서 보여준다.
    onSold(store, sum) {
      earn(sum);
      store.took = (store.took || 0) + sum;
      if (clock - (store.rang ?? -9) < 5) return;
      if (!story.on && cam.away < LIFE.reach && farFrom(store) < 14 * BODY) {
        pop(`+${store.took}냥`, store.up);
        sound.play('coin', { up: store.up, loud: 0.4, gap: 1 });
      }
      Object.assign(store, { took: 0, rang: clock });
    },
    onRipe(field) {
      if (farFrom(field) < LIFE.reach) teach('ripe', '밭이 다 익었어요. 곁에 서면 한 줄씩 거둘 수 있어요. 이웃에게 맡겨도 돼요');
    },
    onBorn(work, { kind, breed, look }, close) {
      const { young } = BEASTS[kind];
      note('pen', { no: work.no, kind, breed, look, born: 1 });
      if (!close) return;
      tell(`목장에 ${young}${subjectOf(young)} 태어났어요`);
      sound.play(kind, { up: work.up, pitch: 1.5 });
    },
    onHouse(mates) {
      const { name } = mates[0].folk;
      shown.glad = clock;
      mates.forEach(({ house, folk }) => note('move', { no: house.no, name: folk.name, from: folk.from }));
      tell(mates.length > 1 ? `불 곁에서 기다리던 이웃 ${mates.length}명이 새집에 들어갔어요` : `불 곁에서 기다리던 ${name}${subjectOf(name)} 새집에 들어갔어요`);
      save();
    },
    onMove(mate) {
      const { name, from } = mate.folk;
      const work = town.workBy(mate);
      note('move', { no: mate.house.no, name, from });
      sound.play('door', { late: 0.1 });
      sound.play('gain', { late: 0.3 });
      tell(`${VILLAGES[from].name}에서 ${name}${subjectOf(name)} 이사 왔어요${work ? `. 이제 ${titleOf(work)}에서 일해요` : ''}`);
    },
    onStrike({ kind }, up, from) {
      chips.burst({ up }, from, kind === 'lumber' ? 'wood' : 'stone');
      sound.play((kind === 'lumber' && 'chop') || (kind === 'forge' && 'anvil') || 'stone', { up, loud: 0.4 });
    },
  });
  const streets = buildStreets({ scene, mergeGeometries, paint: homes.paint, heightAt, landAt: earth.heightAt, homes, roads, town, tunnels, nature, landOf: (up) => countryAt(up) }); // 도시의 가로수, 신호등, 택시, 행인
  // 이웃에게 말을 건다.
  function chat({ mate, up }) {
    me.goal = null;
    face(flatten(wish.subVectors(up, me.up), me.up), 1);
    if (mate.house.seat) {
      tell(campChat(mate));
      return;
    }
    const work = town.workBy(mate);
    tell(chatOf(mate, { sky: weather.kind(), torn: Boolean(mate.house.torn), glad: mate.house.glad > game.months, moon: game.chance.moon, hushed: game.chance.moon.hush > game.months, season: feastOpen(mate.folk.from, game.months), yardless: noFeast(mate.folk.from) && !playYards().length, work, full: Boolean(work) && town.fullOf(work), stored: Boolean(work) && town.depotsBy(work).length > 0, ease: town.easeOf(mate.house), porter: Boolean(work) && town.crewOf(work) !== mate, rider: Boolean(town.rideOf(mate)), cozy: town.cozyOf(mate.house), fun: [...town.funBy(mate, 'place'), ...town.funBy(mate, 'decor')] }));
  }
  // 그 일터에서 지금 할 수 있는 일. 없으면 ''
  // inside: 건물 창 안에서 고르는 것인지
  function useOf(place, inside) {
    if (place.torn) return '지붕 고치기';
    if (RECIPES[place.kind].group === 'home') return darkAt(place.up) ? '잠자기' : '';
    if (!inside && peersOf(place).length) return planesIn(place) ? '비행기 타러 가기' : '배 타러 가기';
    if (RECIPES[place.kind].pad) return (canSummon(place) && '헬리콥터 부르기') || (growthOf(place) ? verbOfGrow(place) : '');
    if (RECIPES[place.kind].keeps) return '창고 열기';
    const brought = pensOf(place) || stallsIn(place) ? broughtTo(place).slice(0, spaceIn(place)) : [];
    if (brought.length) return `${crowdOf(brought)} 넣기`;
    if (stallsIn(place)) {
      if (horseFar() < RANCH.near) return spaceIn(place) > 0 ? `${horseName(game.horse)} 넣기` : '';
      return place.herd?.length && game.tools.saddle ? `${place.herd.at(-1).breed} 타기` : '';
    }
    if (RECIPES[place.kind].cooks) return '요리하기';
    if (RECIPES[place.kind].sells === true) return '쇼핑하기';
    if (hasDeck(place)) return '전망대에 오르기';
    if (place.stock) return `${ITEMS[yieldsOf(place).item].name} 챙기기`;
    if (isPatch(place)) return place.crop ? cropOf(place).verb : '';
    return leftAt(place.kind) ? `${titleOf(place)} 쓰기` : '';
  }
  function useWork(place, inside) {
    me.goal = null;
    if (!useOf(place, inside)) return;
    if (place.torn) {
      mendRoof(place);
      return;
    }
    if (RECIPES[place.kind].group === 'home') {
      lieDown(place);
      return;
    }
    if (!inside && peersOf(place).length) {
      openBuilding(place);
      return;
    }
    if (RECIPES[place.kind].pad) {
      if (canSummon(place)) summon(place);
      else openBuilding(place);
      return;
    }
    if (stallsIn(place)) {
      if (spaceIn(place) > 0 && broughtTo(place).length) stallIn(place);
      else if (horseFar() < RANCH.near) restHorse(place);
      else takeHorse(place, place.herd.at(-1));
      return;
    }
    if (pensOf(place) && spaceIn(place) > 0 && broughtTo(place).length) {
      penIn(place);
      return;
    }
    if (isPatch(place) && !place.stock) {
      goToRow(place);
      return;
    }
    if (RECIPES[place.kind].sells) {
      shop(place);
      return;
    }
    if (hasDeck(place)) {
      climbTower(place);
      return;
    }
    if (!place.stock) {
      stopPlan();
      endTalk();
      if (RECIPES[place.kind].keeps) openChest(place);
      else if (RECIPES[place.kind].cooks) pack.open('food');
      else pack.open(Object.keys(RECIPES).some((id) => RECIPES[id].at === place.kind && !RIDES[id] && !game.tools[id]) ? 'tool' : 'ride');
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
  // 전망대: 마천루 꼭대기에서 도시를 내려다본다. 그동안 나는 건물 안에 있어서 보이지 않는다. 끌면 둘러보고, 걷거나 단추를 누르면 내려온다.
  function climbTower(tower) {
    if (me.mounted) {
      dismount(() => climbTower(tower));
      return;
    }
    stopWork();
    stopPlan();
    endTalk();
    pack.close();
    quests.close();
    lore.close();
    openMenu(false);
    endPeek();
    held.clear();
    Object.assign(me, { goal: null, eyed: null, looked: null, target: null, show: null, lookout: tower });
    Object.assign(cam, { level: cam.pitchGoal, pitchGoal: CITY.deck.pitch });
    // 처음에는 집이 많은 쪽을 본다.
    const seen = town.hamlets().find(({ items }) => items.includes(tower));
    if (seen && seen.up.distanceTo(tower.up) * RADIUS > 3 * BODY) {
      flatten(push.subVectors(seen.up, tower.up), me.up);
      cam.swing = Math.atan2(wish.crossVectors(cam.north, push).dot(me.up), cam.north.dot(push));
    }
    sound.play('door', { up: tower.up });
    teach('lookout', '끌면 도시를 한 바퀴 둘러볼 수 있어요');
  }
  function leaveDeck() {
    if (!me.lookout) return;
    sound.play('door', { up: me.lookout.up });
    me.lookout = null;
    cam.pitchGoal = cam.level;
  }
  // 다른 일을 시작하면 저절로 내려온다.
  const mindDeck = () => { if (me.lookout && (me.goal || me.craft || me.plan || me.pave || me.hop || me.mounted || me.ferry || me.dance || me.fish || me.eat || me.fit || cam.peek || talking() || !$('pack').hidden || !homes.list.includes(me.lookout))) leaveDeck(); };
  // 거두기: 다음 줄 앞까지 걸어가서 한 줄을 거둔다. 가방에 자리가 있으면 이어서 다음 줄로 간다. 걷거나 단추를 누르면 그만둔다.
  function goToRow(field) {
    const { item } = yieldsOf(field);
    if (!field.crop || !homes.list.includes(field)) return;
    if (!store.free(item)) {
      tell('가방에 자리가 없어요. 물건을 만들거나 버리면 자리가 나요');
      return;
    }
    const [x, z] = rowSpot(field);
    const spot = spotBy(new THREE.Vector3(), field, [x, z]);
    me.goal = { up: spot, then: () => { if (field.crop) me.craft = { id: field.kind, reap: field, time: 0, beat: 0.2, up: spotBy(new THREE.Vector3(), field, [x, z - 1]) }; } };
  }
  function reap(seconds) {
    const { reap: field, time, beat, up } = me.craft;
    const [months, whole] = PATCH.hand;
    if (!field.crop || !homes.list.includes(field)) {
      stopCraft();
      return;
    }
    const step = Math.min(seconds, whole - time);
    Object.assign(me.craft, { time: time + step, beat: (beat + (seconds * 3) / whole) % 1 });
    game.months += (months * step) / whole;
    face(flatten(wish.copy(up), me.up), seconds);
    if (beat < 0.6 && me.craft.beat >= 0.6) {
      chips.burst({ up: beside(probe, me.up, me.forward, 0, BODY * 0.6) }, me.up, 'leaf');
      sound.play('reap');
    }
    if (me.craft.time < whole) return;
    me.craft = null;
    const { item } = yieldsOf(field);
    const n = Math.min(Math.ceil(field.full / cropOf(field).rows), field.crop, store.free(item));
    store.put(item, n);
    field.crop -= n;
    if (n) pop(`${ITEMS[item].name} +${n}`, me.up);
    if (n && !game.log.some(({ k, id }) => k === 'crop' && id === item)) note('crop', { id: item }, me.up);
    if (field.crop) goToRow(field);
    else sound.cheer();
    showBag();
    save();
  }
  // 다른 데 있는 헬리콥터를 그 헬기장으로 부를 수 있는지
  const canSummon = (pad) => heli() && !me.flying && !me.summon && !pad.tier && game.sky.up.distanceTo(pad.up) * RADIUS > HELI.far * BODY;
  // 그 건물의 다음 단계. 헬기장은 헬리콥터가 없을 때만, 한 번에 한 곳에서만 조립한다. 기관차는 이어진 역 가운데 한 곳에만, 버스는 이어진 정류장 가운데 한 곳에만 들인다. 관저는 그 나라의 이야기를 들어준 만큼만 키운다.
  function growthOf(item) {
    if (RECIPES[item.kind].rail) return freight.lineOf(item)?.stations.some((other) => other !== item && steamOf(other)) ? undefined : nextOf(item);
    if (RECIPES[item.kind].bus) return transit.lineOf(item)?.stops.some((other) => other !== item && busesIn(other)) ? undefined : nextOf(item);
    if (isOffice(item)) return chaptersIn(item.home) >= (item.tier || 0) + 2 ? nextOf(item) : undefined;
    if (nextOf(item)?.city > town.stageAt(item.up)) return undefined; // 가게와 빌딩은 마을이 자란 만큼만 키운다.
    if (!RECIPES[item.kind].pad) return nextOf(item);
    const begun = padsNow().find(({ tier }) => tier);
    return heli() || (begun && begun !== item) ? undefined : nextOf(item);
  }
  // 만들기나 챙기기처럼 곁에서 할 일이 있는 건물. RECIPES의 at이 가리키는 대장간도 여기에 든다.
  const worksNow = () => homes.list.filter(({ mine, built, kind }) => mine && built === 1 && RECIPES[kind].group === 'work');
  const doorsNow = () => homes.list.filter((item) => item.mine && item.built === 1 && (RECIPES[item.kind].sells === true || hasDeck(item))); // 들어가서 할 일이 있는 백화점과 마천루
  // 그 종류의 일터 가운데 가장 가까운 것. least: 이만큼은 키운 것만. 없으면 undefined
  function workOf(kind, least = 0) {
    const list = worksNow().filter((item) => item.kind === kind && (item.tier || 0) >= least);
    return list.length ? nearestOf(list) : undefined;
  }
  const farFrom = ({ up }) => up.distanceTo(me.up) * RADIUS;
  // 그 일터에서 아직 만들 것이 남았는지
  const leftAt = (kind) => Object.keys(RECIPES).some((id) => RECIPES[id].at === kind && (RIDES[id] ? !has(id) && !lockOf(id) : !game.tools[id]));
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

  /* 관저: 나라마다 하나씩 짓고, 그 나라 안에서는 무엇이든 더 빨리 짓는다(offices.js) */
  const offices = { news: -1, list: [] }; // 내 관저들. 건물이 달라졌을 때만 다시 고른다.
  function officesNow() {
    if (offices.news !== homes.news()) Object.assign(offices, { news: homes.news(), list: homes.list.filter((item) => item.mine && isOffice(item)) });
    return offices.list;
  }
  const officeIn = (home) => officesNow().find((item) => item.home === home);
  // 지금 서 있는 나라. 만들기 화면의 카드마다 물어보므로 조금이라도 움직였을 때만 다시 찾는다.
  const stoodIn = { up: new THREE.Vector3(), name: '' };
  function landHere() {
    if (stoodIn.up.distanceTo(me.up) * RADIUS > BODY * 0.3) Object.assign(stoodIn, { up: stoodIn.up.copy(me.up), name: countryAt(me.up) });
    return stoodIn.name;
  }
  // 마을이 없는 나라에서 이야기를 대신하는 명소
  const storyIn = (home) => wondersNow.find((id) => RECIPES[id].land === home && !GRANDS[id]);
  // 그 나라의 이야기를 몇 장까지 들어줬는지(0~4). 관저를 여기까지 키울 수 있다. 저장하지 않고 그때그때 센다.
  // 마을이 여럿이면 가장 많이 들어준 마을, 마지막 장은 마을이 바라던 명소다. 마을이 없으면 명소의 표지판 읽기, 터, 뼈대, 완성이 한 장씩이다.
  function chaptersIn(home) {
    const seats = villages.all.filter((village) => village.home === home);
    if (seats.length) return Math.max(...seats.map((village) => (villages.seatOf(village.id) ? TRUST.after + 1 : Math.min(helpsOf(village), TRUST.after))));
    const id = storyIn(home);
    const own = id && myWonder(id);
    return own?.built === 1 ? Math.min(2 + (own.tier || 0), 4) : Number(Boolean(id) && drawnFor(id));
  }
  // 그 나라에 관저를 둘 수 없는 까닭. moving: 옮기는 중이면 그 관저
  function whyOffice(home, moving) {
    if (moving) return moving.home === home ? '' : '관저는 나라 밖으로 옮길 수 없어요';
    if (!OFFICES[home]) return '나라 안에만 지을 수 있어요';
    const own = officeIn(home);
    if (own) return `${titleOf(own)}${subjectOf(titleOf(own))} 벌써 있어요`;
    return chaptersIn(home) ? '' : strangeWhy(home);
  }
  // 그 나라의 집과 꾸미기의 모습, 옷, 요리를 배웠는지. 백화점과 빌딩도 배운 나라에만 짓는다. 태어난 나라와 이름 없는 땅은 처음부터 안다. 저장하지 않는다.
  const learned = (land) => !land || land === game.home || chaptersIn(land) >= (villagesIn(land).length ? LEARN.help : LEARN.site);
  // 아직 배우지 않은 나라면 무엇부터 해야 하는지
  function strangeWhy(home) {
    if (villagesIn(home).length) return '이 나라 마을의 부탁부터 들어줘요';
    return drawnFor(storyIn(home)) ? `${RECIPES[storyIn(home)].name}의 터부터 닦아요` : '이 나라의 표지판부터 읽어봐요';
  }
  // 만들기 화면의 카드에 적는 말
  function startWord() {
    const home = landHere();
    return OFFICES[home] && !officeIn(home) ? `${home}에서는 ${OFFICES[home][0][0]}부터 시작해요` : '';
  }
  // 다음 단계로 키우려면 무엇이 먼저인지. 지금 키울 수 있거나 다 키웠으면 ''
  function nextWord(item) {
    const next = nextOf(item);
    if (!next || growthOf(item)) return '';
    const name = next.name(item);
    const goal = `${name}${intoOf(name)} 키울 수 있어요`;
    const tier = item.tier || 0;
    if (villagesIn(item.home).length) return `${tier > 1 ? '마을의 마지막 소원까지' : '마을의 이야기를 한 장 더'} 들어주면 ${goal}`;
    return `${RECIPES[storyIn(item.home)].name}의 ${['터를 닦으면', '뼈대를 세우면', '마지막 손질까지 하면'][tier]} ${goal}`;
  }
  // 그 나라에서 짓고, 키우고, 옮기고, 뚫는 시간이 몇 배인지. 도구, 탈것, 요리는 손으로 하는 일이라 관저가 돕지 않는다.
  function paceIn(id, home) {
    const own = ['tool', 'ride', 'food'].includes(RECIPES[id].group) ? null : officeIn(home);
    return own?.built === 1 ? OFFICE.pace[own.tier || 0] : 1;
  }
  const hasteNow = () => (town.blessed('haste') ? WONDER.haste : 1); // 빅벤은 온 세상에서 돕는다.
  // 그만큼 줄어든 시간을 부르는 말. step: 키우거나 뚫는 일이면 그 단계 { takes, months }
  const spanOf = (id, home, { takes, months } = RECIPES[id]) => lessOf(takes, months, paceIn(id, home) * hasteNow());

  /* 집 자리 고르기 */
  const sizeOf = (id) => RECIPES[id].size || HOME_SIZE[id]?.size || 0.7; // 산 깎기는 건물이 아니라서 불을 피우는 자리만 있으면 된다.
  // 산에 하는 일. 누른 자리에서 알맞은 산기슭을 찾아준다.
  const onHills = (id) => Boolean(RECIPES[id].foot || RECIPES[id].bore || RECIPES[id].level);
  const byStand = (id) => ['wood', 'stone'].includes(RECIPES[id].field); // 이름난 숲이나 돌산에 붙여 짓는 것
  // 누른 자리에서 가장 가까운 알맞은 자리를 찾아 붙는 것: 산에 하는 일, 바닷가에 짓는 항구, 숲과 돌산에 붙이는 나무꾼 집과 채석장
  const snaps = (id) => onHills(id) || byStand(id) || Boolean(RECIPES[id].shore);
  const slotsOf = (home) => (COUNTRIES[home]?.slots || OTHER_SLOTS[home]) + TRUST.slots * homes.list.filter(({ mine, seat }) => mine && seat && VILLAGES[seat].home === home).length;
  const housesIn = (home) => homes.list.filter((item) => item.mine && item.home === home && RECIPES[item.kind].group === 'home').length;
  const BLOCKS = { rock: '바위를 캐면 자리가 나요', iron: '철광석을 캐면 자리가 나요', spring: '샘이 있어서 안 돼요', mountain: '산이 있어서 안 돼요', wood: '숲이 빽빽해요. 나무꾼 집이 베어낸 데에는 자리가 나요', house: '다른 집과 너무 붙어 있어요', feast: '축제 마당이에요. 축제가 끝나면 자리가 나요', field: '밭을 밟으면 안 돼요. 조금 비켜요' };
  const steepWhy = (up) => (hilly(up) ? BLOCKS.mountain : BLOCKS.wood); // onSlope인 자리에 못 짓는 까닭
  // up에서 far(사람 키의 몇 배) 안에 걸리는 것이 있으면 그 까닭. clears: 나무와 바위는 지을 때 치우는 넓은 건물인지
  // own: 지으려는 명소의 이름, skip: 있어도 되는 것들(그 명소가 설 빈터와 유적)
  // soil: 밭을 일구려는 것이면 밭과 겹치는지는 따로 본다(whyPatch).
  function inWay(up, far, { moving, own, skip = [], clears, soil }) {
    const plot = sights.plotBy(up, far);
    if (plot && plot.id !== own) return myWonder(plot.id) ? BLOCKS.house : emptyFor(plot.id);
    const dig = !own && canals.keeps(up, far);
    if (dig) return drawnFor(dig) ? `${RECIPES[dig].name}${subjectOf(RECIPES[dig].name)} 지나갈 자리예요. 비워둬요` : '깃발이 줄지어 서 있어요. 비워둬요';
    if (!own && wall.keeps(up, far)) return drawnFor('greatwall') ? '만리장성이 지나갈 자리예요. 비워둬요' : '옛 담장의 흔적이 있어요. 비워둬요';
    const open = feasts.now();
    if (open && !open.bare && open.up.distanceTo(up) * RADIUS < (3.4 + far) * BODY) return BLOCKS.feast;
    const kept = chance.keeps(up, far);
    if (kept) return kept;
    if (!soil && homes.fieldsNow().some((field) => overPatch(field, up, far))) return BLOCKS.field;
    let why = '';
    nature.around(up, 0.03, (node, distance) => {
      if (moving && (node === moving.node || moving.poles.includes(node))) return;
      if (skip.some((item) => node === item.node || item.poles.includes(node))) return;
      const tree = TREE_KINDS.includes(node.kind);
      if (clears && !node.planted && (tree || node.kind === 'rock')) return;
      const room = tree ? (node.full || node.size) * 0.26 : girth(node);
      if (distance < room + far * BODY) why ||= node.wood ? BLOCKS.wood : tree ? '나무를 베면 자리가 나요' : BLOCKS[node.kind];
    });
    return why;
  }
  // 밭을 일굴 땅인지. 네모난 밭 안을 골고루 짚어 본다. 안 되면 까닭을 돌려준다. 자리를 고르는 동안 계속 묻지만 옮겼을 때만 다시 센다.
  function whyPatch({ up, way: facing, felt = {} }) {
    if (felt.at?.distanceTo(up) < 1e-7 && felt.way.dot(facing) > 0.99999 && clock - felt.clock < 0.4) return felt.why;
    const plot = { up, way: facing };
    const say = () => {
      if (Math.abs(spotOf(up).lat) > PATCH.cold) return '너무 추워서 싹이 안 나요. 따뜻한 쪽으로 가봐요';
      let [low, high, why] = [Infinity, 0, ''];
      feelPatch(plot, heightAt, (tall, at) => {
        if (!tall) why ||= '밭이 바다에 잠겨요. 조금 안쪽을 눌러요';
        else if (onSlope(at)) why ||= steepWhy(at);
        else if (roads.near(at, ({ wide }) => wide + 0.1 * BODY)) why ||= '길이 지나가는 자리예요. 먼저 걷어내요';
        [low, high] = [Math.min(low, tall), Math.max(high, tall)];
      });
      if (why) return why;
      if (high - low > PATCH.bump * BODY) return '땅이 너무 울퉁불퉁해서 물이 한쪽으로 쏠려요. 평평한 데를 눌러요';
      const shut = inWay(up, PATCH.deep, { soil: true, clears: true, skip: homes.list });
      if (shut) return shut;
      if (homes.fieldsNow().some((field) => crossPatch(plot, field))) return '다른 밭과 겹쳐요. 곁에 나란히 붙여요';
      if (homes.list.some((item) => !isPatch(item) && overPatch(plot, item.up, HOME_SIZE[item.kind].size * 0.94))) return BLOCKS.house;
      nature.around(up, 0.03, (node) => {
        if (!overPatch(plot, node.up, TREE_KINDS.includes(node.kind) ? 0.2 : (girth(node) / BODY) * 0.94)) return;
        if (node.planted) why ||= '심은 나무를 베면 자리가 나요';
        else if (!TREE_KINDS.includes(node.kind) && node.kind !== 'rock') why ||= BLOCKS[node.kind];
      });
      if (why) return why;
      if (villages.list.some(({ folk }) => overPatch(plot, folk.up, 1.2))) return '마을 사람이 다니는 자리예요';
      return game.sky && overPatch(plot, game.sky.up, 1) ? `${rideInSky().name}${subjectOf(rideInSky().name)} 있는 자리예요` : '';
    };
    return Object.assign(felt, { at: up.clone(), way: facing.clone(), clock, why: say() }).why;
  }
  // 활주로가 곧게 놓일 땅인지. 공항보다 길어서 양 끝을 따로 본다. 안 되면 까닭을 돌려준다.
  const RUNWAY_ENDS = [-1, 1].map((s) => [s * 3.2, AIRPORT.strip]);
  function whyStrip(place, except) {
    const middle = heightAt(place.up);
    for (let i = 0; i <= 6; i += 1) {
      for (const z of [AIRPORT.strip - 0.7, AIRPORT.strip + 0.7]) {
        spotBy(probe, place, [(i / 3 - 1) * AIRPORT.half, z]);
        if (!heightAt(probe)) return '활주로가 바다에 빠져요. 돌리거나 조금 옮겨요';
        if (onSlope(probe)) return `활주로에 ${nature.woodAt(probe) ? '숲이' : '산이'} 걸려요. 돌리거나 조금 옮겨요`;
        const [over, under] = AIRPORT.bump;
        const rise = (heightAt(probe) - middle) / BODY;
        if (rise > over || rise < -under) return '땅이 울퉁불퉁해서 비행기가 덜컹거려요. 돌리거나 조금 옮겨요';
      }
    }
    const ends = RUNWAY_ENDS.map((at) => spotBy(new THREE.Vector3(), place, at));
    return ends.map((end) => inWay(end, 0.95, except) || (roads.near(end, ({ wide }) => BODY + wide) && '길이 지나가는 자리예요. 먼저 걷어내요')).find(Boolean) || '';
  }
  // moving: 옮기는 중이면 그 건물. 자기 자신에게는 막히지 않는다.
  function whyPlan({ id, up, way: facing, vein, lode, famous, bored, hill, moving, shore, cramped, fixed, felt, tied }) {
    if (fixed) return whySite(id, up);
    if (RECIPES[id].soil) return whyPatch({ up, way: facing, felt });
    if (RECIPES[id].bore) return bored.why || whyDoor(bored.a) || (whyDoor(bored.b) && `반대쪽: ${whyDoor(bored.b)}`) || '';
    if (RECIPES[id].level) return hill.why;
    const size = sizeOf(id);
    if (RECIPES[id].field && !fieldAt(RECIPES[id].field, up)) return `${FIELDS[RECIPES[id].field].no}. ${spotFor(id).full} 쪽으로 가봐요`;
    if (RECIPES[id].foot && !vein) return { peak: '이름난 산은 아껴두고 다른 산을 파요', crag: '돌산에는 돌뿐이에요. 채석장을 지어요' }[famous] || '산기슭에만 지을 수 있어요. 산 쪽을 눌러요';
    if (!moving && RECIPES[id].city > town.stageAt(up)) return whyCity(RECIPES[id].city);
    if (RECIPES[id].foot && !lodes.has(id, lode)) return '이 산은 텅 비었어요. 다른 산을 눌러요';
    if (RECIPES[id].field && !lodes.has(id, fieldAt(RECIPES[id].field, up).name)) return FIELDS[RECIPES[id].field].empty;
    if (RECIPES[id].shore && !shore) return cramped ? '여기는 물길이 좁아서 배가 못 들어와요. 조금 옆의 물가를 눌러요' : '물가에만 지을 수 있어요. 바다와 땅이 만나는 데를 눌러요';
    if (!heightAt(up)) return '땅 위에만 할 수 있어요';
    const taken = RECIPES[id].trucks && freight.whyRoom({ up }, moving);
    if (taken) return taken === 'none' ? '창고 곁에만 지을 수 있어요. 짐차는 창고에서 싣고 내려요' : `가까운 창고는 벌써 ${titleOf(taken)}에서 써요. 다른 창고 곁으로 가요`;
    const except = { moving, skip: tied ? [tied] : [], clears: Boolean(RECIPES[id].planes || RECIPES[id].clears) };
    flatten(north.set(0, 1, 0.01), up);
    if (RECIPES[id].size && mountains.barren({ kind: id, up })) return '너무 높거나 가팔라서 나무가 못 자라요';
    const steep = (spot) => ({ stone: () => (mountains.at(spot)?.rise || 0) > 0.25, wood: () => hilly(spot) }[RECIPES[id].field] || (() => onSlope(spot)))(); // 채석장은 돌산의 발치에, 나무꾼 집은 숲 어귀에 걸쳐도 된다.
    if ((!RECIPES[id].size && steep(up)) || nature.woodAt(up)) return steepWhy(up);
    for (let i = 0; i < 10 && !RECIPES[id].shore; i += 1) {
      if (!heightAt(beside(probe, up, north, i * 0.628, (size + 0.25) * BODY))) return '땅 끝이라 자리가 모자라요';
      if (!RECIPES[id].size && steep(probe)) return steepWhy(probe);
    }
    const why = inWay(up, size * 0.94, except) || (RECIPES[id].planes && whyStrip({ up, way: facing }, except));
    if (why) return why;
    if (homes.list.some(({ kind, up: at }) => (HOME_SIZE[kind].deck || kind === 'tunnel') && at.distanceTo(up) * RADIUS < (HOME_SIZE[kind].size + size * 0.94) * BODY)) return BLOCKS.house;
    if (villages.list.some((village) => village.id !== moving?.seat && village.folk.up.distanceTo(up) * RADIUS < (size + 1) * BODY)) return '마을 사람이 다니는 자리예요';
    if (moving?.seat) {
      // 모닥불은 마을 안에서만 옮기고, 앞에는 마을 사람이 설 자리가 있어야 한다.
      const center = villages.list.find((village) => village.id === moving.seat).up;
      if (center.distanceTo(up) * RADIUS > TRUST.far || countryAt(up) !== moving.home) return '마을에서 너무 멀어요. 이웃들이 불을 못 찾아요';
      spotBy(probe, { up, way: flatten(new THREE.Vector3().copy(facing), up) }, [0, TRUST.folk]);
      if (!heightAt(probe) || onSlope(probe)) return '앞쪽에 마을 사람이 설 자리가 없어요. 돌려봐요';
      let shut = false;
      nature.around(probe, 0.01, (node, distance) => { shut ||= node !== moving.node && distance < (TREE_KINDS.includes(node.kind) ? node.size * 0.12 : wallOf(node)) + 0.35 * BODY; });
      if (shut) return '앞쪽에 마을 사람이 설 자리가 없어요. 돌려봐요';
    }
    if (!RECIPES[id].over && roads.near(up, ({ wide }) => (size + 0.2) * BODY + wide)) return '길이 지나가는 자리예요. 먼저 걷어내요';
    if (game.sky && game.sky.up.distanceTo(up) * RADIUS < (size + 1) * BODY) return `${rideInSky().name}${subjectOf(rideInSky().name)} 있는 자리예요`;
    const home = countryAt(up);
    if (RECIPES[id].group === 'office') return whyOffice(home, moving);
    if (RECIPES[id].local && !moving && !learned(home)) return strangeWhy(home);
    return RECIPES[id].group === 'home' && moving?.home !== home && housesIn(home) >= slotsOf(home) ? `${home || '이 땅'}에는 집을 더 지을 수 없어요` : '';
  }
  // 마을이 아직 작아서 못 짓는 까닭. 다른 데에 넉넉히 큰 마을이 있으면 그리로 가라고 한다.
  const biggest = () => Math.max(0, ...town.hamlets().map(({ stage }) => stage)); // 가장 크게 자란 내 마을의 단계
  const whyCity = (need) => (biggest() < need ? `이웃이 더 모여 ${STAGES[need].called} 되면 지을 수 있어요` : `${STAGES[need].name} 안에만 지을 수 있어요. 집이 모인 데를 눌러요`);
  // 명소의 터에 다른 것이 걸려 있는지. 터를 비워두기 전에 지은 것만 걸린다. 나무와 바위는 지을 때 치운다.
  function whySite(id, up) {
    const size = sizeOf(id) * 0.94;
    const skip = homes.list.filter(({ kind }) => kind === id || kind === `plot ${id}`);
    if (inWay(up, size, { own: id, skip, clears: true })) return '터에 다른 것이 서 있어요. 옮기거나 허물면 지을 수 있어요';
    return roads.near(up, ({ wide }) => size * BODY + wide) ? '터에 길이 지나가요. 먼저 걷어내요' : '';
  }
  // 터널 문을 못 내는 까닭. 나무와 바위는 뚫을 때 치운다.
  function whyDoor(up) {
    let why = '';
    nature.around(up, 0.03, (node, distance) => {
      if (node.kind === 'mountain' || distance > girth(node) + 2.1 * BODY) return;
      if (node.planted) why ||= '심은 나무를 베면 자리가 나요';
      else if (!TREE_KINDS.includes(node.kind) && node.kind !== 'rock') why ||= BLOCKS[node.kind];
    });
    if (villages.list.some(({ folk }) => folk.up.distanceTo(up) * RADIUS < 3.4 * BODY)) return '마을 사람이 다니는 자리예요';
    return why || (homes.list.some(({ kind, up: at }) => HOME_SIZE[kind].deck && at.distanceTo(up) * RADIUS < (HOME_SIZE[kind].size + 2.1) * BODY) ? BLOCKS.house : '');
  }
  const kmOf = (length) => Math.round(((length * BODY) / RADIUS) * EARTH_KM);
  const boreMonths = (length) => Math.round(TUNNEL.months[0] + length / TUNNEL.months[1]);
  // 산을 뚫을 자리. 돌리기를 누르지 않았으면 뚫을 수 있는 쪽을 골라준다.
  function hugBore(plan, near) {
    plan.near = near.clone();
    const tries = plan.chosen ? [plan.turn] : TUNNEL.turns.map((_, i) => i);
    let found = null;
    for (const turn of tries) {
      const next = tunnels.survey(near, turn);
      if (!found || !next.why) [found, plan.turn] = [next, turn];
      if (!next.why || !next.a) break;
    }
    plan.bored = found;
    plan.up.copy(found.a || near);
    if (found.way) plan.way.copy(found.way).negate();
    plan.home = countryAt(plan.up);
    if (found.m) seeHill(plan, found.m);
    const words = found.length && !found.why ? `길이 ${kmOf(found.length).toLocaleString('ko-KR')}km, 뚫는 데 ${spanOf(plan.id, plan.home, { takes: MONTHS[boreMonths(found.length)], months: boreMonths(found.length) })} 걸려요` : '';
    if (words && words !== plan.told) tell(words);
    plan.told = words;
  }
  const MONTHS = ['', '한 달', '두 달', '석 달', '넉 달', '다섯 달', '여섯 달', '일곱 달', '여덟 달', '아홉 달', '열 달', '열한 달', '한 해'];
  // 깎을 산. 한 번 깎으면 얼마나 남는지는 cutOf가 정한다.
  const cutOf = ({ k }) => (k > 0.8 ? 0.7 : k > 0.5 && 0.42) || 0;
  function hugLevel(plan, near) {
    const m = mountains.at(near)?.m || mountains.closest(near, 12);
    plan.near = near.clone();
    plan.up.copy(near);
    plan.hill = { m, why: '' };
    if (!m) plan.hill.why = '산 쪽을 눌러요';
    else if (m.id) plan.hill.why = '이름난 산은 아껴둬요. 다른 산을 골라요';
    else if (m.crag) plan.hill.why = '돌산은 캐는 만큼 저절로 낮아져요. 다른 산을 골라요';
    else if (worksNow().some(({ kind, up }) => RECIPES[kind].foot && mountains.closest(up, 12) === m)) plan.hill.why = '광산이 있는 산이에요. 광산을 허물면 깎을 수 있어요';
    else if (tunnels.list.some(({ lane }) => tunnels.hillsOn(lane).includes(m))) plan.hill.why = '터널이 지나는 산이에요. 터널을 허물면 깎을 수 있어요';
    if (!m) return;
    seeHill(plan, m);
    // 내게서 가까운 산기슭에 불을 피운다.
    const foots = mountains.footOf(m, 48).filter((up) => heightAt(up) > 0 && (mountains.at(up)?.rise || 0) < 0.6);
    if (foots.length) plan.up.copy(nearestOf(foots.map((up) => ({ up }))).up);
    else plan.hill.why ||= '불을 피울 자리가 없어요. 다른 산을 골라요';
    const { vein } = veins.find((each) => each.m === m) || {};
    const left = { 0.7: '세 번', 0.42: '두 번', 0: '한 번' }[cutOf(m)];
    const words = plan.hill.why ? '' : `${vein.name}의 산이에요. ${left}${left === '세 번' ? ' 깎으면' : ' 더 깎으면'} 평평한 땅이 돼요`;
    if (words && words !== plan.told) tell(words);
    plan.told = words;
  }
  // 산이 다 보이게 물러난다.
  function seeHill(plan, m) {
    if (plan.seen === m) return;
    plan.seen = m;
    const wide = Math.min(Math.max(m.wide * m.k * (camera.aspect < 1 ? 2.6 : 1.9), 24), 90) * BODY;
    if (cam.goal < wide) Object.assign(cam, { back: (cam.goal === cam.wide && cam.back) || cam.goal, wide, goal: wide });
  }
  const hugHill = (plan, near) => (RECIPES[plan.id].shore ? hugShore : byStand(plan.id) ? hugField : RECIPES[plan.id].foot ? hugFoot : RECIPES[plan.id].bore ? hugBore : hugLevel)(plan, near);
  // 뚫을 길이나 깎을 산을 점으로 보여준다.
  function showHill(plan) {
    const kind = (plan && ((RECIPES[plan.id].bore && 'bore') || (RECIPES[plan.id].level && 'level'))) || '';
    if (!kind && !shown.hill) return;
    shown.hill = kind;
    const scale = Math.max(cam.away * 0.0042, 0.1 * BODY);
    if (kind === 'level') tunnels.circle(plan.hill.m, scale, plan.why);
    else tunnels.preview(plan?.bored, scale, (up) => homes.shapeBy({ kind: 'tunnel', up, home: countryAt(up) }));
  }
  // 항구가 설 물가. near에서 가까운 물가부터 살펴서, 뒤는 땅이고 앞은 배가 드나들 바다인 곳에 앞을 바다로 두고 세운다. 못 찾으면 plan.shore가 false다.
  const [GROUND, WATERS] = [[[-1.9, -1.4], [1.9, -1.4], [-1.7, 0.5], [1.7, 0.5], [0, -2.2]], [[0, 3], [-2.2, 4], [2.2, 4], [-2.8, 5.6], [2.8, 5.6], [0, 5.6], [-2, 8], [2, 8], [0, 12]]];
  function fitsShore(place) {
    const at = (spot) => spotBy(probe, place, spot);
    return GROUND.every((spot) => heightAt(at(spot)) > 0 && !onSlope(probe)) && WATERS.every((spot) => !heightAt(at(spot))) && harbors.seaBy(harbors.berthOf(place));
  }
  function hugShore(plan, near) {
    Object.assign(plan, { near: near.clone(), shore: false });
    plan.up.copy(near);
    const [land, east] = [heightAt(near) > 0, flatten(new THREE.Vector3(0, 1, 0.01), near)];
    const edges = [];
    for (let i = 0; i < 24; i += 1) {
      for (let far = 0.3; far < 10; far += 0.3) {
        if (heightAt(beside(probe, near, east, i * 0.2618, far * BODY)) > 0 === land) continue;
        edges.push({ far, up: probe.clone() });
        break;
      }
    }
    plan.cramped = edges.length > 0;
    edges.sort((a, b) => a.far - b.far).some(({ up: edge }) => {
      // 둘레의 바다가 있는 쪽이 앞이다.
      const out = new THREE.Vector3();
      for (let i = 0; i < 16; i += 1) out.addScaledVector(push.subVectors(beside(probe, edge, east, i * 0.3927, 2.6 * BODY), edge), heightAt(probe) ? -1 : 1);
      if (out.lengthSq() < BODY * BODY) return false;
      flatten(out, edge);
      const back = beside(new THREE.Vector3(), edge, out, Math.PI, 2.4 * BODY);
      let far = 0;
      while (far < 6 && heightAt(beside(probe, back, out, 0, far * BODY))) far += 0.1;
      const up = beside(new THREE.Vector3(), back, out, 0, (far - HARBOR.back) * BODY);
      const way = flatten(out, up);
      if (!fitsShore({ up, way })) return false;
      const why = whyPlan({ ...plan, up, way, shore: true });
      if (why && plan.shore) return false;
      plan.shore = true;
      plan.up.copy(up);
      plan.way.copy(way);
      return !why;
    });
  }
  // 산이나 숲의 둘레에서 지을 자리. middle에서 near 쪽으로 from부터 to(키)까지 나아가며 처음으로 되는 데를 찾고, 막혔으면 옆으로 조금씩 돌아간다. 없으면 null
  function seatBy(plan, middle, near, from, to) {
    const out = flatten(new THREE.Vector3().subVectors(near, middle), middle);
    let second = null; // 자리는 되는데 나무 같은 것에 막힌 곳
    for (const turn of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.75, -0.75]) {
      for (let far = from; far < to; far += 0.3) {
        const up = beside(new THREE.Vector3(), middle, out, turn, far * BODY);
        const why = whyPlan({ ...plan, up });
        if (why === BLOCKS.mountain || why === BLOCKS.wood) continue; // 아직 비탈이나 나무에 걸린다.
        if (heightAt(up)) second ||= up;
        if (!why) second = up;
        if (!why || !heightAt(up)) break;
      }
      if (second && !whyPlan({ ...plan, up: second })) break;
    }
    return second;
  }
  // 채석장은 돌산의 발치에, 나무꾼 집은 숲 어귀에 등을 대고 세운다. 돌리기를 누르면 보는 쪽은 그대로 둔다.
  function hugField(plan, near) {
    plan.near = near.clone();
    plan.up.copy(near);
    const { field } = RECIPES[plan.id];
    const spot = FIELDS[field].spots.reduce((a, b) => (b.up.distanceTo(near) < a.up.distanceTo(near) ? b : a));
    if (spot.up.distanceTo(near) * RADIUS > (spot.far + 4) * BODY) return;
    const m = field === 'stone' ? cragBy(spot.name) : null;
    if (m && !m.k) return; // 산을 다 캐서 평평해진 땅에는 아무 데나 짓는다.
    const wide = m ? m.wide * m.k : spot.wide;
    const size = sizeOf(plan.id);
    const side = near.distanceTo(spot.up) * RADIUS < BODY ? me.up : near;
    let from = wide * 0.35;
    if (!m) {
      // 누른 데가 숲 밖이면 남은 나무에 닿을 때까지 안쪽으로 당긴다.
      const out = flatten(new THREE.Vector3().subVectors(side, spot.up), spot.up);
      const thick = (far) => nature.woodAt(beside(probe, spot.up, out, 0, far * BODY));
      from = Math.min((near.distanceTo(spot.up) * RADIUS) / BODY, wide + size);
      while (from > 0.6 && !thick(from - 0.3)) from -= 0.3;
    }
    const seat = seatBy(plan, spot.up, side, from, wide + size + (m ? 2 : 1));
    if (seat) plan.up.copy(seat);
    if (!plan.turned) plan.way.copy(flatten(new THREE.Vector3().subVectors(plan.up, spot.up), plan.up));
    if (m) seeHill(plan, m);
  }
  // 광산이 들어설 산기슭. near에서 가까운 산의 기슭에 등을 산에 대고 세운다. 못 찾으면 plan.vein이 null이다.
  function hugFoot(plan, near) {
    const m = mountains.at(near)?.m || mountains.closest(near, 12);
    Object.assign(plan, { near: near.clone(), vein: m ? veinOf(m) : null, lode: mountains.ranges.indexOf(m), famous: (m?.id && 'peak') || (m?.crag && 'crag') || '' });
    plan.up.copy(near);
    if (!plan.vein) return;
    const seat = seatBy(plan, m.up, near, m.wide * m.k * 0.35, m.wide * m.k + sizeOf(plan.id) + 2);
    if (seat) plan.up.copy(seat);
    else plan.vein = null;
    plan.way.copy(flatten(new THREE.Vector3().subVectors(plan.up, m.up), plan.up));
    if (!plan.vein || plan.told === plan.vein.name + plan.vein.ore) return;
    plan.told = plan.vein.name + plan.vein.ore;
    tell(`${plan.vein.name}${closedEnd(plan.vein.name) ? '이에요' : '예요'}. ${plan.vein.tale}`);
  }
  function startPlan(id) {
    if (RECIPES[id].land) {
      if (!whyNot(id)) seeSite(id);
      return;
    }
    if (!pack.enough(id) || whyNot(id)) return;
    // 숲이나 철산처럼 정해진 데에만 짓는 것이면, 멀리 있을 때는 어디인지부터 보여준다.
    const { field } = RECIPES[id];
    if (field) {
      const spot = spotFor(id);
      if (farFrom(spot) > (spot.far || FIELDS[field].far) * BODY + LIFE.plan) {
        pack.close();
        peekAt(spot.up, spot.full);
        tell(`${FIELDS[field].no}. 가장 가까운 곳은 ${spot.full}${closedEnd(spot.full) ? '이에요' : '예요'}`);
        return;
      }
    }
    if (me.mounted) dismount(() => startPlan(id));
    else beginPlan(id);
  }
  // 명소의 터를 본다. 멀리 있어도, 재료가 모자라도 다 지은 모습을 미리 보고 곁에 창고와 길을 준비할 수 있다. 가까이 있으면 그 자리에서 바로 짓는다.
  function seeSite(id) {
    const { up, way } = plotAt(id);
    beginPlan(id, { up: up.clone(), way: way.clone(), pinned: true, fixed: true });
  }
  // more: 옮기는 중이면 { moving 그 건물, 그 건물의 모습 }, 자리가 정해져 있으면 { up, way, pinned, fixed }
  function beginPlan(id, more) {
    endPeek();
    stopWork();
    me.goal = null;
    me.plan = { id, kind: id, up: new THREE.Vector3(), way: cam.north.clone().negate(), pinned: false, grab: null, why: '', turn: 0, near: null, style: me.taste[id] || '', ...(RECIPES[id].soil && { show: true, felt: {} }), ...(RECIPES[id].land && { tier: WONDERS[id].moves ? 0 : stepsOf(id).length }), ...more }; // 나라의 명소는 다 지은 모습으로 자리를 고른다.
    // 화면이 좁으면 모형이 옆으로 잘리지 않게 조금 물러난다. 다 짓고 걷기 시작하면 aim이 되돌린다.
    const wide = Math.max(((sizeOf(id) * 2 + 1.9) * BODY) / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), RECIPES[id].land ? shapeOf(me.plan).tall * 2.6 * BODY : 0, RECIPES[id].group === 'office' ? sizeOf(id) * 6 * BODY : 0);
    if (cam.goal < wide) Object.assign(cam, { back: (cam.goal === cam.wide && cam.back) || cam.goal, wide, goal: wide });
    pack.close();
    if (narrow()) openSack(false, false); // 작은 화면에서는 재료창이 모형을 가린다.
    teach(`plan ${['bore', 'level', 'foot', 'shore', 'size', 'chain', 'land', 'planes', 'soil'].find((way) => RECIPES[id][way]) || ''}`, (RECIPES[id].land && '여기가 터예요. 비워둘 테니 곁에 창고와 길부터 놓아도 좋아요') || (RECIPES[id].planes && '활주로까지 놓을 넓은 땅을 눌러요. 나무와 바위는 알아서 치워요') || (RECIPES[id].soil && '밭을 일굴 땅을 눌러요. 고장마다 잘 자라는 것이 달라요') || (RECIPES[id].chain && '누른 쪽으로 담장이 뻗어요. 한 칸을 지으면 그 끝에서 이어져요') || (RECIPES[id].bore && '산을 누르면 그 기슭에서 반대쪽까지 곧게 뚫어요') || (RECIPES[id].level && '깎을 산을 눌러요') || (RECIPES[id].foot && '산을 누르면 그 산기슭에 자리를 잡아요') || (RECIPES[id].shore && '바닷가를 누르면 물가에 붙어서 바다를 보고 서요') || `${placing(id)}${RECIPES[id].size ? '' : '. 모형을 끌어도 돼요'}`);
  }
  // 그것을 지을 자리를 고르는 중이면 보여줄 말
  const placing = (id) => me.plan?.id === id && (me.plan.fixed ? '터를 보고 있어요' : (RECIPES[id].size && '심을 자리를 눌러요') || (RECIPES[id].level && '깎을 산을 눌러요') || (RECIPES[id].bore && '뚫을 산을 눌러요') || (RECIPES[id].foot && '산기슭을 눌러요') || (RECIPES[id].shore && '물가를 눌러요') || (RECIPES[id].field && !fieldAt(RECIPES[id].field, me.plan.up) && `${spotFor(id).full}까지 가서 지어요`) || { wood: '숲 쪽을 눌러요', stone: '돌산을 눌러요' }[RECIPES[id].field] || '지을 자리를 눌러요');
  function stopPlan() {
    stopPave();
    if (!me.plan) return;
    me.plan = null;
    me.goal = null;
    homes.ghost(null);
    showHill(null);
  }
  // 모형을 그 자리로 옮긴다. 못 옮기면 까닭을 돌려준다.
  function pinPlan(up) {
    if (me.plan.fixed) return '';
    if (!heightAt(up) && !RECIPES[me.plan.id].shore) return '땅 위에만 할 수 있어요';
    if (up.distanceTo(me.up) * RADIUS > LIFE.plan) return '너무 멀어요. 더 가까운 자리를 골라요';
    me.goal = null;
    me.plan.up.copy(up);
    if (snaps(me.plan.id)) hugHill(me.plan, up);
    else Object.assign(me.plan, { near: up.clone(), bent: 0 });
    me.plan.pinned = true;
    return '';
  }
  // 담장은 가까운 담장이나 문의 끝에, 문은 가까운 담장의 끝에 이어 붙는다. 누른 쪽으로 뻗고, 앞 담장에서 22.5도씩 꺾인다. 돌리기를 누르면 45도 더 꺾인다(bent).
  function hugEnd(plan) {
    const { long } = shapeOf(plan);
    const { chain } = RECIPES[plan.id];
    const most = long * (chain ? 1.3 : 0.8) * BODY; // 끝에서 이만큼 안을 누르면 붙는다.
    let best = null;
    homes.list.forEach((item) => {
      const { long: wide } = shapeOf(item);
      if (!wide || item.relic || item === plan.moving || !(chain || RECIPES[item.kind].chain) || item.up.distanceTo(plan.near) * RADIUS > (wide / 2) * BODY + most) return;
      [1, -1].forEach((s) => {
        const end = spotBy(new THREE.Vector3(), item, [(s * wide) / 2, 0]);
        const far = end.distanceTo(plan.near) * RADIUS;
        if (far < (best?.far ?? most)) best = { item, s, end, far };
      });
    });
    plan.up.copy(plan.near);
    Object.assign(plan, { joined: Boolean(best), grow: best?.s || 1, tied: null }); // grow: 뻗어 나가는 쪽, tied: 문이 붙은 담장. 문기둥이 담장 끝에 닿아도 된다.
    if (!best) return;
    const { item, s, end, far } = best;
    const out = flatten(new THREE.Vector3().crossVectors(item.up, item.way).multiplyScalar(s), end);
    const to = flatten(new THREE.Vector3().subVectors(plan.near, end), end);
    const bend = far < 0.15 * BODY ? 0 : Math.atan2(probe.crossVectors(out, to).dot(end), out.dot(to));
    const ahead = out.clone();
    out.applyAxisAngle(end, Math.round(bend / (Math.PI / 8)) * (Math.PI / 8) + (plan.bent || 0));
    if (!chain && out.dot(ahead) > -0.1) plan.tied = item;
    beside(plan.up, end, out, 0, (long / 2) * BODY);
    plan.way.crossVectors(out.multiplyScalar(s), plan.up);
    if (item.kind === plan.id && !plan.dressed) plan.style = item.style || '';
  }
  // 밭은 다른 밭 곁에 나란히 맞붙고, 그 고장에서 이름난 것만 심는다. 돌리기를 누르면 붙지 않는다.
  function hugPatch(plan) {
    const snap = plan.pinned && !plan.turned && besidePatch(plan.near, homes.fieldsNow());
    plan.up.copy(snap ? snap.up : plan.near);
    if (snap) plan.way.copy(snap.way);
    flatten(plan.way, plan.up);
    if (plan.feltAt?.distanceTo(plan.up) * RADIUS < 0.05 * BODY && plan.feltWay.dot(plan.way) > 0.999) return;
    const home = countryAt(plan.up);
    Object.assign(plan, { feltAt: plan.up.clone(), feltWay: plan.way.clone(), lift: liftOf(plan, heightAt), looks: soilsAt(plan.up, home), looksAt: home });
    if (!plan.looks.includes(plan.style)) plan.style = plan.looks.includes(me.taste.patch) ? me.taste.patch : plan.looks[0];
  }
  // 정류장, 차고, 역은 저마다의 길가에 저절로 붙는다. 길을 눌러도 옆으로 비켜 선다. kind: 길의 종류
  function hugSide(plan, kind) {
    plan.up.copy(plan.near);
    const met = roads.near(plan.near, ({ wide }) => (sizeOf(plan.id) + 1.77) * BODY + wide, familyBy(kind));
    if (!met) return;
    const room = (sizeOf(plan.id) + 0.27) * BODY + WAYS[met.road.kind].wide;
    const { points } = met.road;
    flatten(push.subVectors(points[Math.min(met.i + 1, points.length - 1)], points[Math.max(met.i - 1, 0)]), met.point);
    const [side, off] = [new THREE.Vector3().crossVectors(push, met.point), new THREE.Vector3().subVectors(plan.near, met.point)];
    const which = off.dot(side) || side.dot(probe.subVectors(me.up, met.point)); // 길 한가운데를 누르면 내가 있는 쪽
    plan.up.copy(met.point).addScaledVector(push, off.dot(push)).addScaledVector(side, (Math.sign(which) || 1) * (room / RADIUS)).normalize();
  }
  // 가게와 백화점과 빌딩은 가까운 차도를 바라보고 옆 가게와 나란히 선다(city.js). 돌리기를 누르면 자리는 그대로 두고 방향만 돌린다.
  const frontOf = buildFronts({ roads, homes });
  function hugFront(plan) {
    plan.up.copy(plan.near);
    const seat = frontOf(plan.id, plan.near, me.up, plan.moving);
    if (!seat) return;
    plan.up.copy(seat.up);
    if (!plan.turned) plan.way.copy(seat.way);
  }
  // 공항은 돌리기 전까지 활주로가 놓일 쪽으로 저절로 돌아선다.
  function hugStrip(plan) {
    plan.front ||= plan.way.clone();
    if (plan.turned) return;
    flatten(plan.way.copy(plan.front), plan.up);
    const fits = () => !whyStrip(plan, { moving: plan.moving, clears: true });
    if (fits()) return;
    const turned = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8].find((n) => {
      flatten(plan.way.copy(plan.front), plan.up).applyAxisAngle(plan.up, n * 0.3927);
      return fits();
    });
    if (!turned) flatten(plan.way.copy(plan.front), plan.up);
  }
  // 문은 가까운 길 위에 길을 가로질러 선다.
  function hugRoad(plan) {
    plan.up.copy(plan.near);
    const met = roads.near(plan.near, 1.6 * BODY);
    if (!met) return;
    plan.up.copy(met.point);
    const { points } = met.road;
    push.subVectors(points[Math.min(met.i + 1, points.length - 1)], points[Math.max(met.i - 1, 0)]);
    if (!plan.turned) plan.way.copy(push).multiplyScalar(push.dot(plan.way) < 0 ? -1 : 1);
  }
  // 고를 수 있는 나라의 모습들: 서 있는 나라, 그다음은 태어난 나라와 이야기를 들어주고 배운 나라. 서 있는 나라도 배우지 않았으면 빠진다. 어디서나 모습이 같은 건물이나 그 나라의 관저, 백화점과 빌딩이면 []
  function looksFor(kind, home) {
    if (RECIPES[kind].group === 'office' || RECIPES[kind].local || !LANDS_STYLED.some((land) => `${kind} ${land}` in HOME_MODELS)) return [];
    return [...(learned(home) ? [home] : []), ...[game.home, ...LANDS_STYLED.filter((land) => land !== game.home)].filter((land) => land !== home && learned(land))];
  }
  // 그 나라의 모습을 부르는 말
  const lookName = (kind, land) => STYLE_NAMES[kind]?.[land] || land || RECIPES[kind].name;
  function dress() {
    const { plan } = me;
    if (RIDES[me.mounted]?.lays && me.pave && !me.pave.lift) {
      changeLay();
      return;
    }
    if (plan?.show && plan.looks.length === 1) tell(`이 고장에서는 ${plan.style}${objectOf(plan.style)} 으뜸으로 쳐요`);
    if (!plan || !(plan.looks?.length > 1) || me.goal) return;
    const next = plan.looks[(plan.looks.indexOf(plan.style || plan.home) + 1) % plan.looks.length];
    Object.assign(plan, { style: next === plan.home ? '' : next, dressed: true, lent: false });
    me.taste[plan.id] = plan.style;
  }
  $('dress').addEventListener('click', dress);
  function showDress(plan) {
    if (plan && plan.looksAt !== plan.home) {
      Object.assign(plan, { looksAt: plan.home, looks: looksFor(plan.id, plan.home), ...(plan.lent && { style: '', lent: false }) });
      // 아직 배우지 않은 나라에서는 고향의 모습을 빌려 짓는다. 배운 나라로 넘어가면 그 나라의 모습으로 돌아온다. 옮기는 건물과 이어 짓는 담장은 하던 모습 그대로다.
      if (!plan.show && !plan.moving && !plan.kept && plan.looks.length && !plan.looks.includes(plan.style || plan.home)) {
        Object.assign(plan, { style: plan.looks[0], lent: true });
        teach('lent', `${plan.home}의 모습은 아직 못 배워서 고향 모습으로 지어요. ${strangeWhy(plan.home)}`);
      }
    }
    const lays = RIDES[me.mounted]?.lays && me.pave && !me.pave.lift; // 길 까는 차로 까는 중이면 길의 종류를 바꾸는 단추가 된다.
    const text = (lays && `길: ${WAYS[me.pave.kind].name}`) || (plan?.show && `심기: ${plan.style}`) || (plan?.looks.length > 1 ? `모습: ${lookName(plan.id, plan.style || plan.home)}` : '');
    if (text === shown.dress) return;
    shown.dress = text;
    $('dress').hidden = !text;
    $('dressName').textContent = text;
  }
  // 끝이 있는 것을 캐는 자리면 거기 얼마나 남았는지. 더 깊이 파야 나오는 것까지 센다.
  function noteOf({ id, spot, vein, lode }) {
    const place = spot ? spot.name : vein && lode;
    if (place === undefined || place === null || !lodes.has(id, place)) return '';
    const item = vein ? vein.ore : RECIPES[id].yields.item;
    return `${spot ? spot.full : vein.name}. ${lodes.grove(id) ? '남은' : '묻힌'} ${ITEMS[item].name} ${countOf(lodes.leftAt(id, place))}`;
  }
  const countOf = (n) => `${Math.floor(n).toLocaleString('ko-KR')}개`;
  // 문은 처음에 화면 쪽을 보고, 그다음에는 '돌리기'로만 돌아간다.
  function aim(moved) {
    const { plan } = me;
    ['turn', 'cancel', 'why'].forEach((id) => { $(id).hidden = !plan || (id === 'turn' && Boolean(plan.fixed || RECIPES[plan.id].size || (snaps(plan.id) && !byStand(plan.id) && !plan.bored?.way))) || (id === 'why' && !plan.why && !plan.wait && !plan.note); });
    if (!plan) {
      showDress(null);
      if (cam.back && !me.craft && moved) {
        if (cam.goal === cam.wide) cam.goal = cam.back;
        cam.back = 0;
      }
      return;
    }
    if (!plan.pinned && !(me.goal && snaps(plan.id))) {
      beside(probe, me.up, me.forward, 0, (sizeOf(plan.id) + 1.1) * BODY);
      if (!snaps(plan.id)) {
        plan.up.copy(probe);
        (plan.near ||= new THREE.Vector3()).copy(probe);
      } else if (!plan.near || plan.near.distanceTo(probe) * RADIUS > 0.4 * BODY) hugHill(plan, probe.clone());
    }
    // 역과 차고와 정류장은 돌리기 전까지 가까운 기찻길과 차도 쪽을, 가로등과 쉼터는 가까운 길 쪽을 본다.
    const { rail, trucks, bus, faces, chain, over: spans } = RECIPES[plan.id];
    if (chain || spans) hugEnd(plan);
    if (spans && !plan.joined) hugRoad(plan);
    if (planesIn({ kind: plan.id })) hugStrip(plan);
    if (plan.show) hugPatch(plan);
    if (rail || trucks || bus) hugSide(plan, rail ? 'rail' : 'street');
    if (RECIPES[plan.id].group === 'city') hugFront(plan);
    const met = (rail || trucks || bus || faces) && !plan.turned && roads.near(plan.up, (faces || 9) * BODY, (road) => faces || familyBy(rail ? 'rail' : 'street')(road));
    if (met) plan.way.subVectors(met.point, plan.up);
    plan.home = countryAt(plan.up); // 나라마다 모습이 다르다.
    if (plan.style === plan.home) plan.style = '';
    showDress(plan);
    flatten(plan.way, plan.up);
    plan.spot = RECIPES[plan.id].field && fieldAt(RECIPES[plan.id].field, plan.up);
    if (plan.spot && plan.told !== plan.spot.name) {
      plan.told = plan.spot.name;
      teach(`field ${plan.spot.name}`, `${plan.spot.full}${closedEnd(plan.spot.full) ? '이에요' : '예요'}. ${plan.spot.tale}`);
    }
    plan.why = whyPlan(plan);
    plan.wait = !plan.fixed || plan.why ? '' : waitFor(plan);
    plan.note = !plan.moving && noteOf(plan);
    const line = plan.why || plan.wait || plan.note;
    if (line && $('why').textContent !== line) $('why').textContent = line;
    $('why').classList.toggle('soft', !plan.why);
    $('cancelVerb').textContent = plan.fixed ? '그만 보기' : '취소';
    homes.ghost(RECIPES[plan.id].bore && !plan.bored.a ? null : plan);
    showHill(plan);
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
  // 터는 비었지만 아직 못 짓는 까닭
  const waitFor = (plan) => (!canPay(plan) && '재료가 모자라요. 곁에 미리 모아둬요') || (farFrom(plan) > LIFE.plan + sizeOf(plan.id) * BODY && '가까이 가면 지을 수 있어요') || '';
  const canPay = ({ id, moving }) => pack.affords((moving ? moveOf(moving) : RECIPES[id]).needs);
  function confirmPlan() {
    const { plan } = me;
    if (plan.why || plan.wait || me.goal || !canPay(plan)) return;
    if (me.mounted) {
      const { id } = plan;
      dismount(() => {
        startPlan(id);
        if (me.plan) goBeside(me.plan, raise);
      });
      return;
    }
    if (HOME_SIZE[plan.id]?.long) plan.pinned = true; // 걸어가는 동안 붙은 자리가 바뀌지 않게
    goBeside(onHills(plan.id) && !RECIPES[plan.id].foot ? { ...plan, room: 0.5 } : plan, raise);
  }
  function raise() {
    const { plan } = me;
    plan.why = whyPlan(plan); // 걸어오는 동안 달라졌을 수 있다.
    if (plan.why || !canPay(plan)) return;
    if (plan.moving) {
      startShift(plan);
      return;
    }
    const { id, up, way, vein, spot: field } = plan;
    // 문이 생길 자리에 서 있으면 앞으로 비켜선다.
    const spot = plan.bored?.lane?.local(me.up);
    if (spot && spot.s > -0.9 && !plan.stood) {
      plan.stood = true;
      me.goal = { up: plan.bored.lane.spot(new THREE.Vector3(), -1.7, spot.t < 0 ? -0.8 : 0.8), then: raise };
      return;
    }
    if (RECIPES[id].bore || RECIPES[id].level) {
      (RECIPES[id].bore ? startBore : startLevel)(plan);
      return;
    }
    makeWay(up, sizeOf(id));
    clearFor(plan);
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
    } else item = homes.add({ no: count, kind: id, up, way, home: countryAt(up), mine: true, built: 0, stock: 0, part: 0, ...(vein && { ore: vein.ore, lode: plan.lode }), ...(field && { field: field.name }), ...(plan.style && { style: plan.style }) });
    const { grow } = plan;
    stopPlan();
    if (RECIPES[id].land) mindRelics();
    me.craft = { id, time: 0, beat: 0, up: up.clone(), item, grow };
  }

  /* 건물 옮기기: 사는 이웃과 쌓인 재료, 키운 것까지 그대로 옮긴다. */
  // 산맥이나 땅속에 매인 것, 땅을 일군 밭, 자리가 정해진 명소, 헬리콥터가 앉는 헬기장, 이어서 짓는 담장은 옮기지 않는다.
  const canMove = ({ kind, mine }) => mine && !['foot', 'field', 'bore', 'pad', 'chain', 'soil'].some((tied) => RECIPES[kind][tied]) && !WONDERS[kind]?.at;
  // 굴림대로 쓰는 통나무만 든다. 크게 키운 것일수록 더 든다.
  const moveOf = ({ kind, tier = 0 }) => (RECIPES[kind].group === 'decor' ? { needs: { wood: 4 }, months: 0.2, seconds: 2.4 } : { needs: { wood: 12 + 8 * tier }, months: 1, seconds: 4 });
  function startMove(item) {
    if (!pack.affords(moveOf(item).needs) || riding() || me.hop || me.craft || me.under) return;
    if (me.mounted) {
      dismount(() => startMove(item));
      return;
    }
    stopPlan();
    beginPlan(item.kind, { moving: item, tier: item.tier || 0, way: item.way.clone(), style: dressOf(item) || '' }); // 다른 나라로 옮겨도 모습은 그대로다.
    teach('move', '옮길 자리를 눌러요. 사는 이웃도, 쌓아둔 재료도 같이 따라가요');
  }
  function startShift({ id, up, way, home, style, tier, moving }) {
    makeWay(up, sizeOf(id));
    clearFor({ id, up, way });
    stopPlan();
    homes.ghost({ kind: id, tier, up, way, home, style, why: '' });
    me.craft = { id, time: 0, beat: 0, up: up.clone(), item: moving, shift: { up: up.clone(), way: way.clone(), home, style }, job: moveOf(moving) };
  }
  function doneShift({ item, shift: { up, way, home, style } }) {
    const other = (style || home) !== dressOf(item); // 옮기면서 모습도 바꿨는지
    if (style) item.style = style;
    else delete item.style;
    homes.ghost(null);
    homes.move(item, up, way, home);
    if (trucksIn(item) || RECIPES[item.kind].rail) freight.clear();
    if (stallsIn(item)) packs.clear();
    if (RECIPES[item.kind].bus) transit.clear();
    if (shipsIn(item)) harbors.clear();
    if (planesIn(item)) airports.clear();
    note('shift', { no: item.no, up: up.toArray(), way: way.toArray(), land: home, ...((other || item.style) && { style: item.style || '' }) }, me.up);
    pop('이사 완료', me.up);
    settled(item);
    return '';
  }

  // 담장은 한 칸을 다 지으면 그 끝에 다음 칸을 놓아둔다. grow: 뻗어 나가던 쪽
  function extend(item, grow) {
    if (!pack.enough(item.kind)) return;
    startPlan(item.kind);
    if (!me.plan) return;
    Object.assign(me.plan, { style: item.style || '', kept: true });
    pinPlan(spotBy(new THREE.Vector3(), item, [grow * HOME_SIZE[item.kind].long, 0]));
  }

  /* 터널 뚫기와 산 깎기 */
  function startBore({ id, bored: { a, b, lane, length } }) {
    makeWay(a, 2);
    makeWay(b, 2);
    count += 2;
    const door = (up, way, no, to) => homes.add({ no, to, kind: id, up: up.clone(), way, home: countryAt(up), mine: true, built: 0, stock: 0, part: 0 });
    const item = door(a, lane.w.clone().negate(), count - 1, count);
    const pair = door(b, lane.way(new THREE.Vector3(), length), count, count - 1);
    stopPlan();
    me.craft = { id, time: 0, beat: 0, up: a.clone(), item, pair, length, job: { needs: RECIPES[id].needs, months: boreMonths(length), seconds: Math.min(4.5 + length / 16, 9) } };
  }
  function startLevel({ id, up, hill: { m } }) {
    stopPlan();
    const [from, to] = [Math.max(...m.ys), cutOf(m)];
    me.craft = { id, time: 0, beat: 0, up: up.clone(), item: null, hill: { m, from, to, low: to ? (from * to) / m.k : 0.02, i: mountains.ranges.indexOf(m) }, job: RECIPES[id] };
  }
  // 산이 위에서부터 깎여 내려간다. k: 일한 정도(0~1). 앞의 얼마 동안은 불을 피워 바위를 달군다.
  const HEAT = 0.34;
  function peel({ m, from, low }, k, before, up) {
    if (before < HEAT && k >= HEAT) {
      for (let i = 0; i < 3; i += 1) chips.burst({ up }, me.up, 'water');
    }
    if (k > HEAT) mountains.peel(m, mix(from * 1.02, low, ease(HEAT, 1, k)), ORES[veinOf(m).ore].colors[1]);
  }
  // 산줄기의 i번째 산을 k만 한 크기로 줄인다. 다 깎았으면 그 자리의 나무와 바위까지 치워 빈 땅으로 만든다.
  function levelHill(i, k) {
    const m = mountains.ranges[i];
    game.hills[i] = k;
    mountains.peel(null, null);
    mountains.shave(game.hills);
    mountains.fit();
    if (!k) nature.within(m.up, (m.wide * 0.72 * BODY) / RADIUS, (node) => { if (!node.gone && !node.planted && !['iron', 'mountain', 'house'].includes(node.kind)) nature.remove(node); });
  }
  // 그 자리의 나무와 바위를 치운다. far: 사람 키의 몇 배까지
  function clearSpot(up, far) {
    const list = [];
    nature.around(up, (far + 1) * BODY, (node, distance) => { if (distance < far * BODY && !node.planted && (TREE_KINDS.includes(node.kind) || node.kind === 'rock')) list.push(node); });
    list.forEach((node) => {
      nature.remove(node);
      note('cut', { id: node.id });
    });
  }
  // 나라의 명소와 공항처럼 넓은 건물은 걸리는 나무와 바위를 치우고 짓는다.
  function clearFor({ id, up, way }) {
    const { land, planes, soil, clears } = RECIPES[id];
    if (clears) clearSpot(up, sizeOf(id) + 1.1); // 일하는 이웃이 서고 재료가 쌓일 자리까지
    if (soil) {
      const list = [];
      nature.around(up, 5 * BODY, (node) => { if (!node.planted && (TREE_KINDS.includes(node.kind) || node.kind === 'rock') && overPatch({ up, way }, node.up, 0.3)) list.push(node); });
      list.forEach((node) => {
        nature.remove(node);
        note('cut', { id: node.id });
      });
    }
    if (land || planes) clearSpot(up, sizeOf(id) + 0.3);
    if (planes) RUNWAY_ENDS.forEach((at) => clearSpot(spotBy(new THREE.Vector3(), { up, way }, at), 1.3));
  }
  // 나온 돌과 광물을 들 수 있는 만큼 챙긴다. 챙긴 것을 글로 돌려준다.
  function haul(sums) {
    const got = Object.entries(sums).map(([item, n]) => [item, Math.min(Math.round(n), store.free(item))]).filter(([, n]) => n > 0);
    got.forEach(([item, n]) => store.put(item, n));
    return got.map(([item, n]) => `${ITEMS[item].name} +${n}`).join(', ');
  }
  function doneBore({ item, pair, length }) {
    [item, pair].forEach((door) => {
      homes.build(door, 1);
      clearSpot(beside(new THREE.Vector3(), door.up, door.way, 0, 0.9 * BODY), 2.6);
    });
    [item, pair].forEach((door, i) => note('home', { no: door.no, to: door.to, kind: 'tunnel', up: door.up.toArray(), way: door.way.toArray(), land: door.home, ...(i && { pair: 1 }) }, i ? undefined : me.up));
    tunnels.sync();
    const lane = tunnels.list.find(({ doors }) => doors.includes(item))?.lane;
    const vein = lane && tunnels.hillsOn(lane).map(veinOf).find(Boolean);
    pop(haul({ stone: length * TUNNEL.stone, ...(vein && { [vein.ore]: Math.min(length / 24, 2) * ORES[vein.ore].month }) }) || '터널 완성', me.up);
    return `${kmOf(length).toLocaleString('ko-KR')}km 터널이 뚫렸어요! 문을 누르면 반대쪽까지 지나가요`;
  }
  function doneLevel({ hill: { m, to, i } }) {
    const part = (m.k ** 2 - to ** 2) * m.wide; // 깎아낸 만큼
    const { ore } = veinOf(m);
    levelHill(i, to);
    clearSpot(me.up, 1.6); // 산비탈이 빠지면서 나무가 다시 놓인 자리에 끼지 않게 한다.
    note('hill', { i, k2: to }, me.up);
    const got = haul({ stone: 10 + part * 0.9, ...(lodes.has('pit', i) && { [ore]: ORES[ore].month * (0.6 + part / 16) }) }); // 다 캔 산에서는 돌만 나온다.
    pop(got || '가방이 꽉 차서 못 챙겼어요', me.up);
    if (!to) return '산이 있던 자리가 평평한 땅이 됐어요. 이제 집을 지을 수 있어요';
    if (!pack.enough('level')) return `산이 낮아졌어요. ${to > 0.5 ? '두 번' : '한 번'} 더 깎으면 평평해져요`;
    // 재료가 있으면 이어서 깎을 수 있게 그 산을 골라둔다.
    startPlan('level');
    pinPlan(m.up.clone());
    return me.plan.told;
  }

  /* 길 깔기와 걷어내기. 땅을 누르면 거기까지 곧게 깔고(laying.js), 방향키로 걸으면 걸어가는 대로 깔린다(headTo). 한 걸음(ROAD.step)이 한 토막이다. 길의 종류와 이어짐은 roads.js에, 모양은 paving.js에 있다. */
  const LAY_WORDS = {
    path: '땅을 누르면 거기까지 길이 깔려요. 집과 일터를 이어보세요',
    street: '땅을 누르면 거기까지 차도가 깔려요. 차고에서 다른 차고까지 이어보세요',
    avenue: '좁은 차도 위에 서면 통째로 넓힐 수도 있어요. 넓은 길에서는 짐차가 더 빨리, 더 많이 날라요',
    boulevard: '좁은 차도 위에 서면 통째로 넓힐 수도 있어요. 넓은 길에서는 짐차가 더 빨리, 더 많이 날라요',
    rail: '땅을 누르면 거기까지 기찻길이 깔려요. 역과 역을 이어보세요',
  };
  const familyBy = (kind) => (road) => familyOf(road.kind) === familyOf(kind);
  // 깔다가 만난 길. 같은 길이나 더 넓은 길이면 새로 깔지 않고 거기에 잇는다.
  const metBy = (kind, at = me.up) => roads.near(at, ({ on, wide }) => (wide > WAYS[kind].wide ? on : Math.min(on, 0.95 * BODY)), (road) => WAYS[kind].meets.includes(road.kind));
  // 만난 길에서 이어 깔 자리. 끊긴 끝이면 휘는 방향도 이어받고, 가운데면 옆으로 갈라져 나온다.
  function headOf({ road, i, point }) {
    const free = (i === 0 || i === road.points.length - 1) && roads.openAt(road, i ? 1 : 0);
    return { last: point.clone(), prev: free ? road.points[i ? i - 1 : 1].clone() : null, wait: false };
  }
  // 깔기 시작할 자리. 가까이에 끊긴 길 끝이 있으면 거기서 이어서 깐다. wait: 그 끝보다 앞으로 나아갈 때까지 기다린다.
  function penAt(kind) {
    const met = metBy(kind) || roads.near(me.up, ({ on }) => on, familyBy(kind));
    const tip = roads.tipBy(me.up, LAYING.pick * BODY * (met ? 0.5 : 1), familyBy(kind));
    if (tip && (!met || met.road === tip.road)) return { last: tip.point.clone(), prev: tip.next.clone(), wait: true };
    return met ? headOf(met) : { last: me.up.clone(), prev: null, wait: false };
  }
  // 되돌리기에 쓰려고 지금 길들을 적어둔다.
  const roadsNow = () => roads.list.map(({ no, kind, points, cut }) => ({ no, kind, points, cut }));
  function startPave(kind) {
    const { id } = WAYS[kind];
    if (!store.road(() => pack.enough(id)) || whyNot(id)) return true;
    if (onSlope(me.up)) {
      tell(nature.woodAt(me.up) ? BARS.wood() : '산에는 길을 깔 수 없어요. 산에서 내려가서 깔아요');
      return true;
    }
    stopWork();
    stopPlan();
    me.goal = null;
    me.pave = { kind, road: null, ...penAt(kind), laid: [], used: {}, left: 0, spare: {}, before: roadsNow(), steps: null };
    me.laid = kind;
    pack.close();
    if (told.has(`lay ${kind}`)) teach('course', '이제 땅을 누르면 거기까지 반듯하게 깔려요. 끊긴 길 끝에는 저절로 이어져요');
    else teach(`lay ${kind}`, LAY_WORDS[kind]);
    return true;
  }
  /* 길 까는 차. 타면 '길 깔기' 단추가 나온다. 차고가 맡은 창고의 재료로 깔고, 까는 동안에는 'ㅇㅇ 깔기' 단추로 길의 종류를 바꾼다. */
  const LAYS = ['street', 'path', 'avenue', 'boulevard', 'rail'];
  const canLay = (kind) => !whyNot(WAYS[kind].id) && store.road(() => pack.enough(WAYS[kind].id));
  const layReady = () => Boolean(RIDES[me.mounted]?.lays) && !me.pave && !me.plan && !me.under && !me.hop && !me.craft && cam.away < LIFE.reach;
  function layGo() {
    if (!layReady()) return;
    const kind = [me.laid, ...LAYS].find((each) => each && canLay(each));
    if (kind) startPave(kind);
    else tell(store.road(() => store.open('depot')) ? '창고에 길을 깔 돌이 없어요' : '재료를 꺼내 쓸 창고가 없어요. 창고 곁에 차고를 지어봐요');
  }
  $('layGo').addEventListener('click', layGo);
  // 다음 종류의 길로 바꾼다. 재료가 없거나 아직 못 까는 것은 건너뛴다.
  function changeLay() {
    const at = LAYS.indexOf(me.pave.kind);
    const next = [1, 2, 3, 4].map((i) => LAYS[(at + i) % LAYS.length]).find(canLay);
    if (next) startPave(next);
    else tell('지금 깔 수 있는 길은 이것뿐이에요');
  }
  function showLay() {
    const ready = layReady();
    if (ready === shown.lays) return;
    shown.lays = ready;
    $('layGo').hidden = !ready;
  }
  // 걷어낼 수 없는 까닭. 깐 길이 없으면 null, 걷어낼 수 있으면 ''. kind: 그 종류의 길만 볼 때
  function whyLift(kind) {
    const fits = kind && ((road) => road.kind === kind);
    if (!roads.list.some((road) => !fits || fits(road))) return null;
    return whyNot('road') || (roads.near(me.up, 40 * BODY, fits) ? '' : '가까이에 깐 길이 없어요');
  }
  const listOf = (things) => Object.entries(things).filter(([, n]) => n).map(([item, n]) => `${ITEMS[item].name} ${n}개`).join(', ');
  function startLift(kind) {
    if (whyLift(kind) !== '') return;
    stopWork();
    stopPlan();
    me.goal = null;
    roads.sketch(null);
    me.pave = { lift: true, kind, got: {} };
    pack.close();
    teach('lift', '길 위를 걸으면 길이 걷히고 재료를 돌려받아요');
  }
  function stopPave() {
    if (!me.pave) return;
    const { lift, laid, got, changed } = me.pave;
    if (me.goal?.lays) me.goal = null;
    me.pave = null;
    roads.sketch(null);
    if (got && listOf(got)) tell(`길을 걷어내고 ${listOf(got)}를 돌려받았어요`);
    if (!lift) forget(game.log.filter(({ k }) => k === 'road').map(({ no }) => no)); // 넓은 길에 덮여 없어진 길
    if (lift || laid.length || changed) save();
  }
  // 걷어낸 토막만큼 재료를 돌려받는다. 넣을 자리가 없으면 false
  function regain(pieces, kind) {
    const { needs, span } = RECIPES[WAYS[kind].id];
    const odd = me.odd[kind] || 0;
    const times = Math.ceil((odd + pieces) / span) - Math.ceil(odd / span);
    const back = Object.entries(needs).map(([item, n]) => [item, n * times]);
    const full = back.find(([item, n]) => n > store.free(item));
    if (full) {
      const { name } = ITEMS[full[0]];
      tell(`${name}${objectOf(name)} 넣을 자리가 없어서 더 걷어낼 수 없어요`);
      return false;
    }
    if (times) {
      back.forEach(([item, n]) => {
        store.put(item, n);
        me.pave.got[item] = (me.pave.got[item] || 0) + n;
      });
      pop(back.map(([item, n]) => `${ITEMS[item].name} +${n}`).join(', '), me.up);
      showBag();
    }
    me.odd[kind] = (odd + pieces) % span;
    return true;
  }
  // 다 걷어낸 길은 기록에서도 지운다.
  const forget = (gone) => { game.log = game.log.filter(({ k, no }) => k !== 'road' || !gone.includes(no) || roads.list.some((road) => road.no === no)); };
  // 밟고 지나간 토막을 걷어낸다.
  function unpave() {
    const piece = roads.pieceAt(me.up, 0.76, sameKind);
    if (!piece) return;
    if (!regain(1, piece.road.kind)) {
      me.pave.got = null; // 방금 한 말을 덮지 않게
      stopPave();
      return;
    }
    roads.cut(piece.road, piece.i);
    forget([piece.road.no]);
    if (!roads.list.some(sameKind)) stopPave();
  }
  // 한 토막 깐다. 재료가 없으면 false
  function lay(at) {
    const { pave: job } = me;
    const { kind } = job;
    const { id, wide, lanes } = WAYS[kind];
    if (!job.left) {
      if (!pack.enough(id)) return false;
      job.left = RECIPES[id].span;
      Object.entries(RECIPES[id].needs).forEach(([item, n]) => {
        store.take(item, n);
        job.used[item] = (job.used[item] || 0) + n;
      });
      pack.refresh();
    }
    job.left -= 1;
    if (kind !== 'path') sweep(at, wide);
    if (job.road) roads.extend(job.road, at);
    else {
      count += 1;
      job.road = roads.add({ no: count, kind, points: [job.last, at] });
      job.laid.push(job.road);
      note('road', { no: count, ...(kind !== 'path' && { kind }) });
    }
    Object.assign(job, { prev: job.last, last: at, wait: false });
    sound.play({ path: 'stone', rail: 'anvil' }[kind] || 'soil', { loud: kind === 'path' ? 0.3 : 0.5, gap: 0.16 });
    if (lanes > 2) takeBack(roads.absorb(job.prev, at, kind));
    if (job.road.points.length > ROAD.most && !(job.steps?.length < 10)) job.road = null; // 짧은 자투리가 남지 않게 얼마 안 남았으면 이어서 깐다.
    return true;
  }
  // 넓은 길에 덮인 좁은 차도의 재료를 돌려받는다. gone: 종류마다 없어진 토막 수
  function takeBack(gone) {
    const { spare, used } = me.pave;
    Object.entries(gone).forEach(([kind, pieces]) => {
      const { needs, span } = RECIPES[WAYS[kind].id];
      const all = (spare[kind] || 0) + pieces;
      spare[kind] = all % span;
      Object.entries(needs).forEach(([item, n]) => {
        const many = Math.min(n * Math.floor(all / span), store.free(item));
        if (!many) return;
        store.put(item, many);
        used[item] = (used[item] || 0) - many;
      });
    });
  }
  // 넓은 길에 걸리는 나무와 바위는 치우면서 하나씩 얻는다. 심은 나무는 그대로 둔다.
  function sweep(at, wide) {
    const list = [];
    nature.around(at, wide + 1.5 * BODY, (node, distance) => {
      const tree = TREE_KINDS.includes(node.kind);
      if (!node.planted && (tree || node.kind === 'rock') && distance < wide + (tree ? 0.4 * BODY : node.size * 0.7)) list.push([node, tree ? 'wood' : 'stone']);
    });
    list.forEach(([node, item]) => {
      nature.remove(node);
      note('cut', { id: node.id });
      if (store.free(item)) store.put(item, 1);
      chips.burst(node, me.up, item);
    });
  }
  // 길의 가장자리가 산비탈이나 바다에 걸치는지
  const brink = new THREE.Vector3();
  function onEdge(at, wide) {
    flatten(brink.set(0, 1, 0), at);
    for (let i = 0; i < 6; i += 1) {
      probe.copy(at).addScaledVector(brink.applyAxisAngle(at, Math.PI / 3), wide / RADIUS).normalize();
      if (!heightAt(probe) || onSlope(probe)) return true;
    }
    return false;
  }
  // 명소의 터에는 길도 깔지 못한다. 다 선 만리장성의 관문은 문으로 지나갈 수 있다. 성벽은 막지 않는다: 길이 지나가면 그 밑이 트인다(greatwall.js).
  const plotOpen = ({ id, step }) => Boolean(WONDERS[id].moves) && (myWonder(id)?.tier ?? -1) >= step;
  function plotUnder(at, wide) {
    const plot = sights.plotBy(at, wide / BODY);
    if (plot && !plotOpen(plot)) return plot;
    const id = canals.shaftBy(at, wide / BODY); // 바다 밑으로 내려가는 길의 위
    return id ? { id } : null;
  }
  const fieldUnder = (at, wide) => homes.fieldsNow().some((field) => overPatch(field, at, wide / BODY)); // 밭에 걸치는지
  // 그 자리에 길을 깔 만큼 비었는지. 넓은 길은 건물에 덜 붙는다.
  function openFor(kind, at) {
    const { wide, lanes } = WAYS[kind];
    if (!heightAt(at) || onSlope(at) || onEdge(at, wide * 0.9) || plotUnder(at, wide) || fieldUnder(at, wide) || bridgeAt(at, 0.2)) return false;
    let free = true;
    nature.around(at, 0.012, (node, distance) => {
      if (node.wall || ((TREE_KINDS.includes(node.kind) || node.kind === 'rock') && !node.planted)) return;
      if (distance < (wallOf(node) || 0) + wide * (lanes > 2 ? 0.95 : 0.6)) free = false;
    });
    return free;
  }
  // 넓은 길이 건물에 걸려 못 들어가는 자리와 명소가 설 터는 건너뛴다.
  function skipTight(job, plot, field) {
    Object.assign(job, { road: null, last: me.up.clone(), prev: null });
    const name = plot && RECIPES[plot.id].name;
    if (clock - (shown.told ?? -9) > 4) tell(plot ? (myWonder(plot.id) ? `${name}${subjectOf(name)} 서 있어요. 돌아서 깔아요` : emptyFor(plot.id)) : field ? '밭이 있어요. 돌아서 깔아요' : '여기는 좁아서 넓은 길이 안 들어가요');
    return null;
  }
  // 차도와 기찻길은 갑자기 꺾이지 않고 부드럽게 휘면서 나를 따라온다. to 쪽으로 다음에 깔 자리를 준다. 아직 깔 때가 아니면 null
  const LAY_TURN = 1.9; // 이보다 많이 돌아서면(라디안) 휘지 않고 새로 깐다.
  function headTo(job, to = me.up) {
    const { turn, lanes } = WAYS[job.kind];
    const far = to.distanceTo(job.last) * RADIUS;
    if (far < ROAD.step) return null;
    const shut = plotUnder(to, WAYS[job.kind].wide);
    if (shut) return skipTight(job, shut);
    if (fieldUnder(to, WAYS[job.kind].wide)) return skipTight(job, null, true);
    // 운하의 다리에는 벌써 길이 놓여 있다.
    if (bridgeAt(to, 0.2)) {
      Object.assign(job, { road: null, last: to.clone(), prev: null });
      return null;
    }
    if (!turn) return to.clone();
    const angleTo = flatten(push.subVectors(to, job.last), job.last);
    let way = angleTo.clone();
    if (job.prev) {
      flatten(axis.subVectors(job.last, job.prev), job.last);
      const angle = Math.atan2(probe.crossVectors(axis, angleTo).dot(job.last), axis.dot(angleTo));
      if (Math.abs(angle) > LAY_TURN) {
        if (far < 3 * BODY) return null;
        Object.assign(job, { road: null, prev: null });
      } else if (Math.abs(angle) > turn && far < 2 * (ROAD.step / turn) * Math.sin(Math.min(Math.abs(angle), Math.PI / 2))) return null; // 너무 가까우면 휘어도 닿지 못하고 맴돈다.
      else way = axis.applyAxisAngle(job.last, Math.min(Math.max(angle, -turn), turn));
    }
    const at = job.last.clone().addScaledVector(way, ROAD.step / RADIUS).normalize();
    if (openFor(job.kind, at)) return at;
    // 휘어서 건물이나 바다에 걸리면 곧장 내 쪽으로 깐다.
    const straight = job.last.clone().addScaledVector(angleTo, ROAD.step / RADIUS).normalize();
    if (onSlope(straight) || onEdge(straight, WAYS[job.kind].wide * 0.9)) return null; // 산비탈과 바닷가에는 걸치지 않는다.
    const plot = plotUnder(straight, WAYS[job.kind].wide);
    const field = fieldUnder(straight, WAYS[job.kind].wide);
    return plot || field || (lanes > 2 && !openFor(job.kind, straight)) ? skipTight(job, plot, field) : straight;
  }
  const laying = buildLaying({
    roads,
    openFor,
    dry: (up, kind) => heightAt(up) > 0 && !onSlope(up) && !onEdge(up, WAYS[kind].wide * 0.9),
    wallsBy(up, far, kind, visit) {
      const { wide, lanes } = WAYS[kind];
      nature.around(up, far, (node) => {
        if (node.wall || ((TREE_KINDS.includes(node.kind) || node.kind === 'rock') && !node.planted) || node.kind === 'mountain') return;
        visit(node.up, (wallOf(node) || 0) + wide * (lanes > 2 ? 0.95 : 0.6) + 0.15 * BODY);
      });
      homes.fieldsNow().forEach((field) => { if (field.up.distanceTo(up) * RADIUS < far + 3.4 * BODY) [[1.2, 1.05], [-1.2, 1.05], [1.2, -1.05], [-1.2, -1.05]].forEach((at) => visit(spotBy(new THREE.Vector3(), field, at), 1.6 * BODY + wide)); });
      canals.shafts.forEach((spot) => { if (spot.distanceTo(up) * RADIUS < far + TUNNEL.wide * BODY) visit(spot, TUNNEL.wide * BODY + wide); });
      sights.plots.forEach((plot) => { if (!plotOpen(plot) && plot.up.distanceTo(up) * RADIUS < far + plot.far * BODY) visit(plot.up, plot.far * BODY + wide); });
    },
  });
  // 누른 자리까지 걸어가면서 깐다. 어디를 지나갈지는 laying.js가 정한다. 깔 것이 없으면(길 위를 눌렀으면) false
  function layTo(up) {
    const { pave: job } = me;
    if (job.idle) repen(job);
    const course = laying.courseTo(job.kind, job, up);
    if (course?.blocked) {
      tell('막혀 있어서 거기까지는 길이 안 들어가요. 조금 비켜서 눌러보세요');
      return true;
    }
    Object.assign(job, { course, steps: course?.steps || null });
    roads.sketch(job.kind, course?.line);
    if (!course) return false;
    const [first] = course.steps;
    const walk = { up: course.steps.at(-1).at, node: null, lays: true, set: true, path: course.steps.map(({ at }) => at.clone()), then: () => layAlong(job, Infinity) };
    me.goal = paths.clear(me.up, first.at, 0.2) ? walk : { up: first.at.clone(), node: null, lays: true, then: () => { me.goal = walk; } };
    me.stuck = 0;
    return true;
  }
  // 걸어서 자리를 옮긴 뒤에는 선 자리에서 가까운 길 끝에서 다시 이어 깐다.
  function repen(job) {
    const pen = penAt(job.kind);
    const same = job.road && pen.last.distanceTo(job.last) * RADIUS < 0.01 * BODY; // 깔던 길의 끝 그대로다.
    Object.assign(job, { idle: false, ...(same ? {} : { road: null, ...pen }) });
  }
  // 정한 길을 깔기 시작한다. 모퉁이를 돌리려고 앞에 깐 길의 끝을 조금 걷어내기도 한다.
  function beginCourse(job) {
    const { from, drop, road, end, way } = job.course;
    job.course.begun = true;
    let goes = road && way && road === job.road && end === 1 ? road : null;
    if (drop) {
      const left = roads.clip(road, end, drop);
      if (goes) goes = left;
      job.left += Math.min(drop, road.points.length - 1); // 걷은 만큼은 재료 없이 다시 깐다.
      if (!left) forget([road.no]);
    }
    Object.assign(job, { road: goes, last: from.clone(), prev: way ? from.clone().addScaledVector(way, -ROAD.step / RADIUS).normalize() : null, wait: false });
  }
  // 정해둔 길을 앞에서부터 many 토막 깐다.
  function layAlong(job, many) {
    if (!job.steps || !many || me.pave !== job) return;
    if (!job.course.begun) beginCourse(job);
    for (let i = 0; i < many && job.steps.length; i += 1) {
      const { at, from } = job.steps[0];
      if (from) Object.assign(job, { road: null, last: from, prev: null });
      if (!lay(at)) {
        runOut(job);
        return;
      }
      job.steps.shift();
    }
    if (job.steps.length) {
      roads.sketch(job.kind, [job.last, ...job.steps.map(({ at }) => at)]);
      return;
    }
    if (job.course.joins) Object.assign(job, { road: null, prev: null });
    Object.assign(job, { steps: null, course: null, hover: null });
    roads.sketch(null);
  }
  function runOut(job) {
    const lack = Object.entries(RECIPES[WAYS[job.kind].id].needs).find(([item, n]) => store.have(item) < n)?.[0] || 'stone';
    tell(`${ITEMS[lack].name}${subjectOf(ITEMS[lack].name)} 떨어져서 여기까지 깔았어요`);
    stopPave();
  }
  // 마우스를 움직이면 거기까지 깔릴 모습을 미리 보여준다.
  function foresee(job, moved) {
    const { hover } = job;
    if (!hover || me.goal || !(hover.fresh || (hover.shown && moved)) || clock < (job.seen || 0)) return;
    const up = groundAt(hover.x, hover.y);
    const course = up && laying.courseTo(job.kind, job, up);
    const line = course?.line;
    Object.assign(hover, { fresh: false, shown: Boolean(line) });
    job.seen = clock + (course?.far ? 0.3 : 0.05); // 돌아갈 길을 찾는 것은 오래 걸려서 드물게 한다.
    roads.sketch(job.kind, line);
  }
  // moved: 이번에 걸은 거리
  function pave(moved) {
    const { pave: job } = me;
    if (!job || me.hop) return;
    if (riding() || me.craft || talking() || !$('pack').hidden) {
      stopPave();
      return;
    }
    if (job.lift) {
      if (moved) unpave();
      return;
    }
    if (me.under) return;
    if (onSlope(me.up)) {
      tell(nature.woodAt(me.up) ? BARS.wood() : '산에는 길을 깔 수 없어요. 산기슭까지만 깔아요');
      stopPave();
      return;
    }
    if (me.goal?.lays) {
      const near = (job.steps || []).slice(0, 8).map(({ at }) => me.up.distanceTo(at) * RADIUS < 1.1 * BODY);
      if (me.goal.set) layAlong(job, near.lastIndexOf(true) + 1);
      return;
    }
    if (job.steps) {
      // 방향키를 눌러서 딴 데로 갔다.
      Object.assign(job, { steps: null, course: null });
      roads.sketch(null);
    }
    // 깔지 않고 걸어가는 중이다. 멈춘 데서부터 다시 깐다.
    if (me.goal) {
      job.idle = true;
      return;
    }
    if (job.idle) repen(job);
    foresee(job, moved);
    if (!moved) return;
    if (job.wait) {
      if (me.up.distanceTo(job.last) * RADIUS > LAYING.pick * 1.4 * BODY) Object.assign(job, { last: me.up.clone(), prev: null, wait: false }); // 이어 깔지 않고 멀어졌다.
      else if (flatten(push.subVectors(me.up, job.last), job.last).dot(flatten(axis.subVectors(job.last, job.prev), job.last)) < 0.4) return;
    }
    if (me.up.distanceTo(job.last) * RADIUS < ROAD.step) return;
    // 이미 깔린 길에 닿으면 거기에 이어 붙이고, 그 길을 벗어날 때까지는 깔지 않는다.
    const met = metBy(job.kind);
    if (met) {
      const back = met.road === job.road && job.road.points.length - met.i < 7; // 방금 깐 길을 되짚어 가는 것
      if (job.road && !back) {
        for (let i = 0, at = headTo(job, met.point); at && job.road && i < 12 && lay(at); i += 1) at = headTo(job, met.point);
        if (job.last.distanceTo(met.point) * RADIUS > 0.1 * BODY) lay(met.point.clone());
      }
      Object.assign(job, { road: null, ...headOf(met) });
      return;
    }
    // 다른 길의 끊긴 끝에 다가가면 거기까지 부드럽게 이어준다.
    const tip = job.road && job.prev && roads.tipBy(me.up, LAYING.tip * BODY, familyBy(job.kind), job.last);
    if (tip && flatten(push.subVectors(tip.point, job.last), job.last).dot(flatten(axis.subVectors(job.last, job.prev), job.last)) > 0.3) {
      const course = laying.courseTo(job.kind, job, tip.point);
      if (course?.steps?.length < 14) {
        Object.assign(job, { course, steps: course.steps });
        layAlong(job, Infinity);
        return;
      }
    }
    for (let i = 0; i < 5; i += 1) {
      const at = headTo(job);
      if (!at) return;
      if (lay(at)) continue;
      runOut(job);
      return;
    }
  }

  /* 좁은 차도를 제자리에서 넓히기. 끝과 끝으로 이어진 길을 한꺼번에 넓히고, 길가의 건물은 넓어진 만큼 뒤로 물린다. */
  const narrowHere = () => (WAYS[me.pave.kind].lanes > 2 && roads.pieceAt(me.up, 1, (road) => WAYS[road.kind].lanes < WAYS[me.pave.kind].lanes)?.road) || null;
  // 넓어진 길에 걸리는 건물을 뒤로 물린다. 못 물리면 모두 제자리에 두고 그 건물의 이름을 준다.
  function standBack({ kind, points }) {
    const { wide } = WAYS[kind];
    const moved = [];
    for (const item of homes.list.filter(({ kind: name, built }) => built === 1 && !RECIPES[name]?.over && name !== 'tunnel')) {
      const need = (HOME_SIZE[item.kind].size + 0.24) * BODY + wide;
      const near = nearestTo(points, item.up);
      if (near.distanceTo(item.up) * RADIUS >= need) continue;
      const [up, way, home] = [item.up.clone(), item.way.clone(), item.home];
      const out = flatten(new THREE.Vector3().subVectors(up, near), near);
      const spot = item.mine && canMove(item) ? near.clone().addScaledVector(out, (need + 0.06 * BODY) / RADIUS).normalize() : null;
      if (!spot || whyPlan({ id: item.kind, up: spot, moving: item })) {
        moved.reverse().forEach((old) => homes.move(old.item, old.up, old.way, old.home));
        return item.mine ? titleOf(item) : '마을 집';
      }
      homes.move(item, spot, flatten(way.clone(), spot), home);
      moved.push({ item, up, way, home });
    }
    moved.forEach(({ item: { no, up, way, home, style } }) => note('shift', { no, up: up.toArray(), way: way.toArray(), land: home, ...(style && { style }) }, me.up));
    return '';
  }
  const nearestTo = (points, up) => points.reduce((a, b) => (b.distanceToSquared(up) < a.distanceToSquared(up) ? b : a));
  function widenHere() {
    const { pave: job } = me;
    const { kind } = job;
    const first = narrowHere();
    if (!first) return;
    let [many, why] = [0, ''];
    for (const road of roads.chain(first)) {
      const pieces = road.points.length - 1;
      const cost = {};
      [[kind, 1], [road.kind, -1]].forEach(([each, sign]) => Object.entries(RECIPES[WAYS[each].id].needs).forEach(([item, n]) => { cost[item] = (cost[item] || 0) + sign * n * Math.ceil(pieces / RECIPES[WAYS[each].id].span); }));
      const lack = Object.entries(cost).find(([item, n]) => n > store.have(item));
      if (lack) {
        why = `${ITEMS[lack[0]].name}${subjectOf(ITEMS[lack[0]].name)} 모자라요`;
        break;
      }
      const wider = roads.widen(road, kind);
      const stuck = standBack(wider);
      if (stuck) {
        roads.remove(wider);
        roads.add({ no: road.no, kind: road.kind, points: road.points, cut: road.cut });
        why = `${stuck}${subjectOf(stuck)} 길을 막고 있어요`;
        continue;
      }
      Object.entries(cost).forEach(([item, n]) => {
        if (n > 0) store.take(item, n);
        else store.put(item, Math.min(-n, store.free(item)));
        job.used[item] = (job.used[item] || 0) + n;
      });
      wider.points.forEach((at) => sweep(at, WAYS[kind].wide));
      many += 1;
    }
    if (many) {
      Object.assign(job, { changed: true, road: null, ...penAt(kind) });
      freight.clear();
      transit.clear();
      pop('길이 넓어졌어요', me.up);
      showBag();
      pack.refresh();
      save();
    }
    if (why) tell(many ? `여기까지 넓혔어요. ${why}` : why);
  }
  // 까는 중에 옆에 나오는 단추. 방금 깐 것이 있으면 되돌리고, 없으면 걷어내기로 바꾼다. 걷어내는 중에는 밟고 선 길을 통째로 걷어낸다.
  const sameKind = (road) => road.kind === me.pave.kind; // 겹쳐 깔린 길이 같이 걷히지 않게 고른 종류만 걷어낸다.
  const roadHere = () => roads.pieceAt(me.up, 1, sameKind)?.road;
  const LIFTS = {
    widen: { text: '이 길 넓히기', run: widenHere },
    undo: { text: '깐 길 되돌리기', run: undoPave },
    turn: { text: '걷어내기', run: () => startLift(me.pave.kind) },
    whole: { text: '통째로 걷어내기', run: liftWhole },
  };
  function liftNow() {
    const { pave: job } = me;
    if (!job) return '';
    if (job.lift) return roadHere() ? 'whole' : '';
    return (!job.steps && narrowHere() && 'widen') || ((job.laid.length || job.changed) && 'undo') || (whyLift(job.kind) === '' && 'turn') || '';
  }
  function undoPave() {
    const { pave: job } = me;
    const { before, used } = job;
    if (me.goal?.lays) me.goal = null;
    Object.entries(used).forEach(([item, n]) => { if (n > 0) store.put(item, n); else if (n < 0) store.take(item, Math.min(-n, store.have(item))); });
    // 새로 깔거나 넓힌 것을 걷고, 덮였던 길을 되살린다.
    const kept = new Set(before.map(({ points }) => points));
    const gone = roads.list.filter(({ points }) => !kept.has(points));
    gone.forEach(roads.remove);
    const here = new Set(roads.list.map(({ points }) => points));
    before.filter(({ points }) => !here.has(points)).forEach((road) => roads.add(road));
    forget(gone.map(({ no }) => no));
    roads.sketch(null);
    Object.assign(job, { road: null, ...penAt(job.kind), laid: [], used: {}, spare: {}, left: 0, steps: null, course: null, changed: false });
    tell('이번에 깐 길을 되돌렸어요');
    showBag();
    save();
  }
  function liftWhole() {
    const road = roadHere();
    if (!regain(road.points.length - 1, road.kind)) return;
    roads.remove(road);
    forget([road.no]);
    if (roads.list.some(sameKind)) save();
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
  const busyHere = () => me.plan || me.pave || me.craft || me.dance || me.fish || me.eat || me.sleep || me.lookout || me.under || me.ferry || riding() || story.on;
  // 볼 건물: 눌러서 고른 것이 먼저이고, 없으면 바로 곁에 있는 것. 고른 것은 다른 일을 시작하거나 멀어지면 잊는다.
  function lookedAt() {
    if (!me.looked) return busyHere() || (nigh.item && !nigh.item.hold && !homes.list.includes(nigh.item)) ? null : nigh.item;
    const { item, goal } = me.looked;
    if (busyHere() || !homes.list.includes(item) || (me.goal !== goal && farFrom(item) > (HOME_SIZE[item.kind].size + 4) * BODY)) me.looked = null;
    return me.looked && item;
  }
  // 바로 곁에 있는 내 건물이나 터의 표지판. 1초에 네 번 다시 고른다. 바라보는 쪽에 있는 것과 앞서 고른 것이 조금 앞선다. since: 언제 골랐는지
  const nigh = { item: null, since: 0 };
  const boatHold = { hold: true, name: () => rideOf().name }; // 닿아 있는 배의 짐칸
  const truckHold = { hold: true, name: () => RIDES.truck.name }; // 닿아 있거나 타고 있는 화물차의 짐칸
  function spotNigh() {
    let [best, least] = [null, LIFE.nigh];
    if (!busyHere() && !me.atop && cam.away < LIFE.reach) {
      const weigh = (item, up, gap) => {
        if (gap > LIFE.nigh) return;
        const score = gap - push.subVectors(up, me.up).normalize().dot(me.forward) * 0.8 - (item === nigh.item ? 0.4 : 0);
        if (score < least) [best, least] = [item, score];
      };
      homes.list.forEach((item) => {
        if (!item.mine || item.built !== 1 || HOME_SIZE[item.kind].still || wrecks.some((each) => each.item === item)) return;
        weigh(item, item.up, farFrom(item) / BODY - HOME_SIZE[item.kind].size);
      });
      if (touches(game.boat, holdBox())) weigh(boatHold, game.boat.up, (farFrom(game.boat) / BODY / rideOf().board) * 1.7);
      if (touches(game.truck, loadBox()) && !stowed('truck')) weigh(truckHold, game.truck.up, me.mounted === 'truck' ? 2 : (farFrom(game.truck) / BODY / RIDES.truck.board) * 1.7); // 몰고 있을 때는 곁의 건물이 먼저다.
      sights.plots.forEach(({ item, stand }) => { if (item) weigh(item, stand, farFrom({ up: stand }) / BODY - 0.6); });
    }
    if (best !== nigh.item) Object.assign(nigh, { item: best, since: clock });
  }
  const signOf = (item) => sights.plots.find((plot) => plot.item === item); // 그것이 터의 울타리면 그 터
  function showLook() {
    const item = lookedAt();
    const name = (item && (item.hold ? `${item.name()} 짐칸 열기` : signOf(item) ? '표지판 읽기' : `${titleOf(item)} 보기`)) || '';
    homes.glow(!item?.hold && (me.looked || clock - nigh.since < 1.4) ? item : null); // 곁에 있는 것은 어느 건물인지 잠깐만 밝힌다.
    if (name === shown.look) return;
    shown.look = name;
    $('look').hidden = !name;
    $('lookName').textContent = name;
  }
  function lookInside() {
    const item = lookedAt();
    if (item?.hold) openChest();
    else if (item && signOf(item)) readSign(signOf(item));
    else if (item) openBuilding(item);
  }
  $('look').addEventListener('click', lookInside);
  $('dance').addEventListener('click', startDance);
  let opened = null; // 창에 보이는 건물
  $('building').addEventListener('close', () => {
    const item = opened;
    opened = null;
    const { returnValue } = $('building');
    if (!item || wrecks.some((each) => each.item === item)) return; // 주저앉는 중인 집은 건드리지 않는다.
    if (returnValue === 'use') me.goal = { up: item.up, node: nodeOfWork(item), inside: true };
    if (returnValue === 'grow') startGrow(item);
    if (returnValue === 'move') startMove(item);
    if (returnValue === 'yes' && !whyRaze(item)) wreck(item.seat ? oldsOf(item) : [item]);
  });
  const oldsOf = ({ seat }) => homes.list.filter((item) => item.old === seat && isOld(item)); // 그 마을의 아직 안 허문 옛집들
  // 허무는 모습: 하나씩 주저앉고 먼지가 인다. 다 주저앉은 다음에 정말로 없애므로 도중에 저장해도 그대로 남는다.
  const wrecks = []; // { item, wait 기다릴 시간, time 주저앉은 시간 }
  function wreck(items) {
    items.forEach((item) => { if (item.bag) item.off = true; }); // 주저앉는 동안 새 물건이 들어오지 않게 한다.
    if (items.length === 1 && items[0].to) raze(items[0]); // 터널은 산이 닫혀야 해서 바로 허문다.
    else items.filter((item) => !wrecks.some((each) => each.item === item)).sort((a, b) => farFrom(a) - farFrom(b)).forEach((item, i) => wrecks.push({ item, wait: i * TRUST.each, time: 0, last: i && i === items.length - 1 }));
  }
  function crumble(seconds) {
    [...wrecks].forEach((each) => {
      const { item, last } = each;
      each.wait -= seconds;
      if (each.wait > 0) return;
      if (!each.time) {
        ['dust', 'stone', 'dust', 'dust'].forEach((kind) => chips.burst({ up: item.up }, me.up, kind));
        sound.play('crumble', { up: item.up });
      }
      each.time += seconds;
      if (homes.list.includes(item)) homes.sink(item, clamp01(each.time / TRUST.fall));
      if (each.time < TRUST.fall) return;
      wrecks.splice(wrecks.indexOf(each), 1);
      if (!homes.list.includes(item)) return;
      raze(item);
      if (last) tell('옛집을 다 허물었어요. 이제 마음껏 그려볼 빈터예요');
      if (town.campBy(item) && item.camped) teach('camp', '이웃들은 불 곁에서 기다려요. 가까이에 새집을 지으면 바로 들어가요');
    });
  }
  $('buildingAsk').addEventListener('click', () => askRaze(opened));
  // 허물면 돌려받는 것 { 물건: 개수 }. 짓고 키우는 데 든 재료의 절반과, 앞에 쌓여 있던 것
  function backOf(items) {
    const back = {};
    const add = (id, n) => { if (n) back[id] = (back[id] || 0) + n; };
    items.forEach((item) => {
      [RECIPES[item.kind], ...stepsOf(item.kind).slice(0, item.tier || 0)].forEach(({ needs }) => Object.entries(halfOf(needs)).forEach(([id, n]) => add(id, n)));
      const piled = (item.stock || 0) + (item.crop || 0);
      if (piled) add(yieldsOf(item).item, piled);
    });
    return back;
  }
  function raze(item) {
    if (me.craft?.item === item || me.craft?.reap === item) stopCraft();
    emptyOut(item);
    item.camped = Boolean(item.folks?.length); // 살던 이웃은 가까운 모닥불 곁으로 간다.
    town.camp(item);
    homes.remove(item);
    homes.list.forEach(({ sends }) => { if (sends) delete sends[item.no]; }); // 그 차고로 보내던 것
    note('raze', { no: item.no });
    // 터널은 반대쪽 문도 같이 허문다.
    const pair = item.to && homes.list.find(({ no, mine }) => mine && no === item.to);
    if (pair) {
      homes.remove(pair);
      note('raze', { no: pair.no });
      tunnels.sync();
    }
    Object.entries(backOf([item])).forEach(([id, n]) => store.put(id, n)); // 다 들어가는지는 허물기 전에 whyRaze가 본다.
    // 기르던 동물은 들판으로 흩어진다.
    (item.herd || []).forEach((beast, i) => beasts.release({ ...beast, up: spotBy(new THREE.Vector3(), item, [Math.cos(i * 2.4) * (0.5 + i * 0.16), Math.sin(i * 2.4) * (0.5 + i * 0.16)]), way: item.way.clone().applyAxisAngle(item.up, i * 2.4) }));
    chips.burst({ up: item.up }, me.up, 'leaf');
    showBag();
    save();
  }
  // 차고나 마구간에서 짐을 못 보내는 까닭. 잘 다니고 있으면 ''. words: { empty 맡을 창고가 없을 때, cut(저쪽) 갈 길이 없을 때, idle 무엇을 보낼지 고르지 않았을 때, alone 보낼 곳이 없을 때 }
  function stuckOf(item, { boxes = [], peers = [], routes = [] } = {}, words) {
    const lost = Object.keys(item.sends || {}).map(hubBy).find((hub) => hub && !peers.some(({ garage }) => garage === hub));
    const stuck = (why) => routes.find((route) => route.why === why)?.to.garage;
    if (!boxes.length) return words.empty;
    if (lost) return words.cut(titleOf(lost));
    if (stuck('box')) return `${titleOf(stuck('box'))} 곁에 창고가 없어서 짐을 못 내려요. 하나 지어주세요`;
    if (stuck('full')) return `${titleOf(stuck('full'))}의 창고에 더 넣을 자리가 없어요`;
    if (routes.some(({ why }) => why === 'closed')) return '맡은 창고를 꺼둬서 보낼 것을 못 꺼내요';
    if (stuck('shut')) return `${titleOf(stuck('shut'))} 곁의 창고를 꺼둬서 못 내려요`;
    if (stuck('pick')) return `${titleOf(stuck('pick'))} 곁에 그 물건을 받는 창고가 없어요. 창고의 '넣을 물건'을 봐주세요`;
    if (hubsNow().some(({ routes: each }) => each.some(({ from, to }) => [from, to].some(({ garage }) => garage === item)))) return '';
    return peers.length ? words.idle : words.alone;
  }
  // 꺼둔 건물에 적는 한마디
  const offWord = (item) => (shipsIn(item) && '꺼둬서 짐배가 쉬고 있어요. 배를 타고 가는 건 그대로 돼요')
    || (planesIn(item) && '꺼둬서 짐 비행기가 쉬고 있어요. 비행기를 타고 가는 건 그대로 돼요')
    || (keepsIn(item) && '문을 닫아서 저절로 들어오고 나가는 것이 없어요. 내가 꺼내 쓰는 건 그대로예요')
    || (RECIPES[item.kind].power && `꺼둬서 ${ITEMS[burnsOf(item).item].name}도 전기도 쉬고 있어요`)
    || (item.kind === 'ranch' && '가죽 모으기를 쉬고 있어요. 동물들은 그대로 한가로워요')
    || (item.kind === 'forge' && '벽돌 굽기를 쉬고 있어요. 여기서 만드는 것과 가까운 일터를 돕는 일은 그대로 해요')
    || `꺼둬서 쉬고 있어요${yieldsOf(item).alone ? '' : '. 여기 일손은 다른 일터가 있으면 거들러 가요'}`;
  // 그 건물에서 손볼 것. 없으면 ''
  function troubleOf(item) {
    const { group, keeps, rail, bus, pad, power } = RECIPES[item.kind];
    const [yields, naming] = [yieldsOf(item), (id) => `${ITEMS[id].name}${subjectOf(ITEMS[id].name)}`];
    if (isStore(item)) {
      if (!shelfOf(item).length) return '진열장이 비어 있어요. 무엇을 팔지 골라주세요';
      if (!town.depotsBy(item).length) return '가까이에 문을 연 창고가 없어서 팔 것을 못 꺼내요';
      return item.bare ? '팔 것이 떨어졌어요. 가까운 창고에 넣어두면 열 개는 남기고 알아서 팔아요' : '';
    }
    if (group !== 'work') return '';
    if (item.off) return offWord(item);
    if (pad) return item.tier || heli() || growthOf(item) ? '' : '지금은 다른 헬기장에서 조립하고 있어요';
    if (shipsIn(item) || planesIn(item)) {
      const { peers = [], routes = [] } = portsBy(item).portOf(item) || {};
      const full = routes.find(({ why }) => why === 'full')?.to.garage;
      if (full) return `${titleOf(full)}의 창고에 더 넣을 자리가 없어요`;
      const shut = routes.find(({ why }) => why === 'shut')?.to.garage;
      if (shut) return `${titleOf(shut)}${subjectOf(titleOf(shut))} 꺼져 있어서 못 내려요`;
      if (peers.length) return '';
      return planesIn(item) ? '다른 고장에도 비행장을 지으면 비행기가 오가요' : '바다가 이어진 다른 고장에도 항구를 지으면 배가 오가요';
    }
    if (trucksIn(item)) {
      return stuckOf(item, freight.yardOf(item), {
        empty: '가까이에 맡을 창고가 없어서 짐차가 쉬고 있어요. 창고를 지어주세요',
        cut: (name) => `${name}까지 가는 차도가 끊겼어요`,
        idle: '보낼 곳과 물건을 골라주면 짐차가 떠나요',
        alone: '다른 창고 곁에도 차고를 짓고 차도로 이으면 짐차가 물건을 실어 날라요',
      });
    }
    if (rail) {
      const { stations, steam } = freight.lineOf(item) || { stations: [item], steam: steamOf(item) };
      return (stations.length < 2 && '다른 역까지 기찻길로 이어주세요') || (!steam && '기관차를 들이면 기차가 다녀요') || '';
    }
    if (bus) {
      const { stops, buses } = transit.lineOf(item) || { stops: [item], buses: busesIn(item) };
      return (stops.length < 2 && '다른 정류장까지 차도로 이어주세요') || (!buses && '이제 버스만 들이면 돼요') || '';
    }
    if (stallsIn(item)) {
      if (!item.herd?.length) return '아직 쉬는 말이 없어요. 들판의 말을 밧줄로 묶어서 데려와요';
      if (packs.seeking()) return '';
      return stuckOf(item, packs.yardOf(item), {
        empty: '가까이에 창고를 지으면 말이 다른 마구간까지 짐을 날라요',
        cut: (name) => `${name}까지 말이 걸어갈 길이 없어요`,
        idle: '보낼 곳과 물건을 골라주면 말이 짐을 지고 떠나요',
        alone: '걸어갈 수 있는 다른 창고 곁에도 마구간을 지으면 말이 짐을 조금씩 날라요',
      });
    }
    if (pensOf(item)) return item.herd?.length ? '' : '아직 동물이 없어요. 소나 돼지를 밧줄로 묶어서 데려와요';
    if (power) return item.fuel > 0 ? '' : `${naming(burnsOf(item).item)} 없어서 멈췄어요. 가까운 창고에 넣어두면 꺼내서 때요`;
    if (keeps) return cellsOf(town.boxOf(item).things) >= town.boxOf(item).size ? '꽉 찼어요. 꺼내 쓰거나 창고를 넓혀요' : '';
    if (item.dry && lodes.grove(item.kind)) return FIELDS[RECIPES[item.kind].field].gone;
    if (item.dry) return nextOf(item) ? '여기까지는 다 캤어요. 더 깊이 파면 또 나와요' : RECIPES[item.kind].foot ? '산이 텅 비었어요. 허물고 다른 산을 찾아가요' : '밑바닥까지 텅 비었어요. 허물고 다른 곳을 찾아가요';
    if (item.short) return `${naming(item.short)} 모자라서 쉬고 있어요. 창고마다 ${yields.leave ? '스무' : '마흔'} 개는 내 몫으로 남겨두니, 가까운 창고에 더 넣어주세요`;
    if (item.ample) return `${naming(yields.item)} 넉넉해서 불을 낮춰뒀어요. 꺼내 쓰면 다시 활활 피워요${nextOf(item) ? '. 공장을 키우면 더 많이 쌓아둬요' : ''}`;
    if (yields && town.fullOf(item) && !yields.alone && town.depotsBy(item).length && !town.takenBy(item)) return `가까운 창고가 ${ITEMS[yields.item].name}${objectOf(ITEMS[yields.item].name)} 받지 않아서 문 앞에 쌓아뒀어요`;
    if (isPatch(item)) return (item.sown && !item.crop && !town.wateredBy(item) && item.care < 0.4 && '목이 말라 보여요. 우물이 가깝거나 물길을 내면 훨씬 많이 열려요') || '';
    if (yields && !yields.alone && !yields.self && !town.crewOf(item)) return '아직 일할 이웃이 없어요. 가까이에 집을 더 지으면 이사 와요';
    return lodes.low(item) ? FIELDS[RECIPES[item.kind].field]?.low || '바닥이 보이기 시작했어요' : '';
  }
  // 동네가 얼마나 포근한지. 일터와 떨어진 조용한 곳에 편의시설이 있으면 거기 사는 이웃이 재료를 더 모은다.
  function lullOf(house) {
    const { quiet, fun } = town.cozyOf(house);
    if (!quiet) return '일터가 가까워서 새벽부터 쿵쿵 소리에 깨요';
    return fun ? '조용하고 놀 데도 가까운 포근한 동네예요' : '조용하긴 한데, 놀 데가 없어서 저녁이면 조금 심심해요';
  }
  // 밭에서 거둔 것을 꺼내 쓰는 곳이면 지금 받고 있는지 한마디
  function treatWord({ kind, served, herd }) {
    const { treat, pens } = RECIPES[kind];
    return !treat || (pens && !herd?.length) ? '' : served > 0 ? treat.on : treat.off;
  }
  // 건물 창에 적는 글: 그 건물의 소개 한마디와 손볼 것. 한 달에 몇 개 같은 숫자는 적지 않는다.
  function stateOf(item) {
    const { group } = RECIPES[item.kind];
    if (item.torn) return '지붕이 뜯겨서 누우면 별이 보이는 집이에요. 고쳐주면 이웃이 두고두고 고마워할 거예요';
    if (group === 'home') {
      const mates = town.matesIn(item);
      if (!mates.length) return `아직 이웃이 살지 않는 집이에요. ${lullOf(item)}`;
      return `${mates.slice(0, 3).map(({ folk }) => `${folk.name}네`).join(', ')}${mates.length > 3 ? ' 말고도 여러 집이' : '가'} 살아요. ${lullOf(item)}`;
    }
    if (item.seat) {
      const waiting = town.matesIn(item);
      return `${aboutOf(item)}${waiting.length ? `. ${waiting[0].folk.name}네${waiting.length > 1 ? ` 말고도 ${waiting.length - 1}집이` : '가'} 불 곁에서 새집을 기다려요` : ''}`;
    }
    if (group === 'wonder' && !item.tier) return WONDERS[item.kind].start || `터를 반듯하게 닦아뒀어요. 이제 ${WONDERS[item.kind].stages ? '돌을 쌓아' : '뼈대를 세워'} 올릴 차례예요`;
    const crew = town.crewOf(item);
    const worker = crew?.folk.name;
    const hub = RECIPES[item.kind].keeps && freight.yardBy(item)?.garage;
    if (item.kind === 'helipad' && item.tier) return growthOf(item).gift;
    if (isPatch(item)) return [wordPatch(item, game.months), troubleOf(item) || (worker && `${worker}${subjectOf(worker)} ${item.crop ? '거두고 있어요' : '돌보고 있어요'}`) || (item.crop && '직접 거두거나, 가까이에 이웃이 살면 거둬줘요')].filter(Boolean).join('. ').replace(/([!?])\. /g, '$1 ');
    if (isOffice(item)) return [aboutOf(item), nextWord(item)].filter(Boolean).join('. ');
    if (group === 'city') return [aboutOf(item), troubleOf(item) || (nextOf(item) && !growthOf(item) && `이웃이 더 모여 ${STAGES[nextOf(item).city].called} 되면 더 크게 키울 수 있어요`)].filter(Boolean).join('. ').replace(/([!?])\. /g, '$1 ');
    return [!(item.off && keepsIn(item)) && aboutOf(item), troubleOf(item) || (worker && `${worker}${subjectOf(worker)} ${town.rideOf(crew) ? '버스로 출근해요' : '맡고 있어요'}`) || (hub && `${titleOf(hub)}에서 짐을 싣고 내리는 창고예요`), treatWord(item)].filter(Boolean).join('. ').replace(/([!?])\. /g, '$1 ');
  }
  // 가동을 켜고 끄는 스위치
  function showSwitch(item) {
    const name = switchOf(item);
    $('run').hidden = !name;
    $('runName').textContent = name;
    $('runOn').checked = !item.off;
  }
  $('runOn').addEventListener('change', () => {
    if ($('runOn').checked) delete opened.off;
    else opened.off = true;
    town.grow(game.months); // 일손이 바로 다른 일터로 간다.
    showStow(opened);
    $('buildingText').textContent = stateOf(opened);
    save();
  });
  // 끝이 있는 것을 캐는 곳이면 얼마나 남았는지. 지금 깊이에서 닿는 만큼만 센다.
  function showLode(item) {
    const holds = lodes.holds(item);
    $('lode').hidden = !holds;
    if (!holds) return;
    const [left, all] = [lodes.leftOf(item), lodes.allOf(item)];
    $('lodeText').textContent = `남은 ${ITEMS[yieldsOf(item).item].name}`;
    $('lodeMany').textContent = `${countOf(left).slice(0, -1)} / ${countOf(all)}`;
    Object.assign($('lodeLeft'), { max: all, value: left });
  }
  // 목장과 마구간에 있는 동물들. 목장에서는 내보내고, 마구간에서는 골라 탄다.
  let sending = ''; // 항구나 공항에서 어디로 보낼지 고르고 있는 차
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
    const again = (run) => () => {
      run();
      $('buildingText').textContent = stateOf(item);
      showHerd(item);
    };
    // 못 하는 것은 단추를 흐리게 둔다.
    const barred = (line, no) => {
      line.lastElementChild.disabled = no;
      return line;
    };
    const NO_TOW = '짐이 실려 있어요. 차도로 잇거나 배와 비행기로 불러요';
    const going = (id) => barred(row(RIDES[id].name, `${titleOf(hubBy(game[id].trip.to))}까지 가고 있어요`, '가는 중', () => {}), true); // 배나 비행기에 실려 가는 차
    // 차고: 내 차를 넣고 꺼내고, 맡은 창고와 화물차 사이로 짐을 옮긴다.
    const cars = !trucksIn(item) || riding() || me.craft ? [] : LAND.filter((id) => game[id] && !game[id].aboard).map((id) => {
      const [{ name }, home] = [RIDES[id], garageOf(id)];
      if (game[id].trip) return going(id);
      if (home === item) return row(name, RIDES[id].lays ? '이 차고의 재료로 길을 깔아요' : '차고 안에서 반짝반짝해요', '꺼내 타기', then(() => takeOut(item, id)));
      const close = me.mounted === id || (!home && game[id].up.distanceTo(item.up) * RADIUS < (sizeOf(item.kind) + 6) * BODY);
      if (close) return row(name, me.mounted === id ? '지금 타고 있어요' : '차고 앞에 서 있어요', '넣기', again(() => putIn(item, id)));
      const far = !towable(id, item);
      return barred(row(name, (far && NO_TOW) || (home ? `${titleOf(home)}에 있어요` : '두고 온 곳에 서 있어요'), '가져오기', again(() => putIn(item, id))), far);
    });
    // 항구와 공항: 곁에 있는 차를 실어 보내고, 저쪽에 있는 차를 부른다. 보낼 곳이 여럿이면 먼저 차를 고르고 그다음 갈 곳을 고른다.
    const others = riding() ? [] : peersOf(item).map(({ garage }) => garage); // 배나 비행기로 갈 수 있는 곳들
    if (sending && !(others.length && atPort(sending, item))) sending = '';
    if (sending) {
      const id = sending;
      $('herd').hidden = false;
      $('herd').replaceChildren(row(RIDES[id].name, '어디로 보낼까요?', '그만두기', again(() => { sending = ''; })), ...others.map((to) => row(titleOf(to), to.home || '이름 없는 땅', '여기로', then(() => {
        sending = '';
        sendCar(id, item, to);
      }))));
      return;
    }
    if (others.length && !me.craft) LAND.forEach((id) => {
      const [{ name }, home] = [RIDES[id], garageOf(id)];
      const from = others.find((other) => atPort(id, other));
      if (game[id]?.trip) cars.push(going(id));
      else if (atPort(id, item)) cars.push(row(name, (me.mounted === id && '지금 타고 있어요') || (home ? `${titleOf(home)}에 있어요` : '바로 실을 수 있어요'), '보내기', others.length > 1 ? again(() => { sending = id; }) : then(() => sendCar(id, item, others[0]))));
      else if (from) cars.push(row(name, `${titleOf(from)}에 있어요`, '부르기', then(() => sendCar(id, from, item))));
    });
    const boxes = (yardOf(item) && !riding() && !me.craft && truckBy(item) && yardOf(item).boxes) || [];
    const goods = boxes.map((depot, i) => {
      const things = Object.entries(town.boxOf(depot).things).filter(([, n]) => n).sort(([, a], [, b]) => b - a).slice(0, 4).map(([id]) => ITEMS[id].name).join(', ');
      return row(`${titleOf(depot)}${boxes.length > 1 ? ` ${i + 1}` : ''}`, things || '비어 있어요', '짐 옮기기', then(() => openChest(depot, item)));
    });
    const away = RECIPES[item.kind].group === 'home' && !riding() ? MOUNTS.filter((id) => farOf(id) > HORSE.ship && farOf(id) < Infinity) : []; // 두고 온 말과 자동차
    // 항구와 공항에서는 갈 곳을 고른다. 멀리 매어둔 내 배도 부를 수 있다.
    const boat = shipsIn(item) && game.boat && !me.sailing && !me.craft && game.boat.up.distanceTo(item.up) * RADIUS > 20 * BODY;
    const first = goods.length ? cars.splice(cars.findIndex((line) => line.querySelector('span').firstChild.data === RIDES.truck.name), 1) : []; // 짐을 옮길 수 있으면 화물차와 창고를 맨 위에 둔다.
    $('herd').replaceChildren(...first, ...goods, ...cars, ...others.map((to) => row(titleOf(to), to.home || '이름 없는 땅', '타고 가기', then(() => setOff(item, to)))), ...(boat ? [row(`내 ${rideOf().name}`, '멀리 매어뒀어요', '부르기', then(() => callBoat(item)))] : []), ...(pensOf(item) ? breedsIn(item.herd, game.months).map(({ breed, many, young }) => row(`${breed} ${many}마리`, young ? `새끼 ${young}마리` : '', '내보내기', () => {
      letOut(item, breed);
      $('buildingText').textContent = stateOf(item);
      showHerd(item);
    })) : []), ...(stallsIn(item) ? (item.herd || []).map((horse) => row(horse.breed, packs.out(horse) ? '짐을 지고 길을 나섰어요' : pace(horse), game.horse ? '바꿔 타기' : '타기', then(() => takeHorse(item, horse)))) : []), ...(left ? [row(horseName(game.horse), '두고 온 곳에서 풀을 뜯어요', '불러오기', then(() => restHorse(item)))] : []), ...away.map((id) => barred(row(RIDES[id]?.name || horseName(game.horse), (!RIDES[id] && '두고 온 곳에서 풀을 뜯어요') || (towable(id, item) ? '두고 온 곳에 서 있어요' : NO_TOW), RIDES[id] ? '가져오기' : '불러오기', then(() => bring(id, item))), !towable(id, item))));
    $('herd').hidden = !$('herd').children.length;
  }
  /* 차고와 항구의 이름과 보낼 물건 */
  // 새로 지은 차고와 마구간에는 '1번 차고', '1번 마구간', 항구와 공항에는 '한양항', '한양공항' 같은 이름을 붙여둔다. 이름은 건물의 label에 있다.
  function nameHub(item) {
    const word = (trucksIn(item) && '차고') || (stallsIn(item) && '마구간');
    if (item.label || !(word || shipsIn(item) || planesIn(item))) return;
    const names = new Set(homes.list.map(({ label }) => label));
    if (!word) {
      const [near] = villages.list.filter(({ home, up }) => home === item.home && up.distanceTo(item.up) * RADIUS < 90 * BODY).sort((a, b) => a.up.distanceTo(item.up) - b.up.distanceTo(item.up));
      const at = near?.name.split(' ')[0] || item.home || '외딴';
      const nameBy = (many) => `${at}${many > 1 ? ` ${many}` : ''}${planesIn(item) ? '공항' : '항'}`;
      let many = 1;
      while (names.has(nameBy(many))) many += 1;
      item.label = nameBy(many);
      return;
    }
    let n = 1;
    while (names.has(`${n}번 ${word}`)) n += 1;
    item.label = `${n}번 ${word}`;
  }
  const hubBy = (no) => homes.list.find((item) => item.mine && item.no === Number(no));
  // 이 차고에서 저 차고로 그 물건을 보낼지. 차고의 sends에 { 받을 차고의 번호: [물건들] }로 적는다.
  function setSend(from, to, id, on) {
    const left = (from.sends?.[to.no] || []).filter((each) => each !== id);
    if (on) left.push(id);
    const sends = { ...from.sends, [to.no]: left };
    if (!left.length) delete sends[to.no];
    if (Object.keys(sends).length) from.sends = sends;
    else delete from.sends;
  }
  // 받는 차고에서 돌고 돌아 다시 이리로 오는 같은 물건은 끈다. 그대로 두면 같은 짐이 빙빙 돈다.
  function cutLoop(at, home, id, seen = new Set()) {
    if (seen.has(at)) return;
    seen.add(at);
    setSend(at, home, id, false);
    Object.entries(at.sends || {}).filter(([, ids]) => ids.includes(id)).map(([no]) => hubBy(no)).filter(Boolean).forEach((next) => cutLoop(next, home, id, seen));
  }
  let sendTo = 0; // 창에서 고르고 있는 받을 차고의 번호
  function showCargo(item) {
    const yard = yardOf(item);
    $('cargo').hidden = !yard;
    if (!yard) return;
    const { works, boxes, peers } = yard;
    const only = trucksIn(item) || stallsIn(item); // 창고에서만 싣고 내리는지
    const wordsOf = (ids) => ids.map((id) => ITEMS[id].name).join(', ');
    const tally = [...(only ? [] : works), ...boxes].filter((place) => place !== item).map(titleOf).reduce((map, name) => map.set(name, (map.get(name) || 0) + 1), new Map());
    if (document.activeElement !== $('hubName')) $('hubName').value = item.label;
    $('hubMind').textContent = tally.size ? `${only ? '싣고 내리는 곳' : '맡은 곳'}: ${[...tally].map(([name, n]) => (n > 1 ? `${name} ${n}곳` : name)).join(', ')}` : '';
    const into = hubsNow().filter(({ routes }) => routes.some(({ to }) => to === yard)).map(({ garage }) => `${titleOf(garage)}에서 ${wordsOf(garage.sends[item.no])}`);
    $('hubInto').textContent = into.length ? `들어오는 물건: ${into.join(' / ')}` : '';
    // 보낼 곳. 골라둔 것이 있는 차고를 먼저 보여준다.
    const peer = (peers.find(({ garage }) => garage.no === sendTo) || peers.find(({ garage }) => item.sends?.[garage.no]) || peers[0])?.garage;
    $('sendGo').hidden = !peer || !boxes.length;
    if ($('sendGo').hidden) return;
    sendTo = peer.no;
    $('sendTo').replaceChildren(...peers.map(({ garage }) => new Option(`${titleOf(garage)}${item.sends?.[garage.no] ? ` (${wordsOf(item.sends[garage.no])})` : ''}`, garage.no, false, garage === peer)));
    // 여기서 모으거나, 창고에 있거나, 다른 차고에서 들어오는 물건
    const picked = item.sends?.[peer.no] || [];
    const here = new Set([...picked, ...works.map((work) => yieldsOf(work).item), ...Object.keys(ITEMS).filter((id) => boxes.some(({ bag }) => bag?.[id] > 0)), ...hubsNow().flatMap(({ routes }) => routes).filter(({ to }) => to === yard).map(({ item: id }) => id)]);
    const goods = Object.keys(ITEMS).filter((id) => here.has(id));
    $('sendText').textContent = goods.length ? `고른 물건은 ${(shipsIn(item) && '화물선이 저쪽 항구로') || (planesIn(item) && '비행기가 저쪽 공항으로') || (stallsIn(item) && '말이 등에 지고 저쪽 창고로') || '짐차가 저쪽 창고로'} ${stallsIn(item) ? '날라요' : '실어 보내요'}` : only ? '창고가 비어 있어요. 물건이 들어오면 고를 수 있어요' : '보낼 물건이 아직 없어요. 가까이에 창고나 일터를 지어요';
    listGoods('sendList', goods, (id) => picked.includes(id), (id, on) => {
      if (on) cutLoop(peer, item, id);
      setSend(item, peer, id, on);
      town.grow(game.months); // 바뀐 대로 바로 떠나게 한다.
      $('buildingText').textContent = stateOf(item);
      const { selectedOptions: [option] } = $('sendTo');
      option.textContent = `${titleOf(peer)}${item.sends?.[peer.no] ? ` (${wordsOf(item.sends[peer.no])})` : ''}`;
      save();
    });
  }
  // 건물 창에서 고르는 물건의 목록. has(물건): 골라져 있는지, change(물건, 골랐는지), more(물건): 이름 밑에 적을 것
  function listGoods(id, goods, has, change, more = () => '') {
    $(id).replaceChildren(...goods.map((each) => {
      const line = document.createElement('li');
      line.innerHTML = `<label><input type="checkbox">${svgOf(ITEMS[each].icon)}<span>${ITEMS[each].name}${more(each)}</span></label>`;
      const box = line.querySelector('input');
      box.checked = has(each);
      box.addEventListener('change', () => change(each, box.checked));
      return line;
    }));
  }
  // 창고에 넣을 물건. 고르면 그것만 저절로 들어오고, 하나도 안 고르면 가리지 않는다. 손으로 넣는 것은 언제나 된다.
  function showStow(item) {
    $('stow').hidden = !RECIPES[item.kind].keeps || Boolean(shipsIn(item) || planesIn(item) || item.off);
    if ($('stow').hidden) return;
    const { things } = town.boxOf(item);
    const coming = town.comingTo(item);
    const picked = new Set(item.only);
    const goods = Object.keys(ITEMS).filter((id) => picked.has(id) || (!isDish(id) && (coming.has(id) || things[id] > 0 || game.bag[id] > 0)));
    const word = () => { $('stowText').textContent = !goods.length ? '물건이 들어오기 시작하면 고를 수 있어요' : picked.size ? '고른 것만 저절로 들어와요. 손으로는 무엇이든 넣을 수 있어요' : '안 고르면 가리지 않고 다 받아요'; };
    word();
    listGoods('stowList', goods, (id) => picked.has(id), (id, on) => {
      if (on) picked.add(id);
      else picked.delete(id);
      delete item.only;
      if (picked.size) item.only = Object.keys(ITEMS).filter((each) => picked.has(each));
      town.grow(game.months);
      word();
      $('buildingText').textContent = stateOf(item);
      save();
    });
  }
  // 가게와 백화점의 진열장. 고른 것은 가까운 창고에서 꺼내 이웃에게 판다. 백화점은 창고에 있는 것이면 무엇이든 고를 수 있다.
  function showShelf(item) {
    $('shelf').hidden = !isStore(item);
    if ($('shelf').hidden) return;
    const { sells } = RECIPES[item.kind];
    const picked = new Set(shelfOf(item));
    const depots = town.depotsBy(item);
    const goods = Object.keys(ITEMS).filter((id) => (sells === true ? picked.has(id) || depots.some(({ bag }) => bag?.[id] > 0) : sells.includes(id)));
    $('shelfText').textContent = goods.length ? '고른 것만 창고에서 꺼내 팔아요' : '창고가 비어 있어요. 물건이 들어오면 고를 수 있어요';
    listGoods('shelfList', goods, (id) => picked.has(id), (id, on) => {
      if (on) picked.add(id);
      else picked.delete(id);
      item.shelf = Object.keys(ITEMS).filter((each) => picked.has(each));
      town.grow(game.months);
      item.bare = !shelfOf(item).some((each) => depots.some(({ bag }) => bag?.[each] > CITY.leave));
      $('buildingText').textContent = stateOf(item);
      save();
    }, (id) => `<small>${priceIn(id)}냥</small>`);
  }
  $('sendTo').addEventListener('change', () => {
    sendTo = Number($('sendTo').value);
    showCargo(opened);
  });
  // 화면에 그대로 끼워 넣는 글자라서 꺾쇠와 따옴표는 뺀다.
  $('hubName').addEventListener('input', () => {
    const name = $('hubName').value.replace(/[<>&"'`]/g, '').trim().slice(0, 10);
    delete opened.label;
    if (name) opened.label = name;
    else nameHub(opened);
    $('buildingName').textContent = titleOf(opened);
  });
  $('hubName').addEventListener('change', () => {
    $('hubName').value = opened.label;
    save();
  });
  // 나라의 모습을 바꾸는 칸
  function showLooks(item) {
    const soil = isPatch(item);
    const looks = soil ? soilsAt(item.up, item.home) : looksFor(item.kind, item.home);
    if (!soil && looks.length && !looks.includes(item.style || item.home)) looks.unshift(item.style || item.home); // 배우기 전에 지은 것은 지금 모습도 남겨둔다.
    $('buildingLook').hidden = looks.length < 2;
    $('buildingLookName').textContent = soil ? '심은 것' : '모습';
    if (looks.length < 2) return;
    if (soil) {
      $('buildingStyle').replaceChildren(...looks.map((name) => new Option(name, name, false, name === item.style)));
      return;
    }
    const names = looks.map((land) => titleOf({ ...item, style: '', home: land }));
    const same = new Set(names).size === 1; // 대장간처럼 어느 나라에서나 이름이 같은 것
    $('buildingStyle').replaceChildren(...looks.map((land, i) => new Option([land || '이름 없는 땅', ...(same ? [] : [names[i]])].join(' '), land, false, land === (item.style || item.home))));
  }
  $('buildingStyle').addEventListener('change', () => {
    const { value } = $('buildingStyle');
    const style = value === opened.home ? '' : value;
    if (isPatch(opened)) {
      // 갈아엎고 새로 심는다. 익은 것과 쌓아둔 것은 들 수 있는 만큼 챙긴다.
      const { item } = yieldsOf(opened);
      const n = Math.min((opened.crop || 0) + (opened.stock || 0), store.free(item));
      if (n) {
        store.put(item, n);
        pop(`${ITEMS[item].name} +${n}`, me.up);
        showBag();
      }
      plowPatch(Object.assign(opened, { stock: 0, part: 0 }));
    }
    homes.restyle(opened, style);
    // 되감기에서도 바꾼 모습으로 나온다.
    const told = game.log.find(({ k, no }) => k === 'home' && no === opened.no);
    if (told && style) told.style = style;
    else if (told) delete told.style;
    game.log.forEach((each) => { if (each.k === 'shift' && each.no === opened.no) delete each.style; });
    $('buildingName').textContent = titleOf(opened);
    $('buildingText').textContent = stateOf(opened);
    save();
  });
  function openBuilding(item) {
    opened = item;
    sending = '';
    showSwitch(item);
    showLode(item);
    showHerd(item);
    showCargo(item);
    showShelf(item);
    showStow(item);
    showLooks(item);
    const next = growthOf(item);
    const text = stateOf(item);
    const cost = canMove(item) && moveOf(item).needs;
    // 할 일이 허무는 것뿐이면 바로 물어본다.
    if (!next && !text && !cost) askRaze(item);
    else {
      const useful = ((item.torn || RECIPES[item.kind].group === 'home') && useOf(item)) || ['work', 'city'].includes(RECIPES[item.kind].group) && !(RECIPES[item.kind].pad && next) && useOf(item, true);
      $('buildingName').textContent = titleOf(item);
      $('buildingText').textContent = text;
      $('grow').hidden = !next;
      if (next) {
        const needs = Object.entries(next.needs).map(needOf);
        const lack = needs.some(({ have, n }) => have < n);
        $('growName').textContent = verbOfGrow(item);
        $('growGift').textContent = wordOf(next.gift, item);
        $('growNeeds').innerHTML = `${needsHtml(needs)}<span>${spanOf(item.kind, item.home, next)}</span>`;
        $('growGo').textContent = lack ? '재료가 모자라요' : next.go || '키우기';
        $('growGo').disabled = lack || Boolean(me.craft);
      }
      $('buildingMove').hidden = !cost;
      if (cost) {
        $('buildingMove').innerHTML = `옮기기<span class="needs">${needsHtml(Object.entries(cost).map(needOf))}</span>`;
        $('buildingMove').disabled = !pack.affords(cost) || Boolean(me.craft);
      }
      $('buildingAsk').hidden = Boolean(item.seat) && !oldsOf(item).length; // 모닥불은 허물 수 없고, 거기서 옛집을 한꺼번에 허문다.
      $('buildingAsk').textContent = item.seat ? '옛집 모두 허물기' : '허물기';
      $('buildingYes').hidden = true;
      $('buildingKeep').textContent = '닫기';
      $('buildingKeep').classList.remove('main');
      $('buildingUse').hidden = !useful;
      $('buildingUse').textContent = useful || '';
    }
    $('building').returnValue = '';
    $('building').showModal();
    // 스페이스를 잘못 눌러서 재료를 쓰거나 허무는 일이 없게 한다.
    ($('buildingUse').hidden ? $('buildingKeep') : $('buildingUse')).focus({ preventScroll: true });
  }
  // 허물 수 없는 까닭. 창고와 항구와 공항은 안을 다 비워야 하고, 돌려받을 재료와 문 앞에 쌓인 것을 모두 담을 자리가 있어야 한다. 그러지 않으면 아무 말 없이 사라진다. 없으면 ''
  function whyRaze(item) {
    if (Object.values(item.bag || {}).some((n) => n > 0)) return `안에 물건이 들어 있어서 허물 수 없어요. ${item.off ? '' : '가동을 끄고 '}모두 꺼낸 다음에 허물어요`;
    const lost = store.spill(backOf(item.seat ? oldsOf(item) : [item]), item.bag); // 모닥불에서는 둘레의 옛집을 한꺼번에 허문다.
    if (!lost.length) return '';
    const names = lost.map((id) => ITEMS[id].name).join(', ');
    return `${item.seat ? '옛집에서 나올' : '돌려받을'} ${names}${objectOf(names)} 담을 자리가 모자라서 아직 허물 수 없어요. 가방이나 가까운 창고를 비우고 와주세요`;
  }
  function askRaze(item) {
    const mates = town.matesIn(item);
    if (whyRaze(item)) {
      $('buildingText').textContent = whyRaze(item);
      $('buildingAsk').hidden = true;
      $('buildingKeep').focus({ preventScroll: true });
      return;
    }
    ['run', 'herd', 'cargo', 'shelf', 'stow'].forEach((id) => { $(id).hidden = true; });
    const [name, { called }] = [titleOf(item), RECIPES[item.kind]];
    $('buildingName').textContent = `${name === RECIPES[item.kind].name ? called : `${name}${objectOf(name)}`} 허물까요?`;
    const stays = town.campBy(item); // 맡은 마을이 가까우면 떠나지 않고 기다린다.
    $('buildingText').textContent = `${mates.length ? `${mates.length > 1 ? `이웃 ${mates.length}명이` : `${mates[0].folk.name}${subjectOf(mates[0].folk.name)}`} ${stays ? '모닥불 곁에서 새집을 기다려요' : '떠나요'}. ` : ''}${item.herd?.length ? `${stallsIn(item) ? '말' : '동물'}들은 들판으로 떠나요. ` : ''}재료의 절반을 돌려받아요.`;
    if (item.seat) {
      const olds = oldsOf(item);
      const homeless = olds.reduce((sum, each) => sum + town.matesIn(each).length, 0);
      $('buildingName').textContent = `옛집 ${olds.length}채를 모두 허물까요?`;
      $('buildingText').textContent = `${homeless ? `이웃 ${homeless}명은 모닥불 곁에서 새집을 기다려요. ` : ''}재료의 절반을 돌려받아요.`;
    }
    ['grow', 'buildingAsk', 'buildingMove', 'buildingUse'].forEach((id) => { $(id).hidden = true; });
    $('buildingYes').hidden = false;
    $('buildingKeep').textContent = '그대로 두기';
    $('buildingKeep').classList.add('main');
    $('buildingKeep').focus();
  }
  // 곁까지 걸어가서 다음 단계로 키운다.
  const DIG_VIEW = 32 * BODY;
  // 물러섰던 카메라를 되돌린다. 그사이 직접 키우거나 줄였으면 그대로 둔다.
  const lookBack = ({ id, step, near }) => { if (step && CANALS[id] && cam.goal === DIG_VIEW) cam.goal = near; };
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
      me.craft = { id: item.kind, step, item, time: 0, beat: 0, up: item.up.clone(), near: cam.goal };
      if (CANALS[item.kind]) cam.goal = Math.max(cam.goal, DIG_VIEW); // 물길이 나아가는 것까지 보이게 물러선다.
    });
  }

  /* 만들기 */
  // 아직 만들 수 없는 까닭: 설계도나 앞 단계나 일터가 없을 때, 이미 더 좋은 배가 있을 때
  function lockOf(id) {
    const { plan, after, at, first, base, on, land } = RECIPES[id];
    if (land && myWonder(id)) return isWonder(myWonder(id)) ? '다 지었어요. 세상에 하나뿐이에요' : `짓는 중이에요. 누르고 '보기'에서 이어 지어요`;
    if (land && !drawnFor(id)) return '무엇이 설 자리인지 아직 몰라요';
    if (plan && !game.plans[id]) return `${plan} 마을을 도우면 설계도를 줘요`;
    if (after && !game.tools[after]) return `먼저 ${RECIPES[after].called} 만들어요`;
    if (first && !game.tools[first]) return `먼저 ${RECIPES[first].called} 만들어요`;
    if (at && !workOf(at)) return `먼저 ${RECIPES[at].called} 지어요`;
    if (RECIPES[id].city > biggest()) return whyCity(RECIPES[id].city);
    if (RECIPES[id].trucks && !town.depots().length) return `먼저 ${RECIPES.depot.called} 지어요`;
    if (base && !worksNow().some(({ kind, tier = 0 }) => kind === base.kind && tier >= base.tier)) return `먼저 ${RECIPES[base.kind].called} ${titleOf(base)}까지 키워요`;
    if (on && !has(id)) return workOf(on) ? `${RECIPES[on].called} 누르고 '보기'에서 조립해요` : `먼저 ${RECIPES[on].called} 지어요`;
    if (on) return '가지고 있어요';
    if ((RECIPES[id].yields || RECIPES[id].keeps || RECIPES[id].stalls) && !homes.list.some(({ mine, built, kind }) => mine && built === 1 && RECIPES[kind].group === 'home')) return '먼저 내 집을 지어요';
    if (RECIPES[id].group === 'office') return whyOffice(landHere());
    if (!RIDES[id]) return '';
    if (id === 'galleon' && !has(id) && !shipPlanOf(game.villages).ready) return '세 나라 마을을 도우면 설계도를 줘요';
    const own = RIDES[game[slotOf(id)]?.kind];
    const mine = own?.rank || 0;
    if (mine > RIDES[id].rank) return `${own.name}${subjectOf(own.name)} 있어요`;
    const before = Object.keys(RIDES).find((name) => RIDES[name].path === RIDES[id].path && RIDES[name].rank === RIDES[id].rank - 1);
    return before && mine < RIDES[id].rank - 1 && !madeIt(before) ? `먼저 ${RECIPES[before].called} 만들어요` : '';
  }
  // 지금 이 자리에서 만들 수 없는 까닭
  function whyNot(id) {
    if (riding() || me.hop) return '땅에 내려서 만들 수 있어요';
    if (me.under) return '터널 밖에서 만들 수 있어요';
    if (me.craft) return '만드는 중이에요';
    const { at } = RECIPES[id];
    if (lockOf(id)) return lockOf(id);
    if (at && farFrom(placeFor(id)) > LIFE.work) return `${titleOf(placeFor(id))} 곁에서 만들 수 있어요`;
    if (isDish(id) && !store.free(id) && !store.fits(id, RECIPES[id].needs)) return '가방에 자리가 없어요';
    if (!RIDES[id]) return '';
    if (RIDES[id].path === 'land') return groundSpot(id) ? '' : '넓은 빈터에서 만들 수 있어요';
    if (RIDES[id].path === 'sky') return inflateSpot(id) ? '' : '넓은 빈터에서 만들 수 있어요';
    return launchSpot(id) ? '' : '바닷가에서 만들 수 있어요';
  }
  // 가진 탈것을 해체할 수 없는 까닭. 가지고 있지 않으면 null, 해체할 수 있으면 ''. 도구는 해체하지 않는다.
  function whyScrap(id) {
    if (!RIDES[id] || !has(id)) return null;
    if (me.craft || me.hop) return '하던 일을 마치고 할 수 있어요';
    if ((slotOf(id) === 'boat' && me.sailing) || (slotOf(id) === 'sky' && (me.flying || me.summon)) || me.mounted === id) return '내린 다음에 해체할 수 있어요';
    if (game[id]?.trip) return '배나 비행기에서 내린 다음에 해체할 수 있어요';
    const load = (slotOf(id) === 'boat' && game.hold) || (id === 'heli' && game.trunk) || (id === 'truck' && game.load) || {};
    return Object.values(load).some(Boolean) ? '짐칸부터 비워야 해요' : '';
  }
  // 재료의 절반을 돌려받는다.
  function scrap(id) {
    if (whyScrap(id) !== '') return;
    stopWork();
    Object.assign(me, { goal: null, eyed: null, target: null });
    const { name, called, needs } = RECIPES[id];
    const back = Object.fromEntries(Object.entries(halfOf(needs)).map(([item, n]) => [item, Math.min(n, store.free(item))]).filter(([, n]) => n));
    chips.burst({ up: game[slotOf(id)].up }, me.up, 'wood');
    game[slotOf(id)] = null;
    if (me.last === id) me.last = '';
    Object.entries(back).forEach(([item, n]) => store.put(item, n));
    scrapped.add(id);
    note('scrap', { id });
    tell(listOf(back) ? `${called} 해체해서 ${listOf(back)}를 돌려받았어요` : `${name}${objectOf(name)} 해체했어요`);
    showBag();
    save();
  }
  // 만드는 만큼(0~1) 탈것이 모습을 갖춘다.
  const buildRide = (id, k) => (RIDES[id].path === 'land' ? wheels : fleet).build(id, k);
  // 자동차를 만들 빈 땅
  const groundSpot = (id) => search(RIDES[id].wide + 0.6, 7, (up) => clearLand(up, RIDES[id].wide * 0.75) && apart(id, up));
  // there: 일터에서 만드는 것이면, 벌써 일하는 자리에 섰는지
  function startCraft(id, there = false) {
    if (there && whyNot(id)) tell(whyNot(id)); // 일터까지 걸어온 사이에 달라졌으면
    if (!pack.enough(id) || whyNot(id)) return;
    if (me.mounted) {
      dismount(() => startCraft(id));
      return;
    }
    stopWork();
    const place = placeFor(id);
    if (place && !there) {
      goToWork(place, () => startCraft(id, true));
      pack.close();
      return;
    }
    me.goal = null;
    me.craft = { id, time: 0, beat: 0, up: new THREE.Vector3(), old: RIDES[id] && game[slotOf(id)] };
    if (RIDES[id]) {
      me.craft.up.copy({ sky: inflateSpot, land: groundSpot, sea: launchSpot }[RIDES[id].path](id));
      // 앞쪽이 사람 반대쪽을 보게 놓는다. 배라면 바다 쪽이다. 자동차는 옆모습이 보이게 놓는다.
      const way = flatten(me.craft.up.clone().sub(me.up), me.craft.up);
      if (RIDES[id].path === 'land') way.applyAxisAngle(me.craft.up, 1.35);
      game[slotOf(id)] = { kind: id, up: me.craft.up.clone(), way };
      buildRide(id, 0);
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
      buildRide(made, 1);
      if (old) buildRide(old.kind, 1);
    }
    const { id, item, step, pair, hill, shift } = me.craft;
    if (me.craft.reap || me.craft.errand) {
      me.craft = null;
      return;
    }
    lookBack(me.craft);
    if (hill) mountains.peel(null, null);
    if (pair) homes.remove(pair);
    if (shift) {
      homes.sink(item, 0);
      homes.ghost(null);
    } else if (step) homes.raise(item, 0);
    else if (RECIPES[id].size) nature.uproot(item.node);
    else if (item) homes.remove(item);
    me.craft = null;
    pack.refresh();
  }
  // 건물을 다 지은 다음 무엇이 달라졌는지 알려준다. 같은 건물은 평생 한 번만 설명한다.
  function settled(item) {
    town.grow(game.months); // 새 건물까지 넣어 누가 어디서 일할지 바로 정한다.
    if (RECIPES[item.kind].land) {
      if (!isWonder(item)) teach('wonder', "재료를 더 모은 다음, 누르고 '보기'에서 이어 지어요");
      return;
    }
    if (shown.glad === clock) return; // 마을이 커지거나 이웃이 새집에 들어갔다는 말을 덮지 않는다.
    if (isStore(item)) teach('store', "이제 이웃이 장을 봐요. 가까운 창고에 있는 것을 팔고, 번 돈은 바로 들어와요. 무엇을 팔지는 '보기'에서 골라요");
    else if (hasDeck(item)) teach('deck', '문 앞에 서면 꼭대기 전망대에 오를 수 있어요');
    else if (RECIPES[item.kind].firm) teach('firm', '가까운 일터마다 일이 술술 풀려요. 더 높이 올릴수록 더 도와요');
    else if (['place', 'decor'].includes(RECIPES[item.kind].group) && !tipOf(item)) teach('cheer', '이웃이 신나서 재료를 더 모아요. 종류가 여러 가지일수록 더 신나요');
    else teach(`built ${item.kind} ${item.tier || 0}`, tipOf(item));
  }
  function tipOf(item) {
    const { group, keeps } = RECIPES[item.kind];
    const [name, yields, step] = [titleOf(item), yieldsOf(item), stepOf(item)];
    if (isOffice(item)) return step ? '' : `이제 ${item.home}에서는 무엇이든 더 빨리 지어요. 이야기를 들어줄수록 더 크게 키워요`;
    const worker = town.crewOf(item)?.folk.name;
    if (RECIPES[item.kind].pad) {
      if (item.tier) return ['이제 엔진을 달아요', '이제 날개만 달면 돼요'][item.tier - 1];
      if (heli()) return padsNow().length > 1 ? '이제 헬기장이 있는 마을끼리 창고를 함께 써요' : '이제 여기로 헬리콥터를 부를 수 있어요';
      return '이제 이 위에서 헬리콥터를 조립해요';
    }
    if (item.seat) return ''; // 광장은 이름과 모습으로 보인다.
    if (shipsIn(item)) return step ? '' : harbors.portOf(item)?.peers.length ? "이제 항구끼리 배가 오가요. 누르고 '보기'에서 타고 가거나 짐과 차를 보내요" : '바다가 이어진 다른 고장에도 항구를 지으면 배가 오가요';
    if (planesIn(item)) return step ? '' : peersOf(item).length ? "이제 비행기가 오가요. 누르고 '보기'에서 타고 가거나 짐과 차를 보내요" : '다른 고장에도 비행장을 지으면 비행기가 오가요';
    if (trucksIn(item)) return step ? '' : '다른 차고까지 차도로 이으면 짐차가 물건을 실어 날라요';
    if (RECIPES[item.kind].rail) return step ? '' : '다른 역까지 기찻길로 잇고 기관차를 들이면 기차가 다녀요';
    if (RECIPES[item.kind].bus) return step ? '' : '다른 정류장까지 차도로 잇고 버스를 들이면, 이웃이 먼 일터까지 타고 다녀요';
    if (stallsIn(item)) return step ? `이제 말을 ${stallsIn(item)}마리까지 둘 수 있어요` : '말을 데려와서 넣어요. 다른 창고 곁에도 마구간을 지으면 짐을 지고 오가요';
    if (pensOf(item)) return step ? `이제 동물을 ${pensOf(item)}마리까지 기를 수 있어요` : '이제 소나 돼지를 밧줄로 묶어서 데려와요';
    if (isPatch(item)) return step ? '' : '철이 되면 저절로 심고 자라요. 비가 오거나 우물이 가까우면 더 많이 열려요';
    if (RECIPES[item.kind].cooks) return '출출하면 언제든 와요. 가방과 가까운 창고에 있는 것으로 요리해요';
    if (item.kind === 'bell') return '종소리가 멀리 퍼져요. 이웃이 두 배 빨리 이사 와요';
    if (item.kind === 'lion') return '옥 사자가 마을을 지켜요. 가까운 일터가 재료를 더 모아요';
    if (RECIPES[item.kind].power) return item.fuel > 0 ? `발전소가 돌아가요. 가까운 일터가 모두 ${timesOf(burnsOf(item).boost)}로 모아요` : `창고에 ${ITEMS[burnsOf(item).item].name}${objectOf(ITEMS[burnsOf(item).item].name)} 넣어두면 발전소가 돌아가요`;
    if (item.ore && step) return `이제 ${ITEMS[item.ore].name}${objectOf(ITEMS[item.ore].name)} ${timesOf(step.yields.plus)}로 캐고 ${yields.keep}개까지 쌓아둬요`;
    if (step?.quick) return `이제 가까운 일터가 재료를 ${timesOf(step.quick)}로 모아요${(worker && `. ${worker}${subjectOf(worker)} 벽돌을 만들어요`) || (yields && '. 벽돌을 만들 이웃이 필요해요') || ''}`;
    if (step && (yields || keeps)) return ''; // 좋아지는 점은 키우기 전에 창에서 보여줬다.
    if (step && town.vacancy()) return '자리가 났으니 곧 이웃이 이사 올 거예요';
    if (step) return town.around(item) ? '이제 이 집에 이웃이 더 살 수 있어요' : '가까이에 일터가 있으면 이웃이 더 이사 와요';
    if (yields?.alone) return '이제 물이 저절로 고여요. 목마를 일이 없겠어요';
    if (yields?.uses) return item.short ? `${ITEMS[item.short].name}${subjectOf(ITEMS[item.short].name)} 있어야 ${ITEMS[yields.item].name}${objectOf(ITEMS[yields.item].name)} 만들어요. 가까운 창고나 일터에서 저절로 가져다 써요` : `가까운 창고와 일터에서 재료를 가져다 ${ITEMS[yields.item].name}${objectOf(ITEMS[yields.item].name)} 만들어요`;
    if (yields?.self) return `한 달에 ${ITEMS[yields.item].name} ${Math.round(town.rateOf(item))}개쯤 올라와요. 이웃이 있으면 더 많이 모여요`;
    if (group === 'work' && leftAt(item.kind)) return `이제 ${name} 곁에서 쇠도구를 만들 수 있어요`;
    if (keeps) return '가까운 일터에서 모은 재료가 이제 여기로 와요';
    if (worker) return `${worker}${subjectOf(worker)} ${name}에서 일하기 시작했어요`;
    if (town.vacancy()) return '살 집과 일터가 있으니 곧 이웃이 이사 올 거예요';
    return yields ? '일할 사람이 필요해요. 가까이에 집을 한 채 더 지으면 이웃이 이사 와요' : '';
  }
  // 날개까지 달았으면 헬기장은 비고, 타고 다니는 헬리콥터가 생긴다. 열기구가 있었으면 대신한다.
  function takeOver(pad) {
    homes.grown(pad, 0);
    game.sky = { kind: 'heli', up: pad.up.clone(), way: pad.way.clone() };
    fleet.build('heli', 1);
    note('tool', { id: 'heli', no: pad.no });
    me.fresh = 'sky';
    teach('made heli', '헬리콥터를 완성했어요! 헬기장에서 타고, 다른 헬기장까지 날아가서 내려요');
  }
  // 강철로 만드는 큰 기계(자동차, 포크레인, 화물차, 길 까는 차, 헬리콥터)를 완성했다. 천천히 돌아가며 보여준다.
  function unwrap(id) {
    const { up } = game[slotOf(id)];
    const { wide, tall = 2.4 } = RIDES[id];
    ['spark', 'leaf', 'spark'].forEach((kind) => chips.burst({ up }, me.up, kind));
    if (!reducedMotion && cam.away < LIFE.reach) cam.show = { peak: { up, wide: wide * 1.8, k: 1, top: { high: tall } }, time: 0, meet: LIFE.unwrap, spin: 1.9 };
  }
  // 나라의 명소를 다 지었거나, 나눠 짓는 명소를 한 단계 더 지었다. 잠깐 물러나서 한눈에 보여준다.
  function unveil(item) {
    const { done, stages, moves } = WONDERS[item.kind];
    if (!stages && !isWonder(item)) return;
    const whole = isWonder(item);
    if (whole) ['spark', 'leaf', 'spark'].forEach((kind) => chips.burst({ up: item.up }, me.up, kind));
    sound.cheer(true);
    const village = wisherOf(item.kind);
    const { build, ready } = village ? askOf(village) : {};
    const title = whole ? `${RECIPES[item.kind].name} 완성` : stepOf(item).done;
    if (build === item.kind && ready) takeOn(village, { title, done: whole ? done : '' }); // 바라던 명소를 다 지었으면 마을을 맡는다.
    else if (whole) shown.news = { title, text: done };
    const { size, tall } = shapeOf(item);
    // 땅의 모양이 바뀌는 것은 물길 전체를 보여준다.
    const lane = CANALS[item.kind] || (GRANDS[item.kind]?.gates && whole) ? canals.laneBy(item.kind) : null;
    const { up, wide } = (moves && wall.span(item.tier)) || (lane && { up: lane.spot(new THREE.Vector3(), lane.length / 2), wide: lane.length * 0.62 }) || { up: item.up, wide: size };
    if (!reducedMotion && cam.away < LIFE.reach) cam.show = { peak: { up, wide, k: 1, top: { high: tall } }, time: 0 };
  }
  function craft(seconds) {
    if (!me.craft) return;
    if (me.craft.reap) {
      reap(seconds);
      return;
    }
    if (me.craft.errand) {
      doErrand(seconds);
      return;
    }
    const { id, up, time, item, step: growth, job, pair, hill, shift, grow: side } = me.craft; // growth: 건물을 키우는 중이면 그 단계(GROWS), job: 터널처럼 할 때마다 다른 재료와 시간, pair: 터널의 반대쪽 문, hill: 깎는 산, shift: 옮기는 자리
    const { group, name, called, size, at } = RECIPES[id];
    const { needs, months, seconds: usual } = growth || job || RECIPES[id];
    const faster = (me.craft.faster ??= paceIn(id, countryAt(up || me.up))); // 관저가 있는 나라에서는 짓는 모습도 그만큼 빨리 지나간다.
    const whole = usual * faster;
    const step = Math.min(seconds, whole - time);
    const before = me.craft.beat;
    me.craft.time += step;
    me.craft.beat = (before + seconds / LIFE.swing) % 1;
    game.months += ((months * step) / usual) * hasteNow();
    face(flatten(wish.copy(up), me.up), seconds);
    if (before < 0.6 && me.craft.beat >= 0.6) {
      beside(probe, me.up, me.forward, 0, BODY * 0.7);
      if (at || RECIPES[id].pad || group === 'food') chips.burst({ up }, me.up, 'spark');
      else chips.burst({ up: heightAt(probe) ? probe : me.up }, me.up, (hill && me.craft.time / whole < HEAT && 'spark') || (job && !shift && 'stone') || 'wood');
      if (job && !shift && me.craft.time / whole > HEAT) chips.burst({ up }, me.up, 'dust');
      sound.play((group === 'food' && 'sizzle') || ((at || RECIPES[id].pad) && 'anvil') || (((job && !shift) || group === 'wonder') && 'stone') || (size && 'soil') || 'hammer', { gap: group === 'food' ? 1 : 0 });
    }
    if (RIDES[id]) buildRide(id, me.craft.time / whole);
    else if (hill) peel(hill, me.craft.time / whole, time / whole, up);
    else if (shift) homes.sink(item, me.craft.time / whole);
    else if (growth) {
      homes.raise(item, ease(0, 1, me.craft.time / whole));
      if (CANALS[id] && canals.dig(id, me.craft.time / whole)) dryOff();
    }
    else if (item && !size) homes.build(item, me.craft.time < whole ? ease(0, 1, me.craft.time / whole) : 1);
    if (pair) homes.build(pair, Math.min(item.built, 0.99));
    if (me.craft.time < whole) return;
    if (job) {
      Object.entries(needs).forEach(([need, n]) => store.take(need, n));
      const done = me.craft;
      me.craft = null;
      const words = ((hill && doneLevel) || (shift && doneShift) || doneBore)(done);
      showBag();
      if (words) tell(words);
      if (!shift) sound.play('crumble');
      sound.cheer();
      save();
      return;
    }
    Object.entries(needs).forEach(([need, n]) => store.take(need, n));
    if (RIDES[id]) {
      if (RIDES[id].path === 'sea') {
        fleet.splash(game.boat.up, game.boat.way);
        sound.play('splash', { up: game.boat.up });
      }
      if (RIDES[id].hold) teach('hold', `${RIDES[id].name}에 짐칸 ${RIDES[id].hold}칸이 있어요. ${id === 'truck' ? '차고에 넣으면 창고의 짐을 바로 실어요' : '배 곁에서 열어요'}`);
      if (RIDES[id].path === 'land') {
        me.last = id;
      } else me.fresh = slotOf(id);
    } else if (size) game.trees.push({ node: item.node, born: game.months, no: item.no });
    else if (group === 'tool') {
      game.tools[id] = true;
      me.show = { id, left: 1.1 };
      teach(`made ${id}`, TOOL_WORDS[id]);
    } else if (group === 'food') {
      store.put(id, 1);
      me.plate = { id, up: me.up.clone() }; // 단추로 바로 먹을 수 있게
    }
    if (growth) {
      homes.grown(item, (item.tier || 0) + 1);
      if (HOME_SIZE[id].moves) clearPlot(item); // 터를 비워두기 전에 지은 것이 새 관문에 걸리면 비켜 세운다.
      note('grow', { no: item.no, kind: id, land: item.home, tier: item.tier }, me.up);
    }
    if (size) note('tree', { no: item.no, kind: id, up: short(item.node.up) }, me.up);
    else if (item && !growth) note('home', { no: item.no, kind: id, up: item.up.toArray(), way: item.way.toArray(), land: item.home, ...(item.ore && { ore: item.ore }), ...(item.field && { field: item.field }), ...(item.style && { style: item.style }) }, me.up);
    else if (!item && group !== 'food') note('tool', { id }, me.up);
    if (item && !size) nameHub(item);
    lookBack(me.craft);
    me.craft = null;
    walker.carry(game.tools);
    if (!RECIPES[id].chain) pop((size && `${called} 심었어요`) || (growth && (growth.done || (!growth.name && '한 층 올렸어요'))) || `${item && !size ? titleOf(item) : name} 완성`, me.up);
    // 담장 한 칸이나 나무 한 그루는 조용히, 나머지는 그 고장의 악기로 축하한다. 강철로 만든 큰 기계는 더 크게 축하한다.
    const flies = growth && RECIPES[id].pad && !nextOf(item); // 헬리콥터의 날개까지 달았는지
    const machine = RIDES[id]?.path === 'land' ? id : flies && 'heli';
    if (size || group === 'food' || RECIPES[id].chain) sound.play(RECIPES[id].chain ? 'door' : 'gain');
    else if (!(growth && RECIPES[id].land)) sound.cheer(Boolean(machine));
    showBag();
    if (flies) takeOver(item);
    else if (item && !size) settled(item);
    if (growth && RECIPES[id].land) unveil(item);
    if (machine) unwrap(machine);
    // 마을이 없는 나라는 명소의 터를 닦으면 그 나라의 것을 배운다.
    if (!growth && RECIPES[id].land && storyIn(item.home) === id && !villagesIn(item.home).length) tell(`터 닦는 걸 구경하던 ${item.home} 사람들이 집 짓는 법과 옷, 요리를 알려줬어요`);
    save();
    if (RECIPES[id].chain) extend(item, side);
  }

  /* 채집 */
  const HOWS = { tame: '길들이기', rope: '데려가기', hunt: '사냥하기' };
  const NO_STALL = '타는 말이 곁에 있어요. 마구간에 자리가 나면 말을 더 길들일 수 있어요';
  // 들판의 동물에게 지금 할 수 있는 일들
  const waysWith = (node) => (node?.beast !== true || node.sacred ? [] : [...(game.tools.saddle && node.kind === 'horse' && canTame() ? ['tame'] : []), ...(game.tools.rope ? ['rope'] : []), ...(game.tools.knife ? ['hunt'] : [])]);
  // how: 동물에게 할 일. HOWS의 이름이고, 동물이 아니면 없다.
  function startWork(node, how = '') {
    const { item, must } = gatherOf(node, how);
    if (node.sacred) {
      tell('이 고장에서는 소를 신성하게 여겨서 잡거나 데려가지 않아요');
      return;
    }
    if (how !== 'rope' && must && !game.tools[must]) {
      tell(MUST[must]);
      return;
    }
    if (how === 'rope' && !canTie()) return;
    if (how === 'tame' && !canTame()) {
      tell(NO_STALL);
      return;
    }
    // 사냥하거나 묶는 것은 말을 탄 채로 하고, 나머지는 내려서 한다.
    if (me.mounted && (!node.beast || how === 'tame' || me.mounted !== 'horse')) {
      dismount(() => { me.goal = { up: node.up, node, how }; });
      return;
    }
    if (item && how !== 'rope' && store.free(item) < 1) {
      tell('가방에 자리가 없어요. 물건을 만들거나 버리면 자리가 나요');
      return;
    }
    if (me.fall) finishFall();
    me.eyed = null;
    me.work = { node, how, hits: how === 'hunt' ? node.hits || 0 : 0, beat: 0, wobble: 0 };
    keeperOf(node).pick(node);
  }
  function stopWork() {
    me.dig = null;
    if (!me.work) return;
    keeperOf(me.work.node).drop(me.work.node);
    me.work = null;
  }
  function finishFall() {
    keeperOf(me.fall.node).drop(me.fall.node);
    if (me.fall.node.planted) nature.uproot(me.fall.node);
    me.fall = null;
  }
  const STRIKES = { wood: 'chop', stone: 'stone', iron: 'iron', water: 'water', hide: 'hide', clam: 'soil' }; // 얻는 것마다 때리는 소리
  function work(seconds) {
    const { work: job } = me;
    if (!job) return;
    const { node, how } = job;
    const { item, name, amount, endless, meat, tool, quick, best, swift, more: most, finest, fast, rich, hits: slow } = gatherOf(node, how);
    // 가장 좋은 도구에 맞춰 휘두르는 횟수와 더 얻는 개수
    const [hits, more] = (how === 'rope' && [RANCH.hits, 0]) || (game.tools[finest] && [fast, rich]) || (game.tools[best] && [swift, most]) || (game.tools[tool] && [quick, 1]) || [slow, 0];
    face(flatten(wish.copy(node.up), me.up), seconds);
    const before = job.beat;
    job.beat += seconds / LIFE.swing;
    job.wobble *= Math.exp(-7 * seconds);
    game.months += seconds / LIFE.monthSeconds;
    if (before < 0.6 && job.beat >= 0.6) {
      job.hits += 1;
      job.wobble = 1;
      if (item && how !== 'rope') chips.burst(node, me.up, item);
      sound.play((how === 'rope' && 'flap') || (how === 'tame' && 'soil') || STRIKES[item], { up: node.up });
      // 순한 동물은 처음 맞으면 달아난다. 쫓아가서 마저 잡는다.
      if (how === 'hunt' && beasts.strike(node, me.up)) {
        node.hits = job.hits;
        me.work = null;
        sound.play(node.kind, { up: node.up });
        Object.assign(me, { goal: { up: node.up, node, how }, stuck: 0 });
        teach('bolt', `${node.breed}${subjectOf(node.breed)} 놀라서 달아나요. 조금만 쫓아가면 돼요`);
        return;
      }
    }
    axis.crossVectors(node.up, me.forward).normalize(); // 때린 쪽 반대로 기운다.
    keeperOf(node).bend(node, axis, Math.sin(job.beat * 26) * 0.09 * job.wobble, 1 - (['rock', 'iron'].includes(node.kind) ? 0.45 * (job.hits / hits) : 0));
    if (job.beat < 1) return;
    job.beat -= 1;
    if (job.hits < hits) return;
    if (how === 'rope') {
      tieUp(node);
      return;
    }
    if (how === 'tame') {
      tame(node);
      return;
    }
    const crag = node.kind === 'crag';
    const plenty = Math.round((amount[0] + Math.round(scatter(node.id + 0.77) * (amount[1] - amount[0])) + more) * (perked('gather') ? 1 + PERKS.gather.more : 1));
    const got = Math.min(plenty, store.free(item), crag ? Math.min(Math.floor(lodes.leftAt('quarry', node.name)), STACK - (game.bag.stone % STACK)) : Infinity); // 돌산은 한 칸에 꼭 맞게 캔다.
    store.put(item, got);
    if (crag) {
      lodes.dig(node.name, got);
      handDug = node.name;
    }
    const seed = item === 'wood' && scatter(node.id + 0.31) < 0.6 && store.free('seed') > 0;
    if (seed) store.put('seed', 1);
    const flesh = how === 'hunt' ? Math.min(meat, store.free('meat')) : 0;
    if (flesh) store.put('meat', flesh);
    const shell = node.kind === 'clam' && pickOne(node.ground.fish, Math.random());
    pop(`${shell || name} +${got}${seed ? ', 씨앗 +1' : ''}${flesh ? `, 고기 +${flesh}` : ''}`, node.up);
    sound.play('gain', { late: 0.05 });
    if (item === 'wood') sound.play('crack', { up: node.up });
    if (['rock', 'iron', 'crag'].includes(node.kind)) sound.play('crumble', { up: node.up, loud: crag ? 0.4 : 0.6, pitch: 1.2 });
    me.work = null;
    if (!endless) {
      keeperOf(node).remove(node);
      if (node.beast) note('hunt', { id: node.kind, name: node.breed });
      else if (node.planted) note('fell', { no: game.trees.find((tree) => tree.node === node)?.no });
      else note('cut', { id: node.id });
      game.trees = game.trees.filter((tree) => tree.node !== node);
      me.fall = { node, axis: axis.clone(), time: 0 };
    } else if (node.kind === 'crag') mineOn(node);
    else if (shell) gotClam(node, shell);
    else if (game.bag[item] % STACK && store.free(item)) startWork(node); // 물은 한 칸이 찰 때까지 계속 뜬다.
    showBag();
    save();
  }
  /* 돌산 캐기. 바위를 하나씩 골라 없애는 대신 산을 통째로 캔다. 캔 만큼 산이 파이고(thinStands), 한 칸이 찰 때까지 이어서 캔다. */
  const cragNode = (m, up, stand) => ({ kind: 'crag', name: m.crag, m, up, stand, size: BODY, id: game.dug[m.crag] || 0 });
  // 내 앞이나 산 쪽으로 손이 닿는 바위벽. 없으면 null
  function cragHere(toward = me.forward) {
    const m = mountains.crags.find(({ k, up, wide }) => k && farFrom({ up }) < (wide * k + CRAG.hand) * BODY);
    if (!m || !lodes.has('quarry', m.crag)) return null;
    const low = Math.max(mountains.riseOf(m, me.up), 0);
    for (const way of [toward, flatten(new THREE.Vector3().subVectors(m.up, me.up), me.up)]) {
      for (let far = 0.5; far <= CRAG.hand; far += 0.25) if (mountains.riseOf(m, beside(probe, me.up, way, 0, far * BODY)) - low > Math.max(0.4, far * 0.7)) return cragNode(m, probe.clone(), me.up.clone());
    }
    return null;
  }
  // 누른 돌산에서 그쪽 발치에 드러난 바위벽. stand: 그 앞에 서는 자리. 캘 것이 없거나 벌써 산 위에 올라와 있으면 null
  function rockFace(press) {
    const m = mountains.at(press)?.m;
    if (!m?.crag || !lodes.has('quarry', m.crag) || mountains.riseOf(m, me.up) > 1) return null;
    const out = flatten(new THREE.Vector3().subVectors(press.distanceTo(m.up) * RADIUS < BODY ? me.up : press, m.up), m.up);
    const riseBy = (turn, far) => mountains.riseOf(m, beside(probe, m.up, out, turn, far * BODY));
    for (const turn of [0, 0.2, -0.2, 0.45, -0.45, 0.8, -0.8]) {
      for (let far = m.wide * m.k + 0.4; far > 0.6; far -= 0.2) {
        const low = riseBy(turn, far);
        if (!heightAt(probe)) continue;
        if (low > 1.2) break; // 완만하게 이어진 비탈
        if (riseBy(turn, far - 0.6) - low > 0.55) return cragNode(m, beside(new THREE.Vector3(), m.up, out, turn, (far - 0.5) * BODY), beside(new THREE.Vector3(), m.up, out, turn, (far + 0.15) * BODY));
      }
    }
    return null;
  }
  // 바위벽 앞에 서 있으면 바로 캐고, 아니면 걸어가서 캔다.
  function mineCrag(node) {
    if (me.mounted) {
      dismount(() => mineCrag(node));
      return;
    }
    const toward = () => flatten(new THREE.Vector3().subVectors(node.up, me.up), me.up);
    if (farFrom(node) < CRAG.hand * BODY) {
      me.goal = null;
      teach('crag', '돌산은 산이 통째로 돌이에요. 캐는 만큼 산이 파여요');
      startWork(cragHere(toward()) || node);
      return;
    }
    const then = () => { if (farFrom(node) < 2.4 * BODY) startWork(cragHere(toward()) || node); };
    Object.assign(me, { goal: { up: node.stand.clone(), node: null, then }, stuck: 0 });
  }
  // 한 번 캐냈으면 이어서 캔다. 그새 벽이 물러났으면 따라 들어간다.
  function mineOn({ name, m, up }) {
    if (!lodes.has('quarry', name)) {
      thinStands();
      tell(FIELDS.stone.empty);
      return;
    }
    if (!(game.bag.stone % STACK) || !store.free('stone')) return;
    thinStands();
    const next = cragHere(flatten(new THREE.Vector3().subVectors(up, me.up), me.up));
    if (next) {
      startWork(next);
      return;
    }
    const face = m.k && rockFace(beside(new THREE.Vector3(), m.up, flatten(new THREE.Vector3().subVectors(me.up, m.up), m.up), 0, 2 * BODY));
    if (face) mineCrag(face);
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
      if (!stony) {
        chips.burst(node, me.up, node.beast ? 'hide' : 'leaf');
        sound.play(node.beast ? 'hide' : 'thud', { up: node.up });
      }
    }
    if (me.fall.time > 1.5) finishFall();
  }
  // 손이 닿을 만한 것 중에 앞에 있는 것을 먼저 고른다.
  const boatNode = { kind: 'boat', up: null, size: BODY };
  const skyNode = { kind: 'sky', up: null, size: BODY };
  const digNode = { kind: 'dig', up: null, size: BODY }; // 포크레인으로 둘레를 싹 미는 것
  const verbOf = (node) => ({ boat: `${rideOf()?.name} 타기`, sky: `${RIDES[game.sky?.kind]?.name} 타기`, folk: '이야기하기', mate: '이야기하기', steed: `${mountName(node.ride)} 타기`, dig: '싹 밀기', summit: '깃발 꽂기', wall: me.atop ? '성벽에서 내려가기' : '성벽에 오르기', gate: '터널 지나가기', leashed: node.beast && `${node.beast.breed} 풀어주기`, guest: GUEST_VERBS[node.guest], work: node.place && (useOf(node.place) || ' ') }[node.kind] || (node.beast && (me.goal?.how || waysWith(node)[0] === 'tame' ? `${node.breed} ${HOWS[me.goal?.how || 'tame']}` : ' ')) || gatherOf(node).verb);
  function findTarget() {
    if (me.fit) return;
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
      if (!riding() && !me.hop && distance < RIDES[game.sky.kind].board * BODY && (!heli() || onPad())) {
        if (score < least) [best, least] = [skyNode, score];
      } else if (me.fresh === 'sky') me.fresh = '';
    }
    if (!riding()) villages.list.forEach(({ node }) => {
      const score = node.up.distanceTo(me.up) * RADIUS - BODY * 2.2;
      if (score < BODY && score < least) [best, least] = [node, score];
    });
    if (!riding()) nature.around(me.up, BODY * 3.2, (node, distance) => {
      if (node.kind === 'mountain' || node.kind === 'house' || node.wood || (node.planted && !node.grown) || (digs() && plowable(node))) return;
      push.subVectors(node.up, me.up).normalize();
      const score = distance - girth(node) - push.dot(me.forward) * BODY * 0.8;
      if (score < least) [best, least] = [node, score];
    });
    if (!riding() && !me.craft && !me.under && !me.work && !me.goal) {
      const rock = cragHere();
      if (rock && farFrom(rock) < least) [best, least] = [rock, farFrom(rock)];
    }
    if (!best && !riding() && !me.craft && !me.under && !me.work && !me.goal) best = clamHere();
    // 만들 것이나 챙길 것이 있는 일터
    if (!riding() && !me.craft) [...worksNow(), ...doorsNow(), ...chance.torn()].forEach((place) => {
      const room = farFrom(place) - HOME_SIZE[place.kind].size * BODY;
      if (room > BODY * (pensOf(place) || stallsIn(place) ? RANCH.reach : 1.6) || !useOf(place)) return;
      push.subVectors(place.up, me.up).normalize();
      const score = room - push.dot(me.forward) * BODY * 0.8;
      if (score < least) [best, least] = [nodeOfWork(place), score];
    });
    // 뜻밖에 만난 것: 상인의 좌판, 등불을 든 사람, 땅에 적힌 X, 떨어진 자루
    if (!riding() && !me.craft && !me.under && !meet.at()) chance.guests().forEach((node) => {
      push.subVectors(node.up, me.up).normalize();
      const room = farFrom(node) - node.size;
      const score = room - push.dot(me.forward) * BODY * 0.8 - 0.4 * BODY;
      if (room < 1.5 * BODY && score < least) [best, least] = [node, score];
    });
    // 터널의 문. 타고 있어도 그대로 지나간다.
    if (!riding() && !me.craft && !me.under) tunnels.list.forEach(({ doors }) => doors.forEach((door) => {
      push.subVectors(door.up, me.up).normalize();
      const score = farFrom(door) - 2 * BODY - push.dot(me.forward) * BODY * 0.8;
      if (score < BODY && score < least) [best, least] = [Object.assign(gateNode, { up: door.up, door }), score];
    }));
    // 들판의 동물은 따로 고른다. 동물이 곁에 와도 나무를 베던 단추가 바뀌지 않고, 말을 길들이는 것만 다른 할 일과 견준다. 할 수 있는 일이 없으면 고르지 않는다.
    let prey = null;
    let near = Infinity;
    if (!riding()) beasts.list.forEach((node) => {
      const distance = node.up.distanceTo(me.up) * RADIUS;
      if (node.gone || distance > BODY * (me.mounted === 'horse' ? 5 : 3.6) || !waysWith(node).length) return;
      push.subVectors(node.up, me.up).normalize();
      const score = distance - girth(node) - push.dot(me.forward) * BODY * 0.8;
      if (score < near) [prey, near] = [node, score];
    });
    if (near < least && waysWith(prey).includes('tame')) best = prey;
    // 밤에는 집에서 잔다. 곁에 다른 할 일이 없거나 그 집을 눌렀을 때만 고른다.
    const bed = !me.goal && bedHere();
    if (bed && (!best || bed === me.looked?.item)) best = nodeOfWork(bed);
    // 이웃은 곁에 다른 할 일이 없을 때만 고른다. 직접 누르면 언제든 말을 건다.
    if (!best && !riding() && !me.craft) best = town.folks().find((node) => farFrom(node) < BODY * 1.8) || null;
    if (!me.craft && !me.hop) best = summitHere() || best;
    if (!me.craft && !me.hop && (me.atop || (stairHere() !== null && wall.courseBy(me.up).far - 1.8 < least / BODY))) best = Object.assign(wallNode, { up: me.up });
    if (!best && digs() && !me.under) {
      let any = false;
      nature.around(me.up, digs() * BODY, (node) => { any ||= plowable(node); });
      if (any) best = Object.assign(digNode, { up: me.up });
    }
    if (me.eyed && (me.eyed.gone || riding() || farFrom(me.eyed) > LIFE.plan)) me.eyed = null;
    me.target = me.plan || me.pave || me.fish || me.eat || me.sleep || me.lookout ? null : me.work?.node || me.goal?.node || me.landing?.goal?.node || me.eyed || best;
    me.prey = me.plan || me.pave || me.fish || me.eat || me.sleep || me.lookout || riding() || me.atop ? null : (me.target?.beast === true && me.target) || prey;
    me.ways = waysWith(me.prey);
    const verbNow = me.target && cam.away < LIFE.reach ? verbOf(me.target) : '';
    if (me.sailing) me.shore = Boolean(shoreSpot());
    const planting = me.plan && RECIPES[me.plan.id].size;
    const doing = me.plan && ((planting && ['심으러', '여기에 심기']) || (RECIPES[me.plan.id].bore && ['뚫으러', '여기에 뚫기']) || (RECIPES[me.plan.id].level && ['깎으러', '이 산 깎기']) || (me.plan.moving && ['옮기러', '여기로 옮기기']) || ['지으러', '여기에 짓기']);
    const verb = (me.plan && (me.goal ? `${doing[0]} 가는 중` : doing[1])) || (me.pave && (me.pave.lift ? '그만 걷어내기' : '그만 깔기')) || (me.lookout && '내려가기') || (me.fish && ({ bite: '지금이에요!', fight: '힘껏 당기기' }[me.fish.stage] || '낚아채기')) || ((me.hop || me.flag || me.dig || me.dance || me.eat) && ' ') || (me.sailing && (me.shore ? '내리기' : ' ')) || (me.flying && ((!me.landing && ((me.landSpot && '내리기') || (heli() && !me.goal?.land && openPads().length && '가까운 헬기장으로'))) || ' ')) || (me.work || me.craft ? '그만하기' : verbNow);
    if (verb !== shown.verb) {
      shown.verb = verb;
      $('act').hidden = !verb.trim();
      $('verb').textContent = verb;
    }
    $('act').disabled = Boolean(me.plan && (me.plan.why || me.plan.wait || me.goal));
  }
  function act() {
    if (me.lookout) {
      leaveDeck();
      return;
    }
    if (me.fish) {
      strike();
      return;
    }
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
    if (me.hop || me.flag || me.dig || me.dance || me.eat || me.sleep) return;
    if (me.sailing) {
      const spot = shoreSpot();
      me.goal = null;
      if (spot) goAshore(spot);
      return;
    }
    if (me.flying) {
      if (me.landing) return;
      me.goal = null;
      if (heli() && openPads().length && !landingSpot()) flyToPad(nearestOf(openPads()));
      else startLanding();
      return;
    }
    if (!me.target) return;
    if (me.target.kind === 'leashed') {
      untie(me.target.beast);
      return;
    }
    if (me.target.kind === 'dig') {
      startDig();
      return;
    }
    if (me.target.kind === 'gate') {
      passTunnel(me.target.door);
      return;
    }
    if (me.target.kind === 'wall') {
      if (me.atop) leaveWall();
      else climbWall();
      return;
    }
    if (me.target.kind === 'guest') {
      Object.assign(me, { goal: goalTo(me.target), stuck: 0 });
      return;
    }
    if (me.target.beast) {
      approach('tame');
      return;
    }
    if (me.target.kind === 'crag') {
      mineCrag(me.target);
      return;
    }
    if (me.target.kind === 'clam') {
      startWork(me.target);
      return;
    }
    me.goal = { up: me.target.up, node: me.target };
    me.stuck = 0;
  }
  $('act').addEventListener('click', act);
  // 들판의 동물은 눌러도 바로 잡지 않는다. 할 수 있는 일마다 단추가 나오고, 단추를 눌러야 다가가서 한다. 말을 길들이는 단추는 #act다.
  const canDo = (how) => Boolean(me.prey) && me.ways.includes(how) && !me.work && !me.goal?.how && !me.craft && !me.hop && cam.away < LIFE.reach;
  function approach(how) {
    if (!canDo(how)) return;
    me.goal = { up: me.prey.up, node: me.prey, how };
    me.stuck = 0;
  }
  const PREY_KEYS = { rope: 'tether', hunt: 'hunt' };
  Object.entries(PREY_KEYS).forEach(([how, id]) => $(id).addEventListener('click', () => approach(how)));
  function showPrey() {
    // 어느 동물인지는 맨 앞의 단추에만 적는다.
    let named = me.target === me.prey && canDo('tame');
    Object.entries(PREY_KEYS).forEach(([how, id]) => {
      const text = canDo(how) ? `${named ? '' : `${me.prey.breed} `}${HOWS[how]}` : '';
      named ||= Boolean(text);
      if (text === shown[id]) return;
      shown[id] = text;
      $(id).hidden = !text;
      $(`${id}Verb`).textContent = text;
    });
  }
  function turn() {
    const { plan } = me;
    if (!plan) return;
    plan.turned = true;
    if (plan.joined) plan.bent = (plan.bent || 0) + Math.PI * 0.25;
    else if (!RECIPES[plan.id].bore) plan.way.applyAxisAngle(plan.up, Math.PI * 0.25);
    else if (plan.near && !me.goal) {
      // 터널은 문을 그대로 두고 뚫는 쪽만 돌린다.
      plan.chosen = true;
      plan.turn = (plan.turn + 1) % TUNNEL.turns.length;
      hugBore(plan, plan.near);
    }
  }
  // 하려면 타고 있던 것에서 내려야 하는 것인지
  const getsOff = (node) => !['folk', 'mate', 'leashed', 'gate'].includes(node.kind) && (node.kind !== 'guest' || node.guest === 'hoard');
  $('turn').addEventListener('click', turn);
  $('cancel').addEventListener('click', stopPlan);

  /* 누르기, 끌기, 확대 */
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const SEA = RADIUS - EARTH_LOOK.sea; // 그려지는 물의 높이
  const ball = new THREE.Sphere(new THREE.Vector3(), SEA);
  const pointers = new Map();
  let dragged = 0;
  const [foot, tip] = [new THREE.Vector3(), new THREE.Vector3()];
  const toScreen = (spot) => {
    spot.project(camera);
    return spot.set((spot.x / 2 + 0.5) * width, (0.5 - spot.y / 2) * height, spot.z);
  };
  // 발치가 지구 중심에서 high만큼 떨어진 것이 화면의 그 자리에서 몇 점 벗어났는지. 바로 그 위를 눌렀으면 0, slack보다 멀거나 카메라 뒤에 있으면 Infinity
  // tall: 키, half: 키의 몇 배까지 옆으로 뻗는지, low: 키의 몇 배까지 발치 아래로 내려오는지, least: 아무리 작아도 옆으로 이만큼(점)
  function missOf(up, high, tall, half, low, x, y, slack, least = 0) {
    toScreen(foot.copy(up).multiplyScalar(high));
    if (foot.z > 1 || Math.abs(foot.y - y) > height) return Infinity; // 카메라 뒤에 있는 것은 화면 자리가 뒤집혀 나온다.
    toScreen(tip.copy(up).multiplyScalar(high + tall));
    if (tip.z > 1) return Infinity;
    const long = foot.y - tip.y;
    const miss = Math.max(Math.abs((foot.x + tip.x) / 2 - x) - Math.max(long * half, least), tip.y - y, y - foot.y - long * low, 0);
    return miss > slack ? Infinity : miss;
  }
  // 땅에 선 것이 화면의 그 자리에 있는지. tall과 wide는 사람 키의 몇 배
  const hits = (up, tall, wide, x, y, slack) => missOf(up, heightAt(up), tall * BODY, wide / tall, (wide / tall) * 0.5, x, y, slack) < Infinity;
  // 화면의 그 자리에 있는 것. 바로 그 위를 누른 것 가운데 가장 앞에 있는 것이 먼저이고, 없으면 누른 자리에서 가장 가까운 것이다.
  function nodeAt(x, y) {
    if (cam.away > LIFE.reach) return null;
    const slack = isTouch() ? 16 : 5;
    const found = [];
    // ahead: 작고 움직이는 것은 나무와 겹쳐도 눌리게 이만큼(키) 앞에 있는 것으로 친다.
    const check = (node, up, high, tall, half, low, { ahead = 0, least = 0 } = {}) => {
      const miss = missOf(up, high, tall, half, low, x, y, slack, least);
      if (miss < Infinity) found.push({ node, up, high, tall, miss, far: tip.copy(up).multiplyScalar(high).distanceTo(camera.position) - ahead * BODY });
    };
    const stands = (node, up, tall, wide, ahead = 1.5) => check(node, up, heightAt(up) || SEA, tall * BODY, wide / tall, (wide / tall) * 0.5, { ahead });
    const inSight = (up) => up.distanceTo(me.up) < 0.126;
    if (game.boat && !me.sailing && inSight(game.boat.up)) check(boatNode, game.boat.up, seaAt(game.boat.up, clock), BODY * 1.8 * Math.max(rideOf().wide / 1.6, 1), 0.7, 0.5);
    if (game.sky && !me.flying && !me.summon && inSight(game.sky.up)) stands(skyNode, game.sky.up, heli() ? 2.3 : 5.6, heli() ? 1.1 : 1.5, 0);
    if (!riding()) {
      beasts.list.forEach((node) => { if (!node.gone) stands(node, node.up, BEASTS[node.kind].tall, 0.6); });
      game.herd.forEach((each) => { if (!each.aboard) stands({ kind: 'leashed', up: each.up, size: BODY, beast: each }, each.up, BEASTS[each.kind].tall, 0.6); });
      MOUNTS.forEach((id) => { if (me.mounted !== id && farOf(id) < HORSE.hear) stands(mountNodes[id], game[id].up, RIDES[id]?.tall ?? 1.5, RIDES[id]?.wide ?? 0.6); });
      town.folks().forEach((node) => stands(node, node.up, 1.1, 0.5));
      chance.guests().forEach((node) => stands(node, node.up, node.tall, node.wide));
    }
    villages.list.forEach(({ node }) => { if (inSight(node.up)) stands(node, node.up, 1.1, 0.5); });
    const grows = (node) => {
      if (node.gone || node.never || node.bald || (node.planted && !node.grown)) return;
      check(node, node.up, heightAt(node.up), node.size, TREE_KINDS.includes(node.kind) ? 0.3 : 0.75, 0.12, { least: 6 });
    };
    nature.within(me.up, 0.126, grows);
    nature.planted.forEach((node) => { if (inSight(node.up)) grows(node); });
    const best = found.sort((a, b) => a.miss - b.miss || a.far - b.far).find(({ up, high, tall }) => !veiled(up, high + tall * 0.6));
    if (!best) return null;
    // 배와 탈것은 저마다 하나를 만들어 계속 쓴다. 자리만 지금 것으로 바꾼다.
    return best.up === best.node.up ? best.node : Object.assign(best.node, { up: best.up });
  }
  const [step1, sight] = [new THREE.Vector3(), new THREE.Vector3()];
  // 눈에서 aimed 쪽으로 from부터 to까지 나아가며 처음 만나는 땅이나 산비탈까지의 거리. 없으면 0
  function slopeOn(eye, aimed, from, to) {
    const gapAt = (far) => {
      step1.copy(eye).addScaledVector(aimed, far);
      const high = step1.length();
      return high - (heightAt(step1.divideScalar(high)) || SEA);
    };
    let last = from;
    for (let far = from; far < to;) {
      const gap = gapAt(far);
      if (gap <= 0) {
        // 지나친 만큼 되짚어서 누른 점에 꼭 맞춘다.
        for (let i = 0; i < 7; i += 1) {
          const middle = (last + far) / 2;
          if (gapAt(middle) > 0) last = middle;
          else far = middle;
        }
        return far;
      }
      last = far;
      far += Math.max(gap * 0.3, 0.12 * BODY);
    }
    return 0;
  }
  // 산에 가려 안 보이는 것인지. high: 지구 중심에서 얼마나 떨어진 데를 보는지
  function veiled(up, high) {
    sight.copy(up).multiplyScalar(high).sub(camera.position);
    const far = sight.length();
    return slopeOn(camera.position, sight.divideScalar(far), 0, far - 1.6 * BODY) > 0;
  }
  const crest = RADIUS + EARTH_LOOK.land + (Math.max(...mountains.peaks.map(({ high }) => high)) + 1) * BODY; // 가장 높은 산꼭대기
  // 화면의 그 자리에 보이는 땅이나 바다. 땅은 자리마다 높이가 달라서(바닷가로 갈수록 낮다) 눈에서부터 짚어 나가며 정말로 닿는 데를 찾는다.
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
  // 산이나 의뢰의 자리를 보여주는 중에 누르면 바로 돌아온다.
  function skipShow() {
    endPeek();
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
      if (me.pave && !me.pave.lift && event.pointerType === 'mouse') me.pave.hover = { x: event.offsetX, y: event.offsetY, fresh: true };
      canvas.classList.toggle('over', !story.on && !me.pave && !me.fit && !me.lookout && Boolean((me.plan ? grabAt : nodeAt)(event.offsetX, event.offsetY)));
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
      cam.swing = 0;
      if (me.fit) me.fit.turn = 0;
      if (me.fish) me.fish.turned = true;
      cam.pitchGoal = Math.min(Math.max(cam.pitchGoal + (dy / height) * 90, me.fit ? 3 : 20), me.fit ? 50 : 78);
    }
    Object.assign(old, { x: event.clientX, y: event.clientY });
  });
  const release = (event) => {
    const single = pointers.size === 1 && pointers.has(event.pointerId);
    pointers.delete(event.pointerId);
    if (me.plan) me.plan.grab = null;
    if (!game.playing || story.on || !single || dragged > 6 || event.type === 'pointercancel' || me.fit || me.lookout || me.sleep) return;
    // 낚시하는 동안에는 어디를 누르든 낚아챈다.
    if (me.fish) {
      strike();
      return;
    }
    // 지을 자리를 고르는 동안에는 무엇을 누르든 모형이 그 자리로 간다.
    if (me.plan) {
      const spot = groundAt(event.offsetX, event.offsetY);
      const why = spot && pinPlan(spot);
      if (why) tell(why);
      return;
    }
    // 길을 까는 동안에는 무엇을 누르든 그 자리로 걸어가기만 한다.
    const pressed = me.pave ? null : nodeAt(event.offsetX, event.offsetY);
    const found = pressed?.wood ? null : pressed; // 이름난 숲의 나무는 하나씩 베지 못한다. 그 나무가 선 땅을 누른 것으로 친다.
    const eyeTo = (spot) => foot.copy(spot).multiplyScalar(heightAt(spot) || SEA).distanceTo(camera.position);
    const ground = groundAt(event.offsetX, event.offsetY);
    const under = pressed?.wood && !riding() ? pressed.up : ground;
    const wall = under ? eyeTo(under) + 0.5 * BODY : Infinity; // 언덕 뒤에 가려진 건물은 누르지 않은 것으로 친다.
    // 정말로 누른 건물. 촘촘한 집들 사이로 보이는 땅을 누르면 건물이 아니라 땅이다.
    const roof = cam.away < LIFE.reach && !riding() ? homes.hitBy(ray) : null;
    const hit = roof && roof.distance < wall ? roof : null;
    const mine = hit && (!me.pave || hit.item.kind === 'tunnel') && hit.item.mine && hit.item.built === 1 ? hit.item : null;
    const seen = (list) => list.filter((item) => farFrom(item) < LIFE.reach).map((item) => ({ item, far: sightTo(item) })).filter(({ far }) => far < wall).sort((a, b) => a.far - b.far)[0]?.item;
    // 산에 있는 절이나 산장
    const sight = hit || me.pave || cam.away > LIFE.reach ? undefined : seen(mountains.peaks.flatMap(({ k, cut, sights }) => (k && !cut && sights) || []));
    // 건물 뒤에 가려진 동물이나 나무는 누르지 않은 것으로 친다.
    const wallAt = (hit && hit.distance + 0.5 * BODY) || (sight && eyeTo(sight.up)) || Infinity;
    const node = (hit && chance.guestOn(hit.item)) || (found && wallAt < eyeTo(found.up) ? null : found);
    if (me.hop) return;
    // 건물을 눌러도 창을 띄우지 않고, 누른 벽의 발치로 걸어간다. 창은 그때 나오는 '보기' 단추로 연다.
    const front = sight?.stand && !node ? spotBy(new THREE.Vector3(), sight, sight.stand) : null;
    const spot = (front && heightAt(front) && front) || (hit && hit.point.clone().normalize()) || under;
    const up = node ? node.up : spot && (riding() || me.under ? spot : openSpot(spot));
    if (!up) return;
    // 터널 속에서 벽을 눌렀으면 그 옆의 통로로 간다.
    if (me.under && !node) {
      const { lane } = me.under;
      const { s, t } = lane.local(up);
      if (s > 0 && s < lane.length) lane.spot(up, Math.min(Math.max(s, 0.3), lane.length - 0.3), Math.min(Math.max(t, -0.7), 0.7));
    }
    const relic = !node && !mine && !me.pave && cam.away < LIFE.reach && seen(relics.filter((each) => homes.list.includes(each)));
    if (relic) tellRelic(relic);
    if (!node && !hit && !sight && under && !riding() && cam.away < LIFE.reach && (pressed?.wood || nature.woodAt(under)) && clock - (shown.wood ?? -99) > 9) {
      tell(BARS.wood());
      shown.wood = clock;
    }
    if (sight && !node && !relic && (sight.say !== shown.sight || clock - shown.told > 12)) {
      tell(sight.say);
      shown.sight = sight.say;
    }
    if (me.work?.node === node && node) return;
    // 돌산은 산 하나가 통째로 캘 바위다. 벌써 캐고 있으면 그대로 둔다.
    const rock = node || hit || sight || !under || me.pave || riding() || me.under || cam.away > LIFE.reach ? null : rockFace(under);
    if (rock && me.work?.node.name === rock.name) return;
    stopWork();
    stopCraft();
    me.landing = null;
    me.looked = null;
    // 동물은 고르기만 하고, 단추를 누르면 다가간다. 할 수 있는 일이 없으면 까닭을 알려준다.
    me.eyed = node?.beast ? node : null;
    if (me.eyed) {
      me.goal = null;
      const ways = waysWith(node);
      if (node.sacred) tell('이 고장에서는 소를 신성하게 여겨서 잡거나 데려가지 않아요');
      else if (node.kind === 'horse' && game.tools.saddle && !ways.includes('tame')) tell(NO_STALL);
      else if (node.kind !== 'leashed' && !ways.length) tell(`${node.kind === 'horse' ? '안장이 있으면 길들이고' : '쇠칼이 있으면 사냥하고'}, 밧줄이 있으면 데려갈 수 있어요`);
      return;
    }
    if (rock) {
      if (me.mounted) Object.assign(me, { eyed: rock, goal: { up: rock.stand, node: null, stay: true, stop: (RIDES[me.mounted]?.heavy ? 1.5 : 0.5) * BODY }, stuck: 0 });
      else mineCrag(rock);
      return;
    }
    // 포크레인은 누른 나무나 바위를 밀고 지나간다.
    if (node && digs() && plowable(node)) {
      Object.assign(me, { goal: { up: node.up.clone(), node: null, stay: true }, stuck: 0 });
      return;
    }
    // 타고 있을 때는 나무나 바위, 배, 다른 탈것을 눌러도 내리지 않고 곁까지 타고 가기만 한다. 고른 채로 두니 단추를 눌러야 내려서 한다. 배와 하늘에서도 마찬가지다.
    if (node && (me.mounted || riding()) && getsOff(node)) {
      me.eyed = riding() ? null : node;
      me.goal = { up: node.up, node: null, stay: true, stop: Math.max(reachOf(node) + (RIDES[me.mounted]?.heavy ? 1.1 : 0.35) * BODY, node.kind === 'boat' ? rideOf().board * 0.85 * BODY : BODY) };
      me.stuck = 0;
      return;
    }
    if (node?.kind === 'guest') {
      Object.assign(me, { goal: goalTo(node), stuck: 0 });
      return;
    }
    const top = node || me.pave ? null : wallSpot();
    if (top) {
      Object.assign(me, { goal: { up: top, node: null, wall: true }, stuck: 0 });
      return;
    }
    if (me.pave && !me.pave.lift && !me.under && mine?.kind !== 'tunnel' && layTo(up)) return;
    // 터의 울타리나 표지판을 누르면 표지판 앞까지 가서 읽는다.
    const plot = hit && !node && !me.pave && !riding() && !me.under && signOf(hit.item);
    if (plot) {
      Object.assign(me, { goal: { up: plot.stand.clone(), then: () => readSign(plot) }, stuck: 0 });
      return;
    }
    me.goal = { up, node };
    me.stuck = 0;
    if (mine?.kind === 'tunnel' && !node) passTunnel(mine);
    // 헬리콥터로 날 때 헬기장 가까이를 누르면 그 위로 가서 저절로 내린다. 멀리서 보고 누를 때는 넉넉히 봐준다.
    const pad = !node && me.flying && heli() && openPads().length && openPads().reduce((a, b) => (b.up.distanceTo(up) < a.up.distanceTo(up) ? b : a));
    if (pad && pad.up.distanceTo(up) * RADIUS < Math.max(HELI.pad * BODY, cam.away * 0.06)) flyToPad(pad);
    if (mine && !node) me.looked = { item: mine, goal: me.goal };
  };
  ['pointerup', 'pointercancel'].forEach((name) => canvas.addEventListener(name, release));
  // 손가락을 뗀 뒤 따라오는 클릭을 막는다. 막지 않으면 방금 뜬 창의 단추가 같이 눌린다.
  canvas.addEventListener('touchend', (event) => { if (event.cancelable) event.preventDefault(); });
  function zoomBy(times) {
    if (!game.playing || (story.on && !story.card) || me.fit || me.lookout) return;
    endPeek();
    cam.goal = Math.min(Math.max(cam.goal * times, LIFE.nearest), LIFE.farthest);
  }
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const amount = event.deltaY * [1, 33, 400][event.deltaMode];
    zoomBy(Math.exp(Math.min(Math.max(amount, -240), 240) * 0.0016));
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    if (!game.playing || story.on || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.matches('input') && event.code !== 'Escape') return; // 개수 막대를 움직이는 중
    if (event.repeat && ['KeyE', 'KeyR', 'KeyC', 'KeyF', 'KeyQ', 'KeyX', 'KeyV', 'KeyB', 'KeyG', 'KeyJ', 'KeyI', 'KeyT', 'Escape'].includes(event.code)) return;
    if (!event.repeat) skipShow();
    // 옷을 고르는 동안에는 닫는 것만 된다.
    if (me.fit) {
      if (event.code === 'Escape' || (event.code === 'KeyK' && !event.repeat)) wardrobe.close();
      return;
    }
    if (event.code === 'KeyK' && !event.repeat) toggleGuise();
    if (event.code === 'KeyR') (me.plan ? turn : layGo)();
    if (event.code === 'KeyC') dress();
    if (event.code === 'KeyF') toggleMount();
    if (event.code === 'KeyQ') approach('rope');
    if (event.code === 'KeyX') approach('hunt');
    if (event.code === 'KeyV') lookInside();
    if (event.code === 'KeyG') startDance();
    if (event.code === 'KeyT') castGo();
    if (event.code === 'KeyB') openSack($('sack').hidden);
    if (event.code === 'KeyJ') toggleQuests();
    if (event.code === 'KeyI') toggleLore();
    if (event.code === 'Escape') {
      leaveDeck();
      leaveFish();
      wakeUp();
      stopPlan();
      endTalk();
      pack.close();
      quests.close();
      lore.close();
      openMenu(false);
      return;
    }
    if (event.code === 'KeyE') {
      stopPlan();
      pack.toggle();
      return;
    }
    if (event.code in KEYS) {
      event.preventDefault();
      leaveDeck();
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
  const marks = [...villages.all.map((village) => ({ village })), ...[...sites, ...peakSites].map((site) => ({ site }))].map((item) => {
    const mark = document.createElement('p');
    mark.className = (item.site?.peak && 'mark peak') || (item.site ? 'mark site' : 'mark');
    mark.hidden = true;
    if (item.site) mark.innerHTML = `${svgOf(item.site.icon)}${item.site.name}`;
    $('marks').append(mark);
    return { ...item, mark, text: '' };
  });
  const ownMarks = []; // 내가 키운 마을의 이름표
  // 철산과 초원, 마을과 이름난 산, 산맥에서 나는 것, 어장의 차례로 자리를 잡는다.
  const rankOf = ({ site }) => (site?.sea && 3) || ((site?.vein || site?.stand) && 2) || (site && !site.peak ? 0 : 1);
  const sitesFirst = [...marks].sort((a, b) => rankOf(a) - rankOf(b));
  const hideMark = (mark, hidden) => { if (mark.hidden !== hidden) mark.hidden = hidden; };
  const farMarks = () => cam.away > LIFE.reach * 1.5; // 지구를 멀리서 보고 있는지
  // 얼마나 멀리서 보는지. 0 땅 가까이, 1 한 나라쯤, 2 이웃 나라까지, 3 지구 전체
  const heightNow = () => (farMarks() ? 1 + (cam.away > LIFE.coast) + (cam.away > LIFE.atlas) : 0);
  // 그 이름표를 얼마나 멀리서까지 보여줄지. 멀리서 볼수록 꼭 알아야 하는 것만 남긴다. 쇠나 말을 찾는 동안에는 철산과 초원이 지구 전체에서도 보인다.
  const seeking = () => (game.tools.pick && !game.tools.knife) || (game.tools.saddle && !myHorses().length);
  const heightOf = ({ iron, oval, vein, stand, sea, peak }) => (sea && 1) || ((iron || oval) && !seeking() && 2) || ((vein || stand || (peak && !(peak.id in asked))) && 2) || 3;
  let worded = -1; // 이름표의 글을 heightNow가 몇일 때 적었는지
  let halted = new Set(); // 멈춰버린 일터들. 멀리서는 내 마을 이름표에 느낌표 하나로만 알려준다.
  // 이름표의 글을 적는다. 자리는 placeMarks가 매 장면 옮긴다.
  function wordMarks() {
    worded = heightNow();
    const far = worded > 0;
    asked = askedNow();
    mining = !lockOf('pit');
    halted = new Set(far ? [...town.works(), ...town.plants()].filter(stuckOn) : []);
    marks.forEach((item) => {
      const { village, site, mark } = item;
      if (site) {
        item.wide = heightOf(site) === 3; // 지구 전체에서도 보여줄 것. 나머지는 보고 있는 데서 멀면 뺀다.
        item.on = worded <= heightOf(site) && site.on();
      }
      if (site?.stand && !item.on) return;
      if (site?.stand) {
        // 숲과 돌산에는 남은 개수를 적는다. 가까이에서는 거기에 아직 내 일터가 없을 때만 보여준다.
        const { kind, spot } = site.stand;
        site.near = !far && farFrom(site) < (spot.wide + 16) * BODY && !worksNow().some((work) => work.field === spot.name);
        const left = countOf(lodes.leftAt(kind, spot.name));
        if (left === item.text) return;
        item.text = left;
        mark.innerHTML = `${svgOf(site.icon)}${site.name} <small>${left}</small>`;
        return;
      }
      if (site?.live) site.near = !far && item.on && farFrom(site) < site.live * BODY;
      if ((site && !site.peak) || (village && !villages.list.includes(village))) return;
      const { ready = false, icon } = village ? askOf(village) : {}; // 부탁을 들어줄 수 있으면 노랗게 보여준다.
      const lit = village && !noFeast(village.id) && feastOpen(village.id, game.months) ? svgOf(FEAST_ICON) : ''; // 축제가 열린 마을에는 등이 걸린다.
      const key = site ? `${far}${game.peaks.includes(site.peak.id)}${site.peak.id in asked}` : `${far}${icon}${ready}${lit.length}`;
      if (key === item.text) return;
      item.text = key;
      if (site) mark.innerHTML = `${svgOf((site.peak.id in asked && EYE_ICON) || (game.peaks.includes(site.peak.id) ? FLAG_ICON : PEAK_ICON))}${site.peak.look.name}${far ? '' : ` <small>${site.peak.look.tall.toLocaleString('ko-KR')}m</small>`}`;
      else mark.innerHTML = `${far ? village.name : ''}${svgOf(icon)}${lit}`;
      mark.classList.toggle('ready', ready);
    });
  }
  // 멀리서 보이는 관저의 이름표. 마을 이름과 겹치면 마을이 먼저다.
  const flags = { news: -1, list: [] };
  function officeMarks() {
    if (flags.news !== homes.news()) Object.assign(flags, { news: homes.news(), list: officesNow().filter(({ built }) => built === 1).map((item) => ({ up: item.up, text: titleOf(item) })) });
    return flags.list;
  }
  function placeMarks() {
    const far = farMarks();
    if (heightNow() !== worded) wordMarks();
    const boxes = [];
    if (far) {
      // '나 여기'와 의뢰의 자리는 넉넉히 비운다.
      [me.up, ...(cam.peek ? [cam.peek.up] : [])].forEach((up) => {
        spare.copy(up).multiplyScalar(RADIUS).project(camera);
        boxes.push([(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - 30, 56]);
      });
    }
    const eye = camera.position.length();
    const open = game.playing && !story.on && cam.start === 1 && !talking() && !me.plan && !me.fit && !me.lookout;
    if (!open) {
      [...marks, ...ownMarks.map((mark) => ({ mark }))].forEach(({ mark }) => hideMark(mark, true));
      return;
    }
    const inFront = (up) => up.dot(camera.position) / eye > RADIUS / eye + 0.03;
    // 멀리서는 내가 키운 마을도 보여준다. 헬리콥터를 타고 날 때는 내릴 수 있는 헬기장이 먼저다.
    const pads = me.flying && heli() ? openPads().filter(({ up }) => inFront(up)).map(({ up }) => ({ up, text: '내 헬기장' })) : [];
    const own = open && far ? [...pads, ...town.hamlets().filter(({ stage, up }) => stage && inFront(up)).sort((a, b) => b.stage - a.stage).slice(0, 6), ...officeMarks().filter(({ up }) => inFront(up))] : [];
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
          const seat = own[i].items?.find((item) => item.seat)?.seat; // 맡은 마을이면 그 마을의 이름
          const text = own[i].text || (seat ? VILLAGES[seat].name : `내 ${STAGES[own[i].stage].name}`);
          if (mark.textContent !== text) mark.textContent = text;
          mark.classList.toggle('worry', Boolean(own[i].items?.some((item) => halted.has(item))));
        }
      }
      hideMark(mark, !visible);
    });
    // 이름표가 겹치면 앞의 것만 남긴다. 쇠나 말을 찾는 동안에는 철산과 초원이 먼저다.
    (seeking() ? sitesFirst : marks).forEach((item) => {
      const { village, site, mark } = item;
      if (site) {
        const { peak } = site;
        let visible = item.on && (far ? inFront(site.up) && (item.wide || site.up.distanceTo(cam.up) * RADIUS < cam.away) : Boolean(site.near) || (Boolean(peak) && !cam.show && farFrom(site) < (peak.wide + 50) * BODY && farFrom(peak.top) > 4 * BODY));
        if (visible) {
          spare.copy(peak ? peak.top.up : site.up).multiplyScalar((peak ? heightAt(peak.top.up) : RADIUS + EARTH_LOOK.land) + BODY * (site.near && !site.live ? 4 : 2)).project(camera);
          const [x, top] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - 14];
          // 숲과 돌산은 내가 있는 나라에 있으면 '나 여기'에 가리기 쉬워서, 위가 막히면 아래에 단다.
          const y = (site.stand ? [top, top + 50] : [top]).find((at) => at > 30 && at < height && !boxes.some(([a, b, gap = 30]) => Math.abs(a - x) < 112 && Math.abs(b - at) < gap));
          visible = spare.z < 1 && x > 0 && x < width && y !== undefined;
          if (visible) {
            boxes.push([x, y]);
            mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
          }
        }
        hideMark(mark, !visible);
        return;
      }
      const { up, folk } = village;
      const spot = far ? up : folk.up;
      let visible = open && villages.list.includes(village) && (far ? inFront(up) : up.distanceTo(me.up) * RADIUS < 45 * BODY);
      if (visible) {
        spare.copy(spot).multiplyScalar(RADIUS + EARTH_LOOK.land + BODY * (far ? 2 : 1.5)).project(camera);
        const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height - (far ? 14 : 0)];
        visible = spare.z < 1 && x > 0 && x < width && y > 30 && y < height && !boxes.some(([a, b, gap = 30]) => Math.abs(a - x) < 104 && Math.abs(b - y) < gap);
        if (visible) {
          if (far) boxes.push([x, y]);
          mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        }
      }
      hideMark(mark, !visible);
    });
  }

  /* 일터 이름표. 내가 가서 챙길 것은 노란 글로, 멈춰버린 일터는 글자 없이 작은 그림으로만 띄운다. 까닭은 건물 창에 적는다. 얼마나 쌓였는지는 문 앞의 더미로 보인다. 이웃의 머리 위에는 아무것도 띄우지 않는다. */
  const PERSON_ICON = '<circle cx="14" cy="8.500" r="5" fill="#f3d3ae"/><path d="M4.500 25c0-6.500 4-10 9.500-10s9.500 3.500 9.500 10z" fill="#7fa6d8"/>';
  const PAW_ICON = '<g fill="#e0b98c"><ellipse cx="6.500" cy="12" rx="2.600" ry="3.400"/><ellipse cx="11.200" cy="7" rx="2.700" ry="3.700"/><ellipse cx="16.800" cy="7" rx="2.700" ry="3.700"/><ellipse cx="21.500" cy="12" rx="2.600" ry="3.400"/><path d="M14 13.500c4 0 7.500 4 7.500 7.300 0 2.600-2.300 3.700-4 3.200-2.300-.700-4.700-.700-7 0-1.700.500-4-.600-4-3.200 0-3.300 3.500-7.300 7.500-7.300z"/></g>';
  const tags = []; // { tag, place 어느 건물 위에 띄우는지, key 지금 띄운 것 }
  // 그 건물 위에 띄울 글: 꽉 찬 창고, 받아주는 창고가 없어서 문 앞이 가득한 일터, 익은 밭. 띄울 것이 없으면 ''
  function tagOf(place) {
    const { keeps, icon } = RECIPES[place.kind];
    if (keeps) return !place.off && cellsOf(town.boxOf(place).things) >= town.boxOf(place).size ? `${svgOf(icon)}꽉 찼어요` : '';
    const { item, self, alone } = yieldsOf(place);
    if (isPatch(place) && place.crop && !self && !town.crewOf(place) && town.flagged(place)) return `${svgOf(ITEMS[item].icon)}다 익었어요`;
    return place.stock && town.fullOf(place) && (place.seat || !alone) && !town.takenBy(place) ? `${svgOf(ITEMS[item].icon)}가득` : '';
  }
  // 멈춰버린 일터 위에 띄울 그림. 다 캤으면 캐던 것에 빗금을 긋고, 무엇이 없어서 멈췄으면 그것(재료, 석탄, 이웃, 동물)에 느낌표를 단다. 내가 꺼둔 것과 넉넉해서 쉬는 것은 멈춘 것이 아니다. 없으면 ''
  function stuckOn(place) {
    if (place.off) return '';
    const sign = (icon, why, end) => `<span class="stuck${end ? ' end' : ''}" role="img" aria-label="${titleOf(place)}: ${why}">${svgOf(icon)}</span>`;
    const { power } = RECIPES[place.kind];
    const [yields, burns] = [yieldsOf(place), burnsOf(place)];
    if (power) return place.fuel > 0 ? '' : sign(ITEMS[burns.item].icon, `${ITEMS[burns.item].name} 없음`);
    if (!yields || isPatch(place)) return ''; // 창고, 그리고 손이 비면 내가 거두는 밭
    if (place.dry) return sign(ITEMS[yields.item].icon, '다 캤음', true);
    if (place.short) return sign(ITEMS[place.short].icon, `${ITEMS[place.short].name} 없음`);
    if (yields.herd) return place.herd?.length ? '' : sign(PAW_ICON, '동물 없음');
    return yields.alone || yields.self || town.crewOf(place) ? '' : sign(PERSON_ICON, '일할 이웃 없음');
  }
  function wordTags() {
    const open = game.playing && !story.on && cam.start === 1 && cam.away < LIFE.reach && !talking() && !me.plan;
    const near = (far) => (place) => farFrom(place) < far * BODY;
    const [ready, stuck] = open ? [[...town.works(), ...town.depots()].filter(near(26)), [...town.works(), ...town.plants()].filter(near(40))] : [[], []];
    const full = ready.map((place) => ({ place, text: tagOf(place) })).filter(({ text }) => text);
    const list = [...full, ...stuck.filter((place) => !full.some((each) => each.place === place)).map((place) => ({ place, text: stuckOn(place) })).filter(({ text }) => text)];
    while (tags.length < list.length) {
      const tag = document.createElement('p');
      tag.hidden = true;
      $('marks').append(tag);
      tags.push({ tag, key: '' });
    }
    tags.forEach((item, i) => {
      const { place = null, text } = list[i] || {};
      item.place = place;
      if (!place || item.key === text) return;
      item.key = text;
      item.tag.className = text.startsWith('<span class="stuck') ? 'mark halt' : 'mark ready'; // 멈춘 것은 그림만, 챙길 것은 노랗게
      item.tag.innerHTML = text;
    });
  }
  function placeTags() {
    const open = game.playing && !story.on && cam.away < LIFE.reach && !talking() && !me.plan && !me.fit && !me.lookout;
    const taken = []; // 벌써 자리를 잡은 것 [x, y, 옆으로 차지하는 폭]
    tags.forEach(({ tag, place }) => {
      let visible = open && Boolean(place);
      if (visible) {
        spare.copy(place.up).multiplyScalar(heightAt(place.up) + BODY * (shapeOf(place).tall + 0.25)).project(camera);
        const [x, y] = [(spare.x / 2 + 0.5) * width, (0.5 - spare.y / 2) * height];
        const halt = tag.className === 'mark halt';
        // 멈춘 그림은 겹치면 하나만 보인다. 물러서서 보면 마을에 몇 개만 남는다.
        visible = spare.z < 1 && x > 0 && x < width && y > 30 && y < height && !(halt && taken.some(([a, b, wide]) => Math.abs(a - x) < wide + 16 && Math.abs(b - y) < 30));
        if (visible) {
          taken.push([x, y, halt ? 16 : 40]);
          tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        }
      }
      hideMark(tag, !visible);
    });
  }

  /* 카메라와 빛 */
  const [here, target, way] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const farness = () => clamp01(Math.log(cam.away / LIFE.close) / Math.log(LIFE.farthest / LIFE.close)); // 0이면 캐릭터 곁, 1이면 지구 전체
  // 산이 사이를 가리지 않으려면 얼마나 위에서 내려다봐야 하는지. pitch는 원래 각도
  function liftOver(pitch) {
    let least = pitch;
    const gap = BODY * mix(me.fish ? 0.1 : 1, 0.15, cam.fit); // 땅에서 이만큼은 떨어져서 본다. 거울을 볼 때는 바닥 가까이까지 낮춘다.
    for (let i = 1; i <= 16; i += 1) {
      const far = (cam.away * Math.cos(pitch) * i) / 16;
      if (far > cam.away * Math.cos(least)) break; // 더 위에서 내려다보면 카메라가 가까워져서 뒤의 산은 상관없다.
      const rise = (heightAt(beside(over, cam.up, cam.north, Math.PI, far)) || (me.under?.sea ? RADIUS - EARTH_LOOK.sea : 0)) - here.length() + (me.under && mountains.covered(over) && Math.abs(me.under.lane.local(over).t) > TUNNEL.half ? (TUNNEL.low + 0.6) * BODY : 0); // 터널 속에서는 앞쪽 벽이 나를 가리지 않게 한다.
      if (rise > -gap) least = Math.max(least, Math.min(Math.atan2(rise + gap, far), 1.42));
    }
    return least;
  }
  // 이름난 산을 처음 만났을 때 잠깐 물러나서 산 전체를 보여준다. 그동안 게임은 멈춘다.
  const [gazeUp, gazeAt, gazeFrom] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function gaze(seconds) {
    const { peak, spin = 0 } = cam.show; // spin: 보여주는 동안 둘레를 몇 라디안 도는지
    const [go, stay] = cam.show.meet || CLIMB.meet;
    cam.show.time += seconds;
    const { time } = cam.show;
    if (time > go * 2 + stay) {
      cam.show = null;
      return;
    }
    const k = ease(0, 1, time / go) * (1 - ease(0, 1, (time - go - stay) / go));
    const high = peak.top.high * BODY;
    const far = Math.max(peak.wide * peak.k * BODY, high, (spin ? 1 : 9) * BODY) * CLIMB.frame * (camera.aspect < 1 ? 1.5 : 1);
    flatten(gazeUp.subVectors(me.up, peak.up), peak.up).applyAxisAngle(peak.up, -(spin && 0.5 + spin * (time / (go * 2 + stay)))); // 내가 앞을 가리지 않게 옆에서부터 앞쪽으로 돈다.
    const foot = (heightAt(spin ? peak.up : me.up) || RADIUS) - (mountains.at(me.up)?.rise || 0) * BODY; // 이미 산에 올라와 있어도 산기슭부터 잰다.
    gazeAt.copy(peak.up).multiplyScalar(foot + high * 0.56);
    gazeFrom.copy(gazeAt).addScaledVector(gazeUp, Math.cos(0.24) * far).addScaledVector(peak.up, Math.sin(0.24) * far);
    camera.position.lerp(gazeFrom, k);
    // 둘레의 다른 산에 들어가지 않게 한다.
    gazeUp.copy(camera.position).normalize();
    const low = heightAt(gazeUp) + (spin ? 0.5 : 3) * BODY * k;
    if (camera.position.length() < low) camera.position.setLength(low);
    camera.up.lerp(peak.up, k).normalize();
    camera.lookAt(gazeAt.lerp(here, 1 - k));
  }
  const lens = () => (width < height ? 52 : 40); // 보통 때 보이는 각도(도)
  // 전망대에서 보는 눈. 건물 밖에서 떠올라 꼭대기 앞에 서고, 내려갈 때는 거꾸로 간다. 기울이면 멀리 보거나 발밑을 본다.
  function lookOut(seconds) {
    if (me.lookout) cam.tower = me.lookout;
    cam.deck = reducedMotion || story.on ? Number(Boolean(me.lookout) && !story.on) : clamp01(cam.deck + (seconds / CITY.deck.time) * (me.lookout ? 1 : -1));
    if (!cam.deck) {
      if (cam.tower) [camera.fov, cam.tower] = [lens(), null];
      return;
    }
    camera.fov = lens() + CITY.deck.wide * ease(0, 1, cam.deck); // 바로 뒤의 setViewOffset이 반영한다.
    const [rise, go, k] = [ease(0, 0.8, cam.deck), ease(0.35, 1, cam.deck), ease(0.1, 1, cam.deck)];
    const { up } = cam.tower;
    const down = THREE.MathUtils.degToRad(mix(...CITY.deck.down, clamp01((cam.pitch - 20) / 58)));
    gazeFrom.copy(up).multiplyScalar(heightAt(up) + shapeOf(cam.tower).tall * CITY.deck.high * BODY).addScaledVector(cam.north, CITY.deck.out * BODY).sub(camera.position);
    const lift = gazeFrom.dot(up);
    camera.position.addScaledVector(gazeFrom.addScaledVector(up, -lift), go).addScaledVector(up, lift * rise);
    gazeAt.copy(camera.position).addScaledVector(cam.north, Math.cos(down) * 10 * BODY).addScaledVector(up, -Math.sin(down) * 10 * BODY);
    camera.up.lerp(up, k).normalize();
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
      if (me.dance) axis.lerp(me.dance.up, 0.8).normalize(); // 춤추는 동안에는 마당 한가운데를 본다.
      if (me.fish) axis.lerp(me.fish.spot, 0.45).normalize(); // 낚시하는 동안에는 나와 찌를 함께 본다.
      if (aiming) axis.copy(me.plan.grab ? cam.up : me.plan.up);
      if (cam.peek) {
        axis.copy(cam.peek.up);
        cam.peek.time += seconds;
        if (cam.peek.time > (cam.peek.long || LIFE.peek)) endPeek();
      }
      cam.up.lerp(axis, reducedMotion ? 1 : follow(launching || aiming || cam.peek || me.dance || me.fish ? 4 : 9, seconds)).normalize();
    }
    if (cam.swing) {
      const step = Math.abs(cam.swing) < 0.002 ? cam.swing : cam.swing * (reducedMotion ? 1 : follow(3.5, seconds));
      cam.north.applyAxisAngle(cam.up, step);
      cam.swing -= step;
    }
    // 거울을 보는 동안에는 얼굴이 보이는 쪽으로 돌아간다. 손으로 돌리면 그대로 둔다.
    if (me.fit?.turn) {
      const step = me.fit.turn * (reducedMotion ? 1 : follow(6, seconds));
      cam.north.applyAxisAngle(cam.up, step);
      me.fit.turn -= step;
    }
    cam.fit += ((me.fit ? 1 : 0) - cam.fit) * (reducedMotion ? 1 : follow(6, seconds));
    if (cam.fit < 0.001) cam.fit = 0;
    uniforms.uFit.value = cam.fit;
    flatten(cam.north, cam.up);
    if (cam.start === 1) cam.away *= (cam.goal / cam.away) ** (reducedMotion ? 1 : follow(story.on && !story.card ? 2 : 6, seconds));
    cam.pitch += (cam.pitchGoal - cam.pitch) * follow(9, seconds);
    cam.title += ((game.playing && !story.card ? 0 : 1) - cam.title) * (reducedMotion ? 1 : follow(3, seconds));

    const far = farness();
    // 절벽을 뛰어내릴 때 화면이 덜컥하지 않게 천천히 따라간다.
    const level = (launching && (launching.path === 'sky' ? heightAt(me.craft.up) + BODY * 1.6 : mix(me.ground, seaAt(me.craft.up, clock), 0.6))) || (me.plan?.pinned && heightAt(cam.up)) || (me.fish && mix(me.ground, seaAt(me.fish.spot, 0), 0.42)) || (game.playing && !story.on && cam.start === 1 && me.ground) || heightAt(cam.up) || RADIUS + EARTH_LOOK.land;
    cam.ground = cam.ground ? mix(cam.ground, level, follow(8, seconds)) : level;
    const { ground } = cam;
    here.copy(cam.up).multiplyScalar(ground + BODY * mix(0.9 + 1.5 * uniforms.uAloft.value, cam.fitHigh, cam.fit));
    const flat = THREE.MathUtils.degToRad(mix(cam.pitch, 89.9, ease(0, 0.75, far)));
    const lift = game.playing && cam.away < LIFE.reach * 2 ? liftOver(flat) - flat : 0;
    cam.lift += (lift - cam.lift) * follow(lift > cam.lift ? 9 : 2.5, seconds);
    const pitch = flat + cam.lift;
    camera.position.copy(here).addScaledVector(cam.up, Math.sin(pitch) * cam.away).addScaledVector(cam.north, -Math.cos(pitch) * cam.away);
    camera.up.copy(cam.north).multiplyScalar(Math.sin(pitch)).addScaledVector(cam.up, Math.cos(pitch));
    camera.lookAt(here);
    if (cam.show) gaze(seconds);
    lookOut(seconds);
    camera.near = Math.min(cam.away * 0.12, 0.05);
    // 시작 화면에서는 지구를 글자 옆으로 민다.
    const [aside, above] = width > 700 ? [-0.23 * width, 0] : [0, 0.2 * height];
    // 옷을 고를 때는 창에 가리지 않은 쪽의 한가운데로 민다.
    if (me.fit) {
      const { left, top, width: wide } = $('guise').getBoundingClientRect();
      const [x, y] = wide > width * 0.7 ? [0, (height - top) / 2] : [(width - left) / 2, 0];
      cam.fitAside = [x, y];
    }
    camera.setViewOffset(width, height, aside * cam.title + cam.fitAside[0] * cam.fit, above * cam.title + cam.fitAside[1] * cam.fit, width, height);
    camera.updateMatrixWorld();
  }

  const [DAY_AIR, DUSK_AIR, NIGHT_AIR, SPACE] = ['#a5d8f0', '#f2b48c', '#141f45', '#0b1230'].map((color) => new THREE.Color(color));
  const skyTint = new THREE.Color();
  function placeLights() {
    const near = 1 - farness();
    const { uSun, uAir, uHaze } = uniforms;
    const high = uSun.value.dot(cam.up);
    const day = ease(-0.12, 0.2, high);
    uAir.value.copy(NIGHT_AIR).lerp(DAY_AIR, day).lerp(DUSK_AIR, Math.exp(-(((high - 0.02) / 0.12) ** 2)) * 0.6);
    uHaze.value = ease(0.35, 0.95, near);
    // 비구름은 하늘을 잿빛으로, 안개는 희게, 모래바람은 누렇게 물들인다.
    const { gloom, fog, sand } = weather.now;
    const open = me.under ? 0 : 1;
    const dim = mix(0.16, 1, day);
    uAir.value.lerp(skyTint.set('#8d9cab').multiplyScalar(dim), gloom * 0.75 * open).lerp(skyTint.set(sand > 0.3 ? '#d9ab66' : '#dbe3e6').multiplyScalar(dim * (1 - 0.35 * gloom)), Math.min(fog * (sand > 0.3 ? 1.2 : 0.8), 1) * open);
    if (uniforms.uFlash.value) uAir.value.lerp(skyTint.set('#f0f2ff'), uniforms.uFlash.value * 0.7);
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
    if (cam.fit) way.lerp(back.clone().addScaledVector(cam.up, 0.75).addScaledVector(right, -0.5).normalize(), cam.fit * 0.8).normalize(); // 거울을 볼 때는 얼굴 쪽에서 비춘다.
    const focus = target.copy(here).multiplyScalar(mix(0.0, 1, ease(0.2, 0.7, near)));
    key.target.position.copy(focus);
    key.position.copy(focus).addScaledVector(way, 0.3);
    const veiled = Math.min(gloom + fog * 0.6, 1) * uHaze.value * open; // 해가 구름에 가린 정도
    key.intensity = Math.max(mix(2.3, mix(1.1, 2.5, day), uHaze.value) * (1 - 0.35 * veiled), 2.2 * cam.fit);
    rim.target.position.copy(focus);
    rim.position.copy(focus).addScaledVector(right, 0.8).addScaledVector(up, 0.1).addScaledVector(back, -0.7);
    rim.intensity = mix(1.1, 0.35, uHaze.value);
    const wide = Math.min(Math.max(cam.away * 1.5, mix(16, 5, cam.fit) * BODY), 0.13);
    Object.assign(key.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = wide * 0.002;
    key.shadow.intensity = ease(0.3, 0.8, near) * mix(0.5, 0.9, day) * (1 - 0.72 * veiled);
    renderer.shadowMap.autoUpdate = key.shadow.intensity > 0; // 그림자가 안 보일 만큼 멀면 그리지 않는다.
  }

  const basis = new THREE.Matrix4();
  // 멀리서도 어디 있는지 보이게 조금씩 커진다.
  const bigger = () => BODY * Math.max(1, (cam.away / (32 * BODY * ((me.sailing && rideOf().far) || (me.ferry && (me.ferry.air ? AIRPORT : HARBOR).ride) || 1))) ** 0.8);
  // 헬리콥터에 매달린 동물과 말, 자동차, 포크레인. 안장을 얹은 말과 탈것은 따로 그린다.
  function hang(seconds) {
    const list = [game.horse, ...LAND.filter((id) => RIDES[id].heavy).map((id) => game[id]), ...game.herd].filter((beast) => beast?.aboard);
    if (!me.flying || !list.length || story.on || cam.away > LIFE.reach) {
      sling.hide();
      return [];
    }
    return sling.carry({ list, up: me.up, way: me.forward, air: me.air, pace: me.pace, scale: bigger(), clock: reducedMotion ? 0 : clock, seconds }).filter((beast) => beast !== game.horse && !RIDES[beast.kind]);
  }
  // 자동차를 그린다. 타고 있지 않으면 세워둔 자리에 있다.
  function placeWheels(moved, scale, light, seconds) {
    LAND.forEach((id) => {
      const ride = game[id];
      const on = me.mounted === id;
      const parcel = ride?.trip && parcels.get(id); // 배나 비행기에 실려 가는 차
      const hung = parcel ? parcel.car : me.flying && ride?.aboard && ride.hang;
      const waits = !ride?.aboard && (!ride?.trip || !parcel || parcel.stage === 'queue'); // 땅에 서 있는지
      const visible = Boolean(ride) && !ride.in && (on || ((waits || Boolean(hung)) && !story.on));
      wheels.show(id, visible);
      if (!visible) return;
      const { up, way } = (on && { up: me.up, way: me.forward }) || hung || ride;
      wheels.place({ kind: id, up, way, ground: (on && me.ground) || hung?.high || floorAt(up) || RADIUS, scale: (on && scale) || (hung && hung.big * BODY) || BODY, moved: on ? moved / BODY : 0, steer: on && !story.on ? me.lean : 0, pace: on ? me.roll : 0, rest: !on, hung: Boolean(hung), night: 1 - light, seconds, dig: on && me.dig ? clamp01(me.dig.time / LIFE.dig) : 0, load: id === 'truck' && !story.on ? cellsOf(game.load) / loadRoom() : 0 });
    });
  }
  const uphill = new THREE.Vector3();
  const aside = new THREE.Quaternion(); // 배 위에서 낚시할 때 바라보는 쪽
  function placeWalker(moved, seconds) {
    let climbed = 0; // 이번에 오르내린 높이
    const { object } = walker;
    const { boat } = game;
    const ride = rideOf();
    const scale = bigger();
    object.scale.setScalar(scale);
    object.visible = !(me.ferry?.air && (me.hop?.trip || story.on)) && !((me.lookout || me.sleep) && !story.on); // 비행기나 전망대나 집 안에 있으면 보이지 않는다.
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
      // 배 위에서 낚시할 때는 뱃전 너머를 바라본다.
      if (me.fish) {
        flatten(push.copy(me.fish.spot), me.up);
        aside.setFromRotationMatrix(basis.makeBasis(axis.crossVectors(me.up, push), me.up, push));
      }
      me.aside += ((me.fish ? 1 : 0) - me.aside) * follow(8, seconds);
      if (me.aside > 0.01) object.quaternion.slerp(aside, me.aside);
      me.ground = object.position.length();
    } else if (RIDES[me.mounted]) {
      me.ground = me.ground ? mix(me.ground, floorAt(me.up) || me.ground, follow(18, seconds)) : floorAt(me.up);
      placeWheels(moved, scale, light, seconds);
      const { seat, stand, side } = RIDES[me.mounted];
      object.position.set(side, seat, stand).applyMatrix4(wheels.seatOf(me.mounted).matrixWorld);
      wheels.seatOf(me.mounted).getWorldQuaternion(object.quaternion);
    } else if (me.mounted) {
      me.ground = me.ground ? mix(me.ground, floorAt(me.up) || me.ground, follow(18, seconds)) : floorAt(me.up);
      steed.place({ up: me.up, way: me.forward, ground: me.ground, scale, moved: moved / BODY, clock: reducedMotion ? 0 : clock, seconds, eating: false });
      object.position.set(0, HORSE.seat, 0.02).applyMatrix4(steed.object.matrixWorld);
      object.quaternion.copy(steed.object.quaternion);
    } else {
      const before = me.ground;
      if (!me.hop) me.ground = me.ground ? mix(me.ground, floorAt(me.up) || me.ground, follow(18, seconds)) : floorAt(me.up);
      if (!me.hop && moved) climbed = Math.abs(me.ground - before);
      object.position.copy(me.up).multiplyScalar(me.ground);
      if (!me.ferry?.air && (me.hop?.trip || (me.ferry && story.on))) object.position.addScaledVector(me.forward, HARBOR.stand * scale); // 여객선의 앞쪽 갑판에 선다.
      // 가파른 데서는 어느 쪽으로 가든 비탈을 마주 보고 붙어서 오르내린다.
      const steep = me.hop ? 0 : mountains.steepAt(me.up, 0.5, uphill);
      me.cling = steep > CLIMB.grip[me.cling ? 0 : 1];
      me.grip += ((me.cling ? 1 : 0) - me.grip) * follow(8, seconds);
      push.copy(me.forward);
      if (steep && me.grip > 0.01) push.applyAxisAngle(me.up, me.grip * Math.atan2(axis.crossVectors(me.forward, uphill).dot(me.up), me.forward.dot(uphill)));
      flatten(push, me.up);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(axis.crossVectors(me.up, push), me.up, push));
    }
    if (!RIDES[me.mounted]) placeWheels(moved, scale, light, seconds);
    // 타지 않은 말은 곁에서 풀을 뜯는다.
    const { horse } = game;
    const astride = me.mounted === 'horse';
    if (horse) steed.wear(horse.look || 'horse');
    steed.object.visible = Boolean(horse) && (astride || ((!horse.aboard || Boolean(me.flying && horse.hang)) && !story.on));
    const hung = me.flying && horse?.aboard && horse.hang; // 헬리콥터에 매달린 자리
    if (steed.object.visible && !astride) steed.place({ up: horse.up, way: horse.way, ground: heightAt(horse.up) || RADIUS, scale: BODY, ...(hung && { up: hung.up, way: hung.way, ground: hung.high, scale: hung.big * BODY }), moved: horse.moved || 0, clock: reducedMotion ? 0 : clock, seconds, eating: !horse.moved });
    uniforms.uWalker.value.copy(object.position);
    if (cam.deck) uniforms.uWalker.value.setLength(camera.position.length() + 5 * BODY); // 전망대에 오르는 동안에는 나를 가리는 건물을 비우지 않는다.
    if (me.dance) object.position.addScaledVector(me.up, me.dance.hop * BODY);
    const pose = (me.fish && 'fish') || (me.eat && 'eat') || (me.dance && (me.dance.feast.arms === 'wide' ? 'join' : 'dance')) || (me.work && (me.work.how === 'rope' ? 'lasso' : gatherOf(me.work.node, me.work.how).pose)) || (me.craft && ((me.craft.reap && 'scoop') || (isDish(me.craft.id) && 'stir') || me.craft.errand?.pose || 'craft')) || (me.sailing && ride.pose) || (me.flying && RIDES[sky.kind].pose) || (me.flag && 'craft') || (me.show && 'show') || (me.grip > 0.5 && !riding() && !me.mounted && !me.hop && 'climb') || null;
    if (me.show) {
      me.show.left -= seconds;
      if (me.show.left < 0 || moved) me.show = null;
    }
    // 추운 산이나 눈 덮인 땅에서는 털옷을 입고, 얼음벽에서는 쇠곡괭이를 쥔다.
    const slope = mountains.at(me.up);
    const { lat, lon } = spotOf(me.up);
    walker.wear(Boolean(walker.owned().coat) && ((slope && slope.k > (slope.m.look.cold ?? 9) * 0.9) || biomeAt(lat, lon).color === SNOW));
    const icy = pose === 'climb' && slope && slope.k > (slope.m.look.ice ?? 9) && 'ironpick';
    walker.animate({ moved: (me.sailing && me.pace * ride.speed * seconds) || (me.flying || me.mounted ? 0 : Math.hypot(moved, climbed) / BODY), pose, beat: me.work?.beat || me.craft?.beat || (me.flag && (me.flag.time / 0.5) % 1) || 0, clock, seconds, holding: me.show?.id || icy, seated: me.mounted, steer: story.on ? 0 : me.lean, rod: me.fish && fishing.poseOf(me.fish) });
    uniforms.uAfloat.value += ((me.sailing || me.hop?.trip ? 1 : 0) - uniforms.uAfloat.value) * follow(6, seconds);
    if (!me.sailing && !me.hop?.trip && uniforms.uAfloat.value < 0.01) uniforms.uAfloat.value = 0;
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
    $('spot').hidden = !cam.peek || !far || story.on;
    if (!$('spot').hidden) {
      spare.copy(cam.peek.up).multiplyScalar(RADIUS + BODY * 2).project(camera);
      $('spot').style.transform = `translate(${(spare.x / 2 + 0.5) * width}px, ${(0.5 - spare.y / 2) * height - 8}px) translate(-50%, -100%)`;
      taken.push([spare.x, spare.y]);
    }
    const left = game.herd.find((beast) => !beast.aboard && ranch.waits(beast, me));
    [['moored', boat, me.sailing], ['landed', sky, me.flying], ['tied', horse, astride || horse?.aboard], ['parked', game.car, me.mounted === 'car' || game.car?.aboard], ['dug', game.digger, me.mounted === 'digger' || game.digger?.aboard], ['laden', game.truck, me.mounted === 'truck' || game.truck?.aboard], ['paving', game.paver, me.mounted === 'paver' || game.paver?.aboard], ['leash', left, false]].forEach(([id, parked, used]) => {
      let mark = false;
      const parcel = parcels.get(parked?.kind);
      const at = parcel && parcel.stage !== 'queue' ? parcel.up : parked?.up; // 실려 가는 차는 배나 비행기를 따라간다.
      if (far && !story.on && parked && !used && !parked.in && at.dot(cam.up) > 0.5) {
        $(id).textContent = id === 'leash' ? `묶어둔 ${parked.breed}` : `내 ${RIDES[parked.kind]?.name || parked.breed || '말'}`;
        spare.copy(at).multiplyScalar(RADIUS + BODY * 2).project(camera);
        mark = taken.every(([x, y]) => Math.hypot((spare.x - x) * width, (spare.y - y) * height) > 170);
        if (mark) taken.push([spare.x, spare.y]);
        $(id).style.transform = `translate(${(spare.x / 2 + 0.5) * width}px, ${(0.5 - spare.y / 2) * height - 8}px) translate(-50%, -100%)`;
      }
      $(id).hidden = !mark;
    });
    ring.material.color.set(me.plan?.why ? '#ff7a68' : '#fff6d8');
    if (me.plan) {
      const { id, up } = me.plan;
      ring.visible = heightAt(up) > 0 && !me.plan.fixed; // 터에는 벌써 줄이 둘러 있다.
      ring.position.copy(up).multiplyScalar(heightAt(up) + BODY * 0.095);
      ring.quaternion.setFromUnitVectors(push.set(0, 1, 0), up);
      ring.scale.setScalar(sizeOf(id) * BODY * 1.1);
      return;
    }
    const node = me.target || (me.prey && me.ways.length ? me.prey : null);
    ring.visible = Boolean(node) && !['dig', 'wall', 'crag', 'clam'].includes(node.kind) && cam.away < LIFE.reach && !me.craft && !me.hop;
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
    const paints = { wood: ['#e0bd86', '#a9763f', '#5fa050'], stone: ['#b4b6b8', '#8f9294'], iron: ['#b5623c', '#8d9cb0', '#7d4a37'], hide: ['#d9c39a', '#b9a47c'], water: ['#8fd8f2', '#d9f3fb'], clam: ['#cdb994', '#8a7a5c', '#d9f3fb'], spark: ['#ffd45e', '#ff8a2e', '#fff1c0'], leaf: ['#5fa050', '#4f8f46', '#7ab35c'], dust: ['#e6d9bd', '#cbb98f', '#8fb070'] };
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
  /* 소리. 만드는 것은 sound.js이고 여기서는 지금 어디에서 무엇을 하는지만 알려준다. */
  const [earSpot, earLast] = [new THREE.Vector3(), new THREE.Vector3()]; // 소리가 나는 자리, 앞 장면에 내가 있던 자리
  let [swift, moo] = [0, 6]; // 여객선이나 비행기가 얼마나 빨리 가는지(1초에 키의 몇 배), 다음 동물이 울 때까지 남은 시간(초)
  // 그 자리의 소리가 어떻게 들리는지. near: 크기(0~1), side: 화면의 왼쪽(-1)인지 오른쪽(1)인지
  function hearAt(up) {
    const far = (up.distanceTo(me.up) * RADIUS) / BODY;
    earSpot.copy(up).multiplyScalar(RADIUS).project(camera);
    return { near: (1 - 0.8 * farness()) / (1 + (far / SOUND.far) ** 2), side: Math.min(Math.max(earSpot.x, -1), 1) * 0.7 };
  }
  const closestTo = (list) => list.reduce((best, up) => (!best || up.distanceTo(me.up) < best.distanceTo(me.up) ? up : best), null);
  // 발밑이 무엇인지
  function footing(lat, lon) {
    if (me.under || me.atop || roads.under(me.up) || halls.at(me.up) || mountains.at(me.up)?.rise > 1.5) return 'road';
    const { color, tree, many } = biomeAt(lat, lon);
    if (color === SNOW || tree === 'snowy') return 'snow';
    return (tree === 'palm' && 'sand') || (many > 0.9 && 'jungle') || 'grass';
  }
  // 곁을 지나는 기차나 짐차, 버스. 기차가 먼저다.
  function passingBy() {
    const trains = [...freight.trains.values()].filter((train) => train?.track && train.stops?.length > 1);
    const near = trains.map((train) => ({ steam: true, speed: clamp01(train.pace / HAUL.train.speed), ...hearAt(train.track.at(new THREE.Vector3(), train.head)) })).sort((a, b) => b.near - a.near)[0];
    if (near?.near > 0.1) return near;
    const cars = [...freight.cars(), ...transit.cars()].filter(({ up, pace: fast }) => up && fast > 0.4);
    const up = closestTo(cars.map((car) => car.up));
    return up && { speed: clamp01(cars.find((car) => car.up === up).pace / HAUL.truck.speed), ...hearAt(up) };
  }
  // on: 놀고 있는지, near: 가까이에서 보는지(0~1), night: 밤인지(0~1), month: 0~12, coast: 해안까지 거리(도. 바다가 +), high: 산에서 얼마나 높은지(키), trees: 둘레에 나무가 많은지(0~1)
  // ground: 발밑, fire: 가까운 모닥불, ride: 타고 있는 것(걸으면 'walk'), speed: 얼마나 빨리 가는지(0~1), burn: 열기구의 불, spin: 헬리콥터의 날개, passing: 지나가는 차, village: 곁에 사람이 사는지
  function surround() {
    const on = game.playing && !story.on;
    if (!on) return { place: '길', on, lat: 0, month: 6 };
    const { lat, lon } = spotOf(me.up);
    const { ferry } = me;
    let trees = 0;
    nature.around(me.up, 6 * BODY, ({ kind, gone }) => { if (!gone && TREE_KINDS.includes(kind)) trees += 1; });
    const fire = closestTo(homes.list.filter(({ kind }) => kind === 'hearth' || kind === 'fire' || kind === 'kitchen').map(({ up }) => up));
    const aloft = me.flying || ferry?.air;
    const spin = me.spin && (me.flying ? me.spin : me.spin * hearAt(game.sky.up).near);
    return {
      on, lat, place: (aloft && '하늘') || ((me.sailing || ferry) && '바다') || shown.where || '', near: 1 - farness(), night: 1 - ease(-0.12, 0.2, uniforms.uSun.value.dot(me.up)),
      month: (LIFE.startMonth + game.months) % 12, coast: coastAt(me.up), high: Math.max(mountains.at(me.up)?.rise || 0, 0), trees: clamp01(trees / 12), ground: footing(lat, lon),
      fire: fire && farFrom({ up: fire }) < 14 * BODY ? hearAt(fire) : null, cave: Boolean(me.under), row: me.sailing && rideOf().pose === 'row', spin, passing: passingBy(),
      ride: (ferry && (!ferry.air ? 'ferry' : ferry.kind === 'prop' ? 'plane' : 'jet')) || (me.flying && game.sky.kind) || (me.sailing && 'boat') || me.mounted || 'walk',
      speed: (ferry && clamp01(swift / 40)) || (me.sailing || me.flying ? me.pace : me.roll), burn: me.flying ? (me.landing ? 0.3 : 0.5 + 0.5 * clamp01((airOver(me.up) - me.air) / (4 * BODY))) : 0,
      feast: Boolean(feasts.now()) && farFrom(feasts.now()) < 45 * BODY,
      foot: shown.foot, rain: weather.now.rain, storm: weather.now.gloom > 0.7 ? weather.now.wind : 0, gale: weather.now.wind,
      village: homes.list.some((item) => (item.kind === 'fire' || item.folks?.length) && farFrom(item) < 22 * BODY),
    };
  }
  function listen(moved, seconds) {
    swift += (Math.min((earLast.distanceTo(me.up) * RADIUS) / BODY / Math.max(seconds, 0.001), 60) - swift) * follow(4, seconds);
    earLast.copy(me.up);
    if (Math.floor(clock * 4 + 0.15) !== Math.floor((clock - seconds) * 4 + 0.15)) sound.hear(surround());
    sound.update(seconds, story.on || me.hop ? 0 : moved / BODY);
    // 가까이에 있는 동물이 가끔 운다.
    moo -= seconds;
    if (moo > 0 || !game.playing || story.on || me.under) return;
    moo = 5 + 9 * Math.random();
    const beside = [...beasts.list.filter(({ gone }) => !gone), ...game.herd, ...homes.list.filter(({ herd }) => herd?.length).map(({ up, herd }) => ({ up, kind: herd[0].kind }))].filter((beast) => farFrom(beast) < 11 * BODY);
    const beast = beside[Math.floor(Math.random() * beside.length)];
    if (beast) sound.play(beast.kind, { up: beast.up, loud: 0.7 });
  }
  // 가만히 있어도 시간은 흐른다. 창을 읽거나 자리와 옷을 고르는 동안에는 멈춘다.
  const paused = () => Boolean(me.plan || me.fit || cam.show || cam.peek || talking() || menuOpen() || quests.shown() || lore.shown() || !$('pack').hidden || $('sign').open || $('news').open);
  function frame(now) {
    watchPace(now - last);
    const seconds = Math.min(Math.max(now - last, 0) / 1000, 0.1);
    last = now;
    clock += seconds;
    let moved = 0;
    if (soon.length && !game.playing && !story.on) preview(0.003);
    if (story.on) {
      tunnels.sync();
      moved = story.update(seconds);
      growTrees();
    } else if (game.playing && !$('ask').open && !$('building').open && !$('dusk').open && cam.start > 0.6) {
      const since = game.months;
      mindTunnel(seconds);
      moved = cam.show ? 0 : move(seconds);
      pave(moved);
      blow();
      hop(seconds);
      lead(seconds);
      work(seconds);
      dig(seconds);
      craft(seconds);
      crumble(seconds);
      flagging(seconds);
      dancing(seconds);
      angling(seconds);
      eating(seconds);
      sleeping(seconds);
      if (!paused()) game.months = Math.max(game.months, since + seconds / LIFE.monthSeconds); // 걷거나 일해서 벌써 흘렀으면 겹쳐 흐르지 않는다.
      digest(since, seconds);
      aim(moved);
      if (talk.at() && talk.at().folk.up.distanceTo(me.up) * RADIUS > 4.5 * BODY) talk.close();
      if (meet.at() && meet.at().up.distanceTo(me.up) * RADIUS > 5 * BODY) meet.close();
      mindDeck();
      findTarget();
      showLift();
      showPrey();
      showDance();
      showCast();
      showLook();
      showMount();
      showLay();
      showAge();
      // 1초에 네 번 하는 일. 한 장면에 몰리면 멈칫하니 서로 다른 장면에서 한다. at: 언제 하는지(0~1)
      const beat = (at) => Math.floor(clock * 4 + at) !== Math.floor((clock - seconds) * 4 + at);
      if (beat(0)) {
        showWhere();
        meetLand();
        meetPeak();
        lookAround();
        showNews();
        sights.tidy();
        viewClimb();
        rainTrees();
        growTrees();
        thinStands();
        meetFeast();
        meetRelic();
        findLuck();
      }
      if (beat(0.3)) {
        const beside = store.still(() => Object.keys(BOXES).filter(store.open).join()); // 짐칸과 창고가 가까워지거나 멀어지면 가방 줄을 다시 쓴다.
        // 만들기 화면은 달라진 것이 있을 때와 1초에 한 번만 다시 쓴다.
        const late = !$('pack').hidden && !(clock - shown.pack < 1);
        if (town.grow(game.months, !me.flying && town.around(me)) || beside !== shown.beside || late) {
          pack.refresh();
          shown.pack = clock;
        }
        shown.beside = beside;
      }
      if (beat(0.55)) {
        showMine();
        spotNigh();
        me.cast = castSpot();
        if (quests.shown() && !(clock - shown.quests < 1)) {
          quests.refresh();
          shown.quests = clock;
        }
      }
      if (beat(0.8)) {
        store.still(wordMarks);
        wordTags();
      }
      sinceSave += seconds;
      if (sinceSave > 8) save();
      game.tally[(me.sailing && 'sail') || (me.flying && 'fly') || (me.mounted === 'horse' && 'ride') || me.mounted || 'walk'] += (moved / RADIUS) * EARTH_KM;
      if (lastSpot.distanceTo(me.up) * RADIUS > FILM.step) step(0);
      if (game.months >= WHOLE && !game.ended && cam.start === 1 && !me.craft && !me.work && !me.hop && !cam.show && !talking() && !document.querySelector('dialog[open]')) growOld();
    }
    fall(seconds);
    chips.update(seconds);
    uniforms.uTime.value = clock;
    uniforms.uYear.value = story.on ? story.year : ((LIFE.startMonth + game.months) / 12) % 1;
    daylight.point(story.on ? story.turn : turnsNow(), uniforms.uYear.value);
    moveCamera(seconds);
    mindParcels(seconds);
    packs.update({ me, on: game.playing && !story.on, away: cam.away, seconds });
    beasts.update({ me: { up: me.up, steps: moved > 0 || Boolean(me.work) }, seen: game.playing && !story.on && cam.start === 1 && cam.away < LIFE.reach && !me.flying, guests: game.playing ? [...ranch.guests({ me, away: cam.away, film: story.on, out: packs.out, clock, seconds }), ...packs.guests(), ...hang(seconds)] : [], clock, seconds });
    if (game.playing) placeWalker(moved, seconds);
    feasts.update({ on: game.playing && !story.on && cam.start > 0.7, up: me.up, months: game.months, light: ease(-0.12, 0.2, uniforms.uSun.value.dot(me.up)), away: cam.away, dancing: Boolean(me.dance), wind: wind.way, pixels: renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360)), clock, seconds });
    fishing.update({ me: { up: me.up, forward: me.fish ? flatten(push.copy(me.fish.spot), me.up) : me.forward }, on: game.playing && !story.on && cam.start > 0.7, away: cam.away, clock, seconds });
    chance.update({
      on: game.playing && !story.on && cam.start > 0.7, up: me.up, months: game.months, away: cam.away, night: uniforms.uSun.value.dot(me.up) < -0.05, light: ease(-0.12, 0.2, uniforms.uSun.value.dot(me.up)),
      // 다른 안내를 읽는 중이면 조금 기다린다.
      free: !busyHere() && !me.atop && !me.hop && !me.fit && !cam.show && !cam.peek && !talking() && clock - (shown.told ?? -9) > 5, busy: Boolean(meet.at()), storm: weather.kind() === 'storm' && weather.now.gloom > 0.8 && !me.under, clock, seconds,
      home: () => homes.list.some((item) => item.mine && RECIPES[item.kind].group === 'home' && farFrom(item) < MOON.near * BODY),
    });
    const fronts = airing(moved, seconds);
    placeLights();
    smoke.update({ list: game.playing && !reducedMotion && cam.away < LIFE.reach * 2 ? [...(me.craft?.hill ? [{ up: me.craft.up, way: me.forward, smoke: [0, 0.4, 0], big: 2.2 }] : []), ...(charred.up ? [{ up: charred.up, way: me.forward, smoke: [0, -0.3, 0], big: 0.8 }] : []), ...craters.filter(({ peak }) => peak.k && !peak.cut && farFrom(peak) < 160 * BODY), ...(cam.away < LIFE.close ? worksNow().filter((place) => shapeOf(place).smoke && (!RECIPES[place.kind].power || place.fuel > 0) && !place.off && !place.short && !place.ample && farFrom(place) < LIFE.reach) : [])] : [], wind: wind.way, clock, light: ease(-0.12, 0.2, uniforms.uSun.value.dot(cam.up)) });
    nature.update(camera.position, cam.away);
    mountains.update(camera.position, seconds);
    if (game.peaks.length || me.flag || filmPeaks.length) showFlags();
    homes.update(cam.away, seconds, camera);
    crops.update({ months: game.months, away: cam.away, year: story.on ? story.year : null });
    roads.update(cam.away);
    wall.update(cam.away);
    if (canals.plan() && game.playing && !story.on) dryOff();
    villages.update({ away: cam.away, me, clock, seconds });
    freight.update({ me: game.playing && !story.on ? me : null, on: game.playing && (!story.on || story.card), away: cam.away, seconds, light: ease(-0.12, 0.2, uniforms.uSun.value.dot(cam.up)), still: reducedMotion, others: [...transit.cars(), ...streets.cars()] });
    transit.update({ me: game.playing && !story.on ? me : null, on: game.playing && (!story.on || story.card), away: cam.away, seconds, still: reducedMotion, others: [...freight.cars(), ...streets.cars()] });
    streets.update({ at: cam.up, me: game.playing && !story.on ? me : null, on: game.playing && (!story.on || story.card), away: cam.away, months: game.months, clock, seconds, still: reducedMotion, night: uniforms.uSun.value.dot(cam.up) < -0.05, others: [...freight.cars(), ...transit.cars()] });
    if (me.ferry) me.ferry.k = bigger() / BODY;
    const sent = story.on ? [] : [...parcels.values()].filter(({ stage }) => stage !== 'queue');
    harbors.update({ on: game.playing, film: story.on && !story.card, away: cam.away, at: cam.up, seconds, still: reducedMotion, liner: me.ferry?.air ? null : me.ferry, parcels: sent.filter(({ air }) => !air), clock: reducedMotion ? 0 : clock });
    airports.update({ on: game.playing, film: story.on && !story.card, away: cam.away, at: cam.up, seconds, still: reducedMotion, liner: me.ferry?.air ? me.ferry : null, parcels: sent.filter(({ air }) => air) });
    town.update({ away: cam.away, me, clock, seconds, seen: game.playing && !story.on && cam.start === 1 && !me.flying });
    placeMarks();
    placeTags();
    listen(moved, seconds);
    earth.clouds.update(clock, story.on ? [{ up: story.look, wide: 0.34 }] : (game.playing && [{ up: me.up, wide: mix(0.3, 0.05, farness()) }]) || [], 1, camera, fronts);
  }
  // 한 장면에서 탈이 나도 게임이 통째로 멈추지 않게 그 자리만 건너뛴다. 잇달아 나면 새로고침하라고 한 번 말해준다.
  let trips = 0; // 잇달아 탈이 난 장면 수
  function attempt(job) {
    try {
      job();
      return true;
    } catch (error) {
      if (!trips) console.error(error);
      return false;
    }
  }
  function tick(now) {
    const smooth = [() => frame(now), () => renderer.render(scene, camera)].map(attempt).every(Boolean);
    trips = smooth ? 0 : trips + 1;
    if (trips === LIFE.trips) attempt(() => signs.tell({ title: '앗, 지구가 잠깐 멈칫했어요', text: '새로고침하면 방금 하던 데서 이어서 살 수 있어요', ok: '알겠어요' }));
  }
  function resize() {
    [width, height] = [stage.clientWidth, stage.clientHeight];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, SHARP.most, Math.max(Math.sqrt(SHARP.dots / (width * height)), 1)) * pace.cut);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = lens();
    camera.updateProjectionMatrix();
  }

  resize();
  new ResizeObserver(resize).observe(stage);
  openTitle();
  await renderer.compileAsync(scene, camera);
  let hidden = 3; // 처음 몇 장면은 느려서 로딩 화면 뒤에서 그린다.
  last = performance.now();
  renderer.setAnimationLoop((now) => {
    tick(now);
    if (!hidden) return;
    hidden -= 1;
    if (!hidden) $('status').classList.add('done');
  });
  return { streets, fishing, sound, weather, feasts, chance, meet, packs, lodes, tunnels, game, me, cam, nature, heightAt, uniforms, renderer, scene, camera, begin, coastAt, act, pack, homes, crops, villages, story, look, relics, store, fleet, wheels, wind, beasts, ranch, harbors, airports, hugShore, hugStrip, setOff, walker, wardrobe, town, freight, transit, roads, mountains, sights, halls, wall, canals, askOf, chaptersIn };
}

// 콘솔에서 들여다볼 때 쓴다.
const life = init().catch((error) => {
  console.error(error);
  $('status').textContent = '지구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.';
});
