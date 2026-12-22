import * as THREE from 'three';
import {
  createBrickTexture,
  createContactShadowTexture,
  createGrassTexture,
  createRoadTexture,
  createSignTexture,
  createSolarPanelTexture,
  createSoilTexture,
  createWaterTexture,
} from './textures';

export interface AnimatedFish {
  mesh: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  baseY: number;
}

export interface AnimatedCreature {
  mesh: THREE.Group;
  phase: number;
  speed: number;
  baseY: number;
  baseRotX: number;
}

export interface Butterfly {
  mesh: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  phase: number;
  height: number;
}

export interface NightPointLight {
  light: THREE.PointLight;
  maxIntensity: number;
}

export interface WorldHandles {
  root: THREE.Group;
  clickableGroups: THREE.Group[];
  lampGlowMats: THREE.MeshStandardMaterial[];
  buildingWindowMats: THREE.MeshStandardMaterial[];
  nightPointLights: NightPointLight[];
  waterTextures: THREE.Texture[];
  swimmingFish: AnimatedFish[];
  chickens: AnimatedCreature[];
  pigs: AnimatedCreature[];
  frogs: AnimatedCreature[];
  butterflies: Butterfly[];
  fireflyPoints: THREE.Points;
  fireflyBasePositions: Float32Array;
  fireflyMat: THREE.PointsMaterial;
  clouds: { mesh: THREE.Group; speed: number; baseX: number; range: number }[];
  cloudMat: THREE.MeshStandardMaterial;
  disposables: { dispose: () => void }[];
}

function makeMat(
  color: THREE.ColorRepresentation,
  roughness = 0.78,
  metalness = 0.04,
  flatShading = true,
  extra?: Partial<THREE.MeshStandardMaterialParameters>,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading,
    ...extra,
  });
}

function tagGroup(group: THREE.Group, locationId: string, clickableGroups: THREE.Group[]) {
  group.userData.locationId = locationId;
  group.traverse((child) => {
    child.userData.locationId = locationId;
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (m.material && !(m.material as THREE.Material).transparent) {
        m.castShadow = true;
      }
      m.receiveShadow = true;
    }
  });
  clickableGroups.push(group);
}

