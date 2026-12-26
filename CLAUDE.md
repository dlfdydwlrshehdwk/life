# 인생지구본 작업 안내

혼자 하는 3D 브라우저 게임. 태어날 나라를 고르고 15살부터 80살까지 살면서 재료를 모으고, 집을 짓고, 지구를 꾸민다.

- 게임 기획, 정해진 규칙과 숫자, 다음 할 일은 [DESIGN.md](DESIGN.md)에 있다. 기능을 만들기 전에 먼저 읽는다.
- 이 파일에는 코드 구조와 작업 규칙만 적는다.
- 단계가 끝나거나 규칙이 바뀌면 두 파일도 같이 고친다.

## 작업 규칙

- 답변, 화면 글자, 코드 주석은 모두 한국어로 쓴다. 화면 글자는 해요체.
- 즉시실행함수(IIFE)를 쓰지 않는다. `setTimeout`도 쓰지 않고 `frame(now)`의 시간이나 CSS 애니메이션으로 처리한다.
- HTML, CSS, JS는 파일을 나눈다. 빌드 과정은 없다.
- 흔한 UI는 직접 짜지 말고 검증된 라이브러리를 쓴다(예: 슬라이더는 Swiper). 인터넷은 항상 된다고 보고 CDN을 써도 된다.
- 한 단계를 만들면 사용자가 직접 해보고, 재미없는 부분을 고친 뒤 다음으로 간다.
- git은 이 폴더(`life/`)만 연결되어 있고 커밋은 사용자가 직접 한다. 시키지 않으면 커밋하지 않고, 끝날 때 한국어 커밋 메시지를 추천한다.
- **이 폴더(`life/`) 안에서만 작업한다.** 게임에 필요한 파일은 모두 여기에 있다. 바깥 폴더의 파일은 다른 작업물이니 읽거나 고칠 필요가 없다.

## 실행

`life.html`을 브라우저로 열면 된다(`file://`도 된다). Three.js 0.170.0을 CDN에서 불러온다.

## 파일

일반 `<script defer>`라서 모든 파일이 전역 이름을 같이 쓴다. 이름이 겹치지 않게 하고, 새 파일은 `life.html`에 순서를 맞춰 넣는다. 아래가 불러오는 순서다.

| 파일 | 맡은 일 | 고칠 일이 많은 곳 |
|---|---|---|
| `tools.js` | 숫자 계산, 위도·경도 바꾸기, 모형 조립 도구(`landmarkKit`) | `BODY`(사람 키) |
| `earth-data.js`, `countries-data.js` | 땅 모양과 국경 데이터. 손으로 고치지 않는다 | |
| `daylight.js` | 낮밤, 해와 달 | `NIGHT_LOOK` |
| `clouds.js` | 구름 | `CLOUD_LOOK` |
| `earth.js` | 땅, 바다, 산을 뺀 땅 높이, 해안까지 거리(`coastAt`), 계절과 안개 셰이더(`shadeWorld`) | `EARTH_LOOK` |
| `peaks.js` | 이름난 산 25곳: 자리, 크기, 모양, 색, 그 나라다운 것, 오르는 조건 | `PEAKS` |
| `mountains.js` | 산줄기의 산마다 다른 모습, 산비탈까지 센 높이(`heightAt`), 가파른 정도, 건물을 피해 세우기, 꼭대기의 깃발 | `CLIMB`, `RANGE_LOOKS` |
| `nature.js` | 나무·바위·철광맥·산꼭대기 호수, 채집 규칙, 심은 나무, 부딪힘 칸 | `NATURE_LOOK`, `GATHER`, `IRON` |
| `paths.js` | 걸어갈 길 찾기: 건물, 가파른 산, 바다를 돌아가는 길 | `PATHS` |
| `walker.js` | 캐릭터 모형과 동작, 손에 드는 도구 | `TOOL_MODELS`, `TOOL_REST` |
| `lands.js` | 어느 고장에 어떤 동물이 사는지, 야생마 초원과 고장마다 사는 말 | `LANDS`, `SACRED`, `PLAINS`, `STEEDS`, `wildAt` |
| `beasts.js` | 동물 모형과 움직임, 사람을 대하는 태도, 내 말 | `HERD_LOOK`, `BEASTS`, `BEAST_MODELS`, `HORSE` |
| `homes.js` | 집, 일터, 꾸밀 거리 모형, 놓기, 층 쌓기, 멀리서 크게 그리기, 굴뚝 연기(`buildSmoke`), 유적 | `HOME_MODELS`, `HOME_SIZE`, `STOREY` |
| `flats.js` | 크게 키운 건물의 모형: 나라마다 다른 아파트, 철공소, 공장 | `FLAT_NAMES`, `HOME_MODELS`에 더하는 것 |
| `rides.js` | 탈것마다의 값(자전거와 자동차까지)과 배 모형, 물결, 물거품 | `RIDES`, `RIDE_MODELS` |
| `wheels.js` | 자전거와 자동차의 모형, 바퀴와 페달 굴리기, 비탈에 맞춰 기울이기, 전조등 | `WHEELS`, `WHEEL_MODELS` |
| `sky.js` | 계절 바람(`windAt`), 열기구 모형, 바람결 | `WIND_LOOK` |
| `village.js` | 마을 자리, 부탁, 사고팔기, 이야기 화면 | `COUNTRIES`, `VILLAGES`, `PRICES`, `requestOf`, `SHIP_AFTER` |
| `making.js` | 물건, 제작법, 건물을 키우는 차례, 가방과 짐칸(`buildStore`), 만들기 화면 | `ITEMS`, `RECIPES`, `GROWS` |
| `ranch.js` | 기르는 동물: 목장과 마구간 모형, 새끼 낳기, 울타리 안에서 지내기, 밧줄에 묶여 따라오기 | `RANCH`, `HOME_MODELS`에 더하는 것 |
| `heli.js` | 헬리콥터와 헬기장 모형, 조립하는 모습 세 단계, 동물을 줄에 매달기(`buildSling`) | `HELI`, `HOME_MODELS`에 더하는 것 |
| `mines.js` | 광산: 산맥마다 나는 것, 한 달에 캐는 양, 광산·발전소·종탑·옥 사자상 모형, 광물 더미 | `ORES`, `VEINS`, `HOME_MODELS`에 더하는 것 |
| `works.js` | 모으는 시설: 유전 9곳(`OIL`), 정해진 곳에만 서는 시설의 자리(`FIELDS`, `fieldAt`), 키운 나무꾼 집·채석장·베 짜는 집·우물·창고·발전소와 시멘트 공장, 철광산, 시추탑의 모형, 끄덕이는 펌프 | `OIL`, `NODS`, `HOME_MODELS`에 더하는 것 |
| `rebuild.js` | 마을 맡기: 맡는 조건과 숫자, 모닥불에 모이는 특산물(`giftOf`), 모닥불과 돌 광장, 분수 광장 모형, 특산물 더미 | `TRUST`, `GIFT_PILES`, `HOME_MODELS`에 더하는 것 |
| `paving.js` | 길의 모양: 끊겼다 다시 이은 끝을 매끄럽게 잇기, 갈림길과 네거리의 둥근 모서리, 횡단보도와 건널목, 차로와 중앙분리대 | `PAVING`, `TAR_LOOKS`, `LAYER`, `NEAT` |
| `roads.js` | 내가 깐 길 다섯 가지(도보길, 차도 셋, 기찻길): 길끼리 이어졌는지, 따라가는 차례, 넓히기, 길가의 등불 | `WAYS`, `NETS`, `ROAD` |
| `laying.js` | 땅을 눌렀을 때 어디서 어디까지 어떤 모양으로 깔지 정하기: 어디서 이어 깔지, 다른 길에 붙이기, 모서리 둥글리기, 막힌 데 돌아가기 | `LAYING` |
| `tunnels.js` | 터널: 나라마다 다른 문, 뚫을 자리 살피기, 통로의 자리 셈(`laneOf`), 속 모습, 산을 열고 덮기, 깎을 산을 두른 점 | `TUNNEL`, `GATES`, `GATE_LOOKS`, `gateOf` |
| `haul.js` | 짐차와 기차: 차고와 나라마다 다른 기차역 모형, 차고가 맡은 창고와 일터, 차고끼리 무엇을 보내는지, 달리는 모습과 연기. 길 위를 달리는 차들이 같이 쓰는 도구(`trackOf`, `buildCars`)와 차로 | `HAUL`, `STATIONS`, `STATION_LOOKS`, `TRUCK_PAINT`, `LOCO_PAINT` |
| `styles.js` | 나라마다 다른 집과 일터: 나라의 색과 지붕, 집 모형, 나라에서 부르는 이름, 일터의 벽과 지붕을 갈아입히기(`dressUp`) | `STYLES`, `STYLE_NAMES`, `ROOFS`, `PAINTS` |
| `decors.js` | 꾸미기 8가지(꽃밭, 가로등, 쉼터, 담장, 마을 문, 마을 지킴이, 연못, 정자)의 나라마다 다른 모형과 이름 | `DECORS` |
| `places.js` | 편의시설 4가지(찻집, 장터, 목욕탕, 놀이마당)의 나라마다 다른 모형과 이름 | `TEA`, `MARKETS`, `BATHS`, `YARDS` |
| `bus.js` | 버스: 나라마다 다른 정류장과 버스 모형, 어느 정류장끼리 이어졌는지, 정류장을 돌며 이웃을 태우는 모습 | `BUS`, `BUSES`, `STOP_LOOKS` |
| `town.js` | 내 마을: 이웃이 이사 오기, 이웃의 소원, 마을이 커지는 단계, 출퇴근, 포근한 동네, 일터에 재료 쌓이기, 창고에 모으기, 이웃 모습과 말 | `TOWN`, `WISHES`, `STAGES`, `NAMES`, `chatOf` |
| `todos.js` | 다음 할 일: 무엇을 어떤 순서로 권할지 | `TODOS`, `ENDLESS` |
| `story.js` | 살아온 기록, 되감기, 칭호, 결과 화면 | `FILM`, `lifeOf` |
| `life.js` | 게임 본체: 상태, 조작, 카메라, 저장, 매 프레임 | `LIFE`, `SHARP`, `HOMES` |

`life.js`의 `init()` 안은 이 순서로 나뉜다: 상태 → 화면 글자 → 다음 할 일 → 유적 → 이야기 적기 → 시작과 저장 → 되감기와 엔딩 → 걷기 → 터널 지나가기 → 산꼭대기 → 배 → 하늘 → 말과 자전거와 자동차, 묶은 동물(마구간, 목장) → 철산과 초원 → 마을 → 일터와 이웃 → 집 자리 고르기 → 건물 옮기기 → 터널 뚫기와 산 깎기 → 길 깔기와 넓히기 → 건물 창 → 차고의 이름과 보낼 물건(`showCargo`) → 만들기 → 채집 → 누르기·끌기·확대 → 마을 이름표 → 일터와 이웃 이름표 → 카메라와 빛 → `frame`.

## 알아둘 것

**크기.** 지구 반지름은 `RADIUS`(0.4624), 사람 키는 `BODY`(0.0005). 새 모형은 사람 키를 1로, 바닥을 원점으로, 앞(문)을 +Z로 만들고 게임에서 `BODY`를 곱한다. 산만 예외다. 키 1은 실제 지구로 약 6.9km다.

