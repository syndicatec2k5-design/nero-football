import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game-view');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07131b);
scene.fog = new THREE.Fog(0x07131b, 72, 145);

const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 220);
camera.position.set(0, 24, 29);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9eaff, 0x1b3526, 2.05));
const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
keyLight.position.set(-18, 34, 16);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -42;
keyLight.shadow.camera.right = 42;
keyLight.shadow.camera.top = 42;
keyLight.shadow.camera.bottom = -42;
keyLight.shadow.bias = -0.00025;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x9bcaff, 0.7);
fillLight.position.set(20, 15, -20);
scene.add(fillLight);

const mat = (color, roughness = 0.78, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const grassMat = mat(0x28663f, 1);
const pitch = new THREE.Mesh(new THREE.PlaneGeometry(34, 52), grassMat);
pitch.rotation.x = -Math.PI / 2;
pitch.receiveShadow = true;
scene.add(pitch);

// Alternating, subtly textured mowing bands.
for (let i = 0; i < 13; i++) {
  const band = new THREE.Mesh(new THREE.PlaneGeometry(34, 4), mat(i % 2 ? 0x2d7046 : 0x28643e, 1));
  band.rotation.x = -Math.PI / 2;
  band.position.set(0, 0.012, -24 + i * 4);
  band.receiveShadow = true;
  scene.add(band);
}

const paint = new THREE.MeshBasicMaterial({ color: 0xe9eee6 });
function pitchLine(x1, z1, x2, z2, width = 0.075) {
  const dx = x2 - x1, dz = z2 - z1;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.025, Math.hypot(dx, dz)), paint);
  mesh.position.set((x1 + x2) / 2, 0.035, (z1 + z2) / 2);
  mesh.rotation.y = Math.atan2(dx, dz);
  scene.add(mesh);
}
function ring(radius, tube, x, z, start = 0, length = Math.PI * 2) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 5, 72, length), paint);
  mesh.rotation.x = Math.PI / 2;
  mesh.rotation.z = start;
  mesh.position.set(x, 0.045, z);
  scene.add(mesh);
}
function spot(x, z) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.105, 16), paint);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.045, z);
  scene.add(mesh);
}
pitchLine(-16, -25, 16, -25); pitchLine(16, -25, 16, 25);
pitchLine(16, 25, -16, 25); pitchLine(-16, 25, -16, -25);
pitchLine(-16, 0, 16, 0);
ring(6, 0.045, 0, 0); spot(0, 0);
for (const end of [-1, 1]) {
  const z = end * 25;
  const boxZ = end * 19.5;
  pitchLine(-7.3, z, -7.3, boxZ); pitchLine(7.3, z, 7.3, boxZ);
  pitchLine(-7.3, boxZ, 7.3, boxZ);
  const sixZ = end * 22.4;
  pitchLine(-3.2, z, -3.2, sixZ); pitchLine(3.2, z, 3.2, sixZ);
  pitchLine(-3.2, sixZ, 3.2, sixZ);
  spot(0, end * 17.7);
  ring(1.15, 0.04, 0, end * 17.7, end === -1 ? 0.75 : 2.32, 1.64);
  // Goals: white posts, crossbar and a light net grid.
  const goalZ = end * 26.1;
  const postMat = mat(0xf0f2ed, 0.32, 0.15);
  for (const x of [-3.65, 3.65]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.35, 10), postMat);
    post.position.set(x, 1.17, goalZ); post.castShadow = true; scene.add(post);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 7.3, 10), postMat);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.34, goalZ); bar.castShadow = true; scene.add(bar);
  const netMat = new THREE.LineBasicMaterial({ color: 0xc8d5cf, transparent: true, opacity: 0.42 });
  const netPoints = [];
  for (let x = -3.6; x <= 3.61; x += 0.9) {
    netPoints.push(new THREE.Vector3(x, 0.05, goalZ + end * 1.8), new THREE.Vector3(x, 2.3, goalZ + end * 1.8));
    netPoints.push(new THREE.Vector3(x, 2.3, goalZ), new THREE.Vector3(x, 2.3, goalZ + end * 1.8));
  }
  for (let y = 0.35; y <= 2.31; y += 0.48) netPoints.push(new THREE.Vector3(-3.6, y, goalZ + end * 1.8), new THREE.Vector3(3.6, y, goalZ + end * 1.8));
  const netGeo = new THREE.BufferGeometry().setFromPoints(netPoints);
  scene.add(new THREE.LineSegments(netGeo, netMat));
}
for (const x of [-16, 16]) for (const z of [-25, 25]) ring(0.55, 0.035, x, z, z < 0 ? 0 : Math.PI / 2, Math.PI / 2);

