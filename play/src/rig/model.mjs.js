import {fitLoggia,frontWindow,pilotSash,landing52} from './loggia.mjs.js';
import {SCUTTLE,clipScuttleSkin} from '../workshop-lookout.mjs.js';
import {buildTidefan} from './wing-fan.mjs.js';
import {cladVestibule} from './room-saddle.mjs.js';
import {skinFinish} from './skin-finish.mjs.js';
import {fitAdaptiveBow,STEP_ARM,TIP_ANGLE} from './adaptive-bow-footing.mjs.js';
/*
 * Windwalking | isolated exterior study II.  Local coordinates: +Z bow, +Y up.
 * The rib sections and all fittings below are authored here, not traced meshes.
 * A single view cannot define the reverse: the aft galleries, joints, hatches
 * and the keel are new construction. Isolated V4 motion rig reuses V2 body. No character or film asset.
 */
// Absolute-time choreography. Every pose is seekable; no integrated frame state.
const pi=Math.PI, half=pi/2, {abs,min,max,sqrt,cos:cosine,sin:sine}=Math;
const clamp=(n,l=0,h=1)=>max(l,min(h,n));
const blend=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{let k=clamp((t-a)/(b-a));return k*k*k*(10+k*(-15+6*k))};
export const duration=53;
export const chapters=[
 {id:'air',label:'展翼與著陸',start:0,end:13,focus:5.72},

 {id:'entry',label:'開顎與登梯',start:26,end:41,focus:32.81},
 {id:'run',label:'起步與奔跑',start:41,end:53,focus:48.33}
];
const rootY=2.451, rootZ=2.449, leafOffset=.094, leafTravel=.829, leafLength=.946;
const rampLength=leafLength+2*leafTravel, rampRise=1.868, leadingZ=3.577, stowZ=2.182;
const hallY=2.061;
const onPlane=()=>0;
// Swept volume includes the full length of a horizontal ramp before pitching.
// Zero at the sill and two footpads are independent checks.
export function entryPermit(opt={}){
 const ground=opt.groundAt??onPlane;
 const fail=reason=>({ok:false,reason,pitch:0,foot:[0,0],contactZ:null});
 if(opt.landed===false||opt.floating||opt.flying)return fail('未在陸地落足');
 if(abs(opt.speed??0)>.045||abs(opt.yawRate??0)>.035||(opt.settled??1.3)<.92)return fail('尚未停穩');
 if(abs(opt.bank??0)>.038||abs(opt.nose??0)>.041)return fail('堡身傾斜');
 if(opt.blocked)return fail('前方有障礙');
 const off=leafOffset*2, L=rampLength, diagonal=Math.hypot(L,off);
 let pitch=.64,z=0,foot,goal=0,reason='',adapt=null;
 for(let i=0;i<8;i++){
   z=leadingZ+L*cosine(pitch)-off*sine(pitch);
   foot=[ground(-.374,z),ground(.374,z)];
   if(!foot.every(Number.isFinite))return fail('地面資料不足');
   goal=max(...foot)+.067;
   if(abs(foot[0]-foot[1])>.078){reason='兩腳高差過大';break;}
   if(abs(goal-.067)>.211){reason='地面超出梯程';break;}
   pitch=Math.asin((rampRise-goal)/diagonal)-Math.atan2(off,L);
 }

 reason||=(!(pitch>.50&&pitch<.80)||abs((rampRise-off*cosine(pitch)-L*sine(pitch))-goal)>.001)?'接地位置不穩':'';
 if(reason||opt.seatEachPad===true){
   adapt=fitAdaptiveBow(ground,opt.blockAt,{L,off,rise:rampRise,lead:leadingZ,stow:stowZ,leafLength,raisedClearance:opt.raisedClearance});
   if(!adapt)return fail(reason||'梯腳無法穩接');
   ({pitch,foot,contactZ:z,goal}=adapt);
 }
 for(let i=0;i<=40;i++)for(let j=-2;j<=2;j++){
   const x=j*.273, zz=3.491+(leadingZ+L+.57-3.491)*i/40;
   const h=ground(x,zz);
   if(!Number.isFinite(h)||!Number.isFinite(goal))return fail('地面資料不足');
   const under=max(goal-.03,rampRise-.023-(zz-leadingZ)*Math.tan(pitch)-off/cosine(pitch)-.028);
   if(h>min(1.50,under)+.005)return fail('地形卡住梯身');
   if(opt.blockAt?.(x,zz,h,3.25))return fail('梯前淨空不足');
 }
 return adapt?{ok:true,reason:'可開顎',...adapt}:{ok:true,reason:'可開顎',pitch,foot,contactZ:z,goal};
}
// Integrated stride distance. Contact windows are keyed to world metres, not frames.
const cycleKeys=[[0,0,0],[2,1,.68],[4,2.71,1.03],[7.5,7.18,1.43],[10,10.782,1.21],[12,12,0]];
const stride=1.37;
function running(u){
 u=clamp(u,0,12);
 let i=1;while(i<cycleKeys.length-1 && u>cycleKeys[i][0])i++;
 const [t0,a,va]=cycleKeys[i-1], [t1,b,vb]=cycleKeys[i],d=t1-t0,j=(u-t0)/d;
 const v0=va*d,v1=vb*d,C=3*(b-a)-2*v0-v1,D=2*(a-b)+v0+v1;
 const p=a+j*(v0+j*(C+j*D)),hz=Math.max(0,(v0+j*(2*C+3*j*D))/d);
 const drive=clamp(hz/1.55),beat=2*pi*p;
 const feet={};let total=0;
 for(const s of [-1,1])for(const z of [-1,1]){
   // Stagger the posterior pair's take-up. Keep at least one diagonal braced at all times.
   const off=s*z>0?0:.5;
   const center=off?clamp(Math.round(p),0,12):Math.floor(Math.min(p,11.99999))+.5;
   const first=off&&center===0,last=off&&center===12;
   const begin=(first?.036:last?11.749:center-.199)+(z<0?.027:-.012);
   const end=(first?.251:last?11.960:center+.199)+(z<0?.027:-.012);
   const swing=clamp((p-begin)/(end-begin)),contact=swing===0||swing===1;
   const q=clamp(center-.5,0,12),r=clamp(center+.5,0,12);
   const target=stride*blend(q,r,swing*swing*(3-2*swing));
   const lift=(contact?0:sine(pi*swing)**2)*(.169+.206*drive)*(z>0?1:.89)*(first||last?.59:1);
   const weight=contact?clamp(max((begin-p)/(first?begin:.073),(p-end)/(last?12-end:.073)))*(z>0?1+.105*drive:1-.105*drive):0;
   total+=weight;feet[s+'.'+z]={target,lift,contact,weight};
 }
 for(const v of Object.values(feet))v.weight/=total;
 return {steps:p,beat,cadence:hz,speed:hz*stride,distance:p*stride,drive,feet,
    y:drive*(-.035-.071*cosine(beat*2-.011)),pitch:.011*drive*sine(beat*2-.31),roll:.012*drive*sine(beat-.27)};
}
export function timeline(seconds=0,opt={},parkedPermit){
 const hold=!!(opt.playerOutside||opt.occupied||opt.crossing);
 const requested=clamp(Number.isFinite(seconds)?seconds:0,0,duration);
 // Occupancy is a latch, not a cue to open a closed hatch. The viewer
 // will only assert it from a previously validated, fully docked pose.
 const t=hold?clamp(requested,31.5,35.5):requested,mode=t<13?'air':t<26?'rest':t<41?'entry':'run';
 const a=mode==='air'?min(t,13-t):0,w=0;
 const prime=ease(.35,1.32,a),spread=ease(1.02,2.61,a),pressure=ease(2.47,3.14,a);
 const fly=ease(3.21,5.65,a),tuckAir=ease(3.79,5.11,a);
 const preload=.079*ease(1.67,2.51,a)*(1-ease(2.56,3.17,a));
 const landing= t>9.79&&t<10.86 ? .117*Math.pow(sine(pi*(t-9.79)/1.07),2)*Math.exp(-(t-9.79)*1.83):0;
 const extension=0,down=0,immersion=0,floatLoad=0,tuckWater=0,throttle=0,rotorTurns=0,swell=0,seaLevel=0;
 const hatch=0,lower=0,stabilize=ease(1.315,2.95,a);
 const gait=running(t-41);
 const height=gait.y+2.213*fly-preload-landing+.079*ease(4.11,4.618,w)+.031*swell*sine(2.08*t);
 const tuck=max(tuckAir,tuckWater);
 // A demonstration normally returns after the hold. opt.playerOutside keeps
 // the upper and lower locks engaged until the owner explicitly clears them.
 const permit=parkedPermit??entryPermit(opt);
 const receding=t>=35.5;
 const safeHold=hold;
 const gate=mode==='entry'?(safeHold?5.5:min(t-26,41-t,5.5)):0;
 const go=permit.ok||safeHold, g=go?gate:0;
 const smile=ease(.195,.428,g),jaw=ease(.43,1.65,g),carriage=ease(1.7,2.51,g),
 extensionL=ease(2.605,3.692,g),pitchL=ease(3.756,4.92,g),door=jaw;
 const crossed=jaw===1&&pitchL===1&&g>=4.966;
 const kicker=ease(.493,1.023,a);
 let phase='平地承重';
 if(mode==='air')phase=a<.35?'四足承重':a<1.02?'預振蓄力':a<2.61?(t>6.5?'卸壓收翼':'折翼展開'):a<3.21?(t>6.5?'接地緩衝':'升力接手'):a<3.79?(t>6.5?'伸足待著陸':'離地，腳仍伸展'):a<5.11?(t>6.5?'先伸腳再落地':'懸空收腳'):'振翼巡航';

 if(mode==='entry')phase=!go?'禁展：'+permit.reason:safeHold?'有人在外，鎖梯不收':g<.43?'確認顎鎖':g<1.7?(receding?'合上弧形下顎':'下顎轉入，張開入口'):g<2.605?(receding?'軸座滑回門檻下':'口內放出折梯'):g<3.756?(receding?'三段梯回收':'三段梯伸展'):g<4.966?(receding?'先抬梯腳':'轉梯接地'):'旅人在外，維持架梯';
 if(mode==='run')phase=t>50?'收步與停穩':t<43.6?'先承重，再起步':t<46.1?'加快步頻':'交錯承重奔跑';

 const spool=prime*(.043+.957*ease(1.56,2.82,a));
 return {t,mode,gait,distance:gait.distance,cadence:gait.cadence,speed:gait.speed,hatch,lower,stabilize,smile,rotorTurns,phase,a,w,prime,spread,pressure,fly,tuckAir,tuckWater,tuck,height,extension,down,immersion,floatLoad,seaLevel,swell,throttle,jaw,carriage,extensionL,pitchL,door,crossed,safeHold,permit,spool,kicker,go,
  landLoad:max(0,1-pressure-floatLoad),liftLoad:pressure,buoyancy:floatLoad};
}

