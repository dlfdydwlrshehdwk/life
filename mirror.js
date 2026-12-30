// 내 모습을 고르는 창: 고를 것마다 그린 작은 그림, 창의 글과 누르기. 고를 수 있는 것들은 hairs.js, faces.js, guise.js에 있고, 무엇을 가졌는지는 life.js가 맡는다.

const GUISE_TABS = { hair: '머리', face: '얼굴', paint: '화장', wear: '옷', hat: '모자', dye: '옷 색' };
const WEAR_KINDS = { basic: '늘 입는 옷', mall: '백화점에서 산 옷', secret: '비밀의 옷', land: '나라 옷', feast: '축제 옷' };
const kindOfWear = (id) => (feastOf(id) ? 'feast' : ['land', 'mall', 'secret'].find((kind) => WEARS[id][kind]) || 'basic');
// 옷을 바꾸면 그 옷의 본래 색으로 돌아간다.
const putWear = (guise, id) => ({ ...guise, wear: id, coat: '', skirt: '', trim: '' });

/* ---------- 작은 그림 ---------- */

// 보는 자리마다 [가로, 세로(점), 거리, 높이(키), 옆으로 돈 각도]
const PICS = { head: [168, 168, 1.42, 0.785, -0.32], front: [168, 168, 0.95, 0.785, 0], near: [168, 168, 0.72, 0.775, 0.16], side: [168, 168, 0.72, 0.77, 0.75], full: [168, 224, 2.75, 0.5, 0.35] };
// 모습 하나를 작은 그림으로 그리는 화가. 큰 화면과 따로 그린다. 돌려주는 것: { draw(모습, 보는 자리) → 그림판, ready() 그릴 수 있는지 }
function buildPainter(mergeGeometries) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
  const model = buildWalker(mergeGeometries, withSheen(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })));
  const [key, rim] = [new THREE.DirectionalLight('#fff4e2', 2.3), new THREE.DirectionalLight('#dce6ff', 0.8)];
  key.position.set(-1.2, 2, 2.4);
  rim.position.set(1.5, 1.5, -2);
  scene.add(model.object, key, rim, new THREE.HemisphereLight('#ffffff', '#b8b0a4', 1.35));
  model.animate({ moved: 0, clock: 0, seconds: 1 });
  let ready = false; // 재질을 다 익혔는지. 첫 그림에서 멈칫하지 않게 뒤에서 익힌다.
  renderer.compileAsync(scene, camera).then(() => { ready = true; });
  const draw = (guise, view) => {
    const [wide, tall, near, base, turn] = PICS[view];
    const over = view === 'head' && !guise.hat ? HAIRS[guise.hair]?.tall || 0 : 0; // 솟은 머리는 물러나서 다 보여준다.
    const [far, high] = [near + over * 2, base + over * 0.42];
    model.dress(guise);
    model.object.rotation.y = turn;
    renderer.setSize(wide, tall, false);
    camera.aspect = wide / tall;
    camera.position.set(0, high + 0.04, far);
    camera.lookAt(0, high, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const picture = document.createElement('canvas');
    Object.assign(picture, { width: wide, height: tall });
    picture.getContext('2d').drawImage(renderer.domElement, 0, 0);
    return picture;
  };
  return { draw, ready: () => ready };
}
// 무엇을 고르는지에 따라 보는 자리
const viewOf = (part, to) => ({ wear: 'full', mood: 'front', paint: MAKEUPS[to]?.set === 'ear' ? 'side' : 'near' })[part] || 'head';
// 이것을 고르면 어떤 모습인지. 그림에 보이는 것만 담아서, 상관없는 것을 바꿨을 때 다시 그리지 않게 한다.
function sampleOf(part, to, { skin, sheen, hair, tint, low, paint }) {
  const plain = { ...BARE, skin, sheen, hair, tint };
  if (part === 'wear') return putWear({ ...plain, low }, to);
  return { ...plain, ...(part === 'mood' && { paint }), [part]: to };
}

/* ---------- 고르는 창 ---------- */