**자리.** 위치는 지구 중심에서 그 자리를 향하는 길이 1짜리 벡터 `up`으로 적는다. `direction(위도, 경도)`로 만들고 `spotOf(up)`으로 되돌린다. `heightAt(up)`이 0이면 바다다. **`heightAt`은 산비탈의 높이까지 센다.**

**산.** 산은 막힌 벽이 아니라 땅의 일부다. `mountains.at(자리)`가 `{ m 산, rise 땅에서 솟은 높이(키), k 산 높이의 몇 배인지 }`를 주고(산이 아니면 `null`), `steepAt(자리)`가 기울기(1이면 45도), `onTrail(자리)`이 산길 위인지, `gentle(자리)`가 동물이 다닐 만한지 알려준다. 산은 두 가지다: 산줄기의 산(`RANGE_LOOKS`, 자리는 `earth.js`의 `RANGES` 그대로)과 이름난 산(`PEAKS`, `id`가 있고 `mountains.peaks`에 있다). `nature.nodes`에 있는 `mountain`은 번호를 맞추려고 남겨둔 것이라 그리지도 막지도 않는다. 건물, 마을, 유적에 걸리는 산은 `mountains.fit(비워둘 곳들)`이 그만큼 작게 세우고(`m.k`, 1이면 제 크기), 너무 작아지면 없앤다(`m.k`가 0). 그래서 산을 다룰 때는 `k`가 0이 아닌지 본다. 내가 지은 건물과 유적 때문에 줄이는 것은 산비탈이 정말 닿을 때(`touches`)뿐이라, 산기슭에 새로 지어도 산이 작아지지 않는다. `fit`은 `begin`에서 건물을 더하기 전에, 그리고 유적이 바뀔 때 부른다. 산이 커지기 전의 저장은 `peaks` 칸이 없고, 그러면 `toFoot`이 나와 동물을 산기슭으로 옮긴다. 산비탈인지는 `onSlope(자리)`로 묻고, 여기에는 집, 길, 내려앉기가 안 된다(나무는 된다).

**터널.** 건물은 문 두 개다. `homes.list`에 `kind: 'tunnel'`이 둘 있고 `to`가 서로의 `no`다. 짝을 맞춘 것은 `tunnels.list`(`{ doors, lane }`)이고 `tunnels.sync()`가 문이 늘거나 줄 때 다시 센다. 통로의 자리는 `lane.local(up)`이 주는 `s`(첫째 문에서 간 거리)와 `t`(옆으로 벗어난 거리)로 다루고, `lane.spot(담을 것, s, t)`로 되돌린다. 들어가 있으면 `me.under`가 그 터널이다. 그동안은 지나는 산이 열려서 `heightAt`이 산을 빼고 땅 높이를 준다(`mountains.covered`가 참인 곳). 들어가고 나오는 것은 `goIn`과 `bore`, 따라오는 동물까지 나온 다음 덮는 것은 `mindTunnel`이다. 덮기 전에는 `barAt`이 그 산으로 못 들어가게 막는다. 누른 곳이 산 너머면 `throughTunnel`이 `goal.via`를 채워 문으로 이끈다. 문의 모습은 `lookOf`가 `gateOf(문)`으로 고르고, 문은 아무것도 막지 않는다(`block: 0`, 문기둥은 따로 막는다). 걸을 때 산으로 치지 않는 높이가 필요하면 `earth.heightAt`을 쓴다. `fit`에는 터널의 문을 넘기지 않는다(산이 작아져 문이 허공에 뜬다).

**산 깎기.** 깎은 산은 `game.hills`에 `{ 산줄기 산의 번호(`mountains.ranges`의 차례): 남은 크기 }`로 있다. 바꾼 다음에는 `mountains.shave(game.hills)`와 `mountains.fit()`을 차례로 부른다(`levelHill`이 한꺼번에 한다). 깎는 동안의 모습은 `mountains.peel(산, 높이, 광물 색)`이고 끝나거나 그만두면 `peel(null, null)`이다. 한 번에 얼마나 깎는지는 `cutOf`가 정한다. 터널과 산 깎기는 할 때마다 재료와 시간이 달라서 `me.craft.job`에 적고, `craft`는 `growth || job || RECIPES[id]`를 본다.

**산에 두는 건물.** 절, 산장, 천막은 `PEAKS`의 `props`에서 `put(x, z, 각도, 만들기, { base, say, … })`로 놓는다. `base: [반너비, 반깊이, 돌 색]`을 꼭 준다. 그러면 가까이에서(`near`) 가장 평평한 자리를 찾아 앉히고, 남는 기울기는 돌 축대와 계단으로 메운다. 주지 않으면 비탈에 반쯤 파묻힌다. `say`는 눌렀을 때 하는 말이다. 내가 지은 집과 헷갈리지 않게 무엇인지 적는다. 이것들은 `mountains.peaks[].sights`에 있고, 자리를 옮긴 것은 `seats`에 남아 부딪힘 칸(`solids`)도 따라 옮긴다. 멀리서 크게 그린 집은 산에 파묻히지 않게 `homes`가 `mountains.hillsBy`를 보고 산 반대쪽으로 조금 비켜 그린다(실제 자리는 그대로다).

**걸어가는 길.** 땅을 눌러 걸을 때는 `wayTo(goal)`이 지금 향할 자리를 준다. 곧게 갈 수 없으면 `paths.find`가 건물, 가파른 산, 바다를 돌아가는 길을 찾아 `goal.path`에 넣는다. 걸을 때 부딪히는 크기는 `wallOf(node)`다. 내가 지은 건물은 차지하는 땅(`size`)보다 작은 `slim`배(기본 0.8, `HOME_SIZE`에 적는다)만 막아서, 붙여 지은 건물 사이로도 지나간다. 남은 거리는 `leftTo(goal)`로 잰다.

**건물 누르기.** 건물은 눌러도 창이 뜨지 않는다. 집이 촘촘하면 바닥 대신 건물이 눌려서 걷기 어려웠기 때문이다. `homes.hitBy(시선)`이 정말로 맞은 건물만 돌려주고, 누르면 `openSpot(자리)`가 찾은 가장 가까운 빈 땅으로 걸어가면서 `me.looked`(`{ item, goal }`)에 적는다. 그 건물이나 바로 곁의 건물은 `#look` 단추('○○ 보기', V)로만 `openBuilding`을 연다. 단추를 보여주는 것은 `showLook`, 누른 건물을 밝히는 것은 `homes.glow`다. 건물을 눌러서 바로 무엇이 뜨게 만들지 않는다. 터널의 문만은 누르면 바로 지나간다(`passTunnel`).

**탄 채로 누르기.** 타고 있을 때(`me.mounted`나 `riding()`)는 눌러서 내리게 하지 않는다. 내려야 하는 것(`getsOff(node)`)을 누르면 `me.eyed`로 고르기만 하고 `me.goal = { up, node: null, stay: true, stop }`으로 곁까지 타고 간다. 단추(`act`)를 눌러야 `goal.node`가 들어가서 내린다. `stop`은 얼마나 앞에서 멈추는지, `stay`는 배가 바닷가에 저절로 내리지 않는다는 뜻이다. 새로 누를 것을 더하면 `getsOff`를 본다.

**재료창.** 오른쪽 아래의 `.stuff`에 있다. 가방 단추(`#sackGo`, B)를 누르면 `openSack`이 `#sack`을 접고 편다. 어느 쪽이었는지는 `localStorage`의 `life-globe-sack`에 남고, 없으면 넓은 화면에서만 펼친다. 만들기 화면이 열려 있는 동안에는 숨고, 작은 화면에서는 지을 자리를 고르기 시작하면 접힌다.

**작은 화면의 메뉴.** 폭 700px이나 높이 500px 이하(`narrow()`, `life.css` 맨 아래의 `@media`와 같은 조건)에서는 나이, 할 일, 처음부터 다시 하기가 톱니바퀴(`#gear`)를 눌러야 나오는 `#menu` 안에 있다. PC에서는 `#menu`가 `display: contents`라 예전처럼 왼쪽 위와 오른쪽 위에 놓인다. 열고 닫는 것은 `openMenu`다. 열려 있을 때 지구를 누르면 닫기만 하고 걷지 않는다. 메뉴가 닫혀 있는 동안 새 할 일이 생기면 말없이 톱니바퀴에 점(`#gearDot`, `todo.fresh`)만 찍는다. 화면에 늘 떠 있는 것을 폰에 더하지 않는다.

**안내 글.** 설명은 평생 한 번만 뜬다. 사용자가 "설명이 너무 많이 뜬다"고 해서 정한 규칙이다. 무엇을 하는 법이나 무엇에 좋은지 알려주는 글은 `tell` 말고 `teach(이름, 글)`로 띄운다. 그 이름을 이미 보여줬으면 아무 일도 하지 않는다. 처음인지만 알고 싶으면 `first(이름)`을 쓴다. 보여준 이름들은 `localStorage`의 `life-globe-told`에 있어서 다시 태어나도 또 나오지 않는다. 이어서 살 때는 이미 가진 도구와 건물의 설명을 본 것으로 친다. `tell`은 방금 한 일의 결과("나무 10개를 돌려받았어요")와 안 되는 까닭에만 쓴다. 재료가 모였거나 무엇을 만들 수 있게 됐다는 말은 하지 않는다.

**화면의 글.** 글은 고정된 짧은 말로 쓴다. 가장 가까운 산, 남은 거리, 한 달에 몇 개처럼 **움직이거나 시간이 흐르면 바뀌는 값은 글에 넣지 않는다.** 사용자가 "성능에 문제가 되면 지우고 그걸 기준으로 잡자"고 정했다. 숫자는 재료와 돈의 개수, 나이만 보여준다. 만들기와 건물 창의 소개는 `RECIPES`의 `effect`와 `GROWS`의 `gift`에 재치 있는 한마디로 적고 `aboutOf(건물)`로 읽는다. 건물 창의 글은 `stateOf(건물)`이 소개에 손볼 것(`troubleOf`)만 붙여 만든다. 지도의 이름표는 글을 적는 것(`wordMarks`, `wordTags`: 1초에 네 번)과 자리를 옮기는 것(`placeMarks`, `placeTags`: 매 장면)을 나눴다. 매 장면 하는 쪽에 글이나 건물 고르기를 넣지 않는다.

**오르기.** 규칙은 `CLIMB`에, 막는 까닭은 `BARS`에 있다. `walk`가 한 걸음 앞을 `barAt`에 물어보고 막히면 `me.bar`에 까닭을 적고 말로 알려준다. 가파르면 `me.cling`이 참이 되고 `walker`의 `climb` 동작을 쓴다. 꼭대기에서 `summitHere`가 단추를 내고 `plantFlag`가 꽂는다. 꽂은 산은 `game.peaks`(이름 목록), 만난 산은 `game.met`에 있다. 처음 만나면 `meetPeak`이 `cam.show`를 넣어 산 전체를 보여주고, 그동안 움직임이 멈춘다. `moveCamera`의 `liftOver`는 산이 나를 가리지 않게 더 내려다보게 한다.