export function createModel(T) {
  const group=new T.Group(), model=new T.Group();
  group.name='Windwalking.II'; model.name='Clinker'; group.add(model);
  const V=(...v)=>new T.Vector3(...v), Y=V(0,1,0), tau=Math.PI*2;
  const {sin,cos,atan2,hypot}=Math;
  const ink=0x25232a, steel=0x414149, gray=0x68616a, patina=0x537170,
        rust=0x844739, terra=0xb35737, roof=0x9d3833, brass=0xbd8b50,
        bright=0xe6b879, wood=0x6f4738, trim=0x4b3431, bone=0xe3cead,
        umber=0x543d36, coal=0x201e24, blue=0x324652, light=0xf7d489;
  const darks=[0x493839,0x60413a,0x674640,0x584243,0x4d4142,0x785042,0x674d44,0x62504a],
    reds=[0x8f4b40,0x773e37,0xa05a44,0x814a43,0x915446,0x7a493c,0x875243,0xa6654c],
    bronze=[0x9c704a,0xb18153,0x8e583d,0x9e6243,0xa47252,0x785448,0x986650,0x8e5f3e];
  // Build in named sections, then bake each separately into one indexed draw.
  let section, seed=18311;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(random()*arr.length)];
  function anchor(p,x=0,y=0,z=0,yaw=0,tilt=0,pitch=0) {
    const a=new T.Group(); p.add(a); a.position.set(x,y,z);
    a.rotation.set(pitch,yaw,tilt,'YXZ'); return a;
  }
  function start(name){ section=anchor(model); section.name=name; return section; }
  const geometries=new Map(), materials=new Map();
  const cached=(key,fn)=>{if(!geometries.has(key))geometries.set(key,fn());return geometries.get(key);};
  function mesh(p,g,c,x=0,y=0,z=0) {
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c}));
    const m=new T.Mesh(g,materials.get(c)); p.add(m); m.position.set(x,y,z); return m;
  }
  function box(p,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
    const m=mesh(p,cached('B',()=>new T.BoxGeometry()),c,x,y,z);
    m.scale.set(w,h,d); m.rotation.set(rx,ry,rz,'YXZ'); return m;
  }
  function ell(p,c,x,y,z,w,h,d,n=14,r=8){
    const m=mesh(p,cached('S'+n+'-'+r,()=>new T.SphereGeometry(1,n,r)),c,x,y,z);
    m.scale.set(w,h,d); return m;
  }
  function bolt(p,c,x,y,z,size=.026){
    const m=mesh(p,cached('R',()=>new T.OctahedronGeometry(1)),c,x,y,z);
    m.scale.setScalar(size); return m;
  }
  function tube(p,c,A,B,r,s=r,n=10,open=false) {
    const a=V(...A), b=V(...B), v=b.clone().sub(a), len=v.length();
    const m=mesh(p,cached('C'+[s/r,n,open],()=>new T.CylinderGeometry(s/r,1,1,n,1,open)),c);
    m.scale.set(r,len,r); m.position.lerpVectors(a,b,.5); m.quaternion.setFromUnitVectors(Y,v.normalize()); return m;
  }
  function disc(p,c,x,y,z,r,h,s=r,n=16){return tube(p,c,[x,y-h/2,z],[x,y+h/2,z],r,s,n);}
  function rail(p,c,a,b,w,d=w){
    const A=V(...a),B=V(...b),v=B.clone().sub(A);
    const m=box(p,c,0,0,0,w,v.length(),d);m.position.lerpVectors(A,B,.5);m.quaternion.setFromUnitVectors(Y,v.normalize());return m;
  }
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function band(p,c,a,b,t,r,h,n=12){tube(p,c,lerp(a,b,t-h/2),lerp(a,b,t+h/2),r,r,n);}
  function conduit(p,c,pts,r,flanges=true,n=9){
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      tube(p,c,a,b,r,r,n);
      if(i<pts.length-1)ell(p,c,...b,r*1.014,r*1.014,r*1.014,n,6);
      if(flanges&&V(...a).distanceTo(V(...b))>r*2.5){band(p,steel,a,b,.12,r*1.17,.085,n);band(p,brass,a,b,.85,r*1.09,.035,n);}
    }
  }
  // Grid of quads with independent top and bottom edges, smooth inside a plate.
  function sheet(p,c,n,w,fn,reverse=false) {
    const pos=[],idx=[];
    for(let j=0;j<=w;j++)for(let i=0;i<=n;i++){
      pos.push(...fn(i/n,j/w));
      if(i<n&&j<w){
        const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;
        if(reverse)idx.push(a,d,b,b,d,e);else idx.push(a,b,d,b,e,d);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const panel=mesh(p,g,c);panel.userData.grid=[n,w];return panel;
  }
  const polar=(q,t,s=1)=>[(q[3]||0)+sin(t)*q[1]*s,q[0],(q[4]||0)+cos(t)*q[2]*s];
  function course(p,L,U,n,colors,shift=0,studs=false,bead=false) {
    for(let i=0;i<n;i++){
      const a=tau*(i+shift)/n,b=tau*(i+1+shift)/n;
      const c=Array.isArray(colors)?pick(colors):colors;
      const fn=(u,v)=>polar(lerp(L,U,v),a+(b-a)*u,1+.002*sin(i*13.23));
      const field=sheet(p,c,Math.max(2,Math.ceil(30/n)),1,fn); if(studs)field.userData.faceKind=1;
      // Painting selections on the original cut panels only. Ports, ribs, pipes
      // and cabin parts are deliberately excluded, even within the same radius.
      if(p.parent?.name?.startsWith('02 ·')&&p.position.y===7.38&&L[0]>=-.23)
         field.userData.joinWash=L[0]<.028?2:1;
      if(p.name.startsWith('01 ·')&&L[0]===3.68&&U[0]===4.68&&cos((a+b)*.5)>.47)
         field.userData.joinWash=3;
      if(studs){
        for(const v of [.12,.85])bolt(p,i%3?0xc1915b:gray,...fn(.12,v),.025);
        tube(p,umber,fn(.015,.01),fn(.015,.99),.010,.010,5);
      }
      if(bead){
        for(let u=0;u<1;u+=.5) tube(p,bead===true?steel:bead,fn(u,1),fn(u+.5,1),.022,.022,6);
      }
    }
  }
  function hull(p,profiles,colors,n,studRows=[],ribs=[]){
    for(let i=0;i<profiles.length-1;i++)course(p,profiles[i],profiles[i+1],n,colors[i],i%2*.53,studRows.includes(i),ribs.includes(i));
  }
  function port(p,x,y,z,yaw,pitch,r,cap=false,optical=false){
    const t=anchor(p,x,y,z,yaw,0,-pitch), q=(c,f,g,s,h=s)=>tube(t,c,[0,0,r*f],[0,0,r*g],r*s,r*h,16);
    q(steel,-.54,.12,1.16,1.06);q(brass,.13,.23,1.02);q(umber,.2,.77,.87,.82);
    q(steel,.65,.9,.98,.94);q(bright,.89,.94,.87)
    if(optical){
      // Keep the original port, vertex counts and split ranges. The
      // front glass seats in the existing ring, with the same foremost
      // point even on the pressure dome that transfers to the fish.
      q(ink,.945,.951,.71)
      const lens=q(coal,.952,.98,.628)
      lens.userData.optical=true
      lens.geometry=cached('dished-lens',()=>{
        const g=lens.geometry.clone(),p=g.attributes.position,n=g.attributes.normal
        for(let i=0;i<p.count;i++){
          if(n.getY(i)<.95)continue
          const x=p.getX(i),z=p.getZ(i)
          p.setY(i,.5-.62*(x*x+z*z))
          // A lens has a stronger optical normal than its shallow cap.
          const d=Math.hypot(.42*x,.028,.42*z)
          n.setXYZ(i,.42*x/d,.028/d,.42*z/d)
        }
        // Match the front edge of the glass side wall to the bevel.
        for(let i=0;i<p.count;i++)if(p.getY(i)>.48&&Math.abs(n.getY(i))<.01)p.setY(i,-.12)
        return g
      })
    }else{q(ink,.945,.965,.71);q(cap?blue:coal,.97,.98,.52)}
    for(let i=0;i<6;i++)bolt(t,gray,sin(i*tau/6)*r,cos(i*tau/6)*r,r*.19,r*.084);
    if(cap){box(t,brass,0,0,r, .075*r,1.32*r,.03*r);box(t,brass,0,0,r,1.3*r,.075*r,.03*r);}
  }
  function window(p,x,y,z,w,h,lit=false) {
    box(p,trim,x,y,z,w+.064,h+.06,.064);
    box(p,lit?light:blue,x,y,z+.038,w,h,.028);
    box(p,bone,x,y,z+.055,.019,h,.022);
    box(p,bone,x,y+h*.096,z+.055,w,.019,.022);
    box(p,wood,x,y-h*.52,z+.041,w+.083,.045,.116);
  }
  // Plastered, cantilevered houses; each roof is two thick slates + a framed gable.
  function home(p,x,y,z,w,h,d,yaw,lean,paint=bone,tile=roof,pitch=.44,n=3,lit=false){
    const a=anchor(p,x,y,z,yaw,lean), Z=d/2, r=d*pitch, len=hypot(Z,r), angle=atan2(r,Z);
    const wall=box(a,paint,0,h/2,0,w,h,d);
    if(p.name.startsWith('cabin.'))trace(wall,'wall'+p.name.slice(6));
    const sill=box(a,trim,0,-.025,0,w+.08,.085,d+.155);
    if(p.name.startsWith('cabin.'))trace(sill,'floor'+p.name.slice(6));
    for(const s of [-1,1]){
      const end=s*w/2;
      for(const t of [-1,1])box(a,wood,end,h/2,t*Z,.052,h+.02,.052);
      rail(a,wood,[end*.88,-.35,-.12],[end*.88,-.044,Z],.082,.088);
      sheet(a,paint,1,1,(u,v)=>[end,h+r*v,(u*2-1)*(1-v)*Z+.0001*u],s>0);
      box(a,tile,0,h+r*.5,s*Z*.5,w+.19,.075,len+.16,0,s*angle);
      box(a,trim,0,h-.06,s*(Z+.065),w+.2,.064,.09);
      for(let i=0;i<=Math.floor(w/.135);i++){
        const X=-w/2+i*w/Math.floor(w/.135);
        box(a,i%3?rust:terra,X,h+r*.5+.044,s*Z*.5,.022,.036,len+.14,0,s*angle);
      }
      rail(a,rust,[end+s*.068,h+r+.053,0],[end+s*.068,h-.06,s*(Z+.1)],.045,.056);
      if(d>.55){
        const b=anchor(a,end,h*.5,0,s*Math.PI/2);
        window(b,0,.025,.01,.168,h*.47,lit&&s===1);
      }
    }
    tube(a,terra,[-w*.5-.12,h+r+.05,0],[w*.5+.12,h+r+.05,0],.071,.071,8);
    const face=anchor(a);face.userData.joinery='front';
    if(p.name==='cabin.1')frontWindow(face,random()<.33,{box,ell,tube,trim,blue,bone,wood,light,brass});
    else for(let i=0;i<n;i++)window(face,((i+.5)/n-.5)*w,h*.53,Z,.16+Math.min(w/n*.13,.061),h*.515,lit||i===1&&random()<.33);
    if(w>1.25 && h>.77) {
      const b=anchor(a,0,0,-Z,Math.PI);
      for(const side of [-1,1])window(b,w*side*.227,h*.54,.008,.185,h*.461,false);
    }
    if(w>1.22){
      const X=w*.276;
      box(a,umber,X,h+r+.11,-.098,.151,.48,.157);
      box(a,wood,X,h+r+.34,-.098,.206,.074,.217);
      box(a,ink,X,h+r+.38,-.098,.118,.017,.116);
    }
    return a;
  }
  function terrace(p,x,y,z,r,a,b,steps){
    const point=(i,R,h)=>[x+sin(a+(b-a)*i/steps)*R,y+h,z+cos(a+(b-a)*i/steps)*R];
    sheet(p,wood,steps,1,(u,v)=>point(u*steps,r-.44+v*.44,.0),true);
    for(let i=0;i<=steps;i++){
      const f=point(i,r,0); tube(p,steel,f,point(i,r,.34),.022,.022,6);
      if(i<steps){
        for(const H of [.17,.34])tube(p,H>.2?brass:steel,point(i,r,H),point(i+1,r,H),.021,.021,6);
        rail(p,ink,point(i,r,-.04),point(i+1,r,-.04),.084);
      }
      if(!(i%2))rail(p,steel,f,point(i,r-.47,-.35),.065);
    }
  }
  // Kiln body with plated seams, offset bilge and a deep projecting prow.
  const probes={};
  function trace(o,k){o.traverse(p=>{if(p.isMesh)p.userData.waterline=k})}
  const base=start('01 · Plated keel and prow');
  hull(base,[[1.49,.025,.03,0,.19],[1.59,1.36,1.61,0,.16],[1.83,2.04,2.43,0,.19],
    [2.2,2.42,2.74,0,.21],[2.74,2.62,2.84,-.03,.18],[3.68,2.51,2.83,-.06,.17],
    [4.68,2.16,2.33,-.08,.08],[5.28,2.1,2.22,-.09,-.08],[6.26,2.29,2.03,-.12,-.21],
    [7.12,2.13,1.9,-.24,-.24],[7.5,.01,.01,-.16,-.19]],
    [ink,steel,darks,0x584142,darks,darks,0x663e37,darks,reds,steel],22,[2,4,5,7],[1,2,3,5,6,8]);
  const prow=anchor(base,0,0,.26);
  function lip(t,k){
    const u=t*1.19, c=cos(u), s=sin(u);
    return [s*(2.51-.44*k),2.49+.73*Math.pow(c,4)+k*(1.38-.39*c*c),c*(3.43-.57*k)+.045*sin(t*7)-.425*ease(1.63,2.005,abs(s*2.51))*(1-k)*(1-k)];
  }
  for(let i=0;i<22;i++){
    const t=i/11-1, T1=t+1/11;
    sheet(prow,pick(darks),2,2,(u,v)=>lip(t+u/11,v)).userData.joinWash=4;
    const w=lip(t,0),e=lip(T1,0);
    trace(rail(prow,i%4?steel:0x966446,w,e,.084,.081),'upper');
    const aa=lip(t,.07), ab=lip(t,.94);
    tube(prow,0x463636,aa,ab,.017,.017,6);
    for(let v of [.08,.245,.88])bolt(prow,brass,...lip(t+.022,v),.032);
    const q=lip(t+.045,0), yaw=(t+.045)*1.2;
    const height=(i%3===0?.206:.118)+random()*.115;
    if(i<7||i>=15)box(prow,i%3?gray:steel,q[0],q[1]-height*.22,q[2],.173,height,.11,0,0,yaw);
    if(i>8&&i<13)continue;
    if((i>=5&&i<9)||(i>=13&&i<=16)){if(i%3!==0)pick(darks);continue;}
    const h=q[1]-1.96;
    box(prow,i%3===0?0x785645:pick(darks),q[0]*.951,1.971+h/2,q[2]*.965,.262,h+.054,.195,0,0,yaw);
  }
  for(let i=0;i<24;i++){
    if(i>=3&&i<21)continue;
    const pt=j=>[2.485*sin(j*.096-1.152),1.915+.202*Math.pow((j-12)/12,2),3.415*cos(j*.096-1.152)];
    tube(prow,steel,pt(i),pt(i+1),.167,.163,10);
    tube(prow,i%4?0x745040:brass,pt(i),lerp(pt(i),pt(i+1),.13),.176,.176,10);
  }
  // Forward hatch, hinged jaw and ramp are separate bodies now.
  for(const s of [-1,1]){
    port(prow,s*.254,3.412,3.287,s*.089,.24,.109);
    const nostril=prow.children.at(-1); 
    [5,6].forEach(j=>trace(nostril.children[j],'nostril'+s));
    [0,1,2,3,4].forEach(j=>trace(nostril.children[j],'rim'+s));
    // Wide, bent return ducts wrap around the timber grille to each side.
    conduit(prow,patina,[[s*1.51,3.37,2.32],[s*1.67,3.31,2.61],[s*2.035,3.188,2.721],[s*2.388,2.58,2.273],[s*2.256,2.22,1.839]],.125);
    port(prow,s*2.243,2.23,1.824,s*.75,.06,.192);
    const a=anchor(prow,s*.973,3.67,2.873,s*.336,0,.15);
    tube(a,gray,[0,0,-.32],[0,0,.23],.293,.231,12);
    tube(a,brass,[0,0,.16],[0,0,.233],.252,.252,12);
    ell(a,steel,0,0,.287,.213,.211,.157,12,6);
    for(let i=0;i<4;i++)trace(box(a,ink,0,.092-.058*i,.433,.238,.033,.045),'eye'+s);
  }
  // Interlocking pressure drums. The dominant dome sits forward and off centre.
  const boilers=start('02 · Stepped boiler drums');
  function boiler(x,y,z,r,height,yaw,scheme,vents=true,shallowSkirt=false) {
    const a=anchor(boilers,x,y,z,yaw); a.scale.set(r,height,r);
    const q=[[ -1.40,.5,.5],[-1.15,.89,.9],[-.81,1.01,1.01],[-.33,.975,.975],[-.23,1.075,1.075],[.028,1.067,1.067],[.053,.99,.99],[.30,.937,.937],[.546,.805,.805],[.749,.59,.59],[.862,.334,.334],[.896,.004,.004]];
    if(shallowSkirt){
      for(const row of q)if(row[0]<-.24)row[0]=-.24+.43*(row[0]+.24);
      // The donor cell can be seen from below after release. Turn its
      // innermost skirt course into a shallow dished pressure plate. Keep
      // the stock draw's vertex order and every fastener on both vessels.
      q[0]=[q[1][0]-.048,.001,.001];
    }
    hull(a,q,[steel,scheme,darks,0x483131,bronze,steel,scheme,scheme,scheme,scheme,steel],13,[1,2,4,7],[0,2,4]);
    for(let i=0;i<10;i++){
      const t=i*tau/10, f=j=>polar(q[j],t,1.004);
      for(let k=6;k<11;k++)tube(a,i%2?0x5d4038:0x755242,f(k),f(k+1),.009,.009,5);
      if(i%2===0)for(let k of [7,8,9])bolt(a,brass,...f(k),.02);
      const f0=polar(q[5],t,1.002);
      box(a,i%2?0x9b6e4d:0xb18459,...f0,.18,.10,.036,0,0,t);
    }
    // Individual cool steel plates over the boiler courses. Each rivet gets
    // a short, wavering gravity stain, with a dark core and worn edge.
    for(let i=0;i<22;i++){
      const t=tau*i/22,arc=tau/22,lo=-.212-.018*sin(33*i),hi=.022+.016*cos(23*i);
      const pp=(u,v,d=0)=>{const a=t+arc*u,r=1.089-.010*v+d;return [r*sin(a),blend(lo,hi,v),r*cos(a)]};
      const belt=sheet(a,[0x839096,0x979794,0x798689,0x959694,0x788087][i%5],5,3,(u,v)=>pp(.011+.978*u,v));
      if(y===7.38)belt.userData.joinWash=2;
      for(const v of [.015,.986])for(let j=0;j<5;j++)tube(a,v>.5?0x665749:0x443a38,pp(j*.2,v,.004),pp(j*.2+.2,v,.004),.008,.007,5);
      for(const u of [.01,.989])tube(a,0x574340,pp(u,0,.004),pp(u,1,.004),.007,.007,5);
      const U=.34+.164*cos(i*2.8),V=.67+.134*sin(i*7.4);
      const paint=(offset,W,len,c,d)=>sheet(a,c,3,8,(u,v)=>{
        const f=U+offset+v*(.009*sin(i+v*10)+.013*cos(i*.49+v*32))+(u-.5)*W*(1-.87*v)*(.819+.252*sin(v*46+i));
        return pp(f,V+.029-v*len,d);
      });
      const dr=.28+.35*(.5+.5*sin(i*11.278));
      paint(.008,.146,dr,0x805b46,.009);paint(.003,.066,dr*.923,0x693f32,.012);
      paint(-.061,.032,dr*.73,0x845544,.012);paint(.064,.021,dr*.63,0x674139,.012);
      tube(a,0x563c32,pp(U,V,.008),pp(U,V,.021),.034,.028,9);
      tube(a,steel,pp(U,V,.021),pp(U,V,.038),.022,.017,8);
      if(i%2===0)tube(a,0x584940,pp(.889,.045,.011),pp(.889,.283,.011),.014,.015,6);
    }


    if(vents){
      // Only pressure cells have optical ports. Knees and hinged fins
      // use the same cast ring with a solid steel bearing underneath.
      const optical=shallowSkirt||y===7.38
      for(const i of [-1,1])port(a,i*.328,.37,.812,i*.35,.398,optical?.197:.17,false,optical)
    }
    return a;
  }
  boiler(-.25,7.38,1.12,1.67,1.66,.005,reds);
  boiler(1.745,6.338,.43,1.299,1.415,1.234,reds);
  boiler(-2.31,6.92,-.15,1.092,1.296,-1.37,darks,true,true);
  boiler(.50,6.073,-1.569,1.074,1.37,2.975,bronze,false);
  // Upper and lower belt of cantilevered accommodations.
  const homes=[];
  const district=start('03 · Overhanging dwellings');
  homes.push(V(-.19,5.83,2.61));home(start("cabin."+homes.length),-.19,5.83,2.61,1.761,.841,.82,pilotSash.yaw,pilotSash.list,bone,roof,.407,4);
  homes.push(V(-1.489,5.786,2.094));home(start("cabin."+homes.length),-1.489,5.786,2.094,.893,.858,.782,-.701,.075,0x989857,rust,.42,2);
  homes.push(V(1.052,5.512,2.239));home(start("cabin."+homes.length),1.052,5.512,2.239,.989,.876,.796,.642,-.063,0xdfae78,0x834332,.496,2);
  homes.push(V(2.032,5.372,1.696));home(start("cabin."+homes.length),2.032,5.372,1.696,.953,.563,.701,1.034,-.056,0x9f6247,roof,.482,2);
  homes.push(V(2.872,5.371,.269));home(start("cabin."+homes.length),2.872,5.371,.269,1.137,.566,.584,1.597,-.027,bone,terra,.519,3);
  homes.push(V(2.58,4.19,.789));home(start("cabin."+homes.length),2.58,4.19,.789,.777,.635,.7,1.289,.061,0xd7b17f,roof,.41,2);
  homes.push(V(-2.69,4.869,-.211));home(start("cabin."+homes.length),-2.69,4.869,-.211,1.443,.754,.667,-1.798,.045,0x7b7870,rust,.54,3);
  homes.push(V(-2.246,3.49,1.602));home(start("cabin."+homes.length),-2.246,3.49,1.602,.99,.648,.64,-1.073,.082,bone,roof,.461,2);
  homes.push(V(1.984,3.614,-1.571));home(start("cabin."+homes.length),1.984,3.614,-1.571,1.112,.818,.774,2.27,-.054,0xf1d6ab,roof,.53,2,true);
  homes.push(V(.43,4.346,-2.248));home(start("cabin."+homes.length),.43,4.346,-2.248,1.369,.75,.871,3.11,.051,0xc8bc96,rust,.54,3);
  homes.push(V(-1.693,5.641,-1.482));home(start("cabin."+homes.length),-1.693,5.641,-1.482,1.096,.944,.751,-2.343,.039,0xd5ba8b,0x9f4228,.53,2);
  homes.push(V(-1.58,7.069,-.389));home(start("cabin."+homes.length),-1.58,7.069,-.389,1.602,.988,1.26,-1.011,-.044,0xc2a36b,roof,.53,4);
  homes.push(V(-.953,7.59,-.669));home(start("cabin."+homes.length),-.953,7.59,-.669,1.466,1.081,1.014,-.203,.051,0xafa050,0x8c4139,.51,3);
  homes.push(V(.676,7.448,-.794));home(start("cabin."+homes.length),.676,7.448,-.794,1.815,.79,1.124,.982,-.044,bone,0xae4b32,.452,4);
  homes.push(V(-.986,8.337,-.363));home(start("cabin."+homes.length),-.986,8.337,-.363,1.037,.791,.923,.235,.082,0xb69150,rust,.527,2);
  // Corbelled brickwork and vertical relief between the side dome and its duct.
  const stack=anchor(district,2.067,4.524,.374);
  disc(stack,0x582e2b,0,.29,0,.742,.879,.87);
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){
    const t=(i+(j%2?0:.5))*tau/14,r=.753+.021*j;
    box(stack,pick([0xa64c3a,0x974533,0x813f36,0x733f33]),r*sin(t),.008+j*.154,r*cos(t),r*.419,.132,.064,0,0,t);
  }
  disc(stack,steel,0,-.135,0,.808,.107,.802);
  terrace(district,-1.829,4.833,.051,1.36,-2.42,-.537,10);
  terrace(district,.43,4.303,-1.604,1.378,2.302,4.251,9);
  terrace(district,.266,3.29,-1.412,1.389,2.21,4.18,10);
  // Jointed return pipes, handwheels and lower service panels.
  const service=start('04 · Recirculating pipes and inspection galleries');
  for(const s of [-1,1]){
    conduit(service,pick([0x9b5d43,0x855244]),[[s*2.157,4.5,.717],[s*2.829,4.31,.8],[s*3.014,3.926,.657],[s*3.035,3.495,.376],[s*2.96,3.151,.235],[s*2.447,3.061,.24]],.178);
    conduit(service,patina,[[s*2.214,4.139,.124],[s*2.771,4.21,.108],[s*2.831,4.486,-.158],[s*2.796,4.764,-.911],[s*2.535,5.089,-1.01],[s*1.725,5.153,-1.119]],.134);
    conduit(service,0x775147,[[s*1.142,7.148,1.921],[s*1.844,7.043,1.807],[s*1.941,6.692,1.782],[s*1.992,6.42,1.342],[s*1.898,6.28,.941]],.098);
    for(let j=0;j<3;j++)conduit(service,[steel,0x996a47,patina][j],[[s*2.244,2.319+j*.147,1.132],[s*2.568,2.338+j*.147,.409],[s*2.561,2.449+j*.147,-.379],[s*2.242,2.694+j*.147,-1.228],[s*1.61,2.928+j*.147,-1.667]],.047,false,6);
    port(service,s*2.424,3.44,-.588,s*1.905,.04,.299,true);
    const l=anchor(service,s*2.248,3.753,1.372,s*1.13,0,-.174);
    box(l,steel,0,0,0,.536,.741,.141);
    for(let j=0;j<7;j++)box(l,j%3===1?rust:gray,0,.277-j*.09,.099,.481,.048,.12,0,.39);
    for(let i=0;i<7;i++){
      let t=(i-3)*.171;
      box(service,i%3?darks[1]:patina,s*(2.31-.07*cos(t)),4.41+.39*sin(t*2),1.18*cos(t*2),.253,.132,.137,0,0,t);
    }
  }
  // Belts under the suspended forward terrace are broken into bolted hangers.
  for(let i=-6;i<=6;i++){
    const az=i*.19-.011, co=cos(az), si=sin(az);
    const cradle=anchor(service,-.081+si*2.221,4.988,-.036+co*2.334,az,0,-.118);
    box(cradle,i%3?0x60403b:0x6a4b3e,0,0,.032,.408,.444,.084).userData.faceKind=3;
    box(cradle,steel,0,-.223,.087,.433,.07,.072);
    for(let x of [-.159,.159])for(let y of [-.142,.146])bolt(cradle,brass,x,y,.082,.032);
    if(i%3===1||i%3===-1)for(let j=-1;j<=1;j++)
      box(cradle,ink,0,j*.091,.09,.20,.038,.059);
  }
  for(let s of [-1,1]){
    rail(service,wood,[s*.633-.191,5.792,3.028],[s*.633-.16,5.083,2.113],.084,.112);
    rail(service,steel,[s*.626-.19,5.766,2.629],[s*.633-.15,4.986,2.264],.061,.071);
    port(service,s*1.111-.047,4.356,2.245,s*.489,.416,.153,true);
    conduit(service,0x80644e,[[s*1.635,4.018,1.619],[s*1.853,4.306,1.655],[s*1.776,4.698,1.628],[s*1.59,4.98,1.21]],.064);
  }
  // Inspection hatches below the rear gallery.
  for(let i=-3;i<4;i++){
    let a=Math.PI+i*.222;
    const q=anchor(service,-.06+2.53*sin(a),3.89,.15+2.819*cos(a),a,0,-.21);
    box(q,steel,0,0,.048,.372,.397,.099);
    box(q,ink,0,0,.107,.297,.327,.042);
    for(let j=-1;j<2;j++)box(q,gray,0,j*.095,.133,.247,.047,.054,0,.22);
  }
  // Aft deck, tapered smoke trunks with soot rims and explicit open wells.
  const flue=start('05 · Splayed exhaust bank'),fluePorts=[];
  disc(flue,steel,.586,5.287,-1.77,1.31,.342,1.641,24);
  disc(flue,0x907352,.586,5.531,-1.77,1.645,.155,1.627,24);
  disc(flue,ink,.586,5.666,-1.77,1.587,.106,1.573,24);
  function chimney(x,y,z,H,r,dx,dz,paint) {
    const a=anchor(flue,x,y,z,0,-atan2(dx,H),atan2(dz,H));
    const D=hypot(H,dx,dz);a.userData.rise=D;
    fluePorts.push({a,y:D+.1725*r});
    const path=[[0,1.6],[.16,1.49],[.28,1.306],[.394,1.251],[.421,1.066],[.628,.998],[.672,.766],[.895,.824],[.973,1.177],[1,1.137]];
    for(let i=1;i<path.length;i++) {
      const [l,r0]=path[i-1],[u,r1]=path[i];
      tube(a,(i===2||i===8?darks[4]:i===6?steel:paint),[0,l*D,0],[0,u*D,0],r0*r,r1*r,13,true);
      if(i!==5)disc(a,(i%3===2?brass:steel),0,u*D-.009,0,(r1+.121)*r,r*.26,(r1+.118)*r,13);
    }
    disc(a,ink,0,D+.039*r,0,r*.991,.218*r,r*.985,13);
    disc(a,coal,0,D+.156*r,0,r*.804,.033*r,r*.803,13);
    for(let k=0;k<6;k++){
      const t=tau*k/6;
      tube(a,k%2?0x5c4038:0x906246,[r*1.31*sin(t),.28*D,r*1.31*cos(t)],[r*1.24*sin(t),.388*D,r*1.24*cos(t)],.021,.023,5);
      bolt(a,brass,r*1.094*sin(t),.561*D,r*1.094*cos(t),.031);
    }
    ell(a,steel,0,.178*D,0,r*1.61,r*1.34,r*1.61,12,6);
  }
  chimney(1.612,5.606,-1.845,3.629,.229,1.057,-.39,0x845343);
  chimney(.954,5.643,-2.382,4.268,.241,.584,-.954,0x996348);
  chimney(.274,5.627,-2.668,3.578,.215,.079,-1.519,0x725450);
  chimney(-.409,5.565,-2.504,3.964,.228,-.711,-.894,0x855143);
  chimney(1.937,5.53,-1.117,3.101,.191,.903,-.104,0x704e46);
  disc(flue,steel,1.832,5.446,-1.103,.464,.342,.51,12);
  // Crown: glazed conical lantern, leaning observation nest, cable stays.
  const crown=start('06 · Lookout and signal wires');
  function lantern(x,y,z,r,h,cap) {
    disc(crown,wood,x,y+h*.5,z,r,h,r*.91,12);
    for(let k=0;k<8;k++){
      const t=k*tau/8;
      box(crown,k%4?blue:light,x+sin(t)*r*.916,y+h*.62,z+cos(t)*r*.916,r*.462,h*.376,r*.116,0,0,t);
    }
    disc(crown,steel,x,y+.02,z,r*1.071,.077,r*1.109,12);
    disc(crown,trim,x,y+h,z,r*1.19,.07,r*1.196,12);
    disc(crown,cap,x,y+h+r*.872,z,r*1.213,r*1.754,.041,14);
    for(let i=0;i<7;i++)tube(crown,terra,[x+sin(i*tau/7)*r*1.192,y+h,z+cos(i*tau/7)*r*1.192],[x,y+h+r*1.86,z],.018,.018,5);
    ell(crown,brass,x,y+h+r*1.834,z,.069,.079,.069,8,5);
  }
  lantern(1.079,7.752,.701,.319,.604,roof);lantern(-1.91,6.803,1.428,.335,.798,patina);
  const mast=[.504,9.84,-.604];tube(crown,wood,[.22,7.54,-.181],mast,.103,.069);
  disc(crown,0x765047,...mast,.214,.33,.416,12);
  disc(crown,brass,.504,10.17,-.604,.413,.408,.474,12);
  disc(crown,ink,.504,10.416,-.604,.475,.105,.499,12);
  for(let i=0;i<9;i++)box(crown,blue,.504+sin(i*tau/9)*.438,10.199,-.604+cos(i*tau/9)*.438,.214,.211,.06,0,0,i*tau/9);
  const spar=[[-1.63,9.641,-.807],[2.13,9.24,-.511]];
  tube(crown,brass,...spar,.046,.033,8);
  for(const t of [0,1]){
    const a=spar[t], b=t?[2.48,6.85,.16]:[-2.376,6.794,.435];
    tube(crown,steel,a,b,.014,.014,5);
    tube(crown,steel,a,[.504,10.01,-.604],.012,.012,5);
  }
  terrace(crown,.46,9.266,-.546,.883,1.74,4.487,9);
  tube(crown,steel,[-1.044,9.374,-.404],[-1.044,10.12,-.404],.025,.021,7);
  tube(crown,brass,[-1.43,9.98,-.404],[-.794,9.98,-.404],.029,.022,7);
  // Folded copper steering vanes, supported by radial battens on both quarters.
  for(const s of [-1,1]){
    const fin=start('07 · '+(s>0?'Starboard':'Port')+' copper vanes');
    const root=[s*1.378,2.211,-1.463], elbow=[s*2.677,3.179,-2.72];
    // A curved stand-off routes the steering spar around the rear hip.
    // Same two hinge centres and vane panels. No scaling during deployment.
    const bend=[s*1.429,2.599,-1.937];
    // Seat the existing brass ball on the swivel axis. The ball now
    // stays at the pressure cell's bearing while the whole paddle sculls.
    tube(fin,steel,root,bend,.105,.116,10);ell(fin,brass,...root,.133,.133,.133,10,7);
    tube(fin,steel,bend,elbow,.119,.107,10);band(fin,brass,bend,elbow,.52,.161,.088);
    port(fin,...elbow,s*2.37,.047,.214);
    const tips=[[2.316,2.036,-3.241],[2.869,2.448,-3.683],[3.367,3.135,-3.902],[3.685,3.868,-3.997],[3.922,4.757,-4.214]];
    const point=(j,u,v)=>{
      const a=lerp(tips[j],tips[j+1],v);
      const q=lerp([2.126,2.713+.129*j+.129*v,-2.146],a,u);
      return [s*(q[0]-.128*sin(v*Math.PI)*u),q[1]+.087*sin(u*Math.PI),q[2]+.155*sin(v*Math.PI)*u];
    };
    for(let j=0;j<4;j++){
      const sail=sheet(fin,[0x793f36,0x8e4e3e,0x9e5942,0xa66349][j],5,6,(u,v)=>point(j,u,v),s<0);
      sail.userData.cloth=true;
      if(j===(s>0?2:1)){
        const P=(u,v)=>{let p=point(j,.34+.28*u,.19+.48*v);p[0]+=.013*s;return p};
        sheet(fin,s>0?0xa68555:0x7b6c53,5,5,P,s<0).userData.cloth=true;
        for(let h=0;h<5;h++)for(let v of [.034,.938])tube(fin,0xc59a63,P(h/5,v),P(h/5+.11,v),.007,.006,5);
      }
      for(let i=0;i<4;i++)tube(fin,0x783c38,point(j,1,i/4),point(j,1,(i+1)/4),.028,.023,6);
      for(const v of j===3?[0,1]:[0]){
        tube(fin,wood,point(j,0,v),point(j,.5,v),.082,.056,7);
        tube(fin,wood,point(j,.5,v),point(j,1,v),.059,.032,7);band(fin,brass,point(j,.5,v),point(j,1,v),.19,.062,.069,8);
        ell(fin,wood,...point(j,1,v),.072,.056,.071,7,4);
      }
    }
  }
  // Four separate crouched leg mechanisms; toe tips rest on the zero plane.
  for(const s of [-1,1])for(const z of [-1,1]){
    const key='leg.'+s+'.'+z; let leg=start(key+'.hip');
    const hip=[s*1.681,2.163,z*1.385], knee=[s*(z>0?2.683:2.59),1.484,z*2.153],
        ankle=[s*2.156,.269,z*2.425], pin=[s*1.927,1.759,z*1.95];
    disc(leg,ink,...hip,.432,.484,.433,14);
    ell(leg,steel,...hip,.484,.399,.484,14,7);
    leg=start(key+'.upper'); tube(leg,0x876049,hip,knee,.266,.159,11);
    for(let i=0;i<4;i++)band(leg,i%2?brass:steel,hip,knee,.176+i*.191,.302-i*.032,.063);
    leg=start(key+'.lower'); tube(leg,ink,knee,ankle,.148,.061);
    tube(leg,gray,knee,lerp(knee,ankle,.351),.159,.116);
    band(leg,brass,knee,ankle,.369,.138,.072);
    band(leg,steel,knee,ankle,.777,.103,.067);
    leg=start(key+'.knee'); ell(leg,0x724944,...knee,.218,.244,.231,11,6);
    port(leg,...knee,s*1.231,.03,.217);
    leg=start(key+'.shoe'); disc(leg,steel,...ankle,.195,.187,.111,11);
    disc(leg,brass,ankle[0],.167,ankle[2],.219,.069,.201,11);
    for(let t of [-1,0,1,2]){
      const X=ankle[0],Z=ankle[2], tip=t===2?[X-.076*s,.039,Z-.431]:[X+.389*t,.039,Z+.693-.171*Math.abs(t)];
      const toe=lerp([X,.15,Z],tip,.643);toe[1]=.099;
      tube(leg,0x66504a,[X,.157,Z],toe,.094,.069,8);
      tube(leg,0x92704d,toe,tip,.075,.023,8);
      ell(leg,steel,...toe,.084,.087,.082,8,4);
      ell(leg,steel,...tip,.037,.039,.039,8,4);
    }
  }
  // V4 jointed assemblies, baked at their own pivot rather than world origin.

  // Entry hall. Its floor is continuous with the old sill; the old dead end
  // has been replaced by a full-size room inside the original hollow keel.
  const hall=start('10 · Workshop vestibule'),floor=hallY;
  const H=anchor(hall,0,floor,0);
  const boards=[0x885335,0x9f6a48,0x80503c,0x945d41,0xbf8454],slate=0x364446,sage=0x6e8275,cream=0xe4c491;
  const ring2=(p,c,x,y,z,R,r,n=20)=>{
    const pt=i=>[x+R*Math.cos(i*tau/n),y+R*Math.sin(i*tau/n),z];
    for(let i=0;i<n;i++)tube(p,c,pt(i),pt(i+1),r,r,6);
  };
  const pendant=(p,x,y,z,r,h)=>{
    const a=anchor(p,x,y,z);
    tube(a,umber,[0,h*.41,0],[0,h*.41+.096,0],r*.14,r*.13,8);
    disc(a,0xffca66,0,0,0,r*.76,h*.89,r*.84,10);
    ell(a,0xffe8a4,0,-h*.09,0,r*.818,h*.412,r*.818,10,6);
    for(const s of [-1,1]){
      disc(a,brass,0,s*h*.438,0,r*.903,.018,r*.92,10);
      disc(a,steel,0,s*h*.525,0,r*(s<0?.47:1.07),h*.132,r*(s<0?.98:.36),10)
    }
    for(let j=0;j<6;j++){
      const x=Math.sin(tau*j/6)*r*.816,z=Math.cos(tau*j/6)*r*.816;
      tube(a,brass,[x,-.45*h,z],[x,.45*h,z],.006,.007,6)
    }
  };
  // Extend 2.65 units farther back. No structural panel beyond this room is removed.
  box(H,trim,0,-.041,.656,2.306,.074,2.696);
  box(H,trim,0,-.041,2.710,1.118,.074,1.484);
  for(let i=0;i<22;i++){
    const z=-.58+i*.191,w=z>1.91?1.052:2.212;
    box(H,boards[(2*i+(i%3))%5],0,-.023,z,w,.043,.187);
    for(const s of [-1,1])for(const d of [-.053,.053])bolt(H,0x432c24,s*(w*.5-.072),-.001,z+d,.009);
  }
  // Woven runner with repeated diamonds, only a few millimetres above the boards.
  box(H,0x82352f,0,.002,.971,.73,.006,2.397);
  for(const s of [-1,1]){
    box(H,0xd69c51,s*.323,.0056,.971,.023,.003,2.363);
    box(H,slate,s*.279,.006,.971,.018,.003,2.371);
    for(let k=0;k<36;k++)box(H,k%2?0xbe7140:cream,s*.301,.0065,-.177+.065*k,.024,.002,.023,0,0,.7854)
  }
  for(let i=0;i<5;i++){
    const z=.071+i*.455;
    for(let a of [-1,1])for(let b of [-1,1]){
      rail(H,0xd79956,[a*.162,.008,z],[0,.008,z+b*.169],.014,.003);
      rail(H,0x533831,[a*.118,.008,z],[0,.008,z+b*.124],.012,.003);
    }
    box(H,0xc4804f,0,.008,z,.104,.004,.104,0,0,.7854)
  }
  cladVestibule(H,{box,tube,bolt});
  for(let i=0;i<14;i++)box(H,boards[i%5],(i-6.5)*.161,1.48,.65,.159,.021,2.712);
  for(const s of [-1,1]){
    if(s>0){
      const {x0,x1,y0,y1,z0,z1}=SCUTTLE,a=y0-floor,b=y1-floor;
      // Wider only on the room side. The outer plate and optical opening
      // keep their exact cut. Flare the inner cheeks instead of extending
      // four flat sheets of identical paint all the way to the camera.
      const spread=x=>1-ease(x0,2.06,x);
      const at=(x,h,w)=>[x,blend(a-.082*spread(x),b+.059*spread(x),h),
        blend(z0-.098*spread(x),z1+.090*spread(x),w)];
      const ai=a-.082,bi=b+.059,zi=z0-.098,zo=z1+.090,cy=(a+b)/2,cz=(z0+z1)/2;
      const panel=(ya,yb,za,zb)=>box(H,sage,1.148,(ya+yb)/2,(za+zb)/2,.104,yb-ya,zb-za);
      panel(-.008,ai,-.677,1.999);panel(bi,1.512,-.677,1.999);
      panel(ai,bi,-.677,zi);panel(ai,bi,zo,1.999);
      // Make the read survive the compatibility renderer: individual timber
      // tones, real gaps and screw heads also exist as geometry. The warmer
      // grades facing the old oil lamp are baked, with no global second light.
      const row=[x0,1.31,1.56,1.83,2.06,2.37,x1];
      const timber=[0xb97849,0x9f6946,0x8e5b3d,0xa77149,0x875d48,0x6d4e3c];
      const copper=[0xa2714f,0xa97d63,0xbc8a64,0x876a58,0x6e6a5d,0x61544a];
      const grain=o=>{o.userData.scuttleCoat=-1;o.userData.faceKind=6;return o};
      for(let j=0;j<row.length-1;j++){
       const lo=row[j],hi=row[j+1],x=u=>blend(lo,hi,u);
       grain(sheet(H,timber[j],4,4,(u,v)=>at(x(u),0,v)));
       grain(sheet(H,j%2?0x927052:0x7e6251,4,4,(u,v)=>at(x(u),1,v)));
       for(const w of [0,1]){
        const c=w===0?copper[j]:[0x65706a,0x5c6b64,0x706e60,0x68716b,0x56645f,0x534b44][j];
        const o=sheet(H,c,4,4,(u,v)=>at(x(u),v,w));o.userData.scuttleCoat=1;o.userData.faceKind=14;
        if(j>0){
         const p=at(lo,.5,w);p[2]+=.007*(w===0?1:-1);
         const q=at(lo,.80,w);q[2]+=.007*(w===0?1:-1);
         bolt(H,brass,...p,.012);bolt(H,0x8d6745,...q,.011);
        }
       }
       if(j>0){
        const p=at(lo,0,.02),q=at(lo,0,.98);p[1]+=.004;q[1]+=.004;
        rail(H,0x64422e,p,q,.009,.011);
       }
      }
      for(const x of [x0-.026,x1+.012]){
       const inner=x<x0;
       for(const w of [0,1]){
        const q=at(x,0,w),p=at(x,1,w);
        q[2]+=.027*(w===0?-1:1);p[2]=q[2];
        grain(rail(H,inner?wood:steel,q,p,.089,.042));
       }
       for(const h of [0,1]){
        const p=at(x,h,0),q=at(x,h,1);p[1]+=.025*(h?1:-1);q[1]=p[1];
        grain(rail(H,inner?boards[2]:0x916344,p,q,.087,.047));
       }
      }
      // A lamp of the same kind as the existing bench fittings and a
      // folded copy of the desk chart, physically screwed to the reveal.
      // Keep them off the clear centre bundle and the entire boat exterior.
      const xv=1.72,zv=.400,yl=cy-.041;
      rail(H,0x615548,[xv,yl+.182,zv-.079],[xv,yl+.182,zv],.026,.031);
      pendant(H,xv,yl+.018,zv,.075,.177);
      ring2(H,brass,xv,yl+.015,zv+.034,.067,.006,18);
      for(const d of [-.050,.050]){
       rail(H,brass,[xv+d,yl-.04,zv+.065],[xv+d,yl+.076,zv+.056],.010,.010);
       bolt(H,0x5f4033,xv+d,yl-.060,zv+.029,.014);
      }
      const shelf=anchor(H,1.58,a+.043,.859,-Math.PI/2,0,.16);
      grain(box(shelf,0x975e3a,0,-.03,0,.257,.045,.165));
      box(shelf,trim,0,-.041,-.073,.271,.044,.029);
      box(shelf,cream,.011,.001,0,.177,.011,.124,0,0,-.085);
      box(shelf,0xd2a571,.018,.008,-.017,.165,.007,.096,0,0,.087);
      for(let i=0;i<6;i++){
       const x=-.050+i*.022;
       box(shelf,i%3?0x567978:0x8d5041,x,.013,-.024+(i%3)*.023,.023,.003,.005,0,0,(i%2?.39:-.38));
      }
      tube(shelf,brass,[.095,.019,-.038],[.117,.028,.047],.008,.008,9);
      bolt(H,brass,1.62,a+.025,.952,.017);
    }
    box(H,slate,.846*s,.75,1.995,.628,1.5,.103);
    box(H,trim,1.064*s,.059,.69,.084,.113,2.62);
    box(H,trim,1.074*s,.46,.69,.089,.048,2.62);
    box(H,brass,1.027*s,.493,.69,.022,.017,2.62);
    for(let i=0;i<16;i++)box(H,boards[i%5],1.091*s,.234,-.54+i*.162,.064,.397,.157);
    for(let z of [-.56,.247,1.069,1.919]){
      box(H,trim,s*1.055,.715,z,.097,1.423,.097);
      rail(H,wood,[s*1.04,1.02,z],[s*.71,1.383,z],.084,.092);
      box(H,brass,s*1.055,.516,z,.108,.057,.108);
      bolt(H,brass,s*.777,1.321,z+.054,.019)
    }
    box(H,trim,.527*s,.572,1.932,.111,1.151,.144);
    box(H,brass,.527*s,.097,1.932,.123,.041,.161);
    // Narrow section between the room and the sliders, with a short recessed throat.
    box(H,0x648079,.568*s,.496,2.676,.071,1.027,1.433);
    box(H,trim,.568*s,.496,3.491,.071,1.027,.242);
    box(H,trim,.525*s,.051,2.674,.032,.102,1.381);
    box(H,trim,.532*s,.289,2.674,.052,.042,1.4);
    for(let j=0;j<8;j++)box(H,boards[j%5],.562*s,.156,2.044+j*.179,.089,.257,.172);
    for(let z of [2.326,2.966]){
      box(H,wood,.523*s,.527,z,.044,.953,.073);
      box(H,brass,.484*s,.722,z,.088,.028,.092);
      pendant(H,.461*s,.803,z,.049,.117)
    }
  }
  for(let z of [-.56,.247,1.069,1.919]){
    box(H,trim,0,1.4,z,2.21,.123,.102);box(H,0x8c583b,0,1.367,z,2.214,.034,.112);
    for(let s of [-1,1])box(H,brass,s*.148,1.409,z,.024,.136,.119)
  }
  box(H,wood,0,1.232,1.963,1.35,.489,.101);
  box(H,trim,0,1.013,2.798,1.12,.063,1.64);
  for(let i=0;i<12;i++)box(H,boards[i%5],0,.979,2.031+i*.141,1.077,.021,.136);
  for(let z of [1.97,2.327,2.966,3.363])box(H,trim,0,.951,z,1.08,.051,.064);
  // Upper cross beam, floor threshold, brass studwork and paired wall lamps.
  box(H,trim,0,.951,1.925,1.195,.088,.134);
  box(H,brass,0,.891,1.912,1.015,.019,.166);
  for(let j=-4;j<=4;j++)bolt(H,bright,j*.113,.948,1.851,.017);
  box(H,brass,0,.013,1.997,1.045,.017,.054);
  // Rear door with round teal glass, panelwork, lock, hose and pressure gauge.
  box(H,0xb69564,0,.77,-.604,2.196,1.446,.034);
  for(let s of [-1,1]){
    box(H,0x54382b,s*.341,.592,-.56,.091,1.186,.11);
    box(H,brass,s*.301,.592,-.499,.018,1.19,.023);
    for(let j=0;j<4;j++)box(H,boards[j%5],s*(.479+j*.165),.289,-.54,.152,.525,.054);
    box(H,wood,s*.746,.556,-.514,.681,.058,.065);
  }
  box(H,trim,0,1.188,-.563,.844,.105,.123);
  box(H,brass,0,1.226,-.504,.779,.016,.026);
  box(H,0x364747,0,.595,-.539,.595,1.135,.041);
  for(let j=0;j<7;j++)box(H,j%2?0x496865:0x405958,(j-3)*.08,.581,-.509,.077,1.089,.019);
  for(let y of [.112,.513,1.067])box(H,slate,0,y,-.479,.555,.051,.053);
  for(let x of [-.236,.236])box(H,slate,x,.583,-.479,.048,1.04,.052);
  tube(H,blue,[0,.807,-.501],[0,.807,-.466],.184,.184,32);
  tube(H,0x83a8a2,[0,.807,-.47],[0,.807,-.458],.165,.165,32);
  ring2(H,steel,0,.807,-.458,.185,.027,32);ring2(H,brass,0,.807,-.43,.174,.017,32);
  for(let i=0;i<8;i++)bolt(H,bright,.184*cos(i*pi/4),.807+.184*sin(i*pi/4),-.413,.012);
  box(H,wood,0,.807,-.444,.017,.33,.023);box(H,wood,0,.807,-.444,.33,.017,.023);
  box(H,brass,.201,.477,-.441,.053,.156,.022);ell(H,bright,.201,.509,-.412,.033,.032,.045,10,6);
  for(const y of [.233,.931])box(H,0x372c27,-.237,y,-.433,.153,.047,.027);
  // A pot stove and stovepipe on the port side, flanked by a wood basket.
  const st=anchor(H,-.754,0,-.202);
  box(st,slate,0,.024,0,.557,.05,.599);
  disc(st,0x433531,0,.324,0,.196,.445,.218,14);
  for(const y of [.103,.157,.518,.579])disc(st,y===.157?brass:steel,0,y,0,.233,.037,.229,14);
  box(st,ink,0,.317,.204,.314,.244,.058);
  box(st,0xe86d33,0,.317,.238,.26,.191,.028);
  for(let j=0;j<5;j++){
    box(st,0xffb354,-.092+j*.046,.294,.254,.038,.103+(j%3)*.033,.005);
    box(st,steel,-.121+.061*j,.323,.261,.013,.218,.014)
  }
  for(let s of [-1,1])for(let d of [-1,1])box(st,ink,s*.129,.082,d*.121,.039,.075,.044);
  conduit(st,slate,[[0,.589,-.094],[0,.949,-.094],[-.132,1.094,-.094],[-.132,1.461,-.094]],.071);
  for(const y of [.66,.902])disc(st,brass,0,y,-.094,.078,.021,.078,12);
  // Desk and shelving at starboard, with book spines, brass gauge, blue jug and folded chart.
  const desk=anchor(H,.741,0,-.187);
  box(desk,wood,0,.386,0,.619,.07,.433);box(desk,boards[4],0,.427,0,.663,.035,.451);
  for(let x of [-.245,.245])for(let z of [-.155,.155])box(desk,trim,x,.193,z,.065,.387,.065);
  box(desk,boards[2],0,.307,.175,.471,.093,.058);bolt(desk,brass,0,.307,.205,.025);
  box(desk,cream,-.083,.452,.083,.303,.009,.157,0,0,.147);
  for(let z of [.04,.062,.118])box(desk,wood,-.06,.458,z,.159,.003,.005,0,0,.147);
  disc(desk,patina,.185,.54,-.071,.068,.177,.079,12);
  disc(desk,bright,.185,.631,-.071,.077,.014,.079,12);
  disc(desk,slate,.185,.64,-.071,.058,.006,.063,12);
  for(let y of [.729,1.01])box(desk,trim,0,y,-.271,.609,.042,.179);
  for(let i=0;i<9;i++){
    const x=-.243+.063*i,h=.139+.023*(i%4);
    box(desk,[rust,0x44595a,0xa0693e,0x576140,0x5e3027][i%5],x,.75+h/2,-.26,.057,h,.12);
    box(desk,bright,x,.786,-.198,.043,.011,.007)
  }
  ring2(H,brass,.762,1.176,-.51,.12,.021);
  tube(H,cream,[.762,1.176,-.531],[.762,1.176,-.509],.106,.106,20);
  tube(H,0x623129,[.762,1.176,-.497],[.799,1.231,-.497],.007,.006,6);
  for(const s of [-1,1]){
    box(H,wood,.964*s,.188,.835,.292,.329,.961);
    box(H,s>0?0x8e3d32:0x536e58,.943*s,.378,.835,.332,.078,.979);
    for(let j=0;j<3;j++){
      box(H,boards[2-j],.799*s,.21,.519+.314*j,.046,.178,.283);
      bolt(H,brass,.779*s,.219,.519+.314*j,.022);
    }
    rail(H,brass,[s*1.021,.98,.506],[s*.935,.98,.506],.021);
    pendant(H,s*.931,.833,.506,.076,.189);
    box(H,wood,s*1.073,.888,1.457,.068,.42,.51);
    box(H,cream,s*1.033,.888,1.457,.018,.347,.446);
    for(let j=0;j<6;j++)box(H,j%2?slate:sage,s*1.021,.798+.038*j,1.456,.011,.012,.207+.052*(j%3));
  }
  tube(H,brass,[0,1.309,.247],[0,1.229,.247],.009,.009,7);
  pendant(H,0,1.144,.247,.117,.187);


  // The lips lie on an arc concentric with the old cheek pins.  They never
  // become a horizontal deck. The mouth itself is the entrance.
  const rim=start('11 · Brow and uneven upper guards');
  const brow=(x,f)=>[x,3.162-.110*x*x+.215*f,3.782-.238*x*x-.142*f];
  for(let i=0;i<12;i++){
    const a=-1.476+i*.246;
    sheet(rim,[0x754538,0x7e4939,0x88624d,0x634740][i%4],3,3,(u,v)=>brow(a+.247*u,v));
    trace(tube(rim,steel,brow(a,0),brow(a+.247,0),.033,.032,8),'smile');
    bolt(rim,0x453831,...brow(a+.105,.455),.033)
  }
  for(const [x,len,w,lean] of [[-.693,.228,.122,-.025],[-.457,.169,.122,.016],[-.247,.122,.087,.034],[-.067,.165,.096,-.017],[.116,.129,.085,-.02],[.37,.172,.118,.024],[.665,.239,.155,.055]]){
    const [,y,z]=brow(x,0),A=[x,y+.024,z+.021],B=[x+lean,y-len,z+.046];
    const tooth=anchor(rim,x,y,z,.041*x,-.033);
    sheet(tooth,0x9b7154,3,3,(u,v)=>[(u-.5)*w*(1-.44*v)+v*lean,.033-v*(len+.03),.047+.034*v],true);
    for(const s of [-1,1])rail(tooth,s>0?0x5c4940:steel,[s*w*.46,.028,.047],[s*w*.249+lean,-len,.075],.023,.041);
    box(tooth,0x59433b,lean,-len,.061,w*.68,.023,.049);
    bolt(tooth,brass,0,.005,.072,.023);
  }
  const inset=start('12 · Fixed sill and recessed stair well');
  // Fixed, narrow threshold. The stair axle rides below the floor, not on top.
  box(inset,steel,0,1.992,3.418,1.055,.047,.103);
  box(inset,wood,0,2.031,3.417,1.049,.037,.102);
  for(let k=0;k<8;k++)bolt(inset,brass,(k-3.5)*.135,2.036,3.472,.015);
  for(const s of [-1,1]){
    const cheek=start('cheek.'+s);
    // Recessed wood counter-cheeks follow the contour of the original prow.
    for(let k=0;k<6;k++){
      const q=(k+.5)/6,x=.589+.892*q,z=3.646-.237*x*x;
      const b=anchor(cheek,s*x,2.623,z,s*x*.407);
      box(b,[0x8a5138,0x755033,0xae7348,0x6e4336][k%4],0,0,0,.169,.877-.199*q,.081);
      for(const sign of [-1,1])box(b,0x3b302e,sign*.081,0,.043,.013,.848-.203*q,.021);
      for(const y of [.22,-.083])bolt(b,0x604b3e,0,y,.055,.022);
    }
    // Curved throat surround with a dark side recess, no extra door leaves.
    box(cheek,0x352a29,s*.543,2.565,3.544,.047,.901,.226);
    box(cheek,steel,s*.561,2.961,3.605,.087,.179,.128);
    box(cheek,0x4b3b32,s*.573,2.203,3.468,.079,.386,.336);
    box(inset,steel,s*.52,1.876,2.738,.053,.091,1.211);
    box(inset,brass,s*.551,1.875,2.738,.018,.029,1.184);
    for(let z of [2.177,2.861,3.261])box(inset,steel,s*.556,1.929,z,.093,.166,.075);
    for(let x of [1.446,1.647])tube(cheek,steel,[s*x,rootY,rootZ],[s*(x+.188),rootY,rootZ],.19,.184,13);
    const flange=anchor(cheek,s*1.488,2.538,2.824,s*.37);
    tube(flange,steel,[0,0,-.427],[0,0,.205],.236,.242,16);
    tube(flange,0x80624e,[0,0,.20],[0,0,.248],.194,.177,16);
    tube(flange,ink,[0,0,.244],[0,0,.262],.12,.115,12);
    for(let i=0;i<7;i++)bolt(flange,brass,.187*cos(i*tau/7),.187*sin(i*tau/7),.242,.025)
  }
  const jawPart=start('jaw');
  // Same trunnion, rolled lower rim bows ahead of the seven intact guards.
  // Thick cheek lips wrap around the bearing, not through a tooth.
  const jawCurve=(u,k,d=0)=>[2.045*sin(u*half),2.506+.074*sin(u*half)**2-.242*k,rootZ+(1.716-.028*k+d)*cos(u*half)];
  for(let j=0;j<22;j++){
    const a=j/11-1,b=(j+1)/11-1;
    for(const k of [0,1]){
      const A=jawCurve(a,k),B=jawCurve(b,k);
      const color=[0x67504a,0x765345,0x694738,0x615050,0x774a3c][(j+3*k)%5];
      tube(jawPart,color,A,B,.124-k*.013,.124-k*.013,12);
      tube(jawPart,j%3?0x473735:0x715b49,A,lerp(A,B,.097),.131-k*.014,.131-k*.014,12);
      const pin=jawCurve((a+b)*.5,k,.124);
      if(j%3===1||!k)bolt(jawPart,j%4?0x5f4e43:brass,...pin,.027);
      // Individually seated scrapes cross the older dark upper seam.
      for(let i=0;i<3;i++){
        const q=.134+.259*i,h=.015+.047*sin(j*1.32+i);
        const p=f=>{const v=lerp(A,B,f),x=lerp(jawCurve(a,k,.126-k*.013),jawCurve(b,k,.126-k*.013),f);x[1]+=h;return x};
        tube(jawPart,i%2?0x3a3131:0x90614b,p(q),p(q+.124),.006,.004,5);
      }
    }
    sheet(jawPart,0x3a2e2c,2,2,(u,v)=>jawCurve(blend(a,b,u),v,-.035));
  }
  for(const s of [-1,1]){
    const a=[s*2.045,rootY,rootZ];
    tube(jawPart,steel,[s*1.839,rootY,rootZ],[s*2.101,rootY,rootZ],.136,.122,13);
    tube(jawPart,brass,[s*2.096,rootY,rootZ],[s*2.131,rootY,rootZ],.106,.103,13);
    tube(jawPart,steel,a,jawCurve(s*.745,.51),.123,.097,10);
  }
  // Curved apron travels with the jaw; a nested lower keel encloses the
  // stowed stair and closes the line of sight underneath as the lip drops.
  const cradle=start('13 · Recessed throat lining');
  const lipSkin=(u,v,d=0)=>{
    const ang=.116+.599*v,lat=u*(1-.112*v);
    const R=1.709+.056*v+d;
    return [2.065*sin(lat*half),rootY-R*sin(ang)*cos(lat*half)-.026,rootZ+R*cos(ang)*cos(lat*half)];
  };
  for(let j=0;j<16;j++){
    const a=j/8-1,b=(j+1)/8-1;
    sheet(jawPart,[0x553b36,0x614439,0x735142,0x765040,0x5e433b][j%5],4,5,(u,v)=>lipSkin(blend(a,b,u),v)).userData.faceKind=2;
    for(let k=0;k<4;k++){
      tube(jawPart,0x493534,lipSkin(a,k/4,.005),lipSkin(a,(k+1)/4,.005),.019,.017,6);
      tube(jawPart,0x493534,lipSkin(blend(a,b,k/4),.981,.005),lipSkin(blend(a,b,(k+1)/4),.981,.005),.023,.021,6);
    }
    for(let f of [.335,.84])bolt(jawPart,j%3?0x9b6847:0x5c423b,...lipSkin(a+.032,f,.012),.022);
  }
  box(cradle,0x302526,0,1.504,2.523,1.241,.079,1.035);
  box(cradle,0x29262a,0,1.723,1.984,1.219,.474,.049);
  for(const s of [-1,1]){
    box(cradle,0x463330,s*.635,1.725,2.531,.042,.462,1.105);
    sheet(cradle,0x453732,7,6,(u,v)=>[s*(.641+u*.895),1.567+.735*v+.267*u,3.083-.687*u]);
    for(let i=0;i<5;i++){
      const x=.678+i*.18,z=3.13-.146*i;
      tube(cradle,steel,[s*x,1.613+.053*i,z],[s*x,2.33+.055*i,z],.022,.022,6)
    }
  }


  // Only a hinge travels toward the lip. There is no deployable platform.
  const slide=start('rolling-carriage');
  tube(slide,steel,[-.574,0,0],[.574,0,0],.033,.033,12);
  for(const s of [-1,1]){
    box(slide,steel,s*.532,-.018,-.049,.079,.079,.152);
    tube(slide,brass,[s*.45,0,0],[s*.565,0,0],.064,.064,12);
    bolt(slide,0x4a3830,s*.582,0,0,.041);
  }


  // Nested flights nest side by side in section. Every tread also has a
  // pitch-compensating hinge so that it stays horizontal while the frame drops.
  for(let k=0;k<3;k++){
    const a=start('ramp.'+k),w=.451-.0385*k;
    for(const s of [-1,1]){
      box(a,k%2?brass:steel,s*w,0,leafLength*.5,.035,.058,leafLength);
      box(a,k%2?steel:brass,s*w,0,leafLength-.05,.043,.078,.042);
      if(k===0)tube(a,steel,[s*w,0,.548],[s*.589,0,.548],.045,.045);
    }
    for(let j=0;j<(k===2?4:3);j++){
      const t=start('tread.'+k+'.'+j);
      box(t,k%2?0x94603b:0x785036,0,.021,0,2*w-.024,.039,.164);
      box(t,bright,0,.039,.069,w*2-.061,.011,.018);
      tube(t,steel,[-w-.01,0,0],[w+.01,0,0],.017,.017,7);
      for(let s of [-1,1])bolt(t,brass,(w-.047)*s,.042,-.044,.015);
    }
  }
  // Each rigid wing segment lives on a pin. The V2 copper fans remain
  // independently animated trim surfaces. Root and outer spar never scale.
  const armLength=1.18;
  for(const s of [-1,1]){
    const bearing=start('ribs.'+s);
    tube(bearing,steel,[s*2.13,4.449,-.21],[s*3.512,4.448,-.21],.18,.122);
    tube(bearing,steel,[s*2.32,3.901,.57],[s*3.492,4.448,.422],.097,.063);
    tube(bearing,brass,[s*3.488,4.448,-1.174],[s*3.488,4.448,.57],.117,.117,12);
    tube(bearing,steel,[s*2.299,3.492,.642],[s*3.445,3.492,.642],.082,.071);
    buildTidefan({start,tube,sheet,ell,bolt,s,armLength,steel,wood,brass,trim,patina});
    // An independent, high aft plane; the pivot axle is captured between brass collars.
    const tail=start('tail.'+s);
    tube(bearing,steel,[s*1.878,5.654,-1.664],[s*3.488,6.166,-1.951],.144,.112);
    tube(bearing,steel,[s*2.122,6.457,-1.611],[s*3.488,6.166,-1.659],.092,.076);
    tube(bearing,brass,[s*3.488,6.166,-2.618],[s*3.488,6.166,-1.41],.086,.086,12);
    tube(bearing,steel,[s*2.005,5.432,-2.49],[s*3.457,5.47,-2.563],.081,.068);
    for(const [y,z,len] of [[4.448,-1.173,1.742],[6.166,-2.614,1.196]]){
      for(const d of [.082,len-.103]){
        tube(bearing,steel,[s*3.488,y,z+d-.054],[s*3.488,y,z+d+.054],.149,.149,12);
        tube(bearing,brass,[s*3.488,y,z+d-.021],[s*3.488,y,z+d+.021],.152,.152,12);
      }
      // A pin in a quadrant track with a shoe at each travel limit.
      const path=a=>[s*(3.488+.259*cos(a)),y+.259*sin(a),z-.061];
      for(let i=0;i<14;i++)tube(bearing,steel,path(-.25+1.823*i/14),path(-.25+1.823*(i+1)/14),.022,.022,6);
      for(let a of [-.25,1.573])ell(bearing,brass,...path(a),.046,.049,.047,10,6);
    }
    // Former auxiliary fabric removed. Keep its pinned short actuator clevis;
    // the separate copper water vanes and stern fan still use their pivots.
    tube(tail,steel,[0,0,-.436],[s*.779,0,-.521],.070,.061,10);
    tube(tail,trim,[s*.07,.103,.102],[s*.779,0,-.521],.048,.046,9);
    ell(tail,brass,s*.779,0,-.521,.077,.077,.067,10,6);
    for(const [u,v] of [[.14,.31],[.59,.67]]) tube(tail,brass,[s*u,0,-.463],[s*v,0,-.50],.071,.072,8);
    for(const [mesh,z] of [[tail,-.615],[model.children.find(o=>o.name==='wing.'+s+'.0'),-1.234]]){
      tube(mesh,steel,[s*.257,0,z],[s*.257,0,z+.254],.037,.037);
      ell(mesh,brass,s*.257,0,z,.038,.038,.035,10,6);
    }
  }
  // Telescopic links are scaled only longitudinally in their own barrels.
  const link=start('link.unit');
  tube(link,steel,[0,0,0],[0,.55,0],.052,.052,8);
  tube(link,gray,[0,.361,0],[0,.974,0],.034,.034,8);
  tube(link,brass,[0,.521,0],[0,.571,0],.067,.067,8);
  ell(link,brass,0,.016,0,.071,.049,.071,8,5);
  ell(link,brass,0,.979,0,.056,.032,.056,8,5);
  const capPart=start('ramp-shoe');
  box(capPart,steel,0,.033,0,.116,.066,.144);
  box(capPart,brass,0,.055,0,.096,.021,.126);

  fitLoggia(model.children.find(o=>o.name==='cabin.4'),homes[3],{anchor,box,tube,ell});
  // Bake transforms to retain a small, portable scene graph and per-plate hues.
  model.updateMatrixWorld(true);
  // Read the actual centre of each terminal disc in the same frame as the
  // baked plates. No extra triangles, nested transforms or animation nodes.
  const exhaust=fluePorts.map(({a,y})=>({p:V(0,y,0).applyMatrix4(a.matrixWorld),
    d:V(0,1,0).transformDirection(a.matrixWorld)}));
  // A small tileable, entirely procedural material atlas. The red channel
  // carries value, green corrosion/tannin, blue rubbed edges. The left half is
  // cold sheet iron and the right is longitudinal hardwood. All coordinates
  // are baked before reparenting so stains never swim as the jaw or limbs move.
  const TEX=384,WEAR=new Uint8Array(TEX*TEX*8);
  {
    const hash=(x,y,h)=>{
      let v=Math.imul(x+319,16807)^Math.imul(y+1721,1535321)^Math.imul(h+29,1597334677);
      v=Math.imul(v^(v>>>16),2246822519);v=Math.imul(v^(v>>>13),3266489917);
      return ((v^(v>>>16))>>>0)/4294967296;
    };
    const noise=(u,v,b,h=b,k=b)=>{
      const x=u*b,y=v*h,fx=Math.floor(x),fy=Math.floor(y),X=(fx%b+b)%b,Y=(fy%h+h)%h;
      const a=x-fx,c=y-fy,A=a*a*(3-2*a),B=c*c*(3-2*c);
      return blend(blend(hash(X,Y,k),hash((X+1)%b,Y,k),A),blend(hash(X,(Y+1)%h,k),hash((X+1)%b,(Y+1)%h,k),A),B);
    };
    const write=(j,R,G,B)=>{
      WEAR[j++]=Math.round(clamp(R)*255);WEAR[j++]=Math.round(clamp(G)*255);WEAR[j++]=Math.round(clamp(B)*255);WEAR[j]=255;
    };
    for(let y=0;y<TEX;y++)for(let x=0;x<TEX;x++){
      const u=x/TEX,v=y/TEX,j=(y*TEX*2+x)*4;
      const dust=hash(x,y,21),minor=noise(u,v,96),scratch=noise(u,v,189,103),large=noise(u,v,5,6,33),
        clump=.18*large+.24*noise(u,v,9,8,2)+.23*noise(u,v,19,21,14)+.165*noise(u,v,39,47,18)+.105*minor+.08*scratch;
      const line=noise(u+.006*(large-.5),v,85,6,19),line2=noise(u,v,224,5,77);
      const scar=clamp((.43-Math.abs(clump-.46)*22)*1.3);
      const pits=clamp((.393-clump-.093*(dust-.5))*11);
      const runoff=clamp((line-.664)*4.65)*(.13+.91*noise(u,v,55,4,17));
      const q=clamp(1.133*pits+.74*runoff+clamp((.26-scratch)*6)*clamp((.578-clump)*6));
      const dry=clamp((dust-.923)*23)*clamp((.66-clump)*3.3);
      write(j,.535+.49*(clump-.49)+.223*(dust-.5)+.23*(minor-.5)+.224*(line2-.5)-.206*runoff-.142*pits,
        q*(.76+.23*dust),.43*scar+.36*dry+.16*clamp(5*(.219-line2)));
      const warp=u+.0115*(noise(u,v,5,4,39)-.5)+.0067*(noise(u,v,11,9,8)-.5)+.002*(minor-.5);
      const growth=noise(warp,v,96,5,27),grain=noise(warp,v,219,11,31),wave=.5+.5*sin(tau*warp*39+4*noise(warp,v,37,4,11));
      const split=clamp((.198-grain)*9)*(.42+.58*growth);
      const worn=clamp((.386-.79*clump-.13*wave)*16+.02);
      write(j+TEX*4,.531+.492*(growth-.5)+.221*(wave-.5)+.257*(grain-.5)+.176*(dust-.5)-.314*split,
        .29*split+.094*(1-grain),worn*.62+clamp((grain-.845)*7)*.255);
    }
  }
  const coat=new T.DataTexture(WEAR,TEX*2,TEX,T.RGBAFormat);
  coat.minFilter=T.LinearMipmapLinearFilter;coat.magFilter=T.LinearFilter;coat.generateMipmaps=true;
  coat.wrapT=T.RepeatWrapping;coat.needsUpdate=true;
  const texturePart=(name,o)=>{
    if(o.userData.scuttleCoat!==undefined)return o.userData.scuttleCoat;
    if(o.userData.cloth)return .29;
    const c=o.material.color.getHex();
    if(name.startsWith('10 ·')||[coal,ink,light,blue,bright,brass].includes(c))return 0;
    if(name.startsWith('cheek.')&&o.geometry.type==='BoxGeometry'||name.startsWith('tread.')&&c!==steel||
       [wood,trim,0x7a4b38,0x9b623b,0xae7348,0x8a5138,0x785036,0x93603d,0x95674d,0x70503b].includes(c))return -1;
    if(name.startsWith('cabin.')||name.startsWith('wing.')||name.startsWith('tail.'))return .33;
    return 1;
  };
    const partCoord=V(),stackCoord=V();
  // Original primitive local coordinates are still available here, prior to
  // the old bake. Each beam gets grain on its own long axis. Plates with
  // real pins get the UV of those pins; no exterior screen projection.
  const surfaceID=(name,o,a)=>{
    const g=o.geometry,c=o.material.color.getHex(),type=g.type,tag=o.userData.faceKind;
    if(tag!==undefined)return tag;
    if(name.startsWith('10 ·')||[ink,coal,light,blue,bright].includes(c))return -1;
    if(o.userData.cloth)return 10;
    if(name.startsWith('05 ·')&&o.parent.userData.rise&&type==='CylinderGeometry'&&o.scale.x>.08)return 4;
    if(c===patina)return 15;
    if(c===brass||type==='OctahedronGeometry')return 11;
    if(c===steel||c===gray)return 5;
    if(name==='jaw')return 13;
    if(a<0||[wood,trim].includes(c))return 6;
    if(name.startsWith('cabin.')){
       if(c===bone||o.userData.waterline||o.userData.grid)return 7;
       if(type==='BoxGeometry'&&o.scale.y>=.31)return 7;
       return 12;
    }
    if(name.startsWith('wing.')||name.startsWith('tail.'))return o.userData.grid?8:5;
    if(name.startsWith('01 ·')||name.startsWith('11 ·')||name.startsWith('04 ·'))return 14;
    return 0;
  };
  function coatCoordinates(W,k,o,i,x,n,name){
     if(o.userData.optical){
       const p=o.geometry.attributes.position
       W.push(p.getX(i),-p.getZ(i),-1,0);return
     }
     if(k<0){W.push(0,0,0,4);return}
     const local=partCoord.fromBufferAttribute(o.geometry.attributes.position,i);
     const tile=o.userData.grid,box=o.geometry.type==='BoxGeometry',tube=o.geometry.type==='CylinderGeometry';
     let u=x.x*.793+x.z*.596+.094,v=x.y*.761-.042*x.z+.391,d=4;
     if(name==='jaw')d=2.451+(x.y-2.451)*cos(.351)+(x.z-2.449)*sin(.351)-3.151;
     else if(name.startsWith('01 ·')||name.startsWith('11 ·')||name.startsWith('04 ·')||name.startsWith('cheek.'))d=x.y-3.231;
     if(k===4){
        stackCoord.copy(local).applyMatrix4(o.matrix);
        u=o.geometry.attributes.uv.getX(i)*.999+.00045;v=clamp(stackCoord.y/o.parent.userData.rise)*.999+.00045;
     }else if(tile&&[1,2,8,9,10].includes(k)){
        u=(i%(tile[0]+1))/tile[0]*.999+.00045;
        v=Math.floor(i/(tile[0]+1))/tile[1]*.999+.00045;
     }else if(box&&k===3){u=.5+.999*local.x;v=.5+.999*local.y}
     else if(k===6){
        const X=local.x*o.scale.x,Y=local.y*o.scale.y,Z=local.z*o.scale.z;
        if(tube){u=o.geometry.attributes.uv.getX(i)*.577;v=Y*.69}
        else if(o.scale.x>o.scale.y&&o.scale.x>o.scale.z){u=Y*1.77+Z*1.51;v=X*.72}
        else if(o.scale.z>o.scale.y){u=X*1.72+Y*1.45;v=Z*.77}
        else {u=X*1.82+Z*1.63;v=Y*.793}
        u+=.021+o.position.z*3.744+o.position.x*1.523;v+=o.position.y*.93+.179;
     }else if(box&&k===7){
        const a=o.geometry.attributes.uv;
        u=.00045+a.getX(i)*.999;v=.00045+a.getY(i)*.999;
     }else if(tube&&k!==13){
        const a=o.geometry.attributes.uv;
        u=a.getX(i)*Math.max(.41,6.28*o.scale.x)+o.position.x*.51;
        v=local.y*o.scale.y*.66+o.position.y*.83;
     }else if(k===13){u=x.x*.634+x.z*.317;v=x.y*.817-.076*x.z}
     else if(Math.abs(n.y)>.8){
        u=x.x*.743+.077*x.z;v=x.z*.918+x.x*.087;
     }
     W.push(u,v,k+1,d);
  }

  const patinaB=skinFinish(T,WEAR);
  // The sight cut is strictly per rig. Borrow the existing view-space
  // position and leave shadow maps and the outside skin untouched.
  const portal52=new T.Vector4(landing52.dx+(landing52.reveal-landing52.x)*landing52.scale,landing52.dy,landing52.dz,landing52.scale);
  const window52={pose:{value:new T.Matrix4()},bound:{value:new T.Vector4(0,0,0,0)}};
  const coatProgram=shader=>{
    shader.uniforms.glass52Pose=window52.pose;
    shader.uniforms.gallery52={value:portal52};
    shader.uniforms.glass52Bound=window52.bound;
    shader.uniforms.patinaTex={value:coat};
    shader.vertexShader='attribute vec3 patina; varying vec3 vPatina;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPatina=patina;');
    shader.fragmentShader='uniform mat4 glass52Pose; uniform vec4 glass52Bound, gallery52; uniform sampler2D patinaTex; varying vec3 vPatina;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(glass52Bound.w!=0.&&vSurface.w>98.)discard;
      if(glass52Bound.w!=0.){
        vec3 bay52=(glass52Pose*vec4(-vViewPosition,1.)).xyz;
        if(glass52Bound.w>.5){
          if(bay52.x>glass52Bound.x&&bay52.x<glass52Bound.y&&bay52.z<glass52Bound.z)discard;
        }else if(bay52.x<gallery52.x){
          // Seen back through the threshold, even the far-side dining
          // windows look outdoors. Keep the real wall beyond the jambs.
          vec3 o52=glass52Pose[3].xyz;
          float a52=(o52.x-gallery52.x)/max(.0001,o52.x-bay52.x);
          vec2 gate52=(mix(o52.yz,bay52.yz,a52)-gallery52.yz)/gallery52.w;
          if(abs(gate52.y)<.791&&gate52.x>.049&&gate52.x<2.711)discard;
        }
      }
      vec2 rub=fract(vPatina.xy);
      vec3 f=texture2D(patinaTex,vec2(.001+.498*rub.x+(vPatina.z < 0.0 ? 0.5 : 0.0),rub.y)).rgb;
      vec3 wear=diffuseColor.rgb*(.32+1.31*f.r);
      vec3 oxide=vPatina.z < 0.0 ? vec3(.055,.023,.011):vec3(.176,.049,.018);
      vec3 fleck=vPatina.z < 0.0 ? vec3(.52,.31,.123):vec3(.35,.291,.24);
      wear=mix(wear,oxide*(.44+f.r),f.g*.88);
      wear=mix(wear,fleck,f.b*.54);
      diffuseColor.rgb=mix(diffuseColor.rgb,wear,abs(vPatina.z));
    `);
    patinaB.hook(shader)
    // Optical glass uses its own local coordinates and the current
    // view reflection. No extra emissive lamp or animated face.
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`
     if(vSurface.z<-.5){
       vec2 rim52=vSurface.xy;
       float r52=length(rim52);
       vec3 refl52=reflect(-normalize(vViewPosition),normal);
       float sky52=smoothstep(.13,.89,refl52.y+.21*rim52.y);
       float glint52=pow(max(0.,dot(refl52,normalize(vec3(-.35,.58,.73)))),43.);
       vec3 glass52=mix(vec3(.006,.015,.022),vec3(.07,.186,.20),sky52);
       glass52+=vec3(.102,.061,.024)*smoothstep(.63,.92,r52);
       glass52+=vec3(.46,.54,.54)*glint52;
       diffuseColor.rgb=glass52*(1.-.86*smoothstep(.86,.98,r52));
       roughnessFactor=.19;metalnessFactor=.21;
     }
     #include <lights_physical_fragment>`)

  };


  const finish=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.799,metalness:.088,side:T.DoubleSide});
  finish.onBeforeCompile=coatProgram;finish.customProgramCacheKey=()=>"windwalking-oxidation-port-c52";
  finish.name='Weathered plate, brick and plaster';
  // Both the hull and its vestibule sample this rig's private uniforms.
  // Only the original finish owns them; its clone must not release them twice.
  finish.addEventListener('dispose',()=>{coat.dispose();patinaB.dispose()});
  const p=V(),n=V(),N=new T.Matrix3();
  let triangles=0;
  for(const part of [...model.children]){
    const P=[],C=[],I=[],A=[],W=[],S=[],join=[],joinery={};
    part.traverse(o=>{
      if(!o.isMesh)return;
      const g=o.geometry, v=g.attributes.position, normal=g.attributes.normal, color=o.material.color, base=P.length/3;
      // Store the real contiguous ranges as we bake. The travelling
      // house can then separate individual windows and deck fittings
      // without guessing how many vertices an artist used in the frame.
      const tag=o.parent.userData.joinery;
      if(tag){
        const span=joinery[tag]??=[base,base];
        if(span[1]!==base)throw Error('Interrupted joint '+part.name+'/'+tag);
        span[1]=base+v.count;
      }
      const coatType=texturePart(part.name,o),kind=surfaceID(part.name,o,coatType);
      N.getNormalMatrix(o.matrixWorld);
      for(let j=0;j<v.count;j++){
        p.fromBufferAttribute(v,j).applyMatrix4(o.matrixWorld);
        n.fromBufferAttribute(normal,j).applyNormalMatrix(N);
        P.push(p.x,p.y,p.z); A.push(n.x,n.y,n.z);
        const mark=o.userData.waterline;if(mark)(probes[mark]??=[]).push([Math.fround(p.x),Math.fround(p.y),Math.fround(p.z)]);
        const flat=g.type==='BoxGeometry'&&abs(n.y)>.76;
        const u=flat?p.z*.723:p.x*.557+p.z*.297, vv=flat?p.x*.727:p.y*.523+.028*p.z;
        // Keep grain lengthwise on the interior threshold, cheek planks and treads.
        const grain=coatType<0&&flat;
        W.push(u+(grain?.31:.117),vv+.396,coatType);
        coatCoordinates(S,kind,o,j,p,n,part.name);
        if(o.userData.outerRail)S[S.length-1]=99; // dry fitting, room owns its close detail
        const z=o.userData.joinWash;
        if(z){
          const [gx,gy]=o.userData.grid;
          join.push(z,(j%(gx+1))/gx,Math.floor(j/(gx+1))/gy);
        }else join.push(0,0,0);
        const ao=(.83+.15*Math.min(1,p.y/8)+.051*n.y)*(o.userData.selvage?.[j]??1);
        C.push(color.r*ao,color.g*ao,color.b*ao);
      }
      if(g.index)for(const id of g.index.array)I.push(id+base);else for(let j=0;j<v.count;j++)I.push(j+base);
    });
    const geometry=new T.BufferGeometry();
    for(const [key,data] of [['position',P],['normal',A],['color',C]])geometry.setAttribute(key,new T.Float32BufferAttribute(data,3));
    geometry.setAttribute('joinWash',new T.Float32BufferAttribute(join,3));geometry.setAttribute('patina',new T.Float32BufferAttribute(W,3));geometry.setAttribute('surf',new T.Float32BufferAttribute(S,4));geometry.wear=WEAR;geometry.setIndex(I);geometry.computeBoundingBox();geometry.computeBoundingSphere();triangles+=I.length/3;
    if(joinery.front)geometry.userData.joinery=joinery;
    const o=new T.Mesh(geometry,finish);o.name=part.name;
    model.remove(part);model.add(o);
  }
  for(const m of materials.values())m.dispose();
  for(const g of geometries.values())g.dispose();
  const map=new Map(model.children.map(c=>[c.name,c]));
  const take=k=>{const m=map.get(k);if(!m)throw Error('Missing '+k);return m;};
  const pivot=(m,p)=>{
    m.geometry.translate(-p.x,-p.y,-p.z);m.position.copy(p);return m;
  };
  const slot=(parent,name,point=V())=>{const n=new T.Group();n.name=name;parent.add(n);n.position.copy(point);return n;};
  // Remove just the hidden skin behind the front opening. The interior
  // floor, side cheeks and beam hall form a walkable vestibule.
  const nose=take('01 · Plated keel and prow').geometry;
  {
    const p=nose.attributes.position,a=nose.index.array,out=[];
    for(let j=0;j<a.length;j+=3){
      let xlo=Infinity,xhi=-Infinity,zlo=Infinity,zhi=-Infinity,ylo=Infinity,yhi=-Infinity;
      for(let i=0;i<3;i++){const q=a[j+i], x=p.getX(q),y=p.getY(q),z=p.getZ(q);
        xlo=min(xlo,x);xhi=max(xhi,x);zlo=min(zlo,z);zhi=max(zhi,z);ylo=min(ylo,y);yhi=max(yhi,y);}
      if(xlo<.634&&xhi>-.634&&zlo>1.962&&zhi<3.194&&yhi>1.487&&ylo<3.048)continue;
      out.push(a[j],a[j+1],a[j+2]);
    }
    triangles-=(a.length-out.length)/3;nose.setIndex(out);
    const before=nose.index.count;clipScuttleSkin(T,nose);triangles+=(nose.index.count-before)/3;
  }
  const linkProto=take('link.unit'),padProto=take('ramp-shoe');
  model.remove(linkProto,padProto);
  const links=[];
  function makeLink(parent,key,xz=1){
    const m=linkProto.clone();parent.add(m);m.name=key;
    const item={m,a:V(),b:V(),axis:V(),key,
     update(A,B){this.a.copy(A);this.b.copy(B);this.axis.subVectors(B,A);this.length=this.axis.length();
       m.position.copy(A);
       // setFromUnitVectors snaps near antiparallel axes; the levelling
       // adjuster passes exactly through -Y, so use a signed full-angle solve.
       const n=this.axis.normalize(),h=Math.hypot(n.x,n.z);
       m.quaternion.setFromAxisAngle(h>1e-13?V(n.z/h,0,-n.x/h):V(1,0,0),Math.atan2(h,n.y));
       m.scale.set(xz,this.length,xz);}};
    links.push(item);return item;
  }
  const cabins=homes.map((base,i)=>{
    const mesh=pivot(take('cabin.'+(i+1)),base);
    return {mesh,base,i,phase:i*2.3999632,flex:.584+.245*(i%3)};
  });
  const cheeks=[-1,1].map(s=>({s,mesh:pivot(take('cheek.'+s),V())}));
  const interior=take('10 · Workshop vestibule');
  // Material.clone does not retain the bonded finish hook. Keep an
  // independent daylight level and share the existing surface program.
  interior.material=interior.material.clone();
  interior.material.onBeforeCompile=finish.onBeforeCompile;
  interior.material.customProgramCacheKey=finish.customProgramCacheKey;
  const legs=[];
  function strut(key,P,Q){
    const m=pivot(take(key),P),dir=Q.clone().sub(P).normalize();
    return {m,P,Q,dir,aim(A,B){m.position.copy(A);m.quaternion.setFromUnitVectors(dir,V().subVectors(B,A).normalize());}};
  }
  for(let s of [-1,1])for(let z of [-1,1]){
    const key='leg.'+s+'.'+z,h=V(s*1.681,2.163,z*1.385),k=V(s*(z>0?2.683:2.59),1.484,z*2.153),a=V(s*2.156,.269,z*2.425);
    const q=V().subVectors(a,h).normalize(),pole=V().subVectors(k,h);pole.addScaledVector(q,-pole.dot(q)).normalize();
    const leg={key,s,z,h,k,a,pole,L:h.distanceTo(k),M:k.distanceTo(a),
      upper:strut(key+'.upper',h,k),lower:strut(key+'.lower',k,a),kneecap:pivot(take(key+'.knee'),k),
      shoe:pivot(take(key+'.shoe'),a),damper:makeLink(model,key+'.damper',1.04),
      knee:k.clone(),ankle:a.clone()};
    legs.push(leg);
  }
  const fins=[],wings=[],floats=[];
  for(const s of [-1,1]){
    const fin=pivot(take('07 · '+(s>0?'Starboard':'Port')+' copper vanes'),V(s*1.378,2.211,-1.463));
    fin.position.x+=s*.375;fin.position.y+=.14;
    fins.push(fin);
    const shoulder=slot(model,'Shoulder bearing '+s,V(s*3.488,4.448,0)),fold=slot(shoulder,'Tip hinge '+s,V(s*armLength,0,0));
    const main=take('wing.'+s+'.0'),tip=take('wing.'+s+'.1');shoulder.add(main);fold.add(tip);
    const link=makeLink(model,'Root driver '+s,1.43),elbow=makeLink(shoulder,'Knuckle stay '+s,.67);
    const tail=take('tail.'+s),trimLink=makeLink(model,'Trim drive '+s,1.09);
    tail.position.set(s*3.488,6.166,-2.0);
    wings.push({s,fin,shoulder,fold,main,tip,link,elbow,tail,trimLink});
  }
  const jaw=pivot(take('jaw'),V(0,rootY,rootZ));
  const roll=slot(model,'Inside chin: stair axle and sliding bearings');
  const car=take('rolling-carriage');roll.add(car);
  const rake=slot(roll,'Independent stair pitch'), leaves=[], shoes=[],ports=[],rams=[];
  for(let i=0;i<3;i++){
    const rail=take('ramp.'+i);rake.add(rail);
    const steps=[];
    for(let j=0;j<(i===2?4:3);j++){
      const tread=take('tread.'+i+'.'+j);rail.add(tread);tread.position.z=j===3?.856:.076+.276*j;steps.push(tread);
    }
    leaves.push({rail,steps});
  }
  for(let s of [-1,1]){
    const pad=padProto.clone();pad.name='Articulated footpad '+s;model.add(pad);
    shoes.push({pad,s,stem:makeLink(model,'Landing adjuster '+s,.42)});

    rams.push({s,jaw:makeLink(model,'Jaw ram '+s,1.008),car:makeLink(model,'Slide cylinder '+s,.61),tilt:makeLink(roll,'Pitch stay '+s,.695)});
  }
  // Ground sighting marks, then a shallow launch slip. The water sheet never
  // controls the boat: mass transfer and immersion are exposed separately.
  const yard=new T.Group();yard.name='Test slip · diagnostic only';group.add(yard);
  const dock=new T.Mesh(new T.CylinderGeometry(10.19,10.30,.115,72),new T.MeshStandardMaterial({color:0x485852,roughness:.91}));
  dock.position.set(0,-.058,0);dock.name='Dry slip';yard.add(dock);
  function tick(p,x,y,z,w,d,c=0xa3956a){
    const t=new T.Mesh(new T.BoxGeometry(w,.008,d),new T.MeshBasicMaterial({color:c}));p.add(t);t.position.set(x,y,z);return t;
  }
  const runway=slot(yard,'Ground rulers');
  for(const s of [-1,1]){
    for(let j=-8;j<=8;j++)tick(runway,3.47*s,-.003,j,.354,.035);
    tick(yard,3.52*s,-.003,0,.024,15.21);tick(runway,s*.702,-.003,5.971,.024,3.241);
  }
  // Append AFTER all original stock nodes. Mini kit's rigid parts refer
  // to the original child indices; hidden add-on nodes must not renumber them.
  const extraTread=leaves[2].steps.at(-1).clone();model.add(extraTread);
  extraTread.name='Fold-down last tread';extraTread.visible=false;
  const lastTreadLinks=[-1,1].map(s=>makeLink(model,'Lower tread hinge '+s,.40));
  for(const l of lastTreadLinks)l.m.visible=false;
  const refs={probes,model,exhaust,window52,workshopInterior:interior,cabins,cheeks,legs,wings,floats,jaw,car,roll,rake,leaves,shoes,ports,rams,links,yard,extraTread,lastTreadLinks};
  const closedPlan=entryPermit();
  function aimLeg(l,st){
    const {a,h,pole,L,M,s,z,ankle,knee}=l;
    ankle.copy(a);
    const delta=max(st.tuckAir,st.tuckWater);
    ankle.x+=s*.102*delta;ankle.z-=z*.148*delta;
    const liftComp=st.fly;
    const groundFollow=st.mode==='air'?st.height-2.213*liftComp:0;
    ankle.y+=1.019*delta-groundFollow;
    l.gait=st.gait.feet[s+'.'+z];
    if(st.mode==='run'){
      // Pin in world coordinates, then solve hip and knee in the oscillating local frame.
      ankle.z+=l.gait.target-st.distance;
      ankle.y+=l.gait.lift-st.height;
      ankle.applyQuaternion(model.quaternion.clone().invert());
    }
    const ray=V().subVectors(ankle,h),d=ray.length();ray.multiplyScalar(1/d);
    const transverse=pole.clone().addScaledVector(ray,-pole.dot(ray)).normalize();
    const k=(L*L-M*M+d*d)/(2*d);
    knee.copy(h).addScaledVector(ray,k).addScaledVector(transverse,sqrt(max(0,L*L-k*k)));
    l.upper.aim(h,knee);l.lower.aim(knee,ankle);
    l.kneecap.position.copy(knee);l.shoe.position.copy(ankle);
    l.shoe.rotation.set(.034*delta,s*.178*delta,0);
    if(st.mode==='run')l.shoe.quaternion.copy(model.quaternion).invert();
    const p=h.clone().lerp(knee,.415);p.z+=.098*z;
    l.damper.update(p,knee.clone().lerp(ankle,.755));
  }
  function setPose(sec,opt={},parkedPermit){
    const st=timeline(sec,opt,parkedPermit),{t,spread,spool,swell}=st;
    const plan=st.permit.ok?st.permit:closedPlan;
    model.position.y=st.height;model.position.z=st.distance;
    yard.position.z=st.distance;runway.position.z=-(st.distance%1);
    model.rotation.z=st.gait.roll+st.fly*.022*sin(1.628*t)+swell*.009*sin(1.38*t);
    model.rotation.x=st.gait.pitch+st.fly*.023*sin(t*.918)+swell*(.009*cos(1.51*t)-.013*st.throttle);
    const phi=(t-.335)*4.63, drive=sin(phi);
    for(const l of legs)aimLeg(l,st);
    // Minute, phase-delayed spring response about the original sill bearing.
    const flex=st.gait.drive*.021+st.fly*.007+swell*.004;
    const beat=st.mode==='run'?st.gait.beat:st.mode==='air'?phi*.5:t;
    for(const {mesh,phase,flex:f} of cabins){
      const b=beat*2-.33*sin(phase)-.52;
      mesh.rotation.set(flex*f*.72*sin(b),flex*.11*sin(beat+phase),flex*f*.59*sin(beat-.75*cos(phase)));
    }
    for(const w of wings){
      const s=w.s;
      const shoulder=blend(1.495,.155,spread)+drive*(.019*st.prime+.331*spool);
      const wingEnd=blend(-1.483,shoulder-.064+.101*spool*sin(phi-.69),spread);
      w.shoulder.rotation.z=s*shoulder;w.fold.rotation.z=s*(wingEnd-shoulder);
      w.tail.rotation.z=s*blend(1.52,.13+.17*sin(phi-.674)*spool,st.stabilize);
      w.trimLink.update(V(s*3.457,5.47,-2.563),V(s*.779,0,-.521).applyQuaternion(w.tail.quaternion).add(w.tail.position));
      w.fin.rotation.x=spread*(-.094+.136*sin(phi-.61))-.042*st.throttle;
      w.fin.rotation.z=s*(.112*spread+.078*spool*sin(phi-.54));
      w.link.update(V(s*3.445,3.492,.642),V(s*1.058,0,.622).applyQuaternion(w.shoulder.quaternion).add(w.shoulder.position));
      w.elbow.update(V(s*(armLength-.467),.021,-1.194),V(s*.359,.055,-1.171).applyQuaternion(w.fold.quaternion).add(w.fold.position));
    }
    // Open the recessed jaw. The rail stays in the keel and the coupled top
    // axle moves only as far as the threshold. No tread or jaw panel is hidden.
    jaw.rotation.x=1.117*st.jaw;
    interior.material.color.setScalar(.034+.966*ease(.05,.91,st.jaw));
    roll.position.set(0,rampRise,blend(stowZ,leadingZ,st.carriage));
    const ladderPitch=st.pitchL*plan.pitch;rake.rotation.x=ladderPitch;
    for(let k=0;k<3;k++){
      const l=leaves[k];l.rail.position.set(0,-k*leafOffset,k*leafTravel*st.extensionL);
      for(const step of l.steps)step.rotation.x=-ladderPitch;
    }
    const rollToBody=roll.quaternion.clone();
    for(const [i,o] of shoes.entries()){
      const p=V(o.s*.374,-2*leafOffset,leafLength+2*leafTravel*st.extensionL)
        .applyQuaternion(rake.quaternion).applyQuaternion(roll.quaternion).add(roll.position);
      o.pad.quaternion.copy(rollToBody);
      const seat=ease(.905,1,st.pitchL),foot=plan.pads?.[i];
      if(foot)o.pad.quaternion.multiply(new T.Quaternion().setFromUnitVectors(Y,V(-foot.gx,1,-foot.gz).normalize())).slerp(rollToBody,1-seat);
      const slide=.067+(plan.goal-.067-plan.foot[i])*seat;
      o.pad.position.copy(p).add(V(0,-slide,0).applyQuaternion(rollToBody));
      o.stem.update(p.clone().add(V(0,.013,0).applyQuaternion(rollToBody)),o.pad.position.clone().add(V(0,.031,0).applyQuaternion(rollToBody)));
    }

    const gate=st.mode==='entry'?st.safeHold?5.5:min(st.t-26,41-st.t,5.5):0;
    const hinge=ease(4.98,5.43,gate);
    extraTread.visible=!!plan.foldedToe&&st.mode==='entry';
    for(const l of lastTreadLinks)l.m.visible=extraTread.visible;
    if(extraTread.visible){
      const a=blend(half,plan.toeAngle??TIP_ANGLE,hinge);
      const p=V(0,-2*leafOffset,leafLength+2*leafTravel*st.extensionL)
        .applyQuaternion(rake.quaternion).applyQuaternion(roll.quaternion).add(roll.position);
      extraTread.position.copy(p).add(V(0,STEP_ARM*sin(a)-.044,STEP_ARM*cos(a)));
      extraTread.quaternion.identity();
      for(let i=0;i<2;i++){
        const x=(i?1:-1)*.318;
        lastTreadLinks[i].update(p.clone().add(V(x,0,0)),extraTread.position.clone().add(V(x,.044,0)));
      }
    }

    for(const r of rams){
      const s=r.s;
      r.jaw.update(V(s*1.734,2.766,2.34),V(s*1.672,.117,.461).applyQuaternion(jaw.quaternion).add(jaw.position));
      r.car.update(V(s*.521,1.795,1.853),V(s*.521,1.818,roll.position.z-.064));
      r.tilt.update(V(s*.577,-.113,-.066),V(s*.577,0,.548).applyQuaternion(rake.quaternion));
    }
    group.updateMatrixWorld(true);
    st.rampPitch=ladderPitch;st.contactZ=plan.contactZ;st.stairSafe=st.crossed&&plan.ok&&(!plan.foldedToe||hinge===1);
    st.shaftHz=st.throttle*2/1.408;
    st.ladderPath=st.stairSafe?[V(0,hallY,1.589),V(0,hallY,2.624),V(0,hallY,3.414),
      ...leaves.flatMap(l=>l.steps.map(stp=>stp.localToWorld(V(0,.044,0)))),
      ...(plan.foldedToe?[extraTread.localToWorld(V(0,.044,0))]:[]),
      plan.adaptive?V(0,plan.landingY,plan.landingZ):V(0,plan.goal-.067,plan.contactZ+.069)]:null;
    // Foot IK follows each horizontal tread to the nosing before stepping
    // down, rather than interpolating a slope through the wood.
    st.stepPoint=st.ladderPath?(u=>{
      const path=st.ladderPath,x=clamp(u,0,path.length-1),i=min(path.length-2,Math.floor(x));
      const A=path[i],B=path[i+1],k=x-i,p=A.clone().lerp(B,k);
      const ledge=i===2?.107:.087;
      const wait=i<2?0:Math.min(.73,ledge/Math.max(.001,B.z-A.z));
      p.y=blend(A.y,B.y,ease(wait,1,k));return p;
    }):null;
    group.userData.status=st;return st;
  }
  const cameras={
    three:{label:'斜前方',yaw:.642,pitch:.196,target:[0,6.02,.77],radius:20.56},
    front:{label:'正面',yaw:0,pitch:.099,target:[0,6.06,.83],radius:20.51},
    side:{label:'側面',yaw:1.565,pitch:.09,target:[0,6.014,.972],radius:20.32},
    jaw:{label:'入口梯',yaw:.81,pitch:.134,target:[0,1.779,3.897],radius:6.831},
    belly:{label:'腹艙',yaw:2.726,pitch:-.785,target:[0,1.256,-.48],radius:8.84},
    joint:{label:'翼軸',yaw:2.469,pitch:.199,target:[4.614,5.762,-.789],radius:9.947},
    stride:{label:'步態',yaw:1.355,pitch:.054,target:[0,1.425,.215],radius:9.644},
    house:{label:'屋群',yaw:.344,pitch:.206,target:[0,6.418,1.316],radius:8.916},
    smile:{label:'嘴部',yaw:.053,pitch:.009,target:[0,2.663,3.369],radius:4.912},
    detail:{label:'鐵帶鏽痕',yaw:.359,pitch:.026,target:[-.22,7.219,2.61],radius:4.362},
    top:{label:'掛點俯視',yaw:.346,pitch:1.325,target:[0,3.872,.728],radius:19.86}
  };
  group.name='Windwalking • articulated exterior study V2';group.userData={triangles,version:4,forward:'+Z'};
  setPose(0);
  return {group,rig:refs,duration,loop:false,setPose,chapters,cameras,title:'風行堡｜無浮筒底座',
    sources:[{label:'吉卜力工作室｜飛行建築構圖參考',url:'https://www.ghibli.jp/gallery/howl049.jpg'},{label:'吉卜力工作室｜山坡上的外觀',url:'https://www.ghibli.jp/gallery/howl011.jpg'},
       {label:'吉卜力公園｜正面入口實景',url:'https://ghibli-park.jp/site/img/about/majonotani/img01-1.jpg'}],
    notes:['V2 外殼沿用獨立建築研究，電影劇照只參考外形，園區實景只參考入口。','四腳連桿、翼面、下顎和三段梯都是遊戲原創機構。','只可登梯到前廳，未接室內各層、遊戲碰撞或主地圖。']};
}



