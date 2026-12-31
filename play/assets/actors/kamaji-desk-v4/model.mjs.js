/**
 * Independent benchtop mechanism, Y-up, 8 s, lengths in model units.
 * No renderer, actor, animation track, assets, world state or scene dependencies.
 * Two rigid links per spindle. Only one chuck bears the pestle.
 * Mid stations are passive here. Keepouts in audit cover externally owned mid drives.
 */
export const PERIOD = 8;
const {PI,cos,sin,hypot,sqrt,max,min} = Math;
const plus=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]), minus=(a,b)=>plus(a,b,-1), mul=(v,k)=>v.map(x=>x*k);
const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2], norm=v=>hypot(...v),unit=v=>mul(v,1/norm(v)),mix=(a,b,k)=>plus(a,minus(b,a),k);
const rot=(r,[x,y,z])=>[x,y*cos(r)-z*sin(r),y*sin(r)+z*cos(r)];
export const bench={
  spindle:[[.409,1.632,-.27],[.427,1.398,-.035],[.445,1.240,.14]],
  lengths:[[.594,.578],[.616,.565],[.659,.665]],
  mortar:[.05,.663,1.074], radii:[.045,.167,.041],
  bottom:[[0,.067],[.061,.068],[.158,.128]],
  rimRadius:.222, rimY:.894, tableTop:.663
};
// The first two segments of the convex inner floor suffice when the entire
// pestle is inside r=.158. For each segment maximize the ellipsoid support
// against its half-spaces. Witness point is returned for independent checks.
function support(cx,cz,tilt) {
  const [bx,by,bz]=bench.mortar, radii=bench.radii;
  let best=null;
  for(let j=0;j<2;j++) {
    const [r,h]=bench.bottom[j],[r1,h1]=bench.bottom[j+1],m=(h1-h)/(r1-r);
    const value=a=>{
      const v=[m*cos(a),-1,m*sin(a)], n=rot(-tilt,v), w=n.map((k,i)=>k*radii[i]), d=norm(w);
      const y=by+h-m*r + v[0]*(cx-bx)+v[2]*(cz-bz)+d;
      return {y,offset:rot(tilt,w.map((k,i)=>k*radii[i]/d)),segment:j};
    };
    const step=2*PI/32;
    let i=0,hi=-Infinity;for(let k=0;k<32;k++){let f=value(k*step).y;if(f>hi){hi=f;i=k}}
    let loA=(i-1)*step,hiA=(i+1)*step;
    for(let k=0;k<38;k++){
      const p=(2*loA+hiA)/3,q=(loA+2*hiA)/3;
      if(value(p).y>value(q).y) hiA=q;else loA=p;
    }
    const candidate=value((loA+hiA)*.5);
    if(!best||candidate.y>best.y)best=candidate;
  }
  const center=[cx,best.y,cz];
  return {center,tilt,bottomPoint:plus(center,best.offset),segment:best.segment,radii:radii.slice()};
}
function orbit(t){
  const q=2*PI*t/PERIOD, w=sin(.5*q)**2, phase=2*q+.18*sin(q), c=w*cos(phase);
  const x=bench.mortar[0]+.034+.017*w*sin(phase), tilt=.119*c;
  const z=bench.mortar[2]+.054*c;
  return support(x,z,tilt);
}
function twoLink(A,B,L,pole) {
  const v=minus(B,A),d=norm(v),e=unit(v),[a,b]=L;
  if(!(d>Math.abs(a-b)&&d<a+b))throw Error('outside reach: no stretch allowed');
  const h=.5*(d+(a*a-b*b)/d), m=unit(plus(pole,e,-dot(pole,e)));
  const E=plus(plus(A,e,h),m,sqrt(max(0,a*a-h*h)));
  return [A,mix(A,E,.51),E,mix(E,B,.57),B];
}
const seg=(a,b,r,id)=>({a,b,r,id});
function chuck(tool) {
  const rr=bench.radii,h=.074,d=.016,cut=sqrt(1-(h/rr[1])**2);
  const W=p=>plus(tool.center,rot(tool.tilt,p)), end=W([.2493,.139,.010]),head=W([.118,.085,0]);
  const parts=[seg(end,head,.027,'stem')],contacts=[];
  for(const s of [0,-1,1]) {
    const a=s*2*PI/3,p=[rr[0]*cos(a)*cut,h,rr[2]*sin(a)*cut];
    const normal=unit(p.map((v,k)=>v/(rr[k]*rr[k]))),pad=plus(p,normal,d),center=W(pad);
    contacts.push({id:s,point:W(p),normal:rot(tool.tilt,normal),center,radius:d});
    parts.push(seg(center,center,d,'pad'+s));
    if(!s)parts.push(seg(head,center,.010,'push'));
    else{
      const outer=W([.090,.079,s*.078]), near=W([pad[0],pad[1],s*.078]);
      parts.push(seg(head,outer,.012,'arch'+s),seg(outer,near,.010,'rail'+s),seg(near,center,.010,'return'+s));
    }
  }
  return {end,parts,contacts};
}
function supportStand(){
  const end=[-.491,.83865,1.020],hub=[-.42,.759,1.057], parts=[seg(end,hub,.034,'rest-bar')],contacts=[];
  for(const [i,[x,z]] of [[-.453,1.002],[-.449,1.132],[-.342,1.084]].entries()) {
    const radius=.024,center=[x,bench.tableTop+radius,z];
    parts.push(seg(hub,center,.016,'rest'+i),seg(center,center,radius,'pad'+i));
    contacts.push({id:i,point:[x,bench.tableTop,z],center,radius,normal:[0,1,0]});
  }
  return {end,parts,contacts};
}
function idle(s,mid){
  const end=mid?[s*1.136,1.065,.359]:[s*1.137,1.793,.180];
  const neck=plus(end,mid?[s*.026,-.032,.09]:[s*.012,-.025,.09]);
  const parts=[seg(end,neck,.055,'stem')];
  for(const side of [-1,1]){
    const fork=plus(neck,[side*.044,-.016,.026]),tip=plus(neck,[side*.05,-.033,.126]);
    parts.push(seg(neck,fork,.022,'fork'+side),seg(fork,tip,.021,'tip'+side));
  }
  return {end,parts,contacts:[]};
}
export function sample(seconds=0) {
  if(!Number.isFinite(seconds))throw TypeError('finite seconds required');
  const t=((seconds%PERIOD)+PERIOD)%PERIOD,tool=orbit(t),links=[];
  for(const row of [0,1,2])for(const sign of [-1,1]){
    const id=(sign===1?'P':'N')+row, start=bench.spindle[row].slice();start[0]*=sign;
    const fixture=row!==2?idle(sign,row===1):sign===1?chuck(tool):supportStand();
    const role=row===0?'idle-clear':row===1?'passive':sign<0?'brace':'sole-driver';
    const pole=[[sign*.69,.974,-.40],[sign*.965,-.031,-.62],[sign,.27,.047]][row];
    const path=twoLink(start,fixture.end,bench.lengths[row],pole);
    const shells=path.slice(1).map((b,j)=>seg(path[j],b,[.112,.094,.085,.067][j],'tube'+j));
    links.push({id,row,sign,role,path,base:path[0],elbow:path[2],end:path[4],lengths:bench.lengths[row].slice(),
      moving:role==='sole-driver',shells,parts:fixture.parts,contacts:fixture.contacts});
  }
  return {time:t,period:PERIOD,tool,links};
}


