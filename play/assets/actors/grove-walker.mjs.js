// Sunwell | contact-solved daylight walk. The reduced mesh remains one indexed draw.
// Height and vertex runs were measured from the original independently authored
// rig, after the same weld used in both game packages. Do not bind a new bake
// to the old layout by accident; another shape still renders in its rest pose.
import {makeRig} from './grove-rig.mjs.js';

const sourceHash='de8242e1f784308bf8228e6f57c53ddeb7f084ab008f19e20298662e965d5bd7';
const H=7.16580867767334;
const keys=['foreR','hindL','foreL','hindR'];
const {abs,min,max,cos,sin,PI}=Math;
function cubic(t){t=max(0,min(1,t));return t*t*(3-2*t)}
function ss(a,b,x){return cubic((x-a)/(b-a))}
function q5(t){return t*t*t*(10+t*(6*t-15))}
const isHead=i=>(i>=10414&&i<19616)||(i>=19972&&i<20621);
const isTail=i=>i>=32988&&i<33155;
const paw=(x,z)=>(z>=-.40?'fore':'hind')+(x>0?'L':'R');

// A little less pinching below the last rib; widen around the axis of each
// leg, not the spine. Keep the clearance between limbs and the shin shape.
// Skin and groom share a continuous rest-space warp before binding.
function* dress(P,colour,lag){
 const {exp,sign}=Math;
 for(let j=0,i=0;j<P.length;j+=3,i++){
  if(i&&i%2048===0)yield;
  const x=P[j],y=P[j+1],z=P[j+2],d=abs(x);
  if(isHead(i)||i>=19616&&i<19972||y<.51||y>3.81)continue;
  if(isTail(i)){lag[i]=ss(2.52,1.15,y)**2;continue}
  const back=ss(.65,-.55,z)*ss(-2.35,-1.86,z);
  const loin=ss(1.12,2.07,y)*ss(3.61,3.12,y)*back;
  const thigh=ss(.65,1.26,y)*ss(2.35,1.74,y)*ss(-.45,-.99,z)*ss(-2.30,-1.93,z);
  const rearAxis=sign(x)*(.46+.021*ss(1.26,2.02,y));
  const hind=thigh*ss(.08,.30,d),ventral=ss(1.16,1.72,y)*ss(2.51,2.02,y)*ss(.94,.42,d);
  const slope=ss(1.04,1.71,y)*ss(3.65,3.08,y)*ss(1.05,-.58,z);
  P[j]=x*(1+loin*(.056+.044*exp(-((z+.72)**2)/.32)))+(x-rearAxis)*hind*.19;
  P[j+1]=y+back*(.077*ss(2.35,3.08,y)*ss(3.65,3.26,y)-.061*ventral);
  P[j+2]=z+(z+1.385)*hind*.096;
  const fur=i>=20621;
  if(fur){
   // Curved outer mantle tips, deeper rusty undercoat and a lighter shoulder
   // gradient. The cream front is not tinted; no particles or alpha cards.
   const fall=ss(3.63,2.48,y)*ss(.49,1.08,y),mantle=ss(.22,.87,d)*ss(.95,1.73,y);
   const crest=ss(.69,-.095,z)*ss(-2.45,-1.92,z);
   const locks=(.57+.25*sin(14*z+3*y+7*d)+.18*cos(33*z-4*y-10*d));
   const softness=fall*crest*(.63*mantle+.89*hind+.27*ventral);
   P[j+1]-=(.071+.070*locks)*softness;
   P[j]+=(x-rearAxis)*hind*.09+sign(x)*.029*mantle*fall*crest*locks;
   lag[i]=min(1,.21*fall+.67*softness+.47*ss(.46,.87,z)*fall*ss(3.43,2.30,y));
  }
  const blend=ss(.85,.015,z)*ss(-2.42,-1.91,z)*ss(.56,1.03,y)*ss(3.82,3.39,y);
  if(blend>0){
   const c=colour.array;
   const light=ss(1.24,3.23,y),outer=ss(.15,.85,d);
   const tip=.56+.25*sin(z*13.2+d*6.1+y*2.5)+.19*cos(y*8.7+19*z-d*5.9);
   const a=blend*(fur?.51:.34);
   const v=(.77+.20*outer)*(.67+.34*light+.04*slope);
   c[j]+=(v*(.255+tip*.258)-c[j])*a;
   c[j+1]+=(v*(.065+tip*.155)-c[j+1])*a;
   c[j+2]+=(v*(.022+tip*.069)-c[j+2])*a;
  }
 }
 colour.needsUpdate=true;
}

