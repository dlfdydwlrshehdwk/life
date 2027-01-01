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
// 마을의 수는 땅의 넓이를 따른다: 작은 나라는 하나, 넓은 나라(인도, 러시아, 미국, 호주)는 둘, 중국은 셋.
const VILLAGE_ROOM = 9.4; // 마을이 차지하는 땅의 반지름(사람 키)
const VILLAGES = {
  han: { name: '한강 마을', home: '대한민국', at: [37.25, 127.15] },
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
  volga: { name: '볼가 마을', home: '러시아', at: [57.5, 41] }, // 눈 아가씨의 고향이라는 코스트로마 곁
  karelia: { name: '카렐리아 마을', home: '러시아', at: [61.8, 30.8] },
  hudson: { name: '허드슨 마을', home: '미국', at: [43.55, -74.1] },
  oregon: { name: '오리건 마을', home: '미국', at: [44.9, -122.9] },
  darling: { name: '달링 마을', home: '호주', at: [-31, 146.4] },
  murray: { name: '머레이 마을', home: '호주', at: [-35.3, 143.4] },
};
// abroad, distant: 다른 나라 특산물은 산 값의 몇 배에 파는지. 나는 곳에서 route(km)보다 멀면 distant배를 받는다. athome: 나는 나라에 되팔 때
// plain: 그 밖의 재료 팔기, supply: 나무와 돌 사기, worth: 따로 값을 정한 재료 팔기
const PRICES = { abroad: 2.2, distant: 3.6, route: 3000, athome: 0.6, plain: 1, supply: 3, worth: { iron: 9, steel: 28, hide: 7, cloth: 6, brick: 2, coal: 3, cement: 5, oil: 10, salt: 4, copper: 5, silver: 9, jade: 14, gold: 15, gem: 20, charred: 60, rice: 2, wheat: 2, corn: 2, potato: 2, sunflower: 3, grape: 4, mandarin: 4, olive: 4, date: 4, cotton: 4, lavender: 5, tealeaf: 5, coffee: 5, tulip: 5 } };
// 한곳에 많이 팔면 값이 내려간다. 다른 마을에 팔거나 기다리면 된다. lot: 이만큼 팔 때마다, fall: 값이 몇 배가 되는지, least: 아무리 내려가도 제값의 몇 배인지, heal: 한 달에 몇 개를 판 만큼 되돌아오는지
const GLUT = { lot: 30, fall: 0.85, least: 0.3, heal: 20 };
// 그 나라의 이야기를 몇째 장까지 들어줘야 무엇을 배우는지(life.js의 learned). 한 장에 하나씩이다. wear: 옷, food: 요리, style: 집과 꾸미기의 모습
// 마을이 없는 나라는 표지판을 읽는 것이 첫 장이라 LEARN_LATE만큼 늦다: 터를 닦으면 옷, 뼈대를 세우면 요리, 다 지으면 집이다.
const LEARN = { wear: 1, food: 2, style: 3 };
const LEARN_LATE = 1;
const LESSONS = { wear: '옷 짓는 법', food: '요리하는 법', style: '집 짓는 법' };
const PLAN_AFTER = 3; // 부탁을 이만큼 들어주면 전통집 설계도를 준다. 그다음은 명소의 설계도다(rebuild.js의 TRUST.after).

const SHIP_AFTER = 2; // 나라마다 부탁을 이만큼씩 들어주면 큰 범선 설계도를 받는다.

// 가까운 나라마다 부탁을 넉넉히 들어줘서 큰 범선 설계도를 받았는지. done: 마을마다 들어준 부탁 수
const shipEarned = (done) => Object.keys(COUNTRIES).filter((home) => !COUNTRIES[home].far)
  .every((home) => Object.keys(VILLAGES).reduce((sum, id) => sum + (VILLAGES[id].home === home ? done[id] || 0 : 0), 0) >= SHIP_AFTER);

