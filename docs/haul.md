# 짐 나르기

짐말, 짐차와 기차, 항구, 공항을 고칠 때 읽는다.

## 알아둘 것

**짐차와 기차.** `life.js`에서는 `freight`라고 부르고 `town`에는 `haul`로 넘긴다. 차고(`trucks`)와 역(`rail`)은 `RECIPES`의 `group: 'work'`지만 만들기에서는 `tab: 'road'`라 길 묶음에 나오고, 이웃을 부르지 않는다. 묶음을 물을 때는 `group` 말고 `tabOf(이름)`을 쓴다. **짐차는 차고끼리만 다닌다(사용자가 정함: "차고끼리만 이동하고 가까운 창고에 담고 빼는 형식. 창고가 없으면 지어지지 않게. 일터는 들르지 않게").** 저장하는 것은 차고의 `label`(이름)과 `sends`(`{ 받을 차고의 번호: [보낼 물건들] }`)뿐이다. 받는 쪽에는 고르는 것이 없다. 이름은 다 지었을 때 `nameHub`가 '1번 차고'처럼 붙이고 `titleOf`가 읽는다.
- **맡은 창고.** 길이나 건물, `sends`가 바뀌면 `check()`가 다시 센다(`yardOf(차고)`, `yardsNow()`): `boxes`는 맡은 창고, `works`는 가까운 일터(보낼 물건 목록과 `gain`에만 쓴다. 짐차는 가지 않는다), `peers`는 차도로 이어진 다른 차고들, `routes`는 정말로 보내는 것(`{ item, from, to, wide, busy, why }`), `quick`은 더 바빠지는 일터 → 길 너비의 몫이다. 창고 하나는 `TOWN.near` 안에서 가장 가까운 차고 하나가 맡고(`yardBy(창고)`), 차도로 이어졌는지는 보지 않는다. 차고를 둘 수 있는지는 `freight.whyRoom(자리, 옮기는 차고)`이 정한다(`'none'` 창고가 없음, 차고이면 그 차고의 하나뿐인 창고라서 안 됨).
- **옮기기.** `town.js`의 `ship`이 맡은 창고에서 꺼내 받는 차고가 맡은 창고에 넣는다. 일터 앞에 쌓인 것은 건드리지 않는다(항구와 공항은 가져간다). 한 달에 옮기는 양은 `loadOn(보내는 길)`, 보내는 쪽에서 쓰는 물건(`eats`)은 `TOWN.leave`개를 남긴다. 못 보내는 까닭은 `why`(`'home'` 보내는 쪽에 창고가 없음, `'box'` 받을 창고가 없음, `'closed'` 보내는 쪽 창고가 꺼짐, `'shut'` 받는 쪽 창고가 꺼짐, `'pick'` 받는 쪽 창고가 그 물건을 고르지 않음, `'full'`, `'none'`)에 있고 건물 창의 글(`troubleOf`)이 읽는다. 물건을 켜면 `cutLoop`이 돌고 돌아오는 같은 물건을 끈다.
- **모습.** 짐차가 할 일은 `jobsOf`가 고른다: 제 차고에서 싣고 나가 저쪽 차고 앞에서 내린다. 짐차 수는 `trucksIn(차고)`이다. 달리는 짐차와 기차는 보여주기만 하는 것이라, 내가 앞에 서서 멈춰도 재료는 그대로 모인다. 되감는 동안에는 `on: false`로 숨긴다.
- **기차.** 기찻길로 이어진 역들은 `lineOf(역)`, `linesNow()`이고, 기관차가 있는지는 `steamOf(역)`(0 없음, 1 있음, 2 화차까지)다. 기관차는 이어진 역 가운데 한 곳에만 들인다(`growthOf`). 멀리 있는 일터의 재료를 창고로 가져오는 것은 이제 기차뿐이다(`haul.joined(일터, 창고)`). 역끼리 창고를 함께 쓰는 것은 `depotsNow`가 `freight.sharing(me)`로 한다.
- **더 모으는 몫.** 모으는 빠르기에는 `haul.gainOf(일터)`를 보탠다(`heap`). 짐차는 보내는 물건을 모으는 가까운 일터만 돕고, 그런 일터가 적을수록 몫이 커진다(`HAUL.focus`). 4차선과 8차선의 몫과 빠르기는 `WAYS`의 `haul`과 `pace`이고, 차고에서 차고까지 내내 넓어야 받는다(`wideBetween`).

