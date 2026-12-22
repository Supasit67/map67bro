import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DEFAULT_CAMERA, MAP_LOCATIONS, MapLocation } from '../data/locations';
import { buildCampusWorld } from './buildWorld';

export interface CampusSceneController {
  focusLocation: (locationId: string) => void;
  resetOverview: () => void;
  setTimeOfDay: (hours: number) => void;
  setLabelsMode: (mode: 'primary' | 'all' | 'hidden') => void;
  registerLabelEl: (locationId: string, el: HTMLButtonElement | null) => void;
  dispose: () => void;
}

interface ColorStop {
  hour: number;
  sky: string;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  sunColor: string;
  sunInt: number;
  cloudTint: string;
  exposure: number;
}

const DAY_NIGHT_STOPS: ColorStop[] = [
  {
    hour: 0,
    sky: '#0c152b',
    hemiSky: '#1e3a5f',
    hemiGround: '#1a231c',
    hemiInt: 0.42,
    sunColor: '#93c5fd',
    sunInt: 0.48,
    cloudTint: '#334155',
    exposure: 0.92,
  },
  {
    hour: 5,
    sky: '#1e2948',
    hemiSky: '#475569',
    hemiGround: '#243020',
    hemiInt: 0.48,
    sunColor: '#fda4af',
    sunInt: 0.52,
    cloudTint: '#64748b',
    exposure: 0.96,
  },
  {
    hour: 6.5,
    sky: '#fbcfe8',
    hemiSky: '#fde68a',
    hemiGround: '#566d3e',
    hemiInt: 0.72,
    sunColor: '#fed7aa',
    sunInt: 1.25,
    cloudTint: '#ffedd5',
    exposure: 1.05,
  },
  {
    hour: 9.5,
    sky: '#bae6fd',
    hemiSky: '#e0f2fe',
    hemiGround: '#6e8c45',
    hemiInt: 0.95,
    sunColor: '#fffbeb',
    sunInt: 1.75,
    cloudTint: '#ffffff',
    exposure: 1.08,
  },
  {
    hour: 13,
    sky: '#a5ddf8',
    hemiSky: '#f0f9ff',
    hemiGround: '#759648',
    hemiInt: 1.05,
    sunColor: '#ffffff',
    sunInt: 1.9,
    cloudTint: '#ffffff',
    exposure: 1.1,
  },
  {
    hour: 17.2,
    sky: '#fdba74',
    hemiSky: '#fed7aa',
    hemiGround: '#5e6232',
    hemiInt: 0.74,
    sunColor: '#fb923c',
    sunInt: 1.45,
    cloudTint: '#fed7aa',
    exposure: 1.02,
  },
  {
    hour: 18.8,
    sky: '#312e81',
    hemiSky: '#4f46e5',
    hemiGround: '#1e2920',
    hemiInt: 0.5,
    sunColor: '#c4b5fd',
    sunInt: 0.6,
    cloudTint: '#475569',
    exposure: 0.96,
  },
  {
    hour: 21,
    sky: '#0e172a',
    hemiSky: '#1e3a5f',
    hemiGround: '#162019',
    hemiInt: 0.42,
    sunColor: '#93c5fd',
    sunInt: 0.5,
    cloudTint: '#334155',
    exposure: 0.92,
  },
  {
    hour: 24,
    sky: '#0c152b',
    hemiSky: '#1e3a5f',
    hemiGround: '#1a231c',
    hemiInt: 0.42,
    sunColor: '#93c5fd',
    sunInt: 0.48,
    cloudTint: '#334155',
    exposure: 0.92,
  },
];

