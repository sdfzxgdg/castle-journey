// A threshing ring, shallow silt channels and curved water apron. The
// underside of every set is sunk into the surveyed earth, with a chipped
// shoulder above it. Entrance breaks follow the hauling and foot routes.
import {sin,cos,min,max,tau,hypot,random} from '../sculpt.mjs.js'
import {paving} from './port77-paving.mjs.js'
import {field77,bend77} from './dunes77-court.mjs.js'
const stone=[0xba8756,0xc39663,0xcc9e6d,0xb78354,0xd7ab74,0xab794e]
const damp=[0x987250,0x9d714b,0x96704c,0xa18158,0x7b6244,0xb28354]
const chalk=[0xd4a478,0xbd8857,0xdaaf7a,0xc69663,0xad7950,0xd3a973]
const choose=(r,t)=>t[Math.floor(r()*t.length)]
function yardstone(o,b,P,a,d,l,h,H,palette,r){
 const col=choose(r,palette),chip=.047+.264*r(),cut=.042+.284*r()
 const rim=[[0,.069+.218*r()],[chip,0],[.719+.218*r(),0],[1,.086+.147*r()],[1,.74+.159*r()],[1-cut,1],[.061+.19*r(),1],[0,.696+.228*r()]]
 const rock=rim.map(([m,n])=>{
  const u=a+(d-a)*(.036+.928*m+.046*(r()-.5))
  const v=l+(h-l)*(.056+.888*n+.074*(r()-.5))
  return [u,v,.219*(r()-.81)]
 })
 const strain=.886+.103*cos(a*5.172+d+.832*l)
 let lower
 for(const [margin,y,f] of [[0,-.036,.376],[.006,.627*H,.656],[.057,H,1.074]]){
  const row=[]
  for(const [u,v,j] of rock){
   const [x,z]=P(u+((a+d)*.5-u)*margin,v+((l+h)*.5-v)*margin*1.43)
   row.push(b.pt(x,o.y(x,z)+y+j*H,z,col,f*strain*(.861+.185*r())))
  }
  if(lower)b.band(lower,row)
  lower=row
 }
 // Split around the centre to avoid bridging the crown on uneven plots.
 const [x,z]=P(.5*(a+d),.5*(l+h)),m=b.pt(x,o.y(x,z)+1.007*H,z,col,1.067*strain)
 for(let i=0;i<lower.length;i++)b.idx.push(m,lower[(i+1)%lower.length],lower[i])
}
function courses(o,b,P,start,end,left,right,span,high,colors,r,missing=0){
 let a=start
 while(a<end-.212){
  let d=min(end,a+span*(.62+.77*r()))
  if(end-d<.287)d=end
  if(r()>=missing)yardstone(o,b,P,a+.009,d-.009,left,right,high*(.842+.155*r()),colors,r)
  a=d
 }
}
function covered(b,o,P,a,d,w,r){
 for(let i=0;i<4;i++){
  const v=a+(d-a)*i/4,W=(d-a)*.25
  yardstone(o,b,P,v+.014,v+W-.014,-w,w,.045,chalk,r)
 }
}
function millChannel(o,b,r){
 const {lay}=paving(o,b)
 const track=(u,v)=>field77(u,v+2.221+bend77(u)+.08*sin(.3*u+.32))
 const breaks=[[9.4,17.8],[19.61,21.49],[23.97,26.6],[28.45,34.616]]
 const channel=(u,v,h)=>[...track(u,v),h]
 for(const [a,d] of breaks){
  for(let s of [-1,1]){
   courses(o,b,track,a,d,s*.129,s*.343,.86,.089,stone,r)
  }
  for(let j=0;j<Math.ceil((d-a)*3);j++){
   const q=a+j/3,t=min(q+1/3,d)
   lay([channel(q,-.156,.013),channel(t,-.156,.013),channel(t,.156,.013),channel(q,.156,.013)],
    j%3===0?0x775437:0x735737,.747+.15*r())
   if(j%3===0){
    const [x,z]=track(q+.067,.14*(r()-.5))
    b.ell(x,o.y(x,z)+.016,z,.051,.029,.036,choose(r,damp),5,3,1,.173)
   }
  }
 }
 // Two flush bridges cross the ditch at the drying pads. There is no
 // raised sill across the route between the court and the winnower.
 for(const [u,v] of [[17.8,19.61],[21.49,23.97],[26.6,28.45],[34.616,35.983]])covered(b,o,track,u,v,.528,r)
 for(const [u,v] of [[10.14,14.13],[20.84,23.21],[29.72,33.89]]){
  courses(o,b,track,u,v,.348,.71,.674,.045,chalk,r,.239)
  courses(o,b,track,u,v,-.69,-.352,1.02,.033,stone,r,.411)
 }
 const shoulder=(u,v)=>field77(u,-1.926+.64*bend77(u)+.094*sin(u*.47)+v)
 for(const [u,v] of [[11.74,17.69],[18.51,24.89],[27.33,35.62]]){
  courses(o,b,shoulder,u,v,-.091,.167,.792,.041,stone,r,.207)
 }
}
function circle(o,b,r){
 const P=(u,v)=>{
  const a=u/8.51,R=8.51+v+.15*sin(3*a)+.142*cos(5*a)
  return [R*cos(a),R*sin(a)]
 }
 const routes=[[31,-23],[-39,-28],[-19,-43],[34,-7],[-29,5],[0,31]]
 for(let k=0;k<65;k++){
  const u=k*tau/65,a=8.51*u,d=8.51*(k+1)*tau/65,[x,z]=P(a+.37,0)
  const open=routes.some(([m,n])=>m*x+n*z>0&&Math.abs(n*x-m*z)/hypot(m,n)<2.03)
  if(open&&k%3===1)continue
  yardstone(o,b,P,a+.014,d-.012,-.19,.17+.073*r(),open?.023:.038,stone,r)
  if(!open&&k%3!==1)yardstone(o,b,P,a+.077,d-.091,.248,.55+.23*r(),.029,damp,r)
 }
}
function atWell(o,b,r){
 const P=(u,v)=>{
  const a=u/7.213,R=7.213+v
  return [-39+R*sin(a),-28+R*cos(a)]
 }
 // A curved sill beneath the bucket. Leave breaks where the irrigation
 // stem is already carrying water away from this tank.
 for(const [a,z] of [[.16,2.838],[3.34,6.068]]){
  for(let i=0;i<2;i++){
   const w=i*.548
   courses(o,b,P,a*7.213,z*7.213,-.813+w,-.279+w,.926,.043,i?stone:damp,r,.067*i)
  }
 }
 for(let j=0;j<4;j++){
  const w=j*.584
  const start=3.116+.3*r()+w*.35
  courses(o,b,P,start,12.142-.83*w,.288+w,.862+w,.769,.041,j<2?chalk:stone,r,.094+.147*j)
 }
 // Edges collect sand, clay chips and gravel but still meet the old wall.
 for(let i=0;i<78;i++){
  const u=2.881+8.124*r(),v=1.526+r()**2*1.834,[x,z]=P(u,v),R=.038+.089*r()
  b.ell(x,o.y(x,z)+.004,z,R,.024,R*.634,choose(r,damp),5,3,u,.153)
 }
}
function street(o,b,r){
 const foot=(u,v)=>[1.38-.509*u+.38*sin(.256*u)+.89*v,16+.86*u+.47*v]
 const side=(u,v)=>foot(u,v-2.31+.19*cos(.58*u))
 // A narrow limestone spillway at the alley mouth, with interrupted
 // tread stones where the graded house approaches meet the centre.
 const {lay}=paving(o,b)
 for(const [a,z] of [[-4.3,4.84],[6.2,12.68],[14.39,17.6]]){
  for(const s of [-1,1])courses(o,b,side,a,z,.118*s,.303*s,.683,.047,stone,r)
  for(let u=a;u<z;u+=.397){
   const q=min(z,u+.397),S=(n,v)=>[...side(n,v),.014]
   lay([S(u,-.137),S(q,-.137),S(q,.137),S(u,.137)],0x806040,.686+.19*r())
  }
 }
 for(const [a,d] of [[4.84,6.2],[12.68,14.39]])covered(b,o,side,a,d,.485,r)
 for(let i=-2;i<=2;i++)for(const [a,d] of [[.33,5.33],[9.217,16.932]]){
  const s=.527*i
  courses(o,b,foot,a+.77*r(),d+.73*r(),s-.25,s+.25,.953,.038,i===0?chalk:stone,r,.201+.157*Math.abs(i))
 }
 // The first turn toward the door of the grain house.
 const turn=(u,v)=>[-4.89-.38*u+.895*v,29.47+.901*u+.394*v]
 for(let k=-1;k<=1;k++)courses(o,b,turn,.28,10.078,.539*k-.23,.539*k+.26,.79,.037,stone,r,.3)
}
export function paving77(o,b){
 const r=random(8510407)
 millChannel(o,b,r);circle(o,b,r);atWell(o,b,r);street(o,b,r)
}