// Original, detailed procedural footballers. Each side has its own tailored kit palette.
const skinTones = [0x8d563c, 0xb97853, 0xd39a72, 0x6f4434, 0xc58a68, 0x9e684d];
const homeKit = { shirt: 0xc49a3d, trim: 0x171b20, shorts: 0x171b20, socks: 0xc49a3d, accent: 0xf1d78c };
const awayKit = { shirt: 0x267db7, trim: 0xf1f4f5, shorts: 0xf1f4f5, socks: 0x267db7, accent: 0x9bd8f4 };
const bootMat = mat(0x111820, 0.45);
const whiteBoot = mat(0xe8edf1, 0.42);
const unitSphere = new THREE.SphereGeometry(1, 18, 14);
function addMesh(parent, geometry, material, position, scale) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function makeNumberTexture(number, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = color;
  ctx.font = '900 78px Arial';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 64, 67);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function makePlayer(kit, x, z, number, index) {
  const player = new THREE.Group();
  const shirtMat = mat(kit.shirt, 0.62);
  const trimMat = mat(kit.trim, 0.58);
  const shortsMat = mat(kit.shorts, 0.72);
  const sockMat = mat(kit.socks, 0.7);
  const skinMat = mat(skinTones[index % skinTones.length], 0.83);
  const hairMat = mat(index % 3 === 0 ? 0x171311 : 0x302019, 0.9);
  const torso = addMesh(player, new THREE.CapsuleGeometry(0.34, 0.48, 5, 12), shirtMat, [0, 1.25, 0], [1, 1, 0.72]);
  // Shoulder yoke and shirt piping.
  addMesh(player, new THREE.BoxGeometry(0.58, 0.11, 0.49), trimMat, [0, 1.58, 0]);
  for (const side of [-1, 1]) {
    const sleeve = addMesh(player, new THREE.CylinderGeometry(0.115, 0.14, 0.32, 12), trimMat, [side * 0.39, 1.43, 0]);
    sleeve.rotation.z = side * -0.28;
  }
  // Fine vertical kit panels, crest and number.
  for (const side of [-1, 1]) addMesh(player, new THREE.BoxGeometry(0.055, 0.68, 0.012), mat(kit.accent, 0.7), [side * 0.19, 1.25, -0.248]);
  addMesh(player, new THREE.SphereGeometry(0.075, 12, 10), mat(kit.accent, 0.45, 0.25), [-0.2, 1.48, -0.26], [1, 1.15, 0.25]);
  const numberPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.25), new THREE.MeshBasicMaterial({ map: makeNumberTexture(number, '#ffffff'), transparent: true, depthWrite: false }));
  numberPlane.position.set(0.11, 1.23, -0.265); player.add(numberPlane);
  // Neck, head, ears, face and hair.
  addMesh(player, new THREE.CylinderGeometry(0.09, 0.11, 0.17, 12), skinMat, [0, 1.72, 0]);
  const head = addMesh(player, unitSphere, skinMat, [0, 1.94, -0.015], [0.205, 0.255, 0.2]);
  addMesh(player, unitSphere, hairMat, [0, 2.085, 0.012], [0.207, 0.105, 0.205]);
  for (const side of [-1, 1]) addMesh(player, unitSphere, skinMat, [side * 0.205, 1.94, 0], [0.045, 0.065, 0.05]);
  addMesh(player, unitSphere, mat(0x241b18), [0, 1.91, -0.19], [0.095, 0.035, 0.022]);
  // Shorts and articulated legs.
  addMesh(player, new THREE.BoxGeometry(0.52, 0.27, 0.36), shortsMat, [0, 0.79, 0]);
  const limbs = [];
  for (const side of [-1, 1]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.72, 0);
    player.add(legPivot);
    addMesh(legPivot, new THREE.CapsuleGeometry(0.105, 0.36, 4, 10), skinMat, [0, -0.22, 0], [1, 1, 0.95]);
    addMesh(legPivot, new THREE.CylinderGeometry(0.095, 0.09, 0.31, 12), sockMat, [0, -0.52, 0]);
    addMesh(legPivot, new THREE.BoxGeometry(0.2, 0.1, 0.31), bootMat, [0, -0.7, -0.055]);
    limbs.push(legPivot);
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.37, 1.52, 0);
    player.add(armPivot);
    const arm = addMesh(armPivot, new THREE.CapsuleGeometry(0.085, 0.39, 4, 9), skinMat, [side * 0.025, -0.25, 0], [1, 1, 0.95]);
    arm.rotation.z = side * -0.12;
    addMesh(armPivot, new THREE.CylinderGeometry(0.09, 0.105, 0.16, 12), shirtMat, [side * 0.025, -0.055, 0]);
    limbs.push(armPivot);
  }
  player.position.set(x, 0, z);
  player.userData = { limbs, phase: index * 0.8, homeX: x, homeZ: z, number };
  scene.add(player);
  return player;
}

