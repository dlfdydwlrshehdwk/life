// 탈것: 종류마다의 성능과 모형, 물결을 타고 흔들리기, 뒤에 남는 물거품

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
// path: 'sea'면 바다로만 간다. rank: 같은 길에서 몇 번째로 좋은지. 한 단계 아래 것이 있어야 만들 수 있다.
// speed 1초에 가는 거리, start·stop 빨라지고 멈추는 빠르기, turn 도는 빠르기, wide 땅에서 떨어져 뜨는 거리
// deck 물에서 바닥까지의 높이, stand 사람이 서는 자리(뒤쪽이 -), board 올라타거나 내릴 수 있는 거리
// calm 땅에서 이만큼(도) 멀어지면 파도가 세지고, limit 이만큼 멀어지면 더 나아가지 못한다.
// path가 'sky'면 어디로든 날아간다. wind: 바람에 밀리는 빠르기, high: 땅에서 떠 있는 높이, wide: 내려앉는 데 필요한 자리, limit: 땅에서 이만큼(도) 멀어지면 더 못 간다.
// hold 짐칸, view 탔을 때 카메라 거리, pose 타고 있을 때의 동작, trail 물거품이 생기는 자리 [옆, 뒤, 크기]
const RIDES = {
  raft: {
    path: 'sea', rank: 1, name: '뗏목', called: '뗏목을', by: '뗏목으로', speed: 3, start: 1.8, stop: 1.1, turn: 2.8, wide: 1.15, deck: 0.27, stand: -0.3, board: 4.4,
    calm: 1.6, limit: 2.2, hold: 0, view: 21, pose: 'row', trail: [0.62, 1.25, 0.2],
  },
  sail: {
    path: 'sea', rank: 2, name: '돛단배', called: '돛단배를', by: '돛단배로', speed: 6.2, start: 0.9, stop: 0.7, turn: 2, wide: 1.6, deck: 0.31, stand: -1.12, board: 5.4,
    calm: 5, limit: 6.6, hold: 20, view: 27, pose: 'steer', trail: [0.5, 1.7, 0.3],
  },
  balloon: {
    path: 'sky', rank: 1, name: '열기구', called: '열기구를', by: '열기구로', speed: 4.2, wind: 2.8, high: 8, start: 0.8, stop: 0.7, turn: 1.3, wide: 0.85, deck: 0.1, stand: 0, board: 3.6,
    calm: 3, limit: 4, hold: 0, view: 32, pose: 'fly',
  },
};

// 그 자리 바다의 높이. earth.js의 물결 셰이더와 같은 식이라 물 위에 딱 붙어 떠 있다.
function seaAt({ x, y, z }, time) {
  const t = time * EARTH_LOOK.waveSpeed;
  const crest = 0.45 * Math.sin(x * 31 + y * 12 + z * 19 + t * 1.1) + 0.33 * Math.sin(x * -22 + y * 41 + z * 13 - t * 0.9) + 0.22 * Math.sin(x * 37 - y * 29 + z * 52 + t * 1.5);
  return RADIUS - EARTH_LOOK.sea + crest * EARTH_LOOK.wave;
}

/* ---------- 모형. 사람 키가 1, 물에 닿는 높이가 원점, 앞쪽이 +Z ---------- */

// 바람을 받아 앞으로 부푼 돛. 앞뒤 두 장을 겹친다.
function cloth(kit, wide, high, [x, y, z], bulge, front, back = front) {
  const sheet = new THREE.PlaneGeometry(wide, high, 6, 10);
  const { position } = sheet.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const [a, b] = [position.getX(i) / (wide / 2), position.getY(i) / (high / 2)];
    position.setZ(i, bulge * (1 - a * a) * (1 - b * b * 0.8));
  }
  sheet.deleteAttribute('normal');
  const near = sheet.toNonIndexed();
  near.computeVertexNormals();
  kit.add(near, front, x, y, z);
  // 옆으로 뒤집은 면은 뒤를 본다.
  const far = sheet.clone().scale(-1, 1, 1).toNonIndexed();
  const flipped = far.attributes.position;
  for (let i = 0; i < flipped.count; i += 1) flipped.setZ(i, flipped.getZ(i) - 0.012);
  far.computeVertexNormals();
  kit.add(far, back, x, y, z);
}

