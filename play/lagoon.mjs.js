import {fishingBeach} from './art/dock52-strand.mjs.js'
import {loft52,foremast52} from './art/cay52-village.mjs.js'
import {tidalShore52} from './art/cay52-strand.mjs.js'
import {cayHouses52,cayOpen52} from './art/cay52-relief.mjs.js'
import {netRoom} from './inhabitants/coast-rooms.mjs.js'
import {batch,shade,sin,cos,tau,PI,hypot,max,min} from './sculpt.mjs.js'
import {iron,mahogany,paper,linen,blue,vermilion,brass,cedar,ink,ropes,buoy,palm,ease} from './quays.mjs.js'
const teal=0x24777a,straw=0xd1a85f
// The roofs use a bent ridge and deep projecting eaves. Platforms step up
// with the tide line, leaving the middle strand clear for disembarking.
function store(o,x,z,w,d,col,huts=true){
 const {r,main:b,trim:t,near:n}=o
 let y=2.6;for(let i of [-.54,0,.54])for(let j of [-.5,.5])y=max(y,.45+o.y(x+i*w,z+j*d))
 const open=x===-78&&z===23
 if(open){
  y=3.2;huts=false;netRoom(o,x,z,w,d,col)
  o.lot(x,z,w*1.21,d*1.31,y+3.65,y+14.81)
 }else{
  b.box(x,y-.23,z,w*1.21,.43,d*1.38,cedar)
  o.lot(x,z,w*1.18,d*1.29,-7,y+4.5)
 }
 o.mark(x,z,w,d)
 const rise=w*.41,wall=y+3.8
 for(let i of [-.54,0,.54])for(let j of [-.6,-.34,.36,.6]){
  let X=x+i*w,Z=z+j*d
  t.beam([X,min(y-.34,o.y(X,Z)-.51),Z],[X,wall-.1,Z],.238,mahogany,7,.173)
  n.beam([X,y,Z],[X,y+.97,Z],.219,col,6)
  t.beam([X,y+1.84,Z],[X-i*2.6,wall-.3,Z],.091,cedar,5)
 }
 if(huts){
  b.box(x,(y+wall)/2,z+d*.111,w,wall-y,d*.72,0xd8aa6a)
  const f=z-d*.253
  t.box(x,y+1.58,f,w*.84,2.62,.132,ink)
  for(let j=-3;j<=3;j++)t.box(x+j*w*.14,y+1.74,f-.09,.19,3.01,.18,cedar)
  for(let i of [-1,1])t.box(x+i*(w*.5+.04),y+1.65,z,.132,1.54,d*.27,col)
 }
 for(let i of [-1,1]){
  const pt=(a,k)=>[x+a*w*(.32+.382*k),wall+rise*(1-k)**2+1.89*(1-k)+.51*a*a-.23,z+i*d*.8*k]
  for(let s=0;s<10;s++){
   const a=s*.2-1
   for(let k=0;k<5;k++){
    b.quad(pt(a,k/5),pt(a+.2,k/5),pt(a+.2,(k+1)/5),pt(a,(k+1)/5),straw,.69+.41*r())
   }
   for(let j=0;j<2;j++){
    let p=pt(a+j*.1,1),q=pt(a+(j+1)*.1,1)
    n.quad(p,q,[q[0],q[1]-.53,q[2]],[p[0],p[1]-.38-r()*.23,p[2]],0x956332)
   }
  }
  t.beam(pt(-1,.97),pt(1,.97),.194,col,6)
  // Staggered thatch courses return over a cane verge. The net room
  // remains open below the eaves.
  for(const k of [.244,.47,.673,.835,1]){
   for(let j=-5;j<5;j++){
    const a=j/5,c=a+.2,U=pt(a,k),V=pt(c,k)
    const lip=(p,s)=>[p[0],p[1]-.214-.136*sin(j+4.41*s+k),p[2]+.094*i]
    t.quad(U,V,lip(V,1),lip(U,0),k===1?0x754e26:0xac8143,.941+.089*cos(j*.31+k))
   }
  }
  for(const a of [-.83,-.51,-.16,.16,.51,.83]){
   const strap=(k,side)=>{
    const P=pt(a+side*.009,k);P[1]+=.093;return P
   }
   for(let j=0;j<5;j++)n.quad(strap(.2*j,-1),strap(.2*j,1),strap(.2*(j+1),1),strap(.2*(j+1),-1),0x765031)
  }
  for(let a of [-1,1]){
   b.quad(pt(a,0),pt(a,.46),pt(a,1),[x+a*w*.694,wall-.14,z],0xb68747)
   t.beam(pt(a,0),pt(a,.46),.148,col,6)
   t.beam(pt(a,.46),pt(a,1),.145,col,6)
  }
 }
 t.beam([x-w*.384,wall+rise+2.13,z],[x+w*.384,wall+rise+2.13,z],.343,col,7)
 if(huts)for(const side of [-1,1]){
  const X=x+side*.286*w,Z=z-.51*d
  t.box(X,y+.537,Z,w*.218,.109,.644,mahogany)
  for(const k of [-1,1])t.box(X+k*.083*w,y+.233,Z,.159,.58,.348,col)
  t.beam([X,wall-.231,Z],[X,wall-1.26,Z],.024,mahogany,5)
  n.beam([X,wall-1.674,Z],[X,wall-1.138,Z],.26,0xd58e45,9,.18)
  ropes(n,[X-side*.109*w,wall-.311,Z],[X+side*.116*w,wall-.311,Z],.302,.032,linen)
 }
}
function canoe(o,x,z,c,k){
 const {trim:b,near:n}=o
 // Port and starboard share a keel. The thwarts follow the actual
 // beam at their station. The coaming turns up into both stems.
 const hull=(v,h,s)=>[x+s*k*(.044+(.866*Math.sqrt(h))*(1-v*v)),h-.39+.81*v**4,z+v*k*5.29]
 for(const s of [-1,1]){
  for(let j=-6;j<6;j++){
   const a=j/6,t=(j+1)/6
   for(const [lo,hi,col] of [[0,.38,0x463529],[.38,.81,c],[.81,.94,linen],[.94,1,mahogany]]){
    b.quad(hull(a,lo,s),hull(t,lo,s),hull(t,hi,s),hull(a,hi,s),col,.78+.22*hi)
   }
   b.quad(hull(a,.59,s),hull(t,.59,s),hull(t,.59,0),hull(a,.59,0),j%2?0x815233:0x946040)
   n.beam(hull(a,1,s),hull(t,1,s),.052,cedar,5,.052,false)
   if(j%2===0&&j!==-6)n.beam(hull(a,.586,s*.96),hull(a,.98,s*.96),.047,mahogany,5)
   if(s===1)b.quad(hull(a,0,-1),hull(t,0,-1),hull(t,0,1),hull(a,0,1),ink)
  }
  b.beam(hull(s,0,0),hull(s,1.11,0),.071,mahogany,7,.102)
 }
 for(const u of [-.5,0,.5]){
  const [X,Y,Z]=hull(u,.86,1)
  b.box(x,Y,Z,2*(X-x),.11,.35,cedar)
 }
 // Bent outrigger. Lash each boom to its seat, gunwale and float.
 const float=u=>[x+k*(2.3-.09*u*u),.116+.291*u**4,z+k*4.8*u]
 for(let j=-5;j<5;j++){
  const a=j/5,t=(j+1)/5,r=u=>k*(.206-.164*u**4)
  b.beam(float(a),float(t),r(a),Math.abs(a+t)>1.5?linen:c,7,r(t),false)
 }
 for(const s of [-1,1]){
  const v=s*.5,U=hull(v,1.07,1),V=float(s*.551),P=[V[0],V[1]+.14,V[2]]
  b.beam(hull(v,1.07,-1),U,.083,straw,6)
  b.beam(U,P,.083,straw,6,.062)
  for(const q of [U,P,hull(v,1.07,-1)])for(const j of [-1,1]){
   const [X,H,Z]=q
   n.beam([X+.072*j,H+.068,Z-.052],[X-.072*j,H-(q===P?.29:.175),Z+.052],.029,linen,5)
  }
 }
 o.lot(x,z,k*1.63,k*9,-1,1)
}
function salvage(o){
 const {stone:beds,r,pick}=o
 const b=batch(),lit=batch()
 const X=88,Z=-126,Y=o.y(X,Z)+.43
 foremast52(o,X,Y,Z)
 // Flooded wooden hull. Leave an open lane to the west for the sub.
 const beam=0x73472e
 for(let j=-6;j<=6;j++){
  let z=j*2.14,len=1-(j/6.48)**4
  for(let side of [-1,1]){
   let p=[X,Y-.8,z+Z]
   for(let i=1;i<=4;i++){
    const q=[X+side*len*(5.01*sin(i*.395)+.31*i),Y-.33+i*1.95+.68*j*j/4.23,z+Z]
    if(i>1&&i<4&&j!==6&&r()>.19)b.box(q[0],q[1],q[2]+1.04,.33,1.56,2.4,0x855b33)
    if(i!==4||r()>.34)b.beam(p,q,.32,beam,5)
    p=q
   }
  }
 }
 b.beam([X,Y-1,Z-4],[X-3.2,Y+17,Z-2],.67,beam,9,.25)
 b.beam([X-2,Y+14,Z-9],[X-3,Y+12,Z+6],.218,beam)
 ropes(b,[X-3,Y+16,Z-2],[X-1,Y+6,Z+12],1.41,.103,0x426c49)
 o.lot(X,Z,11,25,Y-2,Y+8);o.solid(X-2,Z-3,2,Y+6,Y+17)
 for(let i=0;i<121;i++){
  const a=r()*tau,q=r()*35,x=X+cos(a)*q,z=Z+sin(a)*q,y=o.y(x,z)
  if(x>57&&x<79&&z> -139&&z< -100||x<42)continue
  const k=.61+r()
  beds.ell(x,y-.46,z,k*2,k*1.2,k*1.6,0x688f77,7,4,a,.29)
  const pink=pick([0xf78055,0xe9b671,0xd4544c,0xc76b94,0xdbab5d])
  const dir=r()*tau
  if(i%3===0){
   for(let h=0;h<4;h++)b.ell(x+sin(dir)*h*.31,y+k*(1.1+h*.58),z+cos(dir)*h*.31,k*(1.47-h*.17),.29*k,k,pink,8,4,dir,.23)
   continue
  }
  for(let j=0;j<4;j++){
   const s=[x,y+.13,z],t=[x+sin(a+j*2.4)*k,y+k*1.68,z+cos(a+j*2.4)*k]
   b.beam(s,t,k*.26,pink,5,k*.18)
   for(const a of [-1,1]){
    const tip=[t[0]+a*k*r()*.74,t[1]+k*(.94+.74*r()),t[2]+k*cos(dir)*a]
    b.beam(t,tip,k*.169,pink,5,.1)
    lit.ell(...tip,.119,.24,.119,pink,5,3)
   }
  }
 }
 // Low lateral planking and broken upper strakes sit on the old
 // frames. Only the shallow remnants are visible from above.
 const step=(s,q,k)=>{
  const side=1-(q/6.48)**4
  return [X+s*side*(5.01*sin(k*.395)+.31*k+.057),Y-.33+k*1.95+.68*q*q/4.23,Z+q*2.14]
 }
 for(const s of [-1,1]){
  for(let j=-6;j<6;j++){
   const maxRow=j< -2?10:j===4?3:j<3?5:7
   for(let k=0;k<maxRow;k++){
    if((k+2*j+33)%7===0&&k>3)continue
    const A=k*.32,B=A+.291
    b.quad(step(s,j,A),step(s,j+1,A),step(s,j+1,B),step(s,j,B),k%4?0x7f583b:0x4a694f,.66+.15*cos(k*.72+j*.23))
   }
   b.beam(step(s,j,.79),step(s,j+1,.79),.136,0x67613d,6)
   if(j>0&&j<4)continue
   b.beam(step(s,j,3.65),step(s,j+1,3.65),.246,0x98724f,7)
   for(let k=0;k<4;k++){
    const A=step(s,j,.33+.63*k)
    o.trim.ell(...A,.119,.12,.113,0x98704a,7,3)
   }
  }
  for(let k=0;k<19;k++){
   const x=step(s,-4,.21+.16*k)
   const point=v=>[x[0]+.66*v*s+.22*sin(v*3.72+k),x[1]-.61*v,x[2]+.98*v]
   for(let v=.25;v<1.01;v+=.25)b.beam(point(v-.25),point(v),.046,0x48845a,5,.027)
  }
 }
 // Torn sail hangs from two offset gaffs in the lee of the mast.
 const curtain=(u,v)=>{
  const loss=.23*sin(9.31*u)+.12*cos(20*u)
  return [X-2.866-1.824*v*(1-v)*sin(PI*u)+.056*sin(13*u),Y+13.64-u*1.736-v*(6.9+loss),Z-8.4+13.14*u-.63*v]
 }
 for(let i=0;i<19;i++){
  const n=4+Math.round(2*cos(7*i)+1.22*sin(5*i))
  for(let j=0;j<n;j++){
   if(i===8&&j>2||i===16&&j===3)continue
   b.quad(curtain(i/19,j/7),curtain((i+1)/19,j/7),curtain((i+1)/19,(j+1)/7),curtain(i/19,(j+1)/7),0xc2ae85,.53+.14*sin(2.35*i))
  }
 }
 // Keep a full-size wreck on the route but cull delicate reef filaments
 // and emissive polyps when viewing from a dry berth or in flight.
 const wreck=o.part(b,'潟湖・沉船與珊瑚'),glow=o.part(lit,'潟湖・珊瑚微光',o.mat.lamp)
 wreck.castShadow=false;glow.castShadow=false
 o.plans.push(d=>{if(d>414**2)wreck.visible=glow.visible=false})
 o.motions.push((a,t,p)=>{
  const dx=p.x-o.X-X,dz=p.z-o.Z-Z
  const q=dx*dx+dz*dz+(p.y-Y)**2
  wreck.visible=q<221**2
  glow.visible=p.y<1.6&&q<106**2
 })
}
export function lagoon(o){
 const {r,y,leaf,pick,near:n,trim:b}=o
 const finishes=[teal,vermilion,teal,brass,teal,vermilion,blue]
 finishes.forEach((c,i)=>store(o,...cayHouses52[i],c,i!==2&&i!==4))
 // Windward thickets are clustered. Only a few palms frame the lee cove.
 for(const [x,z,num] of [[-56,43,7],[-118,33,7],[-152,11,9],[-80,2,4],[43,32,9],[126,29,7],[148,-6,9],[58,1,3],[-33,26,3]]){
  for(let j=0;j<num;j++){
   const u=x+(r()-.5)*27,v=z+(r()-.5)*23,h=y(u,v)
   if(h<.4||Math.abs(u)<28||(Math.abs(u+57)<3.58&&v<33)||(Math.abs(u-51)<4&&v<0))continue
   const hPalm=9+11*r(),width=4.6+2.9*r(),angle=r()*tau
   if((u< -91||u> -63||v< -1||v>35)&&!cayOpen52(u,v,1.65))palm(o,u,v,hPalm,width,angle)
   else for(let seed=0;seed<58;seed++)r()
   for(let k=0;k<6;k++){
    const a=u+(r()-.5)*9,d=v+(r()-.5)*9,l=y(a,d),size=1.04+2.84*r()
    if(l<.39)continue
    const tone=pick([0x406741,0x355e41,0x4d692d,0x677a34])
    if((a> -94&&a< -63&&d> -5&&d<35)||cayOpen52(a,d,.78*size))continue
    const k=Math.min(size,2.68)
    o.plants.push(['Hedge',a,l-.19,d,k*1.56,k*.71,k,tone,d])
    if(k>2)o.plants.push(['Ivy',a+.5,l+.26,d-.29,k*.87,k*.74,k*1.34,0x879e51,d*.75])
   }
  }
 }
 for(let [x,z,c,k] of [[59,-33,teal,1.11],[65,-24,vermilion,.8],[-49,-56,0xec8e32,.99]])canoe(o,x,z,c,k)
 // Patchwork canvas and netting. A low line leads the eye to the schooner.
 for(let x of [-48,-66]){
  const z=5,Y=y(x,z)
  b.beam([x,Y-1,z],[x,7.9,z],.17,mahogany,7,.129)
  o.solid(x,z,.225,Y-1,7.9)
 }
 ropes(b,[-48,7.58,5],[-66,7.58,5],1.13,.057,mahogany)
 for(let j=0;j<13;j++){
  const s=(j+.5)/13,X=-48-18*s,Y=7.58-4*s*(1-s)*1.13
  b.quad([X+.51,Y,5],[X-.51,Y,5],[X-.142,Y-1.2,4.35],[X-.142,Y-1.2,4.35],pick([teal,brass,linen,vermilion]))
 }
 // A windbreak following the contour, with an open lane behind the beach.
 // The fishing sheds are high and dry, the palm crowns overlap from sea level.
 loft52(o,...cayHouses52[7],vermilion)
 loft52(o,...cayHouses52[8],teal)
 for(let j=0;j<108;j++){
  const u=-202+r()*420,v=67+24*sin(.022*u)+69*r()
  const Y=y(u,v),k=2.4+5*r()
  if(Y<6||v<63&&Math.abs(u)<37)continue
  const height=5+8*r()
  o.trim.beam([u,Y-1,v],[u,Y+height,v],.59,0x694128,5,.26)
  for(let i=0;i<4;i++){
   const a=i*2.4
   const crown=r(),c=pick([0x3e6942,0x376749,0x5b7939,0x477233,0x435e31])
   if(!i)o.plants.push(['Oak1',u,Y-.18,v,k*1.99,height*1.14,k*1.58,c,u])
   if(i<2)o.plants.push(['Hedge',u+cos(a)*k*.45,Y+height*(.44+.36*crown),v+sin(a)*k*.51,k*1.24,k*.73,k,c,a])
  }
  o.solid(u,v,.54,Y-.58,Y+height);o.mark(u,v,k*1.28,k*1.11)
  if(j%5===0)palm(o,u+4,v,18+10*r(),6.47,u)
 }
 fishingBeach(o)
 tidalShore52(o)
 buoy(o,-132,-138,vermilion,1.14,true)
 buoy(o,19,-103,0x18816a,1.09)
 buoy(o,-23,-111,vermilion,.99,true)
 buoy(o,84,-108,0xe0ae38,.78,true)
 salvage(o)
}
