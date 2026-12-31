import {skycrane} from './skycrane.mjs.js'
import {deriveHerd,GEO_ASSET_SHA} from './herd-lod.mjs.js';
import {adultFarSilhouette,adultHorizonContour} from './wind-coast-far-silhouette.mjs.js';

// Pure rendering for the optional Wind coast story. Caller owns all world
// positions, ground support, clocks, chapter, and the one actual stock-herd
// handoff. No terrain, player, pointer, collision or persistence operations.
export const WIND_RESCUE_ART=Object.freeze({
  radius:5.52,ceiling:3.65,suspensionFloor:-9.20,trailFloor:-14.0,
  cpuHerdLimit:22,gpuHerdLimit:40,nearLimit:2,
  officialHerdShape:GEO_ASSET_SHA
});
const {sin,cos,atan2,PI,hypot}=Math, TAU=2*PI;
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const realPose=q=>q&&[q.x,q.y,q.z,q.yaw].every(Number.isFinite);
const validRelease=q=>realPose(q)&&q.grounded===true&&
   (q.normal==null||(Array.isArray(q.normal)&&q.normal.length===3&&q.normal.every(Number.isFinite)&&q.normal[1]>.62));

function shellGeometry(T,profile){
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48);
 const p=g.attributes.position,C=new T.Color(),base=new T.Color(0x92432c),shine=new T.Color(0xcb824e);
 const potDark=new T.Color(0x6f392d),out=new Float32Array(p.count*3),n=profile.length;
 for(let j=0;j<p.count;j++){
  const pt=j%n,y=p.getY(j),a=atan2(p.getX(j),p.getZ(j));
  const bands=.5+.5*sin(y*14.8+.7*cos(a*5.0)+.25*sin(a*11));
  const stain=.54+.23*sin(a*3.0+y*.66)+.12*cos(a*7.0-y*2.01)+.10*cos(a*13.7+y*7.84);
  const striation=clamp(.13*bands+.21*stain);
  C.copy(base).lerp(shine,.15+.29*clamp((y+2.3)/4)+striation).lerp(potDark,.073+.14*(1-bands)*stain);
  if(pt>=13)C.lerp(potDark,clamp(.16+(pt-12)*.095,0,.66));
  C.toArray(out,3*j);
 }
 g.setAttribute('color',new T.BufferAttribute(out,3));g.computeBoundingSphere();return g;
}

