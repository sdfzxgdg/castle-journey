// Local X is east of the principal landing. D is downstream, towards
// the northern sea. The spill starts at the spring below the mill.
const {abs,min,max,sin,cos,floor,hypot}=Math
function ease(a,b,t){const f=max(0,min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
const mix=(a,b,u)=>a+(b-a)*u
const steps=[[82,108,9],[139,174,14],[208,243,12],[273,322,16],[349,379,18],[400,448,13],[472,507,7.2]]
const floorY=d=>{
 let y=152.2-.13125*max(0,d-54)
 for(const [lo,hi,drop] of steps)y-=drop*ease(lo,hi,d)
 return max(0,y)
}
// Height interpolation must match the diagonal used by land and flood.
export const estuary=1016
const levels=Float64Array.from({length:61},(_,i)=>floorY(534-i*8))
levels[0]=0
export const streamY=z=>{
 const n=max(0,min(60,(z-estuary)*.125)),i=min(59,floor(n))
 return mix(levels[i],levels[i+1],n-i)
}
export const millDelta={x:5440,z:1488,rX:7,rZ:9,channel:true,y:streamY(1488),level:streamY}
export const bend=d=>{
 const a=ease(48,188,d),b=ease(180,412,d)
 const stream=-37.3+a*(38+17.3*sin(.027*d)+9.5*cos(.014*d))+b*(-26+24*cos(.022*d)+15*sin(.059*d))
 return mix(stream,coastCentre(d),ease(429,531,d))
}
// Cut a section perpendicular to the local current; a diagonal
// cascade would otherwise pinch shut on the terrain's 8 m diagonal.
export const rill=d=>Math.hypot(1,(bend(d+4)-bend(d-4))*.125)*(11.7+2.66*ease(133,374,d)+4.7*ease(423,521,d)+1.5*cos(.061*d))
export const coastCentre=d=>-.76*max(0,min(34,d-462))+19*sin(.009*d)-41*ease(441,714,d)
export function riverFloor(x,z,y){
 const d=-z
 if(d<36||d>1480)return y
 const v=abs(x-bend(d)),bank=rill(d),s=streamY(1550+z)
 // A narrow feeder is above ground at the yard. Start the first basin
 // one sample downstream to keep the upstream bank sealed.
 const floor=s-1.24-.41*ease(100,330,d)-1.7*ease(494,546,d)
 const waterMargin=ease(bank*.33,bank+2.6,v)
 let undulation=2.1*sin(.054*x+.022*d)+1.6*cos(.037*d-.01*x)+1.1*sin(.071*d+.139*x)
 const rise=ease(50,160,d)
 const bar=s+.72+(1.7+.057*v)*rise+(.271+.729*rise)*undulation*ease(bank,46,v)
 const foot=floor+(bar-floor)*waterMargin
 const terrace=ease(bank,178,v)*rise*(20+9*cos(.017*d+.02*x))
 const shore=coastCentre(d)
 // Two staggered rock headlands, an ochre shore and a pale alluvial fan.
 // Beyond the outlet the water is the one global ocean.
 const outside=abs(x-shore)
 const gorge=72+ease(90,399,d)*57+14.6*sin(d*.016)+37*ease(538,967,d)
 const half=7+125*ease(531,749,d)+56*ease(694,1127,d)+13.3*sin(.028*d)
 const q=outside-half
 const lagoon=max(-86,q*(q<0?.491:.31)+undulation*ease(538,628,d)+5.1*sin(.044*d+.023*x)*ease(0,110,q))
 const mouth=ease(533,607,d)
 const seaward=mix(foot+terrace,lagoon,mouth)
 const center=abs(x-(shore*ease(128,673,d)))
 const inland=6.8*cos(x*.041+.021*d)+4.1*sin(.094*d+x*.037)+8.6*sin(.034*x+.012*d)
 const cliffs=center-gorge+23.1*sin(d*.028+.021*x)+6.7*sin(d*.117+.033*x)-12.7*sin(.051*x+.028*d)
 const uplands=(16+inland*.42)*ease(-39,18,cliffs)+(24+inland*.74)*ease(-6,24,cliffs)+(38+sin(.026*d)*22)*ease(23,71,cliffs)+32*ease(78,134,cliffs)
 const h=seaward+rise*uplands
 const scope=1-ease(gorge+39,gorge+149,center)
 const weight=ease(36,54,d)*ease(1480,1345,d)*max(scope*ease(36,103,d),1-ease(max(20,bank),max(37,bank+12),v))
 const safe=d<54?max(h,s+.78):h
 const result=mix(y,safe,weight*ease(410,368,abs(x)))
 // A lip isolates the catchment from other hollows. No artificial
 // stop at the bottom; the last cross-section meets the tide exactly.
 if(d>=46&&d<54&&v<20)return max(result,s+.48)
 return result
}

