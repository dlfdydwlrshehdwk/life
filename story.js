// 인생 이야기: 살아온 일을 적어두고, 되감아 보여주고, 칭호를 붙인다.
//
// 이야기(log)는 일어난 순서대로 { m 시작하고 지난 달, k 무슨 일, … }를 쌓은 목록이다.
//   walk 지나간 자리 { up, at 일을 한 자리면 1, by 무엇을 타고 있었으면 그것('horse', 'bike', 'car', 'digger', 'truck', 'paver'와 하늘 탈것, 'ferry' 여객선, 'plane' 비행기) }   cut 베거나 캔 것 { id }      tool 만든 도구 { id }      scrap 해체한 도구나 탈것 { id }
//   home 지은 것 { no, kind, up, way, land, 터널이면 to 반대쪽 문의 번호, pair 둘째 문이면 1, style 다른 나라의 모습으로 지었으면 그 나라 }        raze 허문 것 { no }          land 처음 간 나라 { name }
//   tree 심은 나무 { no, kind, up }                  fell 다시 벤 심은 나무 { no }  help 들어준 부탁 { id 마을 }
//   hunt 잡은 동물 { id 종류, name 이름 }             tame 길들인 말 { breed, look } move 이사 온 이웃 { no 사는 집, name, from 살던 마을 }
//   road 깐 길 { no, kind 차도나 기찻길이면 그 종류 }                                town 커진 내 마을 { stage 단계(town.js의 STAGES) }
//   grow 키운 건물 { no, kind, land, tier 몇 번째 키운 것인지(making.js의 GROWS) }
//   peak 깃발을 꽂은 이름난 산 { id peaks.js의 이름 }     feast 축제에서 배운 춤 { id feasts.js의 이름 }     crop 처음 거둔 작물 { id crops.js의 CROPS }
//   dress 갈아입은 모습 { guise 그때의 모습(guise.js의 BARE), fresh 옷을 바꿨으면 1(머리나 색만 바꿨으면 없다), pair 태어날 때의 모습이면 1 }
//   hill 깎은 산 { i 산줄기의 산 번호, k2 남은 크기(0이면 평평한 땅) }
//   trust 맡은 마을 { id 마을 }. 바로 뒤에 물려받은 건물들이 home으로 이어진다: pair 1, old 어느 마을의 옛집인지, seat 모닥불이면 그 마을, folks 거기 살던 이웃들
//   shift 옮긴 건물 { no, up, way, land 옮겨 간 나라, style 옮긴 뒤의 모습(적지 않았으면 그대로) }
//   hoard 지도를 따라가 찾은 보물 { id peddlers.js의 HOARDS }     mend 고쳐준 지붕 { no }     moon 그믐회와의 끝 { id 'steal' 달을 훔쳤으면, 'keep' 지켰으면 }
//   fish 처음 잡은 물고기 { id fishing.js의 BREEDS, cm 길이 }     food 처음 맛본 음식 { id foods.js의 DISHES }
//   pen 목장이나 마구간에 들어온 동물 { no 건물, kind, breed, look, born 거기서 태어났으면 1 }, 나간 동물이면 { no, out 몇 번째 }

// 여기 숫자를 바꾸면 느낌이 달라진다. 단위는 초.
const FILM = {
  rise: 2.6, // 지구 전체로 물러나기
  rewind: 3.8, // 거꾸로 감기
  dive: 2.6, // 태어난 자리로 내려가기
  pull: 2.8, // 다 보고 다시 물러나기
  least: 9, // 아무리 짧아도 이만큼 보여준다.
  most: 44, // 아무리 길어도 이만큼에 맞춘다.
  idle: 6, // 별일 없이 흘러간 세월을 모두 합쳐 이만큼
  season: 9, // 계절이 한 바퀴 도는 시간쯤. 실제 빠르기로 돌리면 눈이 아프다.
  globe: 0.66, // 되감을 때 카메라 거리
  card: 0.9, // 결과 화면의 카메라 거리
  near: 36 * BODY, // 따라다니는 카메라 거리
  wide: 4.6, // 명소를 지을 때는 명소 크기의 이만큼 물러선다.
  grand: 15, // 만리장성의 한 구간을 볼 때의 크기(키)
  admire: 2, // 명소를 이만큼(초) 바라본다.
  step: 25 * BODY, // 이만큼 움직일 때마다 지나간 자리를 적는다.
};
// 일마다 보여주는 시간 [처음일 때, 그다음부터]
const FILM_HOLD = { hoard: [1.8, 1.2], fish: [1.4, 0.12], food: [1.4, 0.25], moon: [2.2, 2.2], mend: [1.2, 0.05], dress: [1.3, 0.5], feast: [1.7, 1], crop: [1.5, 0.4], home: [1.9, 1.1], tool: [1, 0.15], scrap: [0.01, 0.01], land: [1.4, 1.4], help: [1.1, 0.4], tree: [1.4, 0.22], hunt: [1, 0.05], tame: [1.4, 0.3], move: [1.7, 0.3], road: [1.2, 0.12], town: [1.9, 1.9], grow: [1.7, 0.4], peak: [1.7, 1], hill: [1.5, 0.6], shift: [1.4, 0.16], trust: [1.9, 1.2], pen: [1.4, 0.06], cut: [0.4, 0.03], raze: [0.3, 0.3], fell: [0.05, 0.05], walk: [0.04, 0.04] };

