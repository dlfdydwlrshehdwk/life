// 내 마을: 이웃이 이사 오고, 일터에 재료가 쌓이고, 창고에 모인다.
//
// 따로 목록을 두지 않고 homes.list에 있는 내 건물에 붙여 적는다. 저장도 건물과 같이 된다.
//   집: folk 사는 이웃 { name, from 살던 마을, at 이사 온 때(달) }   일터: stock 문 앞에 쌓인 개수, part 만들다 만 것(0~1)   창고: bag 담긴 것
// 무엇이 얼마나 쌓이는지는 making.js의 RECIPES에 있다. yields: { item, month 한 달에 몇 개, keep 문 앞에 쌓아두는 한도 }, keeps: 창고의 칸 수

// 여기 숫자를 바꾸면 느낌이 달라진다.
const TOWN = {
  near: 60 * BODY, // 집, 일터, 창고가 이만큼 가까우면 한 마을로 친다.
  wait: 1.5, // 살 집과 일터가 갖춰지고 이웃 한 집이 이사 올 때까지(달)
  speed: 1.9 * BODY, // 이웃이 1초에 걷는 거리
  commute: 22 * BODY, // 집이 일터에서 이보다 멀면 밤에 일터에서 잔다.
  see: 70 * BODY, // 이만큼 가까운 이웃만 그린다.
};

// 이웃의 이름. 살던 마을의 나라에 맞춰 짓는다.
const NAMES = {
  대한민국: ['순이', '돌쇠', '달래', '복동이', '분이', '만복이'],
  일본: ['하나', '타로', '소라', '겐지', '유키', '사쿠라'],
  중국: ['메이', '웨이', '링', '준', '란', '샤오'],
  우즈베키스탄: ['티무르', '굴리', '아지즈', '닐루', '라노', '다니요'],
  인도: ['프리야', '라지', '키란', '아누', '데브', '미라'],
  이집트: ['네페르', '하피', '누르', '오마르', '라일라', '사미'],
  프랑스: ['마리', '루이', '클로에', '엘로이', '소피', '장'],
  페루: ['마이타', '킬랴', '이낙', '수마', '와이라', '아마루'],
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
  crate(kit) {
    kit.box(0.4, 0.36, 0.4, 0, 0.01, 0, '#b98449');
    [-0.19, 0.19].forEach((x) => [-0.19, 0.19].forEach((z) => kit.box(0.06, 0.39, 0.06, x, 0, z, '#6b4c34')));
    [0, 0.34].forEach((y) => [-0.2, 0.2].forEach((z) => kit.box(0.36, 0.05, 0.03, 0, y, z, '#8a5c34')));
    kit.box(0.34, 0.02, 0.34, 0, 0.36, 0, '#dcc79a');
  },
};