**짐말.** `life.js`에서는 `packs`다. 마구간(`stallsIn(건물)`이 있는 것)끼리 짐을 나르고, 차고를 짓기 전부터 할 수 있다(사용자가 정함: "창고와 창고 간 말 넣는 곳을 이용해서 초반에 재료를 옮길 수 있으면. 대신 소량"). **보내는 법은 차고와 똑같다**: `label`, `sends`, 가까운 창고 맡기, `hubsNow()`와 `yardOf(건물)`, `town.js`의 `ship`, 창의 `showCargo`. 다른 것은 셋이다.
- 길이 없어도 된다. 도보길이나 차도로 이어졌으면 길을 따라 `PACK.road`배로 나르고, 아니면 `seekLand`가 `PACK.far`키 안에서 산과 바다를 돌아가는 땅길을 찾는다. 한꺼번에 찾으면 멈칫해서 한 장면에 `PACK.spend`만큼씩 나눠 찾는다. 찾는 동안 `packs.seeking()`이 참이다.
- 나르는 양은 쉬는 말의 수(`herd`)를 따른다: 한 마리가 한 달에 `PACK.carry`개. 말이 없으면 못 보낸다.
- 걸어가는 말은 보여주기만 하는 것이다. 그 말은 `herd`에 그대로 있고, `packs.out(말)`이 참인 동안 울타리 안에서 그리지 않는다. 그리는 것은 `packs.guests()`가 `beasts.update`로 넘긴다.
- 마구간은 이제 밧줄만 있으면 짓는다. 안장이 없어도 야생마를 묶어 와서 넣으면 짐을 나른다. 밧줄은 나무로 꼰다.

**항구.** `life.js`에서는 `harbors`다. 항구(`harbor`)는 `shore: true`라 물가에만 서고, 스스로 창고이기도 하다(`keeps`). 배가 몇 척인지는 `shipsIn(건물)`이고 0이면 항구가 아니다. **보내는 법은 차고와 똑같다**: 건물의 `label`과 `sends`를 쓰고, 맡은 곳은 `shareOut`이 나누고, 옮기는 것은 `town.js`의 `ship`이 한다. 다른 것은 셋이다: 길 없이 바다만 이어지면 저절로 `peers`가 되고(`sea` 번호가 같다), 맡은 창고에 자기도 들고, 한 달에 옮기는 양이 `harbors.loadOn`이다. 차고와 항구를 함께 볼 때는 `hubsNow()`와 `yardOf(건물)`을 쓴다. 차고는 항구를 창고로 맡으므로 짐차 → 배 → 짐차로 이어 나를 수 있다.
- **바닷길**은 `buildSeaways`가 1도마다 찍은 점으로 처음 쓸 때 한 번 만든다. `harbors.laneOf(항구, 항구)`가 길을 기억해두고 준다. 지도에서는 막혔지만 배가 다니는 좁은 바다는 `STRAITS`에 적는다. 그런 데를 지나는 동안 화물선은 그리지 않는다.
- **화물선**은 짐차처럼 보여주기만 한다. 저장하지 않고, 부두 자리(`dock`)를 하나씩 차지하고, `roomFor`가 앞배와 떨어지게 한다. 건물이나 항구를 옮기면 `harbors.clear()`로 다시 시작한다.
- **타고 가기**는 `setOff(여기, 저기)`이고 가는 동안 `me.ferry`가 있다(`me.hop`은 `{ trip: true }`). `voyage`가 나를 옮기고 시간을 흐르게 한다. 말, 탈것, 묶은 동물은 `leaveMount(true, '여객선')`으로 같이 탄다. 그동안 저장하면 `packLife`가 `ferry.spots`(내릴 자리들)에 벌써 내린 것으로 적어서 바다 위에 남지 않는다. 지나치는 나라는 가본 것으로 치지 않는다. 여객선에서 빠져야 할 일을 더하면 `me.ferry`를 본다.
- 여객선(`liner`), 차를 싣고 가는 배(`parcels`), 내려주고 돌아가는 배(`gone`)는 모두 `guests()`라서 화물선이 기다려준다(`cleared`). 부두에서 얼마나 떨어져 댈지는 `harbors.outBy(항구, 배)`에 묻는다.
- 항구 단추는 가방을 여는 대신 항구 창을 연다(`useWork`). 창 안의 '창고 열기'만 `me.goal.inside`로 짐을 연다. 창에서 갈 곳과 배 부르기(`callBoat`)는 `showHerd`가, 보낼 물건은 `showCargo`가 그린다.

