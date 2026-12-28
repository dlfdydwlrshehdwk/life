// 마을: 자리와 집 배치, 부탁, 사고팔기, 이야기 화면

// special: 특산물, cost: 그 특산물을 사는 값, house: 마을을 도우면 설계도를 받는 집, slots: 그 나라에 지을 수 있는 집의 수. 땅이 넓을수록 많다.
// far: 먼 나라. 큰 범선 설계도에는 들어가지 않는다.
const COUNTRIES = {
  대한민국: { special: 'tile', cost: 10, house: 'hanok', slots: 12 },
  일본: { special: 'tatami', cost: 10, house: 'minka', slots: 16 },
  중국: { special: 'silk', cost: 10, house: 'pavilion', slots: 50 },
  우즈베키스탄: { special: 'carpet', cost: 18, house: 'madrasa', slots: 14, far: true },
  인도: { special: 'marble', cost: 18, house: 'haveli', slots: 30, far: true },
  이집트: { special: 'papyrus', cost: 22, house: 'nile', slots: 18, far: true },
  프랑스: { special: 'glass', cost: 26, house: 'maison', slots: 14, far: true },
  페루: { special: 'alpaca', cost: 30, house: 'andes', slots: 20, far: true },
  러시아: { special: 'gzhel', cost: 20, house: 'terem', slots: 60, far: true },
  미국: { special: 'rocker', cost: 28, house: 'victorian', slots: 50, far: true },
  호주: { special: 'opal', cost: 24, house: 'dugout', slots: 40, far: true },
};
const OTHER_SLOTS = { 이탈리아: 12, 영국: 12, 캄보디아: 12, 아랍에미리트: 10, '': 60 }; // 마을이 없는 나라. ''는 이름 없는 땅
// 마을의 수는 땅의 넓이를 따른다: 작은 나라는 하나, 넓은 나라(인도, 러시아, 미국, 호주)는 둘, 중국은 셋. gone: 예전에 있던 마을. 그때 맡은 인생에서만 그대로 남고, 새로 생기지는 않는다. 이웃의 고향과 기록에 이름이 남아 있어서 지우지 않는다.
// late: 나중에 더한 마을. 그 전의 저장을 열면 자리에 걸리는 내 건물을 비켜 세운다(life.js의 settleIn).
const VILLAGE_ROOM = 9.4; // 마을이 차지하는 땅의 반지름(사람 키)
const VILLAGES = {
  han: { name: '한강 마을', home: '대한민국', at: [37.25, 127.15] },
  namhae: { name: '남해 마을', home: '대한민국', at: [35.2, 128.2], gone: true },
  fuji: { name: '후지 마을', home: '일본', at: [35.7, 137.4], gone: true },
  kyushu: { name: '규슈 마을', home: '일본', at: [32.8, 131] },
  hwangha: { name: '황허 마을', home: '중국', at: [34.9, 113.1] },
  janggang: { name: '창장 마을', home: '중국', at: [31.2, 119.3] },
  dunhuang: { name: '둔황 마을', home: '중국', at: [40.1, 94.7] }, // 비단길의 오아시스. 바다가 없어서 땅이나 하늘로 간다.
  // 먼 나라. 이 가운데 사마르칸트는 바다가 없어서 걷거나 말이나 열기구로 간다.
  samarkand: { name: '사마르칸트 마을', home: '우즈베키스탄', at: [39.7, 67] },
  gujarat: { name: '구자라트 마을', home: '인도', at: [22.3, 71] },
  tamil: { name: '타밀 마을', home: '인도', at: [10.8, 78.7] },
  nile: { name: '나일 마을', home: '이집트', at: [30.2, 31] },
  bordeaux: { name: '보르도 마을', home: '프랑스', at: [45, 0] },
  nazca: { name: '나스카 마을', home: '페루', at: [-15, -74.5] },
  volga: { name: '볼가 마을', home: '러시아', at: [57.5, 41], late: true }, // 눈 아가씨의 고향이라는 코스트로마 곁
  karelia: { name: '카렐리아 마을', home: '러시아', at: [61.8, 30.8], late: true },
  hudson: { name: '허드슨 마을', home: '미국', at: [43.55, -74.1], late: true },
  oregon: { name: '오리건 마을', home: '미국', at: [44.9, -122.9], late: true },
  darling: { name: '달링 마을', home: '호주', at: [-31, 146.4], late: true },
  murray: { name: '머레이 마을', home: '호주', at: [-35.3, 143.4], late: true },
};
// abroad, distant: 다른 나라 특산물은 산 값의 몇 배에 파는지. 나는 곳에서 route(km)보다 멀면 distant배를 받는다. athome: 나는 나라에 되팔 때
// plain: 그 밖의 재료 팔기, supply: 나무와 돌 사기, worth: 따로 값을 정한 재료 팔기
const PRICES = { abroad: 2.2, distant: 3.6, route: 3000, athome: 0.6, plain: 1, supply: 3, worth: { iron: 9, steel: 28, hide: 7, cloth: 6, brick: 2, coal: 3, cement: 5, oil: 10, salt: 4, copper: 5, silver: 9, jade: 14, gold: 15, gem: 20, charred: 60, rice: 2, wheat: 2, corn: 2, potato: 2, sunflower: 3, grape: 4, mandarin: 4, olive: 4, date: 4, cotton: 4, lavender: 5, tealeaf: 5, coffee: 5, tulip: 5 } };
// 한곳에 많이 팔면 값이 내려간다. 다른 마을에 팔거나 기다리면 된다. lot: 이만큼 팔 때마다, fall: 값이 몇 배가 되는지, least: 아무리 내려가도 제값의 몇 배인지, heal: 한 달에 몇 개를 판 만큼 되돌아오는지
const GLUT = { lot: 30, fall: 0.85, least: 0.3, heal: 20 };
// 그 나라의 집과 꾸미기의 모습, 옷, 요리, 백화점과 빌딩을 배우려면 이야기를 몇 장까지 들어줘야 하는지(life.js의 chaptersIn). help: 마을이 있는 나라, site: 마을이 없는 나라(명소의 터 닦기)
const LEARN = { help: 1, site: 2 };
const PLAN_AFTER = 2; // 부탁을 이만큼 들어주면 전통집 설계도를 준다. 그다음은 명소의 설계도다(rebuild.js의 TRUST.after).