**동물과 말.** 들판의 동물은 `beasts.list`에 있고 저장하지 않는다. 채집은 나무와 같은 길을 지나고, `beast: true`면 `keeperOf(node)`가 `nature` 대신 `beasts`를 준다(`pick`, `bend`, `drop`, `remove` 이름이 같다). `GATHER`의 `must`는 없으면 아예 못 하는 도구다. `BEASTS`의 `calm`은 다가가도 달아나지 않는 순한 동물이고, 처음 맞을 때 `beasts.strike`가 `bolt` 빠르기로 잠깐 달아나게 한다. 그러면 `work`가 때린 횟수를 `node.hits`에 남기고 다시 쫓아간다. 지금 데리고 다니는 말은 `game.horse`(`{ up, way, aboard, breed, look }`)이고 `RIDES`에는 없다(그래서 말의 앉는 높이는 `HORSE.seat`에서 읽는다). 예전 저장의 말은 `breed`가 없어서 이름은 `horseName(말)`, 빠르기는 `swiftOf(말)`로 읽는다. 마구간에 둔 말까지 모두는 `myHorses()`다. `riding()`은 배와 하늘만 뜻하고 말, 자전거, 자동차는 들어가지 않는다.

**땅에서 타는 것.** 말, 자전거, 자동차를 묶어 `MOUNTS`(자전거와 자동차만은 `LAND`)라고 하고, `game`에 같은 이름의 칸이 있다: `game.bike`와 `game.car`는 `{ kind, up, way, aboard }`이고 없으면 `null`이다. 저마다 한 대씩 가진다. 지금 타고 있는 것은 `me.mounted`이고 **참·거짓이 아니라 이름**이다(`''`, `'horse'`, `'bike'`, `'car'`). 타기는 `mount(이름)`, 곁까지 걸어가서 타기는 `goMount(이름)`, 단추와 F는 `toggleMount`, 내리기는 `dismount(그다음 할 일)`, 자리만 적고 바로 내려놓기는 `parkMount`다. 배나 하늘 탈것으로 옮겨 탈 때는 `leaveMount(말과 자동차도 실을 수 있는지, 탈것 이름)`을 부르고, 두고 가는 것이 있으면 돌려받은 말을 보여준다(자전거는 어디에나 실린다). 얼마나 먼지는 `farOf(이름)`(사람 키 단위, 없거나 실었으면 `Infinity`)으로 묻는다. 말은 `walk`로 바로 움직이고, 자전거와 자동차는 `drive`가 속도(`me.roll`, 0~1)와 방향을 조금씩 바꾸며 `walk`를 잘게 나눠 부른다. `walk`가 막혀서 비키면 `me.veer`에 적어 머리를 돌린다. 세워둔 자동차는 길 찾기와 부딪힘에서 벽으로 친다(`parkedCar`). 새로 짓는 자리에 서 있으면 `makeWay`가 비켜 세우고, 멀리 두고 온 것은 집 창의 '가져오기'(`bring`)로 부른다.

**묶은 동물과 기르는 동물.** 들판의 동물(`beasts.list`)을 밧줄로 묶으면 `game.herd`(`{ kind, breed, look, up, way, aboard }`, 세 마리까지)로 옮겨가고, 목장에 넣으면 그 건물의 `herd`(`{ kind, breed, look, born }`)로 옮겨간다. 풀어주거나 내보내거나 허물면 `beasts.release`가 다시 들판에 놓는다. `game.herd`는 데리고 다니는 동물이고 `건물.herd`는 사는 동물이니 헷갈리지 않는다. 묶은 동물이 따라오게 하는 것은 `ranch.follow`, 울타리 안에서 돌아다니게 하고 밧줄을 그리는 것은 `ranch.guests`다. `ranch.guests`가 묶은 동물과 기르는 동물을 함께 돌려주면 `beasts.update`가 들판의 동물과 한 번에 그린다. 울타리 안의 자리는 저장하지 않는다. 몇 마리까지 두는지는 `pensOf(목장)`과 `stallsIn(마구간)`(아니면 0), 남은 자리는 `spaceIn(건물)`이다. 새끼는 `town.grow`가 `breedIn`을 불러서 낳고, 얼마나 찼는지는 건물의 `due`에 있다. 밧줄이 있으면 동물을 눌러도 바로 잡지 않고 고르기만 한다(`me.eyed`). 그러면 `#act`(잡기)와 `#tether`(데려가기)가 같이 나온다. 묶는 일은 채집과 같은 길을 지나고 `me.goal.rope`, `me.work.rope`가 참이다. 묶은 동물을 누르면 `kind: 'leashed'`인 것이 골라진다. 헬리콥터를 타면 배에 실을 때처럼 `aboard`가 되고, 나는 동안 어디에 매달렸는지는 동물의 `hang`(저장하지 않는다)에 있다. 자전거, 자동차, 말도 같은 줄에 매달린다. 줄과 자리는 `heli.js`의 `buildSling`이, 다 내려놓는 일은 `unload`(배와 같이 쓴다)가 맡는다. `game.herd`에 직접 넣을 때는 `stride: 0, going: 0, nod: 0, shown: 1`까지 채운다. 빠지면 자리가 NaN이 되어 안 보인다.

**일터.** `RECIPES`의 `group: 'work'`인 건물이다. 대장간(곁에서 만들기), 재료가 쌓이는 일터(`yields`), 창고(`keeps`), 목장(`pens`), 마구간(`stalls`) 다섯 갈래다. 목장은 `yields.herd`라서 일손이 없어도 기르는 동물만큼 쌓이고, 동물이 없으면 `town.jobs()`에 들지 않는다. 쉬는 말이 돕는 몫은 `town.cartOf(일터)`, 깃발이 돕는 몫은 `TOWN.flag`다(둘 다 `rateOf`에 들어 있다). 먼저 만들어야 하는 도구는 `first: 'rope'`처럼 적는다. 우물은 `yields.alone`이라 일손 없이 쌓이고, 이웃을 부르지도 창고로 보내지도 않는다(급수탑까지 키우면 `piped`라서 창고로 간다). 헬기장(`pad: true`)과 정류장(`bus: true`)도 `group: 'work'`지만 이웃을 부르지 않는다. 내 헬기장은 모두 `padsNow()`다. 다른 건물을 어디까지 키워야 지을 수 있는지는 `base: { kind, tier }`로 적는다. 이웃이 일하는 곳만 볼 때는 `town.jobs()`, 우물까지 볼 때는 `town.works()`를 쓴다. `homes.list`에 집과 같이 있고 집터로는 세지 않는다. 곁에서 하는 일은 `useOf(건물)`가 단추 글자를, `useWork(건물)`가 할 일을 정한다. 곁에서만 만드는 것은 `at: 'forge'`처럼 적는다. `workOf(종류, 적어도 몇 번 키운 것)`이 가장 가까운 일터, `placeFor(만들 것)`이 그것을 만드는 일터(자동차는 공장까지 키운 것만), `leftAt(종류)`이 거기서 만들 것이 남았는지, `goToWork(일터, 다음 할 일)`가 일하는 자리까지 돌아서 걸어가기다. `me.goal`에 `then`을 넣으면 다 걸어간 다음 그것을 한다.

**광산과 태우는 것.** 광산(`pit`)은 `RECIPES`의 `foot: true`라서 산줄기의 산기슭에만 선다. 자리를 고를 때 `hugFoot`이 가장 가까운 산(`mountains.closest`)을 찾아 기슭에 붙이고, 그 산에서 나는 것(`veinOf(산)`)을 `plan.vein`에 넣는다. 다 지으면 건물의 `ore`로 남고, 이름(`titleOf`)과 모으는 것(`yieldsOf` → `digOf`)이 여기서 나온다. 되감기에서도 이어지게 `home` 기록에도 `ore`를 적는다. 이름난 산은 `veinOf`가 `null`이라 짓지 못한다. `burns`가 있는 건물(발전소, 목장)은 `town.grow`의 `feed`가 가까운 창고, 없으면 그것을 캐는 광산에서 꺼내 `fuel`(0~1)을 채운다. 발전소(`power: true`)는 `town.jobs()`와 `town.works()`에 들지 않으니 `town.plants()`로 본다. `rateOf`에 곱하는 것은 `town.powerOf`(발전소), `saltOf`(소금), `lionsOf`(옥 사자상)다.

**모으는 시설.** `yields`에 적는 것: `item`, `month`(일손 한 명이 한 달에), `keep`(문 앞 한도), `self`(기계가 일손 몇 명 몫을 하는지. 일손이 없어도 쌓인다), `uses`(하나를 만드는 데 꺼내 쓰는 재료), `piped`와 `most`(급수탑: 창고로 저절로 보내고 한 창고에 몇 개까지). `uses`는 `town.js`의 `sourcesOf`가 가까운 창고, 그다음 일터에서 꺼내고 창고에는 `TOWN.leave`개를 남긴다. 모자라면 건물의 `short`(저장하지 않는다)에 모자란 물건이 적히고, 그동안은 석탄도 태우지 않는다. 키우면 달라지는 값이라 태우는 것은 `burnsOf(건물)`, 창고 칸은 `keepsIn(건물)`으로 읽고 `RECIPES`에서 바로 읽지 않는다. 철광산과 시추탑은 `RECIPES`의 `field`가 가리키는 `FIELDS`의 자리 안에만 선다. 어디인지는 건물의 `field`(`'가와르'`, `'랴오둥'` 같은 이름)에 남고 `home` 기록에도 적는다. 몇 배로 나오는지는 `richOf(건물)`이다. 유전의 자리(`up`)는 `THREE`를 불러온 뒤 `placeFields()`가 채운다. 들판의 샘은 없다: `nature.nodes`에는 번호를 맞추려고 남아 있고 그리지도 막지도 않는다.

**움직이는 부분.** 건물은 모형마다 메시 하나로 그려서 일부만 움직일 수 없다. 유전의 펌프는 `NODS`에 적힌 자리에 들보(`nodArm`)만 `homes.js`의 `nod`가 매 프레임 따로 그린다. 건물 메시의 자리를 빌려 쓰므로 멀리서 크게 그리거나 자라는 중에도 맞는다.

**지을 자리.** 고르는 중이면 `me.plan`이 있다. 처음에는 모형이 내 앞을 따라다니고(`pinned: false`), 땅을 누르거나 모형을 끌면 `pinPlan(자리)`가 그 자리에 놓는다(못 놓으면 까닭을 돌려준다). 놓인 동안에는 카메라가 나 대신 모형을 보고, 끄는 동안(`grab`)에는 멈춘다. 이때는 무엇을 눌러도 걷거나 채집하지 않는다. `confirmPlan`이 곁까지 걸어가게 하고 `raise`가 짓기 시작한다. 그래서 **`me.plan`과 `me.goal`이 같이 있으면 지으러 가는 중**이다. 고르는 동안 다른 까닭으로 `me.goal`을 넣지 않는다.

정류장, 차고, 역은 `hugSide`가 저마다의 길가에 붙인다.

**건물 옮기기.** 자리 고르기와 같은 길을 지나고 `me.plan.moving`이 그 건물이다. `startMove` → `confirmPlan` → `startShift`(`me.craft.shift`에 새 자리) → `doneShift`가 `homes.move`로 옮긴다. 옮기는 동안에는 `homes.sink`로 땅속에 가라앉는 모습만 보여주므로 도중에 그만두거나 저장하면 앞자리에 남는다. 못 옮기는 것은 `canMove`, 드는 재료는 `moveOf`에 있다. 다른 나라로 옮겨도 모습이 그대로이게 `style`을 적어준다. 건물의 `up`은 이제 바뀔 수 있으니 자리로 셈한 것을 기억할 때는 `homes.news()`를 본다.