export const TIME=8;
export function createModel(T){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), group=new T.Group(), figure=new T.Group();
 group.name='六臂鍋爐工';group.add(figure);
 const Mat=(c,r=.89,met=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:met,side:T.DoubleSide});
 const cloth=Mat(0x55505a),crease=Mat(0x37343e),stitch=Mat(0x696271),under=Mat(0x50494a);
 const pants=Mat(0x57583a),pantFold=Mat(0x444731),outerShade=Mat(0x403c47);
 const skin=Mat(0xd4a580),shadow=Mat(0x8d644e),warm=Mat(0xd0a17b),hair=Mat(0x9b8975),highlight=Mat(0x9d8e7c),rim=Mat(0x514b47,.59,.23),ink=Mat(0x262331,.51,.15),reflect=Mat(0x68627d,.72,.09);
 const wood=Mat(0x544437),stone=Mat(0x453b35),iron=Mat(0x615343,.82,.22),mortar=Mat(0x746457,.87,.10),prop=Mat(0x855c3f);
 const balls=new T.SphereGeometry(1,23,13),stub=new T.BoxGeometry(1,1,1);
 const o=(n,g,a,p=figure)=>{const x=new T.Mesh(g,a);x.name=n;p.add(x);return x};
 const ell=(name,p,scale,m,parent=figure)=>{const q=o(name,balls,m,parent);q.position.set(...p);q.scale.set(...scale);return q};
 function box(name,p,scale,m,parent=figure){const q=o(name,stub,m,parent);q.position.set(...p);q.scale.set(...scale);return q;}
 const bend=(a)=>new T.CatmullRomCurve3(a.map(x=>V(...x)));
 function tube(name,pts,r,m,parent=figure,n=30,k=9){return o(name,new T.TubeGeometry(bend(pts),n,r,k,false),m,parent);}
 function ovalRing(name,p,r,t,m,parent=figure){const a=o(name,new T.TorusGeometry(r,t,11,45),m,parent);a.position.set(...p);return a}
 function lathe(name,profile,at,m,parent=figure){const a=o(name,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),56),m,parent);a.position.set(...at);return a;}
 function strip(name,curve,thick,m,parent,stage=1){
   // Keep a stable GPU buffer. The sleeve can move through a full cycle
   // without disposing a geometry or changing its index topology per frame.
   const n=31,k=8,faces=[],g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*(n+1)*k),3)
   g.setAttribute('position',p)
   for(let i=1;i<=n;i++)for(let j=0;j<k;j++){
    const A=(i-1)*k+j,B=(i-1)*k+(j+1)%k,H=i*k+j,Q=i*k+(j+1)%k
    faces.push(A,B,H,B,Q,H)
   }
   g.setIndex(faces)
   const point=V(),w=V()
   const flex=pts=>{
    const C=bend(pts),frames=C.computeFrenetFrames(n,false)
    for(let i=0;i<=n;i++){
     const t=i/n,normal=frames.normals[i],bin=frames.binormals[i],r=thick(t)
     C.getPointAt(t,point)
     for(let j=0;j<k;j++){
      const a=j/k*Math.PI*2
      w.copy(point).addScaledVector(normal,r*Math.cos(a)).addScaledVector(bin,r*Math.sin(a)*stage)
      p.setXYZ(i*k+j,w.x,w.y,w.z)
     }
    }
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
    if(g.boundingBox)g.computeBoundingBox()
   }
   flex(curve)
   const q=o(name,g,m,parent);q.userData.flex=flex;return q;
 }
 // One draped garment swept from the back into the low forebody.
 // Stations [depth, half breadth, lower hem, upper shoulder]: the broad
 // top flows into the upper cuff, rather than growing a second round back
 // behind the neck. The waist remains narrow below the original sleeves.
 const coatBands=[
  [-.625,.233,1.462,1.961],[-.558,.365,1.324,2.110],
  [-.425,.498,1.158,2.218],[-.281,.579,1.047,2.270],
  [-.156,.610,.981,2.255],[-.020,.620,.953,2.206],
  [ .118,.571,.944,2.128],[ .241,.496,.946,2.035],
  [ .350,.353,.982,1.861],[ .429,.175,1.094,1.595]
 ];
 const coatP=[],coatI=[],segments=24;
 const bump=(v,c,b)=>Math.exp(-(((v-c)/b)**2));
 for(let j=0;j<coatBands.length;j++){
  const [z,rx,lo,hi]=coatBands[j],mid=lo+(hi-lo)*.51;
  const sewn=Math.min(1,(j+1)*.46,(coatBands.length-j)*.49);
  for(let i=0;i<segments;i++){
   const a=-2*Math.PI*i/segments,f=Math.cos(a),v=Math.sin(a),side=Math.abs(f);
   // Top is a wide shoulder panel, flatter across than an egg. It recedes
   // smoothly down the arm and gathers at the waistband on the underside.
   const y=mid+(v>=0?(hi-mid)*v**.68:-(mid-lo)*(-v)**.93);
   const rise=Math.max(0,v),blend=sewn*(.66+.34*side);
   // Cloth gathers in diagonal, broad fold troughs rooted beside the upper
   // sleeve. An adjacent gentle welt is part of this same continuous skin.
   const foldA=bump(z,-.330+.220*side,.101),
         weltA=bump(z,-.383+.160*side,.139),
         foldB=bump(z,.049+.135*side,.132),
         gather=bump(side,.79,.255);
   const drape=blend*(.033*weltA-.045*foldA-.025*foldB)
      * (.39+.61*rise)*gather;
   const bias=sewn*(.015*Math.cos(3*a+.75*z)+.004*Math.sin(7*a+.7));
   const cuffShear=.049*sewn*side*bump(z,-.269,.220)*bump(y,1.779,.268);
   const lowerTuck=.135*Math.max(0,1.55-y)*Math.max(0,-z)*2.45;
   coatP.push(rx*f*(1+bias)+.012*sewn*rise+cuffShear*Math.sign(f),
     y+drape+sewn*(.023*f*rise-.012*side*(1-rise)*foldA),
     z+sewn*f*(.014*rise-.009)+lowerTuck);
   if(j){const A=(j-1)*segments+i,B=(j-1)*segments+(i+1)%segments,C=j*segments+i,D=j*segments+(i+1)%segments;coatI.push(A,C,B,B,C,D);}
  }
 }
 coatP.push(0,1.767,-.676,0,1.337,.465);
 for(let i=0;i<segments;i++){
  const j=(i+1)%segments,last=(coatBands.length-1)*segments;
  coatI.push(coatBands.length*segments,i,j,coatBands.length*segments+1,last+j,last+i);
 }
 const coatShape=new T.BufferGeometry();coatShape.setAttribute('position',new T.Float32BufferAttribute(coatP,3));coatShape.setIndex(coatI);coatShape.computeVertexNormals();
 const coat=o('連續前俯、繞過六個袖根的舊布',coatShape,cloth);
 tube('腰側舊布',[[.217,.986,.292],[.354,1.01,.204],[.423,1.05,.13]],.051,Mat(0x595a3d),figure,18,8);
 for(let s of [-1,1]){
  ell('盤坐橄欖舊褲腿',[s*.318,.880,.286],[.342,.213,.318],pantFold).rotation.y=-s*.72;
  ell('盤坐前段',[s*.228,.752,.474],[.338,.127,.137],pants).rotation.y=s*.33;
  ell('足尖',[s*.38,.733,.508],[.102,.082,.158],under).rotation.y=-s*.27;
 }
 const head=new T.Group();head.name='臉、鼻、眼鏡與鬚';head.position.set(-.027,1.674,.451);figure.add(head);
 ell('頸椎駝背接合',[0,.024,-.230],[.188,.185,.300],shadow,head).rotation.x=.27;
 const scalp=lathe('一體額面鼻樑與窄下顎',[[0,-.065],[.13,-.049],[.245,.020],[.312,.126],[.349,.274],[.342,.405],[.285,.530],[.221,.630],[.134,.702],[0,.741]],[0,0,.021],skin,head);scalp.scale.set(1,.99,.80);
 ell('後枕薄灰束',[0,.360,-.135],[.296,.226,.210],hair,head).rotation.x=-.21;
 const vScalp=scalp.geometry.attributes.position;
 for(let i=0;i<vScalp.count;i++){
  const x=vScalp.getX(i),y=vScalp.getY(i),z=vScalp.getZ(i);
  vScalp.setXYZ(i,x*(1-.044*Math.sin(y*7)),y+.016*x/.3,z+.105*Math.pow(Math.max(0,z/.35),1.8)*Math.sin(Math.PI*Math.max(0,y)/.75));
 }
 scalp.geometry.computeVertexNormals();
 // Carved single nose: high slim bridge at the lens join, low wide fleshy
 // nose and short unequal wings that tuck back into the edge of both cheeks.
 const noseRings=[
  [.010,.000,.419,.051,.076],[.036,.006,.444,.106,.103],
  [.071,.009,.452,.151,.133],[.116,.009,.446,.204,.144],
  [.166,.006,.422,.194,.148],[.214,.000,.403,.155,.143],
  [.271,-.004,.383,.112,.140],[.329,-.005,.367,.088,.121],
  [.382,-.004,.350,.068,.114],[.431,-.003,.340,.057,.066],
  [.457,-.003,.331,.035,.040]
 ];
 const noseP=[],noseI=[],ns=28;
 for(let j=0;j<noseRings.length;j++){
  const [y,cx,cz,width,long]=noseRings[j];
  for(let i=0;i<ns;i++){
   const a=-i/ns*Math.PI*2,sx=Math.cos(a),sz=Math.sin(a);
   const jawed=Math.exp(-(((y-.127)/.075)**2));
   const root=Math.max(0,sz),lobe=jawed*Math.exp(-(((Math.abs(sx)-.77)/.19)**2));
   // Off-centre mild dorsal ridge and fleshy side lobes are on the same skin.
   const dx=width*sx*(1+.043*jawed*sx+.015*Math.cos(4*a));
   const tip=cz+long*sz+.022*lobe*root+.011*root*(1-sx*sx)*Math.sin(9*y);
   noseP.push(cx+dx,y+.012*jawed*sx+.013*lobe,tip);
   if(j){const A=(j-1)*ns+i,B=(j-1)*ns+(i+1)%ns,C=j*ns+i,D=j*ns+(i+1)%ns;noseI.push(A,B,C,B,D,C);}
  }
 }
 noseP.push(.001,-.001,.413,-.003,.468,.328);
 for(let i=0;i<ns;i++){
  const j=(i+1)%ns,l=(noseRings.length-1)*ns;
  noseI.push(noseRings.length*ns,j,i,noseRings.length*ns+1,l+i,l+j);
 }
 const NG=new T.BufferGeometry();NG.setAttribute('position',new T.Float32BufferAttribute(noseP,3));NG.setIndex(noseI);NG.computeVertexNormals();
 o('鼻樑到寬鼻翼的同一塊皮',NG,skin,head);
 // An unequal outward sweep of actual 3D hair locks. They are physically
 // joined via an interwoven common bed under the nose, not an extruded
 // outline or layers of never-touching planes.
 const purple=Mat(0x7b6e91,.72,.02), beardBack=Mat(0x6b5d52), beardMids=Mat(0xa9957e);
 const fanRows=[
   // root x,y,z, then tip x,y,z, spread, bow-height, inherited dark/grey/light
   [.027,.033,.495,.402,-.185,.365,.072,-.020,0],
   [.072,.050,.499,.531,-.164,.328,.073,-.002,0],
   [.093,.072,.520,.638,-.126,.290,.071,.022,1],
   [.097,.100,.516,.703,-.066,.271,.076,.040,1],
   [.103,.128,.500,.776,-.005,.268,.073,.034,1],
   [.110,.149,.490,.741,.085,.286,.071,.028,1],
   [.117,.175,.464,.662,.142,.284,.066,.014,2],
   [.118,.176,.451,.575,.177,.270,.060,.019,1],
   [.081,.108,.541,.530,-.080,.414,.051,.016,2],
   [.134,.112,.537,.637,-.044,.359,.043,.030,2],
   [.138,.141,.515,.617,.103,.348,.047,.031,1]
 ];
 function beardBed(s){
   const K=18,P=[],I=[];
   // An irregular contiguous wad at the roots, swept over both cheeks.
   // Outer locks emerge along this bed; no stack of exposed straight slabs.
   const curve=[
    [.009,.060,.479,.079,.070],[.079,.079,.493,.124,.096],
    [.171,.075,.480,.152,.097],[.274,.054,.449,.151,.100],
    [.375,.042,.399,.127,.089],[.464,.029,.349,.099,.065],
    [.542,.043,.309,.063,.042],[.594,.066,.282,.037,.023]
   ];
   for(const [i,[x,y,z,width,depth]] of curve.entries())for(let j=0;j<K;j++){
    const a=s*j/K*Math.PI*2,b=Math.sin(a),f=Math.cos(a);
    const rumple=1+.053*Math.cos(3*a+.8*i)+.021*Math.sin(7*a-.45);
    const asym=(s<0?-.039:.021)*Math.min(1,x*2.1);
    P.push(s*x,y+width*f*rumple+asym,z+depth*b*rumple-.052*f*x);
    if(i){const A=(i-1)*K+j,B=(i-1)*K+(j+1)%K,C=i*K+j,D=i*K+(j+1)%K;I.push(A,B,C,B,D,C);}
   }
   const av=P.length/3;P.push(s*-.017,.064,.472,s*.621,.077+(s<0?-.039:.021),.270);
   for(let i=0;i<K;i++){
    const k=(i+1)%K,q=(curve.length-1)*K;I.push(av,k,i,av+1,q+i,q+k);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);
   geo.computeVertexNormals();return o('融合的鬍根 '+s,geo,hair,head);
 }
 function growFan(s){
   const beds=beardBed(s),tones=[beardBack,hair,beardMids],rcount=8;
   for(let shade=0;shade<tones.length;shade++){const P=[],I=[],proof=[];
   for(const [lock,row] of fanRows.entries()){
     const [bx,by,bz,ex,ey,ez,w,bow,coatTone]=row;
     if(shade!==coatTone)continue;
     const left=s<0,odd=lock%3-1;
     const root=V(s*bx,by+(left?0:-.010),bz);
     const end=V(s*(ex+(left?-.014:.014)+odd*(left?.026:.013)),
          ey+(left?(-.018-.035*(1-ex)):(.024-.016*odd))+(lock===2?-.018:lock===6?.049:lock===7?.036:0),
          ez+(left?(.018*odd+.012):(-.016*odd))+(lock===4?.032:lock===3?-.037:0));
     const up0=V(0,1,0),d=end.clone().sub(root).normalize(),cross0=d.clone().cross(up0).normalize();
     const up=cross0.clone().cross(d).normalize();
     const fromIndex=I.length,offset=P.length/3;
     const steps=[[0,.69],[.19,1],[.42,1.02],[.62,.73],[.79,.45],[.92,.21]];
     for(let i=0;i<steps.length;i++){
       const [t,f]=steps[i],bend=Math.sin(t*Math.PI),p=root.clone().lerp(end,t);
       p.y+=(bow+(left?-.016:.006))*bend;
       p.z+=(lock>=8?.039:.026)*bend;
       const spin=s*(.26+.16*odd)*t,axisUp=up.clone().applyAxisAngle(d,spin),axisOut=cross0.clone().applyAxisAngle(d,spin);
       for(let j=0;j<rcount;j++){
        const a=j/rcount*Math.PI*2;
        const thickness=w*f*(lock>=8?.26:.37);
        const u=p.clone().addScaledVector(axisUp,Math.cos(a)*w*f).addScaledVector(axisOut,Math.sin(a)*thickness);
        P.push(u.x,u.y,u.z);
        if(i){const A=offset+(i-1)*rcount+j,B=offset+(i-1)*rcount+(j+1)%rcount,C=offset+i*rcount+j,D=offset+i*rcount+(j+1)%rcount;I.push(A,B,C,B,D,C);}
       }
     }
     const start=P.length/3;P.push(...root.toArray(),...end.toArray());
     for(let j=0;j<rcount;j++){
      const u=(j+1)%rcount,k=offset+(steps.length-1)*rcount;
      I.push(start,offset+u,offset+j,start+1,k+j,k+u);
     }
     proof.push({root:root.toArray(),tip:end.toArray(),width:w,firstVertex:offset,endVertex:start+1,indexStart:fromIndex,indexCount:I.length-fromIndex});
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
   g.computeVertexNormals();
   const q=o('相連、垂墜錯落的鬍鬚 '+s+' '+shade,g,tones[shade],head);
   q.userData.lockRoots=proof;
   }
 }
 for(const side of [-1,1]){
  ell('向後的耳廓',[side*.329,.350,-.015],[.070,.153,.062],skin,head).rotation.z=-side*.34;
  ell('耳窩',[side*.350,.333,.021],[.029,.052,.021],shadow,head);
  tube('後髮一撮',[[side*.267,.549,-.150],[side*.303,.470,-.162],[side*.29,.375,-.186]],.032,hair,head,12,7);
  tube('額頭老摺',[[side*.092,.522,.289],[side*.121,.566,.254],[side*.182,.575,.222]],.010,shadow,head,13,6);
  tube('壓眼上眉',[[side*.067,.485,.379],[side*.133,.518,.339],[side*.232,.505,.281]],.012,beardBack,head,15,6);
  tube('眼鏡腳',[[side*.352,.365,.012],[side*.337,.390,.174],[side*.304,.397,.407]],.012,rim,head,16,7);
  const ey=side===1?.386:.375,ex=side*.175;
  ovalRing('圓眼鏡外緣',[ex,ey,.448],.140,.012,rim,head).rotation.set(.12,side*.21,-side*.07);
  ell('圓深紫鏡面',[ex,ey,.444],[.135,.140,.032],ink,head).rotation.set(.12,side*.21,-side*.07);
  const shine=ell('鏡片側紫光',[ex-.067,ey+.007,.474],[.023,.109,.007],purple,head);shine.rotation.z=-.20;shine.rotation.y=side*.21;
  // Thin nostril shadows recessed against the underside of the new nose.
  ell('鼻底陰影 '+side,[side*.099+.007,.049+(side>0?.008:0),.517+(side>0?.014:0)],[.029,.011,.0055],shadow,head).rotation.set(-.48,side*.26,-side*.24);
  growFan(side);
 }
 tube('舊鏡鼻橋',[[-.047,.383,.477],[.002,.404,.507],[.046,.381,.478]],.015,rim,head,15);
 // Small inspection plinth & a mortar make the working pose legible.
 const stage=new T.Group();group.add(stage);stage.name='造型檢查地台';
 // Heights are listed from bottom to top to keep each shared bearing plane explicit.
 const timber=(n,x,z,w,d,lo,hi)=>box(n,[x,(lo+hi)*.5,z],[w,hi-lo,d],wood,stage);
 timber('架高座台',0,.04,2.2,1.12,.326,.619);
 timber('座後墊板',0,-.078,1.98,.822,.619,.643);
 // Both bearers sit on the two long runners. The wider tie ends at the side uprights.
 timber('座後橫枋',0,-.348,1.8,.158,.213,.326);
 timber('座前通枋',0,.32,2.76,.15,.213,.326);
 timber('石臼托枋',0,1.095,1.18,.375,.510,.599);
 for(const s of [-1,1]){
   const railX=s*.474;
   timber('承座縱枋',railX,.436,.152,1.812,.118,.213);
   timber('座後短腳',railX,-.348,.178,.188,0,.118);
   timber('檯前短腳',railX,1.158,.178,.225,0,.118);
   timber('檯面承柱',railX,1.095,.132,.178,.213,.510);
   timber('工作端木腳',s*1.46,.32,.16,.21,0,.6705);
   // Socket is inset into the side grip. Offset the spindle towards the outer rear
   // of the plate to keep the space immediately below the curved grip open.
   lathe('側把立桿',[[0,.7395],[.080,.7395],[.080,.761],[.059,.769],[.052,.797],
     [.041,.807],[.036,1.057],[.044,1.069],[.044,1.090],[.038,1.102],[.038,1.112],[0,1.112]],
     [s*1.543,0,.283],iron,stage);
   box('側把接套',[s*1.521,1.1335,.316],[.134,.043,.160],iron,stage);
 }
 box('石臼檯面',[.00,.631,1.095],[1.28,.064,.61],wood,stage);
 const work=lathe('石臼',[[.00,0],[.170,0],[.200,.13],[.222,.218],[.199,.231],[.182,.217],[.158,.128],[.061,.068],[0,.067]],[.05,.663,1.074],mortar,stage);
 const pestle=ell('木杵',[.055,.972,1.07],[.045,.167,.041],prop,stage);
 for(const s of [-1,1]){
   box('後手把板',[s*1.45,.705,.32],[.43,.069,.41],wood,stage);
   tube('灰舊鍋爐側把',[[s*1.50,1.13,.35],[s*1.49,1.43,.37],[s*1.36,1.47,.40]],.039,iron,stage,21);
 }
 const ends=[];
 const range=(s,i,d=0)=>s*(1.10+(2-i)*.247)+d;
 const makeHand=(i,s)=>{
   const hand=new T.Group();hand.name='手掌 '+s+' '+i;figure.add(hand);
   ell('掌心',[0,.090,0],[.093,.122,.058],skin,hand);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.038,L=[.072,.090,.084,.066][j];
    const q=[[x,.143,.008],[x*1.15,.174+L*.48,.029],[x*1.27,.183+L,.049],[x*1.27,.176+L,.077]];
    strip('彎曲指節 '+j,q,t=>.016-.008*t,warm,hand);
   }
   strip('側拇指',[[s*.053,.058,.004],[s*.102,.104,.023],[s*.122,.144,.055]],t=>.025-.010*t,skin,hand);
   return hand;
 }
 for(let i=0;i<3;i++)for(const s of [-1,1]){
   const sy=i===2?1.240:1.632-i*.234,sz=[-.27,-.035,.14][i];
   const start=[s*(.409+i*.018),sy,sz];
   ell('壓回肩背的袖根 '+s+' '+i,start,[.146,.093,.143],i===0?cloth:outerShade).rotation.z=s*(.12-i*.31);
   const points=[start,[s*.68,sy+.059,sz],[s*.94,sy+.042,sz+.031],[range(s,i),1.22-i*.202,sz+.237],[range(s,i)-s*.12,1.126-i*.224,sz+.35]];
   const a=strip('可彎袖 '+s+' '+i,points,t=>Math.min(.100-.050*t+.005*Math.sin(t*Math.PI*7)*(1-t)+.007*Math.exp(-(((t-.51)/.107)**2)),.95*(.107-.055*t+.009*Math.sin(t*Math.PI*9)*(1-t)+.012*Math.exp(-(((t-.63)/.115)**2)))),cloth,figure,.79);
   const hand=makeHand(i,s);ends.push({i,s,sy,sz,start,a,hand});
 }
 const Z=V(0,1,0);
 const clamp=t=>Math.max(0,Math.min(1,t));
 const smooth=t=>(t=clamp(t),t*t*(3-2*t));
 function pose(t=0,{rest=false,station=null}={}){
   const q=t/TIME*2*Math.PI, work=rest?0:Math.sin(Math.PI*t/TIME)**2;
   head.rotation.set(.164+.112*work+.037*work*Math.sin(q+.41),.061*work*Math.sin(q-.3),-.027*work*Math.sin(q));
   const rig=sample(t), target=rig.tool;
   pestle.position.set(...target.center);pestle.position.y+=.0006;pestle.rotation.x=target.tilt;
   for(const [idx,a] of ends.entries()){
     const {i,s,hand}=a,l=rig.links[idx];
     const bound=i<2&&station?.(s,i);
     const pts=bound?twoLink(l.base,bound.end,l.lengths,bound.pole):l.path;
     a.links=pts;
     if(i===2){
       // Match the two-segment upper and lower link endpoints, keeping the sleeve a continuous surface.
       
       a.a.userData.flex(pts);
       hand.position.set(...pts[4]);
       const axis=s===1?V(-.94,.025,-.005):V(.21,-.275,.73);
       hand.quaternion.setFromUnitVectors(Z,axis.normalize());
       if(s===1)hand.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),target.tilt));
     }else{
       const axis=i===0?V(s*.22,.15,.87):V(s*.10,-.12,.84);
       a.a.userData.flex(pts);
       hand.position.set(...pts[4]);
       if(bound)hand.quaternion.copy(bound.orientation);
       else hand.quaternion.setFromUnitVectors(Z,axis.normalize());
     }
   }
   group.updateMatrixWorld(true);
 }
 pose(0,{rest:true});
 return {group,figure,stage,pose,TIME,arms:ends};
}
export const viewPresets={work:[.27,.21,2.08,1.34,.22],front:[0,.103,2.04,1.28,.20],side:[1.15,.13,1.94,1.29,.20],rear:[2.92,.13,2.04,1.25,.13],face:[.11,.075,.83,2.24,.17],hands:[.56,.45,1.70,1.03,.44]};
export function camera(T,c,key='work',aspect=1,oy=0,op=0,mul=1){
 const [pan,elev,width,y,z]=viewPresets[key],a=pan+oy,b=Math.max(-1.20,Math.min(1.21,elev+op)),size=width*mul;
 c.left=-size;c.right=size;c.top=size/aspect;c.bottom=-size/aspect;
 const center=new T.Vector3(0,y,z);
 c.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(13).add(center);c.lookAt(center);c.updateMatrixWorld();c.updateProjectionMatrix();return c;
}