const home = [], away = [];
const homeFormation = [[0,-22],[-10,-16],[-3.5,-16],[3.5,-16],[10,-16],[-10,-8],[-3.3,-7],[3.3,-7],[10,-8],[-4,-2],[4,-2]];
const awayFormation = [[0,22],[-10,16],[-3.5,16],[3.5,16],[10,16],[-10,8],[-3.3,7],[3.3,7],[10,8],[-4,2],[4,2]];
for (let i = 0; i < 11; i++) {
  home.push(makePlayer(homeKit, homeFormation[i][0], homeFormation[i][1], i === 0 ? 1 : i + 1, i));
  away.push(makePlayer(awayKit, awayFormation[i][0], awayFormation[i][1], i === 0 ? 1 : i + 1, i + 2));
}
let controlled = home[9];
controlled.userData.isControlled = true;

// Match ball with a visible black panel pattern.
const ball = new THREE.Group();
const ballCore = addMesh(ball, new THREE.SphereGeometry(0.29, 28, 20), mat(0xf4f2e9, 0.34), [0, 0, 0]);
const panelMat = mat(0x20252b, 0.48);
for (let i = 0; i < 8; i++) {
  const a = i * Math.PI / 4;
  const patch = addMesh(ball, new THREE.SphereGeometry(0.292, 8, 6, a, 0.42, 0.6, 0.8), panelMat, [0, 0, 0]);
  patch.scale.set(1, 1, 1);
}
ball.position.set(0, 0.31, 0);
scene.add(ball);
const ballVelocity = new THREE.Vector3();
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.key.toLowerCase());
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

