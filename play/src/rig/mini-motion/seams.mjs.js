// Split only along authored primitive boundaries. Every original vertex, including
// unused lip vertices, occurs in exactly one immutable source-space partition.
export function segment(T,source,bins){
 const g=source.geometry,attr=g.attributes,owner=new Int32Array(attr.position.count).fill(-1),map=new Uint32Array(owner.length);
 const output=bins.map(({name,verts},j)=>{
   const b=new T.BufferGeometry();
   for(let t=0;t<verts.length;t++){
    const k=verts[t];if(owner[k]!==-1||k>=owner.length)throw Error('Double assignment '+name+' '+k);
    owner[k]=j;map[k]=t;
   }
   for(const [key,v] of Object.entries(attr)){
    const c=v.itemSize,a=new v.array.constructor(c*verts.length);
    for(let j=0;j<verts.length;j++)for(let m=0;m<c;m++)a[c*j+m]=v.array[c*verts[j]+m];
    b.setAttribute(key,new T.BufferAttribute(a,c,v.normalized));
   }
   b.wear=g.wear;b.computeBoundingBox();b.computeBoundingSphere();
   const o=new T.Mesh(b,source.material);o.name=name;o.position.copy(source.position);o.quaternion.copy(source.quaternion);o.scale.copy(source.scale);
   return {name,o,verts,I:[],source};
 });
 if(owner.includes(-1))throw Error('Missing source vertex in '+source.name);
 const t=g.index.array;
 for(let k=0;k<t.length;k+=3){
   const u=t[k],v=t[k+1],w=t[k+2],j=owner[u];
   if(j!==owner[v]||j!==owner[w])throw Error('Crossed seam: '+source.name+' #'+k+' '+[u,v,w]);
   output[j].I.push(map[u],map[v],map[w]);
 }
 for(const d of output){if(!d.I.length)throw Error('Empty '+d.name);d.o.geometry.setIndex(d.I);delete d.I}
 return output;
}
// Width, plaster height/depth, original YXZ yaw/lean, roof pitch, front windows.
const plan={
 6:[.777,.635,.7,1.289,.061,.41,2],8:[.99,.648,.64,-1.073,.082,.461,2],
 9:[1.112,.818,.774,2.27,-.054,.49,2],10:[1.369,.75,.871,3.11,.051,.54,3],
 1:[1.761,.841,.82,.053,-.032,.407,4],2:[.893,.858,.782,-.701,.075,.42,2],
 3:[.989,.876,.796,.642,-.063,.496,2],4:[.953,.563,.701,1.034,-.056,.482,2],
 5:[1.137,.566,.584,1.597,-.027,.519,3],7:[1.443,.754,.667,-1.798,.045,.54,3],
 11:[1.096,.944,.751,-2.343,.039,.53,2],12:[1.602,.988,1.26,-1.011,-.044,.53,4],
 13:[1.466,1.081,1.014,-.203,.051,.51,3],14:[1.815,.79,1.124,.982,-.044,.452,4],
 15:[1.037,.791,.923,.235,.082,.527,2]
};
const {PI,atan2,cos,sin,exp,abs,sqrt,min,max}=Math;
const cap=x=>max(0,min(1,x)),step=x=>(x=cap(x),x*x*(3-2*x));
export function fracture(T,id,source){
 const node=new T.Group();node.name=source.name;node.position.copy(source.position);node.quaternion.copy(source.quaternion);
 if(!plan[id])return null;
 const [w,h,d,yaw,lean,slope,n]=plan[id],V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion();
 const g=source.geometry,pos=g.attributes.position,P=pos.array;
 const up=Q().setFromEuler(new T.Euler(0,yaw,lean,'YXZ')),inv=up.clone().invert();
 const land=Q().setFromAxisAngle(V(0,1,0),yaw+.262*sin(id*3.9)).multiply(inv);
 const unit=Q(),tall=w>1.22,theta=atan2(d*slope,d/2);
 const sections=[],v=V(),u=V(),tmp=V(),worldQ=Q(),rot=Q(),target=V(),src=V(),q=Q();
 let i=0;
 function piece(name,x,z,X,Y,Z,delay,span,layer=0,hinge=false){
  // Each landing has a dominant failed side rather than a flat exploded plan.
  const j=sections.length,phase=id*2.77+j*1.797,skew=sin(phase),odd=cos(phase*.781);
  const soft=name.startsWith('tile '),collapse=id%3===1?1:-1;
  const high=soft&&z*collapse<0;
  if(name!=='sill'){
   Y+=skew*(soft?.59:.25);delay+=.013*odd;span+=.068*skew;
   x+=.209*odd;z+=.101*skew;
   if(high){
    z*=.303;x+=.129*skew;X+=collapse*(.325+.163*odd);layer=.117;
   }else if(soft){z*=.85+.07*odd;X-=.105*skew;Z=.09*odd}
   else if(name==='left frame'||name==='right frame'){
    const buckle=(id+j)%3===1;
    Z*=buckle?.51:.925+.073*skew;
    x*=buckle?.764:.939;
   }else if(name==='window wall'||name==='rear wall'){
    const buckle=(id+j)%4===0;
    X*=buckle?.65:.881+.05*odd;
    z*=buckle?.81:.96;
   }else if(name==='ridge'){Y+=skew*.65;Z=.133*odd;layer=.047}
   else if(name==='chimney'){X=.31*skew;Y+=odd*.27}
   else if(name==='ceiling'){Z=.114*skew;layer=.059}
   else {X=.27*odd;Z+=.217*skew}
  }
  const section={name,center:V(),verts:[],pivot:up.clone().multiply(Q().setFromEuler(new T.Euler(X,Y,Z,'YXZ'))).multiply(inv),
   x:x*.762,z:z*.672,layer,delay,span,hinge};
  sections.push(section);return section;
 }
 function add(section,count=24){for(let j=0;j<count;j++)section.verts.push(i++);}
 const left=piece('left frame',-w*.5-.41,.08,0,.06,-PI/2,.021,.45,0,true),
 right=piece('right frame',w*.5+.42,-.14,0,-.16,PI/2,.08,.53,0,true),
 roofFloor=piece('ceiling',-.07,.11,0,-.27,0,.11,.445,.13),
 sill=piece('sill',0,0,0,.08,0,.01,.175),
 front=piece('window wall',.11,d*.5+h*.49,-PI/2,.09,0,.039,.58,0,true),
 rear=piece('rear wall',-.12,-d*.5-h*.48,PI/2,-.075,0,.07,.55,0,true);
 // +X, -X, +Y, -Y, +Z, -Z : BoxGeometry face order.
 for(const p of [right,left,roofFloor,sill,front,rear])add(p,4);
 add(sill);
 for(const s of [-1,1]){
  const side=s<0?left:right,run=(w<1.02?.86:1);
  const gable=piece('gable '+s,s*(w*.5+.38),s*.53,0,-s*.34,s*PI/2,.121,.61,.056);
  const slate=piece('tile '+s,-s*.173,s*run*(d*.54+h+.43),-s*theta,-s*.12,0,.088+(s+1)*.047,.646);
  const eave=piece('eave '+s,s*.24,s*(d*.48+h*.16),0,s*.29,0,.053,.50,.096);
  add(side);add(side);add(sill);add(gable,4);add(slate);add(eave);
  for(let j=0;j<=Math.floor(w/.135);j++)add(slate);
  add(slate);add(side,120);
 }
 add(piece('ridge',-.08,.14,0,.43,0,.165,.63,.145),52);
 // Authored at bake time. Keep the D8 fallback only for unlabelled
 // stock. Never let an unknown vertex spill into the next wall.
 const joinery=g.userData.joinery
 function takeJoint(name,section){
  const span=joinery?.[name]
  if(!span||span[0]!==i||!Number.isInteger(span[1])||span[1]<=i||span[1]>pos.count)throw Error('Invalid cabin joint '+id+'/'+name)
  add(section,span[1]-i)
 }
 if(joinery)takeJoint('front',front)
 else add(front,120*n);
 if(w>1.25&&h>.77)add(rear,240);
 if(tall)add(piece('chimney',w*.5+.36,.66,.04,.45,-1.53,.183,.711),72);
 if(joinery?.outboard){
  // The cantilever is pinned through the sill. It travels on the
  // same rigid track, so later pieces keep their original track IDs.
  takeJoint('outboard',sill)
 }
 if(i!==pos.count)throw Error('Unknown cabin bake '+id+': '+i+' vs '+pos.count);
 const owner=new Int16Array(i);
 for(const [index,a] of sections.entries()){
  for(const k of a.verts){owner[k]=index;a.center.add(v.fromArray(P,3*k))}
  a.center.divideScalar(a.verts.length);
  const b=new T.Box3(),axis=a.pivot.clone().premultiply(inv);
  for(const k of a.verts)b.expandByPoint(v.fromArray(P,3*k).sub(a.center).applyQuaternion(axis));
  a.dest=V(a.x-.5*(b.min.x+b.max.x),a.layer-b.min.y,a.z-.5*(b.min.z+b.max.z)).applyQuaternion(up);
 }
 const items=segment(T,source,sections);
 for(const [i,a] of sections.entries()){
   a.o=items[i].o;a.o.name=source.name+' / '+a.name;node.add(a.o);
 }
 const result={land,sections,breakAt,reset,node,source,items};
 function reset(){
   for(const a of sections){a.o.position.set(0,0,0);a.o.quaternion.identity()}
 }
 reset();
 function breakAt(seconds,recall=false){
  if(!recall&&seconds<=0||recall&&seconds>=.945){reset();return}
  q.copy(node.quaternion).invert();
  for(const a of sections){
   const stamp=a.name==='sill'?.02:a.name.includes('frame')?.126:a.name.includes('wall')?.192:a.name.includes('gable')?.29:a.name.includes('tile')?.427:.363;
   const t=recall?1-step((seconds-stamp)/(.45+.081*a.delay)):cap((seconds-a.delay)/a.span);
   const spin=a.hinge?t*t*(1.84-.84*t):step(t);
   const damp=.093*sin(t*PI*3.2)*step((t-.47)/.18)*(1-t);
   rot.slerpQuaternions(unit,a.pivot,spin+damp);
   worldQ.copy(node.quaternion).multiply(rot);
   // The sills give under the falling shed. Wall faces roll away from the
   // original bottom arris; the roof has a separate inertial skid.
   const glide=a.hinge?sin(PI*.5*spin):t*t*(3-2*t);
   target.copy(a.dest);src.copy(a.center);
   if(!recall)target.add(v.set(0,-node.position.y+(result.bed||0),0).applyQuaternion(q));
   else {
    // Leave the same ground pile, then rebuild the shell above it.
    target.add(v.set(0,-result.depositY+(result.bed||0),0).applyQuaternion(q));
   }
   u.copy(src).lerp(target,glide);
   const gravity=step(t*t);
   const correction=(target.clone().sub(src).applyQuaternion(node.quaternion).y)*(gravity-glide);
   u.add(v.set(0,correction,0).applyQuaternion(q));
   tmp.copy(u).applyQuaternion(node.quaternion).add(node.position);
   let low=Infinity;
   for(const k of a.verts)low=min(low,tmp.y+v.fromArray(P,k*3).sub(a.center).applyQuaternion(worldQ).y);
   if(low<0)u.add(v.set(0,-low,0).applyQuaternion(q));
   a.o.quaternion.copy(rot);a.o.position.copy(u).sub(v.copy(a.center).applyQuaternion(rot));
  }
 }
 return result;
}

