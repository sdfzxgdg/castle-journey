import {buildStudy} from './organism-static.mjs.js';
import {createWalker,makeRows,solveLeg} from './organism-gait.mjs.js';
const fit=x=>Math.max(0,Math.min(1,x)), ease=x=>(x=fit(x))*x*(3-2*x);
export function createModel(T){
  const m=buildStudy(T), hull=m.group.children[0],saddles=m.group.userData.saddles;
  const rows=makeRows(10).map((r,i)=>{
    const t=i/9,k=1-Math.abs(.48-t);
    r.hip=[[1.233,1.371,1.416,1.37,1.331,1.271,1.187,1.086,.978,.761][i],.845-.174*t+.04*Math.sin(Math.PI*t),3.09-.747*i];
    r.offset=[.669+.099*k-.131*t,0,.264-.117*t];r.lift=.155-.06*t;
    return r;
  });
    const probe=[{hip:[.888,.873,4.209],offset:[.553,0,.238],lift:.121,lag:-.172},{hip:[1.031,.872,3.652],offset:[.632,0,.235],lift:.133,lag:-.086}];
  rows.unshift(...probe);
  // Lower paired gait belt; each toe uses its own stationary contact
  // through stance. Joint rows inherit the existing duty and stride.
  const roots=rows;
  const dense=[];
  for(let i=0;i<=22;i++){
    const j=Math.floor(i/2),a=roots[j],b=roots[Math.min(11,j+1)],u=(i%2)*.5;
    const lerp=(v,w)=>v+(w-v)*u;
    const x=lerp(a.hip[0],b.hip[0]),y=lerp(a.hip[1],b.hip[1]),z=lerp(a.hip[2],b.hip[2]);
    const dx=lerp(a.offset[0],b.offset[0]),dz=lerp(a.offset[2],b.offset[2]);
    const r=i/22,arc=Math.sin(Math.PI*r);
    dense.push({hip:[x*.928,y*.804+.032,z],offset:[dx+.136-.043*r,0,dz*.609+.023*Math.cos(1.23*i)],
      toe:.158-.034*r,lift:.102-.031*r,lag:-.131+i*.0365, lateral:.019,
      toePitch:.652+.036*r,toeSplay:.236+.09*arc,pole:[.844,.324,-.228+.071*r]});
  }
  rows.splice(0,rows.length,...dense);

  const palps=Array.from({length:3},(_,i)=>({
    base:[.101+.205*i,.720+.009*i,4.081-.014*i],
    lengths:[1.506-.157*i,.548+.007*i,.219-.004*i]
  }));
  const stride=.604,period=1.12,duration=5*period;
  const w=createWalker(T,{rows,palps,stride,period,origin:[0,0,-stride*2.5],
    headPivot:[0,1.163,3.011],shellPivot:[0,1.326,1.723],sway:.012,bob:.013,
    colors:[0x495655,0x657463,0xc3ab79,0x675e4c,0x594937]});
  // Accent bands articulate joint boundaries without disconnected balls.
  for(const finger of w.mouth){
    // Local recess shadow along the first mechanically rigid segment.
    const upper=finger.links[0].children[0];
    upper.geometry=upper.geometry.clone();upper.geometry.scale(.737,1,.737);
    finger.joints[0].children[0].scale.setScalar(.068);
    const attr=upper.geometry.attributes.position,shadow=[];
    for(let i=0;i<attr.count;i++){
      const u=attr.getY(i);
      const k=.052+.948*ease((u-.09)/.776);
      shadow.push(k,k,k);
    }
    upper.geometry.setAttribute('color',new T.Float32BufferAttribute(shadow,3));
    upper.material=upper.material.clone();upper.material.vertexColors=true;
    const tip=finger.links[2].children[0];
    tip.material=new T.MeshStandardMaterial({color:0xaa956d,roughness:.73});
    const seam=new T.Mesh(new T.CylinderGeometry(.087,.083,.061,16),new T.MeshStandardMaterial({color:0x282820,roughness:.86}));
    seam.position.y=.234;finger.links[0].add(seam);
    const cuff=new T.Mesh(new T.CylinderGeometry(.094,.095,.067,14),new T.MeshStandardMaterial({color:0x7a7159,roughness:.8}));
    cuff.position.y=.31;finger.links[1].add(cuff);
  }
  // A tidebeast uses flared tasting leaves, not ground contacts. These
  // four ribbons are posed in head space with fixed local anchors.
  // Pleated leg greaves are driven by the upper limb, never the world frame.
  for(const foot of w.legs){
    const i=foot.row,l=foot.links[0],K=.709+.291*Math.sin(Math.PI*(.14+.75*i/(w.legs.length/2-1)));
    const segments=16,vs=[],cs=[],ids=[];
    const tonal=new T.Color(0x385f5c),light=new T.Color(0xc4905e),deep=new T.Color(0x203339);
    const contour=[[.06,.051,0],[.31,.122,.04],[.51,.187,.023],[.705,.218,.098],[.833,.226,.144],[.923,.183,.281],[.97,.101,.02],[.992,.071,0]];
    for(const [j,[t,r,p]] of contour.entries())for(let a=0;a<segments;a++){
      const phi=Math.PI*2*a/segments,crimp=.978+.074*Math.cos(3*phi-.63*t);
      const xr=.842*r*crimp*K,zr=.488*r*crimp*K;
      vs.push(xr*Math.cos(phi),t+.024*Math.sin(phi*2.33+t),zr*Math.sin(phi));
      const ink=tonal.clone().lerp(light,p*1.53).lerp(deep,.31+.142*Math.cos(3*phi-.63*t));cs.push(...ink.toArray());
      const u=j*segments+a,v=j*segments+(a+1)%segments;
      if(j)ids.push(u-segments,u,v-segments,v-segments,u,v);
    }
    for(let j=1;j<segments-1;j++){const t=segments*(contour.length-1);ids.push(0,j,j+1,t,t+j+1,t+j)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ids);g.computeVertexNormals();
    const greave=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74}));
    greave.name='裙足護瓣';l.add(greave)
  }

  // The exposed lower shank is an asymmetrical tapered keel, not a
  // hanging peg. The wrist remains free to pivot below the soft cuff.
  for(const foot of w.legs){
    const i=foot.row,N=14,p=[],idx=[],tint=[];
    const pitch=1+.059*Math.cos(i*2.28);
    const hue=new T.Color(0x3f514b),cap=new T.Color(0x919c6e),shadow=new T.Color(0x223a42);
    const profile=[[-.077,.039,0],[.004,.119,.022],[.167,.146,.036],[.281,.15,.026],
                   [.426,.134,.081],[.539,.116,.16],[.599,.12,.47],[.647,.106,.093],
                   [.686,.089,.041],[.747,.06,.016],[.796,.048,.011]];
    for(const [n,[u,w,edge]] of profile.entries()){
      for(let j=0;j<N;j++){
        const a=2*Math.PI*j/N,flute=.91+.085*Math.cos(3*a+.8*u);
        const x=w*flute*Math.cos(a)*pitch,z=w*flute*Math.sin(a)*.768;
        p.push(x,u+.048*Math.cos(2*a+.1)*Math.sin(Math.PI*u),z);
        const col=hue.clone().lerp(shadow,.193+.109*Math.cos(a+1.4)).lerp(cap,edge+.09*Math.cos(4*a));
        tint.push(...col.multiplyScalar(.91+.127*Math.cos(a*2-i)).toArray());
        const k=n*N+j,l=n*N+(j+1)%N;
        if(n>0)idx.push(k-N,k,l-N,l-N,k,l)
      }
    }
    const high=(profile.length-1)*N;
    for(let i=1;i<N-1;i++)idx.push(0,i,i+1,high,high+i+1,high+i)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(idx);g.computeVertexNormals();
    const shell=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.69}));
    shell.name='礁足裙甲';foot.links[1].add(shell)
  }

  const leaves=[];
  for(const side of [-1,1])for(let j=0;j<2;j++){
   const steps=22,sides=8,pts=[],col=[],idx=[];
   const dark=new T.Color(0x476459),bright=new T.Color(0xdfbb74),sky=new T.Color(0x80b9ae);
   for(let i=0;i<=steps;i++)for(let r=0;r<sides;r++){
    const u=i/steps,tau=2*Math.PI*r/sides;
    pts.push(0,0,0);
    col.push(...dark.clone().lerp(j?sky:bright,ease((u-.50)/.44)).multiplyScalar((.807+.19*Math.cos(2*tau))*(.025+.975*ease((u-.076)/.415))).toArray());
    const a=i*sides+r,b=i*sides+(r+1)%sides;
    if(i<steps)idx.push(a,b,a+sides,b,b+sides,a+sides)
   }
   for(let r=1;r<sides-1;r++)idx.push(0,r+1,r,steps*sides,steps*sides+r,steps*sides+r+1)
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.58}));
   mesh.name='潮汐觸葉 '+side+' '+j;w.head.add(mesh);mesh.frustumCulled=false;
   leaves.push({mesh,steps,sides,side,j})
  }
  function stepLeaves(t,state){
   for(const {mesh,steps,sides,side,j} of leaves){
    const pos=mesh.geometry.attributes.position;
    const s=state.mouth[2*j+(side>0?1:0)],phase=t*4.61+j*.89+side*.25;
    for(let i=0;i<=steps;i++){
     const u=i/steps,free=ease(u),ripple=Math.sin(phase-2.26*u);
     // Roots lie behind the fold. Divergence starts beyond the inner lip.
     const flare=ease((u-.336)/.357),deep=1.172*(1-ease(u/.665));
     const interior=.085+.126*j+.112*u+.146*u*j;
     const outside=.108+.255*j+.211*u+.191*j*u+.072*free*ripple;
     const x=side*(interior*(1-flare)+outside*flare);
     const y=1.108+.107*j+.093*u-.049*Math.sin(u*Math.PI)+.052*free*(s.stance?0:(4*s.swing*(1-s.swing))**2)+free*(.167*(j?1:-.35)+.129*Math.sin(phase-2.464*u));
     const z=5.243+u*(1.085-.076*j)+free*.07*ripple-deep;
     const spatula=Math.exp(-(((u-.848)/.126)**2));
     const radius=((.029-.011*u)+.034*spatula)*(1-.932*ease((u-.927)/.073));
     for(let r=0;r<sides;r++){
       const tau=2*Math.PI*r/sides,dx=Math.cos(tau)*radius*(1+.44*spatula),dy=Math.sin(tau)*radius*(1-.54*spatula);
       pos.setXYZ(i*sides+r,x+dx,y+dy,z)
     }
    }
    pos.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere()
   }
  }

  const group=w.group;group.name='潮甲獸｜拱額、感光窗與前探步態';
  w.body.add(hull);hull.frustumCulled=false;
  // Distributed hinge weights keep the face & sockets on an uninterrupted skin.
  const pos=hull.geometry.attributes.position,normal=hull.geometry.attributes.normal;
  const rest=pos.array.slice(),nor=normal.array.slice(),nodes=[];
  for(let i=0;i<pos.count;i++){
    let z=pos.getZ(i),h=ease((z-2.106)/.934),s=ease((z-.532)/1.072)*(1-h);
    if(h+s>1e-7)nodes.push([i,h,s]);
  }
  const V=()=>new T.Vector3(),a=V(),b=V(),u=V(),v=V(),d=V(),p=V(),n=V();
  const q=new T.Quaternion();
  const ticks=new T.Group();ticks.name='固定的地面刻度';
  const material=new T.MeshBasicMaterial({color:0x7aa892,opacity:.23,transparent:true,depthWrite:false});
  const box=new T.BoxGeometry(4.65,.001,.022);
  for(let i=-9;i<=10;i++){
    const t=new T.Mesh(box,material);t.position.set(0,-.016,i*stride);ticks.add(t);
  }
  group.add(ticks);
  // True, independent contact for the six short frontal digging appendages.
  // Unlike the lateral legs their distal link curls backwards under the wrist.
  const D=V(),J=V(),G=V(),H=V(),F=V(),K=V(),T1=V(),T2=V();
  function grasp(state,item,r){
    const i=item.row,side=item.side,base=item.joints[0],lengths=item.lengths;
    const lag=.219+i*.144+(side>0?.5:0),duty=.552,step=state.distance/stride;
    const cycle=Math.floor(step-lag),phase=step-lag-cycle;
    const progress=fit((phase-duty)/(1-duty)),lift=(4*progress*(1-progress))**3;
    const reach=progress**3*(10+progress*(6*progress-15));
    const contact=[side*(.149+.272*i)+side*(.056+.054*lift),(.207-.012*i)*lift,
       state.root[2]+(5.019-.172*i)+.66-.009*i+stride*(duty*.5-phase+reach)];
    // Localize the stance anchor after the actual skull yaw and pitch;
    // failing to remove the head rotation causes skidding at floor level.
    F.fromArray(contact).sub(D.fromArray(state.root)).sub(D.fromArray(state.body));
    F.sub(G.fromArray(state.head.pivot)).applyQuaternion(q).add(G);
    const hook=.412+.451*lift-.21*Math.sin(2*Math.PI*progress)*lift;
    J.set(side*.053,Math.cos(hook),Math.sin(hook)).normalize().multiplyScalar(lengths[2]).add(F);
    H.fromArray(base);K.fromArray(solveLeg(base,J.toArray(),[side*(.084-.055*i),.676,.52],lengths[0],lengths[1]));
    T1.subVectors(K,H);T2.subVectors(J,K);
    const bend=T1.angleTo(T2),terminal=T2.angleTo(D.subVectors(F,J));
    const root=Math.atan2(-T1.y,Math.hypot(T1.x,T1.z));
    item.joints=[base,K.toArray(),J.toArray(),F.toArray()];
    item.angles={oralRoot:root,oralElbow:bend,oralHook:terminal,oralYaw:Math.atan2(T1.x,T1.z)};
    item.world=contact;item.stance=phase<duty;item.load=phase>=duty?0:ease(phase/.119)*ease((duty-phase)/.154);item.cycle=cycle;item.phase=phase;item.swing=progress;
  }
  // Independent rigid transform per scute. The inner elastic skin never
  // changes topology, and no per-frame rescaling or boolean cuts occur.
  const hingeA=new T.Quaternion(),hingeB=new T.Quaternion(),splineRot=new T.Euler();
  const plates=m.plates;
  for(const sc of plates){
    const z=sc.pivot.z,h=ease((z-2.106)/.934),s=ease((z-.532)/1.072)*(1-h);
    sc.H=h;sc.S=s;w.body.add(sc.mesh)
  }
  function poseScutes(t,head,front,headQ,frontQ){
    for(const panel of plates){
      const {mesh,pivot,H,S,k,scale}=panel;
      const phi=2*Math.PI*t/period-.898*k+.056*Math.sin(1.38*k);
      const lift=Math.sin(phi),push=Math.sin(phi+.643);
      const twist=Math.cos(phi-.336);
      const pace=(k<3?.653:1)*scale*(1+.44*ease((panel.mid-.265)/.613));
      const pitch=.0198*lift*pace;
      mesh.position.copy(pivot).multiplyScalar(1-H-S)
          .addScaledVector(a.copy(pivot).applyMatrix4(head),H)
          .addScaledVector(b.copy(pivot).applyMatrix4(front),S);
      mesh.position.x+=.0067*scale*twist;
      mesh.position.y+=.0164*pace*lift;
      mesh.position.z+=.0284*pace*push;
      mesh.quaternion.copy(hingeA.identity().slerp(headQ,H)).multiply(hingeB.identity().slerp(frontQ,S))
        .multiply(hingeA.setFromEuler(splineRot.set(pitch,.0057*twist*pace,.012*push*pace,'YXZ')));
    }
  }

  let state;
  function setPose(time,planted=null){
    const t=Math.min(duration,Math.max(0,time));
    state=w.sample(t,{headGain:.91,shellGain:.95});
    // For the slow cavern resident, reuse its already deformed forehead
    // and plate pivots. The legs and palps still solve each planted step
    // against the identical head transform. Herd poses use the full path.
    if(planted){state.head=planted.head;state.shell=planted.shell}
    q.setFromEuler(new T.Euler(...state.head.rotation,'YXZ')).invert();
    for(const r of state.mouth)grasp(state,r);
    const pressure=state.mouth.reduce((a,v)=>a+v.load,0);
    for(const g of state.mouth)g.load/=pressure;
    w.apply(state);stepLeaves(t,state);
    if(planted)return state;
    w.head.updateMatrix();w.shell.updateMatrix();
    const head=w.head.matrix,front=w.shell.matrix;
    const headQ=w.head.quaternion,frontQ=w.shell.quaternion;
    for(let j=0;j<nodes.length;j++){
      const [i,h,s]=nodes[j],o=i*3;
      p.fromArray(rest,o);n.fromArray(nor,o);
      a.copy(p).multiplyScalar(1-h-s);b.copy(n).multiplyScalar(1-h-s);
      if(h>0){a.addScaledVector(u.copy(p).applyMatrix4(head),h);b.addScaledVector(v.copy(n).applyQuaternion(headQ),h)}
      if(s>0){a.addScaledVector(u.copy(p).applyMatrix4(front),s);b.addScaledVector(v.copy(n).applyQuaternion(frontQ),s)}
      a.toArray(pos.array,o);b.normalize().toArray(normal.array,o);
    }
    poseScutes(t,head,front,headQ,frontQ);pos.needsUpdate=normal.needsUpdate=true;hull.geometry.computeBoundingBox();
    return state;
  }
  setPose(0);
  return {group,rig:w,hull,fins:m.fins,leaves,saddles,setAlert:m.setAlert,optics:m.optics,eyeStation:m.eyeStation,plates,title:'潮甲獸｜礁背與步態',duration,loop:false,setPose,
    get state(){return state;},extraToggle:{label:'隱藏地面刻度',toggle:b=>{ticks.visible=!b;}},
    notes:['第一片甲向上收起，四支觸葉與六支前爪共用同一片向下敞開的空間。十片軀幹硬甲以內膜為支點滑動。','前端三對短肢會向前探、扣地、放開，再抬起收回。側邊二十三對步足獨立接續。','官方預告未能動態據片驗證。本版不是電影角色逐格還原。'],
    comparison:[{view:'three',yaw:.84,pitch:.076,url:'https://www.ghibli.jp/gallery/nausicaa044.jpg',label:'低角度氣氛參考｜劇照 044'}],
    sources:m.sources};
}
