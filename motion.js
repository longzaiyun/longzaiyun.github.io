import * as THREE from 'three';

// Local XYZ rotations, in degrees, from the approved Sculta reference rig.
// The FBX keeps its original mesh and skin. Map the reference axes into each parent.
const approach = {
  times: [0,0.06,0.12,0.18,0.24,0.3,0.36,0.42,0.48,0.54,0.6,0.66,0.72],
  LeftUpLeg: [[-27,0,0],[-21,0,0],[-8,0,0],[9,0,0],[22,0,0],[24,0,0],[17,0,0],[2,0,0],[-21,0,0],[-41,0,0],[-51,0,0],[-44,0,0],[-27,0,0]],
  LeftLeg: [[20,0,0],[38,0,0],[37,0,0],[27,0,0],[19,0,0],[36,0,0],[64,0,0],[91,0,0],[104,0,0],[91,0,0],[66,0,0],[36,0,0],[20,0,0]],
  LeftFoot: [[7,0,0],[-17,0,0],[-29,0,0],[-36,0,0],[-35,0,0],[-35,0,0],[-29,0,0],[-33,0,0],[-38,0,0],[-27,0,0],[-11,0,0],[8,0,0],[7,0,0]],
  LeftArm: [[23,-9,0],[18,-9,0],[6,-9,0],[-12,-9,0],[-31,-9,0],[-40,-9,0],[-42,-9,0],[-34,-9,0],[-18,-9,0],[-3,-9,0],[11,-9,0],[21,-9,0],[23,-9,0]],
  LeftForeArm: [[-66,0,0],[-71,0,0],[-75,0,0],[-80,0,0],[-82,0,0],[-86,0,0],[-88,0,0],[-84,0,0],[-79,0,0],[-76,0,0],[-71,0,0],[-66,0,0],[-66,0,0]],
  RightUpLeg: [[17,0,0],[2,0,0],[-21,0,0],[-41,0,0],[-51,0,0],[-44,0,0],[-27,0,0],[-21,0,0],[-8,0,0],[9,0,0],[22,0,0],[24,0,0],[17,0,0]],
  RightLeg: [[64,0,0],[91,0,0],[104,0,0],[91,0,0],[66,0,0],[36,0,0],[20,0,0],[38,0,0],[37,0,0],[27,0,0],[19,0,0],[36,0,0],[64,0,0]],
  RightFoot: [[-29,0,0],[-33,0,0],[-38,0,0],[-27,0,0],[-11,0,0],[8,0,0],[7,0,0],[-17,0,0],[-29,0,0],[-36,0,0],[-35,0,0],[-35,0,0],[-29,0,0]],
  RightArm: [[-42,9,0],[-34,9,0],[-18,9,0],[-3,9,0],[11,9,0],[21,9,0],[23,9,0],[18,9,0],[6,9,0],[-12,9,0],[-31,9,0],[-40,9,0],[-42,9,0]],
  RightForeArm: [[-88,0,0],[-84,0,0],[-79,0,0],[-76,0,0],[-71,0,0],[-66,0,0],[-66,0,0],[-71,0,0],[-75,0,0],[-80,0,0],[-82,0,0],[-86,0,0],[-88,0,0]],
  Spine: [[10,0,8],[10,0,6.9],[10,0,4],[10,0,0],[10,0,-4],[10,0,-6.9],[10,0,-8],[10,0,-6.9],[10,0,-4],[10,0,0],[10,0,4],[10,0,6.9],[10,0,8]]
};
const hello = {
  times: [0,0.18,0.4,0.57,0.76,0.97,1.15,1.36,1.57,1.8,2.1],
  RightArm: [[0,0,0],[-28,20,0],[-40,40,0],[-38,41,0],[-37,41,0],[-37,41,0],[-37,41,0],[-38,41,0],[-39,40,0],[-24,18,0],[0,0,0]],
  RightForeArm: [[0,0,0],[-43,0,0],[-94,-33,0],[-105,-42,0],[-105,-19,0],[-105,-43,0],[-105,-17,0],[-105,-39,0],[-94,-28,0],[-42,0,0],[0,0,0]],
  RightHand: [[0,0,0],[0,0,0],[-12,5,0],[-8,-9,0],[-13,13,0],[-6,-9,0],[-12,13,0],[-6,-9,0],[-12,5,0],[-5,0,0],[0,0,0]]
};
const bow = {
  times: [0,0.22,0.66,0.97,1.45,1.75],
  Spine: [[0,0,0],[4,0,0],[23,0,0],[21,0,0],[-1,0,0],[0,0,0]],
  Head: [[0,0,0],[7,0,0],[12,0,0],[10,0,0],[1,0,0],[0,0,0]],
  RightArm: [[0,0,0],[-9,-3,0],[-16,-5,0],[-16,-5,0],[-1,0,0],[0,0,0]],
  RightForeArm: [[0,0,0],[-41,0,0],[-83,0,0],[-83,0,0],[-12,0,0],[0,0,0]]
};

