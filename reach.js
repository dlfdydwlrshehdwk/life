// 닿는 거리: 집, 일터, 창고가 서로 이어지는 거리(TOWN.near)를 땅에 점선으로 두르고, 그 안에 무엇이 있는지와 일터에 무엇이 갖춰졌는지를 알려준다.

// dashes: 점선의 토막 수, steps: 토막마다 땅을 따라 꺾이는 횟수, fill: 한 칸에서 토막이 차지하는 몫, thick: 굵기(키), lift: 땅에서 띄우는 높이(키), slip: 이만큼 움직이면 다시 두른다(키)
const HOOP = { dashes: 90, steps: 3, fill: 0.55, thick: 0.8, lift: 0.16, slip: 0.6 };

// 금을 두르는 건물인지. 길과 나무와 터널과 명소, 이어 짓는 담장은 둘레와 아무 상관이 없다.
const hoopOn = (id) => ['home', 'work', 'place', 'decor', 'city'].includes(RECIPES[id].group) && !RECIPES[id].chain && !RECIPES[id].size && !HOME_SIZE[id]?.long;

// floorAt(up): 지구 중심에서 그 자리의 땅이나 물까지의 거리
function buildHoop(scene, floorAt) {
  const turns = HOOP.dashes * (HOOP.steps + 1);
  const spots = new THREE.BufferAttribute(new Float32Array(turns * 2 * 3), 3);
  const faces = [];
  for (let dash = 0; dash < HOOP.dashes; dash += 1) for (let step = 0; step < HOOP.steps; step += 1) {
    const at = (dash * (HOOP.steps + 1) + step) * 2;
    faces.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', spots).setIndex(faces);
  const hoop = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#ffd45e', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  Object.assign(hoop, { visible: false, frustumCulled: false });
  scene.add(hoop);
  const middle = new THREE.Vector3(); // 지금 두른 금의 한가운데
  const [side, front, spot] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function draw(up) {
    middle.copy(up);
    side.set(Math.abs(up.y) > 0.9 ? 1 : 0, Math.abs(up.y) > 0.9 ? 0 : 1, 0).cross(up).normalize();
    front.crossVectors(up, side);
    for (let i = 0; i < turns; i += 1) {
      const angle = ((Math.floor(i / (HOOP.steps + 1)) + ((i % (HOOP.steps + 1)) / HOOP.steps) * HOOP.fill) / HOOP.dashes) * Math.PI * 2;
      [-0.5, 0.5].forEach((edge, k) => {
        const far = (TOWN.near + edge * HOOP.thick * BODY) / RADIUS;
        spot.copy(up).addScaledVector(side, Math.cos(angle) * far).addScaledVector(front, Math.sin(angle) * far).normalize();
        spot.multiplyScalar(floorAt(spot) + HOOP.lift * BODY);
        spots.setXYZ(i * 2 + k, spot.x, spot.y, spot.z);
      });
    }
    spots.needsUpdate = true;
  }
  return {
    // up이 없으면 지운다.
    show(up) {
      if (up && middle.distanceTo(up) * RADIUS > HOOP.slip * BODY) draw(up);
      hoop.visible = Boolean(up);
    },
  };
}

// 자리를 고르는 동안, 둘레에 있는 내 건물(near) 가운데 그 건물과 상관있는 것만 센 한 줄. 없으면 ''
function nearWord(id, near) {
  const { group, keeps, yields, power, soil } = RECIPES[id];
  const many = {
    집: near.filter(({ kind }) => RECIPES[kind].group === 'home').length,
    창고: near.filter(({ kind }) => RECIPES[kind].keeps).length,
    일터: near.filter((item) => yieldsOf(item) && !yieldsOf(item).alone && !item.seat).length,
    우물: near.filter(({ kind }) => kind === 'well').length,
  };
  const names = (group === 'home' && ['일터', '우물'])
    || (group === 'decor' && ['일터'])
    || (group === 'place' && ['일터', '집'])
    || (group === 'city' && ['집', '창고'])
    || (soil && ['집', '우물', '창고'])
    || (keeps && ['일터'])
    || (power && ['일터', '창고'])
    || (yields && !yields.alone && ['집', '창고', ...(yields.uses?.water ? ['우물'] : [])])
    || (stepOf({ kind: id, tier: 1 })?.quick && ['일터'])
    || [];
  return names.length ? `둘레에 ${names.map((name) => `${name} ${many[name] ? `${many[name]}${name === '집' ? '채' : '곳'}` : '없음'}`).join(', ')}` : '';
}

// 건물 창의 점검표: 일터가 돌아가는 데 드는 것과, 집에 사는 이웃이 일을 더 하게 하는 것을 하나씩. state: ok 갖췄다, lack 없어서 못 돌아간다, plus 있으면 더 좋다
function checksOf(item, town) {
  const { group, keeps, power, treat } = RECIPES[item.kind];
  const yields = yieldsOf(item);
  if (item.off || item.dry || item.seat || keeps || isPatch(item)) return [];
  const rows = [];
  const add = (state, name, text) => rows.push({ state, name, text });
  const many = (id) => town.supplyOf(item, id);
  if (group === 'home') {
    const [{ well, road }, { quiet, fun, more }] = [town.easeOf(item), town.cozyOf(item)];
    const handy = `${TOWN.handy * 100}% 더 일해요`;
    if (!town.matesIn(item).length) add('plus', '이웃', '둘레에 일손이 모자란 일터가 있으면 이사 와요');
    add(well ? 'ok' : 'plus', '우물', well ? handy : `둘레에 지으면 ${handy}`);
    add(road ? 'ok' : 'plus', '길', road ? handy : `일터까지 이으면 ${handy}`);
    if (!quiet) add('plus', '편의시설', '시끄러운 일터에서 떨어진 집에만 도움이 돼요');
    else add(fun ? 'ok' : 'plus', '편의시설', fun ? `${fun}가지가 가까워서 ${Math.round(more * 100)}% 더 일해요` : `가까이 지으면 하나마다 ${TOWN.cozy * 100}% 더 일해요`);
    return rows;
  }
  if (yields && !yields.alone) {
    const hands = town.handsOf(item);
    const name = hands && town.crewOf(item).folk.name;
    if (hands) add('ok', '이웃', hands > 1 ? `${name} 말고도 ${hands - 1}명이 일해요` : `${name}${subjectOf(name)} 일해요`);
    else add(yields.self || yields.herd ? 'plus' : 'lack', '이웃', yields.self || yields.herd ? '와서 일하면 더 빨라요' : '와서 일하게 둘레에 집을 지어요');
  }
  Object.keys(yields?.uses || {}).forEach((id) => {
    if (many(id) >= yields.uses[id]) add('ok', ITEMS[id].name, `${many(id).toLocaleString('ko-KR')}개 있어요`);
    else add('lack', ITEMS[id].name, id === 'water' ? '둘레에 우물을 지어요' : '둘레 창고에 넣어요');
  });
  const burns = burnsOf(item);
  if (burns) {
    const gain = (power && `둘레 일터가 ${burns.boost}배로 모아요`) || (yields && `${burns.boost}배로 모아요`) || `짐을 ${burns.boost}배로 실어요`;
    const has = item.fuel > 0 || many(burns.item) > 0;
    add((has && 'ok') || (power ? 'lack' : 'plus'), ITEMS[burns.item].name, has ? gain : `둘레 창고에 넣으면 ${gain}`);
  }
  if (treat) {
    const found = treat.items.find((id) => many(id) > 0);
    const gain = group === 'place' ? '효과가 두 배예요' : `${treat.boost}배로 모아요`;
    add(found || item.served > 0 ? 'ok' : 'plus', found ? ITEMS[found].name : treat.items.slice(0, 3).map((id) => ITEMS[id].name).join(', '), found || item.served > 0 ? gain : `둘레 창고에 하나라도 있으면 ${gain}`);
  }
  if (yields && (!yields.alone || yields.piped)) {
    const depots = town.depotsBy(item).length;
    if (!depots) add('plus', '창고', `둘레에 켜둔 창고가 없어서 문 앞에 ${yields.keep}개까지만 쌓아요`);
    else if (!town.takenBy(item)) add('lack', '창고', `${ITEMS[yields.item].name}${objectOf(ITEMS[yields.item].name)} 받지 않아요`);
    else if (town.fullOf(item)) add('lack', '창고', '가득 찼어요');
    else add('ok', '창고', `${depots}곳에 담아요`);
  }
  return rows;
}