const SHIP_AFTER = 2; // 나라마다 부탁을 이만큼씩 들어주면 큰 범선 설계도를 받는다.

// 나라마다 큰 범선 설계도를 얼마나 채웠는지. done: 마을마다 들어준 부탁 수 → { ready, text }
function shipPlanOf(done) {
  const parts = Object.keys(COUNTRIES).filter((home) => !COUNTRIES[home].far).map((home) => {
    const helps = Object.entries(VILLAGES).reduce((sum, [id, village]) => sum + (village.home === home ? done[id] || 0 : 0), 0);
    return [home, Math.min(helps, SHIP_AFTER)];
  });
  const ready = parts.every(([, n]) => n >= SHIP_AFTER);
  return { ready, text: ready ? '큰 범선 설계도를 받았어요' : `큰 범선 설계도: ${parts.map(([home, n]) => `${home} ${n}/${SHIP_AFTER}`).join(', ')}` };
}

// 특산물이 나는 나라. 특산물이 아니면 undefined
const sourceOf = (item) => Object.keys(COUNTRIES).find((name) => COUNTRIES[name].special === item);
// 그 나라의 첫 마을
const seatIn = (home) => Object.keys(VILLAGES).find((id) => VILLAGES[id].home === home && !VILLAGES[id].gone);
// 그 나라의 첫 마을까지 몇 km인지
const routeOf = (id, home) => direction(...VILLAGES[id].at).angleTo(direction(...VILLAGES[seatIn(home)].at)) * EARTH_KM;
// 그 마을에 팔 때 하나 값
function worthOf(item, id) {
  const from = sourceOf(item);
  if (!from) return Math.round((PRICES.worth[item] || PRICES.plain) * (CROPS[item] && !growsIn(VILLAGES[id].home, item) ? PATCH.abroad : 1)); // 밭에서 거둔 것은 그것이 안 나는 나라에서 더 쳐준다.
  const { cost } = COUNTRIES[from];
  if (from === VILLAGES[id].home) return Math.round(cost * PRICES.athome);
  return Math.round(cost * (routeOf(id, from) > PRICES.route ? PRICES.distant : PRICES.abroad));
}

