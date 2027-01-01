# 산과 터널

산의 모양과 오르기, 터널, 산 깎기, 산에 놓인 절과 산장을 고칠 때 읽는다.

## 알아둘 것

**산.** 산은 막힌 벽이 아니라 땅의 일부다. `mountains.at(자리)`가 `{ m 산, rise 땅에서 솟은 높이(키), k 산 높이의 몇 배인지 }`를 주고(산이 아니면 `null`), `steepAt(자리)`가 기울기(1이면 45도), `onTrail(자리)`이 산길 위인지, `gentle(자리)`가 동물이 다닐 만한지 알려준다. 산은 세 가지다: 산줄기의 산(`RANGE_LOOKS`, 자리는 `earth.js`의 `RANGES` 그대로)과 이름난 산(`PEAKS`, `id`가 있고 `mountains.peaks`에 있다), 이름난 돌산(`QUARRIES`, `crag`에 이름이 있고 `mountains.crags`에 있다. [works.md](works.md)의 숲과 돌산). `nature.nodes`에 있는 `mountain`은 번호를 맞추려고 남겨둔 것이라 그리지도 막지도 않는다. 건물, 마을, 유적에 걸리는 산은 `mountains.fit(비워둘 곳들)`이 그만큼 작게 세우고(`m.k`, 1이면 제 크기), 너무 작아지면 없앤다(`m.k`가 0). 그래서 산을 다룰 때는 `k`가 0이 아닌지 본다. 내가 지은 건물과 유적 때문에 줄이는 것은 산비탈이 정말 닿을 때(`touches`)뿐이라, 산기슭에 새로 지어도 산이 작아지지 않는다. `fit`은 `begin`에서 건물을 더하기 전에, 그리고 유적이 바뀔 때 부른다. 산이 커지기 전의 저장은 `peaks` 칸이 없고, 그러면 `toFoot`이 나와 동물을 산기슭으로 옮긴다. 산비탈인지는 `hilly(자리)`, 산비탈이거나 이름난 숲속인지는 `onSlope(자리)`로 묻는다. `onSlope`인 데에는 집, 길, 내려앉기가 안 된다(산비탈에 나무는 된다). 못 하는 까닭을 말할 때는 `steepWhy`가 둘을 가른다.

**오르기.** 규칙은 `CLIMB`에, 막는 까닭은 `BARS`에 있다(빽빽한 숲도 `wood`로 여기에 있다). `walk`가 한 걸음 앞을 `barAt`에 물어보고 막히면 `me.bar`에 까닭을 적고 말로 알려준다. 가파르면 `me.cling`이 참이 되고 `walker`의 `climb` 동작을 쓴다. 꼭대기에서 `summitHere`가 단추를 내고 `plantFlag`가 꽂는다. 꽂은 산은 `game.peaks`(이름 목록), 만난 산은 `game.met`에 있다. 가까이 가면 `meetPeak`이 `game.met`에 조용히 적기만 한다. 글도 카메라도 없다(사용자가 정함). `moveCamera`의 `liftOver`는 산이 나를 가리지 않게 더 내려다보게 한다.

**터널.** 건물은 문 두 개다. `homes.list`에 `kind: 'tunnel'`이 둘 있고 `to`가 서로의 `no`다. 짝을 맞춘 것은 `tunnels.list`(`{ doors, lane }`)이고 `tunnels.sync()`가 문이 늘거나 줄 때 다시 센다. 통로의 자리는 `lane.local(up)`이 주는 `s`(첫째 문에서 간 거리)와 `t`(옆으로 벗어난 거리)로 다루고, `lane.spot(담을 것, s, t)`로 되돌린다. 들어가 있으면 `me.under`가 그 터널이다. 그동안은 지나는 산이 열려서 `heightAt`이 산을 빼고 땅 높이를 준다(`mountains.covered`가 참인 곳). 들어가고 나오는 것은 `goIn`과 `bore`, 따라오는 동물까지 나온 다음 덮는 것은 `mindTunnel`이다. 덮기 전에는 `barAt`이 그 산으로 못 들어가게 막는다. 누른 곳이 산 너머면 `throughTunnel`이 `goal.via`를 채워 문으로 이끈다. 문의 모습은 `lookOf`가 `gateOf(문)`으로 고르고, 문은 아무것도 막지 않는다(`block: 0`, 문기둥은 따로 막는다). 걸을 때 산으로 치지 않는 높이가 필요하면 `earth.heightAt`을 쓴다. `fit`에는 터널의 문을 넘기지 않는다(산이 작아져 문이 허공에 뜬다).

