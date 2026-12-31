import {flags104} from './shore-art104.mjs.js'
import {shore104} from '../shore104.mjs.js'
// East high road. One survey point for the rotating optic, real masonry
// opening, walkable lookout and outer gallery. Local +Z faces the shelf.
import * as T from '../vendor/three.module.min.js'
import {batch,random,shade,sin,cos,PI,tau,min,max} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {iron,paper,mahogany,cedar,blue,brass,linen} from '../quays.mjs.js'
import {keeperStone52} from '../art/bluffs52-watch.mjs.js'
import {windShelf} from './east-shelf.mjs.js'
const X=60,Z=7,step=tau/48
const brick=0xa94932,white=0xe6dac5,stone=0x908472,moss=0x426562,slate=0x2f484a,ivory=0xffe8b4
const S=t=>max(0,min(1,t))
const ease=t=>S(t)**2*(3-2*S(t))
function shell(o,Y){
 const b=o.main,t=o.trim,n=o.near,r=random(11771)
 const P=(a,h,w)=>[X+w*sin(a),Y+h,Z+w*cos(a)]
 function belt(a,u,w,v,s,c,k=.97){
  const d=a+step
  b.quad(P(a,u,w),P(d,u,w),P(d,v,s),P(a,v,s),c,k)
 }
 // Each jamb, lintel and window sill has depth. A traveller looking
 // through the open sash and a flying visitor see the same room.
 for(let j=-24;j<24;j++){
  const a=j*step,e=a+step,d=a+step*.5
  const door=j>=-12&&j< -8,window=j>=-6&&j<6,port=j>=11&&j<=13
  const bottom=door?-.24:window?(Math.abs(j+.5)<2?.545:.626):port?.953:-.69
  const top=door?4.13:window?3.74:port?3.33:-.5
  const bay=door||window||port
  const c=shade(white,.911+.111*r()),inner=shade(0xdac9a2,.83+.087*r())
  const panel=(u,v)=>{
   const w=h=>10.39-.062*h
   belt(a,u,w(u),v,w(v),c)
   b.quad(P(e,u,9.32),P(a,u,9.32),P(a,v,9.32),P(e,v,9.32),v<=1?moss:inner,.84)
  }
  if(!door){
   const h=bay?bottom:5.59
   panel(.52,h)
   belt(a,-1.77,10.74,.39,10.58,shade(stone,.89+.18*r()))
   belt(a,.39,10.58,.53,10.32,0xb5a186)
   b.quad(P(e,-.71,9.32),P(a,-.71,9.32),P(a,.53,9.32),P(e,.53,9.32),slate)
   const u=j<0?-j:j
   if(u%3===1||j===-6||j===11){
    t.beam(P(a,-.34,10.67),P(a,.39,10.59),.026,0x64584d,5)
   }
  }
  if(bay){
   panel(top,5.59)
   for(const h of [bottom,top]){
    if(door&&h===bottom)continue
    t.quad(P(a,h,9.18),P(e,h,9.18),P(e,h,10.57),P(a,h,10.57),h===bottom?0xbeae92:0xad976e)
    for(const w of [9.18,10.57])t.beam(P(a,h,w),P(e,h,w),.082,slate,6)
   }
   if(!door){
    if(j===-6||j===-3||j===3||j===6||j===11||j===13){
     t.beam(P(a,bottom,9.74),P(a,top,9.74),.117,moss,8)
     n.beam(P(a,bottom,9.62),P(a,top,9.62),.041,0x719082,5)
    }
    t.beam(P(a,top-.59,9.74),P(e,top-.59,9.74),.072,moss,6)
    n.beam(P(a,top-.59,9.74),P(a,top,9.74),.042,iron,5)
   }
  }
  if([-12,-8,-6,6,11,14].includes(j)){
   const lo=j===-12||j===-8?-.12:j===11||j===14?.953:.626,hi=j===-12||j===-8?4.13:j===11||j===14?3.33:3.74
   t.quad(P(a,lo,9.23),P(a,lo,10.49),P(a,hi,10.49),P(a,hi,9.23),0xb7a585)
   t.beam(P(a,lo,10.43),P(a,hi,10.43),.137,moss,7)
   t.beam(P(a,lo,9.29),P(a,hi,9.29),.102,slate,7)
  }
  if(!door)o.lot(X+9.85*sin(d),Z+9.85*cos(d),1.39,1.115,Y-1.61,Y+5.71,-d)
  const stack=[
   [5.58,10.09,white],[5.83,10.37,0xbda993],[6.18,10.38,white],[6.42,9.94,0xb6a087],
   [7.46,9.85,white],[15.94,9.11,brick],[26.57,8.27,white],[35.63,7.64,brick],
   [40.78,7.27,white],[44.32,7.04,white],[48.92,6.69,white],[49.88,6.95,brick],
   [50.13,7.56,iron],[51.94,9.56,slate],[52.56,9.67,iron],[52.68,9.67,0xbaa078]
  ]
  let [u,w]=stack[0]
  const k=.963+.038*r()+.014*sin(a*3)
  for(let i=1;i<stack.length;i++){
   const [h,l,c]=stack[i]
   belt(a,u,w,h,l,c,k)
   u=h;w=l
  }
  t.beam(P(a,5.11,9.15),P(e,5.11,9.15),.19,mahogany,6)
  if(j%3===0){
   t.beam(P(a,5.17,9.32),P(a,5.17,1.37),.195,0x644220,5,.262)
   t.beam(P(a,47.42,6.77),P(a,51.72,9.21),.129,iron,6,.21)
   t.beam(P(a,52.56,9.15),P(a,54.55,9.15),.099,iron,6)
  }
  for(const v of [53.17,54.55])t.beam(P(a,v,9.15),P(e,v,9.15),.069,iron,6)
 }
 // Physical ceiling and upper drum. No collision cylinder in the room.
 for(const [l,h,r] of [[5.12,7.76,10.27],[7.76,16,9.64],[16,27,8.94],[27,36,8.07],[36,50.12,7.32],[50.12,54.63,9.63],[54.63,63.86,5.98],[63.86,69.8,3.26]])o.solid(X,Z,r,Y+l,Y+h)
 t.beam(P(0,5.32,0),P(0,5.61,0),9.56,0x9b7e5e,48)
 b.beam(P(0,52.56,0),P(0,52.69,0),9.66,0x715f4b,48)
 keeperStone52(o,Y)
}