// 마을마다 물건이 얼마나 넘치는지. sold: 저장되는 것 { 마을: { 물건: [넘치는 개수, 그때(달)] } }, now(): 지금 달
// 돌려주는 것: { over(마을, 물건) 넘치는 개수, sum(마을, 물건, 제값, 개수) 그만큼 팔면 모두 얼마인지, add(마을, 물건, 개수) }
function buildMarket(sold, now) {
  const over = (id, item) => {
    const [many, when] = sold()[id]?.[item] || [0, 0];
    return Math.max(many - (now() - when) * GLUT.heal, 0);
  };
  return {
    over,
    sum(id, item, worth, n) {
      let [had, left, total] = [Math.round(over(id, item)), n, 0];
      while (left > 0) {
        const part = Math.min(left, GLUT.lot - (had % GLUT.lot));
        total += part * Math.max(Math.round(worth * Math.max(GLUT.fall ** Math.floor(had / GLUT.lot), GLUT.least)), 1);
        had += part;
        left -= part;
      }
      return total;
    },
    add(id, item, n) {
      (sold()[id] ||= {})[item] = [+(over(id, item) + n).toFixed(1), +now().toFixed(2)];
    },
  };
}

/* ---------- 마을을 땅에 놓기 ---------- */

// 돌려주는 것: { list: [{ id, name, home, up, folk 마을 사람 }] 지금 있는 마을들, all 예전에 있던 마을까지, show(부탁을 들어준 수), seatOf(마을) 맡은 마을의 모닥불, partsOf(마을) 맡으면 내 것이 되는 건물들, update }
// 맡은 마을(rebuild.js)의 집과 모닥불은 내 건물이라 여기서 그리지 않는다.
function buildVillages({ scene, mergeGeometries, paint, heightAt, nature, homes, mountains, radius }) {
  const east = new THREE.Vector3();
  const north = new THREE.Vector3();
  const from = (up, x, z) => {
    east.set(0, 1, 0).cross(up).normalize();
    north.copy(up).cross(east);
    return up.clone().addScaledVector(east, (x * BODY) / radius).addScaledVector(north, (z * BODY) / radius).normalize();
  };
  // 바다나 산에 걸리지 않는 가장 가까운 자리
  const settle = (at) => {
    const start = direction(...at);
    for (let i = 0; i < 900; i += 1) {
      const up = from(start, Math.cos(i * 2.4) * Math.sqrt(i) * 1.6, Math.sin(i * 2.4) * Math.sqrt(i) * 1.6);
      let fits = heightAt(up) > 0;
      for (let k = 0; k < 14 && fits; k += 1) fits = heightAt(from(up, Math.cos(k * 0.449) * 9, Math.sin(k * 0.449) * 9)) > 0;
      if (fits && mountains.spots.some((spot) => spot.up.distanceTo(up) * radius < spot.size * 0.8 + 9 * BODY)) fits = false; // 이 규칙을 바꾸면 마을이 옮겨 간다.
      if (fits) return up;
    }
    return start;
  };
  const facing = (a, b) => b.clone().sub(a).normalize();
  // 북쪽에 큰 집, 둘레에 초가집. 남쪽은 들어오는 길로 비워둔다.
  const SPOTS = [[-66, 5.2], [66, 5.2], [-118, 5.4], [118, 5.4], [-36, 7.6], [36, 7.6]].map(([angle, far]) => [Math.sin((angle * Math.PI) / 180) * far, Math.cos((angle * Math.PI) / 180) * far]);
  const places = Object.values(VILLAGES).map(({ at }) => settle(at));
  mountains.spare(places, VILLAGE_ROOM * BODY); // 산은 자리를 다 정한 다음 한 번만 비켜 세운다.
  const all = Object.entries(VILLAGES).map(([id, { name, home, gone = false }], i) => {
    const up = places[i];
    nature.clear(up, VILLAGE_ROOM * BODY);
    const folk = { mesh: buildFolk(mergeGeometries, paint, home), up: from(up, 1.5, -1.6) };
    scene.add(folk.mesh);
    const hall = from(up, 0, 5.4);
    const core = [{ kind: COUNTRIES[home].house, up: hall, way: facing(hall, up) }, { kind: 'fire', up: from(up, 0, 0), way: facing(up, folk.up) }]; // 전통집과 모닥불
    return { id, name, home, up, gone, folk, core, fixed: gone ? [] : core.map((each) => homes.add({ ...each })), huts: [], node: { kind: 'folk', up: folk.up, size: BODY, village: id } };
  });
  const list = all.filter(({ gone }) => !gone); // 예전에 있던 마을은 맡은 동안에만 여기에 든다.
  const hutAt = (village, i) => {
    const up = from(village.up, ...SPOTS[i]);
    return { up, way: facing(up, village.up) };
  };
  // 맡은 마을의 모닥불. 아직 맡지 않았으면 undefined. 건물이 그대로면 다시 찾지 않는다.
  let seats = new Map();
  let counted = -1;
  function seatOf(id) {
    if (counted !== homes.news()) {
      counted = homes.news();
      seats = new Map(homes.list.filter(({ seat }) => seat).map((item) => [item.seat, item]));
      // 마을 사람은 언제나 모닥불 앞에 선다.
      all.forEach((village) => spotBy(village.folk.up, seats.get(village.id) || village.core[1], [0, TRUST.folk]));
      list.splice(0, list.length, ...all.filter((village) => !village.gone || seats.has(village.id)));
    }
    return seats.get(id);
  }
  const [side, look] = [new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const turned = new THREE.Quaternion();
  return {
    list,
    all,
    seatOf,
    // 맡으면 내 것이 되는 건물들: 모닥불, 전통집, 작은 집 여섯 채. 자리는 그대로다.
    partsOf(village) {
      const [hall, fire] = village.core;
      return [{ ...fire, kind: 'hearth', seat: village.id }, { ...hall, old: village.id }, ...SPOTS.map((_, i) => ({ kind: 'cabin', ...hutAt(village, i), old: village.id }))].map((part) => ({ ...part, up: part.up.clone(), way: part.way.clone(), home: village.home }));
    },
    // 부탁을 들어줄수록 집이 늘어난다. rise가 있으면 새 집이 솟아오른다.
    show(done, rise = false) {
      all.filter(({ gone }) => !gone).forEach((village) => {
        const mine = seatOf(village.id);
        while (mine && village.fixed.length) homes.remove(village.fixed.pop());
        if (!mine && !village.fixed.length) village.fixed = village.core.map((each) => homes.add({ ...each }));
        const many = mine ? 0 : Math.min(SPOTS.length - TRUST.after + (done[village.id] || 0), SPOTS.length);
        while (village.huts.length > many) homes.remove(village.huts.pop());
        while (village.huts.length < many) {
          village.huts.push(homes.add({ kind: 'hut', home: village.home, ...hutAt(village, village.huts.length), built: rise ? 0 : 1 }));
        }
      });
    },
    update({ away, me, clock, seconds }) {
      seatOf('');
      all.forEach((village, i) => {
        const { huts, folk: { mesh, up } } = village;
        huts.filter(({ built }) => built < 1).forEach((hut) => homes.build(hut, Math.min(hut.built + seconds / 1.6, 1)));
        const near = up.distanceTo(me.up) * radius;
        mesh.visible = away < 80 * BODY && near < 120 * BODY && list.includes(village);
        if (!mesh.visible) return;
        // 가까이 오면 캐릭터를 바라본다.
        const close = near < 7 * BODY;
        mesh.position.copy(up).multiplyScalar(heightAt(up) + (close ? Math.abs(Math.sin(clock * 5)) * 0.05 * BODY : 0));
        look.copy(close ? me.up : from(up, Math.sin(clock * 0.3 + i), -1)).sub(up);
        look.addScaledVector(up, -look.dot(up)).normalize();
        turned.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, look), up, look));
        mesh.quaternion.slerp(turned, mesh.userData.turned ? follow(5, seconds) : 1);
        mesh.userData.turned = true;
        mesh.scale.setScalar(BODY);
      });
    },
  };
}

