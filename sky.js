// 하늘길: 계절 따라 바뀌는 바람, 열기구 모형, 바람결

// 여기 숫자를 바꾸면 느낌이 달라진다.
const WIND_LOOK = {
  winter: 135, // 한겨울에 바람이 불어가는 쪽. 북쪽이 0, 동쪽이 90. 겨울에는 북서풍이 남동쪽으로 분다.
  sway: 16, // 바람 방향이 이만큼(도) 이리저리 흔들린다.
  streaks: 34, // 바람결 줄 수
};
const WIND_NAMES = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
const turnName = (degrees) => WIND_NAMES[((Math.round(degrees / 45) % 8) + 8) % 8];

// months: 시작하고 지난 달 수 → { toward 불어가는 각도, name 바람 이름, to 불어가는 쪽 이름 }
// 한 해에 한 바퀴 돈다: 겨울 북서풍 → 봄 남서풍 → 여름 남동풍 → 가을 북동풍
function windAt(months) {
  const month = (LIFE.startMonth + months) % 12;
  const toward = WIND_LOOK.winter - (360 * (month - 0.5)) / 12 + WIND_LOOK.sway * Math.sin(months * 2.3);
  return { toward, name: `${turnName(toward + 180)}풍`, to: `${turnName(toward)}쪽` };
}
// 그 자리에서 바람이 불어가는 방향(길이 1)
function windWay(out, up, { toward }) {
  const angle = THREE.MathUtils.degToRad(toward);
  const [north, flat] = [-up.y, Math.sqrt(1 - up.y * up.y) || 1];
  // 동쪽은 (0,1,0)×up, 북쪽은 up과 직각이면서 북극을 향한다.
  const [ex, ez] = [up.z / flat, -up.x / flat];
  const [nx, ny, nz] = [(north * up.x) / flat, flat, (north * up.z) / flat];
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  return out.set(ex * s + nx * c, ny * c, ez * s + nz * c).normalize();
}

/* ---------- 모형. 사람 키가 1, 바구니 바닥이 원점, 앞쪽이 +Z ---------- */

RIDE_MODELS.balloon = (piece) => {
  const [wicker, dark, rope] = ['#b98a4c', '#8a5c34', '#e6d3a4'];
  const half = 0.5;
  piece((kit) => {
    kit.box(half * 2, 0.1, half * 2, 0, 0, 0, dark);
    // 엮은 바구니: 층마다 색을 엇갈린다.
    for (let row = 0; row < 4; row += 1) {
      [[0, half, 0], [0, -half, 0], [half, 0, Math.PI / 2], [-half, 0, Math.PI / 2]].forEach(([x, z, turn], side) => {
        for (let i = 0; i < 5; i += 1) kit.box(0.2, 0.105, 0.07, turn ? x : (i - 2) * 0.2, 0.08 + row * 0.1, turn ? (i - 2) * 0.2 : z, (row + i + side) % 2 ? wicker : '#cda063', turn);
      });
    }
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
      kit.box(0.1, 0.56, 0.1, x * half, 0, z * half, dark);
      // 모래주머니
      kit.ball(0.1, x * (half + 0.08), 0.24, z * 0.2, '#d9c9a0', 7);
    });
    [[0, half], [0, -half]].forEach(([x, z]) => kit.beam([x - half, 0.53, z], [x + half, 0.53, z], 0.1, dark));
    [half, -half].forEach((x) => kit.beam([x, 0.53, -half], [x, 0.53, half], 0.1, dark));
  });
  piece((kit) => {
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => kit.beam([x * half, 0.5, z * half], [x * 0.46, 1.9, z * 0.46], 0.035, rope));
    // 불을 피우는 화로
    kit.tube(0.15, 0.1, 0.14, 0, 1.4, 0, '#5d6066', 9);
    [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([x, z]) => kit.beam([x * 0.48, 1.36, z * 0.48], [x * 0.1, 1.44, z * 0.1], 0.03, '#5d6066'));
  });
  // 비단을 이어 붙인 풍선
  piece((kit) => {
    const silks = ['#d8443a', '#f0c65c', '#d8443a', '#f3ead2'];
    const gore = (x, y, z) => {
      if (y > 1.2 && y < 1.5) return '#7d2a26';
      return silks[Math.floor(((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * 16) % 4];
    };
    kit.spun([[0.62, 0], [0.98, 0.42], [1.55, 1.2], [1.78, 2.1], [1.52, 3.05], [0.86, 3.68], [0.001, 3.88]], 0, 0, 0, gore, 32, 16);
    kit.tube(0.64, 0.62, 0.16, 0, -0.08, 0, '#7d2a26', 32);
    kit.tube(0.16, 0.2, 0.08, 0, 3.84, 0, '#f0c65c', 10);
  }, 'envelope', [0, 1.92, 0]);
  piece((kit) => kit.triangles([0, 0.14, 0, 0, -0.14, 0, 0, 0, -0.8, 0, -0.14, 0, 0, 0.14, 0, 0, 0, -0.8], '#f0c65c'), 'flag', [0, 5.95, 0]);
};

/* ---------- 바람결: 열기구 둘레를 스쳐 가는 흰 줄 ---------- */

function buildGusts(scene) {
  const { streaks } = WIND_LOOK;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false }), streaks);
  Object.assign(mesh, { frustumCulled: false, visible: false });
  scene.add(mesh);
  const list = Array.from({ length: streaks }, (_, i) => ({ life: scatter(i + 0.5), seed: i }));
  const [side, matrix, size, spot] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
  let shown = 0;
  return {
    // at: 열기구 자리, up: 위쪽, way: 바람 방향, on: 보일지, light: 낮이면 1
    update({ at, up, way, on, light, seconds }) {
      shown += ((on ? 1 : 0) - shown) * follow(3, seconds);
      mesh.visible = shown > 0.02;
      if (!mesh.visible) return;
      mesh.material.opacity = 0.5 * shown;
      mesh.material.color.setRGB(mix(0.35, 1, light), mix(0.42, 1, light), mix(0.6, 1, light));
      side.crossVectors(up, way);
      list.forEach((streak, i) => {
        streak.life += seconds * (0.42 + 0.2 * scatter(i + 0.2));
        if (streak.life > 1) Object.assign(streak, { life: streak.life % 1, seed: streak.seed + streaks });
        const { life: k, seed } = streak;
        const far = (k - 0.5) * 22;
        spot.copy(at).addScaledVector(way, far * BODY)
          .addScaledVector(side, (scatter(seed + 0.1) - 0.5) * 26 * BODY)
          .addScaledVector(up, (scatter(seed + 0.7) * 11 - 4) * BODY);
        const long = Math.sin(k * Math.PI);
        matrix.makeBasis(side, up, way).scale(size.set(long * BODY, long * BODY, (0.4 + 2.6 * long) * BODY)).setPosition(spot);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
