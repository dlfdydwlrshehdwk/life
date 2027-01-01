# 명소, 관저, 큰 공사

나라의 명소와 표지판, 만리장성, 관저, 운하와 해저터널과 댐을 고칠 때 읽는다.

## 알아둘 것

**나라의 명소.** 화면에서는 '명소', 코드에서는 `wonder`라고 부른다. `RECIPES`의 `group: 'wonder'`이고 `land`가 그 나라다. **실제로 있는 자리에만, 크게 짓는다(사용자가 정함: "정해진 자리에 지어져야 미리 준비할 수 있을 것 같다").** 자리는 `WONDERS`의 `at`이고 `plotAt(이름, 단계)`가 `{ up, way }`를 준다. 한 나라에 하나에서 셋까지 있고(`land`가 같다).
- **단계.** `WONDERS` 하나로 `RECIPES`(터), `GROWS`(그다음 단계들), 모형, 크기가 모두 만들어진다. 보통은 `tier` 0이 터, 1이 뼈대, 2가 완성이고, `stages`가 있으면(피라미드 넷, 만리장성 다섯) 그 수만큼이다. 그래서 **다 지었는지는 `isWonder(건물)`로 묻고 `tier`를 2와 견주지 않는다.** 지은 것(짓는 중까지)은 `myWonder(이름)`이다. `buds`면 자라는 동안 새로 생기는 것만 땅에서 솟는다(`item.bud`).
- **터.** 아직 짓지 않은 명소의 자리에는 `'plot 이름'` 모형이 서 있다(저장하지 않는다). 목록은 `sights.plots`, 그 자리가 터인지는 `sights.plotBy(자리, 여유)`이고, 집은 `inWay`가, 길은 `plotUnder`가 막는다. 터에 걸리는 땅은 `earth.js`의 `levelAt`이 평평하게 둔다. 그래서 `at`이나 `size`를 바꾸면 그 둘레의 땅 높이가 조금 달라진다.
- **어떤 명소가 있는지 미리 알려주지 않는다(사용자가 정함: "그걸 알아가는 것 또한 게임의 묘미").** 만들기에 명소 묶음이 없고(`GROUPS`에 `wonder`가 없다) 지도에도 나오지 않는다. 무엇인지 아는지는 저장하지 않고 `drawnFor(이름)`이 정한다: 벌써 짓고 있거나, 바라는 마을의 마지막 장을 수락했거나(`game.agreed`가 `TRUST.after` 이상), 바라는 마을이 없는 명소면(`seatFor`가 없다) 표지판을 읽었다(`lotOf(이름)`이 `game.saw`에 있다). 마을이 바라는 명소의 터에도 볼거리 이름이 있을 수 있는데(모스크바, 시드니처럼 다른 마을이 보고 와달라고 하는 곳), 그 표지판은 읽어도 어느 마을에 물어볼지만 나온다. 화면에 명소의 이름을 쓰기 전에 꼭 이것을 물어본다. 모르는 터에 걸리면 `emptyFor`가 '표지판이 서 있는 빈터'라고만 한다.
- **표지판**은 `sights.plots`마다 있고 읽는 자리가 `stand`다. 모르는 명소면 `SIGNS`의 글만, 아는 명소면 짓는 단계마다 드는 재료와 좋아지는 것, '터 미리 보기'(`seeSite`)나 '지으러 가기'가 나온다. 터에 걸리는 것은 `whySite`가 알려주고, 나무와 바위는 막지 않고 `clearSpot`이 치운다. 단계가 끝나면 `unveil`이 멀리서 한눈에 보여준다.
- **걸어 들어가기.** 명소는 통째로 막지 않는다. `halls.at(자리)`가 발 디딜 높이와 막혔는지를 준다(`halls.js`). 모형을 바꾸면 저절로 다시 재므로 따로 적을 것이 없다. 더 높이 오르게 하려면 `climb`을 적는다(피라미드 12). 계단은 한 턱이 `HALLS.step`을 넘지 않게, 문은 어깨가 지나가게 만들고, 사방에서 걸어 들어가 본다.
- **만리장성.** 명소 건물 하나(`moves: true`)가 지금 성벽이 끝난 관문이고, 한 구간을 이으면 `homes.grown`이 다음 관문(`WALL.gates`)으로 옮긴다. 지나온 성벽과 관문은 `greatwall.js`가 `tier`를 보고 그린다. 막는 칸은 `node.wall`이고 길은 이것을 무시한다(길이 지나는 데는 밑이 트인다). 지나갈 자리에는 `wall.keeps`가 집을 못 짓게 한다. 위를 걷는 동안에는 `me.atop`이 참이고 `walk`가 `stroll`로 넘어간다. 성벽 위의 높이는 `wall.topAt(자리)`다.
- **좋아지는 것**은 `gain`에 적는다: 물건 이름이면 `town.js`의 `blessOf(물건)`이 `rateOf`에 곱하고, 그 밖의 것(`gift`, `price`, `fun`, `folks`, `fuel`, `haste`, `sail` 배와 하늘 탈것의 빠르기, `quiet` 시끄러운 일터 곁에서도 푹 자기, `haul` 짐차, 화물선, 비행기가 나르는 양, `keep` 창고의 칸, `breed` 새끼가 태어나는 빠르기, `deep` 땅속에서 캘 수 있는 양, `ride` 땅에서 타는 것의 빠르기, 큰 공사의 `port`, `strait`, `power`)은 쓰는 데에서 `town.blessed(이름)`으로 묻는다. 나눠 짓는 명소는 지은 만큼만 돕는다(`blessBy`). 완성한 명소는 `spots.place`에도 들어서 편의시설 한 가지로 친다. 유적으로 남긴 명소는 돕지 않고, 같은 명소를 짓기 시작하면 `mindRelics`가 걷어둔다.

