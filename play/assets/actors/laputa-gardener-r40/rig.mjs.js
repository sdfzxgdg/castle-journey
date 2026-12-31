import {seedGardenerGeometry} from './study-geometry.mjs.js';
export const GARDENER_RIG_VERSION='r40-laputa-gardener-new-rig-a1';
export const PASS_SECONDS=11;
export const GARDENER_FLOWERS=Object.freeze([
 Object.freeze([-1.94,3.35,.43,.1]),Object.freeze([-2.12,3.53,.32,.77]),Object.freeze([-1.86,3.63,.29,1.08])
]);
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{const t=clamp(x);return t*t*t*(10+t*(6*t-15))};
const beat=(a,b,t)=>ease((t-a)/(b-a));
const fromTrack=(track,t)=>{
 let j=1;while(j<track.length-1&&t>=track[j][0])j++;
 const a=track[j-1],b=track[j];return mix(a[1],b[1],beat(a[0],b[0],t));
};
const bodyTravel=[[0,-.038],[1.22,-.022],[2.80,.39],[3.72,.45],[5.49,.91],[6.24,.93],[11,.93]];
const weightTrack=[[0,0],[1.19,.116],[2.17,.108],[3.62,-.104],[4.65,-.103],[5.54,-.040],[6.24,0],[11,-.031]];
const settleTrack=[[0,-.011],[1.15,-.019],[1.86,-.037],[2.85,-.049],[3.51,-.062],[4.32,-.051],[5.41,-.060],[6.28,-.024],[7.88,-.056],[11,-.053]];
export const gait=Object.freeze([
 Object.freeze({side:-1, lift:1.31, land:3.11, old:-.104, next:.786, rise:.137}),
 Object.freeze({side:1, lift:3.83, land:5.77, old:.121, next:1.079, rise:.128})
]);
const qSample=[[-.071,-.06],[.072,-.06],[-.092,.03],[.092,.03],[-.084,.118],[.084,.118],[0,.150],[0,-.075]];
const HINGE_Y=1.641;
export function createLaputaGardener(T,parent,{ground=()=>0,flowerGround=ground,high=false}={}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),down=V(0,-1,0);
 const [flowerX,flowerZ,flowerH]=GARDENER_FLOWERS[0],flowerY=flowerGround(flowerX,flowerZ);
 if(!Number.isFinite(flowerY))throw Error('Gardener needs an authentic flower footing');
 const root=new T.Group();root.name='R40 / 園丁機器人 / 真骨架 A1';root.userData.gardenerRig=GARDENER_RIG_VERSION;
 if(parent)parent.add(root);
 const {group,parts,chains,material}=seedGardenerGeometry(T,false,high);
 root.add(group);group.updateMatrixWorld(true);
 const pelvis=new T.Bone();pelvis.name='骨盆 / 重心';group.add(pelvis);
 const torso=new T.Bone();torso.name='胸腰 / 整體配重';pelvis.add(torso);
 const walkMeshes=new Set(chains.legs.flatMap(r=>[...r.segments,...r.bearing,...r.feet,r.joint]).concat(chains.arms.flatMap(r=>[...r.segments,...r.bearing,...r.hand])));
 for(const o of [...group.children])if(o!==pelvis&&!walkMeshes.has(o))torso.add(o);
 // Moss stays on the one shoulder, matte and thin; the approved clip's
 // segmented silhouette remains legible and has no arm spikes.
 for(let i=0;i<17;i++){
  const a=i*2.399963,h=.036+(i%3)*.007,r=Math.sqrt(i/17),m=new T.Mesh(new T.SphereGeometry(1,9,5),
    [material.green,new T.MeshStandardMaterial({color:0x65745a,roughness:.97}),new T.MeshStandardMaterial({color:0x858668,roughness:.95})][i%3]);
  m.name='肩面薄苔';m.position.set(-.509+Math.cos(a)*.163*r,2.915+h*.50-r*.053,Math.sin(a)*.115*r-.014);
  m.scale.set(h*1.35,h*.33,h*1.15);m.rotateY(a);torso.add(m);
 }
 const leg=chains.legs.map(({s,points,segments,bearing,joint,feet},i)=>{
  const {lift,land,old,next,rise}=gait[i],h=V(s*.173,HINGE_Y,-.014);
  const upper=new T.Bone(), lower=new T.Bone(), sole=new T.Bone();
  upper.name=(s<0?'左':'右')+'髖；原接合下方、整條大腿繞此轉';
  lower.name='受髖帶動的膝';sole.name='獨立受力腳掌';
  pelvis.add(upper);upper.add(lower);group.add(sole);
  joint.position.copy(h);torso.add(joint);
  const hip0=V(...points[0]),knee0=V(...points[2]),ankle0=V(...points[5]);
  const U=hip0.distanceTo(knee0),L=knee0.distanceTo(ankle0);
  const upperBind=new T.Quaternion().setFromUnitVectors(down,knee0.clone().sub(hip0).normalize());
  const lowerBind=new T.Quaternion().setFromUnitVectors(down,ankle0.clone().sub(knee0).normalize());
  function putBind(o,bone,p,q){
   o.position.sub(p).applyQuaternion(q.clone().invert());
   o.quaternion.premultiply(q.clone().invert());bone.add(o);
  }
  segments.forEach((o,j)=>{const a=j<2;putBind(o,a?upper:lower,a?hip0:knee0,a?upperBind:lowerBind)});
  bearing.forEach((o,j)=>{const a=j<1;putBind(o,a?upper:lower,a?hip0:knee0,a?upperBind:lowerBind)});
  const px=s*.159,pz=0;
  feet.forEach(o=>{o.position.x-=px;o.position.z-=pz;sole.add(o)});
  return {s,h,U,L,upper,lower,sole,feet,lift,land,old,next,rise,px,pz};
 });
 // Read actual sole boundary as a rigid support plane. Contact does not
 // follow pelvis and stays planted in garden space until the foot lifts.
 function surface(x,z){
  const sample=qSample.map(([u,v])=>ground(x+u,z+v));if(!sample.every(Number.isFinite))throw Error('Gardener cannot find actual full-foot support');
  const f=(ids)=>ids.reduce((acc,i)=>acc+sample[i],0)/ids.length;
  const gradX=(f([1,3,5])-f([0,2,4]))/.164;
  const gradZ=(f([4,5,6])-f([0,1,7]))/.192;
  if(Math.hypot(gradX,gradZ)>.25)throw Error('Gardener refuses a steep patch');
  return {sample,gradX,gradZ};
 }
 const prepare=leg.map(o=>[o.old,o.next].map(z=>surface(o.px,z)));
 // The arms carry the recovered mesh in four sectors per side. Root arm
 // swing and modest delayed distal flex, with no reinflating rigid pieces.
 const arm=chains.arms.map(({s,points,segments,bearing,hand})=>{
  const piv=points.map(p=>V(...p)),sectors=[];
  const groups=[...segments.map((o,j)=>({o,j})),...bearing.map((o,j)=>({o,j:j+1})),...hand.map(o=>({o,j:7}))];
  const anchorJ=[0,2,4,6];
  const base=torso;
  for(let k=0;k<4;k++){
   const j=anchorJ[k],b=new T.Bone(),prev=k?sectors[k-1]:base;
   b.name=(s<0?'左':'右')+'臂曲節 '+k;
   const dp=piv[j].clone().sub(k?piv[anchorJ[k-1]]:V());b.position.copy(dp);prev.add(b);sectors.push(b);
  }
  for(const {o,j} of groups){
   const k=Math.min(3,Math.floor(j/2));o.position.sub(piv[anchorJ[k]]);
   sectors[k].add(o);
  }
  return {s,sectors};
 });
 function animate(t){
  if(!Number.isFinite(t))return null;t=Math.max(0,Math.min(PASS_SECONDS,t));
  const glance=beat(6.43,8.43,t), settle=fromTrack(settleTrack,t), travel=fromTrack(bodyTravel,t), transfer=fromTrack(weightTrack,t);
  const bow=.11*glance-.022*beat(.1,1,t)+.022*beat(5.8,6.3,t);
  pelvis.position.set(transfer,settle,travel);
  // Torso lean is around the physical waist, not world 0.
  const lean=.052*Math.sin(t*2.4)*beat(.7,1.5,t)*(1-beat(5.30,6.2,t))+.029*glance;
  const twist=-.05*Math.sin(t*1.58)*beat(.6,1.46,t)*(1-beat(5.5,6.2,t))+.098*glance;
  torso.rotation.set(bow,twist,lean,'YXZ');
  torso.position.copy(V(0,1.82,0).sub(V(0,1.82,0).applyQuaternion(torso.quaternion)));
  const direction=V(flowerX+.036,flowerY+flowerH+.012,flowerZ)
   .sub(pelvis.position).sub(torso.position).applyQuaternion(torso.quaternion.clone().invert())
   .sub(parts.head.position).sub(V(0,.115,.035));
  const py=Math.atan2(direction.x,direction.z),px=Math.atan2(-direction.y,Math.hypot(direction.x,direction.z));
  parts.head.rotation.set(mix(.009,px,glance),mix(.012,py,glance),.008-.028*glance,'YXZ');
  // Keep the same physical hip as the lower shell moves at the waist.
  const dyn=leg.map((o,i)=>{
   const k=clamp((t-o.lift)/(o.land-o.lift)),u=ease(k);
   const z=mix(o.old,o.next,u),x=o.px+o.s*.039*Math.sin(Math.PI*k)**2;
   const lift=o.rise*Math.sin(Math.PI*k)**2;
   const a=prepare[i][0],b=prepare[i][1], gx=mix(a.gradX,b.gradX,u),gz=mix(a.gradZ,b.gradZ,u);
   const az=-.116*o.s,pitch=Math.atan(gz),roll=-Math.atan(gx);
   // Sole is tilted only by the local plane; Y clearance is computed from
   // the actual sole geometry points on that plane, not its centre.
   o.sole.rotation.set(-pitch,az,-roll,'YXZ');
   const check=(o.contact??qSample.map(([u,v])=>V(u,0,v))).map(pt=>pt.clone().applyQuaternion(o.sole.quaternion));
   const sample=check.map(c=>ground(x+c.x,z+c.z)-c.y);
   if(!sample.every(Number.isFinite))throw Error('Gardener foot trajectory left the verified meadow');
   const y=Math.max(...sample)+lift+.001;
   o.sole.position.set(x,y,z);
   const A=V(o.s*.003,.197,-.029).applyQuaternion(o.sole.quaternion).add(o.sole.position);
   const h=o.h.clone().applyQuaternion(torso.quaternion).add(torso.position);
   const H=h.clone().add(pelvis.position),line=A.clone().sub(H),d=line.length();
   line.multiplyScalar(1/d);
   const ratio=(o.U*o.U+d*d-o.L*o.L)/(2*d),p=V(o.s*.41,0,.91).projectOnPlane(line).normalize();
   const K=H.clone().addScaledVector(line,ratio).addScaledVector(p,Math.sqrt(Math.max(0,o.U*o.U-ratio*ratio)));
   o.upper.position.copy(h);
   const uDir=K.clone().sub(H).normalize(),lDir=A.clone().sub(K).normalize();
   o.upper.quaternion.setFromUnitVectors(down,uDir);
   o.lower.position.copy(down).multiplyScalar(o.U);
   const q=new T.Quaternion().setFromUnitVectors(down,lDir);
   o.lower.quaternion.copy(o.upper.quaternion).invert().multiply(q);
   return {side:o.s,x,y,z,swing:k>0&&k<1,lift,soleGround:sample.map(g=>y-g),h:H.toArray(),k:K.toArray(),a:A.toArray(),d,U:o.U,L:o.L,
    reachError:Math.max(0,d-o.U-o.L),knees:[uDir.dot(lDir)],footRadius:.134};
  });
  for(const {s,sectors} of arm){
   // Arm action opposed to swing leg, soft follow-through on each step.
   const a=Math.sin(Math.PI*clamp((t-1.20)/2.10))**2;
   const b=Math.sin(Math.PI*clamp((t-3.58)/2.27))**2;
   const settle=(a-b)*s*.139;
   const looking=s<0?glance:0;
   sectors[0].rotation.set(settle-.24*looking,-s*.040*looking,s*(.219-.024*glance));
   sectors[1].rotation.set(.28*settle-.24*looking,.056*looking,.047*s*looking);
   sectors[2].rotation.set(.37*settle-.18*looking,.041*looking,.035*s+.019*s*looking);
   sectors[3].rotation.set(.28*settle+.09*looking,-.034*looking,0);
  }
  return {t,travel,transfer,glance,settle,leg:dyn};
 }
 const stats={rigBones:0,drawMeshes:0,triangles:0};
 // One rigid batch per animated transform; material zones become vertex
 // colors. Nobody rebuilds mesh data in the animation loop.
 function consolidate(p){
  for(const ch of [...p.children])if(!ch.isMesh)consolidate(ch);
  const meshes=p.children.filter(x=>x.isMesh);if(!meshes.length)return;
  const P=[],N=[],C=[],I=[],np=new T.Matrix3(),v=V(0,0,0),tone=new T.Color();
  for(const m of meshes){
   m.updateMatrix(); np.getNormalMatrix(m.matrix);const f=m.geometry.index,
        src=m.geometry.attributes,base=P.length/3,
        ink=m.material.color;
   for(let j=0;j<src.position.count;j++){
    v.fromBufferAttribute(src.position,j).applyMatrix4(m.matrix);
    P.push(v.x,v.y,v.z);const w=.90+.09*Math.sin(v.x*16+v.y*4-v.z*9+1.37)*Math.sin(v.z*22-v.y*13)+.045*Math.cos(v.z*30+v.y*27);
    tone.copy(ink).multiplyScalar(w);C.push(tone.r,tone.g,tone.b);
    v.fromBufferAttribute(src.normal,j).applyMatrix3(np).normalize();N.push(v.x,v.y,v.z);
   }
   for(let j=0;j<(f?.count??src.position.count);j++)I.push(base+(f?.getX(j)??j));
   p.remove(m);m.geometry.dispose();
  }
  const geometry=new T.BufferGeometry();
  for(const [key,a] of [['position',P],['normal',N],['color',C]])geometry.setAttribute(key,new T.Float32BufferAttribute(a,3));
  geometry.setIndex(I);geometry.computeBoundingSphere();
  const combined=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.015}));
  combined.name=(p.name||'腕節')+' · rigid moving mesh';combined.castShadow=true;combined.receiveShadow=true;p.add(combined);
  if(p.isBone&&p.name==='獨立受力腳掌'){
   const f=leg.find(o=>o.sole===p);f.mesh=combined;f.contact=[];
   const pos=geometry.attributes.position,W=new Set();
   for(let a=0;a<pos.count;a++){if(pos.getY(a)>.002)continue;
    const v=V().fromBufferAttribute(pos,a),k=v.toArray().map(x=>x.toFixed(6)).join(',');
    if(!W.has(k)){W.add(k);f.contact.push(v);}
   }
  }
  stats.drawMeshes++;stats.triangles+=I.length/3;
 }
 consolidate(group);
 group.traverse(x=>{if(x.isBone)stats.rigBones++});
 animate(0);
 return {root,group,pose:animate,leg,parts,stats,version:GARDENER_RIG_VERSION};
}

