import * as THREE from 'three';
import { FBXLoader } from './vendor/examples/jsm/loaders/FBXLoader.js';
import { rigMotion, duration, arrivalTime, clamp, smooth } from './motion.js?v=1.1';

const stage=document.getElementById('avatar-stage');
const orbit=stage.parentElement;
const pause=document.getElementById('avatar-pause');
const replay=document.getElementById('avatar-replay');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const base='istra-ember-of-glasshouse';
const files=new Set(['.fbx','-color.jpg','-normal.jpg'].map(end=>base+end));
const tau=Math.PI*2;
const signed=x=>Math.max(-1,Math.min(1,x));
const range=(a,b)=>a+(b-a)*Math.random();
function aim(start,end,dir) {
  const world=new THREE.Vector3(), child=new THREE.Vector3();
  start.getWorldPosition(world);end.getWorldPosition(child);
  const rotation=new THREE.Quaternion().setFromUnitVectors(child.sub(world).normalize(),dir.normalize());
  const parent=start.parent.getWorldQuaternion(new THREE.Quaternion());
  start.quaternion.premultiply(parent.clone().invert().multiply(rotation).multiply(parent));
  start.updateWorldMatrix(true,true);
}

function report(state) {
  stage.dataset.state=state;
  for(const button of [replay,pause]) button.disabled=state!=='ready';
  if(state!=='ready') {
    orbit.classList.remove('is-entering');
    orbit.style.setProperty('--arrival-glow','0');
    orbit.style.setProperty('--land-ring','0');
  }
}

// Streaks follow the perspective camera's depth axis, with the same origin as the galaxy.
function warp(scene) {
  const n=112, geometry=new THREE.BufferGeometry();
  const coords=new THREE.BufferAttribute(new Float32Array(n*6),3);
  const colors=new THREE.BufferAttribute(new Float32Array(n*6),3);
  const rays=Array.from({length:n},(_,i)=>{
    const a=Math.random()*tau,r=range(.32,2.7),blue=i%3===0;
    colors.setXYZ(2*i,.015,.03,.10);
    colors.setXYZ(2*i+1,blue ? .54 : .22,blue ? .34 : .91,1);
    return {x:r*Math.cos(a),y:r*Math.sin(a),off:Math.random(),v:range(.66,1.25)};
  });
  geometry.setAttribute('position',coords);
  geometry.setAttribute('color',colors);
  const material=new THREE.LineBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const lines=new THREE.LineSegments(geometry,material);
  lines.frustumCulled=false;
  scene.add(lines);
  return (seconds,amount)=>{
    lines.visible=amount>.001;
    if(!lines.visible)return;
    material.opacity=amount*.78;
    rays.forEach(({x,y,off,v},i)=>{
      const z=-12+15*((off+seconds*v*.62)%1);
      coords.setXYZ(i*2,x,.95+y,z-1.65*amount);
      coords.setXYZ(i*2+1,x,.95+y,z);
    });
    coords.needsUpdate=true;
  };
}