/** Deterministic PRNG so layout looks identical every load */
function createRand(seed = 12345) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function buildCampusWorld(maxAnisotropy: number, isSoftwareGl: boolean): WorldHandles {
  const root = new THREE.Group();
  const clickableGroups: THREE.Group[] = [];
  const lampGlowMats: THREE.MeshStandardMaterial[] = [];
  const buildingWindowMats: THREE.MeshStandardMaterial[] = [];
  const nightPointLights: NightPointLight[] = [];
  const waterTextures: THREE.Texture[] = [];
  const swimmingFish: AnimatedFish[] = [];
  const chickens: AnimatedCreature[] = [];
  const pigs: AnimatedCreature[] = [];
  const frogs: AnimatedCreature[] = [];
  const butterflies: Butterfly[] = [];
  const clouds: { mesh: THREE.Group; speed: number; baseX: number; range: number }[] = [];
  const disposables: { dispose: () => void }[] = [];
  const rand = createRand(2026);

  // Shared textures
  const grassTex = createGrassTexture(maxAnisotropy);
  const brickTex = createBrickTexture(maxAnisotropy);
  const soilTex = createSoilTexture(maxAnisotropy);
  const roadTexLong = createRoadTexture(maxAnisotropy, 7);
  const roadTexShort = createRoadTexture(maxAnisotropy, 3);
  const shadowTex = createContactShadowTexture();
  const waterPondTex = createWaterTexture(maxAnisotropy, '#7dd3fc', '#0284c7');
  const canalWaterTex = createWaterTexture(maxAnisotropy, '#60a5fa', '#2563eb');
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  waterTextures.push(waterPondTex, canalWaterTex);
  disposables.push(
    grassTex,
    brickTex,
    soilTex,
    roadTexLong,
    roadTexShort,
    shadowTex,
    waterPondTex,
    canalWaterTex,
    solarTex,
  );

  // Shared materials
  const matWood = makeMat('#b87344', 0.85, 0.02);
  const matWoodDark = makeMat('#7c4a2b', 0.88, 0.02);
  const matWoodLight = makeMat('#d49a6a', 0.82, 0.02);
  const matFence = makeMat('#c98643', 0.84, 0.02);
  const matBrick = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.9,
    metalness: 0.02,
  });
  const matIron = makeMat('#24292f', 0.38, 0.78, false);
  const matSoil = new THREE.MeshStandardMaterial({
    map: soilTex,
    roughness: 0.95,
    metalness: 0.0,
  });
  const matTrunk = makeMat('#7b5233', 0.92, 0.0);
  const matStone = makeMat('#94a3b8', 0.86, 0.05);
  const matConcrete = makeMat('#d6d3d1', 0.88, 0.04);
  const matTerracotta = makeMat('#d26b3f', 0.82, 0.02);
  const matLeafDark = makeMat('#3f7d3a', 0.84, 0.0);
  const matLeafMid = makeMat('#5ea348', 0.8, 0.0);
  const matLeafBright = makeMat('#7bc455', 0.76, 0.0);
  const matPinkFlower = makeMat('#f472b6', 0.65, 0.0);
  const matPinkLight = makeMat('#fbcfe8', 0.65, 0.0);
  const matRose = makeMat('#ec4899', 0.62, 0.0);
  const matYellowFlower = makeMat('#facc15', 0.62, 0.0);
  const matOrange = makeMat('#ea580c', 0.72, 0.05);
  const matBlueRoof = makeMat('#2563eb', 0.42, 0.35);
  const matRedRoof = makeMat('#dc2626', 0.68, 0.08);
  const matCreamWall = makeMat('#fefce8', 0.86, 0.02);
  const matThatch = makeMat('#d9b066', 0.95, 0.0);
  const matBamboo = makeMat('#b89b5e', 0.78, 0.02);
  const matPondWater = new THREE.MeshStandardMaterial({
    map: waterPondTex,
    color: '#bae6fd',
    roughness: 0.16,
    metalness: 0.12,
    transparent: true,
    opacity: 0.9,
  });
  const matCanalWater = new THREE.MeshStandardMaterial({
    map: canalWaterTex,
    color: '#60a5fa',
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const shadowDecalMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const cloudMat = makeMat('#ffffff', 0.9, 0.0, true);

  function addContactShadow(x: number, z: number, rx: number, rz: number) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), shadowDecalMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0.02, z);
    plane.receiveShadow = false;
    plane.castShadow = false;
    root.add(plane);
  }

  function createNightGlowMat(color: string, baseEmissive: string, opacity = 1): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({
      color,
      emissive: new THREE.Color(baseEmissive),
      emissiveIntensity: 0.05,
      roughness: 0.28,
      metalness: 0.08,
      transparent: opacity < 1,
      opacity,
    });
    return m;
  }

  function registerNightPointLight(
    x: number,
    y: number,
    z: number,
    color: THREE.ColorRepresentation,
    maxIntensity: number,
    distance: number,
  ) {
    if (isSoftwareGl && nightPointLights.length >= 10) return;
    const light = new THREE.PointLight(color, 0, distance, 1.5);
    light.position.set(x, y, z);
    light.castShadow = false;
    root.add(light);
    nightPointLights.push({ light, maxIntensity });
  }

  // =========================================================
  // 1. EXTENDED NATURAL TERRAIN & ROLLING HILLS (No floating box!)
  // =========================================================
  const outerGroundMat = makeMat('#92b35d', 0.95, 0.0, false);
  const outerGround = new THREE.Mesh(new THREE.CircleGeometry(210, 48), outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.06;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  // Main campus meadow
  const campusGroundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const campusGround = new THREE.Mesh(new THREE.PlaneGeometry(82, 54), campusGroundMat);
  campusGround.rotation.x = -Math.PI / 2;
  campusGround.position.set(0, 0, 0);
  campusGround.receiveShadow = true;
  root.add(campusGround);

  // Distant low-poly green rolling hills framing the Phayao agricultural valley
  const hillColors = ['#7fa355', '#6e9449', '#88ad5c', '#5e8442'];
  const hillPlacements = [
    [-68, -46, 28, 12, 22],
    [-25, -56, 36, 15, 24],
    [22, -54, 34, 14, 24],
    [68, -42, 30, 12, 22],
    [-76, 4, 24, 9, 32],
    [76, 6, 26, 9, 34],
    [-58, 52, 28, 8, 22],
    [58, 52, 26, 8, 22],
  ];
  hillPlacements.forEach(([hx, hz, sx, sy, sz], i) => {
    const hill = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1, 1),
      makeMat(hillColors[i % hillColors.length], 0.92, 0.0),
    );
    hill.scale.set(sx, sy, sz);
    hill.position.set(hx, -2.5, hz);
    hill.receiveShadow = true;
    root.add(hill);
  });

  // =========================================================
  // 2. PATHWAYS & GREEN ENTRANCE CARPET
  // =========================================================
  const carpetMat = makeMat('#4d9a3e', 0.9, 0.0, false, {
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const entranceCarpet = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 11.5), carpetMat);
  entranceCarpet.rotation.x = -Math.PI / 2;
  entranceCarpet.position.set(-5, 0.03, 15.2);
  entranceCarpet.receiveShadow = true;
  root.add(entranceCarpet);

  // Warm gravel/earth stepping path network connecting zones
  const pathMat = makeMat('#e3cfa7', 0.92, 0.0, false, {
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const pathSegments: [number, number, number, number, number?][] = [
    [-5, 2.2, 3.6, 24.5], // main center N-S walkway
    [-11.5, 11.2, 12.5, 2.0], // path to reception gazebos
    [-16, -2.2, 11.5, 1.8], // path to dragon tea & left zone
    [1.8, 12.6, 11.5, 2.0], // path toward welcome sign & canal
    [4.0, 2.5, 15.0, 1.7], // path into vegetable garden
    [-21.2, 12.5, 11.0, 1.7], // path to nursery & pigpen
    [-21.2, -3.5, 10.0, 1.7], // path to mushroom farm
  ];
  pathSegments.forEach(([px, pz, w, d, ry]) => {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pathMat);
    seg.rotation.x = -Math.PI / 2;
    if (ry) seg.rotation.z = ry;
    seg.position.set(px, 0.025, pz);
    seg.receiveShadow = true;
    root.add(seg);
  });

  // =========================================================
  // 3. ASPHALT ROAD (East & South-East outer perimeter matching image)
  // =========================================================
  const roadMatEast = new THREE.MeshStandardMaterial({
    map: roadTexLong,
    roughness: 0.92,
    metalness: 0.05,
  });
  const roadMatSE = new THREE.MeshStandardMaterial({
    map: roadTexShort,
    roughness: 0.92,
    metalness: 0.05,
  });
  const eastRoad = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 48), roadMatEast);
  eastRoad.rotation.x = -Math.PI / 2;
  eastRoad.position.set(33.2, 0.03, -2);
  eastRoad.receiveShadow = true;
  root.add(eastRoad);

  const seRoad = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 20), roadMatSE);
  seRoad.rotation.x = -Math.PI / 2;
  seRoad.rotation.z = -1.16;
  seRoad.position.set(25.2, 0.035, 24.4);
  seRoad.receiveShadow = true;
  root.add(seRoad);

  // =========================================================
  // 4. WOODEN PICKET FENCE (South-left, South-right, curved SE, East)
  // =========================================================
  const fenceGroup = new THREE.Group();
  const picketPositions: { x: number; z: number; rotY: number }[] = [];

  // Build pickets along a segment
  function addFenceLine(x1: number, z1: number, x2: number, z2: number, spacing = 0.85) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const count = Math.max(2, Math.floor(len / spacing));
    const rotY = Math.atan2(dx, dz) + Math.PI / 2;

    // Horizontal rails (2 rails)
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    for (const ry of [0.55, 1.35]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.12), matWoodDark);
      rail.position.set(midX, ry, midZ);
      rail.rotation.y = Math.atan2(-dz, dx);
      rail.castShadow = true;
      rail.receiveShadow = true;
      fenceGroup.add(rail);
    }

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      picketPositions.push({
        x: x1 + dx * t,
        z: z1 + dz * t,
        rotY,
      });
    }
  }

  addFenceLine(-33.5, 18.2, -8.5, 18.2, 0.82); // South-left
  addFenceLine(-1.5, 18.2, 20.5, 18.2, 0.82); // South-right
  addFenceLine(20.5, 18.2, 26.2, 15.6, 0.82); // SE curve 1
  addFenceLine(26.2, 15.6, 29.0, 10.6, 0.82); // SE curve 2
  addFenceLine(29.0, 10.6, 29.0, -18.5, 0.82); // East fence

  // InstancedMesh for wooden pickets (super fast!)
  const picketGeo = new THREE.BoxGeometry(0.42, 1.85, 0.12);
  picketGeo.translate(0, 0.925, 0);
  const picketCapGeo = new THREE.ConeGeometry(0.28, 0.36, 4);
  picketCapGeo.rotateY(Math.PI / 4);
  picketCapGeo.translate(0, 2.02, 0);

  const picketInst = new THREE.InstancedMesh(picketGeo, matFence, picketPositions.length);
  const picketCapInst = new THREE.InstancedMesh(picketCapGeo, matFence, picketPositions.length);
  picketInst.castShadow = true;
  picketInst.receiveShadow = true;
  picketCapInst.castShadow = true;
  const dummy = new THREE.Object3D();
  const picketTint = new THREE.Color();

  picketPositions.forEach((p, idx) => {
    dummy.position.set(p.x, 0, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.set(1, 0.96 + rand() * 0.08, 1);
    dummy.updateMatrix();
    picketInst.setMatrixAt(idx, dummy.matrix);
    picketCapInst.setMatrixAt(idx, dummy.matrix);
    picketTint.setHex(idx % 2 === 0 ? 0xffffff : 0xf4dec1);
    picketInst.setColorAt(idx, picketTint);
    picketCapInst.setColorAt(idx, picketTint);
  });
  picketInst.instanceMatrix.needsUpdate = true;
  picketCapInst.instanceMatrix.needsUpdate = true;
  picketInst.computeBoundingSphere();
  picketCapInst.computeBoundingSphere();
  fenceGroup.add(picketInst, picketCapInst);
  tagGroup(fenceGroup, 'fence', clickableGroups);
  root.add(fenceGroup);

  // =========================================================
  // 5. MAIN ENTRANCE GATE & SIGN (ป้ายทางเข้า — วิทยาลัยเกษตรและเทคโนโลยีพะเยา)
  // =========================================================
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-5, 0, 18.2);

  // Two brick pillars
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.8, 1.15), matBrick);
    pillar.position.set(side * 3.4, 1.9, 0);
    gateGroup.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.28, 1.42), matConcrete);
    cap.position.set(side * 3.4, 3.92, 0);
    gateGroup.add(cap);

    // Pillar lantern glowing at night
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 6), matIron);
    lampBase.position.set(side * 3.4, 4.18, 0);
    gateGroup.add(lampBase);

    const lampGlow = createNightGlowMat('#fef3c7', '#fbbf24');
    lampGlowMats.push(lampGlow);
    const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), lampGlow);
    globe.position.set(side * 3.4, 4.46, 0);
    gateGroup.add(globe);

    const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 6), matIron);
    lampCap.position.set(side * 3.4, 4.74, 0);
    gateGroup.add(lampCap);

    // Wrought iron gate leaf swung open nicely
    const leaf = new THREE.Group();
    leaf.position.set(side * 2.8, 0, 0);
    leaf.rotation.y = side * -0.82;

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 0.1), matIron);
    topBar.position.set(-side * 1.25, 2.55, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 0.1), matIron);
    botBar.position.set(-side * 1.25, 0.45, 0);
    leaf.add(topBar, botBar);

    for (let b = 0; b < 7; b++) {
      const barX = -side * (0.18 + b * 0.36);
      const h = 2.1 + Math.sin((b / 6) * Math.PI) * 0.45;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 6), matIron);
      bar.position.set(barX, 0.45 + h / 2, 0);
      leaf.add(bar);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), matIron);
      spear.position.set(barX, 0.45 + h + 0.1, 0);
      leaf.add(spear);
    }
    gateGroup.add(leaf);
  }

  // Overhead wooden archway signboard with Thai name!
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 8), matWoodDark);
  postL.position.set(-3.4, 2.6, -0.7);
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 8), matWoodDark);
  postR.position.set(3.4, 2.6, -0.7);
  gateGroup.add(postL, postR);

  const mainSignTex = createSignTexture(
    {
      title: 'วิทยาลัยเกษตรและเทคโนโลยีพะเยา',
      subtitle: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียงตามศาสตร์พระราชา',
      bgColor: '#5c3317',
      borderColor: '#f5c26b',
      textColor: '#fffbeb',
      subtitleColor: '#fde68a',
      width: 1200,
      height: 260,
      fontSize: 64,
    },
    maxAnisotropy,
  );
  disposables.push(mainSignTex);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 1.8, 0.28),
    [
      matWoodDark,
      matWoodDark,
      matWoodDark,
      matWoodDark,
      new THREE.MeshStandardMaterial({ map: mainSignTex, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ map: mainSignTex, roughness: 0.55 }),
    ],
  );
  signBoard.position.set(0, 5.2, -0.7);
  gateGroup.add(signBoard);

  // Decorative gable roof above sign
  const signRoof = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.22, 0.9), matRedRoof);
  signRoof.position.set(0, 6.22, -0.7);
  gateGroup.add(signRoof);

  registerNightPointLight(-5, 4.9, 17.6, '#fde68a', 5.5, 16);
  tagGroup(gateGroup, 'entrance-sign', clickableGroups);
  root.add(gateGroup);

  // =========================================================
  // 6. ศูนย์การเรียนรู้เศรษฐกิจพอเพียง (Welcome Sign Plaza inside gate)
  // =========================================================
  const centerSignGroup = new THREE.Group();
  centerSignGroup.position.set(-5, 0, 13.6);

  const plazaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.8, 0.14, 12),
    makeMat('#ede0c8', 0.9, 0.0, false),
  );
  plazaDisc.position.y = 0.04;
  centerSignGroup.add(plazaDisc);

  // Ornamental flower ring around plaza
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    if (Math.abs(Math.sin(angle)) > 0.72) continue;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.36, 7), matTerracotta);
    pot.position.set(Math.cos(angle) * 3.1, 0.24, Math.sin(angle) * 3.1);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), i % 2 === 0 ? matYellowFlower : matPinkFlower);
    bush.position.set(Math.cos(angle) * 3.1, 0.56, Math.sin(angle) * 3.1);
    centerSignGroup.add(pot, bush);
  }

  // Left-side standing wooden sign board
  const lcSignTex = createSignTexture(
    {
      title: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
      subtitle: 'แผนที่ชีววิถี 3 มิติ',
      bgColor: '#2e5939',
      borderColor: '#d9f99d',
      textColor: '#f7fee7',
      subtitleColor: '#bef264',
      width: 768,
      height: 220,
      fontSize: 48,
    },
    maxAnisotropy,
  );
  disposables.push(lcSignTex);
  const lcPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), matWoodDark);
  lcPostL.position.set(-4.2, 1.1, 0.2);
  const lcPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), matWoodDark);
  lcPostR.position.set(-1.6, 1.1, 0.2);
  const lcBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.0, 0.14), [
    matWoodDark,
    matWoodDark,
    matWoodDark,
    matWoodDark,
    new THREE.MeshStandardMaterial({ map: lcSignTex, roughness: 0.6 }),
    matWoodDark,
  ]);
  lcBoard.position.set(-2.9, 1.85, 0.2);
  lcBoard.rotation.y = 0.25;
  lcPostL.rotation.y = 0.25;
  lcPostR.rotation.y = 0.25;
  centerSignGroup.add(lcPostL, lcPostR, lcBoard);

  tagGroup(centerSignGroup, 'learning-center', clickableGroups);
  root.add(centerSignGroup);

  // =========================================================
  // 7. ป้ายยินดีต้อนรับ (Welcome Sign on right side of entrance)
  // =========================================================
  const welcomeGroup = new THREE.Group();
  welcomeGroup.position.set(2.2, 0, 14.6);
  const wTex = createSignTexture(
    {
      title: 'ยินดีต้อนรับ',
      subtitle: 'โซนเกษตรทฤษฎีใหม่',
      bgColor: '#78350f',
      borderColor: '#fcd34d',
      textColor: '#fef3c7',
      subtitleColor: '#fde68a',
      width: 512,
      height: 200,
      fontSize: 64,
    },
    maxAnisotropy,
  );
  disposables.push(wTex);
  for (const sx of [-1.05, 1.05]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.3, 6), matWoodDark);
    p.position.set(sx, 1.15, 0);
    welcomeGroup.add(p);
  }
  const wBoard = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.05, 0.14), [
    matWoodDark,
    matWoodDark,
    matWoodDark,
    matWoodDark,
    new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.55 }),
  ]);
  wBoard.position.set(0, 1.85, 0);
  const wRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.55, 4), matThatch);
  wRoof.rotation.y = Math.PI / 4;
  wRoof.scale.set(1.25, 1, 0.42);
  wRoof.position.set(0, 2.6, 0);
  welcomeGroup.add(wBoard, wRoof);
  welcomeGroup.rotation.y = -0.22;
  addContactShadow(2.2, 14.6, 2.0, 1.1);
  tagGroup(welcomeGroup, 'welcome-sign', clickableGroups);
  root.add(welcomeGroup);

  // =========================================================
  // 8. ซุ้มพวงชมพู (Pink Coral Vine Arched Pergola — Centerpiece!)
  // =========================================================
  const archGroup = new THREE.Group();
  archGroup.position.set(-5, 0, 6.8);

  const archPostCoords = [
    [-2.4, -3.2],
    [2.4, -3.2],
    [-2.4, 0],
    [2.4, 0],
    [-2.4, 3.2],
    [2.4, 3.2],
  ];
  archPostCoords.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.4, 7), matWoodDark);
    p.position.set(px, 1.7, pz);
    archGroup.add(p);
  });

  // Curved wooden arches connecting left & right
  for (const az of [-3.2, 0, 3.2]) {
    const archCurve = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.16, 7, 16, Math.PI),
      matWood,
    );
    archCurve.position.set(0, 3.3, az);
    archGroup.add(archCurve);
  }
  // Longitudinal purlins
  for (const angle of [0.3, 0.85, 1.57, 2.29, 2.84]) {
    const rx = Math.cos(angle) * 2.4;
    const ry = 3.3 + Math.sin(angle) * 2.4;
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.0, 6), matWood);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, ry, 0);
    archGroup.add(rail);
  }

  // Lush foliage & vibrant pink Coral Vine flower clusters wrapping the entire arch!
  for (let i = 0; i < 68; i++) {
    const t = rand();
    const angle = t * Math.PI;
    const z = (rand() - 0.5) * 6.8;
    const rad = 2.48 + (rand() - 0.5) * 0.45;
    const lx = Math.cos(angle) * rad;
    const ly = 3.3 + Math.sin(angle) * rad;

    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + rand() * 0.22, 0),
      i % 3 === 0 ? matLeafBright : matLeafMid,
    );
    leaf.position.set(lx, ly, z);
    archGroup.add(leaf);

    if (i % 2 === 0 || rand() > 0.3) {
      const fMat = i % 3 === 0 ? matPinkLight : i % 3 === 1 ? matPinkFlower : matRose;
      const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + rand() * 0.16, 0), fMat);
      flower.position.set(lx * 1.06, ly + 0.12 + rand() * 0.15, z + (rand() - 0.5) * 0.25);
      archGroup.add(flower);
    }
  }
  // Climbing vines along sides
  for (const side of [-1, 1]) {
    for (let j = 0; j < 18; j++) {
      const vy = 0.5 + rand() * 2.8;
      const vz = (rand() - 0.5) * 6.6;
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + rand() * 0.16, 0), matLeafMid);
      leaf.position.set(side * (2.42 + (rand() - 0.5) * 0.3), vy, vz);
      archGroup.add(leaf);
      if (j % 2 === 0) {
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), j % 4 === 0 ? matPinkLight : matPinkFlower);
        fl.position.set(side * 2.66, vy + 0.1, vz);
        archGroup.add(fl);
      }
    }
  }

  // Fairy lights glowing gently under the coral vine arch at night!
  const fairyMat = createNightGlowMat('#fef08a', '#fbbf24');
  lampGlowMats.push(fairyMat);
  for (let i = 0; i < 12; i++) {
    const z = -2.8 + (i / 11) * 5.6;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), fairyMat);
    bulb.position.set((i % 2 === 0 ? -1 : 1) * 1.5, 4.9 + (i % 2) * 0.15, z);
    archGroup.add(bulb);
  }
  registerNightPointLight(-5, 4.5, 6.8, '#fbcfe8', 4.5, 13);
  addContactShadow(-5, 6.8, 3.6, 4.2);
  tagGroup(archGroup, 'coral-vine-arch', clickableGroups);
  root.add(archGroup);

  // =========================================================
  // 9. ดอกเก็กฮวย (10 Terracotta Pots lining both sides of the arch!)
  // =========================================================
  const chryGroup = new THREE.Group();
  const potZCoords = [3.6, 5.2, 6.8, 8.4, 10.0];
  for (const side of [-1, 1]) {
    potZCoords.forEach((pz, idx) => {
      const px = -5 + side * 4.2;
      const potUnit = new THREE.Group();
      potUnit.position.set(px, 0, pz);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.44, 0.85, 8), matTerracotta);
      base.position.y = 0.425;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.16, 8), makeMat('#c25d32', 0.8));
      rim.position.y = 0.88;
      potUnit.add(base, rim);

      const soilTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 8), matSoil);
      soilTop.position.y = 0.9;
      potUnit.add(soilTop);

      // Foliage dome
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), matLeafMid);
      foliage.scale.set(1.05, 0.72, 1.05);
      foliage.position.y = 1.24;
      potUnit.add(foliage);

      // Bright yellow & white chrysanthemum blooms
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2 + idx;
        const fl = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.16, 0),
          f % 3 === 0 ? makeMat('#fef9c3', 0.65) : matYellowFlower,
        );
        fl.position.set(Math.cos(ang) * 0.42, 1.46 + (f % 2) * 0.12, Math.sin(ang) * 0.42);
        potUnit.add(fl);
      }
      chryGroup.add(potUnit);
    });
  }
  tagGroup(chryGroup, 'chrysanthemum', clickableGroups);
  root.add(chryGroup);

  // =========================================================
  // 10. โครงไม้ไผ่ (Tall Rustic Bamboo Arch behind the Coral Vine Arch)
  // =========================================================
  const bambooGroup = new THREE.Group();
  bambooGroup.position.set(-5, 0, -4.5);

  for (const side of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 5.4, 8), matBamboo);
    col.position.set(side * 2.5, 2.7, 0);
    bambooGroup.add(col);

    // Base stone ring
    const bstone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.45, 7), matStone);
    bstone.position.set(side * 2.5, 0.225, 0);
    bambooGroup.add(bstone);

    // Bamboo node rings
    for (const ny of [1.2, 2.4, 3.6, 4.8]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 6, 10), matWoodDark);
      node.rotation.x = Math.PI / 2;
      node.position.set(side * 2.5, ny, 0);
      bambooGroup.add(node);
    }
  }
  const topArch = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.22, 8, 18, Math.PI), matBamboo);
  topArch.position.set(0, 5.4, 0);
  bambooGroup.add(topArch);

  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.6, 6), matWoodDark);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 4.8, 0);
  bambooGroup.add(crossBar);

  // Climbing vine accents at bottom of bamboo frame
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), matLeafBright);
      leaf.position.set(side * (2.5 + (rand() - 0.5) * 0.5), 0.7 + i * 0.45, (rand() - 0.5) * 0.4);
      bambooGroup.add(leaf);
    }
  }
  addContactShadow(-5, -4.5, 3.4, 1.8);
  tagGroup(bambooGroup, 'bamboo-structure', clickableGroups);
  root.add(bambooGroup);

  // =========================================================
  // 11. ซุ้มรับรอง (Two charming wooden gabled gazebos — Lower Left-Center!)
  // =========================================================
  const gazebosGroup = new THREE.Group();
  const gazeboLocations = [
    [-15.8, 12.6],
    [-15.8, 5.8],
  ];
  gazeboLocations.forEach(([gx, gz]) => {
    const g = new THREE.Group();
    g.position.set(gx, 0, gz);

    // Raised wooden deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 4.2), matWoodDark);
    deck.position.y = 0.18;
    g.add(deck);

    // 4 corner posts
    for (const px of [-1.75, 1.75]) {
      for (const pz of [-1.75, 1.75]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), matWoodDark);
        post.position.set(px, 1.45, pz);
        g.add(post);
      }
    }

    // Half-height wooden railings & benches on 3 sides
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 3.5), matWood);
      rail.position.set(side * 1.75, 0.82, 0);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 3.3), matWoodLight);
      bench.position.set(side * 1.32, 0.72, 0);
      g.add(rail, bench);
    }
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.85, 0.14), matWood);
    backRail.position.set(0, 0.82, -1.75);
    g.add(backRail);

    // Gable roof (2 pitched slabs + triangular gable faces)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.5, 0);
    roofShape.lineTo(2.5, 0);
    roofShape.lineTo(0, 1.65);
    roofShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 4.5, bevelEnabled: false });
    gableGeo.translate(0, 2.58, -2.25);
    const roofMesh = new THREE.Mesh(gableGeo, makeMat('#a85a3a', 0.82, 0.04));
    g.add(roofMesh);

    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 4.7), matWoodDark);
    ridgeBeam.position.set(0, 4.28, 0);
    g.add(ridgeBeam);

    // Hanging warm pavilion lantern glowing at night
    const lanternMat = createNightGlowMat('#fef3c7', '#fbbf24');
    lampGlowMats.push(lanternMat);
    const lanternCord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), matIron);
    lanternCord.position.set(0, 2.5, 0);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lanternMat);
    lantern.position.set(0, 2.2, 0);
    g.add(lanternCord, lantern);

    registerNightPointLight(gx, 2.2, gz, '#fde68a', 4.0, 10);
    addContactShadow(gx, gz, 2.8, 2.8);
    gazebosGroup.add(g);
  });
  tagGroup(gazebosGroup, 'reception-pavilion', clickableGroups);
  root.add(gazebosGroup);

  // =========================================================
  // 12. ชาเสือมังกร (3 Rectangular Wooden Planter Boxes)
  // =========================================================
  const teaGroup = new THREE.Group();
  const teaZCoords = [-0.2, -2.5, -4.8];
  teaZCoords.forEach((tz) => {
    const bed = new THREE.Group();
    bed.position.set(-15.8, 0, tz);

    const box = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 1.65), matWoodLight);
    box.position.y = 0.36;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 1.3), matSoil);
    soil.position.y = 0.7;
    bed.add(box, soil);

    // 3 clusters of dragon-tiger tea herbs
    for (const sx of [-1.25, 0, 1.25]) {
      for (let l = 0; l < 4; l++) {
        const ang = (l / 4) * Math.PI * 2 + sx;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 4), l % 2 === 0 ? matLeafBright : matLeafMid);
        leaf.position.set(sx + Math.cos(ang) * 0.18, 1.02, Math.sin(ang) * 0.16);
        leaf.rotation.z = Math.cos(ang) * 0.45;
        leaf.rotation.x = Math.sin(ang) * 0.38;
        bed.add(leaf);
      }
    }
    addContactShadow(-15.8, tz, 2.7, 1.2);
    teaGroup.add(bed);
  });
  tagGroup(teaGroup, 'dragon-tea', clickableGroups);
  root.add(teaGroup);

  // =========================================================
  // 13. ธนาคารจุลินทรีย์ (Blue EM Microorganism Tank)
  // =========================================================
  const emTankGroup = new THREE.Group();
  emTankGroup.position.set(-11.5, 0, 0.6);

  const tankPad = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.18, 12), matConcrete);
  tankPad.position.y = 0.09;
  const tankBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.35, 12),
    makeMat('#3b82f6', 0.42, 0.18, false),
  );
  tankBody.position.y = 1.35;
  emTankGroup.add(tankPad, tankBody);

  // Ribbed rings
  for (const ry of [0.7, 1.35, 2.0]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.06, 6, 16), makeMat('#2563eb', 0.38, 0.2, false));
    rib.rotation.x = Math.PI / 2;
    rib.position.y = ry;
    emTankGroup.add(rib);
  }
  const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.08, 0.22, 12), makeMat('#1d4ed8', 0.45, 0.18));
  tankLid.position.y = 2.58;
  const lidKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8), makeMat('#1e3a8a', 0.45, 0.2));
  lidKnob.position.y = 2.75;
  // Side spout & tap faucet
  const faucet = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.42), matConcrete);
  faucet.position.set(0, 0.55, 1.15);
  emTankGroup.add(tankLid, lidKnob, faucet);

  const emSignTex = createSignTexture(
    {
      title: 'EM',
      bgColor: '#1e40af',
      borderColor: '#93c5fd',
      textColor: '#eff6ff',
      width: 256,
      height: 128,
      fontSize: 78,
    },
    maxAnisotropy,
  );
  disposables.push(emSignTex);
  const emBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.52),
    new THREE.MeshStandardMaterial({ map: emSignTex, roughness: 0.45 }),
  );
  emBadge.position.set(0, 1.68, 1.1);
  emTankGroup.add(emBadge);

  addContactShadow(-11.5, 0.6, 1.7, 1.7);
  tagGroup(emTankGroup, 'em-bank', clickableGroups);
  root.add(emTankGroup);

  // =========================================================
  // 14. บ่อกบ (Circular Frog Pond with Lily Pads, Lotus & Cute Frogs!)
  // =========================================================
  const frogPondGroup = new THREE.Group();
  frogPondGroup.position.set(-15.8, 0, -7.2);

  const frogBank = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.4, 0.28, 12), matLeafMid);
  frogBank.position.y = 0.14;
  const frogWater = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.3, 14), matPondWater);
  frogWater.position.y = 0.16;
  frogPondGroup.add(frogBank, frogWater);

  // Rocks & cattails around edge
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + rand() * 0.14, 0), matStone);
    rock.scale.set(1.2, 0.7, 1.0);
    rock.position.set(Math.cos(ang) * 1.92, 0.3, Math.sin(ang) * 1.92);
    frogPondGroup.add(rock);
    if (i % 3 === 0) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 5), matLeafDark);
      stalk.position.set(Math.cos(ang + 0.2) * 1.85, 0.72, Math.sin(ang + 0.2) * 1.85);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 6), matWoodDark);
      head.position.set(stalk.position.x, 1.28, stalk.position.z);
      frogPondGroup.add(stalk, head);
    }
  }

  // Lily pads + pink lotus + cute animated low-poly green frogs
  const padOffsets: [number, number, number][] = [
    [-0.55, 0.35, 0.62],
    [0.65, -0.25, 0.5],
    [-0.1, -0.82, 0.45],
  ];
  padOffsets.forEach(([lx, lz, rad], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.06, 10, 1, false, 0, Math.PI * 1.82), matLeafBright);
    pad.position.set(lx, 0.33, lz);
    pad.rotation.y = idx * 1.4;
    frogPondGroup.add(pad);

    if (idx === 0) {
      // Adorable low-poly frog!
      const frog = new THREE.Group();
      frog.position.set(lx, 0.46, lz);
      const fBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), makeMat('#4ade80', 0.6));
      fBody.scale.set(1.1, 0.78, 1.0);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), makeMat('#fefce8', 0.4));
      eyeL.position.set(-0.12, 0.17, 0.14);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.12;
      const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), matIron);
      pupilL.position.set(-0.12, 0.18, 0.2);
      const pupilR = pupilL.clone();
      pupilR.position.x = 0.12;
      frog.add(fBody, eyeL, eyeR, pupilL, pupilR);
      frogPondGroup.add(frog);
      frogs.push({ mesh: frog, phase: rand() * 6, speed: 2.2, baseY: 0.46, baseRotX: 0 });
    } else if (idx === 1) {
      // Pink lotus blossom
      const lotus = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), matPinkFlower);
      lotus.position.set(lx, 0.46, lz);
      frogPondGroup.add(lotus);
    }
  });

  tagGroup(frogPondGroup, 'frog-pond', clickableGroups);
  root.add(frogPondGroup);

  // =========================================================
  // 15. บ่อปลา (โซนซ้าย — Blue Tarp Rectangular Pond with Swimming Fish!)
  // =========================================================
  const pondLGroup = new THREE.Group();
  pondLGroup.position.set(-15.8, 0, -10.8);

  const linerFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.34, 3.2), makeMat('#1d4ed8', 0.65, 0.08));
  linerFrame.position.y = 0.17;
  const pondLWater = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.36, 2.75), matPondWater);
  pondLWater.position.y = 0.19;
  pondLGroup.add(linerFrame, pondLWater);

  // Bamboo corner stakes matching reference image
  for (const sx of [-2.8, 2.8]) {
    for (const sz of [-1.6, 1.6]) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.45, 5), matBamboo);
      stake.position.set(sx, 0.65, sz);
      stake.rotation.z = sx > 0 ? -0.14 : 0.14;
      pondLGroup.add(stake);
    }
  }

  // Animated swimming fish inside left pond
  for (let i = 0; i < 4; i++) {
    const fish = new THREE.Group();
    const fCol = i % 2 === 0 ? '#fb923c' : '#f8fafc';
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 5), makeMat(fCol, 0.35, 0.1));
    body.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), makeMat(fCol, 0.4));
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.26;
    fish.add(body, tail);
    fish.position.set(-15.8, 0.42, -10.8);
    root.add(fish);
    swimmingFish.push({
      mesh: fish,
      centerX: -15.8,
      centerZ: -10.8,
      radiusX: 1.6 - i * 0.18,
      radiusZ: 0.72 - i * 0.06,
      speed: 0.8 + i * 0.18,
      phase: i * 1.55,
      baseY: 0.36,
    });
  }

  addContactShadow(-15.8, -10.8, 3.2, 2.0);
  tagGroup(pondLGroup, 'fish-pond-left', clickableGroups);
  root.add(pondLGroup);

  // =========================================================
  // 16. แปลงการใช้ EM (2 Top-Left Dark Soil Beds marked "18")
  // =========================================================
  const emPlotsGroup = new THREE.Group();
  const tag18Tex = createSignTexture(
    {
      title: '18',
      bgColor: '#fef3c7',
      borderColor: '#b45309',
      textColor: '#78350f',
      width: 128,
      height: 128,
      fontSize: 72,
    },
    maxAnisotropy,
  );
  disposables.push(tag18Tex);

  [-19.2, -12.8].forEach((bx) => {
    const bed = new THREE.Group();
    bed.position.set(bx, 0, -16.8);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.48, 4.8), matWoodDark);
    frame.position.y = 0.24;
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.52, 4.3), matSoil);
    dirt.position.y = 0.25;
    bed.add(frame, dirt);

    // Neat rows of leafy greens & orange carrot tips
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const px = -1.6 + c * 1.06;
        const pz = -1.5 + r * 1.0;
        const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), r % 2 === 0 ? matLeafMid : matLeafBright);
        veg.position.set(px, 0.68, pz);
        bed.add(veg);
        if (r === 3) {
          const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), matOrange);
          carrot.position.set(px, 0.54, pz + 0.16);
          bed.add(carrot);
        }
      }
    }

    // Wooden "18" marker sign at front-left corner
    const mPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 5), matWoodDark);
    mPost.position.set(-2.1, 0.55, 2.35);
    const mTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.58, 0.08),
      new THREE.MeshStandardMaterial({ map: tag18Tex, roughness: 0.6 }),
    );
    mTag.position.set(-2.1, 1.05, 2.38);
    bed.add(mPost, mTag);

    emPlotsGroup.add(bed);
  });
  tagGroup(emPlotsGroup, 'em-plots', clickableGroups);
  root.add(emPlotsGroup);

  // =========================================================
  // 17. โรงเพาะชำ (Curved Glass/Plastic Greenhouse Nursery — Bottom-Left!)
  // =========================================================
  const nurseryGroup = new THREE.Group();
  nurseryGroup.position.set(-25.8, 0, 14.5);

  const ghBase = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.22, 4.2), matConcrete);
  ghBase.position.y = 0.11;
  nurseryGroup.add(ghBase);

  // Translucent arched glass canopy (with depthWrite: false for crisp interior!)
  const ghGlassMat = createNightGlowMat('#e0f2fe', '#fef08a', 0.42);
  buildingWindowMats.push(ghGlassMat);
  const ghCanopy = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, 5.8, 12, 1, false, 0, Math.PI),
    ghGlassMat,
  );
  ghCanopy.rotation.z = Math.PI / 2;
  ghCanopy.rotation.x = -Math.PI / 2;
  ghCanopy.position.y = 0.22;
  ghCanopy.renderOrder = 2;
  nurseryGroup.add(ghCanopy);

  // White structural arched ribs
  const ribMat = makeMat('#f1f5f9', 0.45, 0.3, false);
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.08, 6, 14, Math.PI), ribMat);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(i * 1.4, 0.22, 0);
    nurseryGroup.add(rib);
  }

  // Interior seedling benches + plants visible through translucent canopy
  for (const bz of [-0.95, 0.95]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 0.9), matWood);
    bench.position.set(0, 0.48, bz);
    nurseryGroup.add(bench);
    for (let p = -2; p <= 2; p++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.22, 6), matTerracotta);
      pot.position.set(p * 0.9, 0.86, bz);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), p % 2 === 0 ? matLeafBright : matLeafMid);
      plant.position.set(p * 0.9, 1.12, bz);
      nurseryGroup.add(pot, plant);
      if (p % 2 === 0) {
        const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), matRedRoof);
        tomato.position.set(p * 0.9 + 0.15, 1.1, bz + 0.14);
        nurseryGroup.add(tomato);
      }
    }
  }
  registerNightPointLight(-25.8, 1.8, 14.5, '#fef08a', 4.5, 10);
  addContactShadow(-25.8, 14.5, 3.6, 2.8);
  tagGroup(nurseryGroup, 'nursery', clickableGroups);
  root.add(nurseryGroup);

  // =========================================================
  // 18. คอกหมู (Wooden Fenced Pigpen with Adorable Pink Pigs!)
  // =========================================================
  const pigpenGroup = new THREE.Group();
  pigpenGroup.position.set(-25.5, 0, 8.8);

  const mudPatch = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.5, 0.12, 10), makeMat('#6b4423', 0.65, 0.05));
  mudPatch.position.y = 0.06;
  pigpenGroup.add(mudPatch);

  // Wooden fence enclosure
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const fx = Math.sin(angle) * 2.25;
    const fz = Math.cos(angle) * 2.25;
    for (const ry of [0.45, 0.92]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 0.14), matWood);
      rail.position.set(fx, ry, fz);
      rail.rotation.y = angle;
      pigpenGroup.add(rail);
    }
  }
  for (const sx of [-2.2, 2.2]) {
    for (const sz of [-2.2, 2.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), matWoodDark);
      post.position.set(sx, 0.675, sz);
      pigpenGroup.add(post);
    }
  }

  // Cute plump pink low-poly pigs!
  const pigMat = makeMat('#f9a8d4', 0.72, 0.02);
  const snoutMat = makeMat('#f472b6', 0.68, 0.02);
  const pigCoords: [number, number, number, number][] = [
    [-0.55, 0.25, 0.9, 0.45],
    [0.95, -0.55, 0.65, -1.1],
  ];
  pigCoords.forEach(([px, pz, scale, rotY], idx) => {
    const pig = new THREE.Group();
    pig.position.set(px, 0.65 * scale, pz);
    pig.rotation.y = rotY;
    pig.scale.setScalar(scale);

    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), pigMat);
    body.scale.set(0.95, 0.85, 1.2);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), pigMat);
    head.position.set(0, 0.24, 0.66);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.2, 7), snoutMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.16, 1.12);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.26, 4), snoutMat);
    earL.position.set(-0.28, 0.64, 0.62);
    earL.rotation.z = 0.45;
    const earR = earL.clone();
    earR.position.x = 0.28;
    earR.rotation.z = -0.45;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), matIron);
    eyeL.position.set(-0.18, 0.34, 1.05);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.18;
    pig.add(body, head, snout, earL, earR, eyeL, eyeR);

    for (const lx of [-0.34, 0.34]) {
      for (const lz of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.4, 6), pigMat);
        leg.position.set(lx, -0.52, lz);
        pig.add(leg);
      }
    }

    pigpenGroup.add(pig);
    pigs.push({ mesh: pig, phase: idx * 2.2, speed: 1.8, baseY: 0.65 * scale, baseRotX: 0 });
  });

  addContactShadow(-25.5, 8.8, 3.0, 3.0);
  tagGroup(pigpenGroup, 'pigpen', clickableGroups);
  root.add(pigpenGroup);

  // =========================================================
  // 19. กองปุ๋ยหมัก (Timber Compost Bins + Organic Mound + Wheelbarrow)
  // =========================================================
  const compostGroup = new THREE.Group();
  compostGroup.position.set(-21.5, 0, 4.5);

  // Two bay timber bin
  for (const bx of [-0.9, 0.9]) {
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.0, 0.12), matWoodDark);
    back.position.set(bx, 0.5, -0.82);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 1.7), matWood);
    sideL.position.set(bx - 0.82, 0.5, 0);
    compostGroup.add(back, sideL);

    const mound = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.75, 0),
      bx < 0 ? matSoil : makeMat('#78552b', 0.95),
    );
    mound.scale.set(1.0, 0.68, 1.0);
    mound.position.set(bx, 0.42, 0.05);
    compostGroup.add(mound);
  }
  const endR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 1.7), matWood);
  endR.position.set(1.72, 0.5, 0);
  // Bamboo aerator pipe sticking out
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), matBamboo);
  pipe.position.set(-0.9, 0.85, 0.1);
  pipe.rotation.z = 0.18;
  compostGroup.add(endR, pipe);

  addContactShadow(-21.5, 4.5, 2.5, 1.6);
  tagGroup(compostGroup, 'compost-pile', clickableGroups);
  root.add(compostGroup);

  // =========================================================
  // 20. เล้าไก่ (Raised Thatched-Roof Chicken Coop on Stilts + Pecking Chickens!)
  // =========================================================
  const coopGroup = new THREE.Group();
  coopGroup.position.set(-25.5, 0, 1.8);

  // 4 wooden stilts
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-1.15, 1.15]) {
      const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), matWoodDark);
      stilt.position.set(sx, 0.55, sz);
      coopGroup.add(stilt);
    }
  }
  // Raised house body
  const coopBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 2.5), matWoodLight);
  coopBody.position.set(0, 1.8, 0);
  coopGroup.add(coopBody);

  // Little coop door glowing softly at night
  const coopDoorMat = createNightGlowMat('#451a03', '#f59e0b');
  buildingWindowMats.push(coopDoorMat);
  const coopDoor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.12), coopDoorMat);
  coopDoor.position.set(0, 1.55, 1.24);
  coopGroup.add(coopDoor);

  // Wooden ramp ladder down to the ground
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 2.1), matWood);
  ramp.position.set(0, 0.62, 2.05);
  ramp.rotation.x = 0.62;
  coopGroup.add(ramp);

  // Thatched hipped/gable roof
  const thatchShape = new THREE.Shape();
  thatchShape.moveTo(-2.1, 0);
  thatchShape.lineTo(2.1, 0);
  thatchShape.lineTo(0, 1.55);
  thatchShape.closePath();
  const thatchGeo = new THREE.ExtrudeGeometry(thatchShape, { depth: 3.1, bevelEnabled: false });
  thatchGeo.translate(0, 2.52, -1.55);
  const thatchRoof = new THREE.Mesh(thatchGeo, matThatch);
  coopGroup.add(thatchRoof);

  // Adorable pecking low-poly chickens around the coop!
  const chickenPositions: [number, number, number][] = [
    [-1.4, 2.3, 0.7],
    [1.2, 2.5, -0.9],
    [0.5, 3.4, 2.1],
  ];
  chickenPositions.forEach(([cx, cz, ry], idx) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0.34, cz);
    ch.rotation.y = ry;
    const cBody = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 0),
      idx === 1 ? makeMat('#d97706', 0.8) : makeMat('#fefce8', 0.8),
    );
    cBody.scale.set(0.85, 0.9, 1.15);
    const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), idx === 1 ? makeMat('#d97706', 0.8) : makeMat('#fefce8', 0.8));
    cHead.position.set(0, 0.22, 0.2);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.12), matRedRoof);
    comb.position.set(0, 0.35, 0.2);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), matYellowFlower);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.2, 0.36);
    ch.add(cBody, cHead, comb, beak);
    coopGroup.add(ch);
    chickens.push({ mesh: ch, phase: idx * 2.1, speed: 3.4 + idx * 0.5, baseY: 0.34, baseRotX: 0 });
  });

  addContactShadow(-25.5, 1.8, 2.6, 2.5);
  tagGroup(coopGroup, 'chicken-coop', clickableGroups);
  root.add(coopGroup);

  // =========================================================
  // 21. ฟาร์มเห็ด (Blue Curved Roof with Solar Panels + Orange Walls!)
  // =========================================================
  const mushroomGroup = new THREE.Group();
  mushroomGroup.position.set(-25.6, 0, -4.4);
  mushroomGroup.rotation.y = 0.22;

  const mBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 3.8), matConcrete);
  mBase.position.y = 0.11;
  const mWalls = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.15, 3.4), matOrange);
  mWalls.position.y = 1.25;
  mushroomGroup.add(mBase, mWalls);

  // Double dark bay doors on front glowing faintly warm inside
  const bayMat = createNightGlowMat('#1e293b', '#f59e0b');
  buildingWindowMats.push(bayMat);
  for (const dx of [-1.25, 1.25]) {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.65, 0.12), bayMat);
    bay.position.set(dx, 1.04, 1.72);
    mushroomGroup.add(bay);
  }
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 1.6), bayMat);
  sideWin.position.set(2.62, 1.35, 0);
  mushroomGroup.add(sideWin);

  // Curved blue corrugated barrel roof
  const curvedRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.92, 5.7, 14, 1, false, 0, Math.PI),
    matBlueRoof,
  );
  curvedRoof.rotation.z = Math.PI / 2;
  curvedRoof.rotation.x = -Math.PI / 2;
  curvedRoof.position.y = 2.28;
  curvedRoof.scale.set(1, 0.72, 1);
  mushroomGroup.add(curvedRoof);

  // Solar panel array on roof matching image!
  const solarPanel = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.12, 1.55),
    new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.2, metalness: 0.55 }),
  );
  solarPanel.position.set(0, 3.55, 0.55);
  solarPanel.rotation.x = 0.34;
  mushroomGroup.add(solarPanel);

  registerNightPointLight(-25.6, 2.1, -2.5, '#fdba74', 5.0, 11);
  addContactShadow(-25.6, -4.4, 3.4, 2.6);
  tagGroup(mushroomGroup, 'mushroom-farm', clickableGroups);
  root.add(mushroomGroup);

  // =========================================================
  // 22. บ้านพัก (Cute White Cottage with Red Pitched Roof — Upper-Left!)
  // =========================================================
  const houseGroup = new THREE.Group();
  houseGroup.position.set(-25.0, 0, -10.8);
  houseGroup.rotation.y = 0.18;

  const hWalls = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.45, 3.2), matCreamWall);
  hWalls.position.y = 1.225;
  houseGroup.add(hWalls);

  const hRoof = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.75, 4), matRedRoof);
  hRoof.rotation.y = Math.PI / 4;
  hRoof.position.y = 3.25;
  houseGroup.add(hRoof);

  // Front wooden door
  const hDoor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.45, 0.14), matBrick);
  hDoor.position.set(0.6, 0.725, 1.62);
  houseGroup.add(hDoor);

  // Warm glowing windows at night!
  const winMat = createNightGlowMat('#bfdbfe', '#fde047');
  buildingWindowMats.push(winMat);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.85, 0.12), matBlueRoof);
  winFrame.position.set(-0.78, 1.38, 1.6);
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 0.15), winMat);
  winGlass.position.set(-0.78, 1.38, 1.61);
  houseGroup.add(winFrame, winGlass);

  const sideWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.68, 0.88), winMat);
  sideWinGlass.position.set(1.81, 1.38, 0);
  houseGroup.add(sideWinGlass);

  registerNightPointLight(-25.0, 2.0, -8.8, '#fde68a', 4.5, 11);
  addContactShadow(-25.0, -10.8, 2.8, 2.6);
  tagGroup(houseGroup, 'house', clickableGroups);
  root.add(houseGroup);

  // =========================================================
  // 23. ห้องน้ำ (Clean Blue Restroom Cabin — Top-Left corner matching image!)
  // =========================================================
  const toiletGroup = new THREE.Group();
  toiletGroup.position.set(-29.4, 0, -15.4);

  const tBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 2.1), makeMat('#475569', 0.85));
  tBase.position.y = 0.14;
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.75, 1.85), makeMat('#2563eb', 0.5, 0.1));
  tBody.position.y = 1.65;
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 2.15), makeMat('#1d4ed8', 0.45, 0.15));
  tRoof.position.y = 3.1;
  toiletGroup.add(tBase, tBody, tRoof);

  const tDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.95, 0.1), makeMat('#1e40af', 0.5));
  tDoor.position.set(0, 1.3, 0.94);
  toiletGroup.add(tDoor);

  const toiletSignTex = createSignTexture(
    {
      title: 'TOILET',
      bgColor: '#1e3a8a',
      borderColor: '#93c5fd',
      textColor: '#ffffff',
      width: 256,
      height: 112,
      fontSize: 64,
    },
    maxAnisotropy,
  );
  disposables.push(toiletSignTex);
  const tSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 0.48),
    new THREE.MeshStandardMaterial({ map: toiletSignTex, roughness: 0.45 }),
  );
  tSign.position.set(0, 2.65, 0.96);
  toiletGroup.add(tSign);

  // Exterior night bulb above door
  const tBulbMat = createNightGlowMat('#fef3c7', '#fde047');
  lampGlowMats.push(tBulbMat);
  const tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), tBulbMat);
  tBulb.position.set(0, 2.95, 1.05);
  toiletGroup.add(tBulb);

  addContactShadow(-29.4, -15.4, 1.6, 1.6);
  tagGroup(toiletGroup, 'toilet', clickableGroups);
  root.add(toiletGroup);

  // =========================================================
  // 24. คลองไส้ไก่ (L-Shaped Blue Canal matching bottom-right of image!)
  // =========================================================
  const canalGroup = new THREE.Group();

  // Horizontal East-West lower segment (x = +4.2 to +21.5, z = +12.6)
  const hCanalBed = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.2, 2.3), makeMat('#78716c', 0.9));
  hCanalBed.position.set(13.0, 0.04, 12.6);
  const hCanalWater = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.24, 1.55), matCanalWater);
  hCanalWater.position.set(13.0, 0.08, 12.6);
  canalGroup.add(hCanalBed, hCanalWater);

  // Diagonal bend connecting E-W to N-S
  const dCanalBed = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 2.3), makeMat('#78716c', 0.9));
  dCanalBed.position.set(23.5, 0.04, 10.6);
  dCanalBed.rotation.y = 0.62;
  const dCanalWater = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 1.55), matCanalWater);
  dCanalWater.position.set(23.5, 0.08, 10.6);
  dCanalWater.rotation.y = 0.62;
  canalGroup.add(dCanalBed, dCanalWater);

  // Vertical N-S upper segment (x = +25.4, z = +8.8 to -1.5)
  const vCanalBed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 11.2), makeMat('#78716c', 0.9));
  vCanalBed.position.set(25.4, 0.04, 3.2);
  const vCanalWater = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 10.8), matCanalWater);
  vCanalWater.position.set(25.4, 0.08, 3.2);
  canalGroup.add(vCanalBed, vCanalWater);

  // Cute small wooden footbridge crossing Khlong Sai Kai!
  const bridge = new THREE.Group();
  bridge.position.set(12.2, 0.35, 12.6);
  const bDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 2.9), matWood);
  for (const bx of [-0.95, 0.95]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 2.9), matWoodDark);
    rail.position.set(bx, 0.42, 0);
    bridge.add(rail);
  }
  bridge.add(bDeck);
  canalGroup.add(bridge);

  // Smooth boulders lining the canal edges
  for (let i = 0; i < 16; i++) {
    const sx = 4.5 + i * 1.1;
    const sz = i % 2 === 0 ? 11.35 : 13.85;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + rand() * 0.16, 0), matStone);
    stone.scale.set(1.25, 0.65, 1.0);
    stone.position.set(sx, 0.18, sz);
    canalGroup.add(stone);
  }

  tagGroup(canalGroup, 'canal', clickableGroups);
  root.add(canalGroup);

  // =========================================================
  // 25. แปลงปลูก (3 Upper-Right Polyculture Raised Beds!)
  // =========================================================
  const plantingGroup = new THREE.Group();
  [4.0, 11.0, 17.8].forEach((px, idx) => {
    const plot = new THREE.Group();
    plot.position.set(px, 0, -13.2 - (idx % 2) * 0.8);
    plot.rotation.y = 0.25;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 3.8), matWoodLight);
    frame.position.y = 0.225;
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.5, 3.3), matSoil);
    dirt.position.y = 0.23;
    plot.add(frame, dirt);

    // Lush mixed veggies: cabbages, corn stalks, carrots, corner pots
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const vx = -1.3 + c * 1.3;
        const vz = -1.0 + r * 1.0;
        if (r === 0) {
          const stalk = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 5), matLeafBright);
          stalk.position.set(vx, 1.08, vz);
          plot.add(stalk);
        } else {
          const cab = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.4, 0),
            (r + c) % 2 === 0 ? matLeafMid : makeMat('#84cc16', 0.78),
          );
          cab.scale.set(1.1, 0.75, 1.1);
          cab.position.set(vx, 0.65, vz);
          plot.add(cab);
        }
      }
    }
    const cornerPot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 7), matTerracotta);
    cornerPot.position.set(-1.95, 0.42, 1.65);
    const cornerFl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), matYellowFlower);
    cornerFl.position.set(-1.95, 0.8, 1.65);
    plot.add(cornerPot, cornerFl);

    plantingGroup.add(plot);
  });
  tagGroup(plantingGroup, 'planting-beds', clickableGroups);
  root.add(plantingGroup);

  // =========================================================
  // 26. แปลงผัก (4 Middle-Right Organized Vegetable Plots!)
  // =========================================================
  const vegGroup = new THREE.Group();
  const vegPositions: [number, number, boolean][] = [
    [4.4, 0.4, false],
    [4.4, 6.2, false],
    [11.4, 0.4, true],
    [11.4, 6.2, true],
  ];
  vegPositions.forEach(([vx, vz, diamond]) => {
    const plot = new THREE.Group();
    plot.position.set(vx, 0, vz);
    if (diamond) plot.rotation.y = Math.PI / 4;

    const soil = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 3.6), matSoil);
    soil.position.y = 0.16;
    plot.add(soil);

    for (let r = -1; r <= 1; r++) {
      for (let c = -1.5; c <= 1.5; c += 1) {
        const px = c * 0.96;
        const pz = r * 1.05;
        if (diamond) {
          if (r === -1) {
            const tomatoBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), matLeafDark);
            tomatoBush.position.set(px, 0.6, pz);
            const tom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), matRedRoof);
            tom.position.set(px + 0.18, 0.72, pz + 0.16);
            plot.add(tomatoBush, tom);
          } else {
            const greens = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), c < 0 ? matLeafBright : matLeafMid);
            greens.scale.set(1.05, 0.7, 1.05);
            greens.position.set(px, 0.52, pz);
            plot.add(greens);
          }
        } else {
          const cab = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.38, 0),
            r === 0 ? makeMat('#bef264', 0.76) : makeMat('#4d7c0f', 0.8),
          );
          cab.scale.set(1.0, 0.72, 1.0);
          cab.position.set(px, 0.52, pz);
          plot.add(cab);
        }
      }
    }
    vegGroup.add(plot);
  });
  tagGroup(vegGroup, 'vegetable-beds', clickableGroups);
  root.add(vegGroup);

  // =========================================================
  // 27. ต้นทุเรียนเทศ (Grand Iconic Spreading Soursop Tree — Upper-Right Center!)
  // =========================================================
  const soursopGroup = new THREE.Group();
  soursopGroup.position.set(7.5, 0, -6.4);

  const sTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.88, 3.6, 8), matTrunk);
  sTrunk.position.y = 1.8;
  soursopGroup.add(sTrunk);

  // Spreading branches
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.3;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 2.2, 6), matTrunk);
    br.position.set(Math.cos(ang) * 0.9, 3.3, Math.sin(ang) * 0.9);
    br.rotation.z = -Math.cos(ang) * 0.65;
    br.rotation.x = Math.sin(ang) * 0.65;
    soursopGroup.add(br);
  }
  // Lush layered wide canopy puffs
  const puffData: [number, number, number, number, THREE.Material][] = [
    [0, 5.2, 0, 2.55, matLeafMid],
    [-1.9, 4.4, 0.8, 1.85, matLeafDark],
    [1.8, 4.3, 0.7, 1.9, matLeafBright],
    [-0.9, 4.6, -1.6, 1.8, matLeafBright],
    [1.2, 4.5, -1.5, 1.75, matLeafDark],
    [0.2, 6.2, -0.2, 1.7, matLeafBright],
  ];
  puffData.forEach(([px, py, pz, r, m]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m);
    puff.scale.set(1.12, 0.82, 1.12);
    puff.position.set(px, py, pz);
    soursopGroup.add(puff);
  });
  // Hanging green soursop fruits
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const fruit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), makeMat('#65a30d', 0.72));
    fruit.scale.set(0.85, 1.25, 0.85);
    fruit.position.set(Math.cos(ang) * 1.9, 3.15 + (i % 2) * 0.3, Math.sin(ang) * 1.9);
    soursopGroup.add(fruit);
  }

  addContactShadow(7.5, -6.4, 4.2, 4.2);
  tagGroup(soursopGroup, 'soursop-tree', clickableGroups);
  root.add(soursopGroup);

  // =========================================================
  // 28. บ่อปลา (โซนขวา — Natural Earthen Pond with Swimming Fish!)
  // =========================================================
  const pondRGroup = new THREE.Group();
  pondRGroup.position.set(22.0, 0, -13.5);

  const bankR = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.28, 12), makeMat('#9c8256', 0.92));
  bankR.scale.set(1.15, 1, 0.88);
  bankR.position.y = 0.14;
  const waterR = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.32, 14), matPondWater);
  waterR.scale.set(1.15, 1, 0.88);
  waterR.position.y = 0.16;
  pondRGroup.add(bankR, waterR);

  // Small wooden pier jutting onto pond
  const pier = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 1.15), matWood);
  pier.position.set(-2.6, 0.45, 0);
  pondRGroup.add(pier);

  // Swimming fish in right pond
  for (let i = 0; i < 4; i++) {
    const fish = new THREE.Group();
    const fCol = i % 2 === 0 ? '#f97316' : '#fef08a';
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 5), makeMat(fCol, 0.35, 0.1));
    body.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), makeMat(fCol, 0.4));
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.28;
    fish.add(body, tail);
    root.add(fish);
    swimmingFish.push({
      mesh: fish,
      centerX: 22.0,
      centerZ: -13.5,
      radiusX: 1.8 - i * 0.22,
      radiusZ: 1.25 - i * 0.12,
      speed: 0.72 + i * 0.16,
      phase: i * 1.6 + 0.5,
      baseY: 0.38,
    });
  }
  tagGroup(pondRGroup, 'fish-pond-right', clickableGroups);
  root.add(pondRGroup);

  // =========================================================
  // 29. ต้นกล้วย (Cluster of Banana Trees with Broad Leaves & Yellow Bunches!)
  // =========================================================
  const bananaGroup = new THREE.Group();
  const bananaOffsets: [number, number, number][] = [
    [22.2, 4.0, 1.05],
    [20.6, 5.2, 0.9],
    [23.3, 5.4, 0.85],
  ];
  bananaOffsets.forEach(([bx, bz, sc]) => {
    const tree = new THREE.Group();
    tree.position.set(bx, 0, bz);
    tree.scale.setScalar(sc);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 3.0, 7), makeMat('#86a947', 0.8));
    stem.position.y = 1.5;
    tree.add(stem);

    // Broad drooping arched banana leaves
    for (let l = 0; l < 6; l++) {
      const ang = (l / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 2.2), l % 2 === 0 ? matLeafBright : matLeafMid);
      leaf.position.set(Math.sin(ang) * 1.05, 3.05, Math.cos(ang) * 1.05);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.42;
      tree.add(leaf);
    }
    // Hanging banana bunch
    const bunch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), matYellowFlower);
    bunch.scale.set(0.85, 1.35, 0.85);
    bunch.position.set(0.25, 2.25, 0.25);
    tree.add(bunch);

    addContactShadow(bx, bz, 1.6, 1.6);
    bananaGroup.add(tree);
  });
  tagGroup(bananaGroup, 'banana-trees', clickableGroups);
  root.add(bananaGroup);

  // =========================================================
  // 30. ต้นไม้ (Layered Low-Poly Conifer/Pine & Shade Trees on Right)
  // =========================================================
  const treesGroup = new THREE.Group();
  [
    [18.0, -2.5, 1.15],
    [19.2, 0.5, 0.92],
  ].forEach(([tx, tz, sc]) => {
    const pine = new THREE.Group();
    pine.position.set(tx, 0, tz);
    pine.scale.setScalar(sc);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.8, 7), matTrunk);
    trunk.position.y = 0.9;
    pine.add(trunk);

    [
      [1.8, 2.2, 2.2, matLeafDark],
      [1.45, 2.1, 3.6, matLeafMid],
      [1.0, 1.8, 4.9, matLeafBright],
    ].forEach(([r, h, y, mat]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r as number, h as number, 7), mat as THREE.Material);
      cone.position.y = y as number;
      pine.add(cone);
    });
    addContactShadow(tx, tz, 2.0, 2.0);
    treesGroup.add(pine);
  });
  tagGroup(treesGroup, 'trees-grove', clickableGroups);
  root.add(treesGroup);

  // Helper for charming rounded low-poly fruit/shade trees
  function createLowPolyTree(x: number, z: number, scale = 1, withMangoes = false): THREE.Group {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 2.6, 7), matTrunk);
    trunk.position.y = 1.3;
    tree.add(trunk);

    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), rand() > 0.5 ? matLeafMid : matLeafDark);
    crown1.position.set(0, 3.45, 0);
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.02, 0), matLeafBright);
    crown2.position.set(0.65, 4.1, 0.35);
    const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), matLeafMid);
    crown3.position.set(-0.68, 3.85, -0.35);
    tree.add(crown1, crown2, crown3);

    if (withMangoes) {
      for (let m = 0; m < 4; m++) {
        const ang = (m / 4) * Math.PI * 2;
        const mango = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), makeMat('#fbbf24', 0.55));
        mango.scale.set(0.85, 1.25, 0.85);
        mango.position.set(Math.cos(ang) * 1.15, 2.65, Math.sin(ang) * 1.15);
        tree.add(mango);
      }
    }
    addContactShadow(x, z, 1.9 * scale, 1.9 * scale);
    return tree;
  }

  // =========================================================
  // 31. ต้นมะม่วง (Mango Trees along Left/West Border!)
  // =========================================================
  const mangoGroup = new THREE.Group();
  [
    [-30.5, 1.5, 1.05],
    [-30.2, 6.2, 1.15],
    [-30.5, 11.2, 0.96],
    [-29.2, -9.8, 0.92],
  ].forEach(([tx, tz, sc]) => {
    mangoGroup.add(createLowPolyTree(tx, tz, sc, true));
  });
  tagGroup(mangoGroup, 'mango-tree', clickableGroups);
  root.add(mangoGroup);

  // =========================================================
  // 32. รั้วต้นมะขาม (Tamarind Tree Row along East Fence!)
  // =========================================================
  const tamarindGroup = new THREE.Group();
  [
    [26.2, -10.5, 0.98],
    [26.0, -5.0, 1.12],
    [26.6, 0.5, 0.95],
    [26.2, 12.2, 0.88],
    [27.2, -15.5, 0.92],
  ].forEach(([tx, tz, sc]) => {
    tamarindGroup.add(createLowPolyTree(tx, tz, sc, false));
  });
  tagGroup(tamarindGroup, 'tamarind-fence', clickableGroups);
  root.add(tamarindGroup);

  // =========================================================
  // 33. STREETLAMPS (เสาไฟโซลาร์เซลล์ทางเดิน — Bright warm glow at night!)
  // =========================================================
  const lampPositions: [number, number][] = [
    [-7.8, 12.0],
    [-2.2, 12.0],
    [-8.5, 2.2],
    [-1.5, 2.2],
    [-19.2, 10.2],
    [-19.2, -1.5],
    [7.8, 11.4],
    [17.5, 11.4],
    [2.5, -2.5],
  ];
  const lampBulbMat = createNightGlowMat('#fef9c3', '#f59e0b');
  lampGlowMats.push(lampBulbMat);

  lampPositions.forEach(([lx, lz], i) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 6), matIron);
    base.position.y = 0.175;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 6), matIron);
    pole.position.y = 1.8;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 7), matIron);
    shade.position.y = 3.55;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampBulbMat);
    bulb.position.y = 3.32;
    lamp.add(base, pole, shade, bulb);
    root.add(lamp);

    // Budget-friendly point lights on key lamps along main walkways
    if (i === 2 || i === 4 || i === 6) {
      registerNightPointLight(lx, 3.2, lz, '#fde68a', 4.2, 12);
    }
  });

  // =========================================================
  // 34. DECORATIVE INSTANCED BUSHES & GRASS TUFTS
  // =========================================================
  const bushCoords: [number, number][] = [
    [-20.8, 14.5],
    [-19.5, 7.6],
    [-19.8, 0.2],
    [-20.5, -7.2],
    [-10.2, 10.6],
    [-9.5, -4.5],
    [-1.2, 11.4],
    [1.8, 8.8],
    [1.4, -4.8],
    [14.8, -3.6],
    [16.2, 5.2],
    [1.5, 11.4],
    [-12.2, 14.8],
    [-29.2, 16.5],
    [15.8, 15.8],
    [22.4, 14.2],
  ];
  const bushGeo = new THREE.DodecahedronGeometry(0.55, 0);
  const bushInst = new THREE.InstancedMesh(bushGeo, matLeafMid, bushCoords.length * 2);
  bushInst.castShadow = true;
  bushInst.receiveShadow = true;
  let bi = 0;
  const bColor = new THREE.Color();
  bushCoords.forEach(([bx, bz]) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(bx + k * 0.45 - 0.2, 0.34, bz + (k === 1 ? 0.25 : 0));
      dummy.rotation.set(rand(), rand(), rand());
      const sc = 0.72 + rand() * 0.45;
      dummy.scale.set(sc * 1.15, sc * 0.78, sc);
      dummy.updateMatrix();
      bushInst.setMatrixAt(bi, dummy.matrix);
      bColor.setHex(bi % 2 === 0 ? 0x5ea348 : 0x7bc455);
      bushInst.setColorAt(bi, bColor);
      bi++;
    }
  });
  bushInst.instanceMatrix.needsUpdate = true;
  bushInst.computeBoundingSphere();
  root.add(bushInst);

  // =========================================================
  // 35. LIVING AMBIENT DETAILS: Clouds, Butterflies & Night Fireflies
  // =========================================================
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 2);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2 + rand() * 1.2, 1), cloudMat);
      m.position.set((p - 1.2) * 2.4, (p % 2) * 0.6, (rand() - 0.5) * 1.4);
      m.scale.set(1.2, 0.62, 0.95);
      cg.add(m);
    }
    const baseX = -38 + i * 16;
    cg.position.set(baseX, 23 + (i % 3) * 3.5, -24 + (i % 4) * 11);
    root.add(cg);
    clouds.push({ mesh: cg, speed: 0.7 + rand() * 0.6, baseX, range: 52 });
  }

  // Daytime butterflies fluttering near flowers & vegetable plots
  const bflyPalette = ['#facc15', '#f472b6', '#fb923c', '#38bdf8'];
  for (let i = 0; i < 8; i++) {
    const bGroup = new THREE.Group();
    const wMat = makeMat(bflyPalette[i % bflyPalette.length], 0.5, 0.0, true, { side: THREE.DoubleSide });
    const wGeo = new THREE.PlaneGeometry(0.28, 0.22);
    const lWing = new THREE.Mesh(wGeo, wMat);
    lWing.position.x = -0.14;
    const rWing = new THREE.Mesh(wGeo, wMat);
    rWing.position.x = 0.14;
    bGroup.add(lWing, rWing);

    const cx = i < 4 ? -5 + (rand() - 0.5) * 6 : 8 + (rand() - 0.5) * 8;
    const cz = i < 4 ? 6 + (rand() - 0.5) * 6 : 2 + (rand() - 0.5) * 8;
    const h = 1.6 + rand() * 1.8;
    bGroup.position.set(cx, h, cz);
    root.add(bGroup);
    butterflies.push({
      mesh: bGroup,
      leftWing: lWing,
      rightWing: rWing,
      centerX: cx,
      centerZ: cz,
      radius: 1.5 + rand() * 2.0,
      speed: 1.2 + rand() * 0.8,
      phase: rand() * Math.PI * 2,
      height: h,
    });
  }

  // Nighttime fireflies gently bobbing around the coral vine arch & Khlong Sai Kai!
  const ffCount = 38;
  const ffPositions = new Float32Array(ffCount * 3);
  const ffBasePositions = new Float32Array(ffCount * 3);
  for (let i = 0; i < ffCount; i++) {
    const x = i < 18 ? -12 + rand() * 14 : 4 + rand() * 22;
    const z = i < 18 ? -2 + rand() * 14 : 2 + rand() * 14;
    const y = 0.8 + rand() * 3.4;
    ffPositions[i * 3] = x;
    ffPositions[i * 3 + 1] = y;
    ffPositions[i * 3 + 2] = z;
    ffBasePositions[i * 3] = x;
    ffBasePositions[i * 3 + 1] = y;
    ffBasePositions[i * 3 + 2] = z;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = new THREE.PointsMaterial({
    color: '#fef08a',
    size: 0.42,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const fireflyPoints = new THREE.Points(ffGeo, ffMat);
  root.add(fireflyPoints);

  return {
    root,
    clickableGroups,
    lampGlowMats,
    buildingWindowMats,
    nightPointLights,
    waterTextures,
    swimmingFish,
    chickens,
    pigs,
    frogs,
    butterflies,
    fireflyPoints,
    fireflyBasePositions: ffBasePositions,
    fireflyMat: ffMat,
    clouds,
    cloudMat,
    disposables,
  };
}