// Little existing-garden-compatible meeting of stems; strictly visual,
// never part of floor-marching or the player's collision set.
export function makeGardenerFlowers(T,parent,ground){
 const group=new T.Group();group.name='園丁看見的一小叢野花';parent.add(group);
 const stem=new T.MeshStandardMaterial({color:0x677751,roughness:.97});
 const quiet=new T.MeshStandardMaterial({color:0xeddae0,roughness:.95}),blush=new T.MeshStandardMaterial({color:0xe3becf,roughness:.94}),yolk=new T.MeshStandardMaterial({color:0xd6ad60,roughness:.92});
 for(const [x,z,h,a] of GARDENER_FLOWERS){
  const y=ground(x,z);if(!Number.isFinite(y))throw Error('Gardener flower has no ground');
  const stemGeo=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x,y,z),new T.Vector3(x-.024,y+h*.43,z+.013),new T.Vector3(x+.036,y+h,z)]),7,.009,5,false);
  group.add(new T.Mesh(stemGeo,stem));
  for(let j=0;j<2;j++){
   const m=new T.Mesh(new T.SphereGeometry(1,7,5),stem);
   m.position.set(x+(j?-.072:.048),y+h*(.31+j*.185),z+.021);m.scale.set(.094,.019,.033);m.rotateZ(j?-.68:.67);group.add(m);
  }
  const flower=new T.Group();flower.position.set(x+.036,y+h,z);flower.rotation.set(.35,a,.19);group.add(flower);
  for(let i=0;i<5;i++){
   const t=i*Math.PI*.4,m=new T.Mesh(new T.SphereGeometry(1,8,5),a>.7?quiet:blush);
   m.position.set(.041*Math.cos(t),0,.041*Math.sin(t));m.scale.set(.045,.013,.023);m.rotation.y=-t;flower.add(m);
  }
  const m=new T.Mesh(new T.SphereGeometry(1,9,6),yolk);m.scale.set(.026,.015,.026);m.position.y=.013;flower.add(m);
 }
 return group;
}
