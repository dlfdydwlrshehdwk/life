# 길과 버스

길 깔기와 넓히기, 차도의 모양, 버스와 출퇴근을 고칠 때 읽는다.

## 알아둘 것

**길.** `roads.list`에 `{ no, kind, points 지나는 자리들, groups }`로 있고 `game.roads`가 아니라 저장의 `roads`에 들어간다. `kind`는 `WAYS`의 이름(`'path'` 도보길, `'street'` 차도, `'avenue'` 4차선, `'boulevard'` 8차선, `'rail'` 기찻길)이고 너비, 빠르기, 휘는 정도가 거기에 있다. `WAYS`의 `id`는 `RECIPES`의 이름이고, 거꾸로 `RECIPES`의 `lay`가 `kind`다. 이어졌는지는 갈래(`NETS`)마다 따로 센다: `walk`(도보길과 차도), `street`(차도 셋 모두), `avenue`(4차선부터), `boulevard`, `rail`. 차도인지는 `kind === 'street'`가 아니라 `WAYS[kind].lanes`로 묻는다. 이어진 길은 `groups[갈래]` 번호가 같고, 터널은 어느 갈래든 잇는다. `roads.near(자리, 거리, 고르기)`가 가장 가까운 토막(거리는 `(way) => 거리`로 줘도 된다), `roads.under(자리)`가 밟고 선 길의 종류, `roads.linked(건물, 건물, 갈래)`가 길로 이어졌는지, `roads.route(자리, 자리)`가 따라갈 자리들이다. 차도는 도보길 위에 겹쳐 깔 수 있고 걷어내면 도보길이 다시 나온다. 방향키로 걸으며 깔 때는 `headTo`가 `turn`만큼씩만 꺾어서 내 뒤를 부드럽게 따라오고, 길 가장자리가 비탈이나 바다에 걸치면(`onEdge`) 멈춘다. `roads.cut(길, 몇 번째 토막)`은 토막 하나를 걷어내고, 양쪽에 남은 길은 `no`가 같은 두 길이 된다. 그래서 길 기록은 그 번호의 길이 하나도 없을 때만 지운다(`forget`). 까는 중이면 `me.pave`, 걷어내는 중이면 `me.pave.lift`도 참이다. 어느 쪽이든 `me.pave.kind`의 길만 다룬다. 이때는 누르는 것이 모두 걸어가기가 되고 `findTarget`은 아무것도 고르지 않는다. 그만둘 때는 `stopPlan`이 같이 끝낸다. 되감기에서는 `roads.reveal`로 그때까지 깐 길만 보여준다. 앞쪽을 걷어내고 남은 길에는 없어진 토막 수가 `cut`에 있다.

**길을 이어 깔기.** 까는 동안 땅을 누르면 `layTo(자리)`가 `laying.courseTo(종류, pen, 자리)`에 어떻게 깔지 묻고 그대로 걸으며 깐다(`goal.set`이 참이면 `wayTo`가 길을 다시 찾지 않는다). `courseTo`는 깔 자리들 `steps`, 이어 깔 자리 `from`, 먼저 걷어낼 토막 `drop`을 준다. 깔 데가 막혔으면 `{ blocked: true }`, 그냥 걸을 것이면 `null`이다. 모양은 **누른 데까지 곧게, 꺾이는 모서리만 둥글게**다(도는 크기는 `LAYING.bend`). 처음 자리는 깔던 끝, 가까운 끊긴 끝, 길 옆구리 차례로 고르고, 옆구리에서는 직각으로 갈라져 나온다. 누른 곳 가까이에 다른 길의 끝이나 옆이 있으면 거기에 붙는다. 마우스를 올리면 `foresee`가 `roads.sketch`로 반투명하게 미리 보여준다. 저장하는 것은 여전히 지나는 자리 `points`뿐이고 **예쁘게 다듬는 것은 그릴 때마다 한다**: `paving.lineOf(길)`이 양 끝에서 무엇과 만나는지(`road.joints`: `{ road, end }`면 끝과 끝, `{ side }`면 갈림길, `null`이면 끊긴 끝)를 보고 `road.line`을 만든다. 그래서 조금 어긋나게 깐 길도 이어져 보인다. 차가 달리는 자리는 `points`가 아니라 `lineOf`로 읽는다. 길이 달라지면 `wear`로 적어두고 `roads.update`가 한 장면에 한 번만 다시 그린다. 여러 길을 한꺼번에 더할 때는 `add(길, true)` 뒤에 `settle()`을 한 번 부른다. 넓은 길은 옆으로는 너비만큼 멀리 닿지만 끝에서 앞으로는 바로 붙었을 때만 이어진 것으로 친다(`besides`).

**차도의 모양.** 차도는 납작한 세 층이다: 가장자리 돌, 그 위의 아스팔트, 그 위의 줄(`LAYER`). 길마다 끝까지 그대로 그려서 겹치고, 겹친 데의 돌은 위의 아스팔트에 덮인다. 그래서 만나는 데를 도려내지 않는다. 도시의 차도에는 돌 바깥으로 한 층(`LAYER.walk`)이 더 있다: 보도(`walkOf`, 너비는 `PAVING.walk`)이고 색은 `streets.js`의 `sidewalkOf(나라)`가 정한다. 그래서 가게는 `setbackOf`만큼 물러서 선다. 모서리는 `streetOf`의 `edgeOf`가 두 길의 가장자리에서 떨어진 거리만 보고 정하므로 어느 길에서 셈해도 같은 모양이다. 만나는 데는 `meetsOf`가 준다(`mouth` 갈림길로 나가는 쪽, `gate` 지나가는 쪽, `cross` 네거리). 땅의 높이는 한쪽에서 `partsOf(너비)`번 재고 아스팔트 칸도 거기에 맞춘다. 덜 재면 비탈에서 풀이 뚫고 나온다.

