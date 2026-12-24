// 뗏목: 모형, 물결을 타고 흔들리기, 뒤에 남는 물거품

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const RAFT = {
  speed: 3 * BODY, // 1초에 가는 거리
  wide: 1.15, // 이만큼은 땅에서 떨어져 뜬다.
  deck: 0.27, // 물에서 바닥까지의 높이
  stand: -0.3, // 사람이 서는 자리(뒤쪽이 -)
  board: 4.4, // 이만큼 가까우면 올라타거나 내린다.
  calm: 1.6, // 땅에서 이만큼(도) 멀어지면 파도가 세지고
  limit: 2.2, // 이만큼 멀어지면 더 나아가지 못한다.
};

// 그 자리 바다의 높이. earth.js의 물결 셰이더와 같은 식이라 물 위에 딱 붙어 떠 있다.
function seaAt({ x, y, z }, time) {
  const t = time * EARTH_LOOK.waveSpeed;
  const crest = 0.45 * Math.sin(x * 31 + y * 12 + z * 19 + t * 1.1) + 0.33 * Math.sin(x * -22 + y * 41 + z * 13 - t * 0.9) + 0.22 * Math.sin(x * 37 - y * 29 + z * 52 + t * 1.5);
  return RADIUS - EARTH_LOOK.sea + crest * EARTH_LOOK.wave;
}

function buildRaft({ scene, mergeGeometries, paint }) {
  const object = new THREE.Group();
  object.visible = false;
  scene.add(object);
  // 만드는 동안 하나씩 나타나는 조각들
  const pieces = [];
  const piece = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    const mesh = new THREE.Mesh(mergeGeometries(kit.parts), paint);
    Object.assign(mesh, { castShadow: true, receiveShadow: true });
    object.add(mesh);
    pieces.push(mesh);
  };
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
  piece((kit) => {
    // 바람을 받아 앞으로 부푼 돛
    const cloth = new THREE.PlaneGeometry(0.94, 0.95, 6, 5);
    const { position } = cloth.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const [x, y] = [position.getX(i) / 0.47, position.getY(i) / 0.475];
      position.setZ(i, 0.2 * (1 - x * x) * (1 - y * y * 0.8));
    }
    cloth.deleteAttribute('normal');
    const front = cloth.toNonIndexed();
    front.computeVertexNormals();
    kit.add(front, '#efe3c4', 0, 1.29, 0.6);
    const back = cloth.clone().scale(-1, 1, 1).toNonIndexed();
    const flipped = back.attributes.position;
    for (let i = 0; i < flipped.count; i += 1) flipped.setZ(i, flipped.getZ(i) - 0.012);
    back.deleteAttribute('normal');
    back.computeVertexNormals();
    // 옆으로 뒤집은 면은 뒤를 본다.
    kit.add(back, '#e2d3ac', 0, 1.29, 0.6);
  });

  // 뒤에 남는 물거품. 퍼졌다가 사라진다.
  const COUNT = 44;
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
    object,
    // 0이면 아무것도 없고 1이면 다 만든 뗏목
    build(k) {
      pieces.forEach((mesh, i) => {
        const size = ease(i / pieces.length, (i + 1) / pieces.length, k);
        mesh.visible = size > 0;
        mesh.scale.setScalar(Math.max(size, 0.001));
      });
    },
    // rough: 파도가 센 정도(0~1), scale: 크기
    place({ up, way, clock, rough, scale }) {
      object.position.copy(up).multiplyScalar(seaAt(up, clock) - scale * 0.06);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, way), up, way));
      const swing = 0.035 + 0.16 * rough;
      object.quaternion.multiply(rock.setFromEuler(tilt.set(Math.sin(clock * (1.4 + rough)) * swing, 0, Math.sin(clock * (1.1 + rough) + 1) * swing)));
      object.scale.setScalar(scale);
      object.updateMatrixWorld();
    },
    splash(up, way) {
      for (let i = 0; i < 9; i += 1) drip(up, way, Math.cos(i * 0.7) * 1.2, Math.sin(i * 0.7) * 1.3, 0.34);
    },
    // light: 낮이면 1, 밤이면 0
    wake(up, way, moved, seconds, clock, light) {
      foam.material.color.setRGB(mix(0.09, 0.9, light), mix(0.15, 0.97, light), mix(0.32, 1, light));
      trail += moved / BODY;
      if (trail > 0.42) {
        trail = 0;
        away.copy(way);
        [-1, 1].forEach((hand) => drip(up, away, hand * 0.62, -1.25, 0.2 + 0.14 * scatter(clock * 9 + hand)));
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