**나라의 모습.** 어느 나라 모습인지는 건물의 `style`에 있고, 비어 있으면 서 있는 나라(`home`)의 모습이다. 둘을 합쳐 읽는 것은 `dressOf(건물)`이다. 모형 이름은 `'종류 나라'`(`'cabin 일본'`)이고 `lookOf`가 고른다. 그런 모형이 없으면 기본 모형이다. 이름은 `titleOf`가 `STYLE_NAMES`를 보고 정하니 `RECIPES`의 `name`을 바로 쓰지 않는다. 고를 때는 `me.plan.style`이고, 단추 `#dress`(C)의 `dress`가 `looksFor(종류, 나라)`(서 있는 나라, 그다음은 가본 나라)를 차례로 돈다. 마지막에 고른 것은 `me.taste`에 남는다(저장하지 않는다). 지은 뒤에는 건물 창의 `#buildingStyle`이 `homes.restyle`로 바꾸고 `game.log`의 `home` 기록도 같이 고친다. 마을 집(`hut`)도 그 나라의 나무집 모형을 줄여 쓴다.

**담장, 문, 가로등.** `RECIPES`의 `chain`(담장)은 한 칸을 다 지으면 `extend`가 끝에 다음 칸을 놓아둔다. 끝에 붙이는 것은 `hugEnd`이고 `HOME_SIZE`의 `long`(양 끝 사이의 길이)을 본다. `over`(마을 문)는 길 위에도 서고 `hugRoad`가 길을 가로지르게 돌린다. `faces: 3`(가로등, 쉼터)은 그만큼(키) 가까운 길을 바라본다. 누른 자리는 `plan.near`에 따로 두고 `plan.up`은 붙은 자리다. 가운데 말고 따로 막는 자리(문기둥, 담장 끝)는 `HOME_SIZE`의 `posts`에 적는다. `still`은 멀리서 커지지 않고 사라지는 작은 꾸미기다. 되감기에서도 처음 것만 말하고(`HOLD_SMALL`), 유적으로 남길 수 없다.

**편의시설과 꾸미기의 보상.** 따로 저장하지 않는다. `town.cheerOf(일터)`가 둘레 `TOWN.near` 안의 종류를 세어(`town.funBy(자리, 'place' 또는 'decor')`) `rateOf`에 곱한다. 같은 종류는 한 번만 센다.

**포근한 동네.** 이것도 저장하지 않는다. `town.cozyOf(집)`이 `{ quiet 시끄러운 일터가 가까이에 없는지, fun 편의시설의 가짓수, more 더 모으는 몫 }`을 주고 `rateOf`의 일손 몫에 더해진다. 시끄러운 일터는 `RECIPES`의 `loud: true`다. 집 창의 글은 `lullOf(집)`이 정하고 숫자는 적지 않는다. `cheerOf`는 일터 둘레와 거기서 일하는 이웃들의 집 둘레를 합쳐서 센다.

**건물 키우기.** 몇 번 키웠는지는 건물의 `tier`에 있다(없으면 0). `kind`는 끝까지 바뀌지 않는다: 공장도 `forge`이고 아파트도 `cabin`이나 `hanok`이다. 그래서 이름은 `titleOf(건물)`, 이웃이 모으는 것은 `yieldsOf(건물)`, 살 수 있는 이웃 수는 `roomsOf(건물)`, 그림은 `pictureOf(건물)`로 읽는다. 지은 건물을 다룰 때 `RECIPES[kind].name`이나 `yields`를 바로 읽으면 키우기 전의 값이 나온다. 다음 단계는 `nextOf`, 지금 단계는 `stepOf`(키운 적이 없으면 없음)다. 모형 이름은 `lookOf`, 높이와 일하는 자리는 `shapeOf(건물)`이 준다(차지하는 땅 `size`는 그대로라 `HOME_SIZE[kind].size`를 써도 된다). 건물을 누르면 `openBuilding`, 키우기는 `startGrow`이고, 키우는 동안에는 `me.craft.step`이 있고 `homes.raise`로 자라는 모습만 보여주다가 다 되면 `homes.grown`이 `tier`를 바꾼다. 그래서 도중에 저장해도 앞 단계로 남는다. **헬리콥터 조립도 같은 길을 지난다**: `GROWS.helipad`의 세 단계가 몸통, 엔진, 날개이고, 다 되면 `takeOver`가 헬기장의 `tier`를 0으로 되돌리고 `game.sky`를 만든다. 그래서 `tier`가 있는 헬기장은 조립 중이라는 뜻이다. 화면에서 다음 단계를 물을 때는 `nextOf` 말고 `growthOf(건물)`를 쓴다(헬리콥터가 있거나 다른 헬기장에서 조립 중이면 없음을 준다). 단추와 안내 글자는 단계의 `verb`, `go`, `done`, `story`에 적는다.

**이웃과 창고.** 목록을 따로 두지 않고 `homes.list`의 건물에 붙여 적는다. 집에는 `folks`(사는 이웃들 `[{ name, from 살던 마을, at 이사 온 때 }]`. 예전 저장의 `folk` 하나는 `begin`이 바꿔 넣는다), 일터에는 `stock`(쌓인 개수)과 `part`(만들다 만 것), 창고에는 `bag`, 목장과 마구간에는 `herd`와 `due`. 건물과 같이 저장되고 허물면 같이 사라진다. 다음 이웃이 오는 달만 `game.coming`에 있다. `town.grow(지금 달)`이 흐른 시간만큼 이웃을 부르고 재료를 쌓는다(1초에 네 번, 건물을 다 지었을 때). 한 건물에 여럿이 살 수 있어서 이웃은 한 집씩(`mate`) 센다: `{ house 사는 건물, folk, floor, no, up, way, … }`. `town.matesIn(건물)`과 `town.mates()`가 준다. 이웃마다 하나를 만들어 계속 쓰므로 `Map`의 열쇠로 써도 된다. 누가 어디서 일하는지는 저장하지 않고 이사 온 차례로 그때그때 정한다: `town.crewOf(일터)` → 첫 일손, `town.handsOf(일터)` → 나르는 이웃까지 모두, `town.workBy(이웃)` → 일터. 한 달에 모으는 양은 `town.rateOf(일터)`, 그것을 돕는 공장은 `town.helperOf(일터)`다. `walk`와 `door`는 실행 중에만 쓰는 것이라 저장하지 않는다.

**마을 맡기.** 따로 저장하는 칸은 없고 건물에 붙여 적는다. 맡은 마을의 모닥불은 `kind: 'hearth'`이고 `seat`가 마을의 이름(`'han'`)이다. **모닥불이 있으면 맡은 마을이다**: `villages.seatOf(마을 이름)`이 그 모닥불을 준다. 물려받은 집은 `cabin`이나 그 나라 전통집이고 `old`에 마을의 이름이 있다. 키운 적이 없는 옛집은 `isOld(건물)`이 참이고, 지은 집의 수와 유적에서 뺀다. 맡는 일은 `life.js`의 `takeOn(마을)`이 한다: `villages.partsOf`가 주는 자리마다 내 건물을 놓고, `villages.show`가 붙박이였던 것을 치운다. 그래서 마을의 붙박이(`village.huts`, `village.fixed`)는 맡은 뒤에는 비어 있고, 원래 자리는 `village.core`에 남는다. 마을 사람은 모닥불을 따라다니니 `village.folk.up`으로 읽는다. `RECIPES.hearth`는 `given: true`라 만들기에 나오지 않고 허물 수도 없다. 모이는 것은 `yields.gift`(몇 배)를 `giftOf`가 나라의 특산물로 바꾼 것이라 `yieldsOf(모닥불)`로 읽는다.

**허물기.** 건물 창에서 고르면 `wreck(건물들)`이 줄을 세우고, `frame`의 `crumble`이 하나씩 주저앉힌 다음 `raze`가 정말로 없앤다(터널은 바로). 0.55초 걸리므로 검사할 때 기다린다. 허문 집의 이웃은 `town.camp(집)`이 가까운 모닥불의 `folks`로 옮긴다. 모닥불의 `folks`는 사는 이웃이 아니라 **기다리는 이웃**이다(`town.js`의 `campers`). `town.mates()`에는 들지 않는다. `town.grow`가 새집의 빈자리를 보고 넣어주며 `onHouse`로 알린다.

**동물이 사는 곳.** `beastAt(위도, 경도, 0~1)`이 `{ kind 동물, breed 부르는 이름, look 모습, sacred 잡지 않는 곳인지, many 떼로 많이 사는 곳인지 }`를 준다. 먼저 이름난 고장(`LANDS`)과 초원(`PLAINS`)을 보고, 아니면 `STEED_SHARE`만큼은 그 고장의 말(`steedAt`, `STEEDS`)이고 나머지는 `wildAt`이 대륙과 숲을 보고 정한다. `many`가 아니면 `HERD_LOOK.crowd`에 적힌 동물(사슴, 영양, 말)은 종류마다 그 수까지만 나온다. `kind`는 값(`BEASTS`, `GATHER`)을, `look`은 모형(`BEAST_MODELS`)을 고른다. 그래서 한우와 젖소는 `kind`가 같은 `cow`이고 `look`만 다르다. 화면에 이름을 쓸 때는 `BEASTS`의 `name` 말고 `node.breed`를 쓴다. 동물은 내게서 16~36키 떨어진 곳에 나타나므로, 그 자리가 이름난 고장이 아니면 나와 그 자리 사이(`HERD_LOOK.home`)를 보고 정한다.

**세어둔 것 다시 쓰기.** 건물 목록을 고르는 셈은 1초에도 수백 번 불린다. `homes.news()`는 건물이 생기거나 없어지거나 자랄 때만 바뀌는 번호이고, `town.js`의 `pickOnce(이름, 조건)`이 이것을 보고 앞의 답을 다시 쓴다. 새로 건물을 고르는 함수도 이렇게 만든다. 다만 조건이 건물의 종류와 `tier`만 볼 때만 쓴다(`stock`, `fuel`처럼 저절로 바뀌는 것은 안 된다). 어느 건물 가까이에 무엇이 있는지는 `nearTo(고르는 함수, 건물)`로 묻는다: `nearTo(stables, 일터)`. 가까운지만 기억하므로 말의 수나 석탄은 받은 건물에서 그때그때 읽고, 받은 목록은 `sort`로 고치지 않는다(`filter`로 옮긴 다음 고친다). 건물 하나를 두고 셈한 답은 `keepBy(이름, 건물, 셈)`으로 기억한다(`cozyOf`). **길에 달린 것(이웃의 길 소원, `depotsBy`)은 이렇게 기억하지 않는다.** 길을 깔아도 `homes.news()`는 그대로라서 답이 낡는다. `store.still(할 일)`은 그 일을 하는 동안 열린 가방과 창고를 한 번만 찾는다. 1초에 네 번 하는 일은 `frame`의 `beat(0~1)`로 서로 다른 장면에 나눠 넣는다.