// 돌려주는 것: 만드는 동안 하나씩 나타나는 조각들. part가 있으면 움직이는 조각이다.
const RIDE_MODELS = {
  raft(piece) {
    const woods = ['#a9763f', '#b98449', '#9c6b38'];
    for (let i = 0; i < 7; i += 1) {
      piece((kit) => {
        const long = 2.1 + 0.24 * scatter(i + 0.2);
        const log = new THREE.CylinderGeometry(0.115, 0.125, long, 8).rotateX(Math.PI / 2);
        kit.add(log, woods[i % 3], (i - 3) * 0.235, 0.12, 0);
        [-1, 1].forEach((end) => kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 8).rotateX(Math.PI / 2), '#e6c48c', (i - 3) * 0.235, 0.12, (end * long) / 2));
      });
    }
    piece((kit) => {
      [-0.72, 0.72].forEach((z) => {
        kit.box(1.72, 0.07, 0.1, 0, 0.225, z, '#8a5c34');
        for (let i = 0; i < 7; i += 1) kit.box(0.05, 0.28, 0.13, (i - 3) * 0.235, 0.02, z, '#e6d3a4');
      });
    });
    piece((kit) => {
      kit.tube(0.035, 0.05, 1.75, 0, 0.2, 0.55, '#8a5c34', 7);
      kit.beam([-0.5, 1.78, 0.56], [0.5, 1.78, 0.56], 0.05, '#8a5c34');
    });
    piece((kit) => cloth(kit, 0.94, 0.95, [0, 1.29, 0.6], 0.2, '#efe3c4', '#e2d3ac'));
  },
  sail(piece) {
    // 배 옆면은 뒤(-Z)에서 앞(+Z)까지 자른 단면들을 잇는다.
    const cuts = Array.from({ length: 11 }, (_, i) => {
      const k = i / 10;
      const half = 0.68 * (k < 0.4 ? mix(0.76, 1, ease(0, 0.4, k)) : 1 - ((k - 0.4) / 0.6) ** 2.5) + 0.015;
      return { z: -1.72 + 3.7 * k, half, top: 0.5 + 0.42 * k ** 3 + 0.2 * (1 - k) ** 2.5, mid: 0.1 + 0.4 * k ** 5, low: -0.24 + 0.86 * k ** 6 };
    });
    // 단면마다 두 점씩 이은 띠. out이면 바깥을, 아니면 안쪽을 본다.
    const strip = (kit, color, a, b, out = true) => {
      const points = [];
      [1, -1].forEach((side) => cuts.slice(1).forEach((cut, i) => {
        const at = (find, one) => { const [x, y] = find(one); return [x * side, y, one.z]; };
        const [p, q, r, s] = [at(a, cuts[i]), at(a, cut), at(b, cuts[i]), at(b, cut)];
        points.push(...((side > 0) === out ? [p, q, r, q, s, r] : [p, r, q, q, r, s]).flat());
      }));
      kit.triangles(points, color);
    };
    const [rail, wood, belly, pale] = ['#7a4d2b', '#b17b42', '#8c5b30', '#cf9f62'];
    const line = ({ half, top, mid }, k) => [half * mix(0.84, 1, k), mix(mid, top, k)];
    piece((kit) => {
      strip(kit, belly, ({ half, mid }) => [half * 0.84, mid], ({ low }) => [0, low]);
      const { z, half, mid, low } = cuts[0];
      kit.triangles([0, low, z, -half * 0.84, mid, z, half * 0.84, mid, z], belly);
    });
    piece((kit) => {
      strip(kit, wood, (cut) => line(cut, 0.55), (cut) => line(cut, 0));
      strip(kit, pale, (cut) => line(cut, 1), (cut) => line(cut, 0.55));
      const [[a, b], [c, d]] = [line(cuts[0], 0), line(cuts[0], 1)];
      const { z } = cuts[0];
      kit.triangles([-a, b, z, -c, d, z, a, b, z, a, b, z, -c, d, z, c, d, z], wood);
    });
    piece((kit) => {
      // 안쪽 벽과 널을 깐 바닥
      strip(kit, belly, ({ half, top }) => [half * 0.93, top], ({ half }) => [half * 0.9, 0.29], false);
      const boards = 6;
      for (let n = 0; n < boards; n += 1) {
        const [from, to] = [n, n + 1].map((v) => (v / boards) * 2 - 1);
        const points = cuts.slice(1).flatMap((cut, i) => {
          const old = cuts[i];
          const at = (one, k) => [one.half * 0.92 * k, 0.3, one.z];
          return [at(old, from), at(cut, from), at(old, to), at(old, to), at(cut, from), at(cut, to)].flat();
        });
        kit.triangles(points, n % 2 ? '#c08d52' : '#b4814a');
      }
      cuts.slice(1).forEach((cut, i) => [-1, 1].forEach((side) => kit.beam([side * cuts[i].half * 0.98, cuts[i].top, cuts[i].z], [side * cut.half * 0.98, cut.top, cut.z], 0.075, rail)));
      kit.beam([-cuts[0].half, cuts[0].top, cuts[0].z], [cuts[0].half, cuts[0].top, cuts[0].z], 0.075, rail);
      [2, 7].forEach((i) => kit.box(cuts[i].half * 1.86, 0.06, 0.16, 0, 0.42, cuts[i].z, rail));
      kit.beam([0, 0.2, 1.93], [0, 1.06, 2.06], 0.1, rail);
    });
    piece((kit) => {
      kit.tube(0.045, 0.075, 3, 0, 0.2, 0.36, rail, 8);
      kit.tube(0.1, 0.12, 0.14, 0, 0.28, 0.36, '#e6d3a4', 8);
      kit.beam([0, 3.02, 0.36], [0, 0.95, 1.98], 0.018, '#e6d3a4');
      [-1, 1].forEach((side) => kit.beam([0, 3.02, 0.36], [side * 0.58, 0.55, -0.75], 0.018, '#e6d3a4'));
    });
    // 다다미를 이어 붙인 돛. 테두리는 짙은 풀색
    piece((kit) => {
      const [wide, high, rows] = [1.72, 1.92, 5];
      cloth(kit, wide, high, [0, 1.12, 0.05], 0.32, (x, y) => {
        const row = ((y + high / 2) / high) * rows;
        const edge = Math.abs(x) > wide * 0.42 || row % 1 < 0.1 || row % 1 > 0.9;
        return edge ? '#6f8450' : (Math.floor(row) % 2 && '#dccd97') || '#d2c188';
      });
      for (let i = 0; i <= rows; i += 1) kit.beam([-wide / 2 - 0.05, 0.16 + (i * high) / rows, 0.05], [wide / 2 + 0.05, 0.16 + (i * high) / rows, 0.05], i % rows ? 0.025 : 0.06, '#9a7440');
    }, 'sail', [0, 0.72, 0.4]);
    piece((kit) => kit.triangles([0, 0.13, 0, 0, -0.13, 0, 0, 0, -0.62, 0, -0.13, 0, 0, 0.13, 0, 0, 0, -0.62], '#d8443a'), 'flag', [0, 3.2, 0.36]);
    piece((kit) => {
      kit.box(0.06, 0.66, 0.24, 0, -0.62, -0.13, belly);
      kit.beam([0, 0.02, -0.05], [0, 0.18, 0.72], 0.05, pale);
    }, 'rudder', [0, 0.66, -1.76]);
    // 짐칸에 실은 만큼 늘어나는 짐
    const crate = (x, z, size) => (kit) => {
      kit.box(size, size * 0.86, size, x, 0.3, z, '#c79a5b', x);
      kit.box(size * 1.04, 0.05, size * 1.04, x, 0.3 + size * 0.4, z, '#8a5c34', x);
    };
    const jar = (x, z) => (kit) => {
      kit.spun([[0.11, 0], [0.17, 0.12], [0.15, 0.25], [0.09, 0.32], [0.11, 0.35]], x, 0.3, z, '#6e4a36', 10, 8);
      kit.tube(0.1, 0.1, 0.03, x, 0.64, z, '#d9c9a0', 10);
    };
    [crate(-0.32, -0.42, 0.36), jar(0.34, -0.3), crate(0.28, 0.98, 0.32), jar(-0.26, 1), crate(0.36, -0.66, 0.26)].forEach((make) => piece(make, 'cargo'));
  },
};

