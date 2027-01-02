// 걸어갈 길 찾기: 곧장 가다가 건물이나 바위, 바다에 막히면 돌아가는 길을 찾는다. 막힌 것이 없으면 아무것도 하지 않는다.

// 길이는 사람 키의 몇 배
const PATHS = {
  cell: 0.45, // 땅을 이만한 칸으로 나눠서 찾는다.
  room: 0.2, // 막는 것에서 이만큼 떨어져서 걷는다.
  ahead: 12, // 곧장 갈 수 있는지 이만큼 앞까지 본다.
  far: 34, // 한 번에 이만큼 앞까지 찾는다. 더 먼 곳은 가면서 다시 찾는다.
  most: 9000, // 살피는 칸 수의 끝
  again: 0.4, // 앞이 막혔는지 다시 보는 간격(초)
};

// cell, room, far, most: PATHS의 값 대신 쓸 것(길을 놓을 때처럼 먼 데까지 찾을 때), wander: 곧은 길에서 얼마나 멀리까지 돌아가 볼지
// fine(자리): 벽이 얇은 명소 가까이라서 촘촘히 살펴야 하는지(없어도 된다), rise(자리): 거기서 발 디딜 높이(키), step: 한 번에 넘을 수 있는 턱, dry(자리): 바다나 못 오르는 비탈이 아닌지, walls(자리, 거리, 살피기): 그 둘레에서 길을 막는 것들을 (자리, 반지름)으로 하나씩 준다.
function buildPaths({ radius, dry, walls, fine = () => false, rise = () => 0, step = Infinity, cell = PATHS.cell, room = PATHS.room, far: most = PATHS.far, most: cells = PATHS.most, wander = 12 }) {
  const SPAN = radius / BODY;
  const [side, fore, spot] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const origin = new THREE.Vector3();
  let grain = 0.5; // 곧은 길을 이만한 간격으로 살핀다.
  // origin 둘레를 평평하게 보고 (x, z)로 적는다.
  function lay(up) {
    origin.copy(up);
    side.set(0, 1, 0).cross(up).normalize();
    fore.crossVectors(up, side);
    grain = fine(up) ? 0.2 : 0.5;
  }
  const at = (x, z, out = spot) => out.copy(origin).addScaledVector(side, x / SPAN).addScaledVector(fore, z / SPAN).normalize();
  const flat = (up) => {
    const tall = up.dot(origin) / SPAN;
    return [up.dot(side) / tall, up.dot(fore) / tall];
  };
  // origin 둘레에서 길을 막는 것들 [x, z, 반지름]
  let around = [];
  const SEEN = 18; // walls가 한 번에 볼 수 있는 거리
  function gather(half) {
    around = [];
    const known = new Set();
    const steps = Math.ceil(Math.max(half - SEEN, 0) / (SEEN * 1.3));
    for (let i = -steps; i <= steps; i += 1) for (let j = -steps; j <= steps; j += 1) {
      walls(at(i * SEEN * 1.3, j * SEEN * 1.3, new THREE.Vector3()), SEEN * BODY, (up, size) => {
        if (known.has(up)) return;
        known.add(up);
        around.push([...flat(up), size / BODY + room]);
      });
    }
  }
  // (ax, az)에서 (bx, bz)까지 곧장 걸을 수 있는지
  function straight(ax, az, bx, bz) {
    const [dx, dz] = [bx - ax, bz - az];
    const long = Math.hypot(dx, dz);
    if (!long) return true;
    const hit = around.some(([x, z, size]) => {
      const k = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / long ** 2, 0), 1);
      const [px, pz] = [x - ax - dx * k, z - az - dz * k];
      return px * px + pz * pz < size * size && (k > 0 || (x - ax) * dx + (z - az) * dz > 0); // 벌써 붙어 있어도 멀어지는 쪽이면 괜찮다.
    });
    if (hit) return false;
    return open(ax, az, dx, dz, Math.ceil(long / grain));
  }

  // (x, z)에서 (dx, dz)만큼 가는 동안 n번 살펴서 막힌 데나 너무 높은 턱이 없는지
  function open(x, z, dx, dz, n) {
    let high = grain < 0.5 ? rise(at(x, z)) : 0;
    for (let i = 1; i <= n; i += 1) {
      const spot = at(x + (dx * i) / n, z + (dz * i) / n);
      if (!dry(spot)) return false;
      if (grain === 0.5) continue;
      const next = rise(spot);
      if (Math.abs(next - high) > step) return false;
      high = next;
    }
    return true;
  }

  return {
    // from에서 to 쪽으로 곧장 갈 수 있는지. reach: to에 이만큼 가까워지면 닿은 것이다.
    clear(from, to, reach) {
      lay(from);
      const [x, z] = flat(to);
      const long = Math.hypot(x, z);
      const k = Math.min(Math.max(long - reach, 0), PATHS.ahead) / (long || 1);
      gather(SEEN);
      return straight(0, 0, x * k, z * k);
    },
    // 돌아가는 길: 지나갈 자리들. 끝까지 못 가면 가장 가까이 갈 수 있는 데까지. 나아갈 데가 없으면 빈 목록
    find(from, to, reach) {
      lay(from);
      let [x, z] = flat(to);
      const long = Math.hypot(x, z);
      const cut = Math.min(most / (long || 1), 1);
      [x, z] = [x * cut, z * cut];
      const close = cut < 1 ? 3 : Math.max(reach, cell * 0.8);
      const half = Math.ceil((Math.min(long, most) + wander) / cell);
      const wide = half * 2 + 1;
      const [cost, back, state] = [new Float32Array(wide * wide).fill(Infinity), new Int32Array(wide * wide).fill(-1), new Uint8Array(wide * wide)]; // state: 1 설 수 있다, 2 막혔다, 3 다 살폈다
      const xOf = (n) => (n % wide - half) * cell;
      const zOf = (n) => (Math.floor(n / wide) - half) * cell;
      const leftOf = (n) => Math.hypot(xOf(n) - x, zOf(n) - z);
      // 앞으로 살필 칸: 지금까지 온 길과 남은 거리를 더한 값이 작은 것부터(이진 힙)
      const heap = [];
      const push = (n, worth) => {
        let i = heap.push([worth, n]) - 1;
        while (i && heap[(i - 1) >> 1][0] > heap[i][0]) {
          const up = (i - 1) >> 1;
          [heap[i], heap[up]] = [heap[up], heap[i]];
          i = up;
        }
      };
      const pop = () => {
        const [, first] = heap[0];
        const last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          for (let i = 0; ;) {
            const [a, b] = [i * 2 + 1, i * 2 + 2];
            const least = [a, b].reduce((best, k) => (k < heap.length && heap[k][0] < heap[best][0] ? k : best), i);
            if (least === i) break;
            [heap[i], heap[least]] = [heap[least], heap[i]];
            i = least;
          }
        }
        return first;
      };
      // 막는 것이 차지한 칸을 먼저 칠해 둔다.
      gather(half * cell);
      around.forEach(([a, b, size]) => {
        const [i, j, r] = [a / cell + half, b / cell + half, size / cell];
        for (let q = Math.max(Math.ceil(j - r), 0); q <= Math.min(j + r, wide - 1); q += 1) for (let p = Math.max(Math.ceil(i - r), 0); p <= Math.min(i + r, wide - 1); p += 1) if ((p - i) ** 2 + (q - j) ** 2 < r * r) state[q * wide + p] = 2;
      });
      const start = half * wide + half;
      cost[start] = 0;
      state[start] = 1;
      push(start, leftOf(start));
      let [best, seen] = [start, 0];
      while (heap.length && seen < cells) {
        const now = pop();
        if (state[now] === 3) continue;
        state[now] = 3;
        seen += 1;
        if (leftOf(now) < leftOf(best) - 0.01) best = now;
        if (leftOf(now) <= close) break;
        const [i, j] = [now % wide, Math.floor(now / wide)];
        for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) {
          if ((!a && !b) || i + a < 0 || i + a >= wide || j + b < 0 || j + b >= wide) continue;
          const next = now + a + b * wide;
          if (state[next] > 1) continue;
          if (!state[next]) state[next] = dry(at(xOf(next), zOf(next))) ? 1 : 2;
          if (state[next] === 2) continue;
          const far = cost[now] + (a && b ? 1.4142 : 1) * cell;
          if (far >= cost[next]) continue;
          if (grain < cell && !open(xOf(now), zOf(now), a * cell, b * cell, a && b ? 3 : 2)) continue;
          cost[next] = far;
          back[next] = now;
          push(next, far + leftOf(next));
        }
      }
      if (best === start || leftOf(best) > leftOf(start) - 0.4) return [];
      const line = [];
      for (let n = best; n >= 0; n = back[n]) line.unshift([xOf(n), zOf(n)]);
      // 꺾을 필요가 없는 데는 곧게 편다.
      const path = [];
      for (let i = 0; i < line.length - 1;) {
        let next = line.length - 1;
        while (next > i + 1 && !straight(...line[i], ...line[next])) next = next - i > 8 ? i + Math.ceil((next - i) * 0.7) : next - 1;
        path.push(at(...line[next], new THREE.Vector3()));
        i = next;
      }
      return path;
    },
  };
}
