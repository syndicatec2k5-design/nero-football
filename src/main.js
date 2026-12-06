import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game-view');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10251e);
scene.fog = new THREE.Fog(0x10251e, 38, 90);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 160);
camera.position.set(0, 29, 34);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceeff, 0x27412d, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2.3);
sun.position.set(-12, 24, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const grass = new THREE.Mesh(new THREE.PlaneGeometry(34, 52), new THREE.MeshStandardMaterial({ color: 0x28623c, roughness: 1 }));
grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

const lineMat = new THREE.MeshBasicMaterial({ color: 0xe8eee4 });
function line(x1,z1,x2,z2,w=0.09){
  const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.025,len),lineMat);
  m.position.set((x1+x2)/2,0.025,(z1+z2)/2);
  m.rotation.y=Math.atan2(dx,dz);
  scene.add(m);
}
line(-16,-25,16,-25);line(16,-25,16,25);line(16,25,-16,25);line(-16,25,-16,-25);
line(-16,0,16,0);
const circle=new THREE.Mesh(new THREE.RingGeometry(5.9,6.02,64),lineMat);circle.rotation.x=-Math.PI/2;circle.position.y=.03;scene.add(circle);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.13,20),lineMat);spot.rotation.x=-Math.PI/2;spot.position.y=.035;scene.add(spot);
for(const z of [-25,25]){
  line(-7.3,z===-25?-25:-25,7.3,z===-25?-25:-25);
  const box=new THREE.Mesh(new THREE.BoxGeometry(14.6,.03,5.5),new THREE.MeshBasicMaterial({color:0xe8eee4,wireframe:true}));
  box.position.set(0,.025,z===-25?-22.25:22.25);scene.add(box);
}
for(let i=0;i<13;i++){
  const stripe=new THREE.Mesh(new THREE.PlaneGeometry(34,4),new THREE.MeshBasicMaterial({color:i%2?0x28623c:0x2d6b41,side:THREE.DoubleSide}));
  stripe.rotation.x=-Math.PI/2;stripe.position.set(0,.012,-24+i*4);scene.add(stripe);
}
function makePlayer(color,x,z){
  const group=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,roughness:.72});
  const skin=new THREE.MeshStandardMaterial({color:0xb9825e,roughness:.85});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.65,4,8),mat);body.position.y=1.15;body.castShadow=true;group.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),skin);head.position.y=1.92;head.castShadow=true;group.add(head);
  for(const side of [-1,1]){
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.62,3,6),new THREE.MeshStandardMaterial({color:0xe8e9e7}));
    leg.position.set(side*.18,.43,0);leg.castShadow=true;group.add(leg);
  }
  group.position.set(x,0,z);scene.add(group);return group;
}
const home=[],away=[];
for(let i=0;i<11;i++){
  const row=Math.floor(i/4),col=i%4;
  home.push(makePlayer(0xd4ad57,-10+col*3.2,-17+row*7));
  away.push(makePlayer(0x398fc8,-10+col*3.2,17-row*7));
}
const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,24,16),new THREE.MeshStandardMaterial({color:0xf5f5ed,roughness:.48}));
ball.position.set(0,.34,0);ball.castShadow=true;scene.add(ball);
const ballVelocity=new THREE.Vector3();
let controlled=home[9];
const keys=new Set();
addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function resize(){const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(mount);resize();
let last=performance.now(),elapsed=0;
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;
  const move=new THREE.Vector3();
  if(keys.has('w')||keys.has('arrowup'))move.z-=1;
  if(keys.has('s')||keys.has('arrowdown'))move.z+=1;
  if(keys.has('a')||keys.has('arrowleft'))move.x-=1;
  if(keys.has('d')||keys.has('arrowright'))move.x+=1;
  if(move.lengthSq()>0){move.normalize();controlled.position.addScaledVector(move,dt*7);controlled.position.x=THREE.MathUtils.clamp(controlled.position.x,-15,15);controlled.position.z=THREE.MathUtils.clamp(controlled.position.z,-24,24);controlled.rotation.y=Math.atan2(move.x,move.z);}
  const toBall=new THREE.Vector3(ball.position.x-controlled.position.x,0,ball.position.z-controlled.position.z);
  if(toBall.length()<1.5&&move.lengthSq()>0){ballVelocity.addScaledVector(move,dt*13);ballVelocity.y=Math.max(ballVelocity.y,1.8);}
  if(keys.has(' ')){if(toBall.length()<2){ballVelocity.add(new THREE.Vector3(0,0,-15));keys.delete(' ');}}
  if(keys.has('e')){if(toBall.length()<2){ballVelocity.add(new THREE.Vector3(0,0,-7));keys.delete('e');}}
  ball.position.addScaledVector(ballVelocity,dt);
  ballVelocity.multiplyScalar(Math.pow(.985,dt*60));
  if(ball.position.y>.32){ballVelocity.y-=9.81*dt;ball.position.y+=ballVelocity.y*dt;if(ball.position.y<.32){ball.position.y=.32;ballVelocity.y*=-.48;}}
  ball.position.x=THREE.MathUtils.clamp(ball.position.x,-16,16);
  ball.position.z=THREE.MathUtils.clamp(ball.position.z,-25,25);
  ball.rotation.x+=ballVelocity.z*dt;ball.rotation.z-=ballVelocity.x*dt;
  for(const p of away){const dx=ball.position.x-p.position.x,dz=ball.position.z-p.position.z,d=Math.hypot(dx,dz);if(d<1.05&&d>.001){p.position.x+=dx/d*dt*1.8;p.position.z+=dz/d*dt*1.8;}}
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,controlled.position.x*.22,dt*2);
  camera.position.z=THREE.MathUtils.lerp(camera.position.z,controlled.position.z+34,dt*1.4);
  camera.lookAt(controlled.position.x*.15,0,controlled.position.z*.15);
  document.querySelector('#match-clock').textContent=new Date(elapsed*1000).toISOString().slice(14,19);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
document.querySelector('#loading').remove();