/* ---------- 바다에 띄우기 ---------- */

// glow: 풍선처럼 불빛에 속이 비치는 것에 칠하는 재질
function buildFleet({ scene, mergeGeometries, paint, glow }) {
  const models = Object.fromEntries(Object.entries(RIDE_MODELS).map(([kind, make]) => {
    const object = new THREE.Group();
    object.visible = false;
    scene.add(object);
    const model = { object, pieces: [], parts: { cargo: [] }, built: 1 };
    make((shape, part, at) => {
      const kit = landmarkKit(THREE);
      shape(kit);
      const mesh = new THREE.Mesh(mergeGeometries(kit.parts), part === 'envelope' ? glow : paint);
      Object.assign(mesh, { castShadow: true, receiveShadow: true });
      if (at) mesh.position.set(...at);
      object.add(mesh);
      if (part === 'cargo') {
        mesh.visible = false;
        model.parts.cargo.push(mesh);
        return;
      }
      if (part) model.parts[part] = mesh;
      model.pieces.push(mesh);
    });
    return [kind, model];
  }));

  // 열기구의 불꽃
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 7).translate(0, 0.31, 0), new THREE.MeshBasicMaterial({ color: '#ffb03a' }));
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 6).translate(0, 0.18, 0), new THREE.MeshBasicMaterial({ color: '#fff0b0' }));
  core.scale.setScalar(1.05);
  flame.add(core);
  flame.position.set(0, 1.5, 0);
  models.balloon.object.add(flame);
  glow.emissive.set('#ff8a30');

  // 뒤에 남는 물거품. 퍼졌다가 사라진다.
  const COUNT = 60;
  const foam = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(), COUNT);
  foam.frustumCulled = false;
  foam.visible = false; // 자리를 정하기 전에는 지구 한가운데에 커다란 원으로 그려지므로 숨겨둔다.
  scene.add(foam);
  const spots = Array.from({ length: COUNT }, () => ({ left: 0, up: new THREE.Vector3(0, 1, 0), size: 0 }));
  const pose = new THREE.Object3D();
  const [side, away] = [new THREE.Vector3(), new THREE.Vector3()];
  const skyward = new THREE.Vector3(0, 1, 0);
  const basis = new THREE.Matrix4();
  const rock = new THREE.Quaternion();
  const tilt = new THREE.Euler();
  let next = 0;
  let trail = 0;
  const drip = (up, way, right, back, size) => {
    const spot = spots[next];
    spot.up.copy(up).addScaledVector(side.crossVectors(up, way), (right * BODY) / RADIUS).addScaledVector(way, (back * BODY) / RADIUS).normalize();
    Object.assign(spot, { left: 1, size });
    next = (next + 1) % COUNT;
  };

  return {
    objectOf: (kind) => models[kind].object,
    // 적은 것만 보여준다.
    show(...kinds) {
      Object.entries(models).forEach(([id, { object }]) => { object.visible = kinds.includes(id); });
    },
    // 0이면 아무것도 없고 1이면 다 만든 것
    build(kind, k) {
      models[kind].built = k;
      const { pieces } = models[kind];
      pieces.forEach((mesh, i) => {
        const size = ease(i / pieces.length, (i + 1) / pieces.length, k);
        mesh.visible = size > 0;
        mesh.scale.setScalar(Math.max(size, 0.001));
      });
    },
    // rough: 파도가 센 정도(0~1), scale: 크기, pace: 나아가는 정도(0~1), lean: 도는 쪽(-1~1), load: 짐칸이 찬 정도(0~1)
    place({ kind, up, way, clock, rough, scale, pace = 0, lean = 0, load = 0 }) {
      const { object, parts, built } = models[kind];
      object.position.copy(up).multiplyScalar(seaAt(up, clock) - scale * 0.06);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, way), up, way));
      const swing = 0.035 + 0.16 * rough;
      const heel = parts.sail ? lean * 0.16 : 0;
      object.quaternion.multiply(rock.setFromEuler(tilt.set(Math.sin(clock * (1.4 + rough)) * swing - (parts.sail ? pace * 0.035 : 0), 0, Math.sin(clock * (1.1 + rough) + 1) * swing + heel)));
      object.scale.setScalar(scale);
      if (parts.sail) {
        // 달릴수록 돛이 부풀고, 도는 쪽으로 돌아간다.
        if (built === 1) parts.sail.scale.z = 0.35 + 0.85 * pace + 0.06 * Math.sin(clock * 3.1);
        parts.sail.rotation.y = 0.22 - lean * 0.5 + 0.03 * Math.sin(clock * 1.3);
        parts.flag.rotation.y = Math.sin(clock * 5) * 0.22 + (1 - pace) * 0.7;
        parts.rudder.rotation.y = lean * 0.55;
      }
      parts.cargo.forEach((mesh, i) => { mesh.visible = built === 1 && load > i / parts.cargo.length; });
      object.updateMatrixWorld();
    },
    // 하늘에 뜬 것. high: 지구 중심에서 바구니 바닥까지, fire: 불을 세게 피우는 정도(0~1), wind: 바람 방향, night: 밤이면 1
    float({ kind, up, way, high, clock, scale, pace = 0, fire = 0, wind, night }) {
      const { object, parts, built } = models[kind];
      object.position.copy(up).multiplyScalar(high + (fire ? Math.sin(clock * 1.3) * scale * 0.09 : 0));
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, way), up, way));
      // 나아갈 때 바구니가 조금 뒤처진다.
      object.quaternion.multiply(rock.setFromEuler(tilt.set(Math.sin(clock * 1.1) * 0.02 + pace * 0.07, 0, Math.sin(clock * 0.9 + 1) * 0.02)));
      object.scale.setScalar(scale);
      parts.flag.rotation.y = Math.atan2(side.dot(wind), way.dot(wind)) + Math.PI + Math.sin(clock * 5) * 0.2;
      flame.visible = built === 1 && fire > 0;
      flame.scale.set(1, (0.45 + 0.75 * fire) * (1 + 0.18 * Math.sin(clock * 23) + 0.1 * Math.sin(clock * 37)), 1);
      glow.emissiveIntensity = night * (0.15 + 0.5 * fire) * (built === 1 && fire > 0 ? 1 + 0.08 * Math.sin(clock * 19) : 0);
      object.updateMatrixWorld();
    },
    splash(up, way) {
      for (let i = 0; i < 9; i += 1) drip(up, way, Math.cos(i * 0.7) * 1.2, Math.sin(i * 0.7) * 1.3, 0.34);
    },
    // light: 낮이면 1, 밤이면 0
    wake(kind, up, way, moved, seconds, clock, light) {
      foam.material.color.setRGB(mix(0.09, 0.9, light), mix(0.15, 0.97, light), mix(0.32, 1, light));
      trail += moved / BODY;
      if (kind && trail > 0.42) {
        trail = 0;
        away.copy(way);
        const [wide, back, size] = RIDES[kind].trail;
        [-1, 1].forEach((hand) => drip(up, away, hand * wide, -back, size + 0.14 * scatter(clock * 9 + hand)));
      }
      spots.forEach((spot, i) => {
        spot.left = Math.max(spot.left - seconds / 2.2, 0);
        const size = spot.size * BODY * (0.6 + 1.3 * (1 - spot.left)) * ease(0, 0.55, spot.left);
        pose.position.copy(spot.up).multiplyScalar(seaAt(spot.up, clock) + BODY * 0.05);
        pose.quaternion.setFromUnitVectors(skyward, spot.up);
        pose.scale.setScalar(size);
        pose.updateMatrix();
        foam.setMatrixAt(i, pose.matrix);
      });
      foam.instanceMatrix.needsUpdate = true;
      foam.visible = spots.some(({ left }) => left > 0);
    },
    clear() {
      spots.forEach((spot) => { spot.left = 0; });
      foam.visible = false;
    },
  };
}
