// Original articulated geometry adapted from the supplied turnaround sheets
// 16, 22, 34, 35. Local +Z is the muzzle. Body landmarks in adult cat metres.
// A different shoulder, hock, cranium and muzzle profile is used for the dog.
import {batch,random} from './sculpt.mjs.js'
import {peltMaterial,comb,portTorso,portFace} from './koriko-pelt77.mjs.js'
const {sin,cos,min,max,abs,PI,hypot}=Math,tau=PI*2
const cream=0xf7ede0
const smooth=x=>(x=sat(x),x*x*(3-2*x))
const mix=(a,b,u)=>a+(b-a)*u
const profile=(a,b,c,d,t)=>b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
const sat=v=>max(0,min(1,v))
function series(path,k,n,shape){
 // Monotone section direction. Positions and radii interpolate separately
 // so the joins at the haunch and collar can be rounded independently.
 const u=k/n,j=min(path.length-2,u|0)
 const a=path[max(0,j-1)],b=path[j],c=path[j+1],d=path[min(path.length-1,j+2)]
 return b.map((v,i)=>shape&&i===0?mix(v,c[i],u-j):profile(a[i],v,c[i],d[i],u-j))
}
// A paw stays on its world contact while the root advances .481 body units
// per cycle in koriko-life. The wrist lifts first, the toes roll off last.
function paws(T,type,material,parent,kit){
 const dog=type==='jeff',striped=type==='tabby',black=type==='black',twoTone=type==='pied'
 const q=batch(),segments=22,legs=[]
 const coat=dog?0xf1dec4:black?0x29272e:0xf7ebde
 const width=dog?1.657:black?.826:striped?1.108:kit?.972:1
 const duty=dog?.666:kit?.582:.615
 for(const side of [-1,1])for(const front of [-1,1]){
  const hind=front<0,x=side*(dog?.083:.051),z=hind?(dog?-.204:-.177):(dog?.171:.146)
  // Sole, pads, carpus, elbow, shoulder blade. The upper rings taper
  // INSIDE the rib cage, so a twisting shoulder never shows a cut-off rim.
  const keys=[
   [.0007,.019,.025,.029],[.003,.031,.023,.044],[.011,.035,.022,.048],[.022,.035,.021,.047],[.033,.03,.012,.037],[.042,.025,.002,.028],
   ...(hind?[[.063,.023,-.016,.024],[.09,.021,-.031,.022],[.116,.022,-.037,.023],[.14,.026,-.029,.033],[.173,.035,-.009,.046],[.209,.044,.012,.061],[.24,.047,.018,.071],[.27,.045,.012,.073],[.302,.036,.006,.054],[.322,.023,0,.036],[.331,.007,0,.01]]:
   [[.059,.022,-.004,.023],[.079,.021,-.006,.023],[.11,.022,-.009,.024],[.144,.023,-.012,.027],[.173,.027,-.015,.034],[.203,.032,-.013,.045],[.235,.038,-.004,.053],[.268,.041,.002,.061],[.301,.036,.001,.049],[.333,.024,-.002,.032],[.351,.008,-.003,.011]])
  ]
  const start=legs.length*keys.length*segments
  let prev
  for(let i=0;i<keys.length;i++){
   const [h,w,v,r]=keys[i],ring=[]
   const high=sat((i-10)/6),mass=1+(dog?.061:kit?.043:0)*sin(PI*i/(keys.length-1))
   for(let j=0;j<segments;j++){
    const t=tau*j/segments,s=sin(t),c=cos(t)
    const toe=i<6?max(0,c)**2*max(0,cos(t*10.863))**.66:0
    const notch=i>=1&&i<=4&&c>.4?max(0,-cos(t*10.863)):0
    const thick=width*mass*(1+(black?.004:.017)*sin(5*t+i*.86))
    const yy=h*(1+high*(dog?.082:-.009))+(i<5?(.0006+.0011*i)*toe:0)
    const xx=x*(1-.323*high*high)+s*w*thick
    const zz=z+v*(dog?1.15:1)+r*c*thick+(.004*toe-.004*notch)*width
    let color=coat
    if(striped){
     const band=cos(107*h+.78*c+.542*s+front*1.26)
     color=i<=5?cream:band>.559?0xaf602b:band>.18?0xce7536:0xe59247
    }else if(twoTone&&h>(hind?.133:.144)+.023*c)color=0x474246
    else if(dog&&hind&&h>.213+.054*c+.03*s)color=0x583629
    const light=.827+.141*sat(i/4)+.049*c-.19*notch-.055*high
    ring.push(q.pt(xx,yy,zz,color,light))
   }
   if(prev)q.band(ring,prev)
   prev=ring
  }
  legs.push({z,x,start,keys,hind,side,front})
 }
 const mesh=comb(T,q.attach(parent,material,'Port / leg envelope',true),'leg',type,kit)
 const g=mesh.geometry,pos=g.attributes.position,original=pos.array.slice()
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.22,0),.72)
 return (t,gait,weight,hip,takeOff,bend,stretch,rest,pitch,slope,sway)=>{
  const travel=smooth(weight/.592)*(1-takeOff),grade=Math.tan(slope)
  for(const {start,keys,hind,side,front,z,x} of legs){
   const u=(gait+(hind?(dog?.376:.417):0)+(side>0?.5:0))%1
   const air=sat((u-duty)/(1-duty)),toe=sin(PI*air)*travel
   // Keep the last toe fixed during lift-off and before the heel settles.
   const stride=(.5*duty-u+smooth((air-.062)/.876))*.481*travel
   const wave=!hind&&side===-1?stretch:0
   const rise=(dog?.051:kit?.061:.068)*toe+.067*takeOff+.099*wave
   const crouch=rest*(dog?hind?.076:.128:hind?.102:.03)
   const fore=stride+.046*wave+.067*front*takeOff+crouch
   const height=hip-sin(pitch)*z+sin(sway)*x
   for(let i=0;i<keys.length;i++){
    const a=smooth((i-4)/11),sock=1-a,knee=sin(a*PI)
    const down=height*a+rise*sock+.021*knee*toe
    const drive=fore*sock
    const flex=knee*(hind?.045:-.051)*(bend+toe*.734+rest*(dog?.936:.583))
    const articulation=.013*toe*side*knee
    for(let j=0;j<segments;j++){
     const k=start+i*segments+j,offset=3*k
     const zz=original[offset+2]+drive+flex
     const ground=-grade*zz*sock
     const roll=(original[offset+2]-z)*toe*(.622*air-.331)
     pos.setXYZ(k,original[offset]+articulation,original[offset+1]+down+ground+roll,zz)
    }
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
}

function plume(T,type,material,parent,kit){
 const dog=type==='jeff',stripe=type==='tabby',night=type==='black',pied=type==='pied',large=!kit&&type==='white'
 const q=batch(),N=large||dog?23:16,M=34
 const path=dog?[[0,.294,-.284,.039],[.019,.274,-.356,.054],[.032,.201,-.421,.061],[.041,.108,-.447,.053],[.041,.061,-.455,.037],[.041,.044,-.456,.006]]:
  large?[[0,.265,-.228,.039],[.022,.243,-.319,.061],[.04,.261,-.39,.093],[.05,.316,-.441,.106],[.048,.397,-.443,.107],[.031,.455,-.413,.087],[.018,.497,-.359,.049],[.009,.521,-.306,.006]]:
  kit?[[0,.266,-.233,.038],[.018,.26,-.304,.034],[.034,.299,-.358,.039],[.044,.376,-.374,.043],[.025,.439,-.357,.032],[.016,.472,-.326,.021],[.011,.481,-.306,.004]]:
  stripe?[[0,.267,-.235,.037],[.021,.285,-.326,.036],[.033,.34,-.392,.035],[.034,.429,-.416,.034],[.032,.507,-.397,.034],[.026,.566,-.357,.028],[.016,.583,-.334,.019],[.014,.59,-.322,.002]]:
  [[0,.267,-.238,.03],[.016,.244,-.319,.029],[.027,.264,-.375,.025],[.032,.36,-.396,.023],[.037,.475,-.391,.024],[.033,.553,-.407,.024],[.014,.59,-.456,.025],[.011,.603,-.478,.02],[.011,.613,-.492,.003]]
 const rows=[],center=[]
 let prev
 for(let i=0;i<=M;i++){
  const ring=[],u=i/M
  rows.push(series(path,(path.length-1)*i,M,false))
  center.push([0,0,0])
  for(let j=0;j<N;j++){
   const c=stripe?u>.856?cream:cos(u*32.4+.31*cos(j*tau/N))>.3?0xaf612c:0xe39347:night?0x29272e:pied?u>.823?cream:0x413e44:dog&&u<.213?0x55372a:dog?0xf0ddc6:cream
   ring.push(q.pt(cos(j*tau/N),u,sin(j*tau/N),c,.944+(night?.018:.053)*sin(j*4+i*.922)))
  }
  if(prev)q.band(ring,prev);prev=ring
 }
 const o=comb(T,q.attach(parent,material,'Port / balancing tail',true),'tail',type,kit)
 const pos=o.geometry.attributes.position
 o.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.31,-.36),.62)
 let phase=0,last
 return (t,wag,weight,hip,bend,pitch,rest,slope)=>{
  const rate=dog?3.6+wag*4.3:kit?3.11:2.06
  // Integrate frequency. Multiplying the absolute clock by changing
  // excitement made a single greeting spin through minutes of tail beats.
  phase=(phase+(last===undefined?0:min(.25,max(0,t-last)))*rate)%tau
  last=t
  const turn=(dog?.025+.145*wag+.038*weight:.043+.058*wag+.036*weight)*(1-rest*.76)
  // Constrain the outside of the tail, not just its centre line. The
  // furthest point of a tilted ring lies at most radius*|groundNormal|
  // below the spine. A soft knee prevents a snap as the dog lies down.
  const grade=Math.tan(slope),normal=hypot(1,grade)
  for(let i=0;i<=M;i++){
   const [x,y,z,r]=rows[i],u=i/M,p=center[i]
   const lateral=dog?0:night?-.213:stripe?.202:large?-.203:pied?.163:-.157
   p[0]=x+lateral*smooth(u*.968)+turn*u*sin(phase-2.27*u)+(dog?.029:.081)*rest*u
   const sway=dog?.183*wag+.046*weight:.024*sin(t*2.836-1.02*u)-.054*weight+.037*wag
   p[2]=z-.051*u*weight+.069*rest*u
   const h=y+(hip-sin(pitch)*z)*(1-u*.963)+u*sway-u*.027*bend
   const floor=max(dog?.036:.027,.002+normal*1.078*max(.001,r)-grade*p[2])
   const gap=h-floor
   p[1]=gap>.018?h:gap<-.018?floor:floor+(gap+.018)**2/.072
  }
  for(let i=0;i<=M;i++){
   const [x,y,z]=center[i],r=rows[i][3],a=center[max(0,i-1)],b=center[min(M,i+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=max(.00001,hypot(dy,dz)),d=max(.00001,hypot(dx,len))
   for(let j=0;j<N;j++){
    const angle=j*tau/N,w=max(.001,r)*(1+(large?.073:dog?.062:kit?.044:.013)*sin(angle*7+i*.631))
    const c=w*cos(angle),s=w*sin(angle)
    pos.setXYZ(i*N+j,x+len*s/d,y-(dz*c+dy*dx*s/d)/len,z+(dy*c-dz*dx*s/d)/len)
   }
  }
  pos.needsUpdate=true;o.geometry.computeVertexNormals()
 }
}

export function yardAnimal(T,scene,type,seed,scale=1){
 const dog=type==='jeff',kit=scale<.77,night=type==='black',rng=random(seed)
 const material=peltMaterial(T),root=new T.Group(),upper=new T.Group(),neck=new T.Group()
 scene.add(root);root.add(upper);upper.add(neck)
 root.scale.setScalar(scale);root.name='Port / '+type
 const {head:cranium,ears,lids}=portFace(T,neck,type,kit,material,rng)
 const skin=portTorso(T,upper,type,kit,material,rng)
 neck.scale.setScalar(kit?1.166:1)
 const legs=paws(T,type,material,root,kit),tail=plume(T,type,material,root,kit)
 // A soft radial contact layer prevents floating in deep shade. It follows
 // real ground or a known horizontal sill and fades during the jump.
 const g=new T.RingGeometry(.0005,1,22,4),a=g.attributes.position,shade=[]
 for(let i=0;i<a.count;i++){
  const d=hypot(a.getX(i),a.getY(i))
  shade.push(1,1,1,(1-d*d)**2)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(shade,4))
 const mat=new T.MeshBasicMaterial({color:0x302418,transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const shadow=new T.Mesh(g,mat);shadow.rotation.x=-PI/2
 shadow.scale.set(dog?.281:.167,dog?.443:.367,1);shadow.position.y=.012
 root.add(shadow)
 const phi=seed*.4832
 let last=0
 const pose=(frame,t,d)=>{
  const {x,y,z,angle,gait=0,motion=0,focus=0,leap=0,bend=0,slope=0,tilt=0,rest=0,groom=0,sleep=0,press=0}=frame
  const greet=(frame.greet||0)*(night&&frame.state==='visit'?.17:1)
  root.visible=d<(kit?32:dog?69:53)
  if(!root.visible)return
  root.position.set(x,y,z);root.rotation.y=angle
  // Fewer dynamic vertex uploads outside conversation distance.
  if(d>23&&t-last<.104&&t>=last)return
  last=t
  const stride=sin(gait*2*tau),run=motion
  const quiet=(frame.attend||0)*(1-greet)*(1-sleep)*(1-press)
  const wet=(frame.wet||0)*(1-sleep)
  const elapsed=2.47-(frame.stroke||0)
  const pulse=(start,length)=>sin(PI*sat((elapsed-start)/length))**2
  const sniff=dog?greet*(pulse(.1,.51)+.82*pulse(.53,.48)):0
  const wag=dog?max(.42*quiet,greet*smooth((elapsed-.45)/.67)):greet
  const paw=dog||frame.drowsy?0:kit?greet*pulse(type==='pied'?.15:.79,.84):night?greet:0
  const lean=dog?.031*sniff:kit?.02*paw:type==='white'&&frame.state==='nest'?.022*greet:0
  const hip=.003*sin(t*2.35+phi)+.008*stride*run-bend*(dog?.053:.065)-.028*sin(PI*leap)-rest*(dog?.084:.065)
  upper.rotation.x=.023*run*stride+.097*bend+(dog?.081*sniff:.061*paw)+.177*leap-rest*(dog?.031:.381)
  upper.position.y=hip+.278*(1-cos(upper.rotation.x))
  upper.position.z=-.278*sin(upper.rotation.x)
  upper.rotation.z=run*.033*sin(gait*tau)-greet*.021
  const attentive=sin(t*1.571+phi)
  neck.position.set(0,(dog?.421:.488)+.004*attentive-.039*bend,dog?.254:.212)
  neck.rotation.order='YXZ'
  neck.rotation.y=focus*(1-sleep)+sleep*(dog?.293:-.574)+.044*attentive+.1*greet*sin(t*5.26)-.329*groom
  neck.rotation.z=.043*sin(t*1.432+phi)+.197*greet+.167*press
  neck.position.y+=.019*press-.019*sniff
  neck.position.z+=lean
  neck.rotation.z+=(dog?-.206:kit?.175:-.137)*quiet+(type==='tabby'?-.27*pulse(.56,1.29)*greet:0)
  neck.rotation.x=tilt*(1-sleep)+sleep*(dog?.364:.241)+.021*attentive+(.412*bend-.103*greet)-.163*leap+.522*groom+rest*(dog?.026:.265)+.278*sniff+.127*wet-.082*quiet
  // A quick closure and a slower reopening. A nuzzle closes the eyelids.
  const cycle=dog?6.837:kit?3.871:4.135,blink=(t+phi)%cycle
  const brief=smooth((blink-.078)/.079)*(1-smooth((blink-.171)/(dog?.184:.127)))
  const rustle=frame.listener?.ear
  const turn=(rustle?.turn||0)*(1-press)*(1-sleep)*(1-run)
  if(turn>.0001){
   neck.rotation.x-=.119*turn
   neck.rotation.z+=rustle.side*(dog?.226:kit?.194:.152)*turn
   neck.rotation.y+=.046*rustle.side*turn
  }
  const slow=dog||kit?0:max(greet*pulse(.34,1.12),quiet*sin(PI*sat(((frame.quiet||0)-1.12)/1.19))**2)
  const squint=.423*press+.29*bend+.08*greet+.119*rest+.235*wet
  const shut=max(.95*slow,.865*(rustle?.close||0),.964*press,.998*sleep,squint,brief*(1-.36*greet))
  const attend=(1-sleep)*(1-shut)
  lids.set(1-sat(shut),attend*(.103*focus+.028*sin(t*2.137+phi)),attend*(-.111*tilt+.024*attentive),frame.dilation||0)
  for(const {m,s} of ears){
   const twitch=max(0,sin(t*2.312+phi*s))**22
   m.rotation.z=s*(dog?-.035:-.057)+s*(dog?.046:.163)*twitch-s*.179*press
   m.rotation.y=s*(dog?.004:night?.201:.174)+s*(rustle?.start||0)*(s===rustle?.side?.37:.16)
   m.rotation.x=(dog?-.043:.065)+.099*attentive+(dog?.076*stride*run:.23*twitch)-.747*press-.36*wet+.123*quiet+(type==='tabby'&&s<0?-.61*greet*pulse(.13,.93):0)
  }
  legs(t,gait,run,hip,leap,bend,max(paw,groom),rest,upper.rotation.x,slope,upper.rotation.z)
  tail(t,max(wag,turn*.71),run,hip,bend,upper.rotation.x,rest,slope)
  mat.opacity=(dog?.38:.48)*(1-leap)
  shadow.rotation.x=-PI/2+slope
 }
 return {root,pose,head:cranium,skin}
}
