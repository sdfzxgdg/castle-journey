// V2.06 • fixed stock. The only animation primitives are translations and
// proper rotations. No blend shapes, material cuts, hidden or spawned hardware.
import {segment,fracture} from './seams.mjs.js';
import {sweep} from './gait.mjs.js';
export function core(T,model,legs){
 const V=(...v)=>new T.Vector3(...v),Q=()=>new T.Quaternion();
 const original=[...model.children],modules=[],roots=[],cuts=[],houses=[],trace=[],dampers=[];
 const range=(l,r)=>Array.from({length:r-l},(_,i)=>l+i);
 const part=(name,...ranges)=>({name,verts:ranges.flatMap(([a,b])=>range(a,b))});
 function cut(source,parts){
   const bins=segment(T,source,parts);
   cuts.push({source,nodes:bins.map(b=>b.o)});trace.push(...bins);
   return bins.map(b=>b.o)
 }
 // Upper and lower courses seat directly, leaving the middle barrel in the yard.
 // 02F upper shell includes the double rivet belt. The two port castings yaw
 // outward around the exact same centre rather than inflating on the rim.
 const [bowl,,cap,portL,portR]=cut(original[1],[
   part('02F · dished base',[0,2314]),part('drop.ring',[2314,4628]),part('02F · riveted crown',[4628,26360]),
   part('02F · port L',[26360,27204]),part('02F · port R',[27204,28048]),
   part('drop.drum.0',[28048,56096]),part('drop.drum.1',[56096,84144]),part('drop.drum.2',[84144,110504])
 ]);
 // The full-size keel cannot travel with a small unit. The 22 perimeter
 // plates per course divide into port and starboard, with prow a third piece.
 const keel=[{name:'drop.keelR',verts:[]},{name:'drop.keelL',verts:[]}];
 let idx=0;
 for(const count of [6,86,168,86,88,168,86,88,86,6]){
   for(let i=0;i<22;i++){keel[i<11?0:1].verts.push(...range(idx,idx+count));idx+=count;}
 }
 if(idx!==19096)throw Error('Keel courses changed');
 const hull=original[0],shell=hull.geometry,keelStock=29496,scuttle=shell.scuttleCut;
 const hullParts=[...keel,...bySide(hull,range(idx,keelStock),'prow',scuttle?.stockIndex)];
 if(scuttle){
   if(scuttle.stockCount!==keelStock||scuttle.sourceFaces.length!==shell.attributes.position.count-keelStock)
     throw Error('Unknown scuttle stock');
   const owner=new Int8Array(keelStock).fill(-1);
   for(const [j,bin] of hullParts.entries())for(const i of bin.verts)owner[i]=j;
   for(const [j,i] of scuttle.sourceFaces.entries()){
     const I=scuttle.stockIndex,a=owner[I[i]];
     if(!Number.isInteger(a)||a<0||a!==owner[I[i+1]]||a!==owner[I[i+2]])
       throw Error('Scuttle cuts across a rigid source seam: '+i);
     hullParts[a].verts.push(keelStock+j);
   }
 }
 cut(hull,hullParts);
 // Authored manifold loops, return rails and inspection ports on both sides.
 const sideParts=[],rest=[];
 for(const side of [-1,1]){
   const k=side<0?0:5263;
   rest.push([k,k+2184],[k+4903,k+5263]);
   sideParts.push(part('04 · steam elbow '+side,[k+2184,k+3090]),part('04 · rail '+side,[k+3090,k+4011]),part('04 · flange '+side,[k+4011,k+4903]));
 }
 // Never cut across a triangle, a complete bolt, a solid rail or an
 // indexed metal pipe. Determine connectivity from the actual V55 indices
 // and put each whole island on its native half of the keel.
 function bySide(source,keys,prefix,sourceIndex=source.geometry.index.array){
   const P=source.geometry.attributes.position,I=sourceIndex,ds=Int32Array.from({length:P.count},(_,k)=>k);
   function find(k){while(ds[k]!==k){ds[k]=ds[ds[k]];k=ds[k]}return k}
   for(let j=0;j<I.length;j+=3){
     const a=find(I[j]),b=find(I[j+1]),c=find(I[j+2]);ds[c]=ds[b]=a;
   }
   const totals=new Map();
   for(const i of keys){const k=find(i);totals.set(k,(totals.get(k)||0)+P.getX(i))}
   const bins=[{name:'drop.L.'+prefix,verts:[]},{name:'drop.R.'+prefix,verts:[]}];
   for(const i of keys)bins[totals.get(find(i))<0?0:1].verts.push(i);
   return bins;
 }
 const rails=part('rails',...rest,[10526,16730]);
 const pipes=cut(original[18],[...sideParts,...bySide(original[18],rails.verts,'galleries')]);
 cut(original[2],bySide(original[2],range(0,original[2].geometry.attributes.position.count),'district'));
 // The fifth original smoke riser above its .421 flange, and two inner
 // leaves of each 07 copper fan. Remaining ferrule/stays and outer leaves fall.
 const [stack]=cut(original[19],[part('05E · fifth riser',[6928,7560]),part('05 · exhaust footing',[0,6928],[7560,8075])]);
 // V55 retains the selected inboard panels and adds a repair patch at a different
 // board on either side; preserve complete primitives, including these stitches.
 const fins=[-1,1].map((side,i)=>{const a=1136,b=i?1908:2284;
  return cut(original[21+i],[part('07C · inboard fan '+side,[a,b]),part('07 · '+(i?'Starboard':'Port')+' outer leaves',[0,a],[b,3240])])[0]});
 for(let i=0;i<15;i++){
   const f=fracture(T,i+1,original[3+i]);f.node.seam=f;trace.push(...f.items);houses.push(f);
 }
 // Body-space sockets; start and target are the actual position of the same
 // reference pin. Interpolating the pin avoids swinging absolute vertices in arcs.
 function pin(o,source,dest,t0,t1,yaw=0,pitch=0,roll=0){
   const a=V(...source),p=o.position.clone(),q=o.quaternion.clone(),r=Q().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
   modules.push({o,a,b:V(...dest),p,q,r,arm:p.clone().sub(a),t0,t1});
 }
 const trunkPin=[1.937+.421*.903,5.53+.421*3.101,-1.117-.421*.104];
 const sleeve=V(-.631,2.377,-1.363);
 pin(stack,trunkPin,[...sleeve],.197,1.791,0,-.265,.532);
 for(const [j,o] of fins.entries()){
   const d=2*j-1;
   pin(o,[d*2.126,2.713,-2.146],[d*1.285,2.082,-.916],.202,1.544,d*.178,.394,d*.135);
 }
 const pole=[-.25,7.38,1.12],seat=[0,2.421,.055];
 pin(cap,pole,seat,.175,1.66);
 for(const [o,d] of [[portL,-1],[portR,1]])pin(o,pole,seat,.175,1.66,.296*d);
 pin(bowl,[-.25,6.0354,1.12],[0,2.042,.055],.057,1.428);
 // Natural-size lower jaw, sill, stair carriage, and throat travel as a cradle.
 const lips=[{name:'01J · top roll',verts:[]},{name:'01J · scoop and pivots',verts:[]}];
 let lip=0;
 for(let j=0;j<22;j++){
   lips[0].verts.push(...range(lip,lip+278));lip+=278;
   const n=263+(j%3===1?24:0);
   lips[1].verts.push(...range(lip,lip+n));lip+=n;
 }
 const apronStart=lips[1].verts.length;
 lips[1].verts.push(...range(lip,18894));
 const [upper,lower]=cut(original[48],lips);
 // The full hull has a separate five-piece compression strip. Its carrier
 // is not in the original lip mesh. Seat it with the throat, behind the jaw,
 // so the strip cannot remain suspended at the old prow after separation.
 const seal=original.find(o=>o.name==='Curved mouth compression joint');
 if(seal)pin(seal,[0,2.451,2.449],[0,2.014,.526],.14,1.42);
 pin(upper,[0,2.451,2.449],[0,2.021,.549],.14,1.42,0,.023);
 pin(lower,[0,2.451,2.449],[0,2.014,.549],.14,1.42,0,.122);
 for(const k of [45,49,64,65,66,68,69,70,72])
   pin(original[k],[0,2.451,2.449],[0,2.014,.526],.14,1.42);
 for(const k of [46,47,67,71])pin(original[k],[0,2.451,2.449],[0,2.014,.339],.155,1.431);
 pin(original[44],[0,3.162,3.754],[0,2.045,1.735],.24,1.532);
 for(const d of [-1,1]){
   const i=d<0?0:3;
   pin(pipes[i],[d*1.91,6.42,1.342],[d*.897,2.138,-1.468],.243,1.659,2.662*d,.22,-d*.24);
   pin(pipes[i+1],[d*2.55,2.48,-.379],[d*1.79,1.721,-.214],.069,1.33,0,.079);
   pin(pipes[i+2],[d*2.424,3.44,-.588],[d*1.729,2.074,.29],.214,1.512,-d*.35);
 }
 for(const [i,l] of legs.entries()){
   const h=l.h.clone(),o=original[23+5*i],point=V(l.s*1.392,1.752,l.z*1.039);
   roots.push({l,o,h,point,p:o.position.clone()});
   // Original V2.06 link.unit: outer tube / rod / collar / ball cap / rod eye.
   // Retain the anisotropic rest transform *unchanged*, even for the rod.
   const link=l.damper.m;
   const [barrel,rod]=cut(link,[part(l.key+'.sleeve',[0,52],[104,210]),part(l.key+'.rod',[52,104],[210,264])]);
   const length=l.damper.length,axis=V(),x=V(),d={l,barrel,rod,length,travel:0,overlap:0};
   d.solve=(a,b)=>{
     if(l.z>0){
       // Slotted pivot below the lip. The piston pin can travel within
       // its clevis, not stretch the mesh or slide the foot.
       const amount=sweep(1.8815,1.911,a.y);
       a.y-=Math.min(.165,Math.max(0,a.y-1.8815)+.065*amount);
       a.z-=.028*amount;
     }
     axis.subVectors(b,a);d.travel=axis.length()-length;axis.normalize();
     const flat=Math.hypot(axis.x,axis.z);
     barrel.position.copy(a);
     barrel.quaternion.setFromAxisAngle(flat>1e-13?x.set(axis.z/flat,0,-axis.x/flat):x.set(1,0,0),Math.atan2(flat,axis.y));
     rod.position.copy(a).addScaledVector(axis,d.travel);rod.quaternion.copy(barrel.quaternion);
     d.overlap=.55*length-(.361*length+d.travel);
   };
   dampers.push(d);
 }
 // Compact configuration: reveal the oxidised sides of the two rolled
 // rims and a cold hammered crown. Work only on the partition's own colour
 // buffers, never the large hull's shared material or a vertex position.
 const finishes=[];
 function finish(o,kind) {
   const {color,position,normal,joinWash}=o.geometry.attributes;
   const stock=[],aged=[],offset=[];
   for(let i=0;i<color.count;i++){
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i),n=normal.getY(i);
     const k=i*3,R=color.getX(i),G=color.getY(i),B=color.getZ(i);
     const salt=.48+.24*Math.sin(13*x+6*z)+.19*Math.sin(33*x+8*y)+.09*Math.cos(49*z+29*y);
     let a=0,r=R,g=G,b=B;
     if(kind==='cap'&&joinWash.getX(i)===1){
       // On the GPU the original plate shader still supplies its metallic
       // highlights. Vertex colour also carries the base alloy on canvas.
       a=.38+.59*salt; r=.182;g=.188;b=.182;
     }else if(kind==='lip'){
       const edge=sweep(-.4,.53,n+salt*.71);
       const bloom=sweep(.34,.83,salt+.30*n);
       const patina=.74*edge+.26*bloom;
       const edgeMask=o===lower&&i>=apronStart ? .15+.18*salt : .5+.44*salt;
       a=edgeMask*patina;
       r=.018+.018*salt;g=.064+.118*bloom;b=.051+.074*bloom;
       if(n<-.27){a=.58;r=.019;g=.012;b=.01}
     }else if(kind==='port'&&R>.28&&G>.13){
       a=.84;r=.21+.14*salt;g=.223+.083*salt;b=.203+.087*salt;
     }
     if(a>0){
       offset.push(k);stock.push(R,G,B);
       aged.push(R+(r-R)*a,G+(g-G)*a,B+(b-B)*a);
     }
   }
   if(offset.length)finishes.push({color,offset:new Uint32Array(offset),stock:new Float32Array(stock),aged:new Float32Array(aged)});
 }
 finish(cap,'cap');finish(upper,'lip');finish(lower,'lip');
 for(const o of [portL,portR,pipes[2],pipes[5]])finish(o,'port');
 let lastFinish=0;
 function age(t){
   const a=sweep(.5,1.37,t);
   if(a===lastFinish)return;
   lastFinish=a;
   for(const {color,offset,stock,aged} of finishes){
     const dst=color.array;
     for(let i=0;i<offset.length;i++){
       const j=offset[i],k=i*3;
       for(let c=0;c<3;c++)dst[j+c]=stock[k+c]+a*(aged[k+c]-stock[k+c]);
     }
     color.needsUpdate=true;
   }
 }
 const vec=V(),q=Q(),unit=Q();
 const finDrives=fins.map(o=>modules.find(m=>m.o===o));
 const drive=modules.find(d=>d.o===stack),mouthRail=modules.find(d=>d.o===lower),axis=V(1,.04,.32*Math.cos(8.48)).normalize(),swing=Q();
 function accessories(flex=0,wet=0,beat=0,turn=0){
   const reaim=(m,axis,a)=>{
     q.copy(m.r).premultiply(swing.setFromAxisAngle(axis,a));
     m.o.position.copy(m.b).add(vec.copy(m.arm).applyQuaternion(q));
     m.o.quaternion.multiplyQuaternions(q,m.q);
   };
   reaim(drive,axis,flex);
   reaim(mouthRail,V(1,0,0),-.079*wet);
   // Retain the native copper leaves. Turn inboard around the relocated
   // lamp-bracket pins, never deploy telescopic rails.
   for(const [j,m] of finDrives.entries()){
     const side=2*j-1,wave=.54+.39*Math.sin(beat+side*.15)+turn*side*.057;
     reaim(m,V(-.48,.877*side,0).normalize(),wet*(.051+.116*wave));
   }
 }
 
 function fit(time){
   age(time);
   for(const {o,a,b,p,q:initial,r,arm,t0,t1} of modules){
     const f=sweep(t0,t1,time);q.slerpQuaternions(unit,r,f);
     o.position.lerpVectors(a,b,f).add(vec.copy(arm).applyQuaternion(q));o.quaternion.multiplyQuaternions(q,initial);
     if(f===0)o.position.copy(p);
   }
   const f=sweep(.045,1.485,time);
   for(const {l,o,h,point,p} of roots){
     l.h.lerpVectors(h,point,f);o.position.subVectors(l.h,h).add(p);
   }
 }
 function prepare(){
   for(const {source,nodes} of cuts){source.removeFromParent();for(const n of nodes)model.add(n)}
   for(const f of houses){f.source.removeFromParent();model.add(f.node);f.reset()}
 }
 // Between cycles discard no vertex or triangle. Reset the segmented frames
 // as well as restoring the model's original object identities and array bytes.
 const defaults=[];
 for(const {nodes} of cuts)for(const o of nodes)defaults.push([o,o.position.clone(),o.quaternion.clone()]);
 for(const f of houses)defaults.push([f.node,f.node.position.clone(),f.node.quaternion.clone()]);
 function restore(){
   age(0);
   for(const [o,p,q] of defaults){o.removeFromParent();o.position.copy(p);o.quaternion.copy(q)}
   for(const f of houses)f.reset();
   for(const {l,h} of roots)l.h.copy(h);
   for(const d of dampers){d.travel=0;d.overlap=.189*d.length}
 }
 // Read back a pair of actual mesh vertices on the boiler and two physical
 // joint centres on the front leg. Never derive either value from the UI.
 const stock=cap.geometry.attributes.position,va=V(),vb=V();
 let left=0,right=0;
 for(let i=1;i<stock.count;i++){
   if(stock.getX(i)<stock.getX(left))left=i;
   if(stock.getX(i)>stock.getX(right))right=i;
 }
 function measure(){
   const split=cap.parent===model,g=split?cap:original[1],off=split?0:4628;
   va.fromBufferAttribute(g.geometry.attributes.position,left+off).applyMatrix4(g.matrixWorld);
   vb.fromBufferAttribute(g.geometry.attributes.position,right+off).applyMatrix4(g.matrixWorld);
   const capSpan=va.distanceTo(vb);
   va.setFromMatrixPosition(legs[1].upper.m.matrixWorld);vb.setFromMatrixPosition(legs[1].kneecap.matrixWorld);
   return {cap:capSpan,link:va.distanceTo(vb)};
 }
 return {prepare,restore,fit,modules,cuts,trace,dampers,houses,measure,stack,accessories,fins};
}

