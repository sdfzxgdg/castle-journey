// All dimensions are metres. The old survey pins remain the point of
// arrival. The bathing platforms and the tower use separate local origins.
const {min,max,abs,hypot,PI,sin,cos,atan2,floor,round}=Math
import {bench} from './art/window-bench109.mjs.js'
export const bay={x:2160,z:4680},keep={x:7611,z:2122,y:305}
export const gallery={rise:.16,count:330,turn:132,r:7.62,inner:6.02,outer:9.21}
gallery.da=2*PI/gallery.turn
gallery.h=gallery.count*gallery.rise
export const home={x:-94,z:-24,y:3.65,storey:3.60,stair:-28.56,start:-96,end:-103.04,n:22}
export const baySteps=bench(-107.64,home.y+home.storey,-19.45,-Math.PI/2,3.31,3,.16,1.28)
export const slips=[{x:-63,z:32},{x:-94,z:-3.78}]
const ease=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
export function causeway(x,z){
 const u=max(0,min(1,(-(x+52)*40-(z-32)*40)/3200))
 return hypot(x+52+40*u,z-32+40*u)
}
export function inletGrade(x,z,y){
 // The dry sill follows a diagonal of the same 8 m cells as the water.
 const d=abs(x-z+84)*.70710678
 const bed=-1.63+.133*sin(x*.163)*cos(z*.217)
 const flat=mix(.364+.051*sin(x*.156),bed,ease(6.3,13.6,d))
 const cut=ease(-12,-54,x)*ease(-34,-12,z)*ease(91,40,z)
 let v=mix(y,flat,cut)
 // Dry banks lead all the way to both boarding points. A deeper
 // branch remains alongside so a returning skiff can clear the bottom.
 const mound=3.55+.08*cos(x*.294+z*.114)
 const land=mix(mound,3.55,ease(-60,-75,x)*ease(-131,-112,x))
 v=mix(v,land,ease(-23,-71,x)*ease(-143,-119,x)*ease(-90,-50,z)*ease(-2,-16,z))
 if(x<-132)v=mix(v,y,ease(-132,-160,x))
 const lip=ease(-14,-24,x)*ease(-56,-32,x)*ease(20,8,abs(z-32))
 v=mix(v,x>=-24?6.27:x>=-32?5.676:min(7,toSlip(x)-.145),lip)
 // The upper end of the dry diagonal faces the porch.
 v=mix(v,.395,ease(13,3,hypot(x+85,z+1)))
 return tidalShelves(x,z,v)
}
export function lakeGrade(x,z,y){
 // An inner spur of the tower's headland cuts two broad arms into the
 // original basin. Preserve the dry eastern saddle and outer watershed.
 const r=hypot((x-211)/242,(z-8)/122)
 const level=276.45+15.4*ease(1.08,.41,r)+2.5*sin(.056*x+.024*z)*ease(1,.61,r)
 const under=ease(285,278,y)*ease(233,195,x)
 let b=mix(y,max(y,level),under*ease(1.13,.89,r))
 const horn=min(hypot((x-129)/108,(z-118)/63),hypot((x-114)/112,(z+113)/87))
 const extend=ease(1,.53,horn)*ease(192,159,abs(z))*ease(225,195,x)
 b=mix(b,min(b,273.2+.7*sin(x*.062)*cos(z*.03)),extend)
 return b
}
export const toSlip=x=>1.31+.184*max(0,x+56)-.199*ease(-37,-30.4,x)
export const toDoor=z=>1.31+(home.y-1.31)*ease(-4,-13.1,z)
export function portFloor(x,z,y){
 // Outer boardwalk meets the dry bank with a long tapered ramp. Water
 // between the two piers is never counted as a support for the castle.
 if(x>=-66.4&&x<=-30.4&&abs(z-32)<2.03)return toSlip(x)
 if(abs(x+57.36)<1.52&&z>=24&&z<=29.98)return .327+.983*ease(24,29.98,z)
 if(x>=-97.7&&x<=-90.3&&z<=-2.41&&z>=-13.35)return toDoor(z)
 if(x> -90.3&&x<=-85.36&&abs(z+4.07)<1.47)return mix(.692,toDoor(z),ease(-85.36,-90.3,x))
 if(x<-108.41||x>-79.59||z< -35.14||z> -12.96)return null
 if(z< -31.1&&abs(x-home.x)>4.21)return null
 if(z> -16.91||z< -31.09)return home.y
 if(abs(z-home.stair)<1.217&&x>=home.end&&x<=home.start){
  const n=min(home.n,1+floor((home.start-x)*home.n/(home.start-home.end)))
  return home.y+n*home.storey/home.n
 }
 return y>home.y+home.storey*.58?baySteps.floor(x,z):home.y
}
export function stairAt(x,z,y){
 // A polar angle is ambiguous on the upper turns. Choose the turn
 // nearest the previous soles, not the highest floor at this X/Z.
 const g=gallery,a=atan2(z,x)/g.da
 return a+g.turn*round(((y-keep.y)/g.rise-a)/g.turn)
}
export function towerFloor(x,z,y){
 const r=hypot(x,z),g=gallery
 if(r>15.04)return null
 if(r>=g.inner-.065&&r<=g.outer+.065){
  const f=stairAt(x,z,y)
  if(f>=0&&f<g.count&&abs(y-keep.y-f*g.rise)<2.4)
   return keep.y+min(g.count,1+floor(f))*g.rise
 }
 return y>keep.y+g.h-1.8?keep.y+g.h:keep.y
}
export function westFoot(x,z,y){
 if(x>2049&&x<2130&&z>4644&&z<4715)return portFloor(x-bay.x,z-bay.z,y)
 if(x>7595&&x<7627&&z>2106&&z<2138)return towerFloor(x-keep.x,z-keep.z,y)
 return null
}
export function westTread(x,y,z){
 if(x>2056.4&&x<2064.51&&abs(z-bay.z-home.stair)<1.23&&y>3.56&&y<7.45)
  return {id:'manor-stairs',rise:0,width:2.3,depth:.32}
 if(x>7598&&x<7624&&z>2110&&z<2134){
  const u=x-keep.x,w=z-keep.z,r=hypot(u,w),g=gallery
  if(r>g.inner-.15&&r<g.outer+.15&&abs(towerFloor(u,w,y)-y)<.215)
   return {id:'lake-spiral',rise:0,width:3.04,depth:r*g.da}
 }
 return null
}