// The ground is a triangulated incline, not a plane. Survey each foot using
// only referenced vertices, so a discarded weld cannot lift the foot.
function assay(P,I,floorAt,frame,step){
 const samples={foreL:[],foreR:[],hindL:[],hindR:[]};
 const seen=new Uint8Array(P.length/3),e=frame.elements;
 for(const i of I){
  const j=3*i;if(seen[i]||P[j+1]>.245)continue;seen[i]=1;
  const x=P[j],y=P[j+1],z=P[j+2];
  samples[paw(x,z)].push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
 }
 return (key,distance)=>{
   const p=samples[key];let lift=-Infinity;
   for(let i=0;i<p.length;i+=3){
    lift=max(lift,floorAt(p[i]+distance*e[8],p[i+2]+distance*e[10])-(p[i+1]+distance*e[9]));
   }
   return lift;
 };
}

// A finished encounter is held, never played backwards or teleported to frame 0.
// Half a metre across a sloping root shelf; three or four points of support.
// Touchdown height, lateral weight shift, and shoulder lag are coupled.
const reach=1.16;
function steps(survey,crossing){
 const beats=[],from={};
 for(let i=0;i<(crossing?28:8);i++){
  const k=keys[i%4],start=.48+(crossing?.406:.79)*i
  const goal=crossing?Math.min(11.1,.444*(i+1)):i<4?[.29,.47,.61,.76][i]:reach;
  const p=from[k]??{z:0,h:0},end={z:goal,h:survey(k,goal)};
  const ledge=max(0,...[.22,.50,.78].map(t=>survey(k,p.z+t*(goal-p.z))-((1-t)*p.h+t*end.h)));
  beats.push({key:k,start,end:start+.626,a:p,b:end,ledge});
  from[k]=end;
 }
 return beats;
}
function evaluate(t,beats,up,scale,crossingYaw=null){
 const feet={},contact={},breath=sin(t*1.38)*.008;
 for(const k of keys){feet[k]={offset:[0,0,0]};contact[k]=true}
 let settle=0,roll=0,sides=0,tilt=0,drag=0,carry=0,shoulders=0,pelvis=0;
 for(const b of beats){
   const k=b.key,front=k[0]==='f',side=k.endsWith('L')?1:-1;
   const tt=t-b.start,d=t-b.end;
   const wind=ss(-.31,.02,tt)*(1-ss(0,.43,d));
   const drop=ss(-.049,.147,d)*(1-ss(.147,.54,d));
   const lag=ss(.05,.30,d)*(1-ss(.30,.65,d));
   settle+=drop*(front?.047:.034);
   sides+=side*(.039*drop-.051*wind);roll+=side*(.015*drop-.017*wind);
   tilt+=(front?1:-.62)*.021*drop;drag+=(front?1:-.78)*lag;
   carry+=ss(-.26,.91,tt)*(b.b.z-b.a.z)*.25;
   const lift=ss(-.33,.90,tt)*(b.b.h-b.a.h)*.5;
   if(front)shoulders+=lift;else pelvis+=lift;
   if(tt<0)continue;
   const u=min(1,tt/(b.end-b.start)),k0=q5(u),arc=64*(u*(1-u))**3;
   const advance=b.a.z+(b.b.z-b.a.z)*k0;
   const rise=b.a.h+(b.b.h-b.a.h)*k0+arc*((front?.170:.147)*scale+1.31*b.ledge);
   feet[k].offset=[up.x*rise+side*arc*.018,up.y*rise,up.z*rise+advance];
   feet[k].pitch=.121*arc*(.49-u);
   contact[k]=u>=1;
 }
 const height=(shoulders+pelvis)*.5;
 const lookTime=t-(beats.length>8?5.3:0),gaze=ss(7.06,9.02,lookTime)*(1-.31*ss(10.68,13.16,lookTime));
 const listen=beats.length>8?ss(2.18,4.35,t)*(1-ss(4.9,7.48,t)):0
 // A diagonal approach keeps four planted feet fixed through the turn.
 // Retain the original short walk when used outside the sanctuary.
 const turn=ss(5.4,11.23,t), focus=ss(10.99,12.81,t)
 const yaw=crossingYaw!=null
  ?crossingYaw*(.174+.61*turn+.32*focus-.117*ss(15.,17.7,t))-.13*listen
   +.021*sin(t*.86)+.044*sin(t*.47+.36)
  :gaze*(.978+.038*sin(t*.74))-.41*listen;
 const lean=(pelvis-shoulders)/scale/2.39;
 // Settle the throat after the last footfall, then shift attention from
 // the bank to the surface. Do not translate the four planted contacts.
 const lower=beats.length>8?ss(14.75,17.61,t)*(.072+.064*cos(t*.643+.91)+.013*sin(t*2.28)):0
 return {feet,contact,travel:carry,coatDrag:drag,phase:min(1,t/11.4),gaze,
  torsoOffset:[sides+up.x*height,up.y*height-settle+breath,carry+height*up.z],
  torsoRoll:roll,torsoPitch:tilt+lean,neckPitch:-tilt*.66-lean*.34+drag*.01+gaze*.021+.33*lower,
  neckMidPitch:-tilt*.19+drag*.008+breath,headPitch:listen*.079-tilt*.11-gaze*.014+sin(t*.88)*.011+.67*lower,
  neckYaw:yaw*.32,neckMidYaw:yaw*.30,headYaw:yaw*.38,headRoll:gaze*.018};
}

