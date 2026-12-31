// All distances are measured from the original map pins. Existing culverts,
// paddy banks, cart tracks and stone paths own their surfaces and crossings.
import {height,waterY} from '../atlas.mjs.js'
import {pins} from '../routes.mjs.js'
import {bridle,aerodrome,stepAt} from './folds.mjs.js'
import {atCot,heaths} from './homestead.mjs.js'
import {verge52,onLot52} from './bluffs52-plan.mjs.js'
import {westernWalk52,wicket52,bell52,segments52} from './west52-lines.mjs.js'
import {bridgeDistance,turnOut52,canal52,walkPaddy52} from './paddy52-survey.mjs.js'
import {channel,crossings,onFlume} from './beni-plan.mjs.js'

const {abs,min,max,sin,cos,hypot}=Math
const dir=(x,z,a,b)=>{const q=max(0,(a*x+b*z)/(a*a+b*b));return hypot(x-q*a,z-q*b)}
const ramp=[[.2747,.9615],[.8897,-.4568],[.3764,-.9265]]
const pass=[[-.3328,-.9429],[.8648,.5021],[-.1909,.9816]]
const verge=[[-38,38],[0,0]],cape=[[49.83,9.31],[-38,38]]
const land=(u,v)=>[u*.5+v*.8660254,-u*.8660254+v*.5]
const grassline=v=>.86*sin(v*.147)*(.33+.67*stepAt(2,32,abs(v)))
const higher=(x,z)=>walkPaddy52(x,z)??height(x,z)
const crossings16=v=>min(...crossings.map(a=>abs(v-a)))
const road52=(u,v)=>abs(u+12.65+.060*(v-28)+.218*sin(v*.271))
const taxi=(u,v)=>{
 const depth=max(0,min(1,(43-v)/28)),bend=depth*depth*(21+3*depth)
 return min(abs(u+7-bend),abs(u+85-bend))
}
const south=[[-12,20],[0,0]]
const curve=(a,b,f)=>Array.from({length:Math.ceil((b-a)/1.8)+1},(_,j)=>f(min(b,a+j*1.8)))
function drive(id,x,z){
 if(id===0)return bridle(x+1500,z+6530)
 if(id===1){
  const [u,v]=aerodrome(x+1980,z+6400)
  const lamp=hypot(u-15*Math.round(u/15),abs(v)-23.5)
  return min(abs(v)-21.5,lamp+.68,abs(v-32.45)+.52,road52(u,v)+.29,taxi(u,v)-1.16)
 }
 if(id===3)return min(abs(x-grassline(z)),bridgeDistance(z)+.21,abs(z+19.42)+.88+max(0,abs(x)-6.23))
 if(id===11)return verge52(x,z)
 if(id===16)return min(abs(x),crossings16(z),abs(z-15)+max(0,6.6-x))
 const low=id===14
 let d=westernWalk52(x,z,low)
 for(const [a,b] of (low?ramp:pass))d=min(d,dir(x,z,a,b))
 return d
}
const paths=new Map([
 [0,[
   curve(-47,-2,z=>[z*.666667-3.1*sin(z*.099),z]),
   heaths[0].slice(0,7).map(([x,z])=>[x-1500,z-6530]),
   curve(-24,61,x=>[x,-x*.2708333333+(.54+3.26*stepAt(24,48,abs(x)))*sin(x*.096)*sin(x*.052+.22)+7*sin(x*.037)*stepAt(60,130,x)])
 ]],
 [1,[curve(-68,32,u=>land(u,24.01)),curve(24.16,41.1,v=>land(-12.65-.06*(v-28)-.218*sin(v*.271),v))]],
 [3,[curve(-32,28,z=>[grassline(z),z])]],
 [11,[verge,cape]],
 [14,[south,wicket52.slice(3,6)]],
 [15,[bell52,[[-18,10],[0,0]]]],
 [16,[[[0,-29],[0,24]]]]
])
// Colours are sRGB samples for embedded stone, dry chips and the two soil
// horizons. Size and plant communities are chosen separately for each road.
const grades=[
 [0,1.76,0x777764,0xb19772,0x725f40,0x878035,149],
 [1,1.32,0x877760,0xb09b7b,0x846740,0x978345,136],
 [3,1.84,0x676955,0x9e8b78,0x64523d,0x727c36,106],
 [11,1.93,0x726959,0x978567,0x564735,0x737132,171],
 [14,1.69,0x71644e,0xa28b70,0x56492f,0x737d39,113],
 [15,1.94,0x5e6762,0x8e927e,0x514d42,0x525f3b,105],
 [16,2.16,0x897554,0xae8760,0x886344,0x8b7336,110]
]
export const districts77=grades.map(([id,edge,rock,grit,soil,turf,reach])=>{
 const [name,X,Z,Y]=pins[id]
 const sample=id===3?higher:id===16?(x,z)=>onFlume(x,z,height)??height(x,z):height
 const H=(u,v)=>sample(X+u,Z+v)-Y
 const distance=(u,v)=>drive(id,u,v)
 function reserved(x,z){
  if(id===0)return atCot(x+X,z+Z,.95)||hypot(x+22.164,z+37.06)<.61
  if(id===1){
   const [u,v]=aerodrome(x+X,z+Z)
   return v<22.36||v>42||abs(v-32.45)<.48||taxi(u,v)<2.42||hypot(x-18,z-25)<.89
  }
  if(id===3)return abs(x)>canal52+turnOut52(x,z)-.79||bridgeDistance(z)<1.19||abs(z+19.42)<.74&&abs(x)>3.26
  if(id===11)return onLot52(x,z,.55)||hypot(x-60,z-7)<11.4
  if(id===14)return x< -29.15&&z>27||height(X+x,Z+z)<waterY(X+x,Z+z)+.65
  if(id===15)return hypot(x+49,z-12)<14.57
  return abs(x)>abs(channel(x<0?-1:1,z))-1.15||crossings16(z)<1.24||abs(x)<2.49&&z< -26
 }
 return {id,name,X,Y,Z,edge,rock,grit,soil,turf,reach,H,distance,reserved,paths:paths.get(id).map(segments52)}
})
