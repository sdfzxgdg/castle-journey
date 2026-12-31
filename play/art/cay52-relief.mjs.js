// Relative to 5420 / 6510. All dry sand, tidal pockets and reef shelves
// are elevations on the atlas, shared with the sea, mooring and foot solver.
const {abs,exp,hypot,sin,cos,min,max}=Math
const ramp=(a,b,x)=>{const q=max(0,min(1,(x-a)/(b-a)));return q*q*(3-2*q)}
const hill=(x,z,u,v,w,d,k=0)=>exp(-(((x-u)/w)**2+((z-v+(x-u)*k)/d)**2))
// Centreline, half-width at mean low water and the wind-built crown.
const bars=[
 [[-217,5,34,4.2],[-181,-13,32,3.1],[-167,-37,22,2.93],[-146,-56,17,2.28],[-139,-79,13,1.72],[-137,-97,8,.85]],
 [[-167,-35,17,2.66],[-143,-24,17,1.68],[-110,-28,13,1.1],[-98,-40,9,.86]],
 [[183,11,37,5.2],[161,-27,29,3.96],[151,-50,27,2.91],[121,-55,18,2.15],[99,-72,12,1.26],[92,-85,6,.71]],
 [[138,-54,21,2.38],[116,-31,17,1.67],[86,-19,11,.93]],
 // The broken outer rim. Leave a western throat by the returning sail
 // and an eastern throat towards the hotel. Both cut through deep water.
 [[-209,-51,29,4.6],[-203,-96,23,3.42],[-188,-120,19,2.82],[-163,-142,13,1.78],[-158,-154,9,.76]],
 [[211,-25,33,7],[191,-89,29,5.9],[173,-122,22,4.33],[157,-147,16,2.18],[127,-163,9,.84]],
 [[-57,-221,14,1.91],[-34,-222,15,2.9],[-9,-215,14,3.2],[14,-204,11,2.11],[28,-186,6,.91]]]
const fangs=bars.flatMap(row=>row.slice(1).map(([u,v,w,h],j)=>{
 const [x,z,width,H]=row[j],a=u-x,b=v-z,L=1/(a*a+b*b)
 return {x,z,width,H,a,b,L,dw:w-width,dh:h-H}
}))
const pockets=[[-174,-26,11.4,9.7,.48,1.49],[-144,-50,7.46,12,-.37,1.12],
 [-122,-25,8.79,7,.21,1.23],[151,-40,11.2,14.1,-.52,2.17],[116,-44,8.72,10.17,-.11,1.3]]
function flats(x,z,y){
 let low=-72
 const noise=.22*sin(.184*x+.28*z)+.37*cos(.131*x-.087*z)+.413*sin(.263*x+.191*z)
 for(const q of fangs){
  const {a,b,L,dw,dh}=q,dx=x-q.x,dz=z-q.z
  const t=max(0,min(1,(dx*a+dz*b)*L))
  const width=q.width+t*dw,D=hypot(dx-a*t,dz-b*t)
  if(D>width*1.9+7)continue
  const s=(D+noise*1.76)/width,S=q.H+t*dh
  const crown=S*(1-.85*ramp(.09,1.04,s))+.38*noise
  low=max(low,crown-5.76*ramp(.82,1.51,s)-24*ramp(1.2,1.94,s))
 }
 const access=x<0?ramp(-82,-101,x):ramp(74,93,x)
 const side=ramp(7,-14,z)*ramp(-182,-149,z)*access
 const rim=ramp(-171,-188,z)*ramp(-258,-226,z)*ramp(55,32,x)*ramp(-96,-74,x)
 y+=max(0,low-y)*max(side,rim)
 for(const [u,v,w,d,s,deep] of pockets){
  const q=hypot((x-u)/w,(z-v+(x-u)*s)/d)
  y+=(min(y,-deep+.161*noise)-y)*ramp(1.49,.46,q)
 }
 return y
}
function island(x,z,y){
 // Windward spur, a shallow saddle up from the cove, and a more shattered
 // eastern summit. The low pass, landing deck and launch slope keep grade.
 const cover=ramp(53,101,z)*ramp(281,209,z)*ramp(324,253,abs(x))
 const a=hill(x,z,-123,148,101,47,-.29),b=hill(x,z,134,151,92,49,.44)
 const c=hill(x,z,-39,145,34,104,.23),d=hill(x,z,28,111,49,36,-.46)
 const corrie=hill(x,z,76,143,32,42,.42)
 const spur=hill(x,z,-214,129,45,68,.77)+hill(x,z,220,151,61,44,-.13)
 const crumple=1.32*sin(x*.099+z*.054)+1.27*cos(x*.046-z*.107)+.84*cos(z*.217-x*.073)
 return y+cover*(29*a+43*b+18*d+13*spur-13*c-18*corrie+crumple*(.44+min(1,a+b+d)))
}
export function cayGrade52(x,z,y){
 if(z>53&&z<281&&abs(x)<324)return island(x,z,y)
 if(z> -261&&z<7&&abs(x)<301)return flats(x,z,y)
 return y
}
export const tideHollows52=pockets

// One footprint for stilt piles, deck exclusion and understorey scatter.
// The first seven houses belong to the shore and the last two are lofts.
export const cayHouses52=[
 [-78,23,21,11],[-105,18,15,13],[-127,7,12,9],[-98,46,18,11],
 [76,14,18,13],[98,25,15,14],[128,5,14,10],[-32,48,16,11],[21,50,17,13]]
export function cayOpen52(x,z,pad=0){
 if((abs(x+57)<3.31+pad&&z> -85-pad&&z<27+pad)||
    (abs(x-51)<3.19+pad&&z> -49-pad&&z< -6+pad)||
    (abs(x+36)<3.7+pad&&abs(z+20)<3.7+pad))return true
 for(const [u,v,w,d] of cayHouses52){
  if(abs(x-u)<.638*w+pad&&abs(z-v)<.726*d+pad)return true
 }
 return false
}