**소원과 마을 단계.** (화면에서는 '소원', 코드에서는 `wish`라고 부른다. '바람'은 부는 바람에만 쓴다.) 이것도 저장하지 않고 `gather()`가 1초에 네 번 지금 지어진 것을 보고 정한다: `town.wishesOf(이웃)`(아직 바라는 것), `town.gladBy()`(이뤄진 이웃 수), `town.hamlets()`(가까운 건물끼리 묶은 마을들 `{ items, folks, glad, stage, up }`). 그래서 예전 저장도 맞고, 허물면 바로 되돌아간다. 저장하는 것은 가장 크게 키운 단계 `game.stage`뿐이고, 처음 커졌을 때 한 번만 알리는 데 쓴다. 새로 이뤄진 것은 `grow()`에서만 `onGlad`, `onStage`로 알린다. 창고 칸은 단계에 따라 달라지니 `RECIPES`의 `keeps` 말고 `town.boxOf(창고).size`를 쓴다.

**길.** `roads.list`에 `{ no, kind, points 지나는 자리들, groups }`로 있고 `game.roads`가 아니라 저장의 `roads`에 들어간다. `kind`는 `WAYS`의 이름(`'path'` 도보길, `'street'` 차도, `'avenue'` 4차선, `'boulevard'` 8차선, `'rail'` 기찻길)이고 너비, 빠르기, 휘는 정도가 거기에 있다. `WAYS`의 `id`는 `RECIPES`의 이름이고, 거꾸로 `RECIPES`의 `lay`가 `kind`다. 이어졌는지는 갈래(`NETS`)마다 따로 센다: `walk`(도보길과 차도), `street`(차도 셋 모두), `avenue`(4차선부터), `boulevard`, `rail`. 차도인지는 `kind === 'street'`가 아니라 `WAYS[kind].lanes`로 묻는다. 이어진 길은 `groups[갈래]` 번호가 같고, 터널은 어느 갈래든 잇는다. `roads.near(자리, 거리, 고르기)`가 가장 가까운 토막(거리는 `(way) => 거리`로 줘도 된다), `roads.under(자리)`가 밟고 선 길의 종류, `roads.linked(건물, 건물, 갈래)`가 길로 이어졌는지, `roads.route(자리, 자리)`가 따라갈 자리들이다. 차도는 도보길 위에 겹쳐 깔 수 있고 걷어내면 도보길이 다시 나온다. 방향키로 걸으며 깔 때는 `headTo`가 `turn`만큼씩만 꺾어서 내 뒤를 부드럽게 따라오고, 길 가장자리가 비탈이나 바다에 걸치면(`onEdge`) 멈춘다. `roads.cut(길, 몇 번째 토막)`은 토막 하나를 걷어내고, 양쪽에 남은 길은 `no`가 같은 두 길이 된다. 그래서 길 기록은 그 번호의 길이 하나도 없을 때만 지운다(`forget`). 까는 중이면 `me.pave`, 걷어내는 중이면 `me.pave.lift`도 참이다. 어느 쪽이든 `me.pave.kind`의 길만 다룬다. 이때는 누르는 것이 모두 걸어가기가 되고 `findTarget`은 아무것도 고르지 않는다. 그만둘 때는 `stopPlan`이 같이 끝낸다. 되감기에서는 `roads.reveal`로 그때까지 깐 길만 보여준다. 앞쪽을 걷어내고 남은 길에는 없어진 토막 수가 `cut`에 있다.

**길을 이어 깔기.** 까는 동안 땅을 누르면 `layTo(자리)`가 `laying.courseTo(종류, pen, 자리)`에 어떻게 깔지 묻고 그대로 걸으며 깐다(`goal.set`이 참이면 `wayTo`가 길을 다시 찾지 않는다). `courseTo`는 깔 자리들 `steps`, 이어 깔 자리 `from`, 먼저 걷어낼 토막 `drop`을 준다. 깔 데가 막혔으면 `{ blocked: true }`, 그냥 걸을 것이면 `null`이다. 모양은 **누른 데까지 곧게, 꺾이는 모서리만 둥글게**다(도는 크기는 `LAYING.bend`). 처음 자리는 깔던 끝, 가까운 끊긴 끝, 길 옆구리 차례로 고르고, 옆구리에서는 직각으로 갈라져 나온다. 누른 곳 가까이에 다른 길의 끝이나 옆이 있으면 거기에 붙는다. 마우스를 올리면 `foresee`가 `roads.sketch`로 반투명하게 미리 보여준다. 저장하는 것은 여전히 지나는 자리 `points`뿐이고 **예쁘게 다듬는 것은 그릴 때마다 한다**: `paving.lineOf(길)`이 양 끝에서 무엇과 만나는지(`road.joints`: `{ road, end }`면 끝과 끝, `{ side }`면 갈림길, `null`이면 끊긴 끝)를 보고 `road.line`을 만든다. 그래서 예전 저장의 어긋난 길도 이어져 보인다. 차가 달리는 자리는 `points`가 아니라 `lineOf`로 읽는다. 길이 달라지면 `wear`로 적어두고 `roads.update`가 한 장면에 한 번만 다시 그린다. 여러 길을 한꺼번에 더할 때는 `add(길, true)` 뒤에 `settle()`을 한 번 부른다. 넓은 길은 옆으로는 너비만큼 멀리 닿지만 끝에서 앞으로는 바로 붙었을 때만 이어진 것으로 친다(`besides`).

**차도의 모양.** 차도는 납작한 세 층이다: 가장자리 돌, 그 위의 아스팔트, 그 위의 줄(`LAYER`). 길마다 끝까지 그대로 그려서 겹치고, 겹친 데의 돌은 위의 아스팔트에 덮인다. 그래서 만나는 데를 도려내지 않는다. 모서리는 `streetOf`의 `edgeOf`가 두 길의 가장자리에서 떨어진 거리만 보고 정하므로 어느 길에서 셈해도 같은 모양이다. 만나는 데는 `meetsOf`가 준다(`mouth` 갈림길로 나가는 쪽, `gate` 지나가는 쪽, `cross` 네거리). 땅의 높이는 한쪽에서 `partsOf(너비)`번 재고 아스팔트 칸도 거기에 맞춘다. 덜 재면 비탈에서 풀이 뚫고 나온다.

**길 넓히기.** 넓은 길을 좁은 차도 위에 깔면 `roads.absorb(앞자리, 자리, 종류)`가 덮인 토막을 걷고 재료를 돌려준다. 넓은 길을 까는 중에 좁은 차도 위에 서면 `#lift` 단추가 '이 길 넓히기'가 되고, `widenHere`가 이어진 같은 종류의 길(`roads.chain`)을 `roads.widen`으로 바꾼다. 길가의 건물은 `standBack`이 뒤로 물리고 `shift` 기록을 남긴다. 물릴 데가 없으면 거기까지만 넓힌다. 되돌리기(`undoPave`)는 시작할 때 적어둔 `before`로 길을 되살린다(물린 건물은 그대로 둔다).

**짐차와 기차.** `life.js`에서는 `freight`라고 부르고 `town`에는 `haul`로 넘긴다. 차고(`trucks`)와 역(`rail`)은 `RECIPES`의 `group: 'work'`지만 만들기에서는 `tab: 'road'`라 길 묶음에 나오고, 이웃을 부르지 않는다. 묶음을 물을 때는 `group` 말고 `tabOf(이름)`을 쓴다. **차고끼리 보내기.** 저장하는 것은 차고의 `label`(이름)과 `sends`(`{ 받을 차고의 번호: [보낼 물건들] }`)뿐이다. 받는 쪽에는 고르는 것이 없다. 이름은 다 지었을 때 `nameHub`가 '1번 차고'처럼 붙이고 `titleOf`가 읽는다. 길이나 건물, `sends`가 바뀌면 `check()`가 차고마다 맡은 곳을 다시 센다(`yardOf(차고)`, `yardsNow()`): `works`와 `boxes`는 맡은 일터와 창고, `links`는 그 가운데 차도로도 이어진 것(`Set`), `peers`는 차도로 이어진 다른 차고들, `routes`는 정말로 보내는 것(`{ item, from, to, wide, busy, why }`), `quick`은 더 바빠지는 일터 → 길 너비의 몫이다. 건물 하나는 한 차고만 맡는다(`yardBy(건물)`): 차도로 이어진 차고가 먼저, 그 가운데 가까운 곳이고, 이어지지 않아도 `TOWN.near` 안이면 맡는다. 물건은 `town.js`의 `ship`이 맡은 창고(없으면 일터 앞)에서 꺼내 받는 차고가 맡은 창고에 넣는다. 한 달에 옮기는 양은 `loadOn(보내는 길)`, 보내는 쪽에서 쓰는 물건(`eats`)은 `TOWN.leave`개를 남긴다. 못 보내는 까닭은 `why`(`'box'` 받을 창고가 없음, `'full'`, `'none'`)에 있고 건물 창의 글(`troubleOf`)이 읽는다. 물건을 켜면 `cutLoop`이 돌고 돌아오는 같은 물건을 끈다. 짐차가 할 일은 `jobsOf`가 고르고, 창고까지 차도가 없으면 차고 앞에서 싣고 내린다. 기찻길로 이어진 역들은 `lineOf(역)`, `linesNow()`다. 짐차 수는 `trucksIn(차고)`, 기관차가 있는지는 `steamOf(역)`(0 없음, 1 있음, 2 화차까지)이고 둘 다 건물의 `tier`에서 나온다. 기관차는 이어진 역 가운데 한 곳에만 들인다(`growthOf`). 맡은 일터에서 맡은 창고로 가는 것은 `town.js`가 `haul.joined(일터, 창고)`를 물어서 하고(멀어도 같은 차고에 차도로 이어졌으면 창고로 간다), 모으는 빠르기에는 `haul.gainOf(일터)`를 곱한다. 역끼리 창고를 함께 쓰는 것은 `depotsNow`가 `freight.sharing(me)`로 한다. 맡은 일터가 적을수록 몫이 커진다(`HAUL.focus`). 4차선과 8차선의 몫과 빠르기는 `WAYS`의 `haul`과 `pace`이고, 차고에서 일터까지 내내 넓어야 받는다(`wideBetween`). 달리는 짐차와 기차는 보여주기만 하는 것이라, 내가 앞에 서서 멈춰도 재료는 그대로 모인다. 되감는 동안에는 `on: false`로 숨긴다.

**버스와 출퇴근.** `life.js`에서는 `transit`이라고 부르고 `town`에는 `bus`로 넘긴다. 정류장(`stop`)은 차고처럼 `tab: 'road'`이고 이웃을 부르지 않는다. 차도로 이어진 정류장들이 한 노선(`lineOf(정류장)`, `linesNow()`: `{ stops 도는 차례, buses, running }`)이고, 버스 수는 정류장의 `tier`에서 나온다(`busesIn`). 버스는 이어진 정류장 가운데 한 곳에만 들인다(`growthOf`). 노선이 바뀌면 `transit.news()`가 바뀐다. 집에서 일터까지 타고 갈 수 있는지는 `transit.trip(집, 일터)`(`{ line, from, to }`, 없으면 `null`), 이웃이 버스로 다니는지는 `town.rideOf(이웃)`, 걸어서든 버스로든 다닐 수 있는지는 `town.commutes(집, 일터)`다. 그래서 일손을 정하거나 이웃을 들일 때 `TOWN.near`로 바로 재지 않고 `commutes`를 쓴다. 이웃이 기다리고 타고 내리는 모습은 `town.js`의 `stir`에 있고, 타고 있으면 `walk.aboard`가 그 버스다. 버스가 어디를 달리는지, 누가 탔는지는 저장하지 않는다. 짐차와 버스는 `buildCars`의 `roll`로 움직이고 서로를 `others`로 넘겨받아 앞차와 떨어져 선다. 차로의 자리는 `HAUL.lanes`에 있고, 차마다 좋아하는 차로가 `row`, 가려는 차로가 `aim`, 지금 자리가 `lane`이다. 멈추기 전에는 길가 차로로 나온다. 옆에 차가 있으면 차로를 바꾸지 않고(`held`), 돌아설 때는 오는 차를 먼저 보낸다(`crowded`).