function resize() {
  const w = mount.clientWidth, h = mount.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(mount);
resize();

let last = performance.now(), elapsed = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - last) / 1000, 0.035);
  last = now; elapsed += dt;
  const move = new THREE.Vector3();
  if (keys.has('w') || keys.has('arrowup')) move.z -= 1;
  if (keys.has('s') || keys.has('arrowdown')) move.z += 1;
  if (keys.has('a') || keys.has('arrowleft')) move.x -= 1;
  if (keys.has('d') || keys.has('arrowright')) move.x += 1;
  const isMoving = move.lengthSq() > 0;
  if (isMoving) {
    move.normalize();
    controlled.position.addScaledVector(move, dt * 6.2);
    controlled.position.x = THREE.MathUtils.clamp(controlled.position.x, -15, 15);
    controlled.position.z = THREE.MathUtils.clamp(controlled.position.z, -24, 24);
    controlled.rotation.y = Math.atan2(move.x, move.z);
  }
  for (const team of [home, away]) for (const p of team) {
    const active = p === controlled;
    const moving = active && isMoving;
    const swing = moving ? Math.sin(elapsed * 12 + p.userData.phase) * 0.55 : Math.sin(elapsed * 2 + p.userData.phase) * 0.025;
    p.userData.limbs[0].rotation.x = swing;
    p.userData.limbs[1].rotation.x = -swing;
    p.userData.limbs[2].rotation.x = -swing * 0.72;
    p.userData.limbs[3].rotation.x = swing * 0.72;
    p.position.y = moving ? Math.abs(Math.sin(elapsed * 12 + p.userData.phase)) * 0.035 : 0;
  }
  const toBall = new THREE.Vector3(ball.position.x - controlled.position.x, 0, ball.position.z - controlled.position.z);
  if (toBall.length() < 1.35 && isMoving) {
    ballVelocity.addScaledVector(move, dt * 11);
    ballVelocity.y = Math.max(ballVelocity.y, 1.15);
  }
  if (keys.has(' ')) {
    if (toBall.length() < 2.1) { ballVelocity.add(new THREE.Vector3(0, 1.1, -17)); keys.delete(' '); }
  }
  if (keys.has('e')) {
    if (toBall.length() < 2.1) { ballVelocity.add(new THREE.Vector3(0, 0.55, -9)); keys.delete('e'); }
  }
  ball.position.addScaledVector(ballVelocity, dt);
  ballVelocity.x *= Math.pow(0.986, dt * 60);
  ballVelocity.z *= Math.pow(0.986, dt * 60);
  if (ball.position.y > 0.29) {
    ballVelocity.y -= 9.81 * dt;
    ball.position.y += ballVelocity.y * dt;
    if (ball.position.y < 0.29) { ball.position.y = 0.29; ballVelocity.y *= -0.43; }
  }
  ball.position.x = THREE.MathUtils.clamp(ball.position.x, -16, 16);
  ball.position.z = THREE.MathUtils.clamp(ball.position.z, -25, 25);
  ball.rotation.x += ballVelocity.z * dt * 1.5;
  ball.rotation.z -= ballVelocity.x * dt * 1.5;

  // Opponents close down the ball without breaking their basic formation.
  for (const p of away) {
    const dx = ball.position.x - p.position.x, dz = ball.position.z - p.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 5 && d > 0.001) {
      const pressure = Math.min(1, (5 - d) / 3);
      p.position.x += dx / d * dt * pressure * 1.7;
      p.position.z += dz / d * dt * pressure * 1.7;
    } else {
      p.position.x = THREE.MathUtils.lerp(p.position.x, p.userData.homeX, dt * 0.22);
      p.position.z = THREE.MathUtils.lerp(p.position.z, p.userData.homeZ, dt * 0.22);
    }
  }

  // Broadcast-style elevated sideline view, gently tracking the active play.
  const targetCam = new THREE.Vector3(controlled.position.x * 0.18, 22.5, controlled.position.z + 27);
  camera.position.lerp(targetCam, dt * 1.25);
  camera.lookAt(controlled.position.x * 0.18, 0, controlled.position.z - 1.5);
  const clock = document.querySelector('#match-clock');
  if (clock) clock.textContent = new Date(elapsed * 1000).toISOString().slice(14, 19);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
const loading = document.querySelector('#loading');
if (loading) loading.remove();