**산 깎기.** 깎은 산은 `game.hills`에 `{ 산줄기 산의 번호(`mountains.ranges`의 차례): 남은 크기 }`로 있다. 바꾼 다음에는 `mountains.shave(game.hills)`와 `mountains.fit()`을 차례로 부른다(`levelHill`이 한꺼번에 한다). 깎는 동안의 모습은 `mountains.peel(산, 높이, 광물 색)`이고 끝나거나 그만두면 `peel(null, null)`이다. 한 번에 얼마나 깎는지는 `cutOf`가 정한다. 터널과 산 깎기는 할 때마다 재료와 시간이 달라서 `me.craft.job`에 적고, `craft`는 `growth || job || RECIPES[id]`를 본다.

**산에 두는 건물.** 절, 산장, 천막은 `PEAKS`의 `props`에서 `put(x, z, 각도, 만들기, { base, say, … })`로 놓는다. `base: [반너비, 반깊이, 돌 색]`을 꼭 준다. 그러면 가까이에서(`near`) 가장 평평한 자리를 찾아 앉히고, 남는 기울기는 돌 축대와 계단으로 메운다. 주지 않으면 비탈에 반쯤 파묻힌다. `say`는 눌렀을 때 하는 말이다. 내가 지은 집과 헷갈리지 않게 무엇인지 적는다. 이것들은 `mountains.peaks[].sights`에 있고, 자리를 옮긴 것은 `seats`에 남아 부딪힘 칸(`solids`)도 따라 옮긴다. 멀리서 크게 그린 집은 산에 파묻히지 않게 `homes`가 `mountains.hillsBy`를 보고 산 반대쪽으로 조금 비켜 그린다(실제 자리는 그대로다).

## 자주 하는 일

- **이름난 산 추가:** `peaks.js`의 `PEAKS` 맨 끝에 넣는다(가운데에 넣으면 산에서 벤 나무의 번호가 어긋난다). 값의 뜻은 `PEAKS` 바로 위에 적혀 있다. `shape(x, z)`는 `coneAt`, `domeAt`, `craterAt`, `bluffAt`을 섞어 만들고, 그 나라다운 것은 `props`에 `put`으로 놓고(건물이면 `base`와 `say`도) 산길은 `trail`로 낸다. 마을, 철산, 초원의 한가운데와 겹치지 않게 한다. 꼭대기까지 갈 수 있는지(`steepAt`이 1.5를 넘지 않는 길이 있으면 맨손, 아니면 밧줄)와 그 나라에 집 지을 땅이 넉넉히 남는지 본다. 오르지 않는 산은 `closed`에 까닭을 적는다.
- **산줄기 모습 추가:** `RANGE_LOOKS`에 넣고 `RANGE_STYLES`에 이름을 적는다(`RANGES`와 같은 순서).
- **터널 문 추가:** `tunnels.js`의 `GATE_LOOKS`에 색, `GATES`에 나라를 적고, 문 위에 얹는 것은 `crownOf`에 넣는다. 통로의 너비(`TUNNEL.half`)보다 안쪽으로 튀어나오지 않게 만든다.

## 콘솔에서 확인하기

`const L = await life`를 먼저 한다.

- 산 곁으로 가기: `const p = L.mountains.peaks.find((x) => x.id === 'fuji')`를 찾아 `L.me.up`을 그 곁에 둔다. 꼭대기까지 걷기: `L.me.goal = { up: p.top.up.clone(), node: null }`. 도구는 `L.game.tools`의 `rope`, `coat`, `ironpick`
- 터널 뚫지 않고 놓기: `const s = L.tunnels.survey(산기슭 자리, 0)`이 `s.why` 없이 나오면, `L.homes.add({ kind: 'tunnel', no: 900, to: 901, up: s.a, way: s.lane.w.clone().negate(), home: '대한민국', mine: true, built: 1, stock: 0, part: 0 })`와 짝(`no: 901, to: 900, up: s.b, way: s.lane.way(s.a.clone(), s.length)`)을 넣는다. 산기슭 자리는 `L.mountains.footOf(산, 24)`
- 산 깎아 두기: `L.mountains.shave({ 산 번호: 0.42 }); L.mountains.fit()`
- 처음 지구가 안 바뀌었는지: 자연물과 산을 놓는 코드를 고쳤으면, 고치기 전의 사본(`git worktree`나 복사)과 `L.nature.nodes`의 `kind`, `up`, `wide`를 차례대로 합친 값을 견준다. 하나라도 다르면 벤 나무의 번호가 어긋나니 저장의 숫자를 올린다.