async function mount() {
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(26,1,.05,42);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:0,pointerEvents:'none',opacity:'0'});
  stage.append(canvas);
  const manager=new THREE.LoadingManager();
  manager.setURLModifier(url=>{
    const file=url.split(/[\\/]/).pop();
    if(!files.has(file)) throw new Error('Unexpected model resource');
    return './models/'+file;
  });
  const textures=new Promise((resolve,reject)=>{
    manager.onLoad=resolve;
    manager.onError=url=>reject(new Error('Failed to load '+url));
  });
  const [figure]=await Promise.all([new FBXLoader(manager).loadAsync('./models/'+base+'.fbx'),textures]);
  const actor=new THREE.Group(), pivot=new THREE.Group();
  scene.add(actor);actor.add(pivot);pivot.add(figure);
  figure.updateWorldMatrix(true,true);
  const bounds=new THREE.Box3().setFromObject(figure,true);
  const scale=1.8/bounds.getSize(new THREE.Vector3()).y;
  if(!Number.isFinite(scale)||scale<=0) throw new Error('Empty model');
  const center=bounds.getCenter(new THREE.Vector3());
  pivot.scale.setScalar(scale);
  pivot.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  const bones={};
  let triangles=0;
  figure.traverse(node=>{
    if(node.isBone) bones[node.name.replace(/^mixamorig:?/,'')]=node;
    if(!node.isMesh) return;
    node.frustumCulled=false;
    triangles+=(node.geometry.index||node.geometry.attributes.position).count/3;
    for(const mat of [].concat(node.material)) {
      if(mat.map){
        mat.color.set(0xffffff);mat.map.colorSpace=THREE.SRGBColorSpace;
        mat.map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
      }
      if(mat.normalMap)mat.normalScale.set(.72,.72);
      if(mat.specular)mat.specular.setRGB(.075,.085,.11);
      mat.shininess=34;
      mat.side=THREE.DoubleSide;
    }
  });
  pivot.updateWorldMatrix(true,true);
  for(const [side,s] of [['Left',1],['Right',-1]]) {
    aim(bones[side+'Arm'],bones[side+'ForeArm'],new THREE.Vector3(s*.24,-.97,-.03));
    aim(bones[side+'ForeArm'],bones[side+'Hand'],new THREE.Vector3(s*.07,-.97,.23));
  }
  const pose=rigMotion(bones,pivot,aim);
  const light=(color,intensity,x,y,z)=>{
    const obj=new THREE.DirectionalLight(color,intensity);
    obj.position.set(x,y,z);
    scene.add(obj);return obj;
  };
  scene.add(new THREE.HemisphereLight(0xe3edff,0x7a78c0,1.32));
  light(0xffefdf,2.1,-3,4,4);
  light(0x65cfff,1.05,3,1,2);
  const rim=light(0x38cfff,4.3,3,2,-2);
  light(0x9887ff,3.3,-3,1,-3);
  const streaks=warp(scene);
  const footprints=new THREE.Mesh(new THREE.RingGeometry(.42,.425,96),new THREE.MeshBasicMaterial({
    color:0x85daff,side:THREE.DoubleSide,transparent:true,opacity:.48,depthWrite:false
  }));
  footprints.rotation.x=-Math.PI/2;
  scene.add(footprints);

  const startYaw=-.20;
  let yaw=startYaw, entry=still.matches?arrivalTime:0, clock=0;
  let paused=still.matches, manualPause=false, visible=false, lost=false, raf=0,last=0;
  let nextAt=arrivalTime+range(.55,1.6), performanceName='', started=0, previous='';
  let x=0,y=0, targetX=0,targetY=0,drag=null, lastTap=-1;
  let prevPhase='',lastGlow=-1,lastRing=-1;
  const actions=Object.keys(duration);
  const blocked=()=>lost||!visible||document.hidden||document.body.classList.contains('guide-open');
  function syncPause() {
    const label=paused?'继续动画':'暂停动画';
    pause.setAttribute('aria-pressed',String(paused));
    pause.setAttribute('aria-label',label);
    pause.title=label;
    orbit.classList.toggle('is-paused',paused);
    stage.dataset.paused=String(paused);
  }
  function perform() {
    const choices=actions.filter(a=>a!==previous);
    performanceName=previous===''?'wave':choices[Math.floor(Math.random()*choices.length)];
    previous=performanceName;
    started=clock;
    nextAt=clock+duration[performanceName]+range(9,24);
  }
  function update(dt) {
    if(!paused && !drag?.active){
      clock+=dt;
      entry=Math.min(arrivalTime,entry+dt);
      if(performanceName && clock-started>=duration[performanceName])performanceName='';
      if(entry===arrivalTime && !performanceName && clock>=nextAt)perform();
      const damp=1-Math.exp(-5*dt);
      x+=(targetX-x)*damp;
      y+=(targetY-y)*damp;
    }
    // Pose and foot locking use unscaled world space before the stage transform.
    actor.position.set(0,0,0);actor.rotation.set(0,0,0);actor.scale.setScalar(1);
    actor.updateMatrixWorld();
    const state=pose(clock,entry,performanceName,clock-started,x,y);
    const opening=smooth(.12,.55,entry);
    const travel=clamp((entry-.26)/2.54);
    // Travel at an even pace through depth, then ease the last two steps.
    const remaining=travel<.8?1-travel/.9:(1-travel)**2/.36;
    const glow=smooth(0,.31,entry)*(1-smooth(.39,2.64,entry));
    const landing=clamp((clock-2.66)/.78);
    const displacement=remaining*7.25;
    actor.position.set(-.62*remaining+state.stride*.022*Math.sin(clock*8.72),state.height+(.94*(1-opening)), -displacement);
    actor.rotation.y=yaw+.39*remaining+.03*state.sway;
    actor.scale.setScalar(Math.max(.001,opening));
    actor.visible=opening>.005;
    footprints.visible=entry>=2.52;
    footprints.material.opacity=.38*smooth(2.52,2.95,entry);
    rim.intensity=4.3+glow*4.4;
    streaks(entry,glow);
    if(glow!==lastGlow) {orbit.style.setProperty('--arrival-glow',glow.toFixed(3));lastGlow=glow;}
    if(landing!==lastRing) {orbit.style.setProperty('--land-ring',landing.toFixed(3));lastRing=landing;}
    const phase=entry<arrivalTime?'entering':performanceName||'standing';
    if(phase!==prevPhase) {
      stage.dataset.phase=phase;
      orbit.classList.toggle('is-entering',phase==='entering');
      prevPhase=phase;
    }
    renderer.render(scene,camera);
    if(stage.dataset.state!=='ready') {
      report('ready');
      Object.assign(stage.dataset,{bones:Object.keys(bones).length,triangles,firstFrameMs:Math.round(performance.now())});
      canvas.style.opacity='1';
    }
  }
  function frame(now) {
    raf=0;
    if(blocked())return;
    const fast=entry<arrivalTime||performanceName||drag?.active||Math.abs(targetX-x)+Math.abs(targetY-y)>.02;
    if(!last||now-last>=(fast?25:60)) {
      const dt=last?Math.min(.095,Math.max(0,(now-last)/1000)):0;
      last=now;update(dt);
    }
    if(!paused && !drag?.active)raf=requestAnimationFrame(frame);
  }
  function restart(){
    if(raf)cancelAnimationFrame(raf);
    last=raf=0;
    if(!blocked())raf=requestAnimationFrame(frame);
  }
  function fit(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;
    const span=Math.max(2.09,1.19/camera.aspect);
    camera.position.set(0,.94,span/(2*Math.tan(camera.fov*Math.PI/360)));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,w<480?1.25:1.5));
    renderer.setSize(w,h,false);
    restart();
  }
  function rotateTo(angle){
    // Rotate the exact frame the visitor paused. Only skip a still-invisible opening.
    if(!paused && entry<.5) { entry=arrivalTime; clock=arrivalTime+.8; }
    yaw=angle;
    targetX=targetY=0;
    stage.dataset.rotation=String(Math.round(yaw*360/tau));
    if(!paused) nextAt=clock+range(6,13);
    restart();
  }
  function runAgain(){
    paused=manualPause=false;syncPause();
    yaw=startYaw;entry=clock=0;performanceName='';previous='';
    x=y=targetX=targetY=0;
    stage.dataset.rotation=String(Math.round(yaw*360/tau));
    nextAt=arrivalTime+range(.55,1.6);
    restart();
  }
  function toggle() {
    paused=manualPause=!paused;
    syncPause();restart();
  }
  function tap(){
    if(!paused && entry===arrivalTime && !performanceName && performance.now()-lastTap>350){
      lastTap=performance.now();perform();restart();
    }
  }
  stage.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0 || drag || stage.dataset.state!=='ready')return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:yaw,active:false};
    if(stage.hasPointerCapture(event.pointerId)===false) {
      try{stage.setPointerCapture(event.pointerId);}catch{}
    }
  });
  stage.addEventListener('pointermove',event=>{
    if(!drag || drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(Math.abs(dy)>Math.abs(dx) && event.pointerType!=='mouse'){ drag=null;return; }
      drag.active=true;
      stage.classList.add('is-dragging');
    }
    rotateTo(drag.start+dx/stage.clientWidth*tau);
  });
  function release(event) {
    if(!drag || (event.pointerId!=null && event.pointerId!==drag.id))return;
    const clicked=!drag.active && event.type==='pointerup' && Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6;
    drag=null;
    stage.classList.remove('is-dragging');
    if(clicked)tap();
    restart();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
  window.addEventListener('blur',release);
  stage.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    switch(event.key){
      case 'ArrowRight':rotateTo(yaw+tau/24);break;
      case 'ArrowLeft':rotateTo(yaw-tau/24);break;
      case 'Home':rotateTo(0);break;
      case 'Enter':tap();break;
      case ' ':if(!event.repeat)toggle();break;
      default:return;
    }
    event.preventDefault();
  });
  pause.addEventListener('click',toggle);
  replay.addEventListener('click',runAgain);
  document.addEventListener('visibilitychange',restart);
  document.addEventListener('istra:guide',restart);
  still.addEventListener('change',()=>{
    if(still.matches){paused=true;entry=arrivalTime;performanceName='';clock=5;nextAt=clock+range(8,15);x=y=0;}
    else paused=manualPause;
    syncPause();restart();
  });
  window.addEventListener('pointermove',event=>{
    if(drag||paused||event.pointerType!=='mouse'||blocked())return;
    const b=stage.getBoundingClientRect();
    targetX=signed((event.clientX-b.left-b.width*.5)/b.width);
    targetY=signed((event.clientY-b.top-b.height*.3)/b.height);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{targetX=targetY=0});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;report('lost');restart()});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;restart()});
  syncPause();
  stage.dataset.rotation=String(Math.round(yaw*360/tau));
  fit();
  if ('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);
  else window.addEventListener('resize',fit);
  if ('IntersectionObserver' in window){
    new IntersectionObserver(([item])=>{
      visible=item.isIntersecting && item.intersectionRatio>=.32;
      restart();
    },{threshold:[0,.32,.5]}).observe(stage);
  }else{visible=true;restart()}
}
function start() {
  stage.removeEventListener('click', start);
  stage.removeEventListener('keydown', activate);
  report('loading');
  const timer=setTimeout(()=>{if(stage.dataset.state==='loading')report('unavailable')},15000);
  mount().catch(error=>{
    stage.querySelector('canvas')?.remove();
    report('unavailable');
    console.warn('Istra:',error);
  }).finally(()=>clearTimeout(timer));
}
function activate(event) {
  if(event.key==='Enter'||event.key===' '){event.preventDefault();start();}
}
if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory<=2)) {
  report('static');
  stage.addEventListener('click',start);
  stage.addEventListener('keydown',activate);
} else start();