export function towerRail(x,y,z,r,h){
 const u=x-keep.x,w=z-keep.z,g=gallery
 if(abs(u)>18+r||abs(w)>18+r||y+h<=keep.y||y>keep.y+g.h+1.2)return false
 const d=hypot(u,w),v=y-keep.y
 // No falls through the lantern or over the parapet. A person can
 // leave the spiral only at the entrance or at the top gallery.
 if(d<g.inner+r-.045&&v<g.h-.4)return true
 if(v>g.h-.6&&d+r>=14.13&&d-r<15.05)return true
 if(v>g.h-.28&&d<g.inner+r&&d>g.inner-r){
  const n=stairAt(u,w,y)
  if(n>g.count-19.54&&n<g.count-.06)return true
 }
 if(d<g.outer+r+.03&&d+r>g.outer-.03&&v<g.h+1.08){
  const n=stairAt(u,w,y),inside=abs(n*g.rise-v)<1.24
  if(inside&&n>5.1&&n<g.count-1.47)return true
  if(v>=g.h-.26&&n>g.count-17&&n<g.count-1.47)return true
 }
 return false
}

// The tower's outer shoreline uses the same height triangles as the lake.
function tidalShelves(x,z,y){
 const rim=ease(161,139,abs(x))*ease(108,93,abs(z))
 if(!rim)return y
 // Marsh spits run out to sea from the two outer banks. Protect the
 // full low-tide crossing, both berths, skiff turning basin and dry road.
 const bars=max(
  ease(1,.16,hypot((x+132+.413*(z-22))/25,(z-22)/14)),
  ease(1,.21,hypot((x+118-.723*(z-46))/27,(z-46)/13)),
  ease(1,.08,hypot((x+83+1.13*(z-64))/21,(z-64)/11)),
  ease(1,.12,hypot((x+48-.419*(z-72))/20,(z-72)/21)),
  ease(1,.07,hypot((x+37-.361*z)/17,(z+3)/14)))
 const bed=ease(9,18,causeway(x,z))*max(ease(-102,-116,x),ease(40,55,z))
 const spit=1.74+.171*sin(.39*z+.193*x)
 let v=mix(y,max(y,mix(-1.14,spit,ease(.014,.708,bars))),bed*ease(.009,.19,bars))
 const tail=ease(-52,-13,x)*ease(47,67,z)
 const run=x+24-16*sin(.074*z)
 v=mix(v,min(v,-.62+.073*cos(z*.36)),tail*ease(25,3,abs(run)))
 // Beyond the castle, low parallel beach ridges rise toward the inland
 // grassland. Leave the player approach and all three road axes intact.
 const d=hypot(x,z)
 const road=min(abs(x*.9615-z*.2747),abs(x*.457+z*.89),abs(x*.9265+z*.3764))
 const dune=ease(19,46,d)*ease(2.7,21,road)*ease(-7,32,x)
 const crease=sin(x*.087+sin(z*.077)*1.3+z*.033)
 v+=dune*(3.74+2.35*crease+1.26*sin(z*.091-.028*x))
 // Small rolls in the upper grazing land behind the house and a hollow
 // on the east side of the carriage drive. The 8 m grid around all
 // supports, the skiff, ebb crossing and tidal basin stays unchanged.
 if(y>2.46&&d>18.41&&z< -38&&x< -16){
  const shoulder=ease(-38,-55,z)*ease(-143,-118,x)
  const roll=ease(1,.173,hypot((x+66)/65,(z+66+.22*(x+68))/33))
  const gap=ease(1,.11,hypot((x+67)/21,(z+59)/25))
  v+=shoulder*(roll*(3.19+.723*cos(x*.171)+.58*sin(z*.19))-1.16*gap)
 }
 if(y>4.51&&d>18.41&&x>-20&&z>9){
  const orchard=ease(1,.06,hypot((x-32+.09*z)/23,(z-53)/47))
  const bank=ease(1,.082,hypot((x+7)/12,(z-39)/21))
  const hollow=ease(1,.118,hypot((x-14+.123*z)/14,(z-37)/19))
  v+=ease(17,23,d)*ease(3.15,10.53,road)*(bank*1.224+orchard*(1.472+.538*sin(z*.153))-1.061*hollow)
 }
 return mix(y,v,rim)
}

