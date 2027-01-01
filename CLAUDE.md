# 인생지구본 작업 안내

혼자 하는 3D 브라우저 게임. 한국에서 태어나 15살부터 80살까지 살면서 재료를 모으고, 집을 짓고, 지구를 꾸민다.

이 파일은 작업할 때마다 통째로 읽히니 짧게 둔다. 자세한 것은 주제별로 나눠 두었다. 코드 설명은 `docs/`, 게임의 규칙과 숫자는 `design/`이고 **파일 이름이 서로 같다**: 낚시라면 `docs/food.md`와 `design/food.md`다.

1. 아래 표에서 고칠 것에 맞는 문서를 골라 **코드를 고치기 전에** 읽는다. 여러 주제에 걸치면 모두 읽는다. 상관없는 문서는 읽지 않는다.
2. 기능을 만들거나 규칙과 숫자를 바꿀 때는 [DESIGN.md](DESIGN.md)(방향, 정해진 원칙, 다음에 할 일)와 `design/`의 같은 이름 문서도 먼저 읽는다. 지난 단계의 기록인 [design/history.md](design/history.md)는 왜 이렇게 정했는지 찾을 때만 읽는다.

## 작업 규칙

- 답변, 화면 글자, 코드 주석은 모두 한국어로 쓴다. 화면 글자는 해요체이고, 마을 사람의 말(`hosts.js`, `tales.js`)만 사람마다 다르다.
- 즉시실행함수(IIFE)를 쓰지 않는다. `setTimeout`도 쓰지 않고 `frame(now)`의 시간이나 CSS 애니메이션으로 처리한다.
- HTML, CSS, JS는 파일을 나눈다. 빌드 과정은 없다.
- 흔한 UI는 직접 짜지 말고 검증된 라이브러리를 쓴다(예: 슬라이더는 Swiper). 인터넷은 항상 된다고 보고 CDN을 써도 된다.
- 한 단계를 만들면 사용자가 직접 해보고, 재미없는 부분을 고친 뒤 다음으로 간다.
- git은 이 폴더(`life/`)만 연결되어 있고 커밋은 사용자가 직접 한다. 시키지 않으면 커밋하지 않고, 끝날 때 한국어 커밋 메시지를 추천한다.
- **이 폴더(`life/`) 안에서만 작업한다.** 게임에 필요한 파일은 모두 여기에 있다. 바깥 폴더의 파일은 다른 작업물이니 읽거나 고칠 필요가 없다.
- **단계가 끝나거나 규칙이 바뀌면 문서도 같이 고친다.** 코드 설명은 `docs/`, 규칙과 숫자는 `design/`의 그 주제에 적는다. 단계마다 무엇을 했고 사용자가 뭐라고 했는지는 `design/history.md`의 표에 한 줄로 적고, DESIGN.md의 '지금 상태'는 몇 줄로 고쳐 쓴다(뒤에 이어 붙이지 않는다). 이 파일에는 어떤 작업에서든 알아야 하는 것만 적고, 새 문서나 새 JS 파일이 생기면 아래 표에 넣는다.

## 실행

`life.html`을 브라우저로 열면 된다(`file://`도 된다). Three.js 0.170.0을 CDN에서 불러온다. 일반 `<script defer>`라서 모든 파일이 전역 이름을 같이 쓴다.

## 무엇을 고칠 때 어떤 문서를 읽는지

문서마다 '알아둘 것', '자주 하는 일'(무엇을 추가하는 법), '콘솔에서 확인하기'가 차례로 있다. `files.md`와 `speed.md`는 `docs/`에만 있다.

