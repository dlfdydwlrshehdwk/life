// 명소 안으로 걸어 들어가기: 계단을 오르고, 기단 위를 거닐고, 탑의 다리 밑을 지난다.
// 모형을 위에서 내려다보며 작은 칸으로 나눠 칸마다 발 디딜 높이를 잰다. 바깥에서 걸어서 닿는 칸만 갈 수 있고, 벽과 지붕과 너무 높은 턱은 막힌다.

const HALLS = {
  cell: 0.2, // 한 칸의 너비(키)
  step: 0.62, // 한 걸음에 오르내리는 턱
  head: 1.15, // 머리 위로 비어 있어야 하는 높이
  steep: 0.5, // 면이 이보다 누워 있어야 바닥이나 천장으로 친다(1이면 평평하다). 더 서 있으면 벽이다.
  ride: 0.5, // 말이나 자동차는 이 높이까지만 오른다.
};

// 모형 하나를 재서 { half 가운데에서 끝까지 몇 칸인지, wide 한 줄의 칸 수, high 칸마다 디딜 높이(막힌 칸은 NaN) }을 준다. reach: 모형의 반지름, tall: 이보다 높이 있는 면은 보지 않는다, most: 이보다 높은 데에는 올라서지 않는다.
function treadsOf(geometry, reach, tall, most = Infinity) {
  const { cell, step, head, steep } = HALLS;
  const half = Math.ceil((reach + 0.8) / cell);
  const wide = half * 2 + 1;
  const many = wide * wide;
  const [floors, tops, walls] = [0, 1, 2].map(() => Array.from({ length: many }, () => null)); // 칸마다 바닥의 높이들, 천장의 높이들, 벽이 차지한 높이들(아래, 위, 아래, 위 …)
  const add = (list, at, ...values) => (list[at] ||= []).push(...values);
  const { array } = geometry.attributes.position;
  const tints = geometry.attributes.color.array;
  const lake = new THREE.Color(LAKE);
  // 댐에 고인 물인지(grand.js). 물빛은 조금씩 다르다.
  const watery = (i) => Math.abs(tints[i] - lake.r) + Math.abs(tints[i + 1] - lake.g) + Math.abs(tints[i + 2] - lake.b) < 0.09;
  // 지금 보는 면이 걸친 칸들과, 칸마다 가장 낮은 데와 가장 높은 데
  const [mark, low, top] = [new Int32Array(many).fill(-1), new Float32Array(many), new Float32Array(many)];
  const cells = [];
  for (let i = 0; i < array.length; i += 9) {
    const [ax, ay, az] = [array[i], array[i + 1], array[i + 2]];
    const [ux, uy, uz] = [array[i + 3] - ax, array[i + 4] - ay, array[i + 5] - az];
    const [vx, vy, vz] = [array[i + 6] - ax, array[i + 7] - ay, array[i + 8] - az];
    if (ay + Math.min(uy, vy, 0) > tall || ay + Math.max(uy, vy, 0) < 0.01) continue;
    const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const area = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (area < 1e-7) continue;
    // 면 위에 촘촘히 점을 찍어 어느 칸에 걸치는지 본다.
    const long = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2));
    const n = Math.max(Math.ceil(long / (cell * 0.6)), 1);
    cells.length = 0;
    for (let p = 0; p <= n; p += 1) for (let q = 0; q <= n - p; q += 1) {
      const col = Math.round((ax + (ux * p + vx * q) / n) / cell) + half;
      const row = Math.round((az + (uz * p + vz * q) / n) / cell) + half;
      if (col < 0 || row < 0 || col >= wide || row >= wide) continue;
      const y = ay + (uy * p + vy * q) / n;
      const at = row * wide + col;
      if (mark[at] !== i) {
        mark[at] = i;
        low[at] = y;
        top[at] = y;
        cells.push(at);
      } else if (y < low[at]) low[at] = y;
      else if (y > top[at]) top[at] = y;
    }
    const lies = ny / area;
    for (let k = 0; k < cells.length; k += 1) {
      const at = cells[k];
      if (lies > 0.99 && watery(i)) add(walls, at, low[at] - 1.5, top[at] + 0.7); // 물에는 들어가지 못한다.
      else if (Math.abs(lies) < steep) add(walls, at, low[at], top[at]);
      else add(lies > 0 ? floors : tops, at, (low[at] + top[at]) / 2);
    }
  }
  const around = [-1, 1, -wide, wide];
  const walled = (at, y) => {
    const list = walls[at];
    if (list) for (let i = 0; i < list.length; i += 2) if (list[i + 1] > y + step && list[i] < y + head) return true;
    return false;
  };
  const over = (list, y) => Boolean(list) && list.some((other) => other > y + 0.02 && other < y + head); // 머리 위에 무엇이 있는지
  const stands = (at, y) => !over(floors[at], y) && !over(tops[at], y) && !walled(at, y) && around.every((side) => !walled(at + side, y));
  // 바깥의 땅에서 시작해서 걸어서 닿는 칸을 넓혀간다.
  const high = new Float32Array(many).fill(NaN);
  const next = [];
  const onEdge = (at) => at < wide || at >= wide * (wide - 1) || at % wide === 0 || at % wide === wide - 1;
  for (let at = 0; at < high.length; at += 1) {
    if (!onEdge(at)) continue;
    high[at] = 0;
    next.push(at);
  }
  for (let i = 0; i < next.length; i += 1) {
    around.forEach((side) => {
      const at = next[i] + side;
      if (at < 0 || at >= high.length || onEdge(at) || !Number.isNaN(high[at])) return;
      const from = high[next[i]];
      let y = -1;
      [0, ...(floors[at] || [])].forEach((each) => { if (each > y && each <= most && Math.abs(each - from) <= step && stands(at, each)) y = each; });
      if (y < 0) return;
      high[at] = y;
      next.push(at);
    });
  }
  return { half, wide, high };
}