function lantern(o,Y){
 const b=o.main,t=o.trim,glass=batch(),optics=batch(),prisms=batch()
 const P=(a,h,w)=>[X+w*sin(a),Y+h,Z+w*cos(a)]
 const span=PI/8
 b.beam(P(0,52.63,0),P(0,53.96,0),6.29,brick,32,5.96)
 b.beam(P(0,53.89,0),P(0,54.28,0),6.37,slate,32)
 b.beam(P(0,60.84,0),P(0,61.26,0),6.63,iron,32,6.95)
 b.beam(P(0,61.21,0),P(0,62.39,0),7.12,0x285554,32,5.27)
 b.beam(P(0,62.35,0),P(0,65.28,0),5.31,0x346462,32,1.01)
 t.beam(P(0,65.14,0),P(0,66.53,0),1.09,iron,16,.82)
 t.beam(P(0,66.4,0),P(0,69.53,0),.321,iron,8,.097)
 t.ell(X,Y+68.73,Z,.473,.578,.473,brass,11,6)
 for(let i=0;i<16;i++){
  const a=i*span,d=(i+1)*span
  t.beam(P(a,54.12,5.91),P(a,60.92,5.91),.171,iron,6)
  t.beam(P(a,61.36,7.08),P(a,62.42,5.31),.093,0x426d63,5)
  t.beam(P(a,62.42,5.31),P(a,65.34,1.02),.094,0x52857a,5)
  for(const h of [54.35,60.43])t.beam(P(a,h,5.91),P(d,h,5.91),.092,moss,6)
  glass.quad(P(a,54.21,5.89),P(d,54.21,5.89),P(d,60.97,5.89),P(a,60.97,5.89),0x86c9ca)
 }
 const glazing=glass.attach(o.frame,new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,
  opacity:.175,side:T.DoubleSide,shininess:39,specular:0xd8eee4}),'塔燈・玻璃罩')
 const rotor=new T.Group();rotor.name='塔燈・雙向透鏡';o.frame.add(rotor)
 rotor.position.set(X,Y+57.44,Z)
 // The rings form two fluted bull's-eye lenses. Copper bands and the
 // central lamp are opaque so the silhouette survives at low sun angles.
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const h=2.85-.342*i,r=.366+i*.287
   for(let j=0;j<22;j++){
    const Q=(a,d,z)=>[d*sin(a*tau/22),d*cos(a*tau/22),s*z]
    prisms.quad(Q(j,r-.274,h+.134),Q(j+1,r-.274,h+.134),Q(j+1,r,h-.107),Q(j,r,h-.107),i%2?0xf2b755:0xf4cf85)
    if(i===7)optics.beam(Q(j,r,.5),Q(j+1,r,.5),.118,brass,6)
   }
  }
  optics.beam([2.41*s,-3.36,0],[2.41*s,3.37,0],.22,0x745431,8)
 }
 const mount=optics.attach(rotor,o.mat.trim,'塔燈・轉架')
 const lens=prisms.attach(rotor,new T.MeshBasicMaterial({color:0x805f45,vertexColors:true,side:T.DoubleSide}),'塔燈・稜環')
 const lamp=new T.Mesh(new T.SphereGeometry(1.07,14,9),new T.MeshBasicMaterial({color:0xffefb2}))
 rotor.add(lamp)
 const beam=new T.Mesh(new T.CylinderGeometry(1.59,25.4,378,25,18,true),
  new T.MeshBasicMaterial({color:0xffdf9f,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 beam.name='塔燈・巡海'
 beam.material.onBeforeCompile=s=>{
  s.vertexShader='varying float spanLight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n spanLight=smoothstep(0.,.84,uv.y)*(1.-.13*sin(uv.x*151.));')
  s.fragmentShader='varying float spanLight;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=spanLight*spanLight;')
 }
 beam.rotation.x=PI/2;beam.position.z=-190.65
 const other=beam.clone();other.rotation.x=-PI/2;other.position.z=190.65
 rotor.add(beam,other)
 const dark=new T.Color(0x74553c),lit=new T.Color(0xfff5da)
 let distance=0
 o.plans.push(d=>{
  distance=d
  glazing.visible=d<918**2;mount.visible=d<824**2
  if(d>=990**2){beam.visible=other.visible=false;lens.visible=lamp.visible=daylight.night>.03}
 })
 o.motions.push((a,t,p)=>{
  const local=shore104.signal('tower104',p,t)
  // Keep the autonomous night beacon independent of the player's SOS.
  a=local<Infinity?local+1:Math.hypot(p.x-9542,p.z-2848)<4?a:Infinity
  const manual=ease(a/.428)*ease((32-a)/1.46)
  const switched=max(manual,daylight.night*.92)
  // Keep absolute rotation when a player relights the lamp mid-sweep.
  rotor.rotation.set(-.126,PI+.47+t*.591,0,'YXZ')
  beam.visible=other.visible=lamp.visible=switched>.003
  lens.visible=distance<894**2||lamp.visible
  lens.material.color.copy(dark).lerp(lit,switched)
  beam.material.opacity=switched*(.128+.022*sin(t*2.1)+.061*daylight.rain)
 })
}
function logbook(o,Y){
 const b=o.trim,n=o.near
 // Floor follows the same survey as walking even at the open threshold.
 for(let j=0;j<48;j++){
  const P=(a,r)=>{
   const u=X+r*sin(a*step),v=Z+r*cos(a*step)
   return [u,o.y(u,v)+.037,v]
  }
  for(let k=0;k<6;k++){
   const s=.006+k*1.56,e=s+1.562
   b.quad(P(j,s),P(j+1,s),P(j+1,e),P(j,e),(k+j)%3===0?0x8a6042:0x946e51)
  }
 }
 // Working chart table and brass azimuth circle by the sheltered wall.
 const x=X+3.43,z=Z-3.84,t=Y+1.163
 b.box(x,t-.085,z,4.85,.171,2.17,0xa46938)
 for(let s of [-1,1])for(let v of [-1,1]){
  const u=x+2.06*s,w=z+.829*v
  b.beam([u,Y-.21,w],[u,t-.139,w],.111,mahogany,6)
 }
 b.box(x,t-.342,z,4.509,.47,1.96,mahogany)
 for(let s of [-1,1]){
  n.box(x+s*1.098,t-.34,z+.98,2.116,.457,.122,cedar)
  n.beam([x+s*1.098,t-.342,z+1],[x+s*1.098,t-.342,z+1.113],.063,brass)
 }
 o.lot(x,z,4.88,2.2,Y-.2,t)
 n.box(x-.64,t+.024,z,3.03,.041,1.78,0xd9c18b)
 for(let s of [-1,1])n.beam([x-.64+s*1.51,t+.157,z-.916],[x-.64+s*1.51,t+.157,z+.916],.127,linen,10)
 for(let i=0;i<28;i++){
  const p=i=>[x-1.93+.092*i,t+.05,z-.052+.43*sin(i*.274)+.132*sin(i*1.071)]
  n.beam(p(i),p(i+1),.023,0x41636c,4,.023,false)
 }
 n.beam([x+1.61,t,z],[x+1.61,t+.137,z],.548,brass,23)
 n.beam([x+1.61,t+.137,z],[x+1.61,t+.159,z],.492,linen,23)
 for(let i=0;i<24;i++){
  const a=i*PI/12
  const p=r=>[x+1.61+r*sin(a),t+.169,z+r*cos(a)]
  n.beam(p(i%3?.446:.348),p(.473),.012,iron,4)
 }
 n.beam([x+1.609,t+.19,z-.377],[x+1.611,t+.19,z+.38],.043,brick,5,.021)
 // The chart is the local shoreline as surveyed, including the spit on
 // the east side. It hangs behind the work table rather than on the HUD.
 const A=2.584,Q=(u,h,w=8.83)=>[X+w*sin(A)+u*cos(A),Y+h,Z+w*cos(A)-u*sin(A)]
 n.quad(Q(-2.19,1.75),Q(2.19,1.75),Q(2.19,4.12),Q(-2.19,4.12),0x376469)
 function coastline(j){
  let lo=22,hi=220
  for(let i=0;i<9;i++){
   const c=(lo+hi)*.5
   if(o.y(j*5.3-160,c)>0)lo=c;else hi=c
  }
  return 3.24-(lo-97)*.0081
 }
 let prev=coastline(0)
 for(let i=1;i<80;i++){
  const k=coastline(i),u=-2.131+i*.054
  n.quad(Q(u,prev,8.79),Q(u+.054,k,8.79),Q(u+.054,4.12,8.79),Q(u,4.12,8.79),0xcbb789)
  n.beam(Q(u,prev,8.751),Q(u+.054,k,8.751),.018,linen,4,.018,false)
  prev=k
 }
 for(const h of [1.75,4.12])n.beam(Q(-2.31,h,8.797),Q(2.31,h,8.797),.117,cedar,7)
 for(const j of [-1,1])n.beam(Q(j*2.18,1.77,8.797),Q(j*2.18,4.09,8.797),.067,mahogany,6)
 for(let i=0;i<16;i++){
  const u=(i/16)*tau,r=i%4===0?.32:.193
  n.beam(Q(1.56,2.32,8.77),Q(1.56+r*cos(u),2.32+r*sin(u),8.77),i%4===0?.028:.014,i===4?brick:linen,4,.009)
 }
 // Open slatted shutters frame the sea, with the centre kept clear.
 for(const s of [-1,1]){
  const a=s*5.25*step,q=(u,h)=>[X+9.14*sin(a)+u*cos(a),Y+h,Z+9.14*cos(a)-u*sin(a)]
  for(let i=0;i<12;i++)n.beam(q(-.64,.948+.187*i),q(.64,.948+.187*i),.103,moss,5)
  for(let u of [-.687,.687])b.beam(q(u,.721),q(u,3.239),.081,slate,6)
 }
 // Engine-room clock, linen-covered cable drums and a suspended lamp.
 for(let j=0;j<2;j++){
  let u=X-3.06+j*1.94,w=Z-7.13
  for(let h of [.107,1.29])b.beam([u,Y+h-.057,w],[u,Y+h+.057,w],.812,cedar,14)
  b.beam([u,Y+.134,w],[u,Y+1.26,w],.683,0x786348,13)
  for(let i=0;i<10;i++)n.beam([u,Y+.171+i*.113,w],[u,Y+.249+i*.113,w],.698,0xa38d69,13)
  o.solid(u,w,.81,Y-.18,Y+1.36)
 }
 const L=X-.66
 b.beam([L,Y+3.4,Z-8.9],[L,Y+3.4,Z-9.39],.89,iron,23)
 n.beam([L,Y+3.4,Z-8.83],[L,Y+3.4,Z-8.91],.797,linen,23)
 n.beam([L,Y+3.41,Z-8.821],[L+.422,Y+3.68,Z-8.821],.042,iron,6)
 n.beam([L,Y+3.41,Z-8.821],[L-.159,Y+4.01,Z-8.821],.036,iron,6)
 b.beam([X,Y+3.67,Z],[X,Y+5.41,Z],.047,iron)
 b.beam([X,Y+3.52,Z],[X,Y+3.95,Z],.716,0x23646c,18,.194)
 o.lit.ell(X,Y+3.483,Z,.594,.18,.594,0xffc372,15,7)
}

export function eastWatch52(o){
 const Y=o.y(X,Z)
 shell(o,Y);lantern(o,Y);logbook(o,Y)
 windShelf(o)
 flags104(o)
 o.mark(X,Z,24,24,.61)
}