const rad = Math.PI / 180, TAU = 2 * Math.PI;
export const clamp = t => Math.max(0, Math.min(1,t));
export function smooth(start,end,t) {
  const u=clamp((t-start)/(end-start));
  return u*u*(3-2*u);
}

function channel(clip, joint, time, axis=0) {
  const ts=clip.times, v=clip[joint];
  let i=0;
  while(i+2<ts.length && ts[i+1]<time) i++;
  const k=clamp((time-ts[i])/(ts[i+1]-ts[i]));
  const a=v[Math.max(0,i-1)][axis],b=v[i][axis];
  const c=v[i+1][axis],d=v[Math.min(ts.length-1,i+2)][axis];
  return b+.5*k*((c-a)+k*((2*a-5*b+4*c-d)+k*(3*(b-c)+d-a)));
}

export const duration = {wave:2.1, bow:1.75, salute:2.35, cheer:2.0, scan:2.65};
export const arrivalTime = 3.06;

export function rigMotion(bones, pivot, aim) {
  const q=new THREE.Quaternion(), e=new THREE.Euler(0,0,0,'YXZ');
  const rest={}, parent={}, inverse={}, sides=['Left','Right'];
  const joints=['Hips','Spine','Spine1','Spine2','Neck','Head'];
  for (const side of sides)
    for(const segment of ['UpLeg','Leg','Foot','Arm','ForeArm','Hand'])
      joints.push(side+segment);
  pivot.updateWorldMatrix(true,true);
  for (const name of joints) {
    if(!bones[name]) throw new Error('Missing Istra joint: '+name);
    rest[name]=bones[name].quaternion.clone();
    parent[name]=bones[name].parent.getWorldQuaternion(new THREE.Quaternion());
    inverse[name]=parent[name].clone().invert();
  }
  const reset=()=>{for(const k of joints)bones[k].quaternion.copy(rest[k]);};
  function rotate(name,x,y=0,z=0) {
    q.setFromEuler(e.set(x*rad,y*rad,z*rad));
    q.premultiply(inverse[name]).multiply(parent[name]);
    bones[name].quaternion.premultiply(q);
  }

  // Poses are solved on the real arm lengths. Spherical interpolation preserves them.
  function armPose(side, upper, lower) {
    reset();
    pivot.updateWorldMatrix(true,true);
    const arm=bones[side+'Arm'],fore=bones[side+'ForeArm'];
    aim(arm,fore,new THREE.Vector3(...upper).normalize());
    aim(fore,bones[side+'Hand'],new THREE.Vector3(...lower).normalize());
    return [arm.quaternion.clone(),fore.quaternion.clone()];
  }
  const poses={
    wave:armPose('Right',[-.77,-.48,.41],[.12,.91,.41]),
    salute:armPose('Right',[-.72,-.27,.65],[.70,.70,.13]),
    heart:armPose('Right',[-.23,-.81,.54],[.88,.46,.22]),
    fist:armPose('Right',[-.73,-.46,.48],[.37,.86,.29]),
    sky:armPose('Right',[-.66,.70,.32],[-.18,.97,.11]),
    pump:armPose('Left',[.64,-.65,.36],[-.46,.74,.49]),
    inspect:armPose('Left',[.46,-.57,.69],[-.67,.71,.28])
  };
  reset();
  const blendArm=(side,pose,p)=>{
    bones[side+'Arm'].quaternion.slerp(poses[pose][0],p);
    bones[side+'ForeArm'].quaternion.slerp(poses[pose][1],p);
  };
  const footL=new THREE.Vector3(),footR=new THREE.Vector3();
  const restL=bones.LeftFoot.getWorldPosition(footL).y;
  const restR=bones.RightFoot.getWorldPosition(footR).y;

  return function pose(time,entry,act,t,lookX,lookY) {
    reset();
    const elapsed=Math.max(0,entry-.22);
    // Alternate foot contacts, then shorten the last steps into a balanced stance.
    const brake=clamp((elapsed-2.04)/.66);
    const cycles=(elapsed-.15*brake*brake)/.72;
    const sample=(cycles%1)*.72;
    const phase=TAU*cycles;
    const stride=1-smooth(2.12,2.70,elapsed);
    const impact=smooth(2.47,2.70,elapsed)*(1-smooth(2.70,3.03,elapsed));
    const breathe=Math.sin(time*1.88)+.25*Math.sin(time*2.83);
    const sway=Math.sin(time*.96)*.45+Math.sin(time*.49)*.55;
    const swing=Math.sin(phase);
    const idle=1-stride;
    const motion=duration[act]||1;
    const strength=act?smooth(0,.46,t)*(1-smooth(motion-.48,motion,t)):0;
    const salute=act==='salute'?strength:0;
    const scan=act==='scan'?strength:0;
    const wave=act==='wave'?clamp(-channel(hello,'RightForeArm',t)/105):0;
    const bowing=act==='bow'?channel(bow,'Spine',t):0;
    const cheer=act==='cheer'?strength:0;
    const leap=act==='cheer'?clamp((t-.59)/.5):0;
    const jump=leap*(1-leap)*.42;
    const squat=act==='cheer'?(Math.exp(-(((t-.43)/.14)**2))+.74*Math.exp(-(((t-1.16)/.14)**2))):0;
    const turn=act==='scan'?strength*Math.sin((t-.20)*2.9):0;
    const twist=channel(approach,'Spine',sample,2);
    const bend=impact*8 + squat*17;
    rotate('Hips',0,-twist*.5*stride,1.6*stride*swing);
    rotate('Spine',stride*5.2+impact*4+bowing*.65+squat*6,twist*.58*stride,0);
    rotate('Spine1',stride*2.8+idle*breathe*.45+bowing*.35,twist*.54*stride+turn*9, idle*sway*.75);
    rotate('Spine2',.4*breathe+scan*2+cheer*-4,lookX*2*idle+wave*5+salute*3,-cheer*3+wave*1.4);
    rotate('Neck',-3*stride+lookY*idle*1.3,lookX*idle*2+7*turn,0);
    rotate('Head',-2.4*stride+lookY*idle*3.4+bowing*.42+scan*3-cheer*6+.55*breathe,
      4.9*lookX*idle+turn*16-wave*5,1.8*sway+salute*4+wave*5);

    for(const side of sides) {
      const s=side==='Left'?1:-1;
      const thigh=channel(approach,side+'UpLeg',sample)*.84;
      const shin=channel(approach,side+'Leg',sample)*.82;
      rotate(side+'UpLeg',stride*thigh-bend,0,-s*stride*1.2);
      rotate(side+'Leg',stride*shin+2*bend);
      rotate(side+'Foot',stride*channel(approach,side+'Foot',sample)*.83-bend);
      rotate(side+'Arm',stride*channel(approach,side+'Arm',sample)*.91+idle*(1.5*sway*s-breathe*.8)-bowing*.5,0,s*1.25*breathe*idle);
      rotate(side+'ForeArm',stride*(channel(approach,side+'ForeArm',sample)+17)*.88-2*breathe*idle);
    }
    if(wave) {
      blendArm('Right','wave',wave);
      const sweep=(channel(hello,'RightForeArm',t,1)+30)*.90*wave;
      rotate('RightForeArm',0,0,sweep);
      rotate('RightHand',-6*wave,16*wave,channel(hello,'RightHand',t,1)*wave);
    } else if(act==='bow') {
      blendArm('Right','heart',clamp(-channel(bow,'RightForeArm',t)/83));
      rotate('LeftArm',-bowing*.35);
    } else if(salute) {
      blendArm('Right','salute',salute);
      rotate('RightHand',0,0,20*salute);
      rotate('Head',salute*5*Math.sin((t-.62)*5),0,0);
    } else if(cheer) {
      blendArm('Right','fist',cheer);
      blendArm('Left','pump',cheer*.64);
      const punch=smooth(.44,.73,t)*(1-smooth(1.05,1.42,t));
      blendArm('Right','sky',punch);
    } else if(scan) {
      blendArm('Left','inspect',scan);
      rotate('LeftHand',-8*scan,-15*scan,8*scan);
    }
    // Pin the lower ankle to the floor, preserving the FBX's asymmetric boot offsets.
    const left=bones.LeftFoot.getWorldPosition(footL).y-restL;
    const right=bones.RightFoot.getWorldPosition(footR).y-restR;
    const flight=Math.pow(Math.max(0,-Math.cos(phase*2-.85)),2)*stride*.044;
    return {height:-Math.min(left,right)+flight+jump, stride, sway, impact, jump};
  };
}
