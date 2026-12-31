// A low and a high bedding plane intersect along the two faults flanking
// the grotto. Units are metres along the surveyed wall, not a texture UV.
// Distinct slip lengths keep seams from marching around the whole inlet.
const {floor,abs,max,min}=Math
const mix=(a,b,t)=>a+t*(b-a)
const ramp=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
const ease=(a,b,t)=>ramp((t-a)/(b-a))
const lobe=(x,a,w)=>ramp(1-abs(x-a)/w)
function salt(i){
 let h=Math.imul(i,0x5bd1e995)^0x7b48231
 h=Math.imul(h^(h>>>13),0x27d4eb2d)
 return ((h^(h>>>16))>>>0)/2147483648-1
}
function fold(s){
 const k=floor(s)
 return mix(salt(k),salt(k+1),ramp(s-k))
}
// Profile picked from the sand looking inland. The two shoulders descend
// toward fallen stone, leaving a broader room on the western side.
const lintel=[[-106,19],[-83,14],[-69,10.5],[-56,12.2],[-49,14.8],[-41,16.4],
 [-34,19.4],[-24,22.1],[-17,21.5],[-10,19.8],[-2,20.8],[5,20],[14,21.7],
 [22,21.3],[27,19.4],[33,19.8],[43,16.9],[48,15.4],[55,10.2],[62,11.7],
 [74,15],[88,11.98],[104,19]]
function threshold(x){
 for(let k=1;k<lintel.length;k++){
  const [u,a]=lintel[k-1],[v,b]=lintel[k]
  if(x<=v)return mix(a,b,ease(u,v,x))
 }
 return 19
}
export function cut52(x,z,H,s,L,base,fault,step,cove,launch){
 const inland=ease(-35,3,z)*ease(108,76,abs(x))
 const rock=fold(s*.023+4),fracture=fold(s*.085+183),pocket=fold(s*.162-26)
 const lift=fold(s*.016+27),split=fold(s*.06-46),shear=fold(s*.097+31)
 const shoulder=inland*(max(lobe(x,-65,22),lobe(x,59,15))+.38*lobe(x,-32,8))
 const crux=ease(.24,.89,fold(s*.037+43)+.29*shear)*(1-.68*inland)
 const flank=ease(-.34,.57,fold(.031*s+219)+.3*rock-.1*split)
 const cave=clamp(.96+.14*fracture+.066*pocket-.59*shoulder,.32,1.1)*cove
 const doline=ease(.31,.74,fracture+.31*shear)
 const tint=.5+.5*fold(77+s*.028+.22*shear)
 const seam=.5+.5*fold(s*.127-13)
 const broad=2.2*split+3.26*rock+1.24*fracture+.75*pocket
 const nose=base+(1-launch)*(broad*(.89-.42*inland)-5.7*shoulder-4.3*crux)+.91*doline
 const crown=max(34,H+1.35*fault+5.1*rock+1.98*fracture+1.86*pocket-2.8*crux+1.68*step)
 const jaw=threshold(x)+.46*pocket+.41*split+.21*shear
 const shelf=clamp(mix(15.9+2.7*lift+1.21*fracture+.96*pocket+.81*step-2.4*crux,jaw,inland),10.2,crown-21.5)
 const face=crown-shelf
 const ledge=shelf+clamp(face*(.299+.052*split+.027*shear+.03*lift)+.96*fracture+.61*pocket,6.71,face-15.34)
 const upper=clamp(mix(shelf,crown,.645+.073*rock-.046*lift+.027*pocket)+1.3*shear,ledge+7.34,crown-8)
 // A seam pinches out as the bank steepens. The next cut starts at a
 // different inclination. No distance-based shrink near the landing.
 const a=ease(-.39,.51,split+.34*rock-.26*fracture)
 const b=ease(-.49,.72,-rock+.52*shear+.32*fracture)
 const c=ease(-.19,.83,lift+.34*shear-.29*rock)
 const joint=2.9*doline+.67*step
 const mid=max(nose-mix(8,1.08,inland),nose+mix(3.74*rock+4.2*split-.9*shear,1.6,launch)+joint)
 const high=max(nose-mix(6,1.74,inland),mid+mix(4.4*lift+4.52*shear+2*fracture+1.81,3.8,launch))
 const brink=clamp(high+5.1*lift-1.92*step+4.33*rock+2.8*fracture+4.4*launch,nose-3.3,.27*L)
 const apron=max(inland,ease(-.03,.52,flank)*.78)
 const dip=clamp(.18+.36*fracture-.24*shear+.11*pocket,-.44,.65)
 return {nose,cave,crown,shelf,ledge,upper,mid,high,brink,shoulder,crux,doline,apron,dip,
  a,b,c,tint,seam,pocket,rock,shear,fracture,split}
}
function clamp(x,a,b){return min(b,max(a,x))}