// 가로등과 담장과 밭처럼 작고 많은 것은 처음 하나만 보여주고 나머지는 휙 지나간다.
const HOLD_SMALL = [0.9, 0.04];
const isSmall = ({ k, kind }) => k === 'home' && Boolean(HOME_SIZE[kind].still || RECIPES[kind].soil);
// 지었다는 말
const BUILT_WORDS = { tower: '쌓았어요', flowers: '가꿨어요', tunnel: '뚫었어요', lamp: '세웠어요', gate: '세웠어요', statue: '세웠어요', bell: '세웠어요', lion: '세웠어요', derrick: '세웠어요', fence: '둘렀어요', seat: '놓았어요', pond: '팠어요', patch: '일궜어요' };

const inOrder = (log) => log.map((item, i) => [item, i]).sort(([a, i], [b, k]) => a.m - b.m || i - k).map(([item]) => item);

// 이야기를 적기 전에 저장한 인생은 남아 있는 것으로 짐작해서 채운다.
function storyOf(save, start) {
  if (save.log) return save.log;
  const log = [];
  const spread = (list, from, to, put) => list.forEach((item, i) => put(item, save.months * mix(from, to, (i + 1) / (list.length + 1))));
  const visit = (m, up) => log.push({ m, k: 'walk', up, at: 1 });
  visit(0, start);
  spread(Object.keys(save.tools || {}), 0.02, 0.2, (id, m) => log.push({ m, k: 'tool', id }));
  spread(save.gone || [], 0, 1, (id, m) => log.push({ m, k: 'cut', id }));
  spread(Object.entries(save.villages || {}).flatMap(([id, n]) => Array(n).fill(id)), 0.1, 0.9, (id, m) => {
    visit(m, direction(...VILLAGES[id].at).toArray());
    log.push({ m, k: 'help', id });
  });
  let no = 0;
  spread(save.homes || [], 0.15, 1, (item, m) => {
    no += 1;
    item.no = no;
    visit(m, item.up);
    log.push({ m, k: 'home', no, kind: item.kind, up: item.up, way: item.way, land: item.home });
  });
  (save.trees || []).forEach((item) => {
    no += 1;
    item.no = no;
    log.push({ m: Math.max(item.born, 0), k: 'tree', no, kind: item.kind, up: item.up });
  });
  visit(save.months, save.up);
  // 집을 지었거나 마을을 도운 나라는 다녀온 것이다.
  const seen = new Set([save.home]);
  return inOrder(log).flatMap((item) => {
    const name = item.land || (item.k === 'help' && VILLAGES[item.id].home);
    if (!name || seen.has(name)) return [item];
    seen.add(name);
    return [{ m: item.m, k: 'land', name }, item];
  });
}

// 거리를 재기 전에 저장한 인생은 지나간 자리를 이어서 어림한다.
function tallyOf(log, money) {
  const spots = log.filter(({ k }) => k === 'walk').map(({ up }) => new THREE.Vector3().fromArray(up));
  return { walk: spots.reduce((sum, up, i) => sum + (i ? up.distanceTo(spots[i - 1]) * EARTH_KM : 0), 0), sail: 0, earned: money };
}

// 받침이 있는지에 따라 붙는 말이 달라진다.
const closedEnd = (word) => (word.charCodeAt(word.length - 1) - 0xac00) % 28 > 0;
const subjectOf = (word) => (closedEnd(word) ? '이' : '가');
const topicOf = (word) => (closedEnd(word) ? '은' : '는');
const objectOf = (word) => (closedEnd(word) ? '을' : '를');
const intoOf = (word) => (closedEnd(word) && (word.charCodeAt(word.length - 1) - 0xac00) % 28 !== 8 ? '으로' : '로'); // 받침이 ㄹ이면 '로'

/* ---------- 칭호 ---------- */