/* ---------- 이야기 화면 ---------- */

// store: 가방과 짐칸, market: 시세(buildMarket), deal(물건, 개수, 모두 얼마): 개수가 +면 사고 -면 판다. give(마을): 부탁 들어주기, take(마을): 마을 맡기, trusted(마을): 벌써 맡았는지, known(나라): 그 나라의 집과 옷, 요리를 배웠는지
// ask(마을): 그 마을의 지금 부탁이 어디까지 됐는지(life.js의 askOf), markup(): 값을 몇 배로 쳐주는지
function buildTalk({ game, store, market, ask, needsHtml, markup, deal, give, take, trusted, known, closed }) {
  const find = (id) => document.getElementById(id);
  const talk = find('talk');
  let now = null;
  let rows = [];
  let bulk = 1; // 한 번에 사고파는 개수
  find('talkGive').addEventListener('click', () => {
    give(now);
    refresh();
  });
  find('talkTake').addEventListener('click', () => take(now));
  find('goods').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    deal(button.dataset.item, Number(button.dataset.n), Number(button.dataset.sum));
    refresh();
  });
  const showAmount = buildAmount({ range: find('dealMany'), less: find('dealLess'), more: find('dealMore'), text: find('dealText') }, (many) => {
    bulk = many;
    refresh();
  });
  // 막대는 가진 만큼까지 간다. 그래야 끝까지 끌거나 '모두'를 눌러서 한 번에 다 판다. 사는 것은 한 칸(STACK)까지다.
  const topOf = () => Math.max(STACK, ...rows.map(({ id }) => store.have(id)));
  find('dealEvery').addEventListener('click', () => {
    bulk = topOf();
    refresh();
  });
  // 살 수 있는 만큼, 팔 수 있는 만큼으로 줄인다.
  function price(button, id, verb, most) {
    if (!button) return;
    const [each, buys] = [Number(button.dataset.price), verb === '사기'];
    const n = Math.min(bulk, most);
    const costs = (many) => (buys ? many * each : market.sum(now.id, id, each, many));
    const sum = costs(Math.max(n, 1));
    button.disabled = n < 1;
    button.dataset.n = buys ? n : -n;
    button.dataset.sum = sum;
    button.classList.toggle('low', !buys && costs(1) < each); // 많이 팔아서 값이 내려간 것
    button.innerHTML = bulk === 1 || n < 1 ? `${verb} ${costs(1)}냥` : `${verb} ${n}개<small>${sum}냥</small>`;
    button.setAttribute('aria-label', `${ITEMS[id].name} ${Math.max(n, 1)}개 ${sum}냥에 ${verb}`);
  }
  function refresh() {
    if (!now) return;
    const done = game.villages[now.id] || 0;
    const { tale, say, pay, ready: kept, needs, icon, words, go, build, begun, drawn } = ask(now);
    const { house } = COUNTRIES[now.home];
    find('talkName').textContent = now.name;
    find('talkHome').textContent = now.home;
    find('talkMoney').textContent = `내 돈 ${game.money}냥${Object.keys(BOXES).filter(store.open).map((id) => `, ${BOXES[id].name}도 써요`).join('')}`;
    find('talkTale').textContent = tale;
    find('talkText').textContent = say;
    find('talkNeed').innerHTML = needs ? needsHtml(needs) : `${svgOf(icon)}<span>${words}</span>`;
    find('talkNeed').classList.toggle('short', !kept && !build && !needs);
    find('talkPay').textContent = pay ? `${pay}냥을 드릴게요` : '';
    find('talkGive').disabled = build ? begun : !kept;
    find('talkGive').hidden = Boolean(build) && kept;
    find('talkGive').textContent = go;
    find('talkPlan').textContent = (!known(now.home) && `이 부탁을 들어주면 ${now.home}의 집과 옷, 요리를 배워요`)
      || (!game.plans[house] && `${Math.max(PLAN_AFTER - done, 1)}번 더 도와주면 ${RECIPES[house].name} 설계도를 드려요`)
      || (trusted(now) && '당신에게 맡기길 잘했어요. 마을을 마음껏 고쳐주세요')
      || (build && kept && '이제 허물든 새로 짓든 마음대로 하세요')
      || (drawn && !begun && '의뢰에 적어뒀어요. 터의 표지판에서도 볼 수 있어요') || '';
    find('talkTake').hidden = !build || !kept;
    const ship = shipPlanOf(game.villages);
    find('talkShip').textContent = game.boat?.kind === 'galleon' || ship.ready || build || COUNTRIES[now.home].far ? '' : ship.text;
    const top = topOf();
    bulk = Math.min(bulk, top);
    showAmount(bulk, top);
    find('dealEvery').disabled = bulk === top;
    rows.forEach(({ id, line, buy, sell }) => {
      line.querySelector('.own').textContent = `${store.have(id)}개`;
      price(buy, id, '사기', buy && Math.min(STACK, Math.floor(game.money / Number(buy.dataset.price)), store.free(id)));
      price(sell, id, '팔기', store.have(id));
    });
  }
  function open(village) {
    now = village;
    const { special } = COUNTRIES[village.home];
    const known = Object.values(COUNTRIES).filter(({ far }) => !far).map((country) => country.special); // 없어도 값을 보여주는 것
    rows = Object.keys(ITEMS).filter((id) => id === special || id === 'wood' || id === 'stone' || store.have(id) > 0 || known.includes(id)).sort((a, b) => (b === special) - (a === special)).map((id) => {
      const cost = (id === special && COUNTRIES[village.home].cost) || (['wood', 'stone'].includes(id) && PRICES.supply) || 0;
      const worth = Math.round(worthOf(id, village.id) * markup());
      const line = document.createElement('li');
      line.innerHTML = `${svgOf(ITEMS[id].icon)}<span>${ITEMS[id].name}<small class="own"></small></span>
        ${cost ? `<button type="button" class="buy" data-item="${id}" data-price="${cost}"></button>` : '<i></i>'}
        <button type="button" class="sell" data-item="${id}" data-price="${worth}"></button>`;
      return { id, line, buy: line.querySelector('.buy'), sell: line.querySelector('.sell') };
    });
    find('goods').replaceChildren(...rows.map(({ line }) => line));
    talk.hidden = false;
    refresh();
    talk.scrollTop = 0;
    find('talkTitle').focus({ preventScroll: true });
  }
  function close() {
    if (talk.hidden) return;
    talk.hidden = true;
    now = null;
    closed();
  }
  find('talkClose').addEventListener('click', close);
  return { open, close, refresh, at: () => now };
}
