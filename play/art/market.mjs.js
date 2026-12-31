import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,PI,tau,max,min,abs,hypot,shade} from '../sculpt.mjs.js'
import {plantation,talus} from './canopy.mjs.js'
import {field} from './verge.mjs.js'
import {lampInk,haloes} from './lamplight.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const clay=[0xa54a31,0xbe965b,0x956444,0x9a4230,0xbb7455,0xb3a271,0x825947]
const boards=[0x51251b,0x66372b,0x7c3e29,0x502522,0x935333]
const curtains=[0x184451,0x963225,0x40412e,0x533047,0x86492f]
const stone=[0x90746b,0x786667,0x766464,0x896d5f,0x7f6864]
const dish=[0xba4930,0xed934b,0xecc38b,0x82762b,0xe6c766]
const wood=0x613624,tile=0x3c3437,night=0x211d26
// Floor and wall treatments vary by trade. The accessible corridor remains
// the existing 4.70 m clear strip with no new collision or shortcut.
export function market(scene,floorAt,progress){
 const stalls=new T.Group();scene.add(stalls)
 const b=batch(),e=batch(),lamps=batch(),awning=batch(),grass=[],plants=[],rocks=[],lanterns=[],kettles=[],help=[]
 const brush=batch(),r=random(873201),pick=palette=>palette[Math.floor(palette.length*r())]
 const cookMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
 const hang=(x,y,z,h,t,rad=.28)=>{
  // Folded, translucent paper over internal ribs.
  const p=(a,t)=>[x+rad*sin(a)*(.58+.42*sin(t*PI)**.65),y+(t-.5)*h,z+rad*cos(a)*(.58+.42*sin(t*PI)**.65)]
  for(let i=0;i<12;i++){
   const a=i*tau/12,c=a+tau/12
   for(let j=0;j<10;j++){
    const u=j/10,v=(j+1)/10
    lamps.quad(p(a,u),p(a,v),p(c,v),p(c,u),t,.63+.4*sin(u*PI))
    b.beam(p(a,u),p(c,u),.008,0x98371a,4)
   }
  }
  for(const s of [-1,1])b.beam([x,y+s*h*.48,z],[x,y+s*h*.57,z],rad*.72,0x372632,10)
  lanterns.push([x,y,z,3.84*rad/.28,4*h/.82,t])
 }
 // Arris and joints follow the exact slope of the causeway.
 for(let i=0;i<62;i++){
  const z=65+i*.5,split=i%2?.23:.06
  for(let side of [-1,1]){
   let a=0
   for(let j=0;j<7&&a<2.72;j++){
    const d=min(2.72,a+(j?.43+r()*.57:split+r()*.69))
    const P=(q,u)=>[4+side*q,floorAt(z+u)+.013,z+u]
    b.quad(P(a+.008,.007),P(a+.008,.492),P(d-.008,.492),P(d-.008,.007),pick(stone))
    a=d
   }
   b.box(4+side*2.698,floorAt(z+.25)+.044,z+.25,.126,.124,.489,0x534741)
  }
 }
 const sides=[[-1,[2,4,1,0,3]],[1,[3,1,0,4,2]]]
 for(const [s,styles] of sides)for(let j=0;j<5;j++){
  const z=69+j*5.94,x=4+s*(4.57+r()*.56),h=5.67+1.45*styles[j]+r()*.92,W=5.892
  const f=styles[j],coat=pick(clay),fabric=curtains[f],timber=pick(boards)
  const P=(d,y,u=0)=>[x+s*d,y,z+u]
  const box=(d,y,u,D,H,U,c,B=b)=>B.box(...P(d,y,u),D,H,U,c)
  const strut=(A,C,R,c=timber,n=6)=>b.beam(P(...A),P(...C),R,c,n)
  // Recessed shop floor with a kitchen, storage shelves, upper dwelling.
  box(4,.04,0,8.22,.26,W,0x674a37)
  box(5.97,1.94,0,4.06,3.78,W,0x68352a)
  box(4,(3.36+h)*.5,0,8,h-3.33,W,coat)
  box(1.88,3.28,0,6.49,.13,W,0x6b3925)
  box(3.74,1.88,0,.28,2.21,4.96,f===4?0xf1b06b:0xd37b37,e)
  for(let k of [-1,1]){
   box(2,1.69,k*2.83,4.49,3.28,.19,coat)
   for(const l of [-1.02,0,1.56,3.6]){
    box(l,1.73,k*2.715,.151,3.58,.188,timber)
    box(l,.31,k*2.715,.27,.47,.26,0x54413a)
   }
   strut([-1,2.41,k*2.71],[-1.64,3.18,k*2.71],.078)
   for(let y=3.48;y<h-.24;y+=2.59)box(-.12,y,k*2.69,.23,2.87,.19,timber)
   box(3.1,h*.5,k*2.92,6.4,h,.128,timber)
  }
  for(let k=0;k<4;k++){
   const v=.58+k*.601
   box(3.46,v,0,.82,.093,5.49,wood)
   for(let l=-4;l<5;l++){
    if(r()<.26)continue
    const q=l*.54+r()*.084,H=.16+r()*.28
    b.beam(P(3.19,v+.05,q),P(3.19,v+H,q),.126,pick([0x34594f,0xeab777,0x783b21,0xe6e4c0]),8,.169)
    b.beam(P(3.19,v+H,q),P(3.19,v+H+.083,q),.093,wood,7,.055)
   }
  }
  // Two distinctly pitched tiled eaves, turned-up corners and bargeboards.
  for(const top of [false,true]){
   const H=top?h:3.31,E=top?-.91-r()*.52:-1.55-r()*.31
   const tileAt=(t,q)=>P(E+(top?4.11-E:.97-E)*t,H+(.27+1.08*t)*t*(top?1:.38)+.207*(q/3.16)**6,q)
   if(top)b.quad(tileAt(1,-3.14),tileAt(1,3.14),P(8.41,H,3.14),P(8.41,H,-3.14),tile)
   for(let i=0;i<27;i++){
    const a=-3.145+i*.233,k=a+.233
    for(let d=0;d<3;d++){
     const m=d/3,n=m+1/3
     b.quad(tileAt(m,a),tileAt(n,a),tileAt(n,k),tileAt(m,k),i%3===0?0x373538:0x454450)
     b.beam(tileAt(m,a),tileAt(n,a),.054,0x524e55,7)
    }
    const y=tileAt(0,a)[1]
    box(E,y-.113,a,.164,.17,.243,0x412127)
    if(i%2===1)box(E+.41,y-.22,a,.986,.101,.113,wood)
   }
   if(top){
    strut([4.11,h+1.33,-3.27],[4.11,h+1.33,3.27],.21)
    const U=1.5+r()*3.1
    b.beam(P(U,h+.44,1.23),P(U,h+2.54,1.23),.23,0x483233,10,.24)
   }
  }
  for(let a=4.13;a<h-.82;a+=2.49){
   const row=Math.floor(a)
   box(-.18,a-.25,0,.4,.21,5.98,wood)
   for(let i=-2;i<=2;i++){
    const U=i*1.033
    const G=pick([0xffae51,0xffdb93,0xe67c2c,0xffbd81])
    const dark=(r()<.22||a>7.4&&r()<.45)
    box(-.067,a+.575,U,.153,1.367,.947,dark?night:G,dark?b:e)
    for(let l=0;l<6;l++)box(-.206,a+.575,U-.463+l*.184,.082,1.401,.03,l?0x53271c:timber)
   }
   for(let v of [-.13,.31,.816,1.29])box(-.184,a+v,0,.102,.045,5.22,timber)
   if((j+row)%3!==0){
    box(-.48,a-.24,0,1.05,.175,5.7,0x4e3023)
    box(-.92,a+.51,0,.088,.099,5.7,0x703920)
    for(let u=-2.69;u<=2.69;u+=.223)box(-.93,a+.11,u,.071,.813,.061,0x492926)
    if(f===3)for(let l=0;l<3;l++)plants.push(['Ivy',...P(-.721,a+.21,-1.68+l*1.48),.426,.74,.77,0x65713a,s])
   }
  }
  // The first view from the stream catches the ends of both rows. Carry
  // the structure round the corner instead of exposing a blank cutoff.
  if(j===4||j===0){
   const sgn=j===4?1:-1,back=sgn*2.986
   box(3.91,h/2-.21,back,8.31,h+.73,.25,coat)
   box(3.9,.29,back+.13*sgn,8.59,1.54,.417,0x685048)
   for(let k=0;k<=4;k++)box(k*2-.146,h/2,back+.177*sgn,.196,h+.152,.195,timber)
   for(let Y=1.55;Y<h-.85;Y+=2.659){
    box(3.91,Y-.52,back+.176*sgn,8.31,.143,.18,timber)
    for(let k=0;k<4;k++){
     const u=k*2+.847,lit=(k+Math.round(Y)+j)%3
     box(u,Y+.23,back+.175*sgn,1.31,1.411,.132,lit?0xff9941:night,lit?e:b)
     for(let i=-3;i<=3;i++)box(u+.214*i,Y+.23,back+.263*sgn,.042,1.51,.112,timber)
     box(u,Y-.51,back+.303*sgn,1.64,.132,.48,timber)
     box(u,Y+.934,back+.31*sgn,1.65,.086,.56,0x3a3334)
    }
   }
   box(3.97,h-.14,back+.22*sgn,8.76,.28,.47,wood)
   for(let i=0;i<22;i++){
    const X=i*.39,H=Math.max(.09,(1-Math.abs(X-4.12)/4.38)*1.33)
    box(X,h+H*.48,back,.384,H,.142,pick(boards))
   }
   strut([-.77,h-.21,back],[4.112,h+1.24,back],.146)
   strut([4.112,h+1.24,back],[8.4,h,back],.146)
   for(let i=0;i<22;i++){
    const u=i*.407-1.04
    const a=back+.35*sgn
    strut([u,3.826,a],[u,3.232,a+1.32*sgn],.23,0x483c40,7)
   }
   if(sgn>0){
    for(let i of [0,3,6.9]){
     const Z=back+.97
     hang(...P(i,2.484,Z),.96,i===0?0xffcc70:0xfe711e,.321)
     strut([i,2.968,Z],[i,3.58,Z],.042)
    }
    for(let q=0;q<9;q++){
     const u=1.86+q*.87
     plants.push(['Hedge',...P(u,-.06,3.77),1.224,.958+r(),1.45,0x627133,q])
    }
   }
  }
  // Stove, vessels, filled bowls, cupboards. Keep the end of the counter
  // behind the posts to make the openings readable at walking height.
  box(-.12,.672,0,1.48,1.063,4.61,wood)
  for(let i=-11;i<=11;i++)box(-.905,.73,i*.194,.107,.96,.187,pick(boards))
  box(-.141,1.183,0,1.711,.116,4.83,pick(boards))
  for(let l=-4;l<=4;l++){
   const u=l*.52
   if(f===2||f===4&&l>1){
    b.beam(P(-.48,1.246,u),P(-.48,1.55,u),.172,l%2?0xbd8256:0x2f4541,10,.177)
    b.beam(P(-.48,1.54,u),P(-.48,1.61,u),.198,0x632c1d,9,.12)
    continue
   }
   b.beam(P(-.59,1.236,u),P(-.59,1.37,u),.109,l%2?0xbfc4ad:0xd8cc98,14,.211)
   for(let i=0;i<6;i++){
    const a=2.4*i,R=.161*r()
    b.ell(...P(-.59+R*cos(a),1.41+r()*.061,u+R*sin(a)),.071,.061,.087,pick(dish),7,4,a)
   }
  }
  // Noren, separated hems, single stitched circle, rails and projecting signs.
  strut([-1.16,2.91,-2.78],[-1.16,2.91,2.78],.054)
  for(let n=-3;n<=3;n++){
   const u=n*.7,L=(f<2?.48:.79)+.084*sin(n*3.9)
   const F=(i,k)=>P(-1.16-.124*k+.048*sin(9*i+u*5),2.9-L*k+.019*sin(i*5+u),u+i*.339)
   for(let l=-5;l<5;l++)for(let m=0;m<3;m++){
    const i=l*.2,k=m/3
    awning.quad(F(i,k),F(i+.197,k),F(i+.197,k+1/3),F(i,k+1/3),fabric,.88+.113*sin(i*9+u))
   }
   if(n%2===0){
    const cir=(t,R)=>P(-1.31,2.9-L*.5+R*sin(t),u+R*cos(t))
    for(let l=0;l<16;l++)brush.beam(cir(l*PI/8,.139),cir((l+1)*PI/8,.139),.014,0xffd090,4)
   }
  }
  for(const k of [-1,1]){
   const d=-1.51,u=k*(2.063-.37*r())
   strut([d,2.75,u],[d,3.14,u],.021,night)
   hang(...P(d,2.399,u),f%2?.772:.96,f===0?0xffd176:f===2?0xff9c42:0xff5425)
   box(-.6,3.37,k*1.31,.26,.144,1.44,wood)
  }
  if(j!==0||s===1){
   const up=3.97+.24*f,u=(j%2?1:-1)*2.45
   strut([-.12,up+.91,u],[-2.1,up+.91,u],.07)
   box(-1.419,up,u,1.19,1.46,.138,0x652c20)
   for(let l of [-1,1]){
    box(-1.417,up+l*.64,u,1.06,.052,.178,0xe9a154)
    box(-1.417+l*.49,up,u,.052,1.271,.184,0xcf9c61)
   }
   // No pseudo text. Different utensils and botanical shop emblems.
   for(let l=0;l<=f+2;l++){
    const a=l*tau/(f+3)
    brush.ell(...P(-1.42+cos(a)*.225,up+sin(a)*.26,u+.084),.077,.128,.021,0xffdf9e,8,5)
   }
   brush.ell(...P(-1.42,up,u+.084),.103,.095,.047,0xffd591,9,6)
  }
  const steam=P(.147,1.512,1.28);kettles.push(steam)
  b.beam(P(.147,1.23,1.28),steam,.285,0x335050,13,.356)
  for(const q of [-1,1])b.beam(P(.147,1.527,1.28+q*.3),P(.147,1.53,1.28+q*.49),.048,wood,6)
  if(f===0||f===4||s===1&&j===3)help.push(innkeeper(stalls,cookMat,P(.94,.211,-.365),s,f))
  if(j<4){
   const u=2.79
   for(let k=0;k<f%3+1;k++){
    const v=P(-.49,.17+k*.492,u)
    b.beam(v,[v[0],v[1]+.49,v[2]],.259,0x9d6635,13,.28)
    for(const t of [.073,.387])b.beam([v[0],v[1]+t,v[2]],[v[0],v[1]+t+.054,v[2]],.281,0x3d322f,12)
   }
  }
 }
 // Forest and eroded stone banks beyond the line of shops.
 for(let s of [-1,1]){
  for(let i=0;i<86;i++){
   const z=95+r()*36,x=4+s*(6+r()*30),h=3+12*r(),y=floorAt(z)
   if(z<116&&abs(x-4)<18)continue
   if(s<0&&z<120&&x<-3)continue // sight line, pier and track
   plants.push([i%3?'Oak1':'Oak0',x,y-2.11,z,h*.52,h,h*.52,i%3?0x485835:0x637d42,r()*tau])
  }
  for(let i=0;i<214;i++){
   const u=3.94+19*r(),x=4+s*u,z=96+r()*22,y=floorAt(z)-.081-.039*(u-3.9)
   if(s<0&&z>101.26&&z<112.1)continue
   const h=.21+r()*.57
   if(i%4===1)rocks.push(['Granite'+(13+i%3),x,y-.24,z,h*1.38,h,h*1.63,0x856f59,i])
   else grass.push([x,y-.12,z,h*1.29,h*1.18,h,0xb4ac61,i])
  }
 }
 for(let s of [-1,1])for(let k=0;k<4;k++)lanterns.push([4+s*3.6,3.58+1.099*sin(k*1.06+.26),31+k*9.4,4.74,5.89,0xffb257])
 plantation(stalls,plants)(18);talus(stalls,rocks,finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'rock'))
 field(stalls,grass,'rush')
 const m=lampInk(new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide}),progress)
 b.attach(stalls,m,'坡街・茶房、菜攤、器皿與鋪石',true)
 const glow=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),paper=glow.clone()
 e.attach(stalls,glow,'居間紙窗與爐燈')
 lamps.attach(stalls,paper,'折紙壁燈')
 brush.attach(stalls,new T.MeshLambertMaterial({vertexColors:true}),'店徽與繡紋')
 const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),time={value:0}
 cloth.onBeforeCompile=s=>{
  s.uniforms.market47=time
  s.vertexShader='uniform float market47;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float hem47=clamp((2.89-position.y)*1.72,0.,1.);
    transformed.x+=.037*hem47*sin(position.z*4.+market47*2.91);
    transformed.y+=.021*hem47*sin(position.z*5.3+market47*2.24);`)
 }
 awning.attach(stalls,cloth,'有風的暖簾',true)
 const halo={value:.47},steam={value:.24}
 haloes(scene,lanterns,halo)
 const fog=haloes(stalls,Array.from({length:kettles.length*7},()=>[0,0,0,1,1,0xffd5a7]),steam,true)
 fog.m.frustumCulled=false
 return (z,t,x)=>{
  stalls.visible=z>14
  if(!stalls.visible)return
  time.value=t
  const night=progress.value
  glow.color.setScalar(.4+.83*night)
  paper.color.setScalar(.81+1.11*night);halo.value=.17+.272*night
  for(const update of help)update(z,t,x)
  for(let i=0;i<kettles.length*7;i++){
   const [X,Y,Z]=kettles[Math.floor(i/7)],u=(t*.36+i*.827)%1,W=.4+.881*u
   fog.move(i,X-.114+sin(u*6.2+i*3)*.203,Y+u*1.24,Z+.113*cos(i*3+u),W*(1-u*.56),W)
  }
  fog.m.instanceMatrix.needsUpdate=true
 }
}
// River otters at the counters turn to track a nearby traveller, then pick
// up a ladle. They remain behind the sill while serving.
function innkeeper(scene,material,point,side,style){
 const root=new T.Group();scene.add(root);root.position.set(...point);root.rotation.y=-side*PI/2
 const fur=style===0?0x574037:0x8a5235,cloth=curtains[style],face=batch(),body=batch()
 body.ell(0,.94,0,.356,.619,.286,cloth,18,12)
 for(let k of [-1,1]){
  body.beam([k*.23,.94,.202],[k*.11,1.436,.175],.054,0xe1c494,7)
  body.beam([k*.11,1.436,.175],[-k*.16,1.14,.271],.048,0xffdda1,6)
  face.ell(k*.204,.121,-.022,.078,.088,.068,fur,10,6)
  face.ell(k*.109,.038,.207,.028,.034,.019,0x120f0b,9,6)
  face.ell(k*.106,.046,.224,.011,.012,.009,0xffebc3,6,4)
  face.ell(k*.069,-.067,.21,.105,.083,.117,0xe5b881,11,7)
  for(let j=0;j<3;j++)face.beam([k*.118,-.064+j*.022,.29],[k*.308,-.086+.041*j,.33],.004,0xe1caa8,4,.002)
 }
 face.ell(0,0,0,.254,.246,.235,fur,20,15)
 face.ell(0,-.011,.317,.061,.047,.044,0x281a18,10,8)
 body.attach(root,material,'河岸茶房・店員')
 const head=face.attach(root,material,'回頭看客人'),arms=[]
 for(const k of [-1,1]){
  const a=batch()
  a.beam([0,0,0],[k*.077,-.36,.24],.134,cloth,11,.17)
  a.beam([k*.077,-.36,.24],[-k*.141,-.39,.56],.106,fur,10,.067)
  if(k>0)a.beam([-.14,-.46,.61],[-.14,-.14,.406],.021,wood,7)
  arms.push(a.attach(root,material,'盛湯動作'))
 }
 return (z,t,x=4)=>{
  const d=point[2]-z,a=sin(t*1.65+point[2]*.29),h=1-min(1,hypot(d,(x-4)*.5)/4)
  head.position.y=1.53+.023*a;head.rotation.y=side*min(.7,max(-.7,d*.42))*h+.21*a*(1-h)
  head.rotation.x=.06+(1-h)*(.18+.117*a)
  for(let j=0;j<2;j++){
   arms[j].position.set(j?.26:-.26,1.27+.016*a,.056)
   arms[j].rotation.x=-.36+(j?1:-1)*(.361+.14*h)*a-.19*h
  }
 }
}
