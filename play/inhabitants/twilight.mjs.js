// The v3 night plate has a different skeleton from the daylight animal.
// The feet belong to the moving lake, never to a collider in the flight lane.
import * as T from '../vendor/three.module.min.js'
import {batch,shade,tau,sin,cos,random} from '../sculpt.mjs.js'
import {profile,sweep,soft} from '../art/anatomy.mjs.js'
import {daylight as sky} from '../almanac.mjs.js'
const {PI,hypot,min,max,sqrt,floor,abs}=Math,up=new T.Vector3(0,1,0)
const sea=0x036a84,blue=0x0e4668,ink=0x052846,ice=0x80edfa,reed=0x308fa6,white=0xd2faf7
const shoreX=5952.48,shoreZ=2572.04,water=176.072,scale=5.13
const period=8.85,speed=.078
function blueglass(U){
 const mat=new T.ShaderMaterial({
  uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:true,vertexColors:true,
  vertexShader:`varying vec3 coord,colour,eye,norm;
   uniform float clock;
   void main(){
    vec3 p=position;
    vec4 at=modelViewMatrix*vec4(p,1.);
    coord=p;eye=-at.xyz;norm=normalMatrix*normal;colour=color;
    gl_Position=projectionMatrix*at;
   }`,
  fragmentShader:`varying vec3 coord,colour,eye,norm;
   uniform float clock,opacity;
   float h(vec3 q){return fract(sin(dot(q,vec3(35.117,70.319,169.831)))*43983.49);}
   float n3(vec3 p){
    vec3 v=floor(p),d=fract(p);d=d*d*(3.-2.*d);
    vec3 j=vec3(1.,0.,0.),k=j.yxy,l=j.yyx;
    return mix(mix(mix(h(v),h(v+j),d.x),mix(h(v+k),h(v+k+j),d.x),d.y),
     mix(mix(h(v+l),h(v+l+j),d.x),mix(h(v+l+k),h(v+l+k+j),d.x),d.y),d.z);
   }
   void main(){
    vec3 p=coord*vec3(6.8,3.4,6.8);
    float rim=pow(1.-abs(dot(normalize(norm),normalize(eye))),2.35);
    p.y-=clock*.27;
    float wave=n3(p+vec3(0.,.15*clock,.3*clock));
    float glint=n3(p*2.4+1.53*wave);
    float filaments=1.-smoothstep(.006,.078,abs(glint-.31));
    float sparks=smoothstep(.83,.96,n3(p*5.1+vec3(0.,clock*.28,0.)));
    float dim=1.-smoothstep(467.,1022.,length(eye));
    vec3 scatter=vec3(.25,.81,1.)*(rim*.65+.22*filaments+.073*wave);
    vec3 light=colour*(.72+.36*glint)+scatter+sparks*vec3(1.05,1.,.68);
    gl_FragColor=vec4(light,min(1.,opacity*(.66+.31*rim+.13*wave+sparks)*dim));
   }`
 })
 mat.forceSinglePass=true
 return mat
}
function node(parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g
}
function join(parent,b,material,name){
 const o=b.attach(parent,material,name)
 o.layers.enable(7);o.renderOrder=6
 return o
}
function carapace(root,mat){
 const c=batch()
 profile(c,[[0,.085,.08,.033],[.12,.34,.201,-.03],[.33,.406,.26,-.033],[.56,.311,.231,0],[.84,.283,.223,.048],[1.12,.359,.28,.062],[1.45,.552,.337,.085],[1.71,.698,.39,.04],[1.92,.778,.402,.028],[2.07,.736,.35,.011],[2.193,.451,.298,.028],[2.34,.26,.238,.114],[2.58,.188,.181,.242],[2.698,.164,.143,.297]],(x,y,z,a)=>shade(ink,.97+.41*(.5+.5*cos(6*a+2*y))),38)
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const y=.54+i*.224
   sweep(c,[[s*.183,y,.053],[s*(.347+.025*i),y+.033,0],[s*(.613+.036*i),y-.201,-.163]],[.105,.079,.004],reed,8)
  }
  const z=.437
  sweep(c,[[s*.137,2.38,.214],[s*.349,2.024,.318],[s*.223,1.85,z],[s*.31,1.7,z],[s*.55,1.768,.345],[s*.39,1.927,.406]],[.043,.082,.054,.059,.047,.003],sea,10,18,.45)
  sweep(c,[[s*.66,1.923,.226],[s*.564,1.696,.322],[s*.247,1.431,.384],[s*.126,.945,.286],[s*.287,.41,.171],[s*.108,.201,.16]],[.07,.064,.068,.05,.043,.001],blue,11,19)
  sweep(c,[[s*.16,2.42,.124],[s*.33,2.11,-.217],[s*.46,1.756,-.254],[s*.136,1.38,-.247],[s*.152,.572,-.195],[s*.293,.069,-.125]],[.061,.092,.076,.041,.072,.002],blue,12,17)
  c.ell(s*.239,.219,-.061,.212,.257,.223,blue,16,10)
 }
 join(root,c,mat,'靛青胸甲與肋羽')
}
function crest(root,mat){
 const head=node(root,'星冠');head.position.set(0,2.491,.163)
 const b=batch(),sails=[]
 profile(b,[[.005,.04,.041,.48],[.089,.123,.109,.381],[.242,.247,.257,.219],[.399,.284,.293,.164],[.57,.257,.241,.152],[.714,.155,.162,.117],[.792,.01,.011,.089]],(x,y,z,a)=>shade(blue,.68+.37*abs(sin(3*a))),24)
 for(const s of [-1,1]){
  sweep(b,[[0,.441,.436],[s*.063,.344,.459],[s*.194,.297,.364],[s*.252,.418,.27]],[.018,.027,.026,.009],sea,9)
  sweep(b,[[s*.086,.272,.464],[s*.117,.306,.445],[s*.175,.326,.398]],[.004,.039,.002],white,9)
  sweep(b,[[s*.069,.147,.48],[s*.156,.052,.347],[s*.164,-.272,.191]],[.026,.018,.003],ice,8)
 }
 join(head,b,mat,'狹長面與眼睛')
 const r=random(318)
 for(const s of [-1,1]){
  const fan=batch()
  for(let j=0;j<17;j++){
   const a=.039+j*.135,spread=.83+.33*r(),d=.53+r()*.59,len=.78+1.18*sin(a)
   const path=[]
   for(let k=0;k<=8;k++){
    const u=k/8,t=a-.3*u
    path.push([s*((.172+len*u)*sin(t)+.075*sin(4*u+a)*u),.457+(.17+spread*u)*cos(t)+.132*sin(5.1*u+j*.43)*u,.115-u*d*(1.33-.94*u*.107)+.08*sin(7*u+j)])
   }
   sweep(fan,path,u=>.062*(1-.83*u**1.7)*(1+.09*sin(23*u+j)),u=>shade(u<.38?blue:u<.67?reed:ice,.51+u*.53),9,18,.713)
  }
  const m=join(head,fan,mat,'枝狀微光長鬚');sails.push(m)
 }
 return (t,r)=>{head.rotation.set(.085+.057*sin(.39*t)+.073*r,.227*sin(.233*t),.043*cos(.46*t))
  for(let j=0;j<2;j++)sails[j].rotation.set(.05*cos(t*.82+j),.064*sin(.63*t+j*3),.047*cos(.76*t+j*PI))
 }
}
function arms(root,side,mat){
 const arm=node(root,'肩關節');arm.position.set(side*.715,1.872,0)
 const b=batch()
 profile(b,[[-1.839,.125,.13,.041,side*.417],[-1.582,.191,.185,.074,side*.36],[-1.225,.182,.186,.083,side*.26],[-.728,.147,.151,.012,side*.164],[-.383,.215,.215,.014,side*.122],[0,.291,.284,.037],[.196,.223,.215,.011],[.314,.033,.041,.014]],blue,16)
 sweep(b,[[side*.101,.21,.093],[side*.23,-.056,.14],[side*.189,-.41,.213],[side*.227,-.72,.147],[side*.294,-1.4,.223],[side*.472,-1.73,.121]],[.04,.066,.063,.029,.041,.006],sea,9)
 join(arm,b,mat,'三角肌與上臂')
 const fore=node(arm,'肘關節');fore.position.set(side*.408,-1.802,.054)
 const u=batch()
 profile(u,[[-1.841,.094,.091,.215,side*.194],[-1.422,.12,.117,.123,side*.181],[-.98,.153,.164,.054,side*.136],[-.66,.199,.194,.011,side*.079],[-.251,.19,.193,.013,side*.037],[.045,.156,.15,.018],[.19,.03,.05,.016]],(x,y,z,a)=>shade(sea,.727+.237*cos(4*a+y)),18)
 join(fore,u,mat,'前臂')
 const hand=node(fore,'腕關節');hand.position.set(side*.19,-1.724,.195)
 const f=batch()
 f.ell(0,-.295,.039,.146,.346,.176,sea,16,11)
 for(let i=0;i<4;i++){
  const z=.196-.104*i,x=(i-1.32)*.049,l=[.578,.73,.671,.477][i]
  sweep(f,[[side*x,-.358,z*.64],[side*(x+.083),-.6,z],[side*(x+.054),-.527-l*.59,z+.011],[side*(x-.087),-.53-l*.876,z+.041],[side*(x-.216),-.47-l,z+.075]],[.072,.063,.048,.037,.008],u=>u<.82?reed:ice,8,14)
 }
 sweep(f,[[-side*.046,-.212,.092],[-side*.187,-.478,.239],[-side*.201,-.678,.279],[-side*.267,-.822,.317]],[.088,.077,.046,.013],reed,10,11)
 join(hand,f,mat,'長指')
 return (t,stride)=>{
  arm.rotation.x=side*stride*.183+.067;arm.rotation.z=side*(.077+.027*sin(.97*t))
  fore.rotation.x=-.257+.065*sin(t*.41+side);hand.rotation.z=-side*(.068+.038*cos(t*.36))
 }
}
function lowerLimb(parent,s,mat){
 const upper=batch(),lower=batch(),foot=batch(),hip=node(parent,'髖'),knee=node(parent,'膝'),ankle=node(parent,'踝')
 profile(upper,[[0,.11,.11,0],[.14,.182,.191,.001],[.48,.16,.164,.015],[1.36,.238,.254,-.031],[1.88,.263,.27,-.021],[2.411,.193,.21,.011],[2.636,.069,.055,.021]],blue,16)
 profile(lower,[[0,.137,.18,.028],[.264,.125,.114,.014],[.746,.088,.122,-.019],[1.213,.138,.13,-.013],[1.866,.217,.247,-.041],[2.189,.206,.222,-.027],[2.591,.131,.149,.017],[2.667,.045,.041,.013]],(x,y,z,a)=>shade(sea,.71+.25*sin(y+2*a)),16)
 for(let j=0;j<5;j++){
  let x=s*(j-1.84)*.121
  sweep(foot,[[x*.3,.19,.045],[x*.76,.096,.22],[x,.07,.469-.038*j],[x,.048,.644-.053*j]],[.113,.102,.067,.035],reed,10,8,.79,[0,1,0])
 }
 foot.ell(0,.159,.142,.235,.16,.417,sea,14,8)
 join(hip,upper,mat,'股肌');join(knee,lower,mat,'小腿');join(ankle,foot,mat,'趾節')
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3(),F=new T.Vector3()
 function segment(j,p,q){
  j.position.copy(p);D.subVectors(q,p)
  const len=D.length()
  j.scale.y=len/2.57
  j.quaternion.setFromUnitVectors(up,D.multiplyScalar(1/max(.000001,len)))
 }
 return (pivot,footfall,yaw,d)=>{
  const [u,y,v,heel]=footfall
  const sn=sin(yaw),cs=cos(yaw)
  A.set(pivot.x+s*.256*cs,pivot.y+.141,pivot.z-s*.256*sn)
  C.set(u,y+.182,v);D.subVectors(A,C).normalize()
  F.set(sn,0,cs);F.addScaledVector(D,-F.dot(D)).normalize()
  const side=.5*C.distanceTo(A)
  B.lerpVectors(C,A,.5).addScaledVector(F,sqrt(max(.014,2.64**2-side**2)))
  segment(hip,B,A);segment(knee,C,B);ankle.position.set(u,y,v);ankle.rotation.set(heel*.26,yaw+s*.105,0,'YXZ')
 }
}
// Position on an arc. A support foot samples the time of its own mid-stance.
// The other leg lifts, travels to the next landing and settles before weight transfer.
export function nightStep(t,s,extent=1){
 const u=t/period+(s<0?0:.5),k=floor(u),p=u-k,g=soft(.613,1,p)
 const time=(k+(s<0?0:-.5)+.305)*period
 const a=speed*time+.93,b=a+speed*period
 const R=(2.28+s*.447)*extent
 return [R*(sin(a)+(sin(b)-sin(a))*g),.39*sin(PI*g),-R*(cos(a)+(cos(b)-cos(a))*g),sin(PI*g)]
}
export function nocturne(scene){
 const root=node(scene,'林心湖・夜行'),chest=node(root,'脊柱'),uniform={clock:{value:0},opacity:{value:0}}
 root.visible=false
 const material=blueglass(uniform)
 carapace(chest,material)
 const face=crest(chest,material),arms52=[-1,1].map(s=>arms(chest,s,material)),legs=[-1,1].map(s=>lowerLimb(root,s,material))
 const halo=new T.PointLight(0x61ebff,66,19,1.42);halo.position.set(0,.93,0);root.add(halo)
 const stains=[-1,1].map(()=>Array.from({length:2},()=>{
  const ring=new T.Mesh(new T.RingGeometry(.966,1,64),new T.MeshBasicMaterial({color:0x83eeff,transparent:true,depthWrite:false,side:T.DoubleSide}))
  ring.rotation.x=-PI/2;ring.renderOrder=7;root.add(ring)
  return ring
 }))
 function update(t,opacity,extent,anchor=null){
  root.visible=opacity>.005
  if(!root.visible)return null
  uniform.clock.value=t;uniform.opacity.value=opacity
  const growth=.126+.874*extent
  root.scale.setScalar(scale*growth)
  const x=anchor?.x??shoreX,z=anchor?.z??shoreZ
  root.position.set(x-(x-5906)*extent,water,z-(z-2519)*extent)
  const a=t*speed+.93,step=t/period*tau,swing=sin(step-.21),yaw=PI*.5-a
  const r=2.28*extent+.073*swing
  chest.position.set(r*sin(a),5.118-.046*cos(step*2+.44),-r*cos(a))
  chest.rotation.set(.048+.014*cos(step*2),yaw+.101*swing,.025*swing,'YXZ')
  halo.position.copy(chest.position);halo.position.y=.67
  halo.intensity=(22+4*sin(t*1.33))*opacity*growth
  face(t,1-extent)
  for(let i=0;i<2;i++){
   const s=i?1:-1,pt=nightStep(t,s,extent)
   arms52[i](t,swing);legs[i](chest.position,pt,yaw)
   const local=t/period+(i?.5:0),phase=local-floor(local)
   stains[i].forEach((o,j)=>{
    const age=phase-j*.102
    o.visible=age>0&&age<.602
    if(o.visible){
     o.position.set(pt[0],.014,pt[2]);o.scale.setScalar(.231+age*2.74)
     o.material.opacity=opacity*.33*(1-age/.602)
    }
   })
  }
  return {x:root.position.x+chest.position.x*root.scale.x,z:root.position.z+chest.position.z*root.scale.z,y:water+4.75*root.scale.x,height:9.13*root.scale.x,opacity}
 }
 return {root,update}
}
export function twilight(scene){
 let spirit=null,last=0,amount=0,live=null,anchor=null
 function update(t,p,contact=null){
  const near=hypot(p.x-5906,p.z-2519,p.y-water),target=soft(.153,-.109,sky.altitude)
  const dt=max(0,min(t-last,.12));last=t
  // A rest or a teleport into night never drops a full-size visitor in view.
  // Align the first shadow with the last visible hoof position. Once
  // visible, the route cannot jump when the traveler changes banks.
  if(amount<.012||amount>.998)anchor=contact
  amount+=max(-dt*.387,min(dt*.275,target-amount))
  if(!spirit&&amount>.005&&near<965)spirit=nocturne(scene)
  const opacity=soft(.023,.418,amount)*(1-soft(651,941,near))
  live=spirit?.update(t,opacity,soft(.183,.998,amount),anchor)||null
  return 1-soft(.026,.392,amount)
 }
 return {update,get form(){return live},reset(){amount=0;last=0;anchor=null;live=spirit?.update(0,0,0)||null}}
}