**길 넓히기.** 넓은 길을 좁은 차도 위에 깔면 `roads.absorb(앞자리, 자리, 종류)`가 덮인 토막을 걷고 재료를 돌려준다. 넓은 길을 까는 중에 좁은 차도 위에 서면 `#lift` 단추가 '이 길 넓히기'가 되고, `widenHere`가 이어진 같은 종류의 길(`roads.chain`)을 `roads.widen`으로 바꾼다. 길가의 건물은 `standBack`이 뒤로 물리고 `shift` 기록을 남긴다. 물릴 데가 없으면 거기까지만 넓힌다. 되돌리기(`undoPave`)는 시작할 때 적어둔 `before`로 길을 되살린다(물린 건물은 그대로 둔다).

**버스와 출퇴근.** `life.js`에서는 `transit`이라고 부르고 `town`에는 `bus`로 넘긴다. 정류장(`stop`)은 차고처럼 `tab: 'road'`이고 이웃을 부르지 않는다. 차도로 이어진 정류장들이 한 노선(`lineOf(정류장)`, `linesNow()`: `{ stops 도는 차례, buses, running }`)이고, 버스 수는 정류장의 `tier`에서 나온다(`busesIn`). 버스는 이어진 정류장 가운데 한 곳에만 들인다(`growthOf`). 노선이 바뀌면 `transit.news()`가 바뀐다. 집에서 일터까지 타고 갈 수 있는지는 `transit.trip(집, 일터)`(`{ line, from, to }`, 없으면 `null`), 이웃이 버스로 다니는지는 `town.rideOf(이웃)`, 걸어서든 버스로든 다닐 수 있는지는 `town.commutes(집, 일터)`다. 그래서 일손을 정하거나 이웃을 들일 때 `TOWN.near`로 바로 재지 않고 `commutes`를 쓴다. 이웃이 기다리고 타고 내리는 모습은 `town.js`의 `stir`에 있고, 타고 있으면 `walk.aboard`가 그 버스다. 버스가 어디를 달리는지, 누가 탔는지는 저장하지 않는다. 짐차와 버스는 `buildCars`의 `roll`로 움직이고 서로를 `others`로 넘겨받아 앞차와 떨어져 선다. 차로의 자리는 `HAUL.lanes`에 있고, 차마다 좋아하는 차로가 `row`, 가려는 차로가 `aim`, 지금 자리가 `lane`이다. 멈추기 전에는 길가 차로로 나온다. 옆에 차가 있으면 차로를 바꾸지 않고(`held`), 돌아설 때는 오는 차를 먼저 보낸다(`crowded`).

## 자주 하는 일

- **길 종류 추가:** `roads.js`의 `WAYS`에 값과 그리는 모양, 이어지는 갈래는 `NETS`, `RECIPES`에 `lay`와 `tab: 'road'`, `life.js`의 `LAY_WORDS`(처음 한 번 나오는 설명), `story.js`의 길 기록 글을 같이 넣는다. `needs`는 `span` 토막마다 드는 양이다(도보길과 기찻길은 네 토막, 차도는 두 토막). 걷어내면 그만큼 돌려받는다. 눌러서 깔 때 도는 크기는 `LAYING.bend`에 적는다. 차도이면 `WAYS`에 `lanes`, `haul`, `pace`, `meets`(이어 붙일 수 있는 같거나 더 넓은 길), `TAR_LOOKS`에 모습, `HAUL.lanes`에 차로의 자리도 적는다.
- **정류장과 버스 모습 추가:** `bus.js`의 `STOP_LOOKS`에 정류장, `BUSES`에 버스의 모양(`shape`: `box`, `nose`, `double`, `van`, `tuktuk`)과 색, `STYLE_NAMES.stop`에 부르는 이름을 적는다. 정류장은 차도 쪽이 +Z이고 이웃이 그 앞에 서서 기다리니 앞을 비워둔다.

## 콘솔에서 확인하기

`const L = await life`를 먼저 한다.

- 길 깔지 않고 놓기: `L.roads.add({ no: 800, kind: 'street', points: [자리들, 0.76키 간격] })`. 넓은 길은 `kind: 'avenue'`나 `'boulevard'`. 끝이 무엇과 이어졌는지는 `L.roads.openAt(길, 0)`을 부른 다음 `길.joints`. 이어졌는지는 `L.freight.check()`를 부른 다음 `L.freight.yardOf(차고)`, `L.freight.linesNow()`. 차고끼리 보내기(둘 다 곁에 창고가 있어야 한다): `차고.sends = { [받을 차고.no]: ['wood'] }; L.town.grow(L.game.months)`. 역에 기관차나 정류장에 버스 들이기: `L.homes.grown(역, 1)`. 버스 노선은 `L.transit.linesNow()`, 누가 버스로 다니는지는 `L.town.mates().filter(L.town.rideOf)`