**공항.** `life.js`에서는 `airports`다. 공항(`airport`)은 `planes`가 있는 건물이고 비행기 수는 `planesIn(건물)`(0이면 공항이 아니다)이다. **항구와 같은 길을 지난다**: `label`, `sends`, `shareOut`, `town.js`의 `ship`, 건물 창의 `showHerd`와 `showCargo`. 항구인지 공항인지는 `portsBy(건물)`이 `harbors`나 `airports`를 골라주고, 타고 갈 수 있는 곳은 `peersOf(건물)`이다. 다른 것은 공항끼리 어디든 이어진다는 것뿐이다.
- **타고 가기**도 `setOff(여기, 저기)`이고 `me.ferry.air`가 참이다. 배는 `voyage`, 비행기는 `airTrip`이 옮긴다. 여객선에서 빠져야 할 일은 비행기에서도 빠진다. 비행기(`me.ferry`)의 `lane`과 간 거리 `s`를 보고 자리, 방향, 높이를 정하는 것은 `airports.place(비행기)`이고, 짐 나르는 비행기도 같은 것을 쓴다.
- **하늘길**(`airports.laneOf`)은 활주로에서 뜨는 쪽을 덜 돌고 산이 없는 쪽으로 고르고, 산은 미리 떠서 넘는다. 공항을 옮기면 `airports.clear()`로 다시 낸다.
- **활주로**는 건물이 막는 땅(`size`)보다 길다. 놓을 수 있는지는 `whyStrip`, 저절로 돌아서는 것은 `hugStrip`(돌리기를 누르면 멈춘다), 나무와 바위 치우기는 `clearFor`, 다른 건물이 활주로 위에 들어서지 못하게 막는 것은 `inWay`다. 공항은 `block: 0`이라 활주로 위로 걸어 다니고, 건물과 관제탑은 `HOME_SIZE`의 `posts`(`[옆, 크기, 앞, 걸을 때 크기]`)가 막는다. 바닥이 땅보다 높으니(`apronOf`) 세울 때는 `floorAt`을 쓴다.
- **석유**가 창고에 있으면 비행기가 두 배로 나른다(`burns`, `fuel`). 보낼 것이 없으면 태우지 않는다.
- 짐 나르는 비행기는 저장하지 않는다. 활주로는 한 번에 한 대만 쓰고(`strip`, `heldBy`. 내가 탄 비행기와 차를 실은 화물기도 센다), 내가 타고 떠날 때는 활주로가 비기를 조금 기다린다.

## 자주 하는 일

- **역 모습 추가:** `haul.js`의 `STATIONS`에 나라, `STATION_LOOKS`에 색과 지붕(`gable`, `tile`, `tower`, `dome`)을 적는다. 짐차와 기관차의 색은 `TRUCK_PAINT`, `LOCO_PAINT`에 나라 이름으로 적는다. 왼쪽으로 다니는 나라는 `LEFTIES`다.
- **항구 모습 추가:** `harbor.js`에 `'harbor 2'`처럼 단계마다 모형이 있다. 앞(+Z)이 바다이고 땅은 `QUAY`에서 끝나며 물은 `WATER`만큼 아래다. 단계를 더하면 `GROWS.harbor`(`keeps`, `ships`)와 `GROWN.harbor`, 상자가 쌓이는 `pile` 자리도 넣는다. 배의 모형은 `SHIP_MODELS`, 나라마다의 색은 짐차와 같은 `TRUCK_PAINT`다. 차를 싣는 배는 `shipHull`의 `blunt`(뭉툭한 뱃머리)로 만들고, 차가 서는 자리는 `HARBOR.car`다.
- **공항 모습과 비행기 추가:** `airport.js`에 `'airport 2'`처럼 단계마다 모형이 있다. 활주로가 +Z이고(`AIRPORT.strip`), 모형 전체는 `raised`가 땅에서 조금 띄운다. 단계를 더하면 `GROWS.airport`(`keeps`, `planes`)와 `GROWN.airport`, 숫자가 나란히 적힌 `AIRPORT`의 `carry`, `gate`, `gain`, `most`와 `PLANE_KINDS`도 늘린다. 비행기는 `PLANE_MODELS`(앞이 +Z, 색이 바뀌는 조각은 `…Paint`), 프로펠러 자리는 `PROPS_AT`, 세워둘 때 걸리지 않게 길이는 `PLANE_LONG`, 나라마다의 색은 `AIRLINES`다.

## 콘솔에서 확인하기

`const L = await life`를 먼저 한다.

- 짐말 보기: 마구간과 창고를 한 쌍씩 두 곳에 놓고 `마구간.herd = [{ kind: 'horse', breed: '제주마', look: 'bay' }]`, `마구간.sends = { [받을 마구간.no]: ['wood'] }`. 이어졌는지는 `L.packs.check(); L.packs.yardOf(마구간).peers`(길을 찾는 데 1초쯤 걸린다)
- 항구 짓지 않고 놓기: `const s = { id: 'harbor', kind: 'harbor', home: '대한민국', way: L.me.forward.clone(), up: L.me.up.clone() }; L.hugShore(s, direction(34.95, 128.1))` 뒤에 `s.shore`가 참이면 `L.homes.add({ kind: 'harbor', no: 700, up: s.up, way: s.way, home: '대한민국', mine: true, built: 1, stock: 0, part: 0, folks: [] })`. 하나 더 놓고(규슈는 34.2, 131.6) `L.harbors.check()`를 부르면 이어진다: `L.harbors.portOf(항구).peers`. 타고 가기: `L.setOff(항구, 저쪽 항구)`. 창고를 꽉 채우면 받을 자리가 없어 배가 안 떠난다(`routes`의 `why`가 `'full'`)
- 공항 짓지 않고 놓기: `L.homes.add({ kind: 'airport', no: 700, tier: 0, up, way, home: '대한민국', mine: true, built: 1, stock: 0, part: 0, folks: [] })`(활주로는 `way` 쪽). 하나 더 놓고(프랑스는 48, 2.5) `L.airports.check()`를 부르면 이어진다. 바다 위에 놓지 않게 `L.heightAt(up)`을 먼저 본다. 타고 가기: `L.setOff(공항, 저쪽 공항)`, 떠 있는 비행기: `L.airports.planes()`
