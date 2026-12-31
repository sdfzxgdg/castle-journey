// Real-time support projections for the stock's 320 convex cells. No rigid-body
// engine or collision-shape JSON is loaded in the interactive viewer.
// The player is kinematic. We can adjust cargo but never the player's pose.
import {support} from './support.mjs.js';
import {sweep} from './gait.mjs.js';
const {min,max,hypot,sqrt,abs,exp}=Math;
const axes=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[0,1,1],[0,1,-1],[1,0,1],[1,0,-1],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1]].map(([x,y,z])=>{const k=1/hypot(x,y,z);return [x*k,y*k,z*k]});
const K=axes.length;
const normal=axes.flat();
export function flightGuard(T,A) {
 const V=()=>new T.Vector3(), m=new T.Matrix4(), base64=atob(support), bytes=new Uint8Array(base64.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=base64.charCodeAt(i);
 const raw=new Int16Array(bytes.buffer);
 let offset=0;
 if(raw[offset++]!==A.length)throw Error('Convex layout mismatch');
 const hulls=[];
 const bodies=A.map((stage,j)=>{
    const body={stage,j,carry:V(),offset:V(),goal:V(),pos:V(),weight:1,fade:0,cells:[],mass:Math.pow(stage.d.kg/stage.d.cells.length,-.41),limit:1};
    let n=raw[offset++];
    while(n--){
      const size=3*raw[offset++],xyz=new Float32Array(size);
      for(let t=0;t<size;t++)xyz[t]=raw[offset++]/2000;
      const cell={id:hulls.length,body,xyz,lo:new Float32Array(K),hi:new Float32Array(K)};
      body.cells.push(cell);hulls.push(cell);
    }
    return body;
 });
 // Share correction translations for physically welded sectors, each with
 // its own correctly oriented support points. No pairwise pushes between them.
 for(const b of bodies)if(b.stage.welded){
    const leader=bodies[b.stage.welded.id];
    b.parent=leader;leader.mass=min(leader.mass,b.mass);
    for(const h of b.cells)h.body=leader;
 }
 // Compound leaves have a single moving centre but several non-convex
 // outlines. Keep the inboard steam rails, prow and tanks clear as well.
 for(const b of bodies)b.allCells=b.cells.slice();
 for(const b of bodies)if(b.parent)b.parent.allCells.push(...b.cells);
 for(const b of bodies){
   const r=b.stage;
   b.sail=r.d.id==='port'||r.d.id==='starboard';
   b.side=r.d.id==='room'?0:r.d.id==='keelL'?-1:r.d.id==='keelR'?1:r.ground.x<0?-1:1;
 }
 const N=hulls.length;
 const stock=new Float32Array(N*N);
 const stats={bodies:bodies.length,proxies:N,substeps:0,coreDeflections:0,passes:0,corrections:0};
 function project(b){
    const r=b.stage, p=r.p, e=m.makeRotationFromQuaternion(r.q).elements;
    const a=e[0],c=e[4],d=e[8], f=e[1],g=e[5],h=e[9],i=e[2],j=e[6],k=e[10];
    for(const cell of b.cells){
      const {xyz,lo,hi}=cell;lo.fill(Infinity);hi.fill(-Infinity);
      for(let v=0;v<xyz.length;v+=3){
        const x=xyz[v],y=xyz[v+1],z=xyz[v+2];
        const X=a*x+c*y+d*z+p.x,Y=f*x+g*y+h*z+p.y,Z=i*x+j*y+k*z+p.z;
        for(let q=0,t=0;q<K;q++,t+=3) {
          const u=normal[t]*X+normal[t+1]*Y+normal[t+2]*Z;
          if(u<lo[q])lo[q]=u;
          if(u>hi[q])hi[q]=u;
        }
      }
    }
 }
 let nx,ny,nz;
 function separate(a,b){
    const u=a.body.offset,v=b.body.offset,x=u.x-v.x,y=u.y-v.y,z=u.z-v.z;
    let depth=1e6,c=0,dir=0;
    for(let l=0,k=0;l<K;l++,k+=3){
      const off=normal[k]*x+normal[k+1]*y+normal[k+2]*z,
        plus=b.hi[l]-a.lo[l]-off,minus=a.hi[l]-b.lo[l]+off;
      if(plus<0||minus<0)return 0;
      if(plus<depth){depth=plus;c=k;dir=1}
      if(minus<depth){depth=minus;c=k;dir=-1}
    }
    nx=dir*normal[c];ny=dir*normal[c+1];nz=dir*normal[c+2];return depth;
 }
 for(const b of bodies)project(b);
 // Stock hulls share intentional soldered seams. Store their original contact
 // allowance per pair rather than treating the packed machine as an explosion.
 for(const a of hulls)for(const b of hulls)if(a.id<b.id&&a.body!==b.body){
   const depth=separate(a,b);
   stock[a.id*N+b.id]=stock[b.id*N+a.id]=depth;
 }
 let crowded=false,parkedLookout=0;
 function clear(){
    crowded=false;parkedLookout=0;
    for(const b of bodies){b.offset.set(0,0,0);b.carry.set(0,0,0);b.fall=0}
 }
 const column=V();
 function avoidCore(b,frame,split,t){
   const {stage:r,offset:u}=b;
   // Current compact cabin, not the berth. Keep egress horizontal so material
   // cannot jump above the driver when they reverse into returning cargo.
   const w=split?sweep(.12,.72,t):(crowded?(b.parked?sweep(0,.24,t):1):sweep(.04,.26,r.f))*(1-sweep(.70,.94,r.f));
   if(!w||!b.weight||r.d.id==='room'&&r.f>.65)return;
   // Before capture of the lookout, the yard can briefly meet the high
   // part of the extending crown rather than the low hull skirt. A parked
   // signal mast yields along the apron; don't lift, shrink, or fasten it.
   const lookout=(!split&&r.d.id==='mast')?parkedLookout*(1-sweep(.06,.165,r.f)):0;
   column.set(-.245*lookout,2.17+4.96*lookout,.18+.93*lookout).applyQuaternion(frame.quaternion).add(frame.position);
   let push=0,X=0,Z=0;
   for(const h of b.cells){
      const lo=h.lo,hi=h.hi;
      if(hi[1]+u.y<column.y-1.31||lo[1]+u.y>column.y+1.28)continue;
      let x=max(lo[0]+u.x,min(hi[0]+u.x,column.x))-column.x,z=max(lo[2]+u.z,min(hi[2]+u.z,column.z))-column.z;
      const depth=1.48+1.03*lookout-hypot(x,z);
      if(depth<=push)continue;
      if(abs(x)+abs(z)<.001){
        x=(hi[0]+lo[0])*.5+u.x-column.x;z=(hi[2]+lo[2])*.5+u.z-column.z;
      }
      const inv=1/max(.001,hypot(x,z));X=x*inv;Z=z*inv;push=depth;
   }
   if(push>0){const d=min(.12,push*.61)*w;b.offset.x+=d*X;b.offset.z+=d*Z;stats.coreDeflections++}
 }
 function braceSide(b,t,frame){
    if(!b.weight||b.parent)return;
    const p=frame.position,u=b.offset;
    let reach=0;
    for(const h of b.allCells){
      const lo=h.lo,hi=h.hi;
      if(hi[2]+u.z<p.z-5.22||lo[2]+u.z>p.z+7.1)continue;
      if(b.side===0)reach=max(reach,hi[2]+u.z-p.z+4.92);
      else if(b.side<0)reach=max(reach,hi[0]+u.x-p.x+3.32);
      else reach=max(reach,p.x+3.32-lo[0]-u.x);
    }
    if(reach>0){
      const d=min(.236,reach)*sweep(.18,.68,t)*b.fade;
      if(b.side===0)u.z-=d;else u.x+=b.side*d;
      stats.coreDeflections++;
    }
 }
 // Yield around the moving rudder rather than the old parking pin.
 // The keel members are welded; their dedicated capture track takes
 // precedence. Project loose material horizontally before the normal
 // mesh/mesh solve so it can spread instead of tunnelling through neighbours.
 const stern=V();
 function clearFan(b,k){
   if(!k||!b.weight||!b.stage.d.seam)return;
   const u=b.offset;
   let push=0,X=0,Z=0;
   for(const h of b.cells){
     const lo=h.lo,hi=h.hi;
     if(hi[1]+u.y<stern.y-1.88||lo[1]+u.y>stern.y+1.8)continue;
     const cx=lo[0]+hi[0],cz=lo[2]+hi[2];
     let x=max(lo[0]+u.x,min(hi[0]+u.x,stern.x))-stern.x;
     let z=max(lo[2]+u.z,min(hi[2]+u.z,stern.z))-stern.z;
     const depth=2.55-hypot(x,z);
     if(depth<=push)continue;
     if(abs(x)+abs(z)<.005){x=cx*.5+u.x-stern.x;z=cz*.5+u.z-stern.z}
     const d=1/max(.004,hypot(x,z));X=x*d;Z=z*d;push=depth;
   }
   if(push){
     const d=min(.201,push*.61)*k*b.fade;
     u.x+=d*X;u.z+=d*Z;stats.coreDeflections++;
   }
 }
 // Widening the split can remove a support which existed in the baked
 // pile. Let unsupported pieces fall onto the actual lower stock instead of
 // leaving them suspended above the new gap. The thirteen projection axes
 // give the vertical clearance to contact, not a loose world AABB.
 function settleLoss(b,dt){
   const u=b.offset;
   let gap=b.goal.y+u.y-b.stage.floor;
   if(gap<=.0005){b.fall=0;return;}
   for(const h of b.allCells){
     other:for(const q of hulls){
       if(q.body===b)continue;
       const v=q.body.offset,x=u.x-v.x,z=u.z-v.z;
       if(h.lo[0]+x>q.hi[0]||h.hi[0]+x<q.lo[0]||h.lo[2]+z>q.hi[2]||h.hi[2]+z<q.lo[2])continue;
       const y=u.y-v.y;
       let clear=h.lo[1]+y-q.hi[1];
       if(clear>=gap||h.hi[1]+y<q.lo[1])continue;
       let lower=h.hi[1]+y-q.lo[1];
       for(let l=3,k=9;l<K;l++,k+=3){
         const ny=normal[k+1],d=x*normal[k]+z*normal[k+2];
         const hi=h.hi[l]+d-q.lo[l],lo=h.lo[l]+d-q.hi[l];
         if(ny===0){if(hi<0||lo>0)continue other;continue}
         clear=max(clear,y+(ny>0?lo:hi)/ny);
         lower=min(lower,y+(ny>0?hi:lo)/ny);
         if(clear>=gap||lower<0||lower<clear)continue other;
       }
       if(clear>=-.04)gap=max(0,clear-.00045);
     }
   }
   const fall=(b.fall||0)+9.81*dt,drop=min(gap,dt*fall);
   b.fall=drop<gap?fall:0;
   u.y-=drop;
 }
 function solve(t,dt,frame,split){
   stats.substeps++;
   // The workshop can be reacquired from inside the rubble as well as
   // from the far end of its field. In the first case allow nearby
   // debris to slide clear rather than forcing the driver to leave first.
   if(!split&&t<=dt+.00001){
     const d=hypot(frame.position.x,frame.position.z);
     crowded=d<11.8;
     // Close oblique return from beside the rubble, rather than a
     // stationary call from the middle or a remote recall.
     parkedLookout=sweep(1.02,2.22,d)*(1-sweep(7.42,9.18,d));
   }
   const slide=!split&&crowded;
   const fade=exp(-max(.003,dt)*(split?3.4:5.8));
   // The release lane is fixed before takeoff. Retain all lateral contact
   // displacements. Only a requested magnetic rebuild can draw them back.
   const compact=split?sweep(.19,.72,t):1;
   // A shoulder tenon may share its original socket at release, but it
   // cannot pass through a gallery once both are loose in the pile.
   const pinned=split?1-sweep(.14,.47,t):0;
   for(const b of bodies){
     const r=b.stage,f=r.f;
     b.goal.copy(r.p);
     // A parked object may slide a short distance *on the ground* when
     // another piece or the piloted core crosses its path. Do not give
     // unclaimed cargo any vertical kick or cause it all to rise at once.
     b.fade=split?compact*sweep(-.2,.10,t-r.d.delay):(slide?sweep(0,.09,t):sweep(-.01,.12,f))*(1-sweep(.86,.995,f));
     // The shoulder guides engage before the outer hydraulic pins.
     if(!split&&b.sail)b.fade*=1-sweep(.785,.917,f);
     if(!split&&r.d.id==='room')b.fade*=1-sweep(.59,.773,f);
     b.weight=b.parent?0:b.mass*b.fade;
     b.offset.copy(b.carry).multiplyScalar(split?1:slide&&f<0?.991:fade);
     // Sparse parked meshes need no new support calculation until their own
     // magnetic attraction begins.
     if(split){b.parked=false;if(b.fade||compact)project(b)}
     else if(f>0||b.sail||!b.parked){project(b);b.parked=f<=0}
   }
   if(!compact){for(const b of bodies)b.carry.set(0,0,0);return;}
   const vicinity=hypot(frame.position.x,frame.position.z);
   const reserve=split?0:sweep(0,.23,t)*(1-sweep(5.5,8.44,vicinity));
   if(reserve)stern.set(.41,2.95,-3.86).applyQuaternion(frame.quaternion).add(frame.position);
   for(let iteration=0;iteration<4;iteration++){
     stats.passes++;
     for(const b of bodies){
       if(b.weight){if(split)braceSide(b,t,frame);else avoidCore(b,frame,split,t);clearFan(b,reserve)}
     }
     hulls.sort((a,b)=>a.lo[0]+a.body.offset.x-b.lo[0]-b.body.offset.x);
     for(let i=0;i<N;i++){
       const a=hulls[i],A=a.body;
       const end=a.hi[0]+A.offset.x+.02;
       for(let j=i+1;j<N;j++){
         const b=hulls[j],B=b.body;
         if(b.lo[0]+B.offset.x>end)break;
         if(A===B||A.weight+B.weight<1e-8)continue;
         if(A.parked&&B.parked&&A.offset.lengthSq()+B.offset.lengthSq()<.0001)continue;
         if(b.lo[2]+B.offset.z>a.hi[2]+A.offset.z||b.hi[2]+B.offset.z<a.lo[2]+A.offset.z||
            b.lo[1]+B.offset.y>a.hi[1]+A.offset.y||b.hi[1]+B.offset.y<a.lo[1]+A.offset.y)continue;
         let depth=separate(a,b);
         if(depth<=.004)continue;
         const stockDepth=stock[a.id*N+b.id];
         depth-=stockDepth*(split?(A.sail||B.sail?pinned:1):sweep(.76,.98,min(A.stage.f,B.stage.f)))+.004;
         if(depth<=0)continue;
         const d=min(slide?.152:.095,depth*(slide?.74:.70))/(A.weight+B.weight);
         const p=d*A.weight,q=d*B.weight;
         A.offset.x+=nx*p;A.offset.y+=ny*p;A.offset.z+=nz*p;
         B.offset.x-=nx*q;B.offset.y-=ny*q;B.offset.z-=nz*q;
         stats.corrections++;
       }
     }
     for(const b of bodies)if(b.weight){
       if(slide&&b.stage.f<.08)b.offset.y*=sweep(0,.08,b.stage.f);
       b.offset.y=max(b.offset.y,b.stage.floor-b.goal.y); if(split){
         // No banks of timber stranded in the air by support corrections.
         b.offset.y=min(.21*(1-sweep(1.6,3.6,t)),b.offset.y);
         braceSide(b,t,frame);
         if(b.side===0&&b.stage.p.z+b.offset.z<frame.position.z-4.4){
           const settle=sweep(1.05,1.83,t);
           b.offset.y+=(b.stage.floor-b.goal.y-b.offset.y)*settle;
         }
       }
     }
   }
   if(split&&t>2.08)for(const b of bodies)if(b.weight&&b.side)settleLoss(b,dt);
   for(const b of bodies){
      const r=b.stage,u=b.offset;
      if(!b.weight){b.carry.set(0,0,0);continue}
      // Bound compliance speed. The hard socket takes over smoothly, with no
      // residual allowed by the time the original stock hierarchy is restored.
      const k=min(1,dt*(split?3.89:b.parked?7.2:22)/max(1e-5,u.distanceTo(b.carry)));
      b.carry.lerp(u,k).clampLength(0,b.fade*(split?8.9:2.8));
      
      // Ground support belongs to a rigid assembly. Never lift the keel
      // alone and leave its connected rails below it.
      b.carry.y=max(b.carry.y,r.floor-r.p.y);
      r.p.add(b.carry);r.place();
   }
   for(const b of bodies)if(b.parent){b.stage.p.add(b.parent.carry);b.stage.place()}
 }
 // Captive shoes have a geometrically fixed stop. Rebase only their
 // cached displacement at release; the current collision pass and every
 // subsequent pass still see and test every support point.
 function releaseStop(stage){bodies[stage.id].carry.set(0,0,0)}
 return {solve,clear,stats,releaseStop};
}
