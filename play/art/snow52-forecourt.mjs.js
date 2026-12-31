// The lee drift stops at a slatted wind break. At the mill the crews
// have heaped cinders against a much darker run of steam pipes. These
// are outside the broad carrier roads and existing station boarding deck.
import {parcel,block} from '../atlas.mjs.js'
import {mine} from '../ore-topology.mjs.js'
import {driftBand52} from './pass52-spindrift.mjs.js'
const {sin,cos,PI,min,max,hypot,ceil,atan2,abs}=Math
const steel=0x3a454b,umber=0x634237,paint=0x923f2c,copper=0x905c3e,white=0xe1e8eb,ice=0x90a5bb,black=0x282928
function windrow({ground,roof,site},a,b,width,h,phase){
 const L=hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/L,s=(b[1]-a[1])/L
 const coal=site===mine,n=ceil(L/(h<.42?.779:.541))
 const rim=[[-1,-.074,ice],[-.837,.041,ice],[-.358,.541,0xb2c1ce],
  [-.129,.936,0xc8d5df],[.018,1,0xdce5e9],[.224,.757,0xe9edf1],
  [.417,.411,0xd7e0e2],[.762,.121,0xc8d5e3],[1.132,-.069,ice]]
 let prior
 for(let j=0;j<=n;j++){
  const t=j/n,d=t*L,H=sin(t*PI)**.633,run=.27*sin(d*.762+phase)+.16*sin(d*.313+phase)
  const r=h*H*(.754+.19*sin(.672*d-.812*phase)+.113*cos(1.733*d)),row=[]
  for(const [k,y,colour] of rim){
   const f=width*((.261+.972*H)*k+run)
   const x=a[0]+c*d-s*f,z=a[1]+s*d+c*f
   const delta=y<0?y:r*y+.047*H*cos(2.617*d+k*2.461)
   const dye=coal&&k<-.25?0x837869:colour
   row.push(roof.pt(x,ground(x,z)+delta-.061*(1-H)**2,z,dye,(coal?.758:.883)+.099*sin(d*.72+phase+k)+.067*k))
  }
  if(prior){
   if(coal)roof.band(prior,row,false)
   else driftBand52(roof,prior,row)
  }
  prior=row
 }
}
function snowGate(ctx,a,b,j){
 const {site,solid,detail,roof,glass,ground,r}=ctx
 const L=hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/L,s=(b[1]-a[1])/L,U=ceil(L/3.13)
 const yaw=-atan2(s,c)
 const P=(d,k,v=0)=>{const x=a[0]+c*d-s*v,z=a[1]+s*d+c*v;return [x,ground(x,z)+k,z]}
 for(let m=0;m<=U;m++){
  const t=m*L/U,T=(m+1)*L/U
  solid.box(...P(t,.65),.209,1.828,.24,umber,yaw)
  solid.box(...P(t,1.38),.263,.212,.26,j%2?paint:steel,yaw)
  roof.box(...P(t,1.57),.328,.13,.31,white,yaw)
  if(m===U)continue
  const [x,y,z]=P((T+t)*.5,0)
  parcel(site.x+x,site.z+z,T-t+.199,.255,y-.261,y+1.61,-yaw)
  for(const h of [.457,1.168])solid.beam(P(t,h),P(T,h),.119,umber,4,.119,false)
  const n=ceil((T-t)/.372)
  for(let k=0;k<n;k++){
   const d=t+(k+.5)*(T-t)/n,h=1.117+.193*r()
   const X=P(d,.131,.121),Y=P(d,h+.194,.194)
   detail.beam(X,Y,.109,k%5?0x926642:0x793b28,4,.141)
  }
  const D=sin(j+1)>.1?1:-1
  detail.beam(P(t,.838+D*.43,.151),P(T,.838-D*.43,.151),.081,steel,4)
  roof.beam(P(t,1.252),P(T,1.293),.099,white,5,.117)
 }
 // Visible from the landing. Keep tall painted tips at the open end
 // of each gap so walkers can still read it in blowing snow.
 if(j<2){
  const k=j?L:0
  solid.beam(P(k,-.18),P(k,2.85),.101,paint,7)
  solid.beam(P(k,2.717),P(k,3.212),.26,steel,6)
  glass.beam(P(k,2.786),P(k,3.146),.277,0xf2bd69,6)
  roof.beam(P(k,3.209),P(k,3.421),.359,white,6,.071)
  for(let i=0;i<2;i++)solid.beam(P(k,1.617+i*.47),P(k,1.816+i*.47),.113,white,6)
  const [x,y,z]=P(k,0)
  block(site.x+x,site.z+z,.154,y-.22,y+3.3)
 }
}
function steam(ctx,x,from,to){
 const {ground,solid,detail,glass,roof,site}=ctx
 const top=max(ground(x,from),ground(x,to))+3.216
 const head=[x,top,from],end=[x,top,to]
 solid.beam(head,end,.268,0x654637,10)
 solid.beam([x+.443,top-.147,from],[x+.443,top-.147,to],.143,steel,7)
 parcel(x+site.x,site.z+(from+to)/2,1.01,to-from+.516,top-.346,top+.349)
 for(let i=0;i<=4;i++){
  const z=from+i*(to-from)/4,y=ground(x,z)
  const S=(j,h,k=0)=>[x+j,h,z+k]
  if(i===0||i===4){
   const s=i?1:-1
   let p=S(0,top)
   for(let j=1;j<=6;j++){
    const a=j*PI/12,next=S(0,top-.742+.742*cos(a),s*.742*sin(a))
    solid.beam(p,next,.278,copper,8,.274,false);p=next
   }
   solid.beam(p,S(0,y-.26,s*.742),.283,copper,8)
   block(x+site.x,site.z+z+s*.742,.293,y-.36,top+.224)
  }
  const p0=S(-.214,y-.419),p1=S(-.214,top-.116)
  solid.beam(p0,p1,.169,steel,5)
  solid.box(x-.091,y+.323,z,.876,.934,.784,0x625e53)
  detail.beam(S(-.192,top-1.231),S(.617,top-.436),.084,steel,4)
  detail.beam(S(-.431,top-.377),S(.749,top-.377),.134,steel,4)
  parcel(x+site.x-.123,site.z+z,.779,.672,y-.274,top+.29)
  solid.beam(S(0,top,-.113),S(0,top,.113),.32,steel,9)
  if(i!==4)roof.beam(S(0,top+.218,.28),S(-.041,top+.211,3.174),.093,0xb1b6b8,5,.057)
  if(i%2===0){
   const k=x>0?-1.414:1.414
   solid.beam(S(-.214,top-.171),S(k,top-.171),.07,black,6)
   detail.beam(S(-.21,top-.946),S(k,top-.192),.056,steel,5)
   solid.beam(S(k,top-.157),S(k,top-.371),.097,steel,7,.383)
   glass.beam(S(k,top-.366),S(k,top-.768),.232,0xf6ac54,7,.179)
   solid.beam(S(k,top-.771),S(k,top-.831),.227,black,6)
  }
 }
}
function scrub(ctx,x,z,k){
 const {ground,detail,r}=ctx
 const y=ground(x,z)
 for(let i=0;i<6;i++){
  const a=i*2.399,z0=z+.38*sin(a)*k,x0=x+.378*cos(a)*k
  const h=k*(.724+.657*r()),p0=[x0,ground(x0,z0)-.107,z0],p1=[x0+.697*k*cos(a),y+h,z0+.58*k*sin(a)]
  detail.beam(p0,p1,.041,0x795640,3,.017,false)
  for(let j=0;j<3;j++){
   const t=.37+.151*j,p=p0.map((v,s)=>v+t*(p1[s]-v)),d=a+j*2.43
   const q=[p[0]+k*.489*cos(d),p[1]+h*.31,p[2]+k*.442*sin(d)]
   detail.beam(p,q,.025,0x875739,3,.008,false)
   if(i%3===0)detail.beam(q,[q[0]+.17*cos(d),q[1]+.057,q[2]+.13*sin(d)],.068,0xabbcca,3,.024)
  }
 }
}
export function forecourt52(ctx){
 const {site,ground,detail,r}=ctx
 const coal=site===mine
 if(coal){
  for(const x of [-30.63,32.87])steam(ctx,x,-31.48,-9.613)
  const a=[[[-30.8,-8.13],[-13.1,-5.83],1.123,.42],[[15.3,-4.52],[31.4,-4.757],1.621,.378],
   [[17.31,4.17],[34.1,8.17],1.162,.149],[[30.73,-20.1],[31.16,-35.4],1.47,.644],
   [[-29.12,-12.91],[-28.77,-34.37],1.228,.578],[[-.29,5.49],[2.1,27.5],1.069,.146],
   [[7.784,9.6],[8.758,25.31],.962,.158],[[6.91,29.431],[16.3,30],1.152,.231]]
  for(let i=0;i<a.length;i++)windrow(ctx,...a[i],i+.48)
  for(let i=0;i<249;i++){
   const x=(r()-.35)*52,z=-5.64+.067*x-.451*sin(.237*x)+(i%2?1:-1)*(1.739+r()*1.573)
   if(hypot(x,z)<5.42)continue
   const w=.02+r()*.073
   detail.ell(x,ground(x,z),z,w,w*.79,w*.68,i%4?0x463f3a:0x705342,5,2,i,.144)
  }
 }else{
  for(const [j,[a,b]] of [
    [[16.72,-12.81],[27.147,-16.82]],[[27.12,-2.49],[17.614,-.123]],
    [[-25.93,2.61],[-19.144,1.327]],[[-19.47,13.49],[-29.211,18.437]],
    [[19.19,-45.71],[31.39,-54.147]],[[-21.195,-23.26],[-27.3,-19.52]]
   ].entries()){
    snowGate(ctx,a,b,j)
    const L=hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/L,s=(b[1]-a[1])/L
    windrow(ctx,[a[0]-s*.71,a[1]+c*.71],[b[0]-s*.71,b[1]+c*.71],1.95,.71+j*.047,j)
    for(let u=0;u<L;u+=1.377+r()*1.414)scrub(ctx,a[0]+c*u+s*1.719,a[1]+s*u-c*1.719,.513+.549*r())
   }
  const drift=[
   [[-19.4,3.84],[-6.03,1.867],1.21,.212],[[5.8,9.13],[13.351,-.12],1.123,.098],
   [[6.776,-14.37],[2.916,-26.616],1.234,.177],[[12.33,-15.41],[28.178,-20.447],1.651,.358],
   [[9.619,-5.241],[23.11,-6.257],1.117,.218],[[-6.971,10.731],[-18.617,14.413],1.412,.174],
   [[-49.11,-32.73],[-26.23,-50.271],2.413,.733]
  ]
  for(let i=0;i<drift.length;i++)windrow(ctx,...drift[i],i+.261)
 }
}
