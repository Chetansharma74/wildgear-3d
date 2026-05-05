/* scene.js — 3D Scene Builder */
function buildScene(THREE, scene) {
  const objects = {};

  // Ground
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(60, 64),
    new THREE.MeshStandardMaterial({ color: 0x2a3a2e, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Trees
  function makeTree(x, z, s) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 2 * s, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c3a1e })
    );
    trunk.position.y = s;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 3; i++) {
      const r = (1.2 - i * 0.3) * s;
      const h = (1.4 - i * 0.3) * s;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 7),
        new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.3 + Math.random() * 0.08, 0.5, 0.2 + Math.random() * 0.1) })
      );
      cone.position.y = 2 * s + i * 0.8 * s;
      cone.castShadow = true;
      g.add(cone);
    }
    g.position.set(x, 0, z);
    scene.add(g);
  }
  const treePositions = [
    [-8, -6, 1.2], [-12, -3, 1.5], [-10, 4, 1], [-14, 1, 1.8],
    [8, -8, 1.3], [12, -4, 1.6], [10, 3, 1.1], [14, 0, 1.4],
    [-6, -12, 1], [6, -14, 1.7], [-15, -8, 1.3], [15, -6, 1.5],
    [-9, 8, 1.2], [9, 7, 1.4], [0, -15, 1.6], [-16, 5, 1.1],
    [16, 4, 1.3], [-5, 12, 1], [5, 11, 1.5], [0, 14, 1.2]
  ];
  treePositions.forEach(t => makeTree(t[0], t[1], t[2]));

  // Mountains (background)
  for (let i = 0; i < 5; i++) {
    const mtn = new THREE.Mesh(
      new THREE.ConeGeometry(8 + Math.random() * 6, 12 + Math.random() * 8, 5),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.28, 0.15, 0.12 + i * 0.02), flatShading: true })
    );
    mtn.position.set(-20 + i * 10, 0, -30 - Math.random() * 10);
    scene.add(mtn);
  }

  // Snow caps
  for (let i = 0; i < 5; i++) {
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(2 + Math.random() * 1.5, 3, 5),
      new THREE.MeshStandardMaterial({ color: 0xd4d4d4 })
    );
    cap.position.set(-20 + i * 10, 10 + Math.random() * 4, -30 - Math.random() * 10);
    scene.add(cap);
  }

  // === TENT ===
  const tentGroup = new THREE.Group();
  const tentMat = new THREE.MeshStandardMaterial({ color: 0xc45a3c, roughness: 0.7, flatShading: true });
  const tentBody = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.5, 4), tentMat);
  tentBody.position.y = 1.25;
  tentBody.rotation.y = Math.PI / 4;
  tentGroup.add(tentBody);
  const tentFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 })
  );
  tentFloor.rotation.x = -Math.PI / 2;
  tentFloor.position.y = 0.02;
  tentGroup.add(tentFloor);
  tentGroup.position.set(-3, 0, 2);
  tentGroup.castShadow = true;
  scene.add(tentGroup);
  objects.tent = tentGroup;

  // === BACKPACK ===
  const bpGroup = new THREE.Group();
  const bpBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.4, 0.7, 1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x3a7d5c, roughness: 0.6, flatShading: true })
  );
  bpBody.position.y = 0.7;
  bpGroup.add(bpBody);
  const bpTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.35, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.6 })
  );
  bpTop.position.y = 1.55;
  bpGroup.add(bpTop);
  const bpPocket = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.5, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x245a3a })
  );
  bpPocket.position.set(0, 0.5, 0.42);
  bpGroup.add(bpPocket);
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1a3d2a });
  [-0.3, 0.3].forEach(x => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.05), strapMat);
    strap.position.set(x, 0.9, -0.37);
    bpGroup.add(strap);
  });
  bpGroup.position.set(3, 0, 1);
  bpGroup.rotation.y = -0.3;
  scene.add(bpGroup);
  objects.backpack = bpGroup;

  // === TABLE ===
  const tableGroup = new THREE.Group();
  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x6b4c3b, roughness: 0.8, flatShading: true })
  );
  tabletop.position.y = 1.1;
  tableGroup.add(tabletop);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
  [[-1, 0, -0.55], [1, 0, -0.55], [-1, 0, 0.55], [1, 0, 0.55]].forEach(p => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), legMat);
    leg.position.set(p[0], 0.55, p[2]);
    tableGroup.add(leg);
  });
  // Gadgets on table
  const laptop = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.04, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7 })
  );
  laptop.position.set(-0.3, 1.17, 0);
  tableGroup.add(laptop);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.5, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1a1a2e, emissive: 0x0a1628, emissiveIntensity: 0.5 })
  );
  screen.position.set(-0.3, 1.42, -0.27);
  screen.rotation.x = -0.3;
  tableGroup.add(screen);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.1, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0xcc6633 })
  );
  mug.position.set(0.7, 1.26, 0.2);
  tableGroup.add(mug);
  tableGroup.position.set(1.5, 0, -3);
  scene.add(tableGroup);
  objects.table = tableGroup;

  // === CAMPFIRE ===
  const fireGroup = new THREE.Group();
  // Stones
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.2 + Math.random() * 0.1, 0),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0, 0, 0.25 + Math.random() * 0.1), flatShading: true })
    );
    stone.position.set(Math.cos(angle) * 0.7, 0.1, Math.sin(angle) * 0.7);
    stone.rotation.set(Math.random(), Math.random(), Math.random());
    fireGroup.add(stone);
  }
  // Logs
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6),
      new THREE.MeshStandardMaterial({ color: 0x4a3520 })
    );
    log.position.y = 0.15;
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i / 3) * Math.PI;
    fireGroup.add(log);
  }
  fireGroup.position.set(0, 0, 0);
  scene.add(fireGroup);

  // Fire light
  const fireLight = new THREE.PointLight(0xff6b35, 2, 15);
  fireLight.position.set(0, 1, 0);
  fireLight.castShadow = true;
  scene.add(fireLight);

  // Fire particles (simple meshes)
  const fireParticles = [];
  const fireMat1 = new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.8 });
  const fireMat2 = new THREE.MeshBasicMaterial({ color: 0xffa500, transparent: true, opacity: 0.6 });
  const fireMat3 = new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.06 + Math.random() * 0.06, 4, 4),
      [fireMat1, fireMat2, fireMat3][i % 3]
    );
    p.position.set((Math.random() - 0.5) * 0.4, 0.3 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4);
    p.userData = { speed: 0.5 + Math.random() * 1, offset: Math.random() * Math.PI * 2 };
    fireGroup.add(p);
    fireParticles.push(p);
  }

  // Ambient + directional light
  scene.add(new THREE.AmbientLight(0x334455, 0.4));
  const moonLight = new THREE.DirectionalLight(0x8899bb, 0.5);
  moonLight.position.set(10, 20, -10);
  moonLight.castShadow = true;
  scene.add(moonLight);

  // Hemisphere light for sky color
  scene.add(new THREE.HemisphereLight(0x1a2a3a, 0x2a3a2e, 0.3));

  // Sky dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(80, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0x0a0f1a,
      side: THREE.BackSide
    })
  );
  scene.add(sky);

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const starVerts = [];
  for (let i = 0; i < 300; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.5;
    const r = 70;
    starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 }));
  scene.add(stars);

  // Rocks
  for (let i = 0; i < 10; i++) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.4, 0),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.08, 0.1, 0.2 + Math.random() * 0.1), flatShading: true, roughness: 0.9 })
    );
    const a = Math.random() * Math.PI * 2;
    const d = 4 + Math.random() * 8;
    rock.position.set(Math.cos(a) * d, 0.15, Math.sin(a) * d);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    scene.add(rock);
  }

  // Glow rings under interactive objects
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x95d5b2, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
  ['tent', 'backpack', 'table'].forEach(key => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 32), glowMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(objects[key].position);
    ring.position.y = 0.03;
    scene.add(ring);
    objects[key].userData.glowRing = ring;
  });

  return { objects, fireLight, fireParticles };
}