// 특산물이 나는 나라. 특산물이 아니면 undefined
const sourceOf = (item) => Object.keys(COUNTRIES).find((name) => COUNTRIES[name].special === item);
// 그 나라의 첫 마을
const seatIn = (home) => Object.keys(VILLAGES).find((id) => VILLAGES[id].home === home);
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

// 돌려주는 것: { list: [{ id, name, home, up, folk 마을 사람 }] 마을들, show(부탁을 들어준 수), seatOf(마을) 맡은 마을의 모닥불, partsOf(마을) 맡으면 내 것이 되는 건물들, update }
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
  const list = Object.entries(VILLAGES).map(([id, { name, home }], i) => {
    const up = places[i];
    nature.clear(up, VILLAGE_ROOM * BODY);
    const folk = { mesh: buildFolk(mergeGeometries, paint, home), up: from(up, 1.5, -1.6) };
    scene.add(folk.mesh);
    const hall = from(up, 0, 5.4);
    const core = [{ kind: COUNTRIES[home].house, up: hall, way: facing(hall, up) }, { kind: 'fire', up: from(up, 0, 0), way: facing(up, folk.up) }]; // 전통집과 모닥불
    return { id, name, home, up, folk, core, fixed: core.map((each) => homes.add({ ...each })), huts: [], node: { kind: 'folk', up: folk.up, size: BODY, village: id } };
  });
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
      list.forEach((village) => spotBy(village.folk.up, seats.get(village.id) || village.core[1], [0, TRUST.folk]));
    }
    return seats.get(id);
  }
  const [side, look] = [new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const turned = new THREE.Quaternion();
  return {
    list,
    seatOf,
    // 맡으면 내 것이 되는 건물들: 모닥불, 전통집, 작은 집 여섯 채. 자리는 그대로다.
    partsOf(village) {
      const [hall, fire] = village.core;
      return [{ ...fire, kind: 'hearth', seat: village.id }, { ...hall, old: village.id }, ...SPOTS.map((_, i) => ({ kind: 'cabin', ...hutAt(village, i), old: village.id }))].map((part) => ({ ...part, up: part.up.clone(), way: part.way.clone(), home: village.home }));
    },
    // 부탁을 들어줄수록 집이 늘어난다. rise가 있으면 새 집이 솟아오른다.
    show(done, rise = false) {
      list.forEach((village) => {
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
      list.forEach((village, i) => {
        const { huts, folk: { mesh, up } } = village;
        huts.filter(({ built }) => built < 1).forEach((hut) => homes.build(hut, Math.min(hut.built + seconds / 1.6, 1)));
        const near = up.distanceTo(me.up) * radius;
        mesh.visible = away < 80 * BODY && near < 120 * BODY;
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

// 마을 사람 머리 위와 퀘스트 단추에 붙는 것. new: 새 퀘스트가 있다(노란 느낌표), going: 수락하고 하는 중(회색 물음표), done: 조건을 채워서 말을 걸면 끝난다(노란 물음표)
const cueOn = (path, dot, color) => `<path d="${path}" fill="none" stroke="#2b2107" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${dot}" cy="24" r="4.300" fill="#2b2107"/><path d="${path}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${dot}" cy="24" r="2.700" fill="${color}"/>`;
const ASKING = 'M8.500 8.500c.300-2.800 2.500-4.300 5.500-4.300 3.200 0 5.600 1.800 5.600 4.800 0 3.600-5.500 3.700-5.500 7.300'; // 물음표
const CUES = { new: cueOn('M14 5v10.500', 14, '#ffd02e'), going: cueOn(ASKING, 14.100, '#c9ced6'), done: cueOn(ASKING, 14.100, '#ffd02e') };

// 전할 것이 있을 때의 그림
const LETTER_ICON = '<path d="M3 7h22v15H3z" fill="#f3ead2" stroke="#7a5410" stroke-width="1.600" stroke-linejoin="round"/><path d="M3.500 7.500 14 16l10.500-8.500" fill="none" stroke="#7a5410" stroke-width="1.600" stroke-linejoin="round"/><circle cx="14" cy="16.500" r="2.600" fill="#c8323c"/>';

// 이야기 창. **한 번에 한 화면만 보여준다**: 처음 화면(할 일 고르기), 퀘스트, 전하기, 사기, 팔기. 고르면 창이 통째로 그 화면이 되고, 왼쪽 위의 화살표로 처음 화면에 돌아간다.
// 말은 한 줄이 한 화면이다. '다음'으로 넘기고, 마지막 줄에서 수락과 거절을 고른다. 수락하면 무엇을 하면 되는지가 '할 일'로 따로 나온다.
// store: 가방과 짐칸, market: 시세(buildMarket), markup(): 값을 몇 배로 쳐주는지, deal(물건, 개수, 모두 얼마): 개수가 +면 사고 -면 판다.
// hello(마을): 처음 만났으면 인사말들, 아니면 [], quest(마을): 지금 퀘스트(life.js의 questWith), accept(마을): 수락하기
// give(마을): 들어주기. { thanks 고맙다는 말들, got 받은 것들의 글 }을 돌려준다, plan(마을): 명소의 터 비춰보기
// letters(마을): 그 사람에게 전할 것들 [{ from 보낸 사람, what, heard 받고 하는 말들 }], hand(편지): 전하기
function buildTalk({ game, store, market, needsHtml, markup, deal, hello, quest, accept, give, plan, letters, hand, closed }) {
  const find = (id) => document.getElementById(id);
  const talk = find('talk');
  let now = null;
  let page = ''; // 지금 화면: '' 처음, 'hello' 첫인사, 'quest', 'mail', 'buy', 'sell'
  let speech = null; // 지금 하는 말 { lines, at 몇째 줄인지, reply 내가 고른 대답에 대한 말, end 마지막 줄에 붙는 것 }
  let rows = [];
  let bulk = 1; // 한 번에 사고파는 개수
  const showAmount = buildAmount({ range: find('dealMany'), less: find('dealLess'), more: find('dealMore'), text: find('dealText') }, (many) => {
    bulk = many;
    showTrade();
  });
  // 파는 막대는 가진 만큼까지 간다. 그래야 끝까지 끌거나 '모두'를 눌러서 한 번에 다 판다. 사는 것은 한 칸(STACK)까지다.
  const topOf = () => Math.max(page === 'sell' ? 1 : STACK, ...rows.map(({ id }) => (page === 'sell' ? store.have(id) : 0)));
  // 살 수 있는 만큼, 팔 수 있는 만큼으로 줄인다.
  function price(button, id, most) {
    const [each, buys] = [Number(button.dataset.price), page === 'buy'];
    const verb = buys ? '사기' : '팔기';
    const n = Math.min(bulk, most);
    const costs = (many) => (buys ? many * each : market.sum(now.id, id, each, many));
    const sum = costs(Math.max(n, 1));
    button.disabled = n < 1;
    button.dataset.n = buys ? n : -n;
    button.dataset.sum = sum;
    button.classList.toggle('low', !buys && costs(1) < each); // 많이 팔아서 값이 내려간 것
    button.innerHTML = bulk === 1 || n < 1 ? `${verb} ${moneyTag(costs(1))}` : `${verb} ${n}개<small>${moneyTag(sum)}</small>`;
    button.setAttribute('aria-label', `${ITEMS[id].name} ${Math.max(n, 1)}개 ${sum}${COIN}에 ${verb}`);
  }
  // 사기에는 그 고장의 것과 나무와 돌이, 팔기에는 내가 가진 것이 나온다.
  function layOut() {
    const { special, cost } = COUNTRIES[now.home];
    const costs = { [special]: cost, wood: PRICES.supply, stone: PRICES.supply };
    const ids = page === 'buy' ? Object.keys(costs) : Object.keys(ITEMS).filter((id) => store.have(id) > 0);
    rows = ids.map((id) => {
      const line = document.createElement('li');
      line.className = 'one';
      line.innerHTML = `${svgOf(ITEMS[id].icon)}<span>${ITEMS[id].name}<small class="own"></small></span><button type="button" data-item="${id}" data-price="${page === 'buy' ? costs[id] : Math.round(worthOf(id, now.id) * markup())}"></button>`;
      return { id, line, button: line.querySelector('button') };
    });
    find('goods').replaceChildren(...rows.map(({ line }) => line));
  }
  function showTrade() {
    if (!now) return;
    find('talkMoney').innerHTML = rows.length ? `내 돈 ${moneyTag(game.money)}${Object.keys(BOXES).filter(store.open).map((id) => `, ${BOXES[id].name}도 써요`).join('')}` : EMPTY_HANDED;
    find('talkAmount').hidden = !rows.length;
    const top = topOf();
    bulk = Math.min(bulk, top);
    showAmount(bulk, top);
    find('dealEvery').disabled = bulk === top;
    rows.forEach(({ id, line, button }) => {
      line.querySelector('.own').textContent = `${store.have(id)}개`;
      price(button, id, page === 'buy' ? Math.min(STACK, Math.floor(game.money / Number(button.dataset.price)), store.free(id)) : store.have(id));
    });
  }
  // 할 일 하나: 그림과 글, 드는 재료, 주는 돈
  const taskHtml = ({ icon, todo, needs, pay }) => `<h3>할 일</h3><p>${svgOf(icon)}<b>${todo}</b></p>${needs ? `<p class="need">${needsHtml(needs)}</p>` : ''}${pay ? `<p class="pay">보답 ${moneyTag(pay)}</p>` : ''}`;
  // 말을 시작한다. end: 마지막 줄에 붙는 것 { vow 무엇을 주겠다는 말, task 할 일, got 받은 것들, picks [[하는 일, 단추의 글]] }
  function speak(lines, end) {
    speech = { lines, at: 0, reply: '', end };
    showSpeech();
  }
  function showSpeech() {
    const { lines, at, reply, end } = speech;
    const answers = !reply && Array.isArray(lines[at + 1]) ? lines[at + 1] : null; // 내가 고를 대답
    const last = !answers && at === lines.length - 1;
    const { vow = '', task, got = [], picks } = last ? end : { picks: answers ? answers.map(([words], i) => [i, words]) : [['next', '다음']] };
    find('talkText').textContent = reply || lines[at];
    find('talkVow').textContent = vow;
    find('talkTask').innerHTML = task ? taskHtml(task) : '';
    find('talkGot').innerHTML = got.map((each) => `<span>${each}</span>`).join('');
    const box = find('talkPicks');
    box.classList.toggle('answers', Boolean(answers));
    box.innerHTML = picks.map(([what, words], i) => `<button type="button" data-do="${what}"${i || answers ? '' : ' class="main"'}>${words}</button>`).join('');
    talk.scrollTop = 0;
    box.firstElementChild.focus({ preventScroll: true });
  }
  const titleOf = {
    '': () => `<b>${HOSTS[now.id].name}</b> <span>${now.name}</span>`,
    hello: () => `<b>${now.name}</b>`,
    quest: () => `<b>${quest(now).title}</b> <span>${quest(now).count}</span>`,
    mail: () => '<b>전하기</b>',
    buy: () => `<b>사기</b> <span>${now.name}</span>`,
    sell: () => `<b>팔기</b> <span>${now.name}</span>`,
  };
  // 화면을 바꾼다.
  function turnTo(next) {
    [page, speech, rows] = [next, null, []];
    find('talkTitle').innerHTML = titleOf[page]();
    find('talkWho').textContent = HOSTS[now.id].name;
    find('talkBack').hidden = !page || page === 'hello';
    find('talkDoors').hidden = Boolean(page);
    find('talkSpeech').hidden = !['hello', 'quest', 'mail'].includes(page);
    find('talkTrade').hidden = page !== 'buy' && page !== 'sell';
    talk.scrollTop = 0;
  }
  // 처음 화면: 전할 것이 있으면 맨 위에, 그다음에 퀘스트, 사기, 팔기
  function goHome() {
    turnTo('');
    const { cue, title, count } = quest(now);
    const mail = letters(now).map(({ from, what }, i) => `<button type="button" class="mail" data-page="mail" data-at="${i}">${svgOf(LETTER_ICON)}<b>${what} 전하기</b><span>${from}</span></button>`);
    find('talkDoors').innerHTML = `${mail.join('')}<button type="button" data-page="quest">${svgOf(CUES[cue])}<b>${title}</b><span>${count}</span></button><button type="button" data-page="buy"><b>사기</b></button><button type="button" data-page="sell"><b>팔기</b></button>`;
    find('talkTitle').focus({ preventScroll: true });
  }
  const SHUT = [['close', '닫기']];
  const onWay = ({ build, begun }) => (build && !begun ? [['close', '닫기'], ['plan', '터 미리 보기']] : SHUT); // 할 일을 들은 다음의 단추
  function goQuest() {
    turnTo('quest');
    const ask = quest(now);
    const { cue, say, vow, wait, glad, go } = ask;
    if (cue === 'new') speak(say, { vow, picks: [['yes', '수락'], ['no', '거절']] });
    else if (cue === 'done') speak([glad], { task: ask, picks: [['give', go]] });
    else speak([wait], { task: ask, picks: onWay(ask) });
  }
  function goTrade(to) {
    turnTo(to);
    layOut();
    showTrade();
    find('talkTitle').focus({ preventScroll: true });
  }
  function goMail(at) {
    const letter = letters(now)[at];
    turnTo('mail');
    speak(letter.heard, { task: { icon: LETTER_ICON, todo: `${letter.from}에게 돌아가서 이야기하기` }, picks: SHUT });
    hand(letter);
  }
  const DOES = {
    next() {
      Object.assign(speech, { at: speech.at + 1, reply: '' });
      showSpeech();
    },
    yes() {
      accept(now);
      const ask = quest(now);
      speak([ask.yes], { task: ask, picks: ask.cue === 'done' ? [['give', ask.go]] : onWay(ask) }); // 벌써 해둔 일이면 바로 끝낼 수 있다.
    },
    no: () => speak([quest(now).no], { picks: [['home', '돌아가기']] }),
    give() {
      const { thanks, got } = give(now);
      speak(thanks, { got, picks: quest(now).cue === 'new' ? [['quest', '다음 이야기 듣기'], ...SHUT] : SHUT });
    },
    plan: () => plan(now),
    quest: goQuest,
    home: goHome,
    close: () => close(),
  };
  find('talkDoors').addEventListener('click', (event) => {
    const { page: to, at } = event.target.closest('button')?.dataset || {};
    if (to === 'quest') goQuest();
    else if (to === 'mail') goMail(Number(at));
    else if (to) goTrade(to);
  });
  find('talkPicks').addEventListener('click', (event) => {
    const what = event.target.closest('button')?.dataset.do;
    if (!what) return;
    if (DOES[what]) {
      DOES[what]();
      return;
    }
    // 대답을 골랐다.
    Object.assign(speech, { at: speech.at + 1, reply: speech.lines[speech.at + 1][Number(what)][1] });
    showSpeech();
  });
  // 말풍선을 눌러도 넘어간다.
  find('talkBox').addEventListener('click', () => {
    if (find('talkPicks').firstElementChild?.dataset.do === 'next') DOES.next();
  });
  find('goods').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    deal(button.dataset.item, Number(button.dataset.n), Number(button.dataset.sum));
    showTrade();
  });
  find('dealEvery').addEventListener('click', () => {
    bulk = topOf();
    showTrade();
  });
  function open(village) {
    now = village;
    talk.hidden = false;
    const lines = hello(village);
    if (!lines.length) {
      goHome();
      return;
    }
    turnTo('hello');
    speak(lines, { picks: [['home', '다음']] });
  }
  function close() {
    if (talk.hidden) return;
    talk.hidden = true;
    now = null;
    closed();
  }
  find('talkBack').addEventListener('click', goHome);
  find('talkClose').addEventListener('click', close);
  return { open, close, at: () => now };
}