function ribbon(x,z,spine){
 let d=1e4
 for(let i=1;i<spine.length;i++){
  const [a,b,r]=spine[i-1],[u,v,h]=spine[i]
  const p=u-a,q=v-b
  const t=min(1,max(0,((x-a)*p+(z-b)*q)/(p*p+q*q)))
  d=min(d,hypot(x-a-t*p,z-b-t*q)/mix(r,h,t))
 }
 return d
}
// Water from the original 277 m basin, not an added horizontal disc.
// Two winding arms skirt the dry shoulder. The green ridge between them
// remains an unbroken continuation of the tower's footings.
const north=[[-301,-28,61],[-247,-25,65],[-189,-43,56],[-142,-34,38],[-108,-29,33],[-81,-14,13]]
const south=[[-310,155,79],[-235,144,73],[-185,118,58],[-149,99,54],[-101,105,48],[-63,84,44],[-46,66,28]]
export function uplandGrade52(x,z,y){
 const rim=ease(344,301,abs(x))*ease(292,242,abs(z))
 if(!rim)return y
 const d=hypot(x,z),tower=hypot(x+49,z-12)
 // Lift the exposed flanks but never a triangle touching the pond,
 // landing circle, portal or spiral foundation. The outer moraine runs
 // with the strata, through both the green bank and the cliff cuts.
 if(d>19.18&&tower>21.83&&y>285&&(x>0||x< -36.1||z< -6.01||z>10.11)){
  const lens=(a,b,w,l,k)=>ease(1,.13,hypot((x-a+k*(z-b))/w,(z-b)/l))
  const bluff=4.267*lens(-28,-15.8,27,13.7,.34)+3.407*lens(23,27,27,16.7,-.47)
  const moraine=7.7*lens(63,82,46,75,.321)+5.9*lens(127,124,35,84,.31)
  const low=3.697*lens(-17.3,24.73,13.3,16.2,.438)+1.476*lens(-39,42,19,12.7,-.1)
  const away=min(.3328*x+.9429*z<0?abs(.943*x-.333*z):d,-.1909*x+.9816*z>0?abs(.982*x+.19*z):d,.8648*x+.5021*z>0?abs(.502*x-.865*z):d)
  y+=ease(18.781,23.17,d)*ease(20.823,25.25,tower)*ease(3.52,11.76,away)*(bluff+low+moraine)
 }
 // The castle, the gate and the little pool on the approach were surveyed
 // independently. Do not perturb their surrounding grid vertices.
 if(d<=22||tower<=28||x<0&&x> -43&&z> -14&&z<35)return y
 const road=min(abs(.943*x-.333*z),abs(.982*x+.19*z),abs(.502*x-.865*z))
 const arm=min(ribbon(x,z,north),ribbon(x,z,south))
 const trace=arm+.037*sin(.117*x)*sin(.127*z)+.029*sin(.191*z-.071*x)
 const head=ease(28,56,tower)*ease(23,55,d)
 const shelf=min(y,270.1+8.1*ease(.174,.68,trace)+1.35*sin(.043*x-.028*z))
 let v=mix(y,shelf,ease(1.13,.577,trace)*head*ease(6,17,road))
 // Broken lateral moraines screen the transition to the ochre range.
 const rise=ease(24,88,d)*ease(289,310,y)*ease(8,34,road)
 const belt=.51+.45*sin(.033*x-.041*z+1.3*sin(.037*z))
 const turf=sin(.097*x+.058*z)+.75*sin(.081*z-.127*x)
 const ridge=4.89+17*belt*belt+2.27*turf
 v+=max(0,ridge)*rise*ease(1.26,1.64,trace)*ease(27,62,tower)
 // A modest rise on either side of the approach gives the clearing a
 // finite edge without narrowing it or changing any structure's foundation.
 v+=head*ease(6,21,road)*(3.7*ease(1,.11,hypot((x-31)/38,(z+32)/27))+
  4.1*ease(1,.16,hypot((x+15)/33,(z+55)/29)))
 return mix(y,v,rim)
}