// Reusable math objects outside animation loop (zero GC!)
const _tmpVec = new THREE.Vector3();
const _cA = new THREE.Color();
const _cB = new THREE.Color();
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createCampusScene(
  container: HTMLDivElement,
  callbacks: {
    onSelectLocation: (loc: MapLocation | null) => void;
    onContextLost?: () => void;
    onContextRestored?: () => void;
  },
): CampusSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color('#a5ddf8');
  scene.background = bgColor;
  const fog = new THREE.Fog('#a5ddf8', 85, 195);
  scene.fog = fog;

  // Procedural Studio Environment Reflection (RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();

  // Camera
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 420);
  camera.position.set(...DEFAULT_CAMERA.position);

  // OrbitControls (360° smooth orbit, zoom, pan)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...DEFAULT_CAMERA.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.minDistance = 9;
  controls.maxDistance = 105;
  controls.maxPolarAngle = Math.PI / 2 - 0.06; // Stay cleanly above terrain
  controls.minPolarAngle = 0.14;
  controls.update();

  // Lighting Rig (Key sun/moon + cool sky/ground Hemisphere + soft Rim)
  const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#6e8c45', 0.95);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fffbeb', 1.75);
  keyLight.position.set(36, 52, 28);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  const d = 46;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.camera.near = 5;
  keyLight.shadow.camera.far = 160;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.04;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#bae6fd', 0.42);
  rimLight.position.set(-34, 24, -28);
  scene.add(rimLight);

  // Visible Low-Poly Sun & Moon discs orbiting the sky
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#fde047' }),
  );
  scene.add(sunDisc);

  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#e2e8f0' }),
  );
  scene.add(moonDisc);

  // Starfield dome for magical nighttime sky
  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * (Math.PI * 0.44);
    const rad = 140;
    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    starPositions[i * 3 + 1] = Math.cos(phi) * rad + 8;
    starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#f8fafc',
    size: 1.5,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Build complete campus low-poly world
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const world = buildCampusWorld(maxAniso, isSoftwareGl);
  scene.add(world.root);

  // Pre-warm shaders on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Camera transition state
  let transitioning = false;
  let selectedId: string | null = null;
  let currentHour = 10.2;
  let nightFactor = 0;
  let labelsMode: 'primary' | 'all' | 'hidden' = 'primary';
  const labelEls = new Map<string, HTMLButtonElement>();
  const locById = new Map<string, MapLocation>(MAP_LOCATIONS.map((l) => [l.id, l]));

  function cancelTransition() {
    transitioning = false;
  }
  controls.addEventListener('start', cancelTransition);

  // Pointer click raycasting on 3D buildings (distinguish click vs orbit drag)
  const raycaster = new THREE.Raycaster();
  let downX = 0;
  let downY = 0;
  const onPointerDown = (e: PointerEvent) => {
    downX = e.clientX;
    downY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_pointer, camera);
    const hits = raycaster.intersectObjects(world.clickableGroups, true);
    if (hits.length > 0) {
      const id = hits[0].object.userData.locationId as string | undefined;
      if (id && locById.has(id)) {
        focusLocation(id);
      }
    }
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // WebGL context loss/restore safety
  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost?.();
  };
  const onContextRestored = () => {
    callbacks.onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  function applyLightingForHour(hour: number) {
    const h = ((hour % 24) + 24) % 24;
    currentHour = h;

    let a = DAY_NIGHT_STOPS[0];
    let b = DAY_NIGHT_STOPS[DAY_NIGHT_STOPS.length - 1];
    for (let i = 0; i < DAY_NIGHT_STOPS.length - 1; i++) {
      if (h >= DAY_NIGHT_STOPS[i].hour && h <= DAY_NIGHT_STOPS[i + 1].hour) {
        a = DAY_NIGHT_STOPS[i];
        b = DAY_NIGHT_STOPS[i + 1];
        break;
      }
    }
    const span = Math.max(b.hour - a.hour, 0.0001);
    const t = THREE.MathUtils.clamp((h - a.hour) / span, 0, 1);

    bgColor.copy(_cA.set(a.sky)).lerp(_cB.set(b.sky), t);
    fog.color.copy(bgColor);

    hemiLight.color.copy(_cA.set(a.hemiSky)).lerp(_cB.set(b.hemiSky), t);
    hemiLight.groundColor.copy(_cA.set(a.hemiGround)).lerp(_cB.set(b.hemiGround), t);
    hemiLight.intensity = THREE.MathUtils.lerp(a.hemiInt, b.hemiInt, t);

    keyLight.color.copy(_cA.set(a.sunColor)).lerp(_cB.set(b.sunColor), t);
    keyLight.intensity = THREE.MathUtils.lerp(a.sunInt, b.sunInt, t);

    world.cloudMat.color.copy(_cA.set(a.cloudTint)).lerp(_cB.set(b.cloudTint), t);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(a.exposure, b.exposure, t);

    // Sun & moon orbital arc across East (+X) to West (-X)
    const sunAngle = ((h - 6) / 12) * Math.PI; // 6am = 0 (horizon east), noon = PI/2, 6pm = PI (west)
    const sunX = Math.cos(sunAngle) * 76;
    const sunY = Math.sin(sunAngle) * 62;
    const sunZ = 30;
    sunDisc.position.set(sunX, sunY, sunZ);
    sunDisc.visible = sunY > -6;

    const moonAngle = sunAngle + Math.PI;
    const moonX = Math.cos(moonAngle) * 76;
    const moonY = Math.sin(moonAngle) * 62;
    moonDisc.position.set(moonX, moonY, -24);
    moonDisc.visible = moonY > -4;

    // Position directional shadow light toward sun during day, moon during night
    if (sunY > 4) {
      keyLight.position.set(sunX * 0.72, Math.max(sunY * 0.9, 14), sunZ * 0.9);
    } else {
      keyLight.position.set(moonX * 0.68, Math.max(moonY * 0.85, 18), -20);
    }

    // Smooth nightFactor (0 = full day, 1 = full night)
    if (h >= 17.3 && h <= 19.2) {
      nightFactor = THREE.MathUtils.smoothstep(h, 17.3, 19.2);
    } else if (h >= 5.2 && h <= 7.0) {
      nightFactor = 1 - THREE.MathUtils.smoothstep(h, 5.2, 7.0);
    } else if (h > 19.2 || h < 5.2) {
      nightFactor = 1;
    } else {
      nightFactor = 0;
    }

    scene.environmentIntensity = THREE.MathUtils.lerp(0.54, 0.14, nightFactor);
    starMat.opacity = nightFactor * 0.92;
    world.fireflyMat.opacity = nightFactor * 0.95;

    // Turn ON building windows & streetlamp globes warmly at dusk/night!
    world.lampGlowMats.forEach((m) => {
      m.emissiveIntensity = THREE.MathUtils.lerp(0.06, 2.5, nightFactor);
    });
    world.buildingWindowMats.forEach((m) => {
      m.emissiveIntensity = THREE.MathUtils.lerp(0.04, 1.85, nightFactor);
    });
    world.nightPointLights.forEach((entry) => {
      entry.light.intensity = entry.maxIntensity * nightFactor;
    });
  }

  applyLightingForHour(currentHour);

  function focusLocation(locationId: string) {
    const loc = locById.get(locationId);
    if (!loc) return;
    selectedId = locationId;
    const tx = loc.position[0] + (loc.targetOffset?.[0] ?? 0);
    const ty = loc.position[1] + (loc.targetOffset?.[1] ?? 1);
    const tz = loc.position[2] + (loc.targetOffset?.[2] ?? 0);
    _targetLook.set(tx, ty, tz);
    _targetCamPos.set(
      tx + loc.cameraOffset[0],
      ty + loc.cameraOffset[1],
      tz + loc.cameraOffset[2],
    );
    transitioning = true;
    callbacks.onSelectLocation(loc);
  }

  function resetOverview() {
    selectedId = null;
    _targetLook.set(...DEFAULT_CAMERA.target);
    _targetCamPos.set(...DEFAULT_CAMERA.position);
    transitioning = true;
    callbacks.onSelectLocation(null);
  }

  function updateFloatingLabels() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const camDist = camera.position.distanceTo(controls.target);

    for (const loc of MAP_LOCATIONS) {
      const el = labelEls.get(loc.id);
      if (!el) continue;

      if (labelsMode === 'hidden') {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const isSelected = loc.id === selectedId;
      // Show secondary labels when zoomed in closer or when "all" mode is enabled
      const shouldShow =
        isSelected || labelsMode === 'all' || loc.primary || camDist < 36;
      if (!shouldShow) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      _tmpVec.set(loc.position[0], loc.position[1] + loc.labelHeight, loc.position[2]);
      _tmpVec.project(camera);

      // Hide behind camera or way offscreen
      if (_tmpVec.z > 1 || _tmpVec.z < -1 || _tmpVec.x < -1.08 || _tmpVec.x > 1.08 || _tmpVec.y < -1.08 || _tmpVec.y > 1.08) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const x = (_tmpVec.x * 0.5 + 0.5) * w;
      const y = (-_tmpVec.y * 0.5 + 0.5) * h;

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = isSelected ? '1' : '0.95';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = isSelected ? '25' : String(Math.max(5, Math.round((1 - _tmpVec.z) * 15)));
    }
  }

  // Handle container resize
  const onResize = () => {
    const nw = Math.max(container.clientWidth, 1);
    const nh = Math.max(container.clientHeight, 1);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);

  // Animation loop with Software WebGL pacing guard
  let frameId = 0;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    elapsed += delta;

    // Smooth camera fly-to transition
    if (transitioning) {
      const k = 4.6;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, k, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, k, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, k, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, k, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, k, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, k, delta);

      if (
        camera.position.distanceTo(_targetCamPos) < 0.08 &&
        controls.target.distanceTo(_targetLook) < 0.08
      ) {
        transitioning = false;
      }
    }

    controls.update();

    // Animate water scrolling shimmer
    world.waterTextures.forEach((tex, i) => {
      tex.offset.x = (elapsed * (0.04 + i * 0.03)) % 1;
      tex.offset.y = (elapsed * 0.025) % 1;
    });

    // Animate swimming fish in both ponds
    for (const f of world.swimmingFish) {
      const ang = elapsed * f.speed + f.phase;
      const nx = f.centerX + Math.cos(ang) * f.radiusX;
      const nz = f.centerZ + Math.sin(ang) * f.radiusZ;
      const tx = -Math.sin(ang) * f.radiusX;
      const tz = Math.cos(ang) * f.radiusZ;
      f.mesh.position.set(nx, f.baseY + Math.sin(elapsed * 3 + f.phase) * 0.04, nz);
      f.mesh.rotation.y = Math.atan2(tx, tz);
    }

    // Animate pecking chickens
    for (const c of world.chickens) {
      const peck = Math.max(0, Math.sin(elapsed * c.speed + c.phase));
      c.mesh.rotation.x = peck * 0.42;
      c.mesh.position.y = c.baseY + Math.abs(Math.sin(elapsed * c.speed * 0.5 + c.phase)) * 0.05;
    }

    // Animate cute pigs gently bobbing
    for (const p of world.pigs) {
      p.mesh.position.y = p.baseY + Math.sin(elapsed * p.speed + p.phase) * 0.04;
      p.mesh.rotation.z = Math.sin(elapsed * 1.4 + p.phase) * 0.05;
    }

    // Animate tiny frog bobbing on lily pad
    for (const fr of world.frogs) {
      const hop = Math.max(0, Math.sin(elapsed * fr.speed + fr.phase) - 0.85) * 4;
      fr.mesh.position.y = fr.baseY + hop * 0.25;
    }

    // Animate drifting clouds
    for (const cl of world.clouds) {
      const shifted = ((cl.baseX + elapsed * cl.speed + cl.range) % (cl.range * 2)) - cl.range;
      cl.mesh.position.x = shifted;
    }

    // Butterflies visible during daytime only
    const showBfly = nightFactor < 0.65;
    for (const b of world.butterflies) {
      b.mesh.visible = showBfly;
      if (!showBfly) continue;
      const a = elapsed * b.speed + b.phase;
      const bx = b.centerX + Math.cos(a) * b.radius;
      const bz = b.centerZ + Math.sin(a * 1.3) * b.radius;
      b.mesh.position.set(bx, b.height + Math.sin(elapsed * 4 + b.phase) * 0.25, bz);
      b.mesh.rotation.y = -a;
      const flap = Math.sin(elapsed * 18 + b.phase) * 0.72;
      b.leftWing.rotation.y = flap;
      b.rightWing.rotation.y = -flap;
    }

    // Glowing fireflies gently drifting at night
    if (nightFactor > 0.05) {
      const attr = world.fireflyPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const base = world.fireflyBasePositions;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] = base[i] + Math.sin(elapsed * 0.8 + i) * 0.5;
        arr[i + 1] = base[i + 1] + Math.sin(elapsed * 1.4 + i * 0.7) * 0.45;
        arr[i + 2] = base[i + 2] + Math.cos(elapsed * 0.9 + i) * 0.5;
      }
      attr.needsUpdate = true;
    }

    renderer.render(scene, camera);
    updateFloatingLabels();

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    focusLocation,
    resetOverview,
    setTimeOfDay: (hours: number) => applyLightingForHour(hours),
    setLabelsMode: (mode: 'primary' | 'all' | 'hidden') => {
      labelsMode = mode;
      updateFloatingLabels();
    },
    registerLabelEl: (locationId: string, el: HTMLButtonElement | null) => {
      if (el) {
        labelEls.set(locationId, el);
      } else {
        labelEls.delete(locationId);
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelTransition);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      starGeo.dispose();
      starMat.dispose();
      world.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