**다음 할 일.** `todos.js`에는 순서와 끝나는 조건만 있고, 모자란 재료와 얻는 곳, 화살표는 `life.js`의 `howTo`와 `whereIs`가 정한다. 끝난 일을 따로 저장하지 않고 지금 상태를 보고 그때그때 계산하므로 예전 저장도 맞는다. 저장하는 것은 골라둔 일 `game.pin`뿐이다. `me.goal`(걸어가는 자리)과 헷갈리지 않게 할 일은 `todo`라고 부른다.

**시간.** `game.months`가 태어난 뒤 지난 달 수다. 걷거나 배나 열기구로 움직이거나 일할 때만 흐른다. 큰일은 `RECIPES`의 `months`만큼 한꺼번에 흐른다.

**상태.** `game`은 저장되는 것(가방, 돈, 도구, 설계도, 기록), `me`는 캐릭터가 지금 하는 일, `cam`은 카메라, `story`는 되감기다. 지은 집은 `homes.list`에 `mine: true`로 있다.

**배와 짐.** 배는 `game.boat`(`{ kind, up, way }`, 없으면 `null`)이고 값은 `rideOf()`로 읽는다. 모형은 `fleet`이 그린다(자전거와 자동차는 `wheels`). 물건을 세거나 쓰거나 넣을 때는 `game.bag`을 바로 고치지 말고 `store`(`have`, `take`, `put`, `free`)를 쓴다. 그래야 배의 짐칸(`game.hold`), 헬리콥터의 짐칸(`game.trunk`), 쓸 수 있는 창고까지 같이 센다. 한 곳만 볼 때는 `'bag'`, `'trunk'`, `'hold'`, `'depot'`을 넘긴다(`count`, `used`, `room`, `open`, `spare`, `drop`, `move`). 담는 곳을 더하려면 `buildStore`에 넘기는 `boxes()`와 `making.js`의 `BOXES`, `FILL`, `SPEND`에 넣는다. 지금 쓸 수 있는 창고는 `depotsNow()`다: 가까운 창고에, 헬리콥터가 있고 헬기장이 둘 이상이면 헬기장이 있는 마을의 창고까지, 기차가 다니는 역 가까이면 이어진 역 둘레의 창고까지 더한다. `game.bag`에는 물건마다 개수만 적고, 칸은 `STACK`(한 칸에 30개)으로 그때그때 나눠 센다. 남은 자리는 물건마다 다르니 `store.free(물건)`처럼 꼭 물건을 넘긴다. 짓다 만 배는 저장하지 않고 앞의 배로 되돌린다.

**큰 범선 설계도.** 따로 저장하지 않는다. `game.villages`(마을마다 들어준 부탁 수)에서 `shipPlanOf`가 그때그때 계산하므로 예전 저장도 이미 도운 만큼 채워져 있다.

**하늘길.** 하늘 탈것은 `game.sky`에 배와 따로 하나 가진다. 모양은 `game.boat`와 같다. `slotOf(이름)`이 어느 칸인지(자전거와 자동차는 이름 그대로), `has(이름)`이 가졌는지, `riding()`이 무엇이든 타고 있는지 알려준다. 값은 `rideInSky()`, 헬리콥터가 있는지는 `heli()`로 읽는다. `me.flying`이면 나는 중이고 `me.air`는 지구 중심에서 바구니(발판) 바닥까지다. 나는 높이는 `airOver`가 산을 보고 정한다. 내리는 곳은 `landingSpot()`이 고른다. 열기구는 `clearLand`로 찾은 빈 땅에 내리고, **헬리콥터는 내 헬기장(`openPads()`, 조립 중인 곳은 뺀다)에서만 타고 내린다.** 헬리콥터가 헬기장 위에 있는지는 `onPad()`, 누른 헬기장이나 가까운 헬기장으로 날아가 내리기는 `flyToPad(헬기장)`이다. 헬기장이 하나도 없으면 갇히지 않게 아무 데나 타고 내린다. 그래서 헬리콥터를 콘솔에서 시험할 때는 헬기장도 놓는다. `RIDES`에 `spool`이 있으면 날개가 다 돌아야 뜨고(`me.spin`, 0~1), `wind`가 0이면 바람에 밀리지 않고, `limit`가 없으면 어디까지든 간다. 헬기장으로 부르면 `me.summon`이 내려올 높이로 남아 있는 동안 스스로 내려온다. 헬기장은 판이 땅보다 높으니(`deck`) 사람이나 탈것을 세울 때는 `heightAt` 대신 `floorAt(자리)`를 쓴다. 건물이 막는 넓이가 땅 크기와 다르면 `HOME_SIZE`에 `block`을 적는다(헬기장은 0이라 위로 걸어 올라간다). 바람은 저장하지 않고 `game.months`에서 계산한다.

**저장.** `localStorage`의 `life-globe-2`(지금 인생)와 `life-globe-relics`(유적). 저장할 내용은 `packLife()`가 모으고 `begin(나라, 저장)`이 되살린다.
- 새 칸을 더할 때는 그 칸이 없는 예전 저장도 열리게 기본값을 둔다. 길은 `roads`(길마다 `kind`, 없으면 도보길), 차고의 이름은 `label`(없으면 `nameHub`가 붙인다), 다른 차고로 보낼 것은 `sends`(없으면 아무것도 안 보낸다), 마을 단계는 `stage`, 건물을 키운 횟수는 건물마다 `tier`에 있고 없으면 `[]`와 0이다. 묶은 동물은 `herd`이고 없으면 `[]`다. 헬리콥터의 짐은 `trunk`이고 없으면 빈 짐칸이다. 깃발을 꽂은 산은 `peaks`, 만난 산은 `met`이고 없으면 `[]`다. 유적에도 `tier`가 있다. 맡은 마을은 건물의 `seat`(모닥불)와 `old`(물려받은 집)에 있고, 없으면 맡지 않은 것이다. 깎은 산은 `hills`(없으면 `{}`), 터널 속에서 저장했으면 `under`가 참, 터널의 문에는 짝의 번호 `to`가 있다. 나라의 모습은 건물과 유적의 `style`(없으면 서 있는 나라), 광산에서 나는 것은 건물의 `ore`(없으면 돌로 친다), 철광산과 시추탑이 선 곳은 `field`, 발전소의 석탄과 목장의 소금은 `fuel`이고 없으면 0이다. 창고와 가방에 없는 물건 칸은 `begin`이 `emptyBag()`으로 채운다.
- 자전거와 자동차는 `bike`, `car`이고 없으면 `null`이다. `mounted`는 예전에 `true`(말)였으므로 `begin`이 `'horse'`로 바꿔 읽는다.
- 철광맥은 번호가 밀리지 않게 맨 뒤에 놓는다. 새 자연물도 이렇게 뒤에 붙이면 예전 저장이 이어진다. `IRON`의 자리나 개수, 순서를 바꾸면 캔 광맥이 어긋난다(나무는 괜찮다). 산에 심은 나무와 샘은 철광맥 뒤에 있어서, `RANGE_LOOKS`나 `PEAKS`의 `trees`, `ponds` 개수를 바꾸면 산에서 벤 나무만 어긋난다. `RANGES`와 `rangeSpots`는 바꾸지 않는다.
- 벤 나무는 번호로 저장한다. `NATURE_LOOK`의 개수, 나무를 놓는 순서, `RANGES`를 바꾸면 번호가 달라지므로 `SAVE_KEY`의 숫자를 올려야 하고, 그러면 하던 인생이 사라진다. 꼭 필요할 때만, 먼저 물어보고 한다.

**기록.** 새로 생긴 큰일은 `note(무슨 일, 내용, 자리)`로 `game.log`에 남겨야 되감기에 나온다. 종류를 더하면 `story.js`의 맨 위 설명, `FILM_HOLD`, `play`, `sayBeat`도 같이 고친다. `FILM_HOLD`에 없는 종류가 있으면 되감기가 깨진다. 날아간 걸음(`walk`)에는 `by: 'balloon'`처럼 탈것 이름이, 땅에서 타고 간 걸음에는 `by: 'horse'`, `'bike'`, `'car'`가 붙는다. 자전거와 자동차를 만들면 배처럼 `tool` 기록이 남는다. 깃발을 꽂으면 `peak` 기록(`id` 산 이름)이 남는다. 산을 깎으면 `hill` 기록(`{ i 산 번호, k2 남은 크기 }`)이, 터널을 뚫으면 문마다 `home` 기록이 남는다(`to`는 짝의 번호, 둘째 문은 `pair: 1`이라 되감기에서 말하지 않는다). 건물을 옮기면 `shift` 기록(`{ no, up, way, land, style }`)이 남는다. 이름이 `move`인 기록은 이웃이 이사 온 것이다. 지은 건물의 `home` 기록에는 고른 나라의 모습 `style`이 같이 남는다(서 있는 나라 그대로면 없다). 마을을 맡으면 `trust` 기록(`id` 마을)이 남고, 바로 뒤에 물려받은 건물의 `home` 기록이 이어진다(`pair: 1`이라 말하지 않고, `old`나 `seat`, 살던 이웃 `folks`가 같이 있다). 길을 깔면 `road` 기록(`{ no, kind }`, `kind`가 없으면 도보길)이 남는다. 헬리콥터가 다 되면 `tool` 기록에 헬기장 번호(`no`)가 같이 들어가서, 되감기에서 그 헬기장 위에 나타난다. 목장과 마구간은 `pen` 기록으로 되살린다: 들어오면 `{ no 건물, kind, breed, look, born 태어났는지 }`, 나가면 `{ no, out 몇 번째였는지 }`. 그래서 `herd`에 넣고 뺄 때는 언제나 `note('pen', …)`을 같이 부른다.

**되감는 동안(`story.on`).** 실제 `game`과 지구를 바꿔가며 보여준다. 그래서 이때는 저장과 조작을 막는다. 끝나면 다시 태어나는 길뿐이라 되돌리지 않는다. 새 조작이나 화면 글자를 더하면 `story.on`일 때 빠지게 한다.

