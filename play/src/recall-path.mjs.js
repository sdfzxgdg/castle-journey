// Survey the swept width of the returning stock once on recall, never on
// each animation frame. The same profile drives water and land recovery.
import {surfaceAt} from '../atlas.mjs.js'
const {min,max,hypot,ceil,sin,PI}=Math
// The furthest flue moves 12.4 * 1.36 m from the centre before its
// own radius. Adjacent stations overlap even midway between two lanes.
const lanes=[-15.4,-7.7,0,7.7,15.4],radius=4.93
export function overpass(a,b,blocks){
 const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
 if(d<18)return 0 // short transfers are entirely within the two end sweeps
 // The two sails can park 16.5 metres apart from centre. Include them
 // and the swinging release of the outer boards, not only the keel.
 const n=max(8,min(1700,ceil(d/6))),c=dz/d,s=dx/d
 const samples=[]
 let lift=min(210,9+.2*d)
 for(let i=1;i<n;i++){
  const t=i/n
  if(d*min(t,1-t)<8.8)continue
  const u=loft(t,d),base=a.y+(b.y-a.y)*t
  for(const lane of lanes){
   const x=a.x+dx*t+lane*c,z=a.z+dz*t-lane*s,q=surfaceAt(x,z)
   if(!q)continue
   let top=max(q.y,q.water??-Infinity)
   if(blocks?.(x,top+.2,z,radius,16))top+=23
   lift=max(lift,(top+7-base)/u)
   if(blocks)samples.push({x,z,base,u,radius})
  }
 }
 // Houses on stilts, high canopies and sky terraces may start well
 // above the ground. Probe the actual curve in both directions after
 // lifting it. The loop is bounded even at the outer world boundary.
 for(let pass=0;pass<3;pass++){
  let next=lift
  for(const p of samples){
   const {x,z,base,u,radius}=p
   const height=base+u*lift-4
   if(!blocks(x,height,z,radius,14))continue
   for(let step=16;step<=2048;step*=2){
    if(blocks(x,height+step,z,radius,14))continue
    // Only raise the shared arc as far as necessary at this section.
    let lo=0,hi=step
    for(let j=0;j<5;j++){
     const y=(lo+hi)*.5
     if(blocks(x,height+y,z,radius,14))lo=y
     else hi=y
    }
    next=max(next,(height+hi+6-base)/u)
    break
   }
  }
  if(next===lift)break
  lift=next
 }
 return lift
}
// On long hauls reach cruise height within the first tens of metres.
// Otherwise a ridge by the launch site could force a kilometre-high arc.
export function loft(t,distance=0){
 const ramp=max(3,distance/54)
 const a=max(0,min(1,t*ramp,(1-t)*ramp))
 return a*(2-a)*(.82+.18*sin(PI*t))
}

// A receiving patch can be clear while a lantern catches a flue as
// the pieces fan out, even on a ten-metre recall. Inspect each shoulder
// once. Launch vertically if needed, and line up before descending.
// This also avoids dividing a clearance by a near-zero arc at the ends.
function transferHeight(a,c,s,blocks){
 let rise=0
 for(const fore of [-9,-4.5,0,4.5,9])for(const lane of lanes){
  const x=a.x+s*fore+c*lane,z=a.z+c*fore-s*lane
  const q=surfaceAt(x,z)
  if(!q)continue
  if(q.y>a.y+2)rise=max(rise,q.y-a.y+4)
  if(!blocks?.(x,a.y-3.4,z,radius,19.4))continue
  let lo=-3.4,hi=8
  while(hi<2048&&blocks(x,a.y+hi,z,radius,15)){lo=hi;hi*=2}
  if(hi>=2048)continue  // an impenetrable world boundary isn't a roof
  for(let i=0;i<6;i++){
   const y=(lo+hi)*.5
   if(blocks(x,a.y+y,z,radius,15))lo=y
   else hi=y
  }
  rise=max(rise,hi+4.3)
 }
 return rise
}
const sat=x=>min(1,max(0,x))
const smooth=x=>x*x*(3-2*x)
const ease=x=>smooth(sat(x))
// Round the handoff from a vertical lift to the surveyed cruise arc.
// Never lower either clearance and keep both exact endpoints.
function high(a,b){
 const r=min(4,a,b)
 if(r<=0||Math.abs(a-b)>=r)return max(a,b)
 return max(a,b)+.25*r*(1-Math.abs(a-b)/r)**2
}
export function surveyStock(a,b,blocks){
 const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
 const lift=overpass(a,b,blocks)
 const c=d?dz/d:1,s=d?dx/d:0
 const start=transferHeight(a,c,s,blocks),end=transferHeight(b,c,s,blocks)
 const pause=h=>h>0?min(.21,.077+.024*Math.sqrt(h)):0
 const lead=pause(start),tail=pause(end),flat=min(.65,14/max(d,1))
 return {
  delay:(lead+tail)*1.66,
  travel(k,margin=0){
   const first=max(lead,margin),last=max(tail,margin)
   return sat((k-first)/(1-first-last))
  },
  elevation(k,u){
   let y=lift*loft(u,d)
   if(start)y=high(y,start*ease(k/lead)*(1-ease((u-flat)/.32)))
   if(end)y=high(y,end*ease((1-k)/tail)*(1-ease((1-u-flat)/.32)))
   return y
  }
 }
}
