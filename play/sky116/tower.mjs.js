import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {canopy} from './canopy.mjs.js'
const {cos,sin,PI,abs,exp,min}=Math,tau=PI*2
const limestone=[0xe5c996,0xb99468,0xd4b788,0xc7a87d,0xc4ad8e,0xc4a377]
const teal=[0x406055,0x48665f,0x547769,0x385b58,0x60776b]
const timberTones=[0x7d512e,0x805438,0xb58350,0x98663e,0x65432f]
const iron=0x413b31,gilt=0xe5b364,tarnish=0x957045
const petals=[0xfff5dd,0xe78c5d,0xe7bfea,0xf5c04e,0xe27561]

export function tower(ctx){
 const {group,nodes}=ctx
 const [X,Z]=nodes.shutter,front=Z-2.6
 return canopy(ctx,({rock,timber,leaf,metal,silk,foam,shadow,tuft,vine,bouquet,cylinder,wheelbarrow,pot,pick,r})=>{
  function movable(g,name,x,y,z,options={}){
   const m=g.attach(group,new T.MeshStandardMaterial({vertexColors:true,roughness:.73,side:T.DoubleSide,...options}),name)
   m.position.set(x,y,z)
   return m
  }
  function band(x,z,y,R,n,h,stone=limestone){
   for(let k=0;k<n;k++){
    const a=k*tau/n
    rock.box(x+R*cos(a),y,z+R*sin(a),.39,h,2*R*Math.tan(PI/n)+.013,pick(stone),-a)
   }
  }
  function deck(x,z,R){
   cylinder(rock,x,-14,z,13.52,R-.75,R-.22,0x877663,32)
   cylinder(rock,x,-.52,z,.473,R,R,0xc1a87f,32)
   band(x,z,-.43,R,32,.59)
   for(let j=0;j<12;j++){
    const a=j*tau/12
    rock.box(x+cos(a)*(R-.29),-6.45,z+sin(a)*(R-.29),.88,11.75,.991,0xa58e71,-a)
    if(r()<.61)vine(x+cos(a)*(R+.24),-.17,z+sin(a)*(R+.24),1.3+r()*3)
   }
  }
  function arch(x,y,z,R,D){
   for(let k=0;k<17;k++){
    let L=R+.419+(k===8?.13:0)
    const p=(i,d,t)=>[x+cos(i*PI/17)*d,y+d*sin(i*PI/17),z+t*D*.5]
    const a=k+.012,b=k+.988,c=pick(limestone)
    for(const t of [-1,1])rock.quad(p(a,R,t),p(b,R,t),p(b,L,t),p(a,L,t),c)
    for(const d of [R,L])rock.quad(p(a,d,-1),p(b,d,-1),p(b,d,1),p(a,d,1),c,.85)
    rock.quad(p(a,R,-1),p(a,L,-1),p(a,L,1),p(a,R,1),c)
   }
  }
  function pillar(x,z){
   rock.box(x,.198,z,.94,.49,.95,0x947e60)
   for(let k=0;k<8;k++)rock.box(x,.667+k*.477,z,.743,.469,.752,pick(limestone))
   rock.box(x,2.594,z,.877,.128,.867,0xe3c594)
   rock.box(x,4.276,z,.948,.291,.936,0xac8d62)
   rock.box(x,4.486,z,1.11,.162,1.11,0xebcb97)
  }
  function cupola(x,z,h,R){
   cylinder(metal,x,h,z,.21,R,R,0xa77c4e,32)
   const ring=(a,t)=>[x+R*cos(a)*cos(t),h+.213+R*.632*sin(t),z+R*sin(a)*cos(t)]
   for(let i=0;i<24;i++){
    const a=i*tau/24,b=(i+1)*tau/24,c=pick(teal)
    for(let j=0;j<8;j++){
     const t=j*PI/16,u=(j+1)*PI/16
     metal.quad(ring(a,t),ring(b,t),ring(b,u),ring(a,u),c,.71+.061*j)
     metal.beam(ring(a,t),ring(a,u),.037,tarnish,5,.036,false)
    }
   }
   cylinder(metal,x,h+.17+R*.632,z,1.16,.164,.017,gilt)
  }
  // Brass bell seen through both doors. The clapper responds once per opening.
  function bellTower(x,z,h,R){
   cylinder(rock,x,-20,z,20+h,R,R,0xa08568,24)
   band(x,z,h,R,24,.47)
   for(let i=0;i<10;i++){
    const a=tau*i/10
    const x1=x+R*cos(a),z1=z+R*sin(a)
    cylinder(rock,x1,h,z1,3.42,.223,.169,pick(limestone))
    cylinder(rock,x1,h+3.08,z1,.29,.18,.34,0xd2b78e)
    cylinder(rock,x1,h-7.67,z1,7.65,.245,.34,pick(limestone))
   }
   band(x,z,h+3.54,R,24,.406);cupola(x,z,h+3.67,R+.52)
   timber.box(x,h+3.07,z,2*R,.26,.241,timberTones[3])
   const g=batch()
   cylinder(g,0,-.77,0,.76,.61,.241,tarnish,24)
   cylinder(g,0,-1.6,0,.858,.811,.61,0xc49347,24)
   cylinder(g,0,-1.84,0,.257,1.042,.811,gilt,24)
   cylinder(g,0,-2.096,0,.35,.15,.121,iron,8)
   g.ell(0,-2.158,0,.21,.22,.21,tarnish)
   return movable(g,'wind answering bell',x,h+3,z,{metalness:.31})
  }
  deck(X,Z,5.24)
  deck(-10,5,4.8)
  deck(2,-8,4.03)
  deck(10,1,10.58)
  deck(2,8.5,6.09)
  const bell=bellTower(X,-27,-.69,2.51)
  bellTower(22,-20,-4,3.88)
  for(let i=0;i<9;i++){
   const x=X-12+i*3
   rock.box(x,-8,-27,1.08,10,2,pick(limestone))
   rock.box(x,-2.84,-27,3.02,.486,2.32,pick(limestone))
   if(i!==8)arch(x+1.5,-4.54,-27,1.02,1.83)
   tuft(x,-2.16,-27,1.29,false)
  }
  for(let i=0;i<5;i++){
   const z=front+1.16*i
   for(let k=0;k<9;k++)rock.box(X-3.68,.207+k*.514,z,.54,.506,1.154,pick(limestone))
  }
  for(let s of [-1,1]){
   pillar(X+1.82*s,front)
   pillar(X+2.93*s,Z+2.84)
   for(let i=0;i<9;i++)rock.box(X+2.745*s,.21+i*.517,front,1.162,.51,.573,pick(limestone))
   timber.box(X+s*1.496,1.432,front,.139,2.4,.234,timberTones[4])
   for(let y of [.68,2.22])cylinder(metal,X+s*1.448,y-.125,front+.151,.26,.071,.071,iron)
  }
  arch(X,2.564,front,1.427,.74)
  arch(X,2.55,Z+2.84,2.494,.63)
  rock.box(X,.165,front,3.04,.423,.891,0xb09d82)
  timber.box(X,2.638,front,3.11,.141,.246,timberTones[1])
  for(let k=0;k<8;k++){
   const a=k*tau/8
   timber.beam([X,4.46,Z],[X+3.97*cos(a),4.46,Z+3.97*sin(a)],.158,pick(timberTones),8)
  }
  cylinder(timber,X,4.57,Z,.19,4.34,4.34,timberTones[4],24)
  cupola(X,Z,4.75,4.52)
  const doors=[]
  for(let s of [-1,1]){
   const g=batch(),mid=-s*.706
   for(let i=0;i<7;i++)g.box(-s*(.102+i*.202),0,0,.196,2.131,.083,pick(teal))
   for(let i=0;i<10;i++)g.box(mid,-.713+.16*i,.056,1.18,.113,.068,pick(teal))
   for(let a of [.083,1.342])g.box(-s*a,0,.072,.126,2.15,.093,0x53412e)
   for(let y of [-.802,.772]){
    g.box(mid,y,.127,1.401,.123,.046,tarnish)
    for(let j=0;j<5;j++)g.ell(-s*(.081+j*.309),y,.161,.036,.036,.027,gilt,6,3)
   }
   if(s===1)g.box(-1.443,0,.096,.096,2.149,.047,timberTones[4])
   g.ell(-s*1.237,-.126,.133,.067,.067,.097,gilt,8,4)
   doors.push([s,movable(g,'weathered shutter',X+s*1.431,1.486,front+.156)])
  }
  // Rope drum, handwheel and eccentric. Each moving part pivots on the axle.
  const cx=X-2.564,cz=Z+.19
  for(let d of [-.32,.32]){
   for(let s of [-1,1])timber.beam([cx+s*.53,-.05,cz+d],[cx,1.03,cz+d],.085,pick(timberTones),6)
   timber.box(cx,.822,cz+d,1.031,.157,.149,timberTones[4])
  }
  timber.beam([cx,1,cz],[cx,4.57,cz],.25,timberTones[1],14)
  for(let h of [1.66,1.82,3.044,4.23])cylinder(metal,cx,h,cz,.111,.286,.286,tarnish,16)
  const drum=batch()
  drum.beam([0,0,-.581],[0,0,.727],.094,iron,14)
  for(let k=0;k<17;k++)drum.beam([0,0,-.32+k*.04],[0,0,-.283+k*.04],.273,0xb68d58,16)
  const rim=a=>[.734*cos(a),.734*sin(a),.526]
  for(let i=0;i<32;i++){
   const a=i*tau/32,b=(i+1)*tau/32
   drum.beam(rim(a),rim(b),.069,timberTones[3],7)
   if(i%4===0){
    drum.beam([0,0,.526],rim(a),.05,timberTones[2],6)
    drum.beam(rim(a),[.734*cos(a),.734*sin(a),.599],.029,gilt,6)
   }
  }
  drum.beam([0,0,.473],[0,0,.678],.154,tarnish,14)
  drum.beam([.732,0,.49],[.732,0,.885],.06,gilt,8)
  const wheel=movable(drum,'rope drum',cx,1.056,cz)
  timber.beam([cx+.264,1.012,cz],[cx+.264,3.163,cz],.026,0xd9b372)
  timber.beam([cx+.264,3.163,cz],[X-1.36,2.66,front],.026,0xd9b372)
  // Sagged pilot pennants visible above both opened and closed shutters.
  for(let j=0;j<20;j++){
   const P=t=>[X+(t-.5)*3.52,3.48-.34*sin(PI*t),front+.14]
   timber.beam(P(j/20),P((j+1)/20),.019,0xd9b477,4)
  }
  const flags=[]
  for(let s of [-1,1]){
   const g=batch()
   const q=(u,t)=>[s*.25*u,t*(1-.17*u)-.83*u,.32*u+.09*sin(u*10+t)]
   for(let j=0;j<12;j++)g.quad(q(j/12,0),q((j+1)/12,0),q((j+1)/12,.185),q(j/12,.185),s===1?0xec7742:0xffedbd)
   flags.push(movable(g,'wind pennant',X+s*.82,3.222,front+.152))
  }
  // A winding open bridge leading to the wheel-rutted garden.
  for(const [a,b] of ctx.edges){
   const A=nodes[a],B=nodes[b],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),rot=Math.atan2(dx,dz)
   const at=(d,t,h)=>[A[0]+dx*t+d*dz/len,h,A[1]+dz*t-d*dx/len]
   rock.box(...at(0,.5,-.561),4.61,1.017,len,0x9d8869,rot)
   if(a==='cart'||a==='garden')continue
   for(const s of [-1,1])for(let k=0;k<Math.floor(len)-5;k++){
    const t=(k+3)/len
    rock.box(...at(s*2.06,t,.072),.435,.246,.981,pick(limestone),rot)
    if(k%4===0){
     rock.box(...at(s*2.06,t,.328),.467,.66,.426,pick(limestone),rot)
     bouquet(...at(s*1.78,t,-.04),.394,8,0xffecca)
    }
   }
  }
  wheelbarrow(7.28,-3.64)
  // Packed wheel rut reaches the nursery side, picking up wet earth.
  for(let i=0;i<27;i++){
   const t=i/27,z=-4.22-3.17*t,x=7.29-4.16*t*t
   const a=Math.atan2(-8.32*t,-3.17)
   if(i%6!==4)timber.box(x,.024,z,.061,.006,.143+.145*t,0x8d704a,a)
  }
  for(let i=0;i<5;i++)pot(6.01+i*.471,-.044,-2.13,.34+.13*r(),pick(petals))
  for(let j=0;j<10;j++){
   const a=j*tau/10,x=9.8+7.94*cos(a),z=1+7.94*sin(a)
   if(z< -1||x<4)continue
   const p=(u,d,h)=>[x+cos(a)*d+sin(a)*u,h,z+sin(a)*d-cos(a)*u]
   const rot=PI/2-a
   if(Math.hypot(x-14,z-6)<2.24||Math.hypot(x-9,z-8)<1.86)continue
   rock.box(...p(0,0,.213),3.83,.49,1.91,0xa38460,rot)
   leaf.box(...p(0,0,.481),3.68,.11,1.83,0x503322,rot)
   for(let s of [-1,1]){
    for(let i=0;i<5;i++)rock.box(...p(1.476-.738*i,s*.9,.493),.717,.203,.197,pick(limestone),rot)
    rock.box(...p(s*1.863,0,.493),.16,.203,1.97,pick(limestone),rot)
   }
   for(let k=0;k<32;k++)bouquet(...p(3.44*(r()-.5),1.439*(r()-.5),.523),.25+r()*.443,8,petals[j%5])
  }
  for(let j=0;j<19;j++){
   const a=j*tau/19,x=10+cos(a)*9.61,z=1+sin(a)*9.61
   if(x<4||z< -6||x<12&&z>7)continue
   const h=1.54+r()*2.76
   rock.box(x,.321,z,.97,.79,.92,pick(limestone),-a)
   cylinder(timber,x,.61,z,h,.117,.053,0x5d412a)
   for(let i=0;i<5;i++)leaf.ell(x,.992+i*h*.194,z,.592-i*.087,h*.368,.57-i*.078,pick([0x31512f,0x446023,0x496339]),9,4,a,.18)
   bouquet(x,-.04,z,.51,10,0xfffaef)
  }
  // Rain collector: scupper basins set into the parapet feed a blue runnel.
  const [rx,rz]=nodes.rain
  for(let i=-3;i<=3;i++){
   const x=rx+i*.96,z=rz+2.29
   rock.box(x,.07,z,.948,.231,1.201,pick(limestone))
   silk.box(x,.189,z,.962,.021,.856,0x5d9195)
   for(let s of [-1,1])rock.box(x,.21,z+s*.507,.947,.179,.158,pick(limestone))
   if(i%2)continue
   rock.box(x,.776,z+.731,.681,1.62,.632,pick(limestone))
   rock.box(x,1.638,z+.731,.871,.174,.799,pick(limestone))
   cylinder(metal,x,1.731,z+.72,.472,.108,.666,0x518481,16)
   cylinder(metal,x,2.187,z+.72,.063,.704,.705,gilt,16)
   cylinder(silk,x,2.246,z+.72,.01,.655,.655,0x8bc8bc,16)
   metal.beam([x,1.086,z+.742],[x,1.086,z+.031],.084,tarnish,8)
   for(let k=0;k<9;k++){
    const p=t=>[x,1.085-.89*t*t,z+.031-.393*t]
    silk.beam(p(k/9),p((k+1)/9),.037,0xb9f3fc,6,.037,false)
   }
   vine(x+.38,1.747,z+.771,1.376,.17,-.371)
  }
  for(let j=0;j<64;j++){
   const a=j*2.4,d=15+r()*46
   foam.ell(d*cos(a),-13-r()*5,d*sin(a),6+r()*7,2+r()*4,6+r()*7,0xfff3df,10,6,a,.17)
  }
  let amount=0,age=0
  return (dt,time,p,seen)=>{
   const open=seen.has('shutter116')
   age=open?age+dt:0
   amount+=((open?1:0)-amount)*(1-exp(-min(dt,.1)*3.46))
   for(const [s,m] of doors)m.rotation.y=-s*amount*1.68
   wheel.rotation.z=-amount*tau*.87
   const t=Math.max(0,age-.59)
   bell.rotation.z=.67*sin(t*5.63)*exp(-t*.674)
   for(let i=0;i<flags.length;i++)flags[i].rotation.x=-(.17+.41*amount)*(.85+.24*sin(time*3.66+i))
  }
 })
}