**관저.** 건물 하나(`kind: 'office'`, `group: 'office'`, `tab: 'place'`)이고 단계는 `tier`(0~3), 어느 나라 것인지는 `home`이다. **나라마다 하나, 그 나라의 이야기만큼만 키우고, 그 나라 안에서만 돕는다(사용자가 정함).** 저장하는 칸은 따로 없다. 관저인지는 `isOffice(건물)`, 그 나라의 관저는 `officeIn(나라)`로 묻는다.
- **어디까지 키울 수 있는지**는 `chaptersIn(나라)`(0~4)가 정한다: 마을이 있으면 들어준 부탁의 수(`TRUST.after`까지)이고 맡았으면 4다. 마을이 없는 나라는 그 나라의 명소(`storyIn`)를 본다: 표지판을 읽으면 1, 터 2, 뼈대 3, 완성 4. `growthOf`가 이것을 보고 다음 단계를 감추고, 무엇이 먼저인지는 `nextWord(관저)`가 건물 창에 적는다. 둘 수 없는 까닭은 `whyOffice(나라, 옮기는 관저)`다.
- **시간.** 몇 배인지는 `paceIn(만들 것, 나라)`가 준다(도구, 탈것, 요리는 1). `craft`가 시작할 때 한 번 정해서(`me.craft.faster`) 흐르는 달과 보여주는 시간에 같이 쓴다. 온 세상을 돕는 빅벤은 `hasteNow()`다. **걸리는 시간을 화면에 쓸 때는 `takes`를 바로 읽지 말고 `spanOf(만들 것, 나라, 단계)`로 읽는다**: 줄어든 만큼 '석 달'이 '두 달'이 된다. 부르는 말은 `SPAN_WORDS`다.
- **모습.** 나라의 모습을 고르지 않는다(`looksFor`가 `[]`). 이름 없는 땅에서 미리 보는 모형은 대한민국의 것이다. 무엇에 좋은지(`effect`, `gift`)는 나라와 상관없이 `pitchOf(단계)`가 숫자로 적는다: 그 나라 일터가 더 모으는 몫(`OFFICE.more`, `town.js`의 `officeOf`가 센다)과 줄어드는 시간(`OFFICE.pace`).
- **걸어 들어가기**는 명소와 같다(`HOME_SIZE`의 `hall`). 다만 `tread`보다 높은 데에는 올라서지 않는다(담과 분수, 낮은 지붕 위로 올라가지 않게. 더 높여야 하는 것은 `HIGH_TREADS`). 대문은 폭 0.6키, 높이 1.2키가 넘게 트여 있어야 들어가진다.