// Long welded wisps can cross from a thigh to the free mantle. Constrain
// only their fibres, never the load-bearing mesh or rigid head. This small
// local projection works after skinning at any capture rate without history.
function* bindMantle(I,P,scale){
 const pairs=[],radii=[],used=new Set(),bins=Array.from({length:48},()=>[]);
 for(let j=0;j<I.length;j+=3){
   if(j&&j%6144===0)yield;
   if(I[j]<20621||isTail(I[j]))continue;
   for(let k=0;k<3;k++){
     const a=I[j+k],b=I[j+(k+1)%3];
     if(a<20621||b<20621||isTail(a)||isTail(b))continue;
     const key=min(a,b)*65536+max(a,b);
     if(used.has(key))continue;used.add(key);
     const l=3*a,r=3*b;
     const length=scale*Math.hypot(P[l]-P[r],P[l+1]-P[r+1],P[l+2]-P[r+2]);
     if(length<.001)continue;
     bins[min(47,Math.floor(length*175))].push(l,r,length*length);
   }
 }
 // End each pass with the shortest seam edges so large panels cannot
 // immediately tear open the short fibres they share a vertex with.
 for(const t of bins.reverse())for(let j=0;j<t.length;j+=3){pairs.push(t[j],t[j+1]);radii.push(t[j+2])}
 const indices=Uint32Array.from(pairs),rest=Float32Array.from(radii);
 return function relax(A){
  for(let pass=0;pass<3;pass++){
   for(let i=0,j=0;i<rest.length;i++,j+=2){
     const l=indices[j],r=indices[j+1];
     const x=A[l]-A[r],y=A[l+1]-A[r+1],z=A[l+2]-A[r+2];
     const d=x*x+y*y+z*z,a=rest[i];
     if(d>1.3225*a||d<.5041*a&&d>1e-12){
       const f=.5*(1-(d>a?1.15:.71)*Math.sqrt(a/d));
       A[l]-=f*x;A[l+1]-=f*y;A[l+2]-=f*z;
       A[r]+=f*x;A[r+1]+=f*y;A[r+2]+=f*z;
     }
   }
  }
 };
}
export function mountGroveWalker(...args){
 const job=prepareGroveWalker(...args)
 let part
 do{part=job.next()}while(!part.done)
 return part.value
}
// Yield only between setup operations. Pose, contacts and motion all stay
// synchronous. The same order of indices preserves the original skin.
export function* prepareGroveWalker(T,o,normalized,height,datum,floorAt){
 if(o.userData.asset!==sourceHash||normalized.length!==36211*3||!floorAt)return null;
 const scale=height/H,M=new T.Matrix4().makeRotationX(datum.pitch);
 M.multiply(new T.Matrix4().makeRotationZ(datum.roll)).scale(new T.Vector3(-scale,scale,-scale));
 M.setPosition(datum.x,datum.y,datum.z);
 const up=new T.Vector3(0,1,0).transformDirection(M.clone().invert()).multiplyScalar(1/scale);
 const g=o.geometry,p=g.attributes.position,n=p.count,world=p.array;
 // No second viewer mesh, particles, or GPU skinning requirement. CPU and WebGL
 // use the same position buffer and the same survey. The source never mutates.
 const P=new Float32Array(normalized.length);
 for(let i=0;i<P.length;i++)P[i]=normalized[i]*H;
 yield;
 const lag=new Float32Array(n);
 yield* dress(P,g.attributes.color,lag);
 yield;
 // Contact and stride are calibrated on the full rest model. When a
 // separate head and skinned coat are supplied, exclude the original hair
 // from the iterative constraint solve and per-frame matrix multiplications.
 const beats=steps(assay(P,g.index.array,floorAt,M),datum.crossing);
 let index=g.index.array,active=null
 if(datum.renderVertex){
  const a=[],use=datum.renderVertex
  for(let i=0;i<index.length;i+=3)if(use(index[i])&&use(index[i+1])&&use(index[i+2]))a.push(index[i],index[i+1],index[i+2])
  active=Uint32Array.from(new Set(a)).sort()
  g.setIndex(a);index=g.index.array
 }
 const relax=yield* bindMantle(index,P,scale);
 yield;
 const rig=makeRig(T),R=rig.matrices.map(()=>new T.Matrix4());
 const B=new Uint8Array(n*4),W=new Float32Array(n*4);
 for(let i=0;i<n;i++){
   const j=3*i;
   if(i&&i%1024===0)yield;
   rig.bindOne(P[j],P[j+1],P[j+2],isHead(i)?3:isTail(i)?0:null,B,W,4*i);
 }
 let elapsed=0,stats=null;
 function pose(t){
   const motion=evaluate(t,beats,up,scale,datum.crossingYaw);
   const a=rig.pose(motion);
   for(let b=0;b<R.length;b++)R[b].multiplyMatrices(M,rig.matrices[b]);
   const drift=motion.coatDrag*.036+.008*sin(1.41*t),tail=.041*sin(1.31*t)+.015*motion.coatDrag;
   const count=active?active.length:n
   for(let at=0;at<count;at++){
    const i=active?active[at]:at,j=3*i
    const x=P[j],y=P[j+1],z=P[j+2],k=i*4;
    let u=0,v=0,r=0;
    for(let h=k;h<k+4&&W[h]>0;h++){
     const e=R[B[h]].elements,s=W[h];
     u+=s*(e[0]*x+e[4]*y+e[8]*z+e[12]);
     v+=s*(e[1]*x+e[5]*y+e[9]*z+e[13]);
     r+=s*(e[2]*x+e[6]*y+e[10]*z+e[14]);
    }
    if(lag[i]){
      const drag=lag[i]*scale;
      u-=drag*(isTail(i)?tail:drift*.38*Math.sign(x));
      v-=drag*abs(drift)*.69;r+=drag*drift;
    }
    world[j]=u;world[j+1]=v;world[j+2]=r;
   }
   relax(world);
   p.needsUpdate=true;elapsed=t;
   stats={seconds:t,travel:motion.travel*scale,phase:t<.48?'listen':t<beats.at(-1).end?'walk':t<beats.at(-1).end+.46?'halt':t<beats.at(-1).end+2.42?'turn':'watch',gaze:motion.gaze,contacts:{...a.contact},joints:a.joints,drag:motion.coatDrag};
   return stats;
 }
 p.setUsage?.(T.DynamicDrawUsage);
 yield;pose(0);yield;g.computeVertexNormals();g.computeBoundingBox();
 // Conservative envelope for the crown sweep and stride, since the host uses
 // geometry bounds for its early frustum test rather than object transforms.
 g.boundingBox.expandByVector(new T.Vector3(1.22,.39,1.27));
 if(datum.crossing)g.boundingBox.min.z-=12;
 g.boundingBox.getBoundingSphere(g.boundingSphere);
 o.userData.status='visible-only · planted gait and glance';
 o.userData.motion='grove-walk-v1';
 return {
   advance(dt){if(o.visible&&dt>0)pose(elapsed+dt)},
   reset(){if(elapsed>0)pose(0)},
   get headMatrix(){return R[3]},
   get coatMatrices(){return R},
   footprint(key){return stats.joints[key].toe.clone().applyMatrix4(M)},
   get state(){return stats}
 };
}
