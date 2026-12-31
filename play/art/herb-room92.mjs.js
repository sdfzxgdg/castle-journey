import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {haloes} from './lamplight.mjs.js'
import {decks} from './lift92.mjs.js'
import {paperArc92,restTag} from './paper-flight92.mjs.js'
const {sin,cos,abs,hypot,min,max,atan2,PI}=Math
const brass=0xc08440,gilt=0xf1bd64,nut=0x63312a,ebony=0x302029,red=0x8e3224,cream=0xffdfac,teal=0x30665f
const mat=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x170c08})
const glow=()=>new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
function mount(root,name,x,y,z){
 const m=new T.Group();m.position.set(x,y,z);m.name=name;root.add(m);return m
}
function pot(b,x,y,z,w,h,c){
 const rings=[[.55,0],[.76,.08],[1,.53],[.94,.71],[.57,.88],[.57,.94],[.64,.95],[.64,1],[.45,1],[.43,.81]]
 const k=(a,n)=>[x+sin(a)*w*rings[n][0],y+h*rings[n][1],z+cos(a)*w*rings[n][0]]
 for(let i=0;i<14;i++)for(let j=1;j<rings.length;j++){
  const a=tau*i/14,d=tau*(i+1)/14
  b.quad(k(a,j-1),k(d,j-1),k(d,j),k(a,j),j===6?brass:c,.84+.12*cos(a*2)+.121*j/8)
 }
 b.ell(x,y+.783*h,z,w*.534,.02,w*.534,ebony,13,4)
}
export function herbRoom92(root){
 const room=mount(root,'百草・分藥臺',0,decks[3],0)
 const r=random(48192),b=batch(),gl=batch(),tag=batch(),sack=batch(),stalk=batch()
 const line=(a,d,w,c)=>b.beam(a,d,w,c,9),halos=[]
 const counter=-4.991,Z=1.27
 b.box(-7.19,1.336,.48,.324,2.693,7.811,ebony)
 for(let j=-5;j<=5;j++)for(let k=0;k<6;k++){
  const z=j*.691+.48,y=.412+k*.358
  const c=[0x833b26,0x9d4a2a,0x803024,0xaf5a33][Math.floor(4*r())]
  b.box(-6.937,y,z,.368,.336,.665,c)
  b.box(-6.738,y,z,.021,.251,.556,nut)
  b.box(-6.721,y+.035,z,.019,.135,.214,k%2?cream:0xf1bc76)
  for(let n=0;n<3;n++)b.box(-6.709,y+.022+r()*.044,z+(n-1)*.044,.014,.048+.045*r(),.011,red)
  line([-6.72,y-.082,z],[-6.628,y-.082,z],.027,brass)
  b.ell(-6.61,y-.085,z,.024,.04,.069,gilt,7,4)
 }
 for(const y of [.18,2.46,2.566])b.box(-6.951,y,.458,.782,.098,7.918,y>2.48?brass:nut)
 for(const s of [-1,1]){
  const z=Z+s*2.33
  b.box(-5.67,.482,z,2.811,.945,.167,red)
  b.box(-5.67,.978,z,2.891,.084,.207,nut)
  b.box(counter,1.451,z,.17,2.912,.161,red)
  for(const h of [.22,1.392,2.507,2.705])b.box(counter,h,z,.192,.042,.191,brass)
  line([counter,2.37,z],[counter,2.743,z-s*.44],.057,nut)
  const d=z-s*.454
  line([counter,2.69,d],[counter,2.163,d],.022,ebony)
  gl.ell(counter,2.014,d,.174,.283,.174,0xffc465,15,8)
  for(const v of [-1,1])b.beam([counter,2.015+v*.226,d],[counter,2.015+v*.296,d],.112,red,12)
  halos.push([counter+.13,2.014,d,1.636,2.134,0xffb651])
 }
 b.box(counter,2.779,Z,.232,.161,5.547,ebony)
 b.box(counter,2.713,Z,.247,.031,5.388,gilt)
 b.box(counter,.452,Z,1.052,.832,4.555,nut)
 for(let i=-13;i<=13;i++)b.box(counter+.538,.475,Z+i*.164,.048,.674,.157,i%2?0x99452d:0x833928)
 b.box(counter,.871,Z,1.316,.124,4.631,0xbd6e3d)
 b.box(counter+.66,.863,Z,.018,.043,4.646,gilt)
 const drawers=[]
 for(const s of [-1,1]){
  const z=Z+s*.364,dr=batch()
  b.box(counter+.576,.606,z,.067,.361,.663,ebony)
  dr.box(0,0,0,.066,.286,.602,0xad502c)
  dr.box(.04,0,0,.031,.211,.524,nut)
  dr.ell(.091,0,0,.061,.04,.103,brass,10,5)
  dr.box(-.231,-.106,0,.434,.052,.601,nut)
  for(const d of [-1,1])dr.box(-.227,-.009,d*.281,.418,.216,.044,0xb05e33)
  for(let j=0;j<12;j++)dr.ell(-.151-r()*.208,-.014+r()*.071,(r()-.5)*.375,.06,.037,.041,s<0?0x839a47:0xe3a541,7,4)
  const drawer=dr.attach(room,mat(),'有松針與柚皮的藥斗')
  drawer.position.set(counter+.601,.606,z);drawers.push(drawer)
 }
 // Kettle, bronze scales, ceramic jars and drying racks.
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=counter-.199+(i%2)*.35,z=Z+s*(1.095+i*.427)
  pot(b,x,.934,z,.211-.023*i,.273+.079*i,[0x42766b,0x794133,0x315465][i])
  for(let j=0;j<4;j++){
   const px=x+(r()-.5)*.334,py=1.49+.1*i+r()*.24,pz=z+(r()-.5)*.238
   line([x,1.103,z],[px,py,pz],.013,0x738848)
   for(let k=0;k<3;k++)b.ell(px+r()*.085,py-.078*k,pz,.085-.012*k,.022,.056,j%2?0x8d9648:0xb08842,8,4)
  }
 }
 for(let i=-5;i<6;i++){
  const x=counter-.482,z=Z+i*.304,y=2.095+r()*.227
  line([x,2.78,z],[x,y,z],.008,brass)
  for(let k=0;k<6;k++){
   const px=x+(r()-.5)*.17,pz=z+(r()-.5)*.204
   line([x,y,z],[px,y-.183,pz],.01,0x82663f)
   b.ell(px,y-.165-r()*.132,pz,.027,.109,.045,i%2?0xc99647:0x6d894c,7,4)
  }
 }
 const sx=counter+.097,sz=Z-.287
 b.ell(sx,.974,sz,.198,.047,.198,nut,16,4)
 line([sx,.983,sz],[sx,1.611,sz],.027,brass)
 b.ell(sx,1.642,sz,.054,.052,.054,gilt,8,5)
 line([sx,1.564,sz-.417],[sx,1.605,sz+.417],.021,gilt)
 for(const s of [-1,1]){
  for(const step of [-1,1])line([sx,1.581+s*.02,sz+.386*s],[sx+.11*step,1.231-s*.022,sz+.386*s],.006,brass)
  b.ell(sx,1.223-s*.022,sz+.386*s,.167,.037,.161,brass,14,6)
 }
 // A folded label drops inside a segmented copper chute. Interior remains dark.
 const chute=Z+.742,cx=counter+.291
 b.beam([cx,.082,chute],[cx,1.119,chute],.117,teal,16)
 for(let i=0;i<3;i++)b.beam([cx,1+i*.041,chute],[cx,1.04+i*.041,chute],.154+.031*i,brass,16)
 b.ell(cx,1.129,chute,.182,.012,.18,ebony,18,5)
 tag.box(0,0,0,.045,.261,.15,0xd7a25c);tag.ell(.027,.076,0,.012,.027,.024,gilt,9,5)
 tag.box(.026,-.044,0,.011,.121,.052,red)
 const token=tag.attach(room,mat(),'墜入送藥管的木牌')
 token.position.set(cx,1.348,chute);token.visible=false
 b.attach(room,mat(),'抽屜、桿秤、藥束與青瓷');gl.attach(room,glow(),'藥燈')
 haloes(room,halos,{value:.268})
 const east=eastWing(root)
 let age=100,which=0
 return {spot:{x:-3.68,z:Z,tx:counter,tz:Z,label:'百草藥房',verb:'送一枚藥湯牌'},
  send(type){which=type;age=0},
  tick(dt,p,dusk){
   age+=dt
   room.visible=p.y>7||p.x>1&&p.z<9
   drawers.forEach((m,i)=>m.position.x=counter+.601+(i===which-1?.287:0)*(ease(age/.41)-ease((age-1.95)/.5)))
   token.visible=age>.34&&age<1.67
   token.position.y=1.153+.341*ease((age-.34)/.38)-.576*ease((age-1.097)/.534)
   token.rotation.z=.184*sin(age*6)
   east.tick(dt,p,dusk)
  },
  blocked(i,x,z){return i===3&&x<-4.196&&z> -1.392&&z<3.856||i===3&&x<-6.361&&z>-3.669&&z<4.414||east.blocked(i,x,z)},
  ...east.actions}
}