**큰 공사.** 땅의 모양을 바꾸는 일곱 가지다: 수에즈·파나마 운하(`work: 'canal'`), 채널·세이칸 터널(`'sea'`), 싼샤·후버·아스완 댐(`'dam'`). `GRANDS`가 `WONDERS`에 합쳐지므로 터, 표지판, 퀘스트, 단계, 되감기는 명소와 같은 길을 지난다. 바라는 마을이 없어서 표지판을 읽으면 바로 퀘스트가 된다. 명소의 수나 '지은 명소'에는 세지 않으니 `isGrand(건물)`로 가른다.
- **파낸 자리.** `ditches`에 `{ lane, half, from, to, sunk 바다 밑 터널의 바닥 }`으로 있고 땅과 바다의 셰이더, `heightAt`(`dugHeight`), `coastAt`(`dugCoast`)이 모두 이것을 본다. 그래서 배, 걷기, 짓기는 저절로 진짜 바다처럼 여긴다. 달라지면 `tellDug()`를 부른다. 셰이더의 칸은 `DIG.slots`(6)이고 처음부터 셋(`NARROWS`)이 차 있다. 묻는 것은 `dugAt`(파낸 데인지), `wetAt`(물길인지), `bridgeAt`(다리 위인지), `sunkAt`(열린 바다 밑 터널인지)이다.
- **저장하는 것은 없다.** `canals.plan()`이 지은 단계(`tier`)를 보고 물길과 다리, 해저터널의 문을 놓거나 치운다(`begin`과 매 장면). 파는 동안에는 `canals.dig(이름, 0~1)`이 조금씩 넓힌다. 물길에 걸린 길은 `dryOff`가 걷어서 재료를 돌려주고, 물에 빠진 나와 탈것과 동물을 물가로 옮긴다. 지나갈 자리에는 `canals.keeps`가 집을, `shaftBy`가 바다 밑 터널 위의 길을 막는다.
- **다리**는 물길에 하나씩이고 차도와 기찻길을 저절로 잇는다(`roads.tie`). 땅의 높이가 다리 위로 바뀌므로 걷기와 차는 따로 볼 것이 없다. 배는 `floats`가 물 높이로 지나가게 한다.
- **운하를 열면** `harbor.js`의 바닷길이 달라진다. `canals.openNow()`가 항구의 `opens`로 들어가고, 바뀐 물길만 `wire()`가 다시 잇는다(통째로 다시 찾으면 0.7초 멈춘다). 하나마다 화물선이 `GRAND.port`만큼 더 나른다.
- **해저터널**의 문은 `{ kind: 'tunnel', sea: 'channel', no: 'channel 1' }`이고 내 것이 아니라(`mine` 없음) 저장하지 않는다. 짝을 맞추고 지나가는 것은 산 터널과 같다. 속은 문이 생길 때 `prepare`가 미리 만들고(처음 들어갈 때 만들면 0.14초 멈칫한다), 들어가면 `dive`가 땅과 바다를 연다. 닫혀 있는 동안에는 `tunnels.hides`가 속의 차와 기차를 감춘다. 속에서 저장하면 가까운 문 앞으로 적는다.
- **댐**은 `town.powerOf`가 `GRAND.power`키 안의 일터를 `GRAND.boost`배로 돕는다. 발전소와 겹치면 큰 쪽만 친다.
- **공사 더하기:** `GRANDS`에 넣고 `work`를 적는다. 운하면 `CANALS`에 두 끝과 단계마다 파는 데(`digs`), 배가 지나는 길(`route`), 해저터널이면 `gates`와 `soil`을 적는다. `SIGHTS`의 빈터, `SIGNS`의 글, 보고 오라는 부탁은 마을이 없는 명소와 같다. 물길이 동시에 여섯을 넘으면 `DIG.slots`를 늘린다.

## 자주 하는 일