function dustRibbon(T){
 const P=[],C=[],I=[],sand=new T.Color(0xb49a75),lit=new T.Color(0xf2d7ad),c=new T.Color();
 const waves=[.05,.60,1,.89,.80,.64,.27];
 for(let row=0;row<7;row++){
  const t=row/6,z=.55-t*1.12,h=waves[row],bend=.14*sin(row*.92)-.05;
  for(let j=-2;j<=2;j++){
   const u=j/2,x=bend+u*(.34+.13*sin(row*.77)+.19*t),y=.04+(1-u*u)*h*(1+.11*sin(row*2+j));
   c.copy(sand).lerp(lit,(1-u*u)*(.17+.44*h));
   P.push(x,y,z);C.push(c.r,c.g,c.b,(.48+.18*t)*h*Math.pow(Math.max(0,1-u*u),.76));
   if(row&&j>-2){const i=P.length/3-1;I.push(i-6,i-5,i-1,i-5,i,i-1);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);g.computeBoundingSphere();return g;
}

function* windRescueArt(T,scene,{isCPU=false,canShowHerd=()=>false,canonicalLayer=null}={}){
 if(!scene?.add||typeof canShowHerd!=='function')throw new TypeError('Wind coast actor root and grounded herd check required');
 const root=new T.Group();root.name='Wind · western coast rescue actors';root.visible=false;scene.add(root);
 const flying=new T.Group(),vessel=new T.Group(),cargo=new T.Group(),landActors=new T.Group();
 flying.name='upright coastal vessel display';vessel.name='open terracotta carrier and two riders';
 cargo.name='same juvenile, hanging or on confirmed land';landActors.name='shared canonical adult shapes, coastal chapter only';
 root.add(flying,cargo,landActors);flying.add(vessel);
 const ownG=new Set(),ownM=new Set();
 const geom=g=>(ownG.add(g),g),mat=m=>(ownM.add(m),m);
 const earth=(color,rough=.82,extra={})=>mat(new T.MeshStandardMaterial({color,roughness:rough,...extra}));
 const clay=earth(0xffffff,.91,{vertexColors:true,side:T.DoubleSide});
 const dark=earth(0x3a2c25),copper=earth(0xa77347,.51),hide=earth(0x322a25,.92);
 const copperShade=earth(0x634233,.73),cord=earth(0x362b26,.91),seat=earth(0x805d36,.91);
 const eyesMat=mat(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 const regolith=earth(0xffffff,.95,{vertexColors:true,side:T.DoubleSide});
 const speckShade=earth(0x964f38,.86);
 const bowl=geom(shellGeometry(T,[
  [0,-2.58],[.45,-2.57],[.88,-2.44],[1.36,-2.21],[1.83,-1.84],[2.17,-1.38],
  [2.37,-.82],[2.39,-.20],[2.34,.27],[2.13,.74],[1.80,1.11],[1.62,1.37],[1.66,1.53],
  [1.56,1.57],[1.46,1.53],[1.45,1.43],[1.56,1.15],[1.78,.87],[1.84,.65],
  [1.77,.48],[1.52,.31],[.72,.22],[0,.21]
 ]));
 const sphere=geom(new T.SphereGeometry(1,12,8));
 const pipe=geom(new T.CylinderGeometry(1,1,1,8,1,false)), yarn=geom(new T.CylinderGeometry(1,1,1,6,1,false));
 const rivet=geom(new T.SphereGeometry(1,7,4)), box=geom(new T.BoxGeometry(1,1,1));
 const circle=(r,t,n=36)=>geom(new T.TorusGeometry(r,t,8,n));
 function mesh(parent,g,m,name,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
 }
 const screws=skycrane(T,vessel,geom,mat);
 mesh(vessel,bowl,clay,'open body · deep inner ceramic berth');
 const upper=mesh(vessel,circle(1.58,.085,48),copperShade,'rolled open mouth seam',0,1.475,0);
 upper.rotation.x=PI*.5;
 const belly=mesh(vessel,circle(1.14,.105,36),copperShade,'hoist flange at lower body',0,-2.23,0);
 belly.rotation.x=PI*.5;
 mesh(vessel,sphere,copperShade,'front bridle standoff',0,.035,2.356,.39,.38,.16);
 const ring=mesh(vessel,circle(.325,.066,24),copper,'visible hollow front ring',0,.075,2.58);
 ring.rotation.x=-.07;
 mesh(vessel,yarn,copper,'lower ring pin',0,-.22,2.50,.087,.31,.087);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  mesh(vessel,rivet,copper,'small real ceramic fastener',1.552*sin(a),1.457,1.552*cos(a),.050,.037,.050);
 }
 const steps=new T.Group();steps.name='bracketed seats in open vessel';vessel.add(steps);
 mesh(steps,box,seat,'shared short seat plank',0,.58,.27,2.04,.13,.69);
 for(const x of [-.8,.8])mesh(steps,box,dark,'seat leg',x,.42,.26,.14,.35,.18);
 const people= [
  [ -.52, -.08, 0x45514d,0xbe9d7f,0xbfa983,-.23 ],
  [  .55,  .08, 0x796956,0xcaa482,0x56594e, .29 ]
 ];
 for(const [x,z,coat,skin,cap,yaw] of people){
  const p=new T.Group();p.name='seated rider';p.position.set(x,.64,.46+z);p.rotation.y=yaw;vessel.add(p);
  const fabric=earth(coat),head=earth(skin),hat=earth(cap);
  mesh(p,sphere,fabric,'coat · hips fixed to wood bench',0,.28,0,.296,.365,.235);
  const face=mesh(p,sphere,head,'face under soft hood',0,.787,.065,.181,.189,.166);face.rotation.y=.20;
  mesh(p,sphere,hat,'hood silhouette',0,.84,.007,.208,.172,.177);
  mesh(p,sphere,hat,'subtle scarf ring',0,.602,.027,.196,.077,.164);
  for(const s of [-1,1]){
   mesh(p,sphere,fabric,'bent knees in open seat',s*.139,.12,.234,.131,.145,.222);
   mesh(p,sphere,head,'resting hand',s*.215,.28,.311,.057,.075,.078);
   const sleeve=mesh(p,sphere,fabric,'leaning sleeve',s*.237,.335,.142,.104,.216,.099);sleeve.rotation.x=-.41;
  }
 }
 // A short hanging fin, not an aerodynamic airplane wing.
 const finGeo=geom(new T.BufferGeometry());
 finGeo.setAttribute('position',new T.Float32BufferAttribute([
   -.05,.31,.50, .11,.29,.48, .16,.12,-.45, 0,.14,-.55,
   .48,-.75,.08, .42,-.88,-.31, .31,-1.13,-.41, .22,-1.18,-.20
 ],3));
 finGeo.setIndex([0,1,4,0,4,7,0,7,3,3,7,6,3,6,2,1,2,5,1,5,4,2,6,5,4,5,6,4,6,7,0,3,2,0,2,1]);
 finGeo.computeVertexNormals();
 for(const x of [-1,1]){
  const f=mesh(vessel,finGeo,copperShade,'short downturned side fin',x*2.09,-.89,-.30,x,1,1);
  f.rotation.z=x*.12;
  const hinge=mesh(vessel,pipe,copper,'fin hinge follows the curve',x*2.065,-.74,-.30,.057,.89,.057);hinge.rotation.x=PI/2;
 }

 yield;
 const H=canonicalLayer?null:deriveHerd(T),asStock=canonicalLayer??((q,t)=>H.make(q,t));
 yield;
 const adultFar=asStock('surface',0);
 yield;
 const silhouette=adultFarSilhouette(T,adultFar);for(const p of silhouette.parts)ownG.add(p.geo);
 yield;
 const lowTide=adultHorizonContour(T,adultFar);for(const p of lowTide.parts)ownG.add(p.geo);
 yield;
 const adultNear=asStock('surface',1);
 yield;
 const resident=asStock('quiet',0);
 yield;
 const baby=asStock('blue',1);
 if(!adultFar||!adultNear||!resident||!baby)throw new Error('Wind coast: native herd source absent');
 yield;
 const envelope=new T.Group(),upright=new T.Group();envelope.name='olive juvenile · actual 14-lens family';upright.name='juvenile native forward axis';
 cargo.add(envelope);envelope.add(upright);
 upright.rotation.x=PI*.5;upright.position.z=-.97;upright.scale.set(2.53,2.18,4.98);
 function inheritColors(src,kind){
  const g=geom(src.clone()),A=g.attributes.color,c=new T.Color(0x687842),bright=new T.Color(0xabb288);
  const P=g.attributes.position,RGB=new Float32Array(A.count*3);
  for(let i=0;i<A.count;i++){
    const r=A.getX(i),q=A.getY(i),b=A.getZ(i),y=P.getY(i),value=.24*r+.62*q+.14*b;
    if(kind==='eye'){
      // Preserve the dark socket, blue iris, highlight and warm metallic rim
      // from the source lens; averaging them made all 14 eyes look white.
      if(q>r*1.55&&b>r*1.7)c.setRGB(r*.71,Math.min(.85,q*.96),Math.min(.93,b*1.56));
      else c.setRGB(r*.93,q*.95,b*1.01);
    } else {
      const l=.09+.82*clamp(value/.34);
      c.setHex(0x42453b).lerp(bright,l).multiplyScalar(.67+.34*clamp(y,0,1));
      if(kind==='limb')c.multiplyScalar(.47);
    }
    c.toArray(RGB,i*3);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(RGB,3));return g;
 }
 for(let i=0;i<baby.parts.length;i++){
  mesh(upright,inheritColors(baby.parts[i].geo,i===1?'eye':i>=2?'limb':'shell'),i===1?eyesMat:regolith,
   ['olive juvenile plates','fourteen pale juvenile eye seats','juvenile left folded feet','juvenile right folded feet'][i]);
  yield;
 }

 // Actual shell intersection normals determine both conformal cradle belts.
 // At every station cast into the canonical plate/hull, not a guessed capsule.
 const bodySurface=new T.Mesh(baby.parts[0].geo,baby.parts[0].mat);bodySurface.updateMatrixWorld();
 const restMinY=Math.min(...baby.parts.map(p=>{p.geo.computeBoundingBox();return p.geo.boundingBox.min.y*upright.scale.y;}));
 const belts=[],pinA=new T.Vector3(),pinB=new T.Vector3(),ray=new T.Raycaster(),P1=new T.Vector3();
 upright.updateMatrix();
 const contour=[];
 for(const z of [-.23,-.095]){
  const verts=[],N=32;
  for(let j=0;j<N;j++){
   const a=j*TAU/N,dx=cos(a),dy=sin(a);
   P1.set(dx*2,.42+dy*2,z);ray.set(P1,new T.Vector3(-dx,-dy,0));
   const hits=ray.intersectObject(bodySurface,false);if(!hits.length)throw Error('Juvenile belt section misses the original silhouette');
   const v=hits[0].point.clone();v.x+=.013*dx;v.y+=.013*dy;verts.push(v.applyMatrix4(upright.matrix));
   if(j%4===3)yield;
  }
  contour.push(verts);
  const path=new T.CatmullRomCurve3(verts,true,'centripetal');
  const band=mesh(envelope,geom(new T.TubeGeometry(path,40,.064,6,true)),hide,'closed belt conforms to original shell');
  belts.push(band);
 }
 // Local pickup points are on the actual belt samples. The side stays
 // connect two belts; the four ropes share their measured clasp centres.
 const lowerHooks=[],upperHooks=[],cables=[],stays=[];
 for(const ringIndex of [0,1]){
  const vertices=contour[ringIndex];
  for(const j of [0,16]){
   const v=vertices[j],side=j===0?1:-1;
   const spot=v.clone().add(new T.Vector3(.065*side,.023,0));
   lowerHooks.push(spot);
   const top=new T.Vector3(side*(ringIndex===0?.91:.79),ringIndex===0?-2.15:-2.33,ringIndex===0?.75:-.61);
   upperHooks.push(top);
   mesh(envelope,sphere,copperShade,'clamp sewn around hoop',spot.x,spot.y,spot.z,.105,.106,.101);
   mesh(vessel,sphere,copperShade,'anchored underside hoist eye',top.x,top.y,top.z,.141,.164,.138);
   cables.push(mesh(flying,yarn,cord,'physical black straight suspension from real flange to clasp'));
  }
 }
 for(const j of [0,1]){
  const s=mesh(envelope,yarn,hide,'short belt-to-belt support stay');
  stays.push(s);
 }
 const dropStart=new T.Vector3(.21,-2.44,-.33);
 const trail=new T.Group();trail.name='few small red airborne story trail dots';root.add(trail);
 const dots=[];
 for(let j=0;j<5;j++)dots.push(mesh(trail,rivet,speckShade,'one small red dot'));
 const tmp=new T.Vector3(),dir=new T.Vector3(),axis=new T.Vector3(0,1,0),Q=new T.Quaternion();
 const stamp=new T.Object3D(),w0=new T.Vector3(),w1=new T.Vector3();
 const groundBasis=new T.Matrix4(),restUp=new T.Vector3(),restForward=new T.Vector3(),restRight=new T.Vector3(),stand=new T.Quaternion();
 function span(o,a,b,r){
  dir.copy(b).sub(a);
  o.position.copy(a).lerp(b,.5);Q.setFromUnitVectors(axis,dir.normalize());o.quaternion.copy(Q);
  o.scale.set(r,a.distanceTo(b),r);o.visible=true;
 }
 stays.forEach((o,i)=>span(o,lowerHooks[i],lowerHooks[i+2],.067));

 // Fixed pools on CPU (the game's CPU renderer does not implement instances).
 // GPU uses the same four shared part geometries as instanced draws per LOD.
 const adults=[],distant=[],GPU=[];
 const coastDust=[],dustShape=geom(dustRibbon(T));
 for(let i=0;i<16;i++){
  const haze=mat(new T.MeshBasicMaterial({vertexColors:true,color:0xffffff,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}));
  haze.userData.cpuAir={near:10,far:38,peak:.86,shell:false};
  coastDust.push(mesh(landActors,dustShape,haze,'low shadowed dust off the dry windward slope'));
 }
 const wakes=[];
 const distantLimit=isCPU?230:332;
 const state={phase:'dormant',herd:0,near:0,coastFar:0,coastDust:0,rods:0,trail:0,cargo:'unseen'};
 const makeCpu=()=>{const o=new T.Group();o.name='verified stock adult in chapter route (no new organism mesh)';
  for(const p of adultFar.parts)o.add(new T.Mesh(p.geo,p.mat));o.visible=false;landActors.add(o);adults.push(o);return o;
 };
 const madeDistant=()=>{const g=new T.Group();g.name='Far • canonical silhouette';
  for(const p of silhouette.parts)g.add(new T.Mesh(p.geo,p.mat));g.visible=false;landActors.add(g);distant.push(g);return g;};
 const pool=(src,limit)=>{
  const batches=src.parts.map(({geo,mat:material})=>{
   const o=new T.InstancedMesh(geo,material,limit);o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.frustumCulled=false;o.visible=false;o.count=0;o.name='canonical red-eyed adult batch';landActors.add(o);return o;
  });
  GPU.push(...batches);return batches;
 };
 let farBatch=null,nearBatch=null,coastBatch=null,quietBatch=null,lowTideBatch=null;
 const visibleIDs=new Set(), herdFrustum=new T.Frustum(),camProj=new T.Matrix4(),herdBound=new T.Sphere();
 const getScale=q=>{
   const L=clamp(Number.isFinite(q.length)?q.length:Number.isFinite(q.scale)?q.scale:8.9,4.2,14.0);
   return [q.width>0?clamp(q.width,1.55,6):L*.439,q.height>0?clamp(q.height,1.25,5.5):L*.40,L];
 };
 const doPose=(o,q,scales)=>{
   o.position.set(q.x,q.y+.017,q.z);o.rotation.set(q.pitch??0,q.yaw,q.roll??0,'YXZ');o.scale.fromArray(scales);
 };
 function addGpu(batch,q,scales){
   doPose(stamp,q,scales);
   const i0=batch[0].count,j0=q.phase??0;
   for(let i=0;i<batch.length;i++){
    const phase=sin(j0+(i-2)*PI);
    if(i>=2){stamp.position.x=q.x+sin(q.yaw)*.020*phase*scales[2];
      stamp.position.y=q.y+.017+.020*Math.max(phase,0)*scales[1];
      stamp.position.z=q.z+cos(q.yaw)*.020*phase*scales[2];}
    stamp.updateMatrix();batch[i].setMatrixAt(i0,stamp.matrix);batch[i].count++;
   }
 }
 function displayHerd(list,camera,when){
  state.herd=state.near=state.coastFar=state.coastDust=0;visibleIDs.clear();
  for(const o of adults)o.visible=false;
  for(const o of distant)o.visible=false;
  for(const o of coastDust)o.visible=false;
  for(const o of GPU){o.visible=false;o.count=0;}
  if(!when||!Array.isArray(list)||!list.length)return;
  const limit=isCPU?WIND_RESCUE_ART.cpuHerdLimit:WIND_RESCUE_ART.gpuHerdLimit;
  const p=camera?.position,candidates=[],coastGroups=new Map(),joins=[],crests=[];wakes.length=0;
  if(camera?.isCamera){
   camera.updateMatrixWorld(true);
   herdFrustum.setFromProjectionMatrix(camProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem);
  }
  for(const q of list){
   if(!realPose(q)||typeof q.id!=='number'||!Number.isFinite(q.alpha)||q.alpha<.14||!canShowHerd(q))continue;
   const d=p?hypot(p.x-q.x,p.y-q.y,p.z-q.z):Infinity;
   if(camera&&d>1000)continue;
   const scales=getScale(q);
   if(camera?.isCamera){
    const [w,h,l]=scales;
    herdBound.center.set(q.x,q.y+.44*h,q.z);herdBound.radius=hypot(.52*w,.61*h,.58*l)+.16;
    if(!herdFrustum.intersectsSphere(herdBound))continue;
   }
   candidates.push({q,d,scales});
  }
  candidates.sort((a,b)=>(a.d-b.d||a.q.id-b.q.id));
  for(const {q,d,scales} of candidates){
   if(visibleIDs.has(q.id))continue;
   if(q.dust&&d<382&&state.coastDust<coastDust.length){
    const [x,y,z,yaw,w,l,opacity,pitch,roll,ripple]=q.dust;
    if(!wakes.some(p=>hypot(p[0]-x,p[1]-z)<11.4)){
     const o=coastDust[state.coastDust++];wakes.push([x,z]);o.visible=true;
     o.position.set(x,y+.37,z);o.rotation.set(pitch,yaw,roll,'YXZ');o.scale.set(w*(1+.07*ripple),1.76+.19*ripple,l);o.material.opacity=opacity;
    }
   }
   if(q.coastBand&&(d>95||state.herd>=limit)){
    if(q.coastJoin)joins.push({q,scales});
    if(q.crestLead&&d>130&&d<285)crests.push({q,scales});
    const key=Math.floor(q.x/34)+':'+Math.floor(q.z/34);
    let lot=coastGroups.get(key);if(!lot){lot=[];coastGroups.set(key,lot);}
    lot.push({q,scales});continue;
   }
   if(state.herd>=limit)continue;
   visibleIDs.add(q.id);
   const near=!q.quiet&&d<49&&state.near<WIND_RESCUE_ART.nearLimit;
   const src=q.quiet?resident:near?adultNear:adultFar;
   if(isCPU){
     const o=adults[state.herd]??makeCpu();doPose(o,q,scales);o.visible=true;o.userData.unitID=q.id;
     for(let i=0;i<4;i++){
      const w=o.children[i],p=src.parts[i],s=sin((q.phase??0)+(i-2)*PI);
      w.geometry=p.geo;w.material=p.mat;
      if(i>=2)w.position.set(0,.020*Math.max(0,s),.020*s);
     }
   }else{
     const batch=q.quiet?(quietBatch??=pool(src,9)):near?(nearBatch??=pool(src,WIND_RESCUE_ART.nearLimit)):(farBatch??=pool(src,WIND_RESCUE_ART.gpuHerdLimit));
     addGpu(batch,q,scales);
   }
   state.herd++;if(near)state.near++;
  }
  // A handful of fuller silhouette slots come out of the distant budget.
  const crestBudget=Math.min(isCPU?3:5,limit-state.herd,crests.length);
  crests.sort((a,b)=>Number(b.q.id>=2400)-Number(a.q.id>=2400));
  for(const {q,scales} of crests.slice(0,crestBudget)){
   if(visibleIDs.has(q.id))continue;
   const i=state.herd++;
   if(isCPU){const o=adults[i]??makeCpu();doPose(o,q,scales);o.visible=true;o.userData.unitID=q.id;
    for(let j=0;j<4;j++){const w=o.children[j];w.geometry=adultFar.parts[j].geo;w.material=adultFar.parts[j].mat;w.position.set(0,0,0);}}
   else addGpu(farBatch??=pool(adultFar,WIND_RESCUE_ART.gpuHerdLimit),q,scales);
   visibleIDs.add(q.id);
  }
  const tideView=candidates.some(c=>c.q.desertTide),tideSlots=isCPU?346:515;
  const farLimit=(tideView?tideSlots:distantLimit)-crestBudget;let coastCount=0,tideCount=0;
  function stampDistant({q,scales}){
   if(state.coastFar>=farLimit||visibleIDs.has(q.id)||!q.desertTide&&coastCount>=distantLimit-crestBudget)return;
   if(q.desertTide)tideCount++;else coastCount++;
   const i=state.coastFar++;
   // Reveal dry anchors which existed but could never draw. Keep the near
   // participants/shore crests unchanged; additional more distant bodies
   // use their integrated low-poly armor with the same shared two passes.
   const horizontal=p?(p.x-q.x)**2+(p.z-q.z)**2:Infinity;
   const horizon=q.desertTide?horizontal>115**2||tideCount>=52:
                         horizontal>162**2||coastCount>(isCPU?85:117);
   const model=horizon?lowTide:silhouette;
   if(isCPU){const o=distant[i]??madeDistant();doPose(o,q,scales);o.visible=true;o.userData.unitID=q.id;
    for(let k=0;k<o.children.length;k++)o.children[k].geometry=model.parts[k].geo;}
   else addGpu(horizon?(lowTideBatch??=pool(lowTide,tideSlots)):(coastBatch??=pool(silhouette,tideSlots)),q,scales);
   visibleIDs.add(q.id);
  }
  for(const entry of joins)stampDistant(entry);
  // Reserve visible bodies by actual world sector, then fill each sector.
  // The forward headland cannot exhaust the low-detail budget and leave
  // the second bend bare. No terrain tile or on-screen masking changes.
  for(let depth=0,more=true;more&&state.coastFar<farLimit;depth++){
   more=false;for(const sector of coastGroups.values()){
    const candidate=sector[depth];if(!candidate)continue;
    more=true;if(state.coastFar>=farLimit)break;stampDistant(candidate);
   }
  }
  for(const o of GPU){o.instanceMatrix.needsUpdate=true;o.visible=o.count>0;}
 }
 function update({phase='dormant',active=false,elapsed=0,flight=null,herd=[],camera=null,climax=null}={}){
  const offshore=phase==='shore'||phase==='coast-watch';
  const alive=active&&(phase==='quiet'||phase==='chase'||offshore),shown=alive&&offshore&&realPose(flight);
  state.phase=phase;state.cargo='unseen';state.rods=state.trail=0;
  root.visible=alive;flying.visible=cargo.visible=trail.visible=shown;
  displayHerd(herd,camera,alive);
  if(!shown)return {...state};
  const t=Number.isFinite(elapsed)?elapsed:0;
  screws(t);
  flying.position.set(flight.x,flight.y,flight.z);flying.rotation.set(0,flight.yaw,0);
  vessel.position.y=.075*sin(t*1.61);vessel.rotation.set(.038*sin(.99*t),0,.057*sin(t*1.36)+(flight.roll||0));
  // Continuous simple art rig. Map provides boat flight, and optionally
  // a surveyed land placement. Without actual dry support release is barred.
  const f=validRelease(climax?.cargo)&&Number.isFinite(climax?.release)?clamp(climax.release):0;
  const a=f*f*(3-2*f);
  w0.set(.17*sin(t*1.34-.44),-6.13+.073*sin(t*1.61-.59),-.03-.28*cos(t*.89)+(flight.swing||0));
  root.updateWorldMatrix(true,false);flying.updateWorldMatrix(true,false);
  flying.localToWorld(w0);
  if(f>0)w0.lerp(w1.set(climax.cargo.x,climax.cargo.y,climax.cargo.z),a);
  cargo.position.copy(root.worldToLocal(w0));
  cargo.rotation.set(.075*sin(t*1.02-.52)-.135*(flight.swing||0),flight.yaw,.084*sin(t*1.36-.9)-.36*(flight.roll||0),'YXZ');
  if(f>0){
   const q=climax.cargo;
   restUp.fromArray(q.normal??[0,1,0]).normalize();
   restForward.set(sin(q.yaw),0,cos(q.yaw));
   restForward.addScaledVector(restUp,-restForward.dot(restUp)).normalize();
   restRight.crossVectors(restUp,restForward).normalize();
   stand.setFromRotationMatrix(groundBasis.makeBasis(restRight,restUp,restForward));
   cargo.quaternion.slerp(stand,a);
  }
  // Rest on native ground before releasing: normalize to the exact settled
  // body foot datum. World trajectory remains the map's for all phases.
  const retract=f>=1&&climax?.detached===true;
  envelope.rotation.set(-a*PI*.5,0,0);
  envelope.position.set(0,(.97-restMinY+.011)*a,0);
  const pace=retract?climax.cargo.drive||0:0,beat=climax?.cargo?.stride||0;
  envelope.rotation.z=.036*pace*sin(beat);
  envelope.position.y+=.036*pace*(1-cos(2*beat));
  for(let i=2;i<=3;i++){
   const leg=upright.children[i],side=i===2?1:-1;
   leg.position.z=side*.026*pace*sin(beat);
   leg.position.y=.054*pace*Math.max(0,side*cos(beat));
  }
  flying.updateWorldMatrix(true,true);cargo.updateWorldMatrix(true,true);trail.updateWorldMatrix(true,false);
  for(let i=0;i<cables.length;i++){
    pinA.copy(upperHooks[i]);vessel.localToWorld(pinA);flying.worldToLocal(pinA);
    pinB.copy(lowerHooks[i]);envelope.localToWorld(pinB);flying.worldToLocal(pinB);
    if(retract){const q=Number.isFinite(climax?.retract)?clamp(climax.retract):0;
      pinB.lerp(pinA,q);if(q>=.98){cables[i].visible=false;continue;}
    }
    if(!retract&&pinA.distanceTo(pinB)>18){ // Bad caller transform: never draw runaway rig.
      flying.visible=cargo.visible=trail.visible=false;state.cargo='invalid';state.rods=0;return {...state};
    }
    span(cables[i],pinA,pinB,.078);state.rods++;
  }
  state.cargo=retract?'resting':f>0?'lowering':'attached';
  trail.visible=f<.94;
  if(trail.visible){
    const p=envelope.localToWorld(tmp.copy(dropStart));trail.worldToLocal(p);
    for(let i=0;i<dots.length;i++){
      const age=((t*.68-i/dots.length)%1+1)%1,o=dots[i],scale=(.036+.009*sin(i*2.49))*(1-age*.82);
      const drift=age*(.26+1.73*age);
      o.position.set(p.x-sin(flight.yaw)*drift+.13*sin(8*age+i),p.y-3.66*age*age,p.z-cos(flight.yaw)*drift+.12*cos(7*age+i));
      o.scale.set(scale*(1-.41*age),scale*(1.12+age*.57),scale*(1-.4*age));
    }
    state.trail=dots.length;
  }
  return {...state};
 }
 function dispose(){
  root.removeFromParent();for(const o of GPU)o.dispose();for(const item of ownG)item.dispose();for(const item of ownM)item.dispose();
  // Local cache only. Never dispose geometries supplied by another stock
  // world actor. deriveHerd above exclusively owns these three LOD payloads.
  const stockMats=new Set();
  if(H)for(const g of [baby,adultFar,adultNear,resident])for(const p of g.parts){p.geo.dispose();stockMats.add(p.mat);}
  for(const m of stockMats)m.dispose();
 }
 // Observation only. Report the two bodies that were actually drawn,
 // not a speculative waypoint or unloaded art.
 const shipTarget=new T.Vector3(),babyTarget=new T.Vector3(),ndc=new T.Vector3();
 function coastTargets(){
  if(!root.visible||!flying.visible||!cargo.visible||state.cargo!=='attached')return null;
  return [flying.getWorldPosition(shipTarget),cargo.getWorldPosition(babyTarget)];
 }
 function inCoastFrame(q,camera){
  if(!camera?.isCamera)return false;
  camera.updateMatrixWorld(true);ndc.copy(q).project(camera);
  return Math.abs(ndc.x)<.94&&Math.abs(ndc.y)<.94&&ndc.z>-1&&ndc.z<1;
 }
 return {root,update,dispose,coastTargets,inCoastFrame};
}

// Runtime advances at most one small construction batch per animation frame
// after verified cave floor; standalone artist use can request the same exact
// finished scene synchronously. A borrowed stock layer is never disposed.
export function prepareWindRescueActors(T,scene,options){
 const stages=windRescueArt(T,scene,options);let ready=null;
 return {step(){if(ready)return ready;const q=stages.next();if(q.done)ready=q.value;return ready;}};
}
export function mountWindRescueActors(T,scene,options){
 const pending=prepareWindRescueActors(T,scene,options);let art=null;
 while(!art)art=pending.step();return art;
}
