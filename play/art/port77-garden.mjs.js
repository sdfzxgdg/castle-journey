// Approach to the island inn, along the original forecourt, ferry bell,
// lemonade terrace and unbroken sea view. No change to paths or land use.
import {cos,sin,PI,min,max,shade,random} from '../sculpt.mjs.js'
import {paving} from './port77-paving.mjs.js'
const green=0x305f58,patina=0x538378,terracotta=0x9e5039,gold=0xcb8a46,ivory=0xeecfa1,wood=0x594437
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const centre=z=>2*(1-smooth((z+43)/38))
const verge=z=>7.63+2.78*(1-smooth((z+22.62)/9.64))+2.37*smooth((z+5.5)/13.71)
const limit=z=>1-smooth((z-4.12)/4.22)
function promenade(o,b,n){
 const {band,lay}=paving(o,b),fine=paving(o,n)
 const limestone=[0xe1bf92,0xdeb783,0xdab489,0xd2a472,0xdab994,0xe7c998]
 const seed=random(293107)
 for(const s of [-1,1]){
  const P=(z,u,h)=>[centre(z)+s*(verge(z)+u),z,h]
  // The pale original walk remains visible between dark serpentine
  // borders. Widen into a fan at the sea end and back at the bell.
  const B=(z,u,h)=>[centre(z)+s*(verge(z)-2.76+u+.147*sin(z*.73)),z,h]
  for(let j=0;j<48;j++){
   const start=-22.933+j*.64,end=start+.64
   const d=.83+.171*seed()
   band(P,start,end,-2.481,.992,.005,0x8a6b53,d)
   for(let k=0;k<3;k++){
    const width=.725+.017*sin(k*9.2+j*.546),offset=-2.456+.748*k
    band(P,start+.013,end-.010,offset,offset+width,.012,limestone[Math.floor(seed()*6)],d+.093)
   }
   // Individual coping stones with a darker outer arris and inset
   // courses, over a shallow planted strip outside the pedestrian lane.
   band(P,start+.009,end-.009,-.237,.107,.022,limestone[(j+1)%6])
   band(P,start,end,.109,.142,.018,0x6a4636)
   band(P,start,end,.15,.904,.014,0x60462f,d)
   band(P,start+.009,end-.009,.922,1.081,.017,0xbc9069,d)
   band(P,start,end,-.373,-.269,.017,terracotta,d)
   fine.band(P,start,end,-.308,-.284,.019,ivory,d)
   const mid=(start+end)*.5
   // Hand-set wave, with a split light and dark pennant border.
   band(B,start,end,-.334,.334,.016,0x795537)
   band(B,start+.009,end-.008,-.244,.244,.018,j%2===0?green:0x356860)
   for(const k of [-1,1]){
    fine.band(B,start+.013,end-.012,k*.243,k*.277,.022,gold)
    fine.band(B,start+.013,end-.012,k*.279,k*.318,.023,ivory)
   }
   lay([B(start+.036,0,.022),B(mid,-.182,.022),B(end-.027,0,.022),B(mid,.182,.022)],j%3?0xf2d39c:0xe5ab5b)
   fine.lay([B(start+.144,0,.025),B(mid,-.109,.025),B(end-.142,0,.025),B(mid,.097,.025)],j%3?patina:terracotta)
  }
 }
 // Fan-shaped landing in the same copper and ochre as the hotel.
 // A fine white wake branches from the centre and fans toward the sea.
 for(let i=0;i<64;i++){
  const Q=(k,r,h)=>[r*cos(k*PI/32),1.69+r*sin(k*PI/32),h]
  band(Q,i,i+1,.079,3.26,.007,0x977553)
  for(let j=0;j<4;j++){
   const r=.126+j*.65,l=j===0?.062:.024
   band(Q,i+l,i+1-l,r,r+.624,.013,limestone[(i+j)%6],.936+.064*cos(i+j))
  }
  band(Q,i+.015,i+.985,2.718,3.106,.017,i%2===0?green:patina)
  band(Q,i+.015,i+.985,3.126,3.218,.018,terracotta)
  if(i%8===0){
   const v=i%16===0?2.533:1.783
   lay([Q(i,.089,.019),Q(i-4,.91,.019),Q(i,v,.019)],green)
   lay([Q(i,.089,.019),Q(i+4,.91,.019),Q(i,v,.019)],gold)
  }
 }
}
// Creeping thyme and rockrose sit just inside the kerb. Leave gaps at
// the two crossings, and keep their flowers lower than the wheel hubs.
function borders(o,n){
 const rand=random(471122)
 for(const s of [-1,1])for(let j=0;j<64;j++){
  const z=-22.71+j*.474+.147*rand()
  if(Math.abs(z+12.28)<.986||Math.abs(z+.17)<1.032)continue
  const x=centre(z)+s*(verge(z)+.517+.141*(rand()-.5)),y=o.y(x,z)+.018
  const high=.137+.142*rand(),t=j%5
  const tones=[0x365833,0x45692f,0x455b38,0x719049,0x456e43]
  for(let i=0;i<8;i++){
   const a=i*2.399+rand()*.53,R=.172+.213*rand()
   const u=x+R*cos(a),v=z+R*sin(a),h=o.y(u,v)+high*(.53+.44*rand())
   const end=[u,h,v],m=[(x+u)*.5,y+.128,(z+v)*.5]
   const axis=(dx,dy)=>[m[0]+dx*sin(a),m[1]+dy,m[2]-dx*cos(a)]
   n.quad([x,y,z],axis(-.105,-.042),end,axis(.023,.061),tones[(i+t)%5],.87)
   n.quad([x,y,z],axis(.023,.061),end,axis(.108,-.037),tones[t],1.045)
   if(i%3!==0)continue
   const hue=t===0||t===3?0xd24747:t===1?0xd67b82:t===2?0xf3ab56:0xfbe6bf
   const Rf=.037+.042*rand(),G=(k,L,h)=>[u+L*cos(k),end[1]+h+.014*sin(k+.992),v+L*sin(k)]
   for(let m=0;m<5;m++){
    const q=m*PI*.4
    n.quad(end,G(q-.547,.76*Rf,.024),G(q,Rf,.047),G(q+.569,.71*Rf,.024),hue,.93+.164*cos(q))
   }
  }
 }
}
// The existing paired lamps carry iron scrollwork and a pair of small
// fabric pennants at the entrance to the hotel's ferry walk.
function lamps(o,b,n){
 for(const s of [-1,1])for(const [dx,z] of [[13.03,-27],[14.4,-17],[17,-9]]){
  const x=s*dx+1.37,Y=o.y(x,z)
  const P=(u,h,v=0)=>[x-s*u,Y+h,z+v]
  b.beam(P(0,3.57),P(1.93,3.57),.057,green,7,.042)
  b.beam(P(0,2.817),P(.933,3.573),.035,green,6,.038)
  b.beam(P(1.866,3.574),P(1.987,3.574),.084,gold,7,.026)
  for(let j=0;j<12;j++){
   const Q=t=>P(.714+.477*cos(t*PI/12),3.117+.454*sin(t*PI/12))
   n.beam(Q(j),Q(j+1),.021,green,4,.021,false)
  }
  for(const u of [1.051,1.756])n.beam(P(u,3.534),P(u,3.617),.067,gold,7)
  for(let j=0;j<9;j++){
   const uv=(k,t)=>P(.967+k*.095+.107*t,3.571-t*(1.136-.173*sin(PI*k/9)),.037*cos(k*1.337)+.157*t*t)
   const c=j===0||j===8?gold:j===1||j===7?ivory:s<0?0x9a3728:green
   for(let k=0;k<3;k++)b.quad(uv(j,k/3),uv(j+1,k/3),uv(j+1,(k+1)/3),uv(j,(k+1)/3),c)
  }
 }
}
export function quayGarden77(o,b,n){promenade(o,b,n);borders(o,n);lamps(o,b,n)}
