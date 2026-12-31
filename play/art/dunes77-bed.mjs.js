// Bonded courses by the well, horizontal ledges in the gorge and
// pressed clay shoulders in the square. All coordinates are measured
// against the active terrain and none introduce solid contacts.
import {sin,cos,abs,min,max,hypot,random,tau} from '../sculpt.mjs.js'
import {step as ease} from '../dune/basin.mjs.js'
import {gate} from './dunes77-soil.mjs.js'
import {dryLane} from '../ore-topology.mjs.js'
import {harvest77} from './dunes77-harvest.mjs.js'
import {bend77} from './dunes77-court.mjs.js'
import {paving} from './port77-paving.mjs.js'
const {floor,ceil}=Math
const kiln=[0x966548,0xa9794d,0xb78d5c,0xca9f6d,0x856343]
const iron=[0x995531,0xb6794a,0x864635,0xb66b44,0xc78554,0xce9b62]
const chalk=[0xc7a478,0xdfb67d,0xdebd90,0xd49966,0xe9c896]
const choose=(colors,r)=>colors[floor(r()*colors.length)]
function pebble(o,b,x,z,R,a,h,C,r){
 const c=cos(a),s=sin(a),length=R*(.68+.73*r()),width=R*(.41+.322*r())
 const core=b.pt(x,o.y(x,z)+h,z,C,1.09)
 const rim=[],base=[]
 for(let j=0;j<5;j++){
  const angle=j*tau/5+.24*r(),u=length*cos(angle),v=width*sin(angle)
  const U=c*u-s*v,V=c*v+s*u
  const X=x+.82*U+.09*R,Z=z+.76*V
  rim.push(b.pt(X,o.y(X,Z)+h*(.463+.371*r()),Z,C,.88+.16*sin(angle+a)))
  base.push(b.pt(x+U,o.y(x+U,z+V)-.022,z+V,C,.524))
 }
 for(let j=0;j<5;j++)b.idx.push(core,rim[(j+1)%5],rim[j])
 b.band(base,rim)
}
// Pick out cemented seams, erosion under the cap, and broken toes on
// the outside bank. The exposed edge follows the contour and recedes
// into the existing slope at both ends rather than standing as a wall.
function stratum(o,b,x,z,a,L,W,h,c,r){
 const C=cos(a),S=sin(a),n=ceil(3+L/.73),jolt=t=>.087*cos(t*5.82+x)+.112*sin(t*4.36+z)
 const split=.24+.51*r(),dip=.276*r()
 let prev
 for(let i=0;i<=n;i++){
  const t=i/n,u=(t-.5)*L,rib=1-.41*(1-ease(.016,.115,abs(t-split)))
  const swell=(.17+.882*sin(t*3.14159))*(1+jolt(u))
  const thickness=h*min(1,5.78*t,5.36*(1-t))*rib*(.88+.144*r())
  const at=(v,y,k,C0=c)=>{
   const q=W*(v*swell+.428*sin(t*4.78)+.182*sin(1.71*u+z))
   const X=x+C*u-S*q,Z=z+S*u+C*q
   const relief=y<0?y:thickness*(y+dip*v)-.031*(1-min(1,thickness*17))
   return b.pt(X,o.y(X,Z)+relief,Z,C0,k)
  }
  const row=[at(-.97,-.063,.49),at(-.877,.493,.68),at(-.769,.589,.52),
   at(-.945,.742,.895),at(-.851,.91,1.08),at(-.553,1,1.051),
   at(.343,.753,.976),at(.78,.403,.764),at(.947,-.046,.741)]
  if(prev)b.band(row,prev,false)
  prev=row
 }
}
function spur(o,b,r,x,z,L,W,a){
 const c=cos(a),s=sin(a),color=o.id===13?iron:chalk
 for(let i=0;i<4;i++){
  const q=(i-1.5)*W*.83,u=(r()-.52)*.46*L
  const X=x+c*u-s*q,Z=z+s*u+c*q
  const h=min(.187,.052+.123*W)*(.67+.32*r())
  stratum(o,b,X,Z,a+.136*(r()-.5),L*(.51+.51*r()),W*.633,h,choose(color,r),r)
 }
 for(let i=0;i<17;i++){
  const u=(r()-.5)*L*1.31,q=(.41+2.14*r())*W*(i%2?1:-1)
  const X=x+c*u-s*q,Z=z+s*u+c*q,R=.079+min(.692,.732*W)*r()**2
  pebble(o,b,X,Z,R,a+.35*r(),min(.137,.283*R),choose(color,r),r)
 }
}
function wash(o,b,r){
 const north=o.id===13
 const ribs=north?[
  // The two banks at the arch turn and the old channel beyond it.
  [-117,-38,14,1.76,.45],[-105,-27,11,1.48,.32],[-114,-87,18,1.58,.41],[-83,-71,13,1.16,.59],
  [-75,-12,16,1.53,.36],[-54,-4,13,1.38,.67],[-37,24.2,9,1.83,-.41],
  [-39,-54,13,1.56,.28],[-23,-38,16,1.73,.17],[-18,-31,11,1.08,.11],
  [12,-27,13,1.7,-.49],[7,-31,9,1.69,-.61],[17,-38,10,1.14,-.53],
  [33,-19,16,1.47,.46],[48,13,15,1.67,.67],
  [-10.67,24.33,5.97,.69,.52],[9.91,37.61,6,.82,.61],[-21.06,18.5,5.18,.72,.632]
 ]:[
  // Bleached strata return into the hillside just outside the real
  // side entrance. Keep a continuous clear apron towards all four shafts.
  [-49,3.42,8,.79,.33],[-51.2,47.9,9,.96,-.41],[-37,37,6,.693,.071],
  [-34,-19,10,1.091,-.28],[-21,-23,11.89,1.32,.081],[-11,-22.15,7.91,1.25,-.33],
  [1,-24.81,13.4,1.3,-.13],[12.44,-21,12.8,1.13,.078],[28.76,-21.3,12,1.35,-.52],
  [42.2,-29.4,11.49,1.4,-.64],[56,-39,14,1.68,-.57],[69,-32,13.23,1.43,.19],
  [-18,34.53,14.02,1.025,-.29],[-9,25.95,12.2,1.12,-.16],
  [7,23.4,11.2,1.28,.18],[18.9,26.4,12.9,1.32,.77],[27.49,38.5,15.6,1.35,.58]
 ]
 for(const row of ribs)spur(o,b,r,...row)
 // Short heavy seams at the upwind lip disintegrate into elongated
 // trails of lighter shingle. Avoid axes used by the landing skids.
 const rows=north?[
  [-5.6,29.5,8.1,-.642],[-14.44,24.35,7.2,.391],[3.8,26.15,6.11,.526],
  [-28.4,14.83,12.03,.68],[-40.54,-14.28,10.2,.67],[-72.4,-32.18,17,.493],
  [-102.29,-58.95,18.27,.427],[-24.5,-15,9.74,.74],[18.65,8.081,16,.43]
 ]:[
  [-35.57,-4.34,6.1,.82],[-25.5,-12.33,9.7,.54],[-20.21,-4.32,8.23,.263],
  [-14.93,-9.14,10.718,.441],[-5.47,-7.29,14.241,.187],[23.67,7.43,13,.63],
  [19.61,-8.38,11,-.58],[-36.52,15.48,13,-.23],[-42.42,36.64,9.23,-.078]
 ]
 for(const [x,z,L,a] of rows)for(let i=0;i<52;i++){
  const t=r()**1.27,u=(t-.5)*L,v=(r()-.5)*1.45+.477*sin(t*7.53)
  const X=x+cos(a)*u-sin(a)*v,Z=z+sin(a)*u+cos(a)*v
  if(north?(abs(X)<1.63||hypot(X,Z)<13.45||dryLane(X,Z)<1.9):
   (hypot(X,Z)<8.47||hypot(X+32,Z+9)<4.91||abs(Z+1150-gate(X+4160))<2.67))continue
  const R=.022+(.231-.187*t)*r()**2
  pebble(o,b,X,Z,R,a+.711*r(),min(.036,.262*R+.009),choose(north?iron:chalk,r),r)
 }
}
// A broken lip of compressed clay alongside the two existing ruts,
// not a pair of rails. Each half fades to the firm cart surface.
function cart(o,b,r){
 const {lay}=paving(o,b)
 for(const [x,z] of [[31,-23],[-39,-28],[-29,5],[34,-7]]){
  const L=hypot(x,z),c=x/L,s=z/L
  const P=(d,v,h)=>{v+=x===31?bend77(d):.44*sin(.183*d+x)+.11*cos(.626*d);return [c*d-s*v,s*d+c*v,h]}
  for(const side of [-1,1]){
   for(let d=6.21;d<L-2.31;){
    const step=.104+.383*r()
    if(sin(.87*d+.91*side)+.76*cos(.43*d+2.6)+.46*r()>-.28){
     const u=side*(1.137+.211*sin(.48*d)+.513*(r()-.5))
     const [a,v]=P(d,u,0)
     pebble(o,b,a,v,.028+.059*r(),Math.atan2(s,c)+.43*(r()-.5),.011+.011*r(),choose(kiln,r),r)
    }
    d+=step
   }
   // Spilled grain and awns close to the heavier track. The cart
   // presses them flat. Material collects behind the small raised lip.
   const piles=x===31?19:9
   for(let k=0;k<piles;k++){
    const D=6+(L-7)*r(),lane=side*(1.083+.829*r())
    for(let j=0;j<10;j++){
     const d=D+.96*(r()-.5),v=lane+.407*(r()-.5)+.073*sin(8*d)
     const t=(.049+.233*r()**2),a=.323+r()*1.6
     const A=(f,w,h)=>P(d+f*t*cos(a)+w*sin(a),v+f*t*sin(a)-w*cos(a),h)
     const color=j%3?0xdbaf64:0xb38e50
     lay([A(0,-.006,.009),A(.489,-.009,.015),A(1,.006,.012),A(.437,.006,.014)],color)
     if(j===0||j===6){
      for(let i=0;i<5;i++){
       const f=1-.049*i
       lay([A(f,-.01,.019),A(f+.127,.005,.023),A(f+.038,.031,.029),A(f-.169,.014,.018)],0xe0bf79)
      }
     }
    }
   }
  }
 }
}
// Match the anchor and the two inclined legs of the existing kite reel.
// The runner line and its deployment remain owned by the encounter.
function lineReel(o,b){
 const x=-3.157,z=28.849,y=o.y(x,z),iron=0x4e3e31,brass=0xb68144
 const P=(u,h,v)=>[x+u,y+h,z+v]
 for(const sign of [-1,1]){
  const face=sign*.488
  // Feet are buried in the same bed as the splayed timbers. The
  // crosspiece bears on them above the metal shoe, not on the soil.
  const post=(v,t)=>P(face,t*1.451-.134,v*(1-t))
  for(const end of [-.378,.647]){
   b.beam(post(end,.047),post(end,.199),.091,iron,8,.088)
   b.beam(post(end,.184),post(end,.217),.092,brass,8)
   b.beam(post(end,.324),post(end,.379),.081,0x4b3126,7)
  }
  b.beam(post(-.378,.35),post(.647,.35),.049,0x885637,6)
  for(const [u,L,R,col] of [[.618,.045,.209,iron],[.663,.023,.179,brass],[.686,.051,.09,iron],[.737,.031,.057,brass]]){
   b.beam(P(sign*u,1.04,0),P(sign*(u+L),1.04,0),R,col,12)
  }
  for(let j=0;j<6;j++){
   const a=tau*j/6,h=1.04+.132*cos(a),v=.132*sin(a)
   b.beam(P(sign*.683,h,v),P(sign*.7,h,v),.018,iron,6)
  }
  const edge=(a,u,r)=>P(face+sign*u,1.006+r*cos(a),r*sin(a))
  for(let i=0;i<13;i++){
   const a=tau*i/13,d=tau*(i+1)/13
   b.quad(edge(a,.052,.327),edge(d,.052,.327),edge(d,.052,.353),edge(a,.052,.353),0xcc9a5a)
   b.quad(edge(a,.052,.383),edge(d,.052,.383),edge(d,-.052,.383),edge(a,-.052,.383),0x691e1b)
  }
 }
 // Continuous sloped turns bridge the original flat cord discs.
 const spiral=(t,s)=>{
  const a=t*tau,r=.249+.019*(1-s*s)
  return P(-.377+t*.047+.021*s,1.05+r*cos(a),r*sin(a))
 }
 for(let i=0;i<16*16;i++)for(const s of [-1,1]){
  const t=i/16,v=(i+1)/16
  b.quad(spiral(t,s),spiral(t,0),spiral(v,0),spiral(v,s),s>0?0xe1c188:0xefd79f,.91+.09*sin(t*.78))
 }
}
export function bed77(o,b){
 const r=random(o.id*7717+371)
 if(o.id===8){cart(o,b,r);harvest77(o,b)}
 else wash(o,b,r)
 if(o.id===13)lineReel(o,b)
}