// homes: 남은 건물, trees: 살아 있는 심은 나무 수, tally: { walk, sail, fly, ride, bike, car, digger, truck, paver 몇 km, earned 번 돈 }
function lifeOf({ log, home, homes, trees, tally }) {
  const many = (k) => log.filter((item) => item.k === k).length;
  const lodges = homes.filter(({ kind }) => RECIPES[kind].group === 'home');
  const houses = lodges.filter((item) => !isOld(item)); // 물려받은 그대로인 집은 내가 지은 것이 아니다.
  const count = (kind) => homes.filter((item) => item.kind === kind).length;
  const penned = (space) => homes.filter((item) => space(item)).flatMap(({ herd = [] }) => herd); // 목장이나 마구간에 있는 동물
  const grown = (kind) => homes.filter((item) => stepsOf(item.kind) === GROWS[kind] && item.tier === GROWS[kind].length).length; // 끝까지 키운 것
  const facts = {
    houses: houses.length, trees, helps: many('help'), cuts: many('cut'), earned: tally.earned, walk: tally.walk, sail: tally.sail, fly: tally.fly || 0, ride: tally.ride || 0, bike: tally.bike || 0, car: tally.car || 0, digger: tally.digger || 0, truck: tally.truck || 0, paver: tally.paver || 0, hunts: many('hunt'),
    lands: new Set([home, ...log.filter(({ k }) => k === 'land').map(({ name }) => name)]).size,
    abroad: new Set(houses.map((item) => item.home).filter((name) => name !== home)).size,
    flowers: count('flowers'), towers: count('tower'), folks: lodges.reduce((sum, { folks = [] }) => sum + folks.length, 0), trusts: many('trust'), flats: grown('home'), plants: grown('forge'),
    places: new Set(homes.filter(({ kind }) => RECIPES[kind].group === 'place').map(({ kind }) => kind)).size, charms: new Set(homes.filter(({ kind }) => RECIPES[kind].group === 'decor' && kind !== 'tunnel').map(({ kind }) => kind)).size, dresses: dressesOf(homes.filter((item) => !isOld(item))).length,
    pads: count('helipad'), stations: count('station'), garages: count('garage'), ports: count('harbor'), airports: count('airport'), stops: count('stop'), heli: log.some(({ k, id }) => k === 'tool' && id === 'heli'), pits: count('pit'), rigs: count('derrick'), ironmines: count('ironmine'), machines: homes.filter((item) => yieldsOf(item)?.self).length, beasts: penned(pensOf).length, breeds: breedsIn(penned(pensOf)).length, horses: penned(stallsIn).length, peaks: many('peak'), tunnels: count('tunnel') / 2, hills: log.filter(({ k, k2 }) => k === 'hill' && !k2).length,
    wonders: homes.filter((item) => isWonder(item) && !isGrand(item)).length, grands: homes.filter((item) => isWonder(item) && isGrand(item)).length, feasts: many('feast'), crops: many('crop'), catches: many('fish'), foods: many('food'), hoards: many('hoard'), moon: log.find(({ k }) => k === 'moon')?.id || '', mends: many('mend'), outfits: new Set(log.filter(({ k }) => k === 'dress').map(({ guise }) => guise.wear)).size,
    offices: count('office'), palaces: grown('office'), shops: homes.filter(isStore).length, malls: count('mall'), skies: homes.filter(hasDeck).length, stage: Math.max(...log.filter(({ k }) => k === 'town').map(({ stage }) => stage), 0),
    works: homes.filter(({ kind }) => RECIPES[kind].group === 'work' && !RECIPES[kind].bus && !RECIPES[kind].given && !RECIPES[kind].soil && !RECIPES[kind].cooks).length, tools: new Set(log.filter(({ k, id }) => k === 'tool' && RECIPES[id].group === 'tool').map(({ id }) => id)).size,
  };
  // 저마다 기준에 견줘 가장 두드러진 것을 고른다.
  const best = (list, plain) => {
    const [score, word] = list.reduce((a, b) => (b[0] > a[0] ? b : a));
    return score >= 1 ? word : plain;
  };
  const deed = best([
    [facts.moon === 'steal' ? 2.2 : 0, '달을 훔친'], [facts.moon === 'keep' ? 2.2 : 0, '달을 지킨'], [facts.hoards / 3, '전설을 파헤친'], [facts.mends / 6, '비바람을 막아준'],
    [facts.trees / 8, '숲을 남긴'], [facts.feasts / 6, '온 세상 축제를 누빈'], [facts.crops / 6, '온 세상 밭을 일군'], [facts.foods / 12, '온 세상 맛을 본'], [facts.catches / 20, '일곱 바다를 낚은'], [facts.wonders, '세상의 자랑을 남긴'], [facts.grands * 1.5, '세계 지도를 고친'], [facts.trusts / 2, '마을을 다시 일으킨'], [facts.palaces * 1.2, '나라를 이끈'], [facts.skies * 1.3, '하늘에 닿은'], [facts.offices / 3, '나라 살림을 돌본'], [facts.hills / 2, '산을 옮긴'], [facts.tunnels / 3, '산길을 뚫은'], [facts.flowers / 4, '꽃길을 만든'], [facts.towers / 4, '소원을 쌓은'], [facts.charms / 8, '골목을 예쁘게 가꾼'], [facts.places / 4, '이웃을 웃게 한'], [facts.dresses / 6, '온 세상 집을 모은'],
    [facts.stage > 2 ? facts.folks / 3 : 0, '도시를 일군'], [facts.flats / 3, '하늘 높이 집을 올린'], [facts.houses / 5, '마을을 세운'], [facts.abroad / 2, '온 세상에 집을 지은'], [facts.helps / 7, '마을을 도운'], [facts.folks / 8, '이웃과 어울려 산'], [facts.beasts / 12, '동물을 보살핀'], [facts.breeds / 6, '온 세상 가축을 모은'], [facts.pads / 3, '하늘길을 이은'], [facts.stations / 3, '철길을 놓은'], [facts.stops / 4, '버스 길을 낸'], [facts.ports / 3, '뱃길을 연'], [facts.airports / 3, '지구를 한 동네로 만든'], [facts.machines / 6, '기계를 돌린'], [facts.peaks / 4, '세상 꼭대기에 선'],
  ], (facts.houses && '보금자리를 지은') || (facts.trees && '나무를 심은') || '바람처럼 산');
  const job = best([
    [facts.hoards / 2.5, '보물 사냥꾼'], [facts.malls * 1.4, '백화점 사장'], [facts.shops / 3, '가게 주인'],
    [facts.sail / 15000, '항해사'], [facts.feasts / 4, '춤꾼'], [facts.crops / 4, '농부'], [facts.catches / 12, '강태공'], [facts.foods / 8, '미식가'], [facts.outfits / 7, '멋쟁이'], [facts.fly / ((facts.airports > 1 && 120000) || (facts.heli ? 40000 : 15000)), (facts.airports > 1 && '세계 여행가') || (facts.heli ? '조종사' : '하늘 여행자')], [facts.earned / 500, '상인'], [facts.walk / 60000, '여행자'], [facts.ride / 40000, '기수'], [facts.bike / 30000, '자전거 여행자'], [facts.car / 50000, '운전사'], [facts.digger / 15000, '포크레인 기사'], [facts.truck / 30000, '화물차 기사'], [facts.paver / 12000, '길 내는 사람'], [facts.hunts / 30, '사냥꾼'], [facts.pits / 3, '광부'], [facts.rigs / 2, '석유왕'], [facts.ironmines / 2, '강철왕'], [facts.cuts / 160, '나무꾼'], [facts.houses / 8, '목수'], [facts.plants / 2, '공장장'], [facts.wonders / 3, '건축가'], [facts.palaces / 3, '지도자'], [facts.stations / 4, '기관사'], [facts.garages / 3, '짐꾼'], [facts.beasts / 14, '목장 주인'], [facts.horses / 5, '조련사'], [facts.peaks / 5, '산악인'],
  ], (facts.lands > 1 && '나그네') || '몽상가');
  return { ...facts, name: `${deed} ${job}` };
}