| 문서 | 이럴 때 읽는다 | 주로 보는 파일 |
|---|---|---|
| [files.md](docs/files.md) | 어디를 고칠지 모를 때, 새 파일을 만들 때. 파일마다 맡은 일, 불러오는 순서, `life.js` 안의 순서 | 모두 |
| [screen.md](docs/screen.md) | 걷기와 누르기, 메뉴, 안내 글, 지도와 일터의 이름표 | `life.js`, `life.css`, `life.html`, `paths.js`, `lore.js` |
| [bag.md](docs/bag.md) | 물건을 세고 옮기고 쓰기, 가방과 창고의 창, 돈, 만들기 목록, 도구 | `making.js`, `walker.js` |
| [land.md](docs/land.md) | 산과 오르기, 터널, 산 깎기 | `earth.js`, `mountains.js`, `peaks.js`, `tunnels.js` |
| [animals.md](docs/animals.md) | 들판의 동물, 말, 목장과 마구간 | `beasts.js`, `lands.js`, `ranch.js` |
| [rides.md](docs/rides.md) | 배, 열기구, 헬리콥터, 자동차와 내 차고, 해체 | `rides.js`, `wheels.js`, `sky.js`, `heli.js` |
| [works.md](docs/works.md) | 재료가 쌓이는 일터, 캐는 빠르기, 광산, 이름난 숲과 돌산 | `works.js`, `mines.js`, `town.js`, `crags.js`, `nature.js`, `reach.js` |
| [build.md](docs/build.md) | 지을 자리, 키우기, 옮기기, 허물기, 나라마다 다른 모습, 꾸미기와 편의시설 | `homes.js`, `flats.js`, `styles.js`, `decors.js`, `places.js`, `making.js`, `reach.js` |
| [town.md](docs/town.md) | 이웃, 마을 단계, 가게와 백화점과 빌딩, 도시의 거리 | `town.js`, `city.js`, `shops.js`, `towers.js`, `streets.js` |
| [villages.md](docs/villages.md) | 마을 사람과 이야기하는 창, 마을의 이야기와 부탁, 퀘스트, 나라의 것 배우기, 마을 맡기, 시세 | `village.js`, `hosts.js`, `tales.js`, `asks.js`, `quests.js`, `rebuild.js` |
| [wonders.md](docs/wonders.md) | 명소와 표지판, 만리장성, 관저, 운하와 해저터널과 댐 | `wonders.js`, `signs.js`, `greatwall.js`, `offices.js`, `halls.js`, `grand.js`, `canals.js` |
| [roads.md](docs/roads.md) | 길 깔기와 넓히기, 차도의 모양, 버스와 출퇴근 | `roads.js`, `laying.js`, `paving.js`, `bus.js` |
| [haul.md](docs/haul.md) | 짐말, 짐차와 기차, 항구, 공항 | `haul.js`, `packs.js`, `harbor.js`, `airport.js` |
| [food.md](docs/food.md) | 농사, 낚시, 음식 | `crops.js`, `fishing.js`, `foods.js` |
| [events.md](docs/events.md) | 날씨, 축제, 뜻밖의 일(상인, 보물, 지붕, 그믐회) | `weather.js`, `feasts.js`, `chance.js`, `peddlers.js` |
| [guise.md](docs/guise.md) | 내 모습: 머리, 표정과 화장, 옷, 모자, 고르는 창 | `guise.js`, `clothes.js`, `hairs.js`, `faces.js`, `mirror.js`, `walker.js` |
| [sound.md](docs/sound.md) | 소리와 음악 | `sound.js`, `tunes.js`, `sounds.html`, `sounds.js`, `sounds.css` |
| [save.md](docs/save.md) | 시간과 잠자기, 저장하는 칸, 기록, 되감기와 엔딩 | `life.js`, `story.js` |
| [speed.md](docs/speed.md) | 그리기, 끊김, 매 장면 하는 일, 오류가 났을 때 | `life.js`, `homes.js`, `earth.js`, `clouds.js`, `daylight.js`, `tools.js` |

땅 모양과 국경이 든 `earth-data.js`, `countries-data.js`는 손으로 고치지 않는다.

## 무엇을 고치든 지킬 것

까닭과 자세한 방법은 옆에 적은 문서에 있다.

