// Generic one-step quadruped sampler and CPU skin adapter for THREE.
// Model coordinates: +Y up, +Z forward, animal's left is +X. Lengths use model units.
// No geometry or media is bundled. Passing a descriptor adjusts the rest skeleton.
const limbs = ['foreL','foreR','hindL','hindR'];
const clamp = t => Math.max(0,Math.min(1,t));
const fade = (v,a,b) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const v0=[0,0,0],empty=Object.freeze({});
export const names=Object.freeze(['torso','neck','neckMid','head',
 ...limbs.flatMap(key=>['upper','lower','cannon','pastern','foot'].map(j=>key+'.'+j))]);
export const boneNames=names;
export const phases=Object.freeze({lift:.235,plant:.725,duration:3.6});
// The five landmarks per leg are proximal socket, bend, second bend,
// narrow lower joint, and the point below which the foot is rigid.
function defaultDescriptor(){
 const legs={};
 for(const s of [1,-1]){
  const d=.129*s,side=s>0?'L':'R';
  legs['fore'+side]={
   chain:[[s*.383,2.405,.665+d],[s*.403,1.83,.581+d],[s*.403,1.275,.746+d],
    [s*.414,.49,.682+d],[s*.425,.211,.791+d]],
   toe:[s*.425,0,.923+d],radius:.332,shoulder:.19
  };
  legs['hind'+side]={
   chain:[[s*.404,2.382,-1.454+d],[s*.45,1.841,-1.215+d],[s*.449,.969,-1.75+d],
    [s*.441,.59,-1.73+d],[s*.431,.21,-1.512+d]],
   toe:[s*.431,0,-1.357+d],radius:.398,shoulder:.108
  };
 }
 return {torso:[0,2.255,-.298],neck:[0,2.634,.65],neckMid:[0,3.126,.845],
  head:[0,3.592,1.17],legs,unit:1,step:{side:'foreR',duration:phases.duration,
   length:.382,height:.206,turn:.425,dip:.288}};
}
function createQuadrupedRig(T,descriptor={}){
 const defaults=defaultDescriptor(),user=descriptor??empty;
 const unit=user.unit??1;
 if(!(unit>0&&Number.isFinite(unit)))throw new RangeError('unit must be positive');
 const vec=a=>a?.isVector3?a.clone():new T.Vector3().fromArray(a);
 function point(a,b){const v=a?vec(a):vec(b).multiplyScalar(unit);
  if(!Number.isFinite(v.lengthSq()))throw new Error('Invalid skeleton landmark');return v}
 const rest=Object.fromEntries(['torso','neck','neckMid','head'].map(k=>[k,point(user[k],defaults[k])]));
 const step={...defaults.step,unit,length:defaults.step.length*unit,height:defaults.step.height*unit,...user.step};
 if(!(step.duration>0))throw new Error('Invalid duration');
 const legs={},lookup=new Map(names.map((n,i)=>[n,i]));
 const matrices=names.map(()=>new T.Matrix4());
 const getIndex=k=>{const i=lookup.get(k);if(i===undefined)throw new Error('Unknown quadruped basis: '+k);return i};
 const apply=(p,i)=>p.clone().applyMatrix4(matrices[i]);
 for(let li=0;li<4;li++){
  const k=limbs[li],src=user.legs?.[k]??empty,def=defaults.legs[k];
  if(src.chain&&src.chain.length!==5)throw new Error(k+': need five chain landmarks');
  const chain=def.chain.map((p,i)=>point(src.chain?.[i],p)),toe=point(src.toe,def.toe);
  const lengths=chain.slice(1).map((p,i)=>p.distanceTo(chain[i]));
  if(lengths.some(d=>d<unit*.002)||chain.slice(1).some((p,i)=>p.y>=chain[i].y))
   throw new Error(k+': chain must descend, with non-zero bone lengths');
  legs[k]={k,li,chain,toe,lengths,radius:src.radius??def.radius*unit,
   shoulder:src.shoulder??def.shoulder*unit,after:chain.map(p=>p.clone()),base:4+li*5};
 }
 const TR=(p)=>new T.Matrix4().makeTranslation(p.x,p.y,p.z);
 function about(p,yaw=0,pitch=0,roll=0,offset=v0){
  const r=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  return TR(p.clone().add(vec(offset))).multiply(r).multiply(TR(p.clone().negate()));
 }
 function limbMatrix(out,beg,end,to,finish){
   const a=end.clone().sub(beg),b=finish.clone().sub(to),scale=b.length()/a.length()-1;
   a.normalize();b.normalize();
   const q=new T.Quaternion().setFromUnitVectors(a,b);
   const stretch=new T.Matrix4();const ax=a.toArray();
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)stretch.elements[4*i+j]+=ax[i]*ax[j]*scale;
   out.copy(TR(to)).multiply(new T.Matrix4().makeRotationFromQuaternion(q))
     .multiply(stretch).multiply(TR(beg.clone().negate()));
 }
 // FABRIK seeded from the neutral pose each frame: deterministic seek and no drift.
 // Too-distant requests extend the chain along its axis, never moving stance feet.
 function solve(L,pose){
   const {chain:P,after:A,lengths:D,base}=L;
   const foot=pose.feet?.[L.k]??empty,offset=vec(foot.offset??v0);
   const swing=clamp((offset.y/unit)/.208);
   // Travel is rigid root motion, not part of the leg's stride. Do not
   // accumulate path translation into the shoulder as a walk progresses.
   const move=(offset.z-(pose.travel??0))/unit;
   const origin=apply(P[0],0);
   origin.z+=L.shoulder*(.32*swing+.55*move);
   origin.y+=L.shoulder*.19*swing;
   if(foot.socketOffset)origin.add(vec(foot.socketOffset));
   const target=matrices[base+4].copy(about(L.toe,foot.yaw,foot.pitch,foot.roll,offset));
   const tip=P[4].clone().applyMatrix4(target);
   const reach=D.reduce((p,q)=>p+q,0),dist=origin.distanceTo(tip);
   const top=origin.clone().sub(P[0]),bottom=tip.clone().sub(P[4]);
   A[0].copy(origin);A[4].copy(tip);
   for(let i=1;i<4;i++){
     const f=(P[0].y-P[i].y)/(P[0].y-P[4].y);
     A[i].copy(P[i]).addScaledVector(top,1-f).addScaledVector(bottom,f);
     A[i].z+=(L.li<2?[-.15,.154,-.067]:[.068,-.05,-.022])[i-1]*swing*unit;
   }
   const place=(i,p,d)=>A[i].sub(A[p]).setLength(d).add(A[p]);
   if(dist>=reach-1e-7*unit){
     let sum=0;for(let i=1;i<4;i++){sum+=D[i-1];A[i].lerpVectors(origin,tip,sum/reach)}
   }else{
    for(let it=0;it<54;it++){
      A[4].copy(tip);
      for(let i=3;i>=0;i--)place(i,i+1,D[i]);
      A[0].copy(origin);
      for(let i=1;i<=4;i++)place(i,i-1,D[i-1]);
      if(A[4].distanceToSquared(tip)<1e-15*unit*unit)break;
    }
    A[4].copy(tip);
   }
   L.extension=Math.max(0,dist/reach-1);
   for(let i=0;i<4;i++)limbMatrix(matrices[base+i],P[i],P[i+1],A[i],A[i+1]);
 }
 const state={controls:{},contact:{},joints:{},time:0};
 function pose(p={}){
   matrices[0].copy(about(rest.torso,p.torsoYaw,p.torsoPitch,p.torsoRoll,p.torsoOffset));
   for(const [i,n] of [[1,'neck'],[2,'neckMid'],[3,'head']]){
     matrices[i].copy(matrices[i-1]).multiply(about(rest[n],p[n+'Yaw'],p[n+'Pitch'],p[n+'Roll'],p[n+'Offset']));
   }
   for(const L of Object.values(legs))solve(L,p);
   state.controls=p;
   state.time=(p.phase??0)*step.duration;
   for(const [n,q] of Object.entries(rest))state.joints[n]=apply(q,getIndex(n));
   for(const [n,L] of Object.entries(legs)){
    const tip=apply(L.toe,L.base+4);
    state.joints[n]={chain:L.after.map(p=>p.clone()),toe:tip,extension:L.extension};
    state.contact[n]=p.contact?.[n]??Math.abs(tip.y-L.toe.y)<unit*1e-6;
   }

   return state;
 }
 // up to four weights, normalized, smooth across all joint borders
 const weightIndex=new Int16Array(4),weightValue=new Float64Array(4);
 function weights(x,y,z,fixed){
   let n=0;
   function add(index,w){if(w>1e-9){weightIndex[n]=index;weightValue[n++]=w}}
   if(fixed!=null){add(fixed,1);return 1}

   // The forehead rides with the rigid face; the lower mane pivots about
   // the neck, with progressively less twist away from its centreline.
   if(y>2.22*unit){
     const radial=Math.hypot(.78*x,z-.96*unit)/unit;
     const horizon=clamp((y/unit-2.22)*(1+.10*(z/unit-.72))/1.60);
     const spread=1/(1+Math.max(0,radial-.32)**2*.96);
     const u=horizon*spread;
     const q=fade(y/unit,3.41,3.825)*fade(z/unit,.53,1.06);
     const t=u+(1-u)*q,v=1-t;
     add(0,v*v*v);add(1,3*t*v*v);add(2,3*t*t*v);add(3,t*t*t);
     return n;
   }
   let nearest=null,d2=Infinity,j=0;
   const dividingZ=.5*(legs.foreR.chain[0].z+legs.hindR.chain[0].z);
   for(const key of limbs){
      if((key==='foreL'||key==='hindL')!==(x>=0))continue;
      if((key==='foreL'||key==='foreR')!==(z>=dividingZ))continue;
      const L=legs[key],p=L.chain;let id=0;
      while(id<3&&y<p[id+1].y)id++;
      const a=p[id],b=p[id+1],k=clamp((y-a.y)/(b.y-a.y));
      const dx=x-a.x-(b.x-a.x)*k,dz=z-a.z-(b.z-a.z)*k,d=dx*dx+dz*dz;
      if(d<d2){nearest=L;d2=d;j=id}
   }
   const L=nearest,P=L.chain,r=L.radius;
   const below=1-fade(y,P[0].y-1.50*unit,P[0].y-.56*unit);
   const blend=1-fade(y,P[0].y-.94*unit,P[0].y-.23*unit);
   const edge=fade(Math.abs(x),.009*unit,.369*unit)*fade(Math.abs(z-dividingZ),.078*unit,.533*unit);
   const core=(1-fade(Math.sqrt(d2),r*.42,r*1.68))*edge;
   const shoulderLimit=fade(y,1.94*unit,2.22*unit);
   const cuff=below*(1-fade(y,.775*unit,1.49*unit)*(1-edge));
   const leg=(cuff+(1-cuff)*blend*core)*(1-shoulderLimit);
   if(leg<1e-8){add(0,1);return n}
   add(0,1-leg);
   // Overlap local hinges so narrow ankle sections do not pinch.
   let remaining=leg;
   for(let i=1;i<=4;i++){
    const pivot=P[i].y;
    const span=i===4?.113*unit:Math.min(.31*unit,
      Math.max(.089*unit,Math.min(P[i-1].y-pivot,pivot-P[i+1].y)*.52));
    const mix=i===4?1-fade(y,pivot,pivot+span):1-fade(y,pivot-span,pivot+span);
    add(L.base+i-1,remaining*(1-mix));remaining*=mix;
    if(remaining<1e-9)return n;
   }
   add(L.base+4,remaining);
   return n;
 }
 function bindOne(x,y,z,fixed,B,W,i){const n=weights(x,y,z,fixed);for(let k=0;k<n;k++){B[i+k]=weightIndex[k];W[i+k]=weightValue[k]}}
 return {pose,matrices,bindOne};
}
// Same landmarks as the owner’s daylight posing study, without its full-res geometry.
export function makeRig(T){
 const soft=fade;
 const headLayer=new Set([2,3,4,5,8,15]);
 function stagShape(x,y,z,n=1){
   const high=headLayer.has(n)?1:soft(y,2.64,3.52)*soft(z,.32,.88);
   const elevated=.093*soft(y,.03,2.22);
   const backFill=soft(y,2.27,2.86)*soft(y,3.55,3.15)*soft(z,-2.13,-1.49)*soft(z,.69,.26);
   const chestDrop=soft(y,1.21,1.72)*soft(y,2.49,1.93)*soft(z,-.61,.12)*soft(z,1.30,.98);
   const thigh=soft(y,.85,1.43)*soft(y,2.30,1.63)*Math.max(soft(z,.00,-.83)*soft(z,-2.23,-1.91),soft(z,.02,.49)*soft(z,1.41,.96));
   const ribs=soft(y,1.31,2.23)*soft(y,3.28,2.73)*soft(z,-2.10,-1.50)*soft(z,.98,.47);
   const chest=soft(y,1.64,2.53)*soft(y,3.60,2.91)*soft(z,-.42,.61);
   const hock=soft(y,.27,.65)*soft(y,1.65,1.11);
   return [x*(1+.13*chest+.176*thigh+.187*ribs)*(1-.134*hock),y+elevated+.169*high+.042*chest+.207*backFill-.144*chestDrop,z-.152*high+.048*chest];
 }
   const d=defaultDescriptor();
   d.head=stagShape(0,3.74,1.18,3);d.neck=stagShape(0,2.67,.72);d.neckMid=stagShape(0,3.12,.95);d.torso=stagShape(...d.torso);
   for(const side of [-1,1]){
    const name=side>0?'L':'R',dd=side*.13;
    d.legs['fore'+name].toe=[side*.427,0,1.172+dd];
    d.legs['hind'+name].toe=[side*.43,0,-1.177+dd];
   }
   for(const L of Object.values(d.legs))L.chain=L.chain.map(p=>stagShape(...p));
 return createQuadrupedRig(T,d);
}
