import * as THREE from 'three';
import { FBXLoader } from './vendor/examples/jsm/loaders/FBXLoader.js';

const stage = document.getElementById('avatar-stage');
const base = 'istra-ember-of-glasshouse';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fileSet = new Set(['.fbx', '-color.jpg', '-normal.jpg'].map(end => base + end));
const bonePos = bone => bone.getWorldPosition(new THREE.Vector3());

function aim(bone, end, direction) {
  if (!bone || !end) return;
  const current = bonePos(end).sub(bonePos(bone)).normalize();
  const turn = new THREE.Quaternion().setFromUnitVectors(current, direction.normalize());
  const parent = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));
  bone.updateWorldMatrix(true, true);
}

async function mount() {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,0.01,12);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000,0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{display:'block',width:'100%',height:'100%',position:'absolute',inset:'0',pointerEvents:'none',opacity:'0',transition:reduce.matches?'none':'opacity .55s ease',maskImage:'linear-gradient(black 77%,transparent 100%)'});
  stage.append(canvas);
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(url => {
    const filename = url.split(/[\\/]/).pop();
    if (!fileSet.has(filename)) throw new Error('Unexpected model resource');
    return '/models/' + filename;
  });
  const loader = new FBXLoader(manager);
  const loaded = new Promise((resolve,reject) => {
    manager.onLoad = resolve;
    manager.onError = url => reject(new Error('Cannot load '+url));
  });
  const [figure] = await Promise.all([loader.loadAsync('/models/'+base+'.fbx'),loaded]);
  const pivot = new THREE.Group();
  scene.add(pivot);
  pivot.add(figure);
  figure.updateWorldMatrix(true,true);
  const bounds = new THREE.Box3().setFromObject(figure, true);
  const scale = 1.8 / bounds.getSize(new THREE.Vector3()).y;
  if (!(scale>0 && isFinite(scale))) throw new Error('Invalid bounds');
  pivot.scale.setScalar(scale);
  const center = bounds.getCenter(new THREE.Vector3());
  pivot.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  const bones = {};
  let triangles=0;
  figure.traverse(node => {
    if (node.isBone) bones[node.name.replace(/^mixamorig:?/,'')] = node;
    if (!node.isMesh) return;
    node.frustumCulled = false;
    triangles += (node.geometry.index || node.geometry.attributes.position).count/3;
    for (const mat of [].concat(node.material)) {
      if(mat.map) {
        mat.color.set(0xffffff);
        mat.map.colorSpace=THREE.SRGBColorSpace;
        mat.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      }
      if(mat.normalMap) mat.normalScale.set(.72,.72);
      if(mat.specular) mat.specular.setRGB(.075,.085,.11);
      mat.shininess=34;
      mat.side=THREE.DoubleSide;
    }
  });
  pivot.updateMatrixWorld(true);
  for(const [side,s] of [['Left',1],['Right',-1]]) {
    aim(bones[side+'Arm'],bones[side+'ForeArm'],new THREE.Vector3(s*.24,-.97,-.03));
    aim(bones[side+'ForeArm'],bones[side+'Hand'],new THREE.Vector3(s*.07,-.97,.23));
  }
  const light = (color,intensity,x,y,z) => {
    const source = new THREE.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
  };
  scene.add(new THREE.HemisphereLight(0xe3edff,0x7a78c0,1.32));
  light(0xffefdf,2.1,-3,4,4);
  light(0x65cfff,1.05,3,1,2);
  light(0x38cfff,4.3,3,2,-2);
  light(0x9887ff,3.3,-3,1,-3);
  const controls = [['Spine2',1,.5],['Neck',2,1],['Head',5,3]].map(([key,yaw,pitch])=>{
    const bone=bones[key];
    if(!bone) return null;
    return {bone,initial:bone.quaternion.clone(),yaw,pitch};
  }).filter(Boolean);
  const timeStart=performance.now();
  const finePointer=matchMedia('(pointer:fine)');
  let visible=true, last=0, handle=0, x=0,y=0,tx=0,ty=0;
  let idleAt=performance.now()+4500;
  let lost=false;
  const paused=()=>lost||!visible||document.hidden||document.body.classList.contains('guide-open');
  const target = new THREE.Quaternion(), parent = new THREE.Quaternion();
  const euler = new THREE.Euler(0,0,0,'YXZ');
  const rad=Math.PI/180;
  const update = now => {
    if(paused()||renderer.getContext().isContextLost()) return;
    const time=reduce.matches || !finePointer.matches ? 0 : (now-timeStart)/1000;
    const ease=reduce.matches?1:1-Math.exp(-5*Math.min(.12,(now-last)/1000));
    last=now;
    x+=((reduce.matches?0:tx)-x)*ease; y+=((reduce.matches?0:ty)-y)*ease;
    pivot.rotation.y=-.21+x*.034;
    pivot.updateWorldMatrix(true,false);
    for(const {bone,initial,yaw,pitch} of controls) {
      bone.parent.getWorldQuaternion(parent);
      euler.set((pitch*y+.23*Math.sin(time*1.4))*rad,(yaw*x + yaw*.68)*rad,0);
      target.setFromEuler(euler);
      bone.quaternion.copy(parent.clone().invert()).multiply(target).multiply(parent).multiply(initial);
    }
    renderer.render(scene,camera);
    if(stage.dataset.state!=='ready') {
      Object.assign(stage.dataset,{state:'ready',bones:Object.keys(bones).length,triangles,tracks:controls.length,firstFrameMs:Math.round(performance.now())});
      canvas.style.opacity='1';
    }
  };
  const tick=now=>{
    handle=0;
    if(paused()||reduce.matches||renderer.getContext().isContextLost()) return;
    if(now-last>=32) update(now);
    if(Math.abs(tx-x)+Math.abs(ty-y)>.001 || (finePointer.matches && now<idleAt))
      handle=requestAnimationFrame(tick);
  };
  const restart=()=>{
    if(handle) cancelAnimationFrame(handle);
    handle=0;
    if(paused()) return;
    idleAt=performance.now()+3500;
    update(performance.now());
    if(!reduce.matches && visible && !document.hidden) handle=requestAnimationFrame(tick);
  };
  const fit=()=>{
    const {clientWidth:w,clientHeight:h}=stage;
    if(!w||!h) return;
    const span=Math.max(1.32,1.09*h/w);
    camera.left=-span*w/h/2;camera.right=-camera.left;
    camera.top=span/2;camera.bottom=-camera.top;
    camera.position.set(0,1.88-span*.5,4);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,w<480?1.25:1.5));
    renderer.setSize(w,h,false);
    restart();
  };
  fit();
  new ResizeObserver(fit).observe(stage);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}).observe(stage);
  document.addEventListener('visibilitychange',restart);
  document.addEventListener('istra:guide',restart);
  reduce.addEventListener('change',restart);
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduce.matches||paused()) return;
    idleAt=performance.now()+2500;
    const b=stage.getBoundingClientRect();
    tx=THREE.MathUtils.clamp((e.clientX-b.left-b.width/2)/b.width,-1,1);
    ty=THREE.MathUtils.clamp((e.clientY-b.top-b.height*.28)/b.height,-1,1);
    if(!handle) restart();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;if(!handle)restart()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stage.dataset.state='lost';canvas.style.opacity='0';restart()});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;restart()});
}
if(stage && (navigator.connection?.saveData || reduce.matches || (navigator.deviceMemory && navigator.deviceMemory<=2))) {
  stage.dataset.state='static';
} else if(stage) {
  stage.dataset.state='loading';
  mount().catch(error=>{
    stage.dataset.state='unavailable';
    stage.querySelector('canvas')?.remove();
    console.warn('Istra:',error);
  });
}