**그리기.** 같은 모형은 `InstancedMesh`로 한 번에 그린다. 건물은 모형마다 자리를 100개 두고, 모자라면 `homes.js`의 `widen`이 두 배로 늘린 메시로 바꾼다. 그래서 건물 메시를 다른 곳에 따로 담아두지 않고 `meshes`에서 그때그때 꺼낸다. 건물은 **화면에 들어오는 것만** 그린다: `arrange`가 모든 건물의 모형과 자리(`places`)를 정하고(달라졌을 때만), `showSeen`이 매 장면 화면과 지평선 안에 드는 것만 골라 달라진 모형만 다시 적는다. 메시에서 몇 번째인지는 화면을 돌리면 바뀌므로 그 번호로 무엇을 기억하지 않는다. 그림자는 건물 높이의 `SHADE`배까지 뻗는다고 보고 여유를 두니, `placeLights`에서 해를 더 낮게 비추면 `SHADE`도 키운다. 땅 위의 것은 `shadeWorld`를 거쳐야 계절·밤·안개가 맞는다. `LAMP` 색으로 칠한 면은 밤에 빛난다.

**속도.** 가장 비싼 것은 화면의 점마다 하는 땅·바다 셰이더 계산이다.
- 화면 밀도는 `resize()`가 `SHARP`를 보고 정한다. 점이 300만 개를 넘으면 배수를 낮추고, 그래도 느리면 `watchPace`가 더 낮춘다. 다른 곳에서 `setPixelRatio`를 부르지 않는다.
- 먼 건물을 간단한 모형으로 바꾸는 것은 하지 않는다. 건물 400개 마을에서 먼 건물을 아예 빼도 1ms쯤밖에 줄지 않았다.
- 셰이더에서 얼룩이 필요하면 `softNoise`를 쓴다. 미리 만들어둔 점(`uGrain`)을 읽어서 싸다. `sin`으로 무작위 값을 새로 만들지 않는다.
- 놀다가 처음 나오는 재질은 그때 0.4초쯤 멈칫한다. `warmUp(메시)`(`tools.js`)로 시작할 때 한 번 그려서 미리 준비한다(잘린 산과 터널 속이 그렇다).
- 구름은 화면에 들어오는 것만 그리고, 그림자도 보이는 땅에 닿는 것만(`uShades`개) 계산한다.
- 자연물은 16만 개가 넘는다. 누를 때나 매 프레임 `nature.nodes`를 통째로 훑지 말고 `nature.around`(가까이)나 `nature.within`(넓게)을 쓴다.

## 자주 하는 일

- **재료 추가:** `ITEMS`에 넣는다. 가방과 화면에는 저절로 나온다. 얻는 길(`GATHER`나 마을)은 따로 만들고, 특산물이 아니면 `life.js`의 `whereIs`에 얻는 곳을, `PRICES.worth`에 파는 값을 적는다.
- **일터 추가:** 건물 추가와 같고 `group: 'work'`로 적는다. 집 곁에 있으면 시끄러울 것은 `loud: true`도 적는다. `HOME_SIZE`에 `stand`(서는 자리), `craft`(두드리는 자리), 연기가 나면 `smoke`(연기 자리)도 적는다. `stand`는 가운데에서 `size`보다 0.16 넘게 떨어져야 닿는다. 이웃이 일하는 곳이면 `yields`를 적고 `HOME_SIZE`에 `post`(이웃이 서는 자리), `craft`(바라보고 두드리는 자리), `pile`(쌓이는 자리들)을, `town.js`의 `PILE_MODELS`에 쌓이는 모형을, `chatOf`에 이웃이 할 말을 넣는다.
- **이웃의 소원 추가:** `WISHES`에 넣고(이름은 `RECIPES`의 이름과 같게) `gladOf`에 이뤄지는 조건을 적는다. 소원이 늘면 다 들어줬을 때 두 배가 되게 `TOWN.glad`를 고치고, '두 배'라고 적힌 글자와 `TODOS`도 같이 본다.
- **할 일 추가:** `TODOS`에 권할 순서대로 넣는다. 만드는 일은 `make`만 적으면 이름, 재료, 끝나는 조건이 저절로 나온다. 집이나 도구를 새로 넣으면 여기에도 넣는다.
- **키우는 단계 추가:** `GROWS`의 차례 끝에 넣는다(가운데에 넣으면 예전 저장의 `tier`가 어긋난다). 모습이 바뀌면 `name`과 `icon`을 적고, `flats.js`(모으는 시설은 `works.js`, 목장과 마구간은 `ranch.js`)에 모형과 크기를, `homes.js`의 `GROWN`에 모형 이름을 차례대로 넣는다. `TODOS`에는 `growTodo`로 넣는다. 다른 건물도 키우려면 `GROWS`와 `GROWN`에 그 종류의 이름으로 적는다.
- **아파트 추가:** `flats.js`에 `'flat 나라'` 모형, `FLAT_NAMES`에 이름, 아래쪽 `HOME_SIZE`에 높이를 넣는다. 집터가 좁아도 들어가게 가운데에서 1.75를 넘지 않게 만든다.
- **동물 추가:** `BEASTS`에 값(순한 동물이면 `calm`과 `bolt`, 겁이 많으면 `run`과 `bolt`), `BEAST_MODELS`에 모형(`neck`과 `hips`가 관절), `GATHER`에 같은 이름으로 얻는 것을 넣고(목장에서 기르게 `BEASTS`에 `hides`, `breeds`, `young`도), `lands.js`의 `LANDS`에 이름난 고장을 적는다(넓게 퍼져 살면 `wildAt`에).
- **고장 추가:** `LANDS`에 `[고장, 동물, 부르는 이름, 모습, [위도, 경도, 남북 반지름, 동서 반지름]]`을 넣는다. 실제로 그 동물로 이름난 곳만 넣는다. 가운데가 땅인지 `L.heightAt(direction(위도, 경도))`로 확인하고, 야생마 초원의 한가운데는 비워둔다(말을 찾으러 가는 자리다). 새 소나 돼지, 말 모습은 `cowOf`, `pigOf`, `horseOf`에 털빛과 뿔만 주면 된다. 말은 초원이면 `PLAINS`에 `breed`, `look`, `swift`로, 그 밖의 고장이면 `STEEDS`에 `[부르는 이름, 털빛, 빠르기, [위도, 경도, 남북 반지름, 동서 반지름]]`으로 적는다. `STEEDS`는 앞의 것부터 보므로 좁은 고장을 넓은 고장보다 앞에 둔다.
- **먼 나라 마을 추가:** `COUNTRIES`에 `far: true`로 특산물·값·집, `VILLAGES`의 맨 뒤에 자리, `ITEMS`에 특산물, `homes.js`의 `FOLK`와 `HATS`에 옷, 그리고 아래의 건물 추가를 한다. 나라 이름은 `COUNTRY_SHAPES`에 있는 15곳이어야 화면에 나온다. 순서를 바꾸면 부탁이 바뀐다. 큰 범선은 땅에서 22km쯤 떨어져야 지나가서 홍해로는 못 들어간다.
  특산물이 새로우면 `rebuild.js`의 `GIFT_PILES`에 모닥불 곁에 쌓이는 모형도 넣는다.