- **알림과 화면의 글을 늘리지 않는다.** 하는 법은 `teach`(평생 한 번), 방금 한 일의 결과와 안 되는 까닭은 `tell`이다. 내가 하지 않은 일은 띄우지 않는다. 건물의 설명은 무엇에 좋은지를 숫자로 적는다. 계속 바뀌는 값은 글에 넣지 않고, 되풀이되는 일에 카메라를 저절로 움직이지 않는다. → [screen.md](docs/screen.md), DESIGN.md의 정해진 원칙
- **물건은 `store`로만 세고 넣고 뺀다.** 돌려줄 때는 `store.spill`로 담을 자리부터 묻는다. → [bag.md](docs/bag.md)
- **지은 건물의 이름과 값은 `RECIPES`에서 바로 읽지 않는다.** 키운 단계와 나라의 모습에 따라 달라지니 `titleOf`, `yieldsOf`, `roomsOf`, `shapeOf`로 읽는다. → [build.md](docs/build.md)
- **저장의 모양이나 자연물의 번호가 바뀌면** `SAVE_KEY`와 `RELIC_KEY`의 숫자를 같이 올리고, 하던 인생이 이어지지 않는다고 답변에서 꼭 말한다. 예전 저장을 맞춰주는 코드는 쓰지 않는다. → [save.md](docs/save.md)
- **큰일은 `note`로 기록을 남긴다.** 새 종류를 `story.js`의 `FILM_HOLD`에 넣지 않으면 되감기가 깨진다. → [save.md](docs/save.md)
- **새 조작을 더하면** 되감는 동안(`story.on`)과 다른 일을 하는 동안(`me.fit`, `me.sleep`, `me.eat`, `me.ferry`, `me.lookout`)에 빠지는지 본다. 시간을 멈춰야 하는 창이면 `paused()`에 넣는다. → [save.md](docs/save.md)
- **`nature.nodes`를 통째로 훑지 않는다**(16만 개가 넘는다). 건물을 고르는 함수는 `pickOnce`로, 1초에 네 번 하는 일은 `beat`로 나눈다. → [speed.md](docs/speed.md)

## 자리와 상태

**크기.** 지구 반지름은 `RADIUS`(0.4624), 사람 키는 `BODY`(0.0005). 새 모형은 사람 키를 1로, 바닥을 원점으로, 앞(문)을 +Z로 만들고 게임에서 `BODY`를 곱한다. 산만 예외다. 키 1은 실제 지구로 약 6.9km다.

`LIFE`에서 거리를 적은 값(`plan`, `work`, `hail`, `look`, `reach`)과 `TOWN.near`에는 `BODY`가 이미 곱해져 있다(`nigh`와 `HOME_SIZE`의 `size`는 아니다). 또 곱하면 거리가 거의 0이 된다. 명소를 터 안에 서야만 지을 수 있던 버그가 이것이었다.

**자리.** 위치는 지구 중심에서 그 자리를 향하는 길이 1짜리 벡터 `up`으로 적는다. `direction(위도, 경도)`로 만들고 `spotOf(up)`으로 되돌린다. `heightAt(up)`이 0이면 바다다. **`heightAt`은 산비탈의 높이까지 센다.**

**상태.** `game`은 저장되는 것(가방, 돈, 도구, 설계도, 기록), `me`는 캐릭터가 지금 하는 일, `cam`은 카메라, `story`는 되감기다. 지은 집은 `homes.list`에 `mine: true`로 있다.

## 확인하는 법

자동 테스트 파일은 저장소에 없다. 지금까지는 `puppeteer-core`로 설치된 Chrome을 띄워 확인했다.

- 콘솔에서 `const L = await life`로 상태를 들여다보고 바꿀 수 있다: `game, me, cam, nature, homes, crops, tunnels, villages, town, story, relics, pack, store, fleet, wheels, beasts, ranch, wind, roads, freight, packs, lodes, transit, streets, harbors, airports, hugShore, hugStrip, setOff, mountains, sights, halls, wall, sound, weather, feasts, chance, fishing, meet, askOf, chaptersIn, learned, walker, wardrobe, camera, renderer, begin, act, look, heightAt, coastAt`.
  - 재료 채우기: `Object.assign(L.game.bag, { wood: 12 }); L.pack.refresh()`
  - 주제마다의 콘솔 명령(건물 놓기, 마을 맡기, 날씨 고르기 같은 것)은 그 문서의 맨 아래에 있다.
- 고친 뒤에는 최소한 이것을 본다.
  1. 시작 화면이 깨끗한지(지구 둘레에 이상한 것이 없는지)
  2. 새로고침한 뒤 하던 인생이 그대로 이어지는지
  3. 고친 기능을 PC 크기와 폰 크기(390×844, 눕히면 844×390)에서
  4. 80살의 이야기와 엔딩이 끝까지 나오고, 더 살 수도 다시 태어날 수도 있는지
  5. 속도. 1440×790에 화면 배율 200%(`deviceScaleFactor: 2`)로 재서 걸을 때와 집 40채일 때 모두 100fps쯤이 기준이다. 배율 100%만 재면 노트북 화면의 렉을 놓친다. 다른 브라우저를 같이 띄우지 않고 잰다.