// 돌려주는 것: { mates() 이웃이 사는 집들, works() 재료가 쌓이는 일터들, depots() 창고들, coming() 이웃이 이사 올 때까지 남은 달(없으면 null), start(지금 달), grow(지금 달), update, … }
// onMove(집): 이웃이 이사 왔을 때, onStrike(일터, 자리, 사람 자리): 이웃이 한 번 두드릴 때
function buildTown({ scene, mergeGeometries, uniforms, heightAt, nature, homes, villages, game, onMove, onStrike }) {
  const gap = (a, b) => a.up.distanceTo(b.up) * RADIUS;
  const mine = (fits) => homes.list.filter((item) => item.mine && item.built === 1 && fits(RECIPES[item.kind])).sort((a, b) => a.no - b.no);
  const houses = () => mine(({ group }) => group === 'home');
  const mates = () => houses().filter(({ folk }) => folk);
  const works = () => mine(({ yields }) => yields);
  const depots = () => mine(({ keeps }) => keeps);
  const callers = () => mine(({ group, keeps }) => group === 'work' && !keeps); // 이웃을 부르는 곳. 대장간도 들어간다.
  const boxOf = (depot) => ({ things: (depot.bag ||= emptyBag()), size: RECIPES[depot.kind].keeps });
  const depotsBy = (item) => depots().filter((depot) => gap(depot, item) < TOWN.near).sort((a, b) => gap(a, item) - gap(b, item));

  // 이웃이 들어올 빈집. 빈집 하나는 언제나 내 집으로 남긴다.
  function vacancy() {
    const empty = houses().filter(({ folk }) => !folk);
    const near = callers();
    return empty.length < 2 ? undefined : empty.reverse().find((house) => near.some((work) => gap(work, house) < TOWN.near));
  }
  // 도와준 마을에서 온다. 아직 도운 마을이 없으면 가장 가까운 마을에서
  function settler(house) {
    const known = villages.list.filter(({ id }) => game.villages[id]);
    const from = known.length ? known[Math.floor(scatter(house.no + 0.3) * known.length)] : villages.list.reduce((a, b) => (gap(b, house) < gap(a, house) ? b : a));
    const taken = mates().map(({ folk }) => folk.name);
    const names = NAMES[from.home];
    const first = Math.floor(scatter(house.no + 0.7) * names.length);
    const name = names.map((_, i) => names[(first + i) % names.length]).find((each) => !taken.includes(each)) || names[first];
    return { name, from: from.id, at: +game.coming.toFixed(2) };
  }

  // 일터마다 가까이 사는 이웃 한 명씩. 먼저 온 이웃이 먼저 지은 일터를 맡는다. 새 이웃이 와도 하던 일이 바뀌지 않는다.
  let crew = new Map();
  function gather() {
    crew = new Map();
    const jobs = works();
    mates().sort((a, b) => a.folk.at - b.folk.at).forEach((house) => {
      const work = jobs.find((job) => !crew.has(job) && gap(job, house) < TOWN.near);
      if (work) crew.set(work, house);
    });
  }

  const workBy = (house) => [...crew].find(([, home]) => home === house)?.[0];

  let since = 0; // 여기까지 셈한 때(달)
  // 시간이 흐른 만큼 이웃이 오고 재료가 쌓인다. 달라진 것이 있으면 true
  function grow(now) {
    const passed = Math.max(now - since, 0);
    since = now;
    let changed = false;
    let house = vacancy();
    if (house) game.coming ||= now + TOWN.wait;
    while (house && now >= game.coming) {
      house.folk = settler(house);
      game.coming += TOWN.wait;
      changed = true;
      gather();
      onMove(house);
      house = vacancy();
    }
    if (!house) game.coming = 0;
    gather();
    works().forEach((work) => {
      const { item, month, keep } = RECIPES[work.kind].yields;
      const boxes = depotsBy(work).map(boxOf);
      const before = work.stock || 0;
      work.part = (work.part || 0) + (crew.has(work) ? passed * month : 0);
      const made = Math.floor(work.part);
      work.part -= made;
      // 창고가 있으면 창고로, 넘치면 문 앞에. 문 앞도 차면 쉰다.
      let left = before + made;
      boxes.forEach(({ things, size }) => {
        const n = Math.min(left, roomFor(things, size, item));
        things[item] += n;
        left -= n;
        changed ||= n > 0;
      });
      work.stock = Math.min(left, Math.max(keep, before));
      if (work.stock >= keep) work.part = 0;
      changed ||= work.stock !== before;
    });
    return changed;
  }
  const fullOf = (work) => (work.stock || 0) >= RECIPES[work.kind].yields.keep;

  // 그 물건을 n개 넘게 쌓아둔 가까운 곳. 재료가 모자랄 때 알려준다.
  function keeping(item, n, me) {
    const has = (place) => (RECIPES[place.kind].keeps ? boxOf(place).things[item] : (RECIPES[place.kind].yields.item === item && place.stock) || 0) >= n;
    return [...depots(), ...works()].filter(has).sort((a, b) => gap(a, me) - gap(b, me))[0];
  }

  /* ---------- 이웃 그리기 ---------- */

  const paint = buildPaint(uniforms);
  const looks = Object.fromEntries(Object.keys(FOLK).map((home) => {
    const mesh = new THREE.InstancedMesh(buildFolk(mergeGeometries, paint, home).geometry, paint, 24);
    Object.assign(mesh, { count: 0, castShadow: true, frustumCulled: false, visible: false });
    scene.add(mesh);
    return [home, mesh];
  }));
  const stony = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'stone');
  const piles = Object.fromEntries(Object.entries(PILE_MODELS).map(([kind, make]) => {
    const kit = landmarkKit(THREE);
    make(kit);
    const mesh = new THREE.InstancedMesh(mergeGeometries(kit.parts), stony, 200);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false, visible: false });
    scene.add(mesh);
    return [kind, mesh];
  }));
  const [goal, look, side, push, spot] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const [matrix, lean] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const flat = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();

  // 집 앞에서 서성일 빈자리
  function yardOf(house) {
    const { size } = HOME_SIZE[house.kind];
    const open = [[0, size + 0.9], [1.1, size + 0.7], [-1.1, size + 0.7], [size + 0.9, 0.3], [-size - 0.9, 0.3]].find((at) => {
      const up = spotBy(spot, house, at);
      let free = heightAt(up) > 0;
      nature.around(up, 0.012, (node, distance) => { if (node !== house.node) free &&= distance > (TREE_KINDS.includes(node.kind) ? node.size * 0.12 : node.size * 0.8) + BODY * 0.4; });
      return free;
    });
    return open || [0, size + 0.5];
  }
  // 이웃 하나를 옮긴다. walk: { up 자리, way 앞쪽, size 보이는 크기 0~1, beat 두드리는 박자, yard 서성일 자리, heed 나를 바라볼 시간(초), node 눌렀을 때 }
  function stir(house, { me, clock, seconds, seen }) {
    const work = workBy(house);
    const night = uniforms.uSun.value.dot(house.up) < -0.05;
    const lodge = work && gap(work, house) > TOWN.commute ? work : house; // 밤에 들어가는 곳
    const walk = (house.walk ||= { up: new THREE.Vector3(), way: new THREE.Vector3(), size: 0, beat: scatter(house.no), chats: 0, heed: 0, yard: null, checked: -9 });
    if (clock - walk.checked > 4 || clock < walk.checked) Object.assign(walk, { checked: clock, yard: yardOf(house) });
    const slow = clock * 0.22 + house.no;
    if (night) spotBy(goal, lodge, [0, HOME_SIZE[lodge.kind].size * 0.8]);
    else if (work) spotBy(goal, work, HOME_SIZE[work.kind].post);
    else spotBy(goal, house, [walk.yard[0] + 0.7 * Math.sin(slow), walk.yard[1] + 0.25 * Math.sin(slow * 1.7)]);
    let far = walk.up.distanceTo(goal) * RADIUS;
    // 처음 보이거나 너무 멀면 걸어오지 않고 바로 그 자리에 있는다.
    if (!walk.node || !walk.seen || far > TOWN.commute * 1.2) {
      walk.up.copy(goal);
      Object.assign(walk, { size: night ? 0 : 1, node: { kind: 'mate', up: walk.up, size: BODY, house } });
      flat(walk.way.copy((work || house).way), walk.up);
      far = 0;
    }
    walk.seen = true;
    const close = walk.up.distanceTo(me.up) * RADIUS;
    walk.heed = Math.max(walk.heed - seconds, 0);
    // 말을 걸면 잠깐 하던 일을 멈추고 바라본다. 일이 없는 이웃은 다가가기만 해도 바라본다.
    const wait = seen && !night && close < BODY * 1.7 && (walk.heed > 0 || !work);
    const working = !night && !wait && work && far < BODY * 0.3;
    let moved = 0;
    if (!wait && far > BODY * 0.02) {
      moved = Math.min(far, (work || night || far > BODY * 1.5 ? TOWN.speed : TOWN.speed * 0.3) * seconds);
      flat(look.subVectors(goal, walk.up), walk.up);
      walk.up.addScaledVector(look, moved / RADIUS).normalize();
      // 나무나 건물은 옆으로 비켜 간다. 다 왔으면 그냥 들어선다.
      if (far > BODY * 2.6) nature.around(walk.up, 0.012, (node, distance) => {
        const room = (TREE_KINDS.includes(node.kind) ? node.size * 0.08 : node.size * (node.kind === 'mountain' ? 0.8 : 1)) + BODY * 0.2;
        if (distance >= room) return;
        flat(push.subVectors(walk.up, node.up), walk.up);
        side.crossVectors(walk.up, push).multiplyScalar(side.dot(look) < 0 ? -1 : 1);
        walk.up.copy(node.up).addScaledVector(push, room / RADIUS).addScaledVector(side, (moved * 0.9) / RADIUS).normalize();
      });
      if (!heightAt(walk.up)) walk.up.copy(goal);
    }
    const inside = night && far < BODY * 0.6;
    walk.size += ((inside ? 0 : 1) - walk.size) * follow(inside ? 7 : 5, seconds);
    walk.inside = inside;
    // 바라보는 쪽
    if (wait) flat(look.subVectors(me.up, walk.up), walk.up);
    else if (working) flat(look.subVectors(spotBy(spot, work, HOME_SIZE[work.kind].craft), walk.up), walk.up);
    else if (!moved) look.copy(walk.way);
    walk.way.lerp(look, follow(9, seconds));
    flat(walk.way, walk.up);
    // 천천히 몸을 젖혔다가 빠르게 숙인다.
    let bow = 0;
    if (working && !fullOf(work)) {
      const before = walk.beat;
      walk.beat = (walk.beat + seconds / 1.25) % 1;
      const loom = work.kind === 'loom';
      bow = loom ? 0.1 + 0.08 * Math.sin(walk.beat * Math.PI * 4) : ease(0.42, 0.6, walk.beat) * 0.6 - ease(0, 0.42, walk.beat) * 0.22 - ease(0.7, 1, walk.beat) * 0.38;
      if (seen && !loom && before < 0.58 && walk.beat >= 0.58 && close < BODY * 16) onStrike(work, spot, walk.up);
    }
    const brisk = moved > BODY * 0.6 * seconds;
    const hop = brisk ? Math.abs(Math.sin(clock * 9 + house.no)) * 0.07 : (wait && Math.abs(Math.sin(clock * 5)) * 0.05) || 0;
    const mesh = looks[villages.list.find(({ id }) => id === house.folk.from).home];
    if (walk.size < 0.03 || mesh.count >= mesh.instanceMatrix.count) return;
    matrix.makeBasis(side.crossVectors(walk.up, walk.way), walk.up, walk.way).multiply(lean.makeRotationX(bow));
    matrix.scale(push.setScalar(BODY * walk.size)).setPosition(push.copy(walk.up).multiplyScalar((heightAt(walk.up) || RADIUS) + BODY * hop));
    mesh.setMatrixAt(mesh.count, matrix);
    mesh.count += 1;
  }

  let stacked = ''; // 지금 그려둔 더미
  function showPiles(near) {
    const list = near ? [...works().map((work) => {
      const { item, keep } = RECIPES[work.kind].yields;
      return { place: work, kind: item, part: (work.stock || 0) / keep };
    }), ...depots().map((depot) => {
      const { things, size } = boxOf(depot);
      return { place: depot, kind: 'crate', part: cellsOf(things) / size };
    })] : [];
    const words = list.map(({ place, part }) => `${place.no} ${Math.ceil(part * HOME_SIZE[place.kind].pile.length)}`).join();
    if (words === stacked) return;
    stacked = words;
    Object.values(piles).forEach((mesh) => { mesh.count = 0; });
    list.forEach(({ place, kind, part }) => {
      const { pile } = HOME_SIZE[place.kind];
      const mesh = piles[kind];
      const floor = heightAt(place.up) || RADIUS;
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
    mates, works, depots, depotsBy, keeping, vacancy, boxOf, fullOf, grow,
    crewOf: (work) => crew.get(work), // 그 일터에서 일하는 이웃의 집
    workBy, // 그 집 이웃이 일하는 일터
    // 가까이에서 일하지 않는 이웃이 남는지
    idle: () => mates().filter((house) => ![...crew.values()].includes(house)),
    coming: () => (game.coming ? Math.max(game.coming - game.months, 0) : null),
    callersBy: (me) => callers().sort((a, b) => gap(a, me) - gap(b, me)),
    around: (place) => callers().some((work) => gap(work, place) < TOWN.near),
    // 지금 보이는 이웃 가운데 말을 걸 수 있는 사람들
    folks: () => mates().filter(({ walk }) => walk?.seen && !walk.inside).map(({ walk }) => walk.node),
    start(now) {
      since = now;
      gather();
    },
    // seen: 놀이 중이라 조각이 튀고 바라봐도 되는지
    update({ away, me, clock, seconds, seen }) {
      if (Math.abs(clock - checked) > 0.25) {
        checked = clock;
        gather();
        showPiles(away < HOME_LOOK.grow);
      }
      const near = away < TOWN.see;
      Object.values(looks).forEach((mesh) => { mesh.count = 0; });
      mates().forEach((house) => {
        const by = near && (gap(house, me) < TOWN.see || (house.walk?.seen && gap(house.walk, me) < TOWN.see) || (workBy(house) && gap(workBy(house), me) < TOWN.see));
        if (by) stir(house, { me, clock, seconds, seen });
        else if (house.walk) house.walk.seen = false;
      });
      Object.values(looks).forEach((mesh) => {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
      });
    },
  };
}

// 이웃이 건네는 말. work: 일하는 곳, full: 쌓아둘 데가 없는지, stored: 가까이에 창고가 있는지
function chatOf({ folk, no, walk }, { work, full, stored }) {
  const from = VILLAGES[folk.from].name;
  const lines = [
    ...((work && {
      lumber: ['도끼질은 저한테 맡기고 여행 다녀오세요', '오늘 벤 나무도 차곡차곡 쌓아뒀어요'],
      quarry: ['돌은 결을 보고 쪼개야 해요', '집 지을 때 쓸 돌은 걱정 마세요'],
      loom: ['이번 옷감은 색이 참 곱게 나왔어요', '옷감은 어느 마을에 가져가도 잘 팔려요'],
    }[work.kind]) || ['저도 일할 곳이 있으면 좋겠어요. 일터를 지어주세요', '오늘은 집 앞에서 쉬고 있어요']),
    `${from}에서 왔어요. 여기도 참 마음에 들어요`,
    '밤에 멀리서도 보이게 창에 불을 켜둘게요',
  ];
  if (full) lines.unshift(stored ? '창고가 꽉 차서 쉬고 있어요. 재료를 좀 꺼내 가세요' : '쌓아둘 데가 없어서 쉬고 있어요. 가져가시거나 창고를 지어주세요');
  // 자리가 꽉 찬 것은 다른 말보다 먼저 알려준다.
  const line = lines[full && !walk.full ? 0 : (no + walk.chats) % lines.length];
  Object.assign(walk, { full, chats: walk.chats + 1, heed: 3 });
  return `${folk.name}: ${line}`;
}