- **건물 추가:** `HOME_MODELS`에 모형, `HOME_SIZE`에 크기, `RECIPES`에 `group: 'home'` 또는 `'decor'`로 넣는다. 나라 설계도가 필요하면 `plan`에 나라 이름을 적고 그 나라의 `COUNTRIES` 항목 `house`와 맞춘다. 지금은 나라마다 설계도가 하나뿐이라, 둘째 설계도를 주려면 `life.js`의 `give`도 고쳐야 한다. 집(`home`)은 층을 올릴 수 있게 모형을 `kit.part('ground' | 'each' | 'above' | 'top')`로 나눠 적고 `STOREY`에 한 층의 높이를 넣는다. 나눠 적지 않으면 층을 올려도 모습이 그대로다.
- **꾸미기 추가:** `decors.js`의 `DECORS`에 `종류: { 나라: 모형 }`(이름 없는 땅은 `''`), `STYLE_NAMES`에 부르는 이름, `HOME_SIZE`에 크기, `RECIPES`에 `group: 'decor'`를 넣는다. 만들기, 보상, 되감기, 할 일의 가짓수에는 저절로 들어간다. 나라마다 실제로 있는 것으로 정하고, 색은 `STYLES`에서 가져온다. 여러 개씩 놓는 것(가로등, 쉼터, 담장)은 삼각형이 1,700개쯤을 넘지 않게 한다. 하나만 세우는 것은 더 써도 된다.
- **편의시설 추가:** 꾸미기와 같고 `places.js`에 모형을, `RECIPES`에 `group: 'place'`로 넣는다. `town.js`의 `FUN_CHATS`에 이웃이 하는 말, `todos.js`에 할 일도 넣는다.
- **나라 모습 추가:** `styles.js`의 `STYLES`에 색과 지붕을 적으면 일터는 저절로 갈아입는다. 집은 `'cabin 나라'`, `'stone 나라'` 모형과 `STYLE_NAMES`를 따로 만든다. 지붕 모양은 `ROOFS`, 일터마다 어느 색을 바꿀지는 `PAINTS`에 있다. 일터 모형의 색을 바꾸면 `PAINTS`도 같이 고쳐야 갈아입는다.
- **집 모형의 틈:** 면은 앞쪽만 그려서, 막히지 않은 모형은 옆이나 뒤에서 뜯겨 보인다. 세모 지붕은 `gable`, 기와지붕은 `kit.tileRoof`를 쓰면 속이 막힌다. 새 모형은 사방에서 돌려 보고 확인한다.
- **도구 추가:** `RECIPES`에 `group: 'tool'`, `walker.js`의 `TOOL_MODELS`와 `HOLDS`에 모형과 쥐는 동작, 채집용이면 `GATHER`의 `tool`(더 좋은 것은 `best`, `swift`, `more`), 몸에 지니는 자리는 `TOOL_REST`에 넣는다. 앞의 도구를 대신하면 `after: 'axe'`처럼 적고 `HOLDS`에서 앞에 둔다. 아래 줄에는 저절로 나온다. 철이 들면 랴오둥에서 나오는 양(DESIGN.md)을 넘지 않는지 본다.
- **광물 추가:** `ORES`에 한 달에 캐는 양과 색, `ITEMS`에 물건, `PRICES.worth`에 값, `VEINS`에 나는 산맥을 적는다. `VEINS`는 `earth.js`의 `RANGES`와 같은 순서이고, 실제로 그것으로 이름난 곳만 넣는다. 한 산맥에서 여럿이 나면 북쪽부터 위도의 끝을 적는다. 지금 서 있는 산이 하나도 없으면(`m.k`가 0) 지도와 안내에서 저절로 빠진다.
- **유전 추가:** `works.js`의 `OIL`에 이름, 자리, `rich`, `tale`을 넣는다. 실제로 석유로 이름난 곳만 넣고, 둘레 40키 안에 지을 땅이 넉넉한지 본다. 이름은 저장되니 바꾸지 않는다.
- **이름난 산 추가:** `peaks.js`의 `PEAKS` 맨 끝에 넣는다(가운데에 넣으면 산에서 벤 나무의 번호가 어긋난다). 값의 뜻은 `PEAKS` 바로 위에 적혀 있다. `shape(x, z)`는 `coneAt`, `domeAt`, `craterAt`, `bluffAt`을 섞어 만들고, 그 나라다운 것은 `props`에 `put`으로 놓고(건물이면 `base`와 `say`도) 산길은 `trail`로 낸다. 마을, 철산, 초원의 한가운데와 겹치지 않게 한다. 꼭대기까지 갈 수 있는지(`steepAt`이 1.5를 넘지 않는 길이 있으면 맨손, 아니면 밧줄)와 그 나라에 집 지을 땅이 넉넉히 남는지 본다. 오르지 않는 산은 `closed`에 까닭을 적는다.
- **터널 문 추가:** `tunnels.js`의 `GATE_LOOKS`에 색, `GATES`에 나라를 적고, 문 위에 얹는 것은 `crownOf`에 넣는다. 통로의 너비(`TUNNEL.half`)보다 안쪽으로 튀어나오지 않게 만든다.
- **산줄기 모습 추가:** `RANGE_LOOKS`에 넣고 `RANGE_STYLES`에 이름을 적는다(`RANGES`와 같은 순서).
- **길 종류 추가:** `roads.js`의 `WAYS`에 값과 그리는 모양, 이어지는 갈래는 `NETS`, `RECIPES`에 `lay`와 `tab: 'road'`, `life.js`의 `LAY_WORDS`(처음 한 번 나오는 설명), `story.js`의 길 기록 글을 같이 넣는다. `needs`는 `span` 토막마다 드는 양이다(도보길과 기찻길은 네 토막, 차도는 두 토막). 걷어내면 그만큼 돌려받는다. 눌러서 깔 때 도는 크기는 `LAYING.bend`에 적는다. 차도이면 `WAYS`에 `lanes`, `haul`, `pace`, `meets`(이어 붙일 수 있는 같거나 더 넓은 길), `TAR_LOOKS`에 모습, `HAUL.lanes`에 차로의 자리도 적는다.
- **역 모습 추가:** `haul.js`의 `STATIONS`에 나라, `STATION_LOOKS`에 색과 지붕(`gable`, `tile`, `tower`, `dome`)을 적는다. 짐차와 기관차의 색은 `TRUCK_PAINT`, `LOCO_PAINT`에 나라 이름으로 적는다. 왼쪽으로 다니는 나라는 `LEFTIES`다.
- **정류장과 버스 모습 추가:** `bus.js`의 `STOP_LOOKS`에 정류장, `BUSES`에 버스의 모양(`shape`: `box`, `nose`, `double`, `van`, `tuktuk`)과 색, `STYLE_NAMES.stop`에 부르는 이름을 적는다. 정류장은 차도 쪽이 +Z이고 이웃이 그 앞에 서서 기다리니 앞을 비워둔다.
- **배 추가:** `RIDES`에 값, `RIDE_MODELS`에 모형, `RECIPES`에 `group: 'ride'`로 같은 이름을 넣는다. `rank`가 만드는 순서다. 바로 앞 순서의 배가 있어야 만들 수 있고, 같은 길에 더 좋은 것이 있으면 앞의 것은 막힌다(`life.js`의 `lockOf`). 되감기에는 `note('tool', …)` 기록으로 저절로 나온다. 배 옆면은 `hullOf(단면들)`로 만들고, 조각 이름을 `'sail'`, `'flag'`, `'rudder'`, `'cargo'`, `'lamp'`로 주면 돛은 부풀고 깃발은 날리고 짐은 실은 만큼 나타나고 등은 밤에 켜진다. 큰 배는 `wide`(땅에서 떨어지는 거리)보다 `board`가 넉넉히 커야 내리고 탈 수 있다.
- **땅에서 타는 것 추가:** `RIDES`에 `path: 'land'`로 값(뜻은 `RIDES` 바로 위에 적혀 있다), `wheels.js`의 `WHEEL_MODELS`에 모형, `RECIPES`에 `group: 'ride'`로 같은 이름을 넣는다. `game`과 저장의 칸, 걸음의 합(`tally`), `walker.js`의 앉은 자세(`seated`), `story.js`의 되감기와 칭호, `TODOS`도 같이 본다. 모형의 조각은 `piece(모형, { rolls, steers, pedal, helm, leg, … })`로 나눠서 도는 것과 꺾이는 것을 알려준다.
- **하늘길 탈것 추가:** 배와 같고 `path: 'sky'`로 적는다. 값은 `speed`(제힘), `wind`(바람에 밀리는 힘), `high`(나는 높이), `calm`·`limit`(바다로 나갈 수 있는 끝, 도)이다. `speed`가 `wind`보다 커야 맞바람에도 나아간다. 바람을 타지 않는 것은 `wind: 0`으로 하고 `calm`과 `limit`를 적지 않는다. 짐칸(`hold`)이 있으면 묶은 동물과 말도 매달고 간다. 좁은 데에도 내리고 헬기장을 쓰면 `tight`, 날개가 돌아야 뜨면 `spool`, 오르내리는 빠르기는 `climb`이다. 모형의 조각 이름은 `'rotor'`(큰 날개), `'tail'`(꼬리날개), `'blur'`(도는 자국), `'glass'`(유리), `'cargo'`(짐), `'lamp'`(등)다. 헬기장에서 조립하는 것처럼 바로 만들지 않는 탈것은 `RECIPES`에 `on: 'helipad'`로 적는다. 헬기장, 부르기, 창고 잇기는 `heli()`일 때만 되니 다른 것도 되게 하려면 거기를 고친다.

## 확인하는 법

자동 테스트 파일은 저장소에 없다. 지금까지는 `puppeteer-core`로 설치된 Chrome을 띄워 확인했다.

- 콘솔에서 `const L = await life`로 상태를 들여다보고 바꿀 수 있다: `game, me, cam, nature, homes, tunnels, villages, town, story, relics, pack, store, fleet, wheels, beasts, ranch, wind, roads, freight, transit, mountains, camera, renderer, begin, act, look, heightAt, coastAt`.
  - 재료 채우기: `Object.assign(L.game.bag, { wood: 12 }); L.pack.refresh()`
  - 이웃 부르기: 집 두 채와 일터를 지은 뒤 `L.game.months += 1.6`. 쌓인 것 보기: `L.town.works().map((w) => w.stock)`, 마을 단계 보기: `L.town.hamlets()`
  - 목장에 동물 넣기: `목장.herd = [{ kind: 'cow', breed: '한우', look: 'brown' }]`. 새끼 보기: 둘을 넣고 `L.game.months += 6`. 곁에 동물 놓기: `L.beasts.release({ kind, breed, look, up, way, shown: 1 })`
  - 건물 키우기: `L.homes.grown(건물, 3)`. 0이면 처음 모습으로 돌아간다. 헬기장에 3을 넣으면 조립이 다 된 모습만 나오고 탈 수는 없다.
  - 건물 창 열기: 건물을 누르고 곁까지 걸어간 다음 `document.getElementById('look').click()`
  - 화면 밖이라고 뺀 건물이 정말 안 보이는 것인지 보기: 같은 순간을 두 번 그려 점을 비교한다. `HOME_LOOK.edge = 10`과 `THREE.Frustum.prototype.intersectsSphere = () => true`로 바꾸고 `L.homes.update(L.cam.away, 0, L.camera)`를 부르면 모두 그린다.
  - 마을 맡기: `L.game.villages.han = 4`를 하고 마을 사람에게 말을 걸면 단추가 나온다. 맡은 뒤의 모닥불은 `L.villages.seatOf('han')`, 광장으로 키우기는 `L.homes.grown(모닥불, 2)`
  - 어느 나라 모습으로 놓기: `L.homes.add`에 `style: '일본'`을 같이 적는다. 이미 지은 것은 `L.homes.restyle(건물, '일본')`. 고를 수 있는 나라 늘리기: `L.game.log.push({ m: 1, k: 'land', name: '일본' })`
  - 광산 짓지 않고 놓기: `L.homes.add({ kind: 'pit', ore: 'coal', up, way, home: '대한민국', mine: true, built: 1, no: 900, stock: 0, part: 0, folks: [] })`. 발전소에 석탄이 있는지는 건물의 `fuel`. 시추탑과 철광산은 `kind: 'derrick'`이나 `'ironmine'`에 `field: '가와르'`처럼 적는다
  - 자전거나 자동차 갖기: `L.game.bike = { kind: 'bike', up: L.me.up.clone(), way: L.me.forward.clone(), aboard: false }`(자동차는 `car`)를 넣고 F를 누른다.
  - 헬리콥터 갖기: `L.homes.add`로 헬기장을 놓고, 그 `up`에 `L.game.sky = { kind: 'heli', up, way }`를 넣는다. 헬기장이 하나도 없으면 아무 데서나 타고 내린다.
  - 산 곁으로 가기: `const p = L.mountains.peaks.find((x) => x.id === 'fuji')`를 찾아 `L.me.up`을 그 곁에 둔다. 꼭대기까지 걷기: `L.me.goal = { up: p.top.up.clone(), node: null }`. 도구는 `L.game.tools`의 `rope`, `coat`, `ironpick`
  - 터널 뚫지 않고 놓기: `const s = L.tunnels.survey(산기슭 자리, 0)`이 `s.why` 없이 나오면, `L.homes.add({ kind: 'tunnel', no: 900, to: 901, up: s.a, way: s.lane.w.clone().negate(), home: '대한민국', mine: true, built: 1, stock: 0, part: 0 })`와 짝(`no: 901, to: 900, up: s.b, way: s.lane.way(s.a.clone(), s.length)`)을 넣는다. 산기슭 자리는 `L.mountains.footOf(산, 24)`
  - 길 깔지 않고 놓기: `L.roads.add({ no: 800, kind: 'street', points: [자리들, 0.76키 간격] })`. 넓은 길은 `kind: 'avenue'`나 `'boulevard'`. 끝이 무엇과 이어졌는지는 `L.roads.openAt(길, 0)`을 부른 다음 `길.joints`. 이어졌는지는 `L.freight.check()`를 부른 다음 `L.freight.yardOf(차고)`, `L.freight.linesNow()`. 차고끼리 보내기: `차고.sends = { [받을 차고.no]: ['wood'] }; L.town.grow(L.game.months)`. 역에 기관차나 정류장에 버스 들이기: `L.homes.grown(역, 1)`. 버스 노선은 `L.transit.linesNow()`, 누가 버스로 다니는지는 `L.town.mates().filter(L.town.rideOf)`
  - 밤낮 빨리 돌리기: `L.uniforms.uSun.value.copy`를 바꿔 해를 더 돌린다
  - 안내 글 다시 보기: `localStorage.removeItem('life-globe-told')`를 하고 새로고침
  - 산 깎아 두기: `L.mountains.shave({ 산 번호: 0.42 }); L.mountains.fit()`
  - 되감기와 엔딩 보기: `L.look()` 또는 `L.game.months = 780`. 끝까지 보고 '다시 태어나기'를 누르면 하던 인생이 지워진다.
- 고친 뒤에는 최소한 이것을 본다.
  1. 시작 화면이 깨끗한지(지구 둘레에 이상한 것이 없는지)
  2. 예전 저장이 이어지는지
  3. 고친 기능을 PC 크기와 폰 크기(390×844, 눕히면 844×390)에서
  4. 80살 엔딩이 끝까지 나오고 다시 태어날 수 있는지
  5. 속도. 1440×790에 화면 배율 200%(`deviceScaleFactor: 2`)로 재서 걸을 때와 집 40채일 때 모두 100fps쯤이 기준이다. 배율 100%만 재면 노트북 화면의 렉을 놓친다. 다른 브라우저를 같이 띄우지 않고 잰다.
