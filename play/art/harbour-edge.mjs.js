// The raised stone quays are a pair of ruled surfaces. Walkers, pilots,
// ironwork, plant pots and paving all sample the same split triangles.
// Coordinates here are local metres east / south of the clock square.
const {abs,floor,min,max,sin,hypot}=Math

// Windward retaining walk. The high side of the hill is a real ledge,
// not cobblestones stretched up a 60 degree slope. The public soil meets
// the coping at the ridge. Front and return walls have registered contact.
export const bluff={L:-142,R:-68,near:114,far:122}
export function upperWalk(x,z,height){
 if(z<4624||z>4632||x<4998||x>5072)return null
 return height(x,4632)+.027+.049*(4632-z)/8
}
export const quays=[]
export const edgeProfile=[0,.539,1.104,1.722,2.26,2.918,3.624,4.337,5.05,6.15,7.7]
const blend=(a,b,t)=>a+(b-a)*t
const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const ranges=[[-316,-208],[150,316]]
export function buildSeafront(height){
 const h=(x,z)=>height(5140+x,4510+z)
 quays.length=0
 for(const [a,b] of ranges){
  const line=[]
  for(let x=a;x<=b;x++){
   let high=96
   while(high<242&&h(x,high+2)>.42)high+=2
   let low=high+2
   for(let j=0;j<12;j++){
    const m=(low+high)*.5
    if(h(x,m)>.42)high=m
    else low=m
   }
   line.push({x,z:high+.866})
  }
  // Keep the coping fair through grid cell changes. A long return ramp at
  // each end eases to the existing bank; the centre stays nearly level.
  const coast=line.map(e=>e.z)
  const sample=k=>coast[min(coast.length-1,max(0,k))]
  for(let j=0;j<line.length;j++){
   const e=line[j],z=e.z=.39*sample(j)+.212*(sample(j-1)+sample(j+1))+
    .07*(sample(j-2)+sample(j+2))+.023*(sample(j-3)+sample(j+3))
   const weight=smooth(min(j,line.length-1-j)/15)
   const level=2.448+.047*sin(e.x*.041)+.05*sin(e.x*.057+.931)
   e.y=edgeProfile.map(u=>{
    const y=h(e.x,z-u)
    const t=weight*smooth((7.7-u)/2.21)
    return max(y+.127,blend(y+.127,level+.045*u/5,t))-.138*(smooth((u-6.15)/1.48)+(1-smooth(min(j,line.length-1-j)/1.81)))
   })
   e.length=j?line[j-1].length+hypot(1,z-line[j-1].z):0
  }
  quays.push(line)
 }
}
export function quayHeight(x,z){
 if(z<4620||z>4745||x<4824||x>5456||x>4932&&x<5290)return null
 const X=x-5140,Z=z-4510,q=quays[Number(X>0)]
 if(!q||X<q[0].x||X>q[q.length-1].x)return null
 const u=X-q[0].x,i=min(floor(u),q.length-2),t=u-i,a=q[i],b=q[i+1]
 const d=blend(a.z,b.z,t)-Z
 if(d<0||d>7.7)return null
 let k=0
 while(k<edgeProfile.length-2&&d>edgeProfile[k+1])k++
 const f=(d-edgeProfile[k])/(edgeProfile[k+1]-edgeProfile[k])
 return f<=t?a.y[k]*(1-t)+b.y[k]*(t-f)+b.y[k+1]*f:
  a.y[k]*(1-f)+a.y[k+1]*(f-t)+b.y[k+1]*t
}
export function reservedBank(x,z,r=0){
 if(z<101-r||z>243+r||x< -316-r||x>316+r||x> -208+r&&x<150-r)return false
 const q=quays[Number(x>0)]
 if(!q)return false
 const j=max(0,min(q.length-1,Math.round(x-q[0].x)))
 return z>q[j].z-6.14-1.35*r
}