// now(): 지금 모습, wears(): 고를 수 있는 옷들 [{ id, made 지었는지 }], hats(): 고를 수 있는 모자들의 이름, costHtml(): 짓는 데 드는 옷감, enough(): 지을 만큼 있는지
// wear(모습): 갈아입기, tryOn(모습): 입어만 보기, sew(옷): 짓기(지었으면 참), focus(탭): 어디를 가까이 볼지, opened(): 열릴 때(못 열면 거짓), closed(): 닫힐 때
// 돌려주는 것: { open, close, shown() 열려 있는지, paint() 아직 못 그린 그림을 조금 그린다(열려 있는 동안 장면마다 부른다) }
function buildGuise({ now, wears, hats, costHtml, enough, wear, tryOn, sew, focus, opened, closed, mergeGeometries }) {
  const find = (id) => document.getElementById(id);
  const [panel, body, bar] = ['guise', 'guiseBody', 'guiseSew'].map(find);
  let tab = 'hair';
  let trying = ''; // 아직 짓지 않고 입어보는 옷
  let sliding = null; // 색 고르는 판을 끄는 동안 보여줄 모습. 장면마다 한 번만 입힌다.
  let painter = null; // 처음 열 때 만든다.
  let due = []; // 아직 못 그린 그림들 [{ shot, look, view, key }]
  let stirred = false; // 그릴 것을 다시 찾아볼지
  const drawn = new Map(); // 그려둔 그림. 창을 닫으면 버린다.

  // 머리는 그림만 보고 고른다. 이름은 적지 않고 묶음의 제목만 둔다.
  const tile = (part, to, name, made = true) => (part === 'hair'
    ? `<button type="button" class="pic plain" data-part="${part}" data-to="${to}" aria-label="${name}"><span class="shot"></span></button>`
    : `<button type="button" class="pic" data-part="${part}" data-to="${to}"><span class="shot${part === 'wear' ? ' tall' : ''}"></span>${name}${made ? '' : '<small>짓기</small>'}</button>`);
  const pics = (part, list) => `<div class="pics">${list.map(([id, name, made]) => tile(part, id, name, made)).join('')}</div>`;
  const chip = (part, to, name) => `<button type="button" class="chip" data-part="${part}" data-to="${to}">${name}</button>`;
  // bare: 옷의 본래 색으로 돌리는 단추. 여기에 없는 색은 직접 고른다.
  const dyes = (part, list, bare = '') => `<div class="dyes">${bare && chip(part, '', bare)}${list.map(([color, name]) => `<button type="button" class="dye" data-part="${part}" data-to="${color}" aria-label="${name}" title="${name}" style="--dye: ${lookOf(color)}"></button>`).join('')}${part === 'skin' ? '' : `<label class="dye own" title="직접 고르기"><input type="color" data-part="${part}" aria-label="직접 고르기"></label>`}</div>`;
  // 색 단추의 바탕. 무지개 염색은 색띠를 그 방향대로 보여준다.
  const lookOf = (color) => {
    if (!RAINBOWS[color]) return color;
    const { band } = RAINBOWS[color];
    const stripes = (way) => `linear-gradient(${way}, ${band.map((ink, i) => `${ink} ${(i / band.length) * 100}% ${((i + 1) / band.length) * 100}%`).join(', ')})`;
    if (color === 'tips') return `linear-gradient(#2b211c 42%, transparent 58%), ${stripes('90deg')}`;
    return color === 'locks' ? stripes('90deg') : `linear-gradient(${color === 'soft' ? 155 : 180}deg, ${band.join(', ')})`;
  };
  const named = (list) => Object.entries(list).map(([id, { name }]) => [id, name]);
  // 묶음마다 제목을 달아 늘어놓는다. kinds: { 묶음: 제목 }, kindOf(이름): 어느 묶음인지
  const groups = (part, kinds, list, kindOf) => Object.entries(kinds).map(([kind, title]) => {
    const mine = list.filter(([id]) => kindOf(id) === kind);
    return mine.length ? `<h3>${title}</h3>${pics(part, mine)}` : '';
  }).join('');
  const PAGES = {
    hair: () => `<h3>머리색</h3>${dyes('tint', [...HAIR_DYES, ...named(RAINBOWS)])}${groups('hair', HAIR_KINDS, named(HAIRS), (id) => HAIRS[id].kind)}`,
    face: () => `<h3>살색</h3>${dyes('skin', SKINS)}<h3>독특한 살색</h3>${dyes('skin', ODD_SKINS)}<h3>살결</h3><div class="chips">${Object.entries(SHEENS).map(([id, [name]]) => chip('sheen', id, name)).join('')}</div><h3>표정</h3>${pics('mood', named(MOODS))}`,
    paint: () => `<div class="chips">${chip('paint', '', '민낯')}</div>${groups('paint', PAINT_KINDS, named(MAKEUPS), (id) => MAKEUPS[id].kind || MAKEUPS[id].set)}`,
    wear: () => `<div class="chips two">${chip('low', 'pants', '바지')}${chip('low', 'skirt', '치마')}</div>${groups('wear', WEAR_KINDS, wears().map(({ id, made }) => [id, wearOf(id).name, made]), kindOfWear)}`,
    hat: () => pics('hat', [['', '맨머리'], ...hats().map((id) => [id, hatBy(id).name])]),
    dye: () => [['coat', '윗옷'], ['skirt', '아래옷'], ['trim', '띠와 깃']].map(([part, name]) => `<h3>${name}</h3>${dyes(part, DYES, '본래 색')}`).join(''),
  };
  const worn = () => (trying ? putWear(now(), trying) : now()); // 지금 몸에 걸친 것

  // 고른 것에 표시하고, 달라진 그림을 다시 그리게 맡긴다.
  function mark() {
    const guise = worn();
    due = [];
    [...body.querySelectorAll('button[data-part]')].forEach((button) => {
      const { part, to } = button.dataset;
      button.setAttribute('aria-pressed', String(part === 'paint' && to ? guise.paint.split(' ').includes(to) : part === 'tint' ? (dyeOf(guise.tint).kind || guise.tint) === to : guise[part] === to));
      const shot = button.querySelector('.shot');
      if (!shot) return;
      const [look, view] = [sampleOf(part, to, guise), viewOf(part, to)];
      const key = view + JSON.stringify(look);
      if (shot.dataset.key === key) return;
      if (drawn.has(key)) hang(shot, key);
      else due.push({ shot, look, view, key });
    });
    [...body.querySelectorAll('input[type="color"]')].forEach((input) => {
      const color = dyeOf(guise[input.dataset.part]).plain;
      input.value = color || '#ffffff';
      input.parentElement.dataset.on = String(Boolean(color) && !input.closest('.dyes').querySelector('[aria-pressed="true"]'));
    });
    stirred = true;
    bar.hidden = !trying;
    if (trying) {
      find('guiseCost').innerHTML = costHtml();
      find('guiseMake').disabled = !enough();
    }
  }
  function hang(shot, key) {
    shot.dataset.key = key;
    shot.replaceChildren(drawn.get(key));
  }
  // 보이는 자리의 그림부터 그린다. 한 장면에 다 그리면 멈칫하니 조금씩 나눠 그린다.
  function paint() {
    if (sliding) tryOn(sliding);
    sliding = null;
    painter ||= buildPainter(mergeGeometries);
    if (!stirred || !painter.ready()) return;
    const until = performance.now() + 5;
    do {
      const next = due.findIndex(({ shot }) => { const y = shot.parentElement.offsetTop - body.scrollTop; return y > -160 && y < body.clientHeight + 60; });
      if (next < 0) {
        stirred = false;
        return;
      }
      const [{ shot, look, view, key }] = due.splice(next, 1);
      drawn.set(key, painter.draw(look, view));
      hang(shot, key);
    } while (performance.now() < until);
  }
  function drop() {
    if (trying) tryOn(now());
    trying = '';
  }
  function show() {
    body.innerHTML = PAGES[tab]();
    mark();
  }
  function turnTo(name) {
    drop();
    tab = name;
    [...find('guiseTabs').children].forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
    focus(tab);
    show();
    body.scrollTop = 0;
  }
  function pick(part, to) {
    if (part === 'tint' && RAINBOWS[to]) to = `${to} ${dyeOf(now().tint).plain}`; // 본래 머리색을 남겨 둔다. 끝만 물들이면 뿌리는 그 색이다.
    if (part === 'wear') {
      drop();
      if (!wears().find(({ id }) => id === to).made) {
        trying = to;
        tryOn(putWear(now(), to));
        mark();
        return;
      }
      wear(putWear(now(), to));
    } else {
      wear({ ...now(), [part]: part === 'paint' ? putPaint(now().paint, to) : to });
      if (trying) tryOn(putWear(now(), trying));
      if (part === 'hair') focus(tab);
    }
    mark();
  }
  find('guiseTabs').innerHTML = Object.entries(GUISE_TABS).map(([id, name]) => `<button type="button" data-tab="${id}">${name}</button>`).join('');
  find('guiseTabs').addEventListener('click', ({ target }) => { if (target.dataset.tab) turnTo(target.dataset.tab); });
  body.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (button) pick(button.dataset.part, button.dataset.to);
  });
  body.addEventListener('scroll', () => { stirred = true; }, { passive: true });
  // 색 고르는 판을 끄는 동안에는 보여주기만 하고, 손을 떼면 정한다.
  body.addEventListener('input', ({ target }) => { sliding = { ...worn(), [target.dataset.part]: target.value }; });
  body.addEventListener('change', ({ target }) => {
    sliding = null;
    pick(target.dataset.part, target.value);
  });
  find('guiseMake').addEventListener('click', () => {
    const id = trying;
    if (!sew(id)) return;
    trying = '';
    wear(putWear(now(), id));
    show();
  });
  function open() {
    if (opened() === false) return;
    panel.hidden = false;
    turnTo(tab);
    find('guiseTitle').focus({ preventScroll: true });
  }
  function close() {
    if (panel.hidden) return;
    drop();
    panel.hidden = true;
    body.replaceChildren();
    drawn.clear();
    due = [];
    closed();
  }
  find('guiseClose').addEventListener('click', close);
  return { open, close, paint, shown: () => !panel.hidden };
}