// 지금 서 있는 명소들. 돌려주는 at(자리)는 { item 명소, high 발 디딜 높이(키), shut 막혔는지, floor 지구 중심에서 바닥까지 }를, 명소의 터 밖이면 null을 준다.
function buildHalls({ homes, heightAt }) {
  const maps = {};
  const off = new THREE.Vector3();
  const side = new THREE.Vector3();
  const found = { item: null, high: 0, shut: false, floor: 0 };
  let [counted, list] = [-1, []];
  const mapOf = (item) => {
    const look = lookOf(item);
    maps[look] ||= treadsOf(homes.shapeBy(item), HOME_SIZE[item.kind].size * 1.05, HOME_SIZE[item.kind].hall, shapeOf(item).tread);
    return maps[look];
  };
  const listNow = () => {
    if (counted === homes.news()) return list;
    counted = homes.news();
    list = homes.list.filter(({ kind, mine, relic, built }) => HOME_SIZE[kind].hall && (mine || relic) && built === 1);
    return list;
  };
  return {
    list: listNow,
    near: (up) => listNow().some((item) => item.up.distanceTo(up) * RADIUS < (HOME_SIZE[item.kind].size + PATHS.ahead) * BODY), // 곁에 명소가 있는지
    at(up) {
      for (const item of listNow()) {
        off.subVectors(up, item.up).multiplyScalar(RADIUS / BODY);
        const { half, wide, high } = off.lengthSq() < (HOME_SIZE[item.kind].size * 1.6) ** 2 ? mapOf(item) : { half: 0 };
        if (!half) continue;
        side.crossVectors(item.up, item.way).normalize();
        const [col, row] = [Math.round(off.dot(side) / HALLS.cell) + half, Math.round(off.dot(item.way) / HALLS.cell) + half];
        if (col < 0 || row < 0 || col >= wide || row >= wide) continue;
        const y = high[row * wide + col];
        const shut = Number.isNaN(y);
        return Object.assign(found, { item, high: shut ? 0 : y, shut, floor: heightAt(item.up) + (shut ? 0 : y) * BODY });
      }
      return null;
    },
  };
}