// 살아온 기록을 dl에 채운다. 결과 화면과 나이 칸에서 같이 쓴다.
function showFacts(list, life) {
  const comma = (n) => Math.round(n).toLocaleString('ko-KR');
  list.replaceChildren(...[
    ['지은 집', `${life.houses}채`], life.peaks ? ['오른 산', `${life.peaks}곳`] : ['지은 일터', `${life.works}곳`], ['함께 산 이웃', `${life.folks}명`],
    ['심은 나무', `${life.trees}그루`], (life.grands && ['해낸 큰 공사', `${life.grands}곳`]) || (life.wonders && ['지은 명소', `${life.wonders}곳`]) || (life.trusts && ['맡은 마을', `${life.trusts}곳`]) || ['들어준 부탁', `${life.helps}번`], ['다녀온 나라', `${life.lands}곳`],
    life.beasts + life.horses ? ['기른 동물', `${life.beasts + life.horses}마리`] : (life.shops > 1 && ['연 가게', `${life.shops}곳`]) || (life.hoards && ['찾은 보물', `${life.hoards}개`]) || (life.feasts && ['배운 춤', `${life.feasts}가지`]) || (life.foods > 3 && ['맛본 음식', `${life.foods}가지`]) || (life.catches > 3 && ['낚은 물고기', `${life.catches}가지`]) || (life.crops && ['거둔 작물', `${life.crops}가지`]) || ['만든 도구', `${life.tools}개`], ['여행한 거리', `${comma(life.walk + life.sail + life.fly + life.ride + life.bike + life.car + life.digger + life.truck + life.paver)}km`], ['번 돈', `${comma(life.earned)}냥`],
  ].map(([name, value]) => {
    const cell = document.createElement('div');
    const [label, number] = [document.createElement('dt'), document.createElement('dd')];
    label.textContent = name;
    number.textContent = value;
    cell.append(label, number);
    return cell;
  }));
}

/* ---------- 되감기 ---------- */