- **명소 추가:** `WONDERS`에 넣는다. 값의 뜻은 `WONDERS` 바로 위에 적혀 있다. 자리(`at`)는 실제로 있는 곳으로 하되, 마을(40키)과 볼거리, 철산, 유전, 이름난 산, 바닷가에 걸리지 않게 조금 비킨다. `big`은 2에서 2.6 사이다. `build` 하나만 만들면 터와 뼈대는 `cut` 높이에서 잘라 만든다. 마을이 바라는 명소면 `TALES`의 그 마을 `wish`에 `name`, `build`, `text`, `wait`, `thanks`를, `signs.js`의 `SIGNS`에 그 마을에 물어보라는 수수께끼 글 `text`를 적는다(무엇인지는 적지 않는다). 넓은 나라가 아니면 하나만 둔다. 바라는 마을이 없으면 `SIGHTS`에 `prop: 'lot', find: 이름`인 빈터와 `SIGNS`에 `title`(퀘스트의 제목)과 이야기 `text`도 넣고, 어느 마을의 부탁에 그곳을 보고 오라는 이야기를 넣는다. `gain`에 새 갈래를 만들면 `town.blessed`로 물어보는 곳도 넣는다.
- **관저 고치기:** 이름은 `offices.js`의 `OFFICES`, 모형은 `COURTS`의 그 나라 네 개다(앞의 것이 낮은 단계). 실제로 있는 관청과 관저로만 하고, 반지름은 `OFFICE.size`(3.3)를 넘지 않게, 높이는 `COURT_TALLS`에 적는다. 국기와 문지기는 `ensignOf`, `pairOf`를 쓴다. 줄어드는 시간은 `OFFICE.pace`, 일터가 더 모으는 몫은 `OFFICE.more`이고 글은 저절로 따라간다. 재료는 `RECIPES.office`와 `GROWS.office`다. 고친 뒤에는 사방에서 보고, 대문으로 걸어 들어가 본다.

## 콘솔에서 확인하기

`const L = await life`를 먼저 한다.

- 명소 짓지 않고 놓기: `const p = plotAt('taj'); L.homes.add({ kind: 'taj', tier: 2, up: p.up.clone(), way: p.way.clone(), home: '인도', mine: true, built: 1, no: 900, stock: 0, part: 0, folks: [] })`. `tier`를 0이나 1로 하면 터와 뼈대다. 만리장성은 `plotAt('greatwall', 3)`에 `tier: 3`으로 놓고 `L.wall.plan()`을 부른다. 성벽 위로 가기: `L.wall.spot(new THREE.Vector3(), 몇 번째 칸, 옆으로)` 곁에 서서 단추를 누른다. 명소 알게 되기: `L.game.villages = { gujarat: 3 }; L.game.agreed = { gujarat: 3 }`이나 `L.game.saw.push('rome')`. 표지판 앞에 서기: `L.me.up.copy(L.sights.plots.find((p) => p.id === 'taj').stand)`
- 관저 보기: `L.homes.add({ kind: 'office', tier: 3, up, way, home: '영국', mine: true, built: 1, no: 900, stock: 0, part: 0, folks: [] })`. 단계는 `L.homes.grown(관저, 1)`로 바꾼다. 정말로 짓게 하려면 부탁을 들어준 것으로 한다: `L.game.villages.han = 1; L.pack.refresh()`(마을이 없는 나라는 `L.game.saw.push('london')`처럼 표지판을 읽은 것으로). 몇 장까지인지: `L.chaptersIn('대한민국')`
- 큰 공사 짓지 않고 놓기: 명소와 같다. `plotAt('suez')`에 `kind: 'suez', tier: 3`으로 놓고 `L.canals.plan()`을 부르면 운하가 열린다. 파는 과정은 `tier`를 1, 2로 바꿔 본다. 해저터널(`channel`, `seikan`)도 `tier: 3`이면 문이 선다: `const lane = L.canals.laneBy('channel')`, 문 앞에 서기 `L.me.up.copy(lane.spot(new THREE.Vector3(), -0.6))`, 건너가기 `L.me.goal = { up: lane.spot(new THREE.Vector3(), lane.length + 2), node: null }`. 댐의 전기는 `L.town.powerOf(일터)`