function eastWing(root){
 const x=13.855,z=1.047
 const names=['','東廊・曬衣間','東廊・聽風間','東廊・紙燕閣'],verbs=['','拉動曬衣繩','輕撥風鈴','放飛紙燕']
 const sections=[]
 for(let i=1;i<=3;i++){
  const base=mount(root,names[i],x,decks[i],z),b=batch(),gl=batch(),hang=[]
  // Archways, storage bays and staggered recesses. Keep a clear route
  // between the lantern posts and the open handrail of the light well.
  for(const d of [-1,1]){
   const v=2.624*d
   b.box(.48,1.234,v,2.429,2.465,.108,0xa06b47)
   for(let j=-3;j<=3;j++)b.box(.42+j*.339,1.273,v,.049,2.55,.152,red)
   for(let j=0;j<5;j++)b.box(.48,j*.53+.21,v,2.52,.062,.158,nut)
   b.box(-.748,1.455,v,.162,2.93,.21,red)
   b.box(-.753,2.56,v,.169,.133,.393,brass)
   for(let j=0;j<4;j++){
    const a=v+d*(1.981+j*1.212)
    if(a>7.5||a< -10.2)continue
    b.box(1.067,.395,a,.98,.063,1.161,nut)
    for(const s of [-1,1])b.box(.871,.189,a+s*.438,.064,.398,.124,red)
    if(i===1)for(let k=0;k<4;k++)b.box(1.034,.472+k*.106,a,.621,.099,.641,k%3?0xdcd6b2:teal)
    else pot(b,1.014,.425,a,.237+.015*j,.398+.066*j,i===2?teal:0xac542e)
   }
   b.beam([-.73,2.642,v],[1.17,2.642,v],.084,nut,8)
   gl.ell(-.86,2.096,v,.142,.241,.149,0xffbb61,12,8)
   b.beam([-.86,2.332,v],[-.86,2.643,v],.022,ebony)
   b.beam([-.86,1.818,v],[-.86,1.896,v],.085,brass)
  }
  b.box(-.733,2.698,0,.169,.221,5.541,nut)
  b.box(-.824,2.647,0,.025,.036,5.539,gilt)
  b.beam([-.415,2.313,-2.627],[-.415,2.313,2.627],.032,brass,8)
  b.box(-.23,.417,0,.785,.831,4.872,red)
  b.box(-.245,.837,0,.897,.104,4.971,brass)
  for(let j=-8;j<=8;j++)b.box(-.633,.426,j*.274,.082,.707,.251,j%2?nut:0x853b2b)
  for(let j=-2;j<=2;j++){
   const m=mount(base,names[i]+'・'+j,-.415,2.3,j*.904),g=batch()
   if(i===1){
    for(let n=0;n<12;n++)for(let k=0;k<6;k++){
     const f=(u,t)=>[.067*sin(u*.88)+.013*t*t,-.041-.163*t-.011*sin(u*.724),.063*(u-6)]
     g.quad(f(n,k),f(n+1,k),f(n+1,k+1),f(n,k+1),k===4?(j%2?red:teal):cream,.9+.083*sin(n))
    }
    for(const s of [-1,1])g.box(0,-.034,s*.263,.091,.139,.039,brass)
   }else if(i===2){
    const a=.262+.116*(j%2)
    g.beam([0,0,0],[0,-a,0],.008,nut)
    g.ell(0,-a-.106,0,.136,.105,.136,j%2?0x5a9891:brass,15,8)
    g.beam([0,-a-.09,0],[0,-a-.281,0],.01,ebony)
    g.ell(0,-a-.231,0,.039,.039,.039,red,8,4)
    g.box(0,-a-.48,0,.008,.403,.109,j%2?0xf4c780:cream)
    g.box(-.005,-a-.585,0,.007,.104,.039,red)
   }else{
    m.userData.sail=paperArc92(j+2)
    b.box(-.211,.898,j*.904,.674,.014,.415,nut)
    b.box(-.211,.906,j*.904,.61,.005,.354,brass)
    for(const s of [-1,1]){
     g.quad([-.34,0,0],[.102,.071,0],[.326,-.017,s*.117],[.053,-.044,0],s<0?cream:0xe89a66)
     const ridge=[-.046,.135,s*.226],tip=[.211,.172,s*.428],heel=[.079,0,0]
     const fold=(a,b,u)=>a.map((value,n)=>value+(b[n]-value)*u)
     const a=fold(ridge,tip,.64),d=fold(heel,tip,.78)
     g.quad([-.119,0,0],ridge,a,d,s<0?0xfff3db:0xfffbeb)
     g.quad([-.119,0,0],d,heel,heel,0xffde98)
     g.quad(a,fold(a,tip,.42),fold(d,tip,.42),d,0xb83220)
     g.quad(fold(a,tip,.42),tip,tip,fold(d,tip,.42),0xfff6d9)
    }
   }
   const mesh=g.attach(m,mat(),verbs[i]);hang.push(m)
   if(i===3){
    // When a swallow crosses the space between the shoulder and the
    // shelf, fade only that sheet instead of cutting through its wings.
    const paper=mesh.material
    paper.emissive.setHex(0x493624)
    paper.transparent=true;paper.forceSinglePass=true
    mesh.onBeforeRender=(_,scene,camera)=>{
     const a=mesh.matrixWorld.elements,v=camera.matrixWorld.elements
     const k=ease((hypot(a[12]-v[12],a[13]-v[13],a[14]-v[14])-.68)/.59)
     paper.opacity=k;paper.depthWrite=k>.997
    }
   }
  }
  b.attach(base,mat(),names[i]);gl.attach(base,glow(),'門燈')
  sections.push({i,base,hang,t:0,age:20})
 }
 return {
  blocked(i,a,d){return a>x-.983&&abs(d-z)<2.9||a>x+.33&&abs(d-z)<9.07},
  actions:{
   near:(i,p)=>i&&hypot(p.x-12.21,p.z-z)<1.36,
   face:(i,p)=>({yaw:atan2(x-p.x,z-p.z),pitch:-.177}),
   label:i=>verbs[i],eastName:i=>names[i],
   use(i,onStart){
    if(i===3&&sections[2].age<restTag)return '回頭看，牠們正繞著燈籠飛。'
    if(i<3&&sections[i-1].age<1.64)return i===1?'給風一點時間，白巾還在飄。':'聽，最後一只風鈴還在響。'
    onStart?.();sections[i-1].age=0;return ['','白巾一張張鼓了起來。','簷下的風從這頭一路響到那頭。','跟著紙燕轉身，望向燈井。'][i]}
  },
  tick(dt,p){
   for(const s of sections){
    s.age+=dt;s.t+=dt;s.base.visible=Math.abs(p.y-1.56-decks[s.i])<5.41||p.x<6
    if(!s.base.visible)continue
    for(const [j,m] of s.hang.entries()){
     const u=max(0,s.age-j*.18),a=min(1,u*4.7)*Math.exp(-u*.713)
     if(s.i<3){
      m.rotation.z=.038*sin(s.t*2.06+j)+a*(s.i===1?-.84*sin(u*3.23):.69*sin(u*8.67))
      m.rotation.x=.028*cos(s.t*1.42+j)+.31*a*cos(u*5.51)
     }else m.userData.sail(m,s.age)
    }
   }
  }
 }
}