// 긴 인생을 짧은 영화로 줄인다. 큰일은 천천히, 별일 없는 세월은 빠르게.
// 돌려주는 것: { whole 길이(초), beats: [{ t, item, first }], monthAt(초), placeAt(초, 담을 곳) }
function filmOf(log, end) {
  const walks = log.filter(({ k, at }) => k === 'walk' && !at).length;
  const stride = Math.ceil(walks / 220) || 1;
  let step = 0;
  const list = inOrder(log).filter(({ k, at }) => {
    if (k !== 'walk' || at) return true;
    step += 1;
    return step % stride === 0;
  });
  const met = new Set();
  const beats = list.map((item) => {
    const kind = (item.k === 'tool' && `tool ${item.id}`) || (item.k === 'grow' && `grow ${RECIPES[item.kind].land || RECIPES[item.kind].local ? item.kind : RECIPES[item.kind].group} ${item.tier}${isOffice(item) && item.tier === GROWS.office.length ? ` ${item.land}` : ''}`) || (item.k === 'pen' && `pen ${item.born ? 'born' : item.kind}`) || (item.k === 'road' && `road ${item.kind || ''}`) || (isSmall(item) && `small ${item.kind}`) || item.k;
    const first = !met.has(kind) && item.out === undefined;
    met.add(kind);
    return { item, first, hold: item.pair || (item.k === 'dress' && !item.fresh) ? 0.01 : (isSmall(item) ? HOLD_SMALL : FILM_HOLD[item.k])[first ? 0 : 1] };
  });
  const busy = beats.reduce((sum, { hold }) => sum + hold, 0);
  const squeeze = Math.min(1, (FILM.most - FILM.idle) / (busy || 1));
  const idle = Math.max(FILM.idle, FILM.least - busy);
  const times = [[0, 0]]; // [초, 달]
  const path = [];
  let [t, month] = [0, 0];
  beats.forEach((beat) => {
    const m = Math.min(Math.max(beat.item.m, month), end);
    t += (idle * (m - month)) / (end || 1);
    month = m;
    beat.t = t;
    times.push([t, month]);
    if (beat.item.k === 'walk') path.push({ t: t + beat.hold * squeeze, up: new THREE.Vector3().fromArray(beat.item.up).normalize() });
    t += beat.hold * squeeze;
    times.push([t, month]);
    // 일하는 동안은 그 자리에 머문다.
    if (beat.item.k !== 'walk' && beat.hold > 0.2 && path.length) path.push({ t, up: path[path.length - 1].up });
  });
  t += (idle * (end - month)) / (end || 1);
  times.push([t, end]);
  const find = (rows, time, at) => {
    let [low, high] = [0, rows.length - 1];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (at(rows[middle]) < time) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  return {
    whole: t,
    beats,
    monthAt(time) {
      const i = find(times, time, (row) => row[0]);
      const [a, b] = [times[Math.max(i - 1, 0)], times[i]];
      return b[0] > a[0] ? mix(a[1], b[1], clamp01((time - a[0]) / (b[0] - a[0]))) : b[1];
    },
    placeAt(time, out) {
      const i = find(path, time, (spot) => spot.t);
      const [a, b] = [path[Math.max(i - 1, 0)], path[i]];
      return out.copy(a.up).lerp(b.up, b.t > a.t ? clamp01((time - a.t) / (b.t - a.t)) : 1).normalize();
    },
  };
}

// 영화와 결과 화면. set은 지구를 바꾸는 함수들(life.js).
// 돌려주는 것: { on 보여주는 중인지, card 결과 화면인지, look 카메라가 볼 자리, year 계절, turn 해가 도는 정도, start, update, stop }
function buildStory({ game, me, cam, set, homes, nature, reducedMotion, onStay, onLeave }) {
  const find = (id) => document.getElementById(id);
  const [spot, before] = [new THREE.Vector3(), new THREE.Vector3()];
  let film = null;
  let log = [];
  let [phase, time, end, said] = ['', 0, 0, 0];
  let next = 0;
  let turning = [0, 0];
  let changing = []; // 솟아오르거나 사라지거나 자라는 집 { item, way 1이면 솟는 중, grow 다음 단계로 자라는 중인지 }
  let standing = new Map(); // 번호 → 지금 서 있는 집
  let growing = new Map(); // 번호 → 심은 나무
  let built = new Map(); // 번호 → 지은 때(달)
  let raised = new Map(); // 번호 → 키운 때(달)들
  let paved = new Map(); // 번호 → 길을 깐 때(달)
  let [picked, gazing] = [null, false]; // 유적으로 고른 건물, 카메라가 그것을 보고 있는지

  const story = { on: false, card: false, look: new THREE.Vector3(), year: 0, turn: 0, start, update, stop, drag };
  const ageAt = (months) => LIFE.startAge + Math.floor(months / 12);

  function say(text, strong) {
    if (!strong && said > 0) return;
    said = strong ? 1.5 : 1.1;
    find('filmText').textContent = text;
    find('filmText').classList.remove('on');
    void find('filmText').offsetWidth;
    find('filmText').classList.add('on');
  }
  function showAge() {
    const age = `${ageAt(game.months)}`;
    if (find('filmAge').textContent !== age) find('filmAge').textContent = age;
    find('filmLine').style.transform = `scaleX(${end ? clamp01(game.months / end) : 1})`;
  }
  function enter(name) {
    [phase, time] = [name, 0];
  }
  function sayBeat({ item, first }) {
    const { k } = item;
    if (item.pair || (isSmall(item) && !first)) return;
    if (k === 'home') {
      const { group } = RECIPES[item.kind];
      const name = titleOf({ ...item, home: item.land });
      const called = HOME_SIZE[item.kind].moves ? `${name}의 첫 관문을` : `${name}${objectOf(name)}`; // 구간마다 이어 짓는 만리장성
      const house = group === 'home' && !log.some((other) => other !== item && other.k === 'home' && other.m <= item.m && other.no < item.no && !other.old && RECIPES[other.kind].group === 'home');
      say(house ? `첫 집으로 ${called} 지었어요` : `${item.land ? `${item.land}에 ` : ''}${called} ${BUILT_WORDS[item.kind] || (RECIPES[item.kind].land && !HOME_SIZE[item.kind].moves ? '닦았어요' : '지었어요')}`, house);
    } else if (k === 'land') say(`${item.name}에 처음 가봤어요`, true);
    else if (k === 'tool' && first) say(`${RECIPES[item.id].called} 만들었어요`, true);
    else if (k === 'tree') say(first ? '첫 나무를 심었어요' : '나무를 심었어요', first);
    else if (k === 'trust') say(`${VILLAGES[item.id].name}을 통째로 맡았어요`, true);
    else if (k === 'help') say(`${VILLAGES[item.id].name}을 도왔어요`, first);
    else if (k === 'hunt' && first) say(`처음으로 ${item.name ? `${item.name}${objectOf(item.name)}` : BEASTS[item.id].called} 잡았어요`, true);
    else if (k === 'tame') say(`${item.breed || '야생마'}${objectOf(item.breed || '야생마')} 길들였어요`, first);
    else if (k === 'pen' && first) say((item.born && `${BEASTS[item.kind].young}${subjectOf(BEASTS[item.kind].young)} 태어났어요`) || `${item.kind === 'horse' ? '마구간' : '목장'}에 ${item.breed}${objectOf(item.breed)} 데려왔어요`, true);
    else if (k === 'move') say(`${VILLAGES[item.from].name}에서 ${item.name}${subjectOf(item.name)} 이사 왔어요`, first);
    else if (k === 'road' && first) say(`첫 ${item.kind ? `${WAYS[item.kind].name}${objectOf(WAYS[item.kind].name)}` : '길을'} 깔았어요`, true);
    else if (k === 'hill') say(item.k2 ? '산을 깎았어요' : '산을 옮겨 평평한 땅을 만들었어요', first || !item.k2);
    else if (k === 'shift' && first) say('건물을 통째로 옮겼어요', true);
    else if (k === 'dress' && item.fresh) say(`${wearOf(item.guise.wear).name}${intoOf(wearOf(item.guise.wear).name)} 갈아입었어요`, first);
    else if (k === 'crop') say(`${first ? '밭에서 처음으로 ' : ''}${ITEMS[item.id].name}${objectOf(ITEMS[item.id].name)} 거뒀어요`, first);
    else if (k === 'fish') say(`${first ? (BREEDS[item.id][0] === 'clam' ? '갯벌에서 처음으로 ' : '바다에서 처음으로 ') : ''}${item.id}${objectOf(item.id)} ${BREEDS[item.id][0] === 'clam' ? '주웠어요' : '낚았어요'}`, first);
    else if (k === 'food') say(`${first ? '처음으로 ' : ''}${ITEMS[item.id].name}${objectOf(ITEMS[item.id].name)} ${first ? '맛봤어요' : '먹어봤어요'}`, first);
    else if (k === 'hoard') say(`지도를 따라가 ${HOARDS[item.id].name}${objectOf(HOARDS[item.id].name)} 찾았어요`, true);
    else if (k === 'moon') say(item.id === 'steal' ? '그믐회와 함께 달을 훔쳤어요' : '아무도 모르게 달을 지켜냈어요', true);
    else if (k === 'mend' && first) say('태풍에 날아간 이웃의 지붕을 고쳐줬어요', true);
    else if (k === 'feast') say(`${FEASTS[item.id].name}${objectOf(FEASTS[item.id].name)} 즐기며 ${FEASTS[item.id].dance}${objectOf(FEASTS[item.id].dance)} 배웠어요`, true);
    else if (k === 'peak') say(`${PEAKS[item.id].name} 꼭대기에 올랐어요`, true);
    else if (k === 'grow') {
      const { style } = standing.get(item.no) || {};
      const title = titleOf({ kind: item.kind, home: item.land, style, tier: item.tier });
      const was = titleOf({ kind: item.kind, home: item.land, style, tier: item.tier - 1 }); // 키우기 바로 앞의 이름
      say(stepOf(item).story || (stepOf(item).name ? `${was}${objectOf(was)} ${title}${intoOf(title)} 키웠어요` : `${was}에 한 층을 ${item.tier > 1 ? '더 ' : ''}올렸어요`), first || Boolean(stepOf(item).story));
    } else if (k === 'town') say(`${STAGES[item.stage].called} 됐어요`, true);
    else if (k === 'cut' && first) say('처음으로 재료를 모았어요', true);
  }
  // 명소를 짓는 동안에는 물러서서 명소가 한눈에 들게 한다.
  let grand = null; // { up, far 카메라 거리, till 이때까지 }
  function admire({ kind, up, tier = 0 }) {
    const { size, moves } = HOME_SIZE[kind];
    grand = { up: moves ? plotAt(kind, tier).up : up, far: (moves ? FILM.grand : size) * FILM.wide * BODY, till: time + FILM.admire };
  }
  // 한 가지 일을 지구에 보여준다. now면 움직임 없이 바로
  function play(beat, now) {
    const { item } = beat;
    if (item.k === 'home') {
      const home = homes.add({ kind: item.kind, up: new THREE.Vector3().fromArray(item.up), way: new THREE.Vector3().fromArray(item.way), home: item.land, mine: true, no: item.no, built: now || item.old || item.seat ? 1 : 0, ...(item.old && { old: item.old }), ...(item.seat && { seat: item.seat }), ...(item.folks && { folks: item.folks.map((folk) => ({ ...folk })) }), ...(item.ore && { ore: item.ore }), ...(item.field && { field: item.field }), ...(item.to && { to: item.to }), ...(item.style && { style: item.style }) });
      standing.set(item.no, home);
      if (item.seat) set.villages(game.villages, false); // 원래 있던 마을 집은 내 건물과 자리를 바꾼다.
      else if (!now && !item.old) changing.push({ item: home, way: 1 });
      if (!now && RECIPES[home.kind].land) admire(home);
    } else if (item.k === 'raze' && standing.has(item.no)) {
      const home = standing.get(item.no);
      settle(home);
      standing.delete(item.no);
      changing = changing.filter((other) => other.item !== home);
      if (now) homes.remove(home);
      else changing.push({ item: home, way: -1 });
    } else if (item.k === 'shift' && standing.has(item.no)) {
      const home = standing.get(item.no);
      settle(home);
      if ('style' in item) homes.restyle(home, item.style);
      homes.move(home, new THREE.Vector3().fromArray(item.up), new THREE.Vector3().fromArray(item.way), item.land);
    } else if (item.k === 'tree') {
      const node = nature.plant(item.kind, new THREE.Vector3().fromArray(item.up));
      if (node) {
        growing.set(item.no, node);
        game.trees.push({ node, born: item.m, no: item.no });
        nature.grow(node, 0);
      }
    } else if (item.k === 'fell' && growing.has(item.no)) {
      const node = growing.get(item.no);
      nature.uproot(node);
      game.trees = game.trees.filter((tree) => tree.node !== node);
    } else if (item.k === 'cut') {
      const node = nature.nodes[item.id];
      if (node && !node.gone) nature.remove(node);
    } else if (item.k === 'help') {
      game.villages[item.id] = (game.villages[item.id] || 0) + 1;
      set.villages(game.villages, !now);
    } else if (item.k === 'grow' && standing.has(item.no)) {
      const home = standing.get(item.no);
      settle(home);
      homes.grown(home, now ? item.tier : item.tier - 1);
      if (!now) changing.push({ item: home, way: 1, grow: true });
      if (!now && RECIPES[home.kind].land) admire({ ...home, tier: item.tier });
    } else if (item.k === 'move' && standing.has(item.no)) (standing.get(item.no).folks ||= []).push({ name: item.name, from: item.from });
    else if (item.k === 'pen' && standing.has(item.no)) {
      const herd = (standing.get(item.no).herd ||= []);
      if (item.out === undefined) herd.push({ kind: item.kind, breed: item.breed, look: item.look, ...(item.born && { born: item.m }) });
      else herd.splice(item.out, 1);
    } else if (item.k === 'dress') set.dress(item.guise);
    else if (item.k === 'tame') set.tame(item);
    else if (item.k === 'road') set.road(item.no);
    else if (item.k === 'peak') set.peak(item.id);
    else if (item.k === 'hill') set.hill(item.i, item.k2);
    else if (item.k === 'tool') {
      // 헬기장에서 조립을 마친 헬리콥터
      const pad = standing.get(item.no);
      if (pad) {
        settle(pad);
        homes.grown(pad, 0);
      }
      set.tool(item.id, pad);
    }
    else if (item.k === 'scrap') set.scrap(item.id);
    else if (item.k === 'walk') set.ride(item.by || '');
    if (!now) sayBeat(beat);
  }
  // 솟거나 자라던 집을 그 자리에서 다 된 모습으로 만든다.
  function settle(home) {
    changing.filter(({ item, way }) => item === home && way > 0).forEach(({ grow }) => { if (grow) homes.grown(home, home.tier + 1); else homes.build(home, 1); });
    changing = changing.filter(({ item, way }) => item !== home || way < 0);
  }
  function change(seconds) {
    changing = changing.filter(({ item, way, grow }) => {
      if (grow) {
        homes.raise(item, clamp01((item.rise || 0) + seconds / 0.7));
        if (item.rise === 1) homes.grown(item, item.tier + 1);
        return item.rise > 0;
      }
      const k = clamp01(item.built + (way * seconds) / 0.7);
      homes.build(item, k);
      if (way < 0 && k === 0) homes.remove(item);
      return way > 0 ? k < 1 : k > 0;
    });
  }
  // 영화 속 사람을 옮긴다. 움직인 거리를 돌려준다.
  function lead(at, seconds) {
    film.placeAt(at, spot);
    before.copy(me.up);
    me.up.lerp(spot, follow(7, seconds)).normalize();
    const moved = before.distanceTo(me.up) * RADIUS;
    if (moved > BODY * 0.01) {
      before.subVectors(me.up, before);
      me.forward.copy(before);
      me.forward.addScaledVector(me.up, -me.forward.dot(me.up)).normalize();
    }
    set.boat(seconds);
    return Math.min(moved, BODY * 8 * seconds);
  }

  function start({ log: told, birth, turn }) {
    [log, end, said, next, picked] = [told, game.months, 0, 0, null];
    film = filmOf(log, end);
    built = new Map(log.filter(({ k }) => k === 'home').map(({ no, m }) => [no, m]));
    raised = new Map();
    log.filter(({ k }) => k === 'grow').forEach(({ no, m }) => raised.set(no, [...(raised.get(no) || []), m]));
    paved = new Map(log.filter(({ k }) => k === 'road').map(({ no, m }) => [no, m]));
    standing = new Map(homes.list.filter(({ mine }) => mine).map((item) => [item.no, item]));
    [growing, changing] = [new Map(), []];
    Object.assign(story, { on: true, card: false, birth, year: LIFE.startMonth / 12 });
    story.look.copy(me.up);
    story.turn = turn;
    // 태어난 곳이 환한 아침이 되게 해를 앞으로 돌린다.
    const morning = -(spotOf(birth).lon + 34) / 360;
    turning = [turn, morning + Math.ceil(turn - morning)];
    cam.goal = FILM.globe;
    find('film').hidden = false;
    showAge();
    grand = null;
    enter('rise');
    if (reducedMotion) finish();
    else say(`${ageAt(end)}살, 지나온 길을 돌아봐요`, true);
  }
  function blank() {
    changing = [];
    standing = new Map();
    growing = new Map();
    game.months = 0;
    game.villages = {};
    set.blank();
  }
  // 남은 일을 한꺼번에 보여주고 결과로 넘어간다.
  function finish() {
    if (phase === 'card') return;
    if (phase === 'rise' || phase === 'rewind' || phase === 'dive') {
      blank();
      next = 0;
    }
    [...changing].forEach(({ item, way }) => (way > 0 ? settle(item) : homes.remove(item)));
    changing = [];
    for (; next < film.beats.length; next += 1) play(film.beats[next], true);
    film.placeAt(film.whole, me.up);
    set.boat(1);
    game.months = end;
    story.turn = turning[1];
    story.year = LIFE.startMonth / 12;
    showCard();
  }
  function update(seconds) {
    time += seconds;
    said -= seconds;
    let moved = 0;
    if (phase === 'rise') {
      story.turn = mix(turning[0], turning[1], ease(0, 1, time / FILM.rise));
      if (time > FILM.rise) {
        enter('rewind');
        say('처음으로 되감는 중이에요', true);
      }
    } else if (phase === 'rewind') {
      const k = ease(0, 1, time / FILM.rewind);
      const at = film.whole * (1 - k);
      game.months = film.monthAt(at);
      lead(at, seconds);
      story.look.lerp(story.birth, follow(1.5, seconds)).normalize();
      standing.forEach((item, no) => {
        const tier = (raised.get(no) || []).filter((m) => m <= game.months).length;
        if ((item.tier || 0) > tier) homes.grown(item, tier);
        if (built.get(no) <= game.months && k < 1) return;
        standing.delete(no);
        if (item.old || item.seat) homes.remove(item); // 원래 있던 마을 집으로 되돌아간다.
        else changing.push({ item, way: -1 });
      });
      set.roads((no) => paved.get(no) <= game.months && k < 1);
      set.peaks(log.filter(({ k: what, m }) => what === 'peak' && m <= game.months && k < 1).map(({ id }) => id));
      const helps = {};
      log.forEach(({ k: what, m, id }) => { if (what === 'help' && m <= game.months && k < 1) helps[id] = (helps[id] || 0) + 1; });
      set.villages(helps, false);
      change(seconds);
      if (time > FILM.rewind + 0.8) {
        blank();
        me.up.copy(story.birth);
        cam.goal = FILM.near;
        enter('dive');
        say(`${LIFE.startAge}살, 빈 땅에서 시작했어요`, true);
      }
    } else if (phase === 'dive') {
      story.look.lerp(story.birth, follow(3, seconds)).normalize();
      if (time > FILM.dive) enter('play');
    } else if (phase === 'play') {
      const at = Math.min(time, film.whole);
      for (; next < film.beats.length && film.beats[next].t <= at; next += 1) play(film.beats[next], false);
      game.months = film.monthAt(at);
      // 봄에 시작해서 봄에 끝나게 바퀴 수를 맞춘다.
      story.year = (LIFE.startMonth / 12 + (Math.min(time / film.whole, 1) * Math.max(Math.round(film.whole / FILM.season), 1))) % 1;
      moved = lead(at, seconds);
      const seen = grand?.till > time ? grand : { up: me.up, far: FILM.near };
      story.look.lerp(seen.up, follow(3.2, seconds)).normalize();
      // 멀리 움직이면 물러나서 따라간다.
      cam.goal = Math.min(Math.max(seen.far, cam.up.distanceTo(seen.up) * RADIUS * 3), 0.4);
      change(seconds);
      if (time > film.whole + 1) {
        enter('pull');
        cam.goal = FILM.card;
        say('이렇게 살았어요', true);
      }
    } else if (phase === 'pull') {
      story.look.lerp(focus(spot), follow(1.6, seconds)).normalize();
      change(seconds);
      if (time > FILM.pull) finish();
    } else if (phase === 'card' && picked && gazing) story.look.lerp(picked.up, follow(3, seconds)).normalize();
    showAge();
    return moved;
  }
  // 지은 것들의 한가운데
  function focus(out) {
    const mine = homes.list.filter((item) => item.mine);
    if (!mine.length) return out.copy(story.birth);
    out.set(0, 0, 0);
    mine.forEach(({ up }) => out.add(up));
    return out.normalize();
  }
  // 결과 화면에서 지구를 끌어서 돌린다.
  function drag(dx, dy) {
    gazing = false;
    before.crossVectors(cam.north, story.look).normalize();
    story.look.addScaledVector(before, -dx).addScaledVector(cam.north, dy).normalize();
    // 극을 넘어가면 위아래가 뒤집힌다.
    if (Math.abs(story.look.y) > 0.94) story.look.setY(Math.sign(story.look.y) * 0.94).normalize();
  }

  /* 결과 화면 */
  function showCard() {
    enter('card');
    story.card = true;
    cam.goal = FILM.card;
    focus(story.look);
    find('film').hidden = true;
    find('ending').hidden = false;
    fillCard();
    find('endName').focus({ preventScroll: true });
  }
  function fillCard() {
    const mine = homes.list.filter((item) => item.mine);
    const life = lifeOf({ log, home: game.home, homes: mine, trees: game.trees.length, tally: game.tally });
    story.name = life.name;
    find('endAge').textContent = `${game.home}에서 태어나 ${ageAt(end)}살까지`;
    find('endName').textContent = life.name;
    showFacts(find('endFacts'), life);
    // 같은 나라의 같은 건물은 하나로 묶는다. 꽃밭과 가로등처럼 작은 것은 오래 남지 않고, 터널은 산이 있어야 하고, 물려받은 것은 내가 지은 것이 아니라서, 명소는 다 짓지 않았으면 뺀다.
    const kinds = new Map();
    mine.filter((item) => item.kind !== 'flowers' && item.kind !== 'tunnel' && !isPatch(item) && !item.seat && !isOld(item) && !HOME_SIZE[item.kind].still && (!RECIPES[item.kind].land || (isWonder(item) && !isGrand(item)))).sort((a, b) => (a.tier || 0) - (b.tier || 0)).forEach((item) => kinds.set(`${titleOf(item)} ${item.home}`, item)); // 이름이 같으면 가장 많이 키운 것
    const choices = [...kinds.values()].sort((a, b) => a.rank - b.rank);
    picked = choices[0] || null;
    gazing = true;
    find('relics').hidden = !choices.length;
    find('relicList').replaceChildren(...choices.map((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `${svgOf(pictureOf(item))}<span><b>${titleOf(item)}</b><small>${item.home || '이름 없는 땅'}</small></span>`;
      button.setAttribute('aria-pressed', String(item === picked));
      button.addEventListener('click', () => {
        [picked, gazing] = [item, true];
        [...find('relicList').children].forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      });
      return button;
    }));
  }
  function stop() {
    Object.assign(story, { on: false, card: false });
    phase = '';
    find('film').hidden = true;
    find('ending').hidden = true;
  }
  // 스페이스를 누르다가 건너뛰지 않게 단추에 초점을 주지 않는다. 대신 Esc로 건너뛴다.
  find('skip').addEventListener('click', finish);
  window.addEventListener('keydown', (event) => { if (event.code === 'Escape' && story.on && !story.card) finish(); });
  find('stay').addEventListener('click', onStay);
  find('leave').addEventListener('click', () => onLeave(picked));
  return story;
}
