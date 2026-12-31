// A single tree seen at root level and again above the cloud deck.
// All dimensions in local metres. The upper crossing is carried by two
// living limbs, with smaller outriggers under the damaged stone circle.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
const {sin,cos,PI,hypot,abs,min,max}=Math, turn=2*PI
const lime=[0xbca881,0xe1caa1,0xd9c298,0xcab997,0xb8a88e,0xdec6a0]
const green=[0x578338,0x5e9536,0x759f3c,0x376933,0x456633,0x9dae49]
const gold=[0xbdc84b,0xe4c650,0x86a13b,0xb5bd38,0x9aac3d]
const wood=[0x785039,0x684733,0x513e30,0x996b44,0x654831]
const bronze=0x744934,brass=0xe5b16b,oxide=0x448882
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

export function canopy({level,group,nodes,edges},buildGarden){
 const r=random(6514+level),pick=a=>a[Math.floor(r()*a.length)]
 const rock=batch(),timber=batch(),metal=batch(),leaf=batch(),pane=batch(),foam=batch(),silk=batch(),umbra=batch()
 const cylinder=(g,x,y,z,h,a,b,c,n=12)=>g.beam([x,y,z],[x,y+h,z],a,c,n,b)
 const shadow=(x,z,a,b,y=-.025)=>{
  const j=umbra.pt(x,y,z,0x231726),q=[]
  for(let k=0;k<12;k++)q.push(umbra.pt(x+a*cos(k*turn/12),y,z+b*sin(k*turn/12),0x231726))
  for(let k=0;k<12;k++)umbra.idx.push(j,q[(k+1)%12],q[k])
 }
 function blade([x,y,z],a,l,h,w,c,fold=.25){
  const q=(t,d,v,s)=>leaf.pt(x+l*t*cos(a)-d*w*sin(a),y+h*t+v*l,z+l*t*sin(a)+d*w*cos(a),c,s)
  const b=q(0,0,0,.44),A=q(.38,-1,fold*.69,.86),m=q(.46,0,fold,1.14),B=q(.41,1,fold*.65,.83),e=q(1,0,0,1.22)
  leaf.idx.push(b,A,m,b,m,B,A,e,m,m,e,B)
 }
 function bouquet(x,y,z,s,count,flower){
  for(let j=0;j<count;j++){
   let a=r()*turn,d=s*r()*.8
   const h=s*(.45+r()*.85),p=[x+cos(a)*d,y,z+sin(a)*d]
   blade(p,a,s*(.3+r()*.6),h*.67,s*.14,pick(green))
   if(!flower||j%3)continue
   const b=[p[0]+h*.2,y+h,p[2]+h*(r()-.5)*.6]
   leaf.beam(p,b,s*.022,0x63923e,4,s*.012,false)
   const W=s*(.13+.104*r())
   const angle=r()*turn
   for(let k=0;k<8;k++){
    const t=angle+turn*k/8
    blade(b,t,W,cos(t)*W*.44+sin(t)*W*.27+W*.26,W*.225,flower,.19)
   }
   leaf.ell(...b,W*.35,W*.245,W*.35,0xffb523,6,3)
  }
 }
 function vine(x,y,z,len,dx=0,dz=0,roses=false){
  let last=[x,y,z]
  for(let i=1;i<=len*7;i++){
   const t=i/(len*7),p=[x+t*dx+.07*sin(i*1.5),y-t*len,z+t*dz+.06*cos(i)]
   timber.beam(last,p,.016,0x544527,4,.012,false)
   for(let k=0;k<3;k++)blade(p,r()*turn,.13+.13*r(),r()*.18-.2,.085,pick(green))
   if(roses&&r()<.35)bouquet(...p,.23,4,r()<.45?0xfcbaac:0xfff9de)
   last=p
  }
 }
 // Ridges share a continuous rotating cross-section through each elbow.
 function bough(data,N=18){
  const path=new T.CatmullRomCurve3(data.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.42)
  const steps=(data.length-1)*5
  let prev,V=new T.Vector3(0,1,0)
  if(abs(path.getTangent(0).y)>.85)V.set(0,0,1)
  for(let j=0;j<=steps;j++){
   const t=j/steps,A=path.getPoint(t),D=path.getTangent(t)
   const U=V.clone().cross(D).normalize()
   V=D.clone().cross(U).normalize()
   const k=min(data.length-2,Math.floor(j/5)),f=j/5-k
   const radius=data[k][3]*(1-f)+data[k+1][3]*f,row=[]
   for(let i=0;i<N;i++){
    const a=turn*i/N,twist=a+.41*sin(5*t)+.7*t
    const ridge=.099*sin(6*a+t*2)+.051*cos(11*a-t*3.1)+.03*sin(3*a+8*t)
    const W=U.clone().multiplyScalar(cos(twist)).addScaledVector(V,sin(twist))
    const m=W.y,P=A.clone().addScaledVector(W,radius*(1+ridge))
    const c=m>.63&&sin(3*a+7*t)>.07?0x6b752e:wood[(i*7)%wood.length]
    row.push(timber.pt(P.x,P.y,P.z,c,(.88+m*.27)*(1+ridge*2)))
   }
   if(prev)timber.band(row,prev)
   prev=row
  }
 }
 function tuft(x,y,z,s,autumn){
  const palette=autumn?gold:green
  const col=pick(palette)
  leaf.ell(x,y,z,s,.45*s,.88*s,col,8,4,r()*turn,.27)
  for(let i=0;i<38;i++){
   const a=r()*turn,f=.48+.52*r(),l=s*(.13+.28*r())
   blade([x+s*cos(a)*f,y+s*(r()-.45)*.75,z+s*sin(a)*f*.84],a,l,l*(r()-.58),l*.32,pick(palette))
  }
 }
 function tree(x,z,upper){
  const s=upper?1:1.29
  bough([[x,-17,z,4.3*s],[x-.6,-4,z,3.1*s],[x,.1,z,2.44*s],[x-.65,3,z-.3,2.14*s],[x+.69,7,z,.9*s],[x+1,14,z-.8,.38]],36)
  for(let i=0;i<11;i++){
   const a=i*turn/11,R=(2.7+1.52*r())*s
   const at=(d,y,w,off=0)=>[x+d*cos(a+off),y,z+d*sin(a+off),w*s]
   bough([at(.8,5,.69,.52),at(1.76*s,2.2,.67,.23),at(2.04*s,.8,.85),at(R,-.47,.55),at(R+.5,-1.4,.08)],10)
   let A=at(1.2,4+2*r(),.89),B=at(4.4,6+2*r(),.58,.19),C=at(8,7+3*r(),.31),D=at(11,9+3*r(),.05,.12)
   bough([A,B,C,D],14)
   for(let j=0;j<5;j++){
    const M=lerp(B,D,j/5),E=[M[0]+r()*6-3,M[1]+1+r()*2,M[2]+r()*6-3,.04]
    bough([[...M.slice(0,3),.17],E],6)
    tuft(...E.slice(0,3),1.48+r()*1.6,upper&&r()<.75)
   }
  }
 }
 // Perpendicular shallow mouldings, long weather marks and hanging ivy
 // distinguish the surviving entablature from the missing column drums.
 function column(x,z,H,link){
  const base=-.032
  shadow(x,z,.91,.96)
  rock.box(x,.082,z,1.26,.228,1.26,pick(lime))
  rock.box(x,.247,z,1.15,.11,1.15,pick(lime))
  cylinder(rock,x,.3,z,.106,.58,.5,0x8e7a57,18)
  cylinder(rock,x,.406,z,.103,.51,.448,pick(lime),18)
  const top=H>.8?H:.8
  for(let y=.5;y<top-.01;y+=.92){
   const h=min(.92,top-y)
   cylinder(rock,x,y,z,h,.428-y*.012,.428-(y+h)*.012,pick(lime),24)
   cylinder(rock,x,y,z,.025,.435-y*.012,.43-y*.012,0x8e816b,24)
  }
  for(let k=0;k<18;k++){
   const a=k*turn/18,P=(y,d)=>[x+cos(a)*d,y,z+sin(a)*d]
   rock.beam(P(.5,.417),P(top,.422-top*.012),.047,pick(lime),6,.038)
   if(link)rock.beam(P(top-.02,.34),P(top+.27,.56),.066,pick(lime),5,.093)
   else if(r()<.71)rock.beam(P(top-.02,.29),P(top+.19*r(),.27),.104,pick(lime),5,.071)
  }
  if(link){
   cylinder(rock,x,H,z,.29,.411,.61,pick(lime),16)
   rock.box(x,H+.35,z,1.22,.143,1.22,0x9c8e73)
   rock.box(x,H+.49,z,1.33,.154,1.33,pick(lime))
   for(let i=0;i<4;i++)vine(x+.59,H+.54,z+.83*r()-.41,1+r()*3.1,-.22)
   bouquet(x+.46,H+.57,z,.37,13,0xfffcf3)
  }
  bouquet(x+.48,base,z+.47,.49,10,0xfffbea)
 }
 function motion(g,label,p,overrides={}){
  const m=g.attach(group,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide,...overrides}),label)
  m.position.set(...p)
  return m
 }
 function windEye(){
  const x=22.59,z=-6,y=2.17
  // The two jambs cradle the lower curve. The opening frames cloud and
  // sky; its small bronze chimes lag behind the rush of petals.
  const point=(a,d,off=0)=>[x+off,y+sin(a)*d,z+cos(a)*d]
  for(let k=0;k<28;k++){
   const a=k*turn/28+.005,b=(k+1)*turn/28-.005,c=pick(lime)
   for(const t of [-.226,.226])rock.quad(point(a,1.11,t),point(b,1.11,t),point(b,1.39,t),point(a,1.39,t),c)
   for(const d of [1.11,1.39])rock.quad(point(a,d,-.226),point(b,d,-.226),point(b,d,.226),point(a,d,.226),c,.86)
   for(const t of [a,b])rock.quad(point(t,1.11,-.226),point(t,1.11,.226),point(t,1.39,.226),point(t,1.39,-.226),c)
   metal.beam(point(a,1.146,-.227),point(b,1.146,-.227),.027,brass,5)
   if(k%2===0)metal.ell(...point((a+b)/2,1.27,-.246),.027,.058,.058,oxide,7,4)
  }
  rock.box(x,.359,z,.858,.856,2.09,0xc4af8e)
  rock.box(x,.83,z,1.011,.171,2.28,pick(lime))
  for(let s of [-1,1]){
   rock.box(x,1.024,z+s*.89,.67,.437,.454,0xbda281)
   bouquet(x-.48,-.035,z+s*.65,.46,12,0xfff6d9)
  }
  const g=batch(),chimes=[]
  for(let i=0;i<49;i++){
   const a=turn*r(),d=.31+.68*r(),l=.027+.039*r()
   g.ell(-r()*2.3,d*cos(a),d*sin(a),l,.009,l*.482,pick([0xfffcda,0xffed95,0xfff5db]),5,3,a,.12)
  }
  for(let i=-1;i<=1;i++){
   const h=.27+.18*(1-abs(i)),q=batch()
   cylinder(q,0,-h,0,h,.011,.011,bronze,5)
   cylinder(q,0,-h-.15,0,.157,.094,.042,brass)
   q.ell(0,-h-.156,0,.035,.046,.035,bronze)
   q.quad([0,-h-.194,-.036],[0,-h-.194,.036],[-.067,-h-.417,.028],[-.067,-h-.418,-.028],0xcc7535)
   chimes.push(motion(q,'pendant',point(PI/2+i*.223,1.136)))
  }
  const gust=motion(g,'daisies in the wind',[x,y,z],{emissive:0xffdb77,emissiveIntensity:.43})
  gust.visible=false
  let age=0
  return (dt,time,p,seen)=>{
   age=seen.has('temple116')?age+dt:0
   const passage=age%6
   gust.visible=age>0&&passage<3.44
   gust.position.x=x+2.28-1.41*passage
   gust.rotation.x=age*2.51
   gust.scale.setScalar(max(.001,min(1,passage*4,(3.44-passage)*2)))
   for(let j=0;j<3;j++)chimes[j].rotation.z=(age?.45:.053)*sin(time*(4.3+j*.17)+j*.38)
  }
 }
 function springBloom(){
  const flowers=[],x=-5.64,z=3.07
  for(let k=0;k<11;k++){
   const a=k*2.41,s=.105+r()*.044,d=k/11,p=[x+cos(a)*d*.37,1.52+(1-d)*.21,z+sin(a)*d*.48]
   leaf.beam([p[0]-.074,1.014,p[2]],p,.013,0x487336,5,.007)
   blade([p[0]-.04,1.286,p[2]],a,.176,.093,.041,0x6c963c)
   const g=batch()
   for(let j=0;j<10;j++){
    const t=j*turn/10
    // Orient each lobe around the disk instead of using upright ellipses.
    const q=(u,v,w)=>[-s*w,s*(u*cos(t)-v*sin(t)),s*(u*sin(t)+v*cos(t))]
    g.quad(q(.1,0,0),q(.76,-.205,.26),q(1.01,0,.37),q(.76,.205,.26),0xfffbee)
   }
   g.ell(-.04,0,0,.038,.056,.056,0xffb32a,9,5)
   const m=motion(g,'white bloom',p,{emissive:0xf0d9bc,emissiveIntensity:.11})
   m.scale.setScalar(.071);m.rotation.y=.29*sin(a);m.rotation.z=-.28-r()*.49
   flowers.push(m)
  }
  const g=batch()
  for(let j=0;j<42;j++){
   const t=r()
   g.ell(-.95*(1-t),.323*sin(PI*t)-.52*t,(r()-.5)*(.14+.47*t),.026,.037,.026,0x9beaff,5,3)
  }
  const spray=motion(g,'water drops',[x,1.938,z],{emissive:0x9ce3f8,emissiveIntensity:.42})
  // A short dipping ladle tips the falling arc off its rim.
  const ladle=batch()
  cylinder(ladle,0,-.124,0,.121,.101,.187,oxide,14)
  cylinder(ladle,0,-.012,0,.02,.197,.197,brass,14)
  cylinder(ladle,0,.009,0,.005,.167,.167,0x8ac9e2,14)
  ladle.beam([-.175,-.035,0],[-.864,.102,0],.034,0xb78855,8,.026)
  const dipper=motion(ladle,'copper ladle',[x-1.122,1.981,z])
  dipper.visible=spray.visible=false
  let age=0
  return (dt,time,p,seen)=>{
   age=seen.has('seed116')?age+dt:0
   spray.visible=age>0&&age<1.22
   spray.position.y=1.953-min(age,1.22)*.25+.032*sin(time*9)
   spray.position.z=z+.069*sin(time*6)
   dipper.visible=spray.visible
   dipper.position.y=spray.position.y+.067
   dipper.position.z=spray.position.z
   dipper.rotation.z=-.39-.17*sin(age*3)
   for(let k=0;k<flowers.length;k++){
    const t=min(1,max(0,(age-.34-k*.065)*1.46))
    flowers[k].scale.setScalar(.071+.929*t*t*(3-2*t))
    flowers[k].rotation.x=k+.096*sin(time*2+k)
   }
  }
 }
 function shrine(){
  tree(-4,0,true)
  for(const [a,b] of edges){
   const A=nodes[a],B=nodes[b],dx=B[0]-A[0],dz=B[1]-A[1],l=hypot(dx,dz)
   const at=(t,o,y,w)=>[A[0]+t*dx+o*dz/l,y,A[1]+t*dz-o*dx/l,w]
   bough([at(-.05,0,-3.45,2.89),at(.43,.17,-3.2,2.59),at(.83,-.18,-2.96,2.35),at(1.05,0,-3.3,2.89)],24)
   for(const side of [-1,1]){
    bough([at(0,1.3*side,-1.92,1.35),at(.41,1.34*side,-1.58,1.19),at(.79,1.15*side,-1.62,1.26),at(1,1.22*side,-1.79,1.35)],14)
    for(let i=0;i<l*1.3;i++){
     const t=(i+r())/(l*1.3),[x,,z]=at(t,side*(1.76+.18*r()),0,0)
     leaf.ell(x,-.264,z,.64,.31,.64,pick(green),7,3,0,.17)
     if(r()<.71)bouquet(x,.006,z,.18+.27*r(),8,r()<.42?0xfffeec:null)
     if(r()<.14)vine(x+side*dz/l*.49,-.16,z-side*dx/l*.49,1+r()*2.4)
    }
   }
  }
  bough([[-4,-12,0,5.1],[6,-8,-5,3.2],[16,-4.7,-7,3.1],[21,-3,-6,2.3],[25,-1.6,-4.5,1.16],[28,.4,-3,.18]],28)
  bough([[-4,-8,0,4],[-11,-6.7,3,3.28],[-16,-3.1,6,2.5],[-21,-.9,7,.11]],20)
  bough([[15,-5,-6,2.3],[18,-2,-9,1.3],[20,2,-12,.78],[23,4.9,-12,.57],[29,5,-10,.08]],20)
  for(let j=0;j<17;j++){
   const t=j/17,x=22+6*t,y=4.8,z=-12+2*t
   const A=[x,y,z,.13],B=[x+.6,y+r()*2-.35,z+r()*6-3,.022]
   bough([A,B],6);tuft(...B.slice(0,3),.68+r(),true)
  }
  for(let i=0;i<9;i++)tuft(26+2.5*r(),.12+r(),-4+r()*2,.75,true)
  const [X,Z]=nodes.temple
  cylinder(rock,X,-1.48,Z,1.29,3.54,4.84,0x857257,36)
  cylinder(rock,X,-.21,Z,.17,4.89,4.84,0xc6ac89,36)
  for(let k=0;k<32;k++){
   const a=k*turn/32,x=X+cos(a)*4.57,z=Z+sin(a)*4.57
   rock.box(x,-.35,z,1.02,.56,.936,pick(lime),-a)
   if((k>=10&&k<=12)||(k>=17&&k<=21))continue
   if(k%3===0)rock.box(x,.123,z,.67,.386,.78,pick(lime),-a)
   if(r()<.9)bouquet(x,-.038,z,.34+.21*r(),12,0xfffbef)
  }
  for(const [x,z,h,link] of [[-1.8,-3.32,4.74,true],[.82,-3.32,4.74,true],[3.23,-1.75,2.65],[3.32,1.41,1.31],[1.27,3.32,4.77,true],[-.89,3.32,1.47],[-3.71,.35,1.05]])column(X+x,Z+z,h,link)
  for(let i=0;i<4;i++)rock.box(X-2.21+i*1.14,5.51,Z-3.32,1.132,.416,.97,pick(lime))
  rock.box(X-.51,5.77,Z-3.32,4.63,.115,1.09,pick(lime))
  vine(18.66,5.83,-8.78,2.18,.22,.08)
  // Break the skyline with far-off terraced aqueducts poking through
  // the clouds, deliberately leaving the sunward horizon empty.
  for(let i=0;i<6;i++){
   const a=.19+turn*i/6,x=43*cos(a),z=43*sin(a),y=-7.65-i*.53
   for(let k=-4;k<=4;k++){
    const X=x+k*1.69
    rock.box(X,y-2.3,z,.59,5.4,2.4,0x9aa0a1)
    rock.box(X,y+.46,z,1.7,.88,2.64,0xc7beb6)
    if(k%3===0){
     const h=1.6+r()*3.2
     cylinder(rock,X,y+.9,z,h,.81,.71,0xdacbb8,9)
     cylinder(metal,X,y+.9+h,z,1.29,.83,0,0x559398,9)
    }else leaf.ell(X,y+1,z,.88,.77,.76,0x7f9751,6,3)
   }
  }
  for(let j=0;j<58;j++){
   const a=j*2.4,d=9+r()*63,x=d*cos(a),z=d*sin(a),s=3+r()*5,y=-15-r()*5
   for(let i=0;i<8;i++){
    let f=.31+r()*.82
    foam.ell(x+(r()-.5)*s*3,y+(r()-.5)*5,z+(r()-.5)*s*3,s*f*1.52,s*f*.84,s*f*1.4,pick([0xfff1d9,0xe9ecff,0xffe8da]),10,6,r()*3,.063)
   }
  }
 }
 function wheelbarrow(x,z){
  const axle=z-.58,y=.306
  const at=(a,d)=>[x,y+d*sin(a),axle+d*cos(a)]
  metal.beam([x-.29,y,axle],[x+.29,y,axle],.068,bronze,10)
  for(let k=0;k<24;k++){
   const a=turn*k/24,b=a+turn/24
   timber.beam(at(a,.29),at(b,.29),.042,0x94623b,6,.042,false)
   metal.beam(at(a,.324),at(b,.324),.021,0x483a34,6,.021,false)
   if(k%2===0)timber.beam(at(a,.03),at(a,.28),.02,0xbd925d,5,.016)
  }
  for(const i of [-1,1]){
   timber.beam([x+i*.185,y,axle-.06],[x+i*.43,.89,z+1.12],.052,0xa87846,7)
   timber.beam([x+i*.34,.635,z+.41],[x+i*.377,-.034,z+.55],.045,0x89532d,6)
   for(let k=0;k<5;k++){
    const d=.315+.027*k
    timber.box(x+i*d,.685+k*.084,z,.043,.081,.94+k*.045,pick(wood))
    timber.box(x,.685+k*.084,z+i*(.462+.021*k),2*d,.081,.041,pick(wood))
   }
   for(const j of [-1,1]){
    timber.beam([x+i*.32,.64,z+j*.376],[x+i*.47,1.091,z+j*.47],.037,0xbf8954,5)
    metal.ell(x+i*.499,1.027,z+j*.454,.018,.026,.026,0x534638,6,3)
   }
  }
  timber.box(x,.623,z,.69,.084,.97,0x603825)
  timber.box(x,.986,z,.818,.065,1.07,0x382518)
  for(let i=0;i<12;i++)bouquet(x+.55*(r()-.5),1.016,z+.8*(r()-.5),.24+.17*r(),8,level===7?null:0xfffcdf)
  shadow(x,z,.58,1.05)
 }
 function pot(x,y,z,s,bloom){
  const c=pick([0xac593c,0xc47c51,0xa85836,0x995436,0xbf7356])
  cylinder(rock,x,y,z,s*.92,.41*s,.588*s,c)
  cylinder(rock,x,y+s*.82,z,s*.18,.643*s,.644*s,0xcc8454)
  cylinder(timber,x,y+.996*s,z,.015,.541*s,.541*s,0x482b1a)
  bouquet(x,y+s,z,s*(1.1+r()*.76),10,bloom)
 }
 function irrigation(x,z,side){
  const X=x+side*.48,outer=x+side*1.04
  cylinder(metal,outer,2.77,z,1.04,.077,.077,bronze)
  metal.beam([outer,2.77,z],[X,2.59,z],.078,bronze,9)
  for(const h of [2.88,3.52])cylinder(metal,outer,h,z,.074,.099,.099,brass)
  cylinder(metal,X,2.03,z,.56,.056,.427,oxide,16)
  cylinder(metal,X,2.57,z,.044,.447,.448,brass,16)
  cylinder(metal,X,2.0,z,.084,.072,.068,brass)
  cylinder(silk,X,1.415,z,.59,.027,.013,0xa0e8ff,7)
  cylinder(metal,X,1.25,z,.176,.136,.366,0x255397,16)
  cylinder(metal,X,1.421,z,.025,.37,.376,brass,16)
  cylinder(silk,X,1.443,z,.009,.349,.349,0x609fb5,16)
  cylinder(metal,X,.116,z,1.16,.064,.068,oxide)
  metal.beam([X,.255,z],[x-side*.48,.12,z],.06,oxide)
 }
 function greenhouse(){
  tree(0,0,false)
  cylinder(rock,0,-2.7,1,2.54,18.4,19.7,0x826d4e,56)
  cylinder(leaf,0,-.18,1,.139,19.72,19.7,0x7d993c,56)
  shadow(0,0,5.66,4.26)
  for(let i=0;i<210;i++){
   let a=r()*turn,d=6+r()*13,x=cos(a)*d,z=1+sin(a)*d
   if(x< -3.4&&x> -13&&z> -8&&z<6)continue
   if(d<12&&r()<.52)continue
   bouquet(x,-.054,z,.15+r()*.36,11,r()<.41?0xfff9d1:null)
   if(d>14&&r()<.6)tuft(x,-.06,z,.62+r()*1.83,false)
  }
  const X=-8.13,Z=-7.2,R=3.88,len=12.5,H=3.72
  rock.box(X,-.16,Z+len/2,R*2+.62,.25,len+.5,0xc3ab80)
  const roof=(k,z)=>[X+R*cos(k*PI/16),H+2.49*sin(k*PI/16),z]
  for(let k=0;k<=16;k++){
   metal.beam(roof(k,Z),roof(k,Z+len),k%4?.029:.061,bronze,7)
   if(k===16)break
   for(let b=0;b<10;b++){
    const z=Z+len*b/10,z1=z+1.25
    if(b%4===1&&(k===4||k===12))continue
    pane.quad(roof(k,z),roof(k+1,z),roof(k+1,z1),roof(k,z1),pick([0x8ed0db,0x9fd5ec,0xc9eeee]))
    metal.beam(roof(k,z),roof(k+1,z),b%2?.024:.061,b%2?bronze:0x603529,6)
    if(b===9)metal.beam(roof(k,z1),roof(k+1,z1),.06,bronze,6)
   }
  }
  for(const s of [-1,1]){
   const x=X+s*R,q=x-s*1.04
   for(let j=0;j<=5;j++){
    const z=Z+2.5*j
    // Keep the approach from C unobstructed through the first bay.
    if(s<0||j!==0){
     rock.box(x,.193,z,.78,.471,.78,0xa78d6e)
     for(let h=0;h<4;h++)rock.box(x,.669+h*.48,z,.527,.473,.62,pick(lime))
     rock.box(x,2.422,z,.64,.184,.745,0xc7ae85)
     metal.beam([x,2.49,z],[x,H+.1,z],.089,bronze,8)
    }
    if(j===5)break
    if(j===0&&s>0)continue
    for(let k=0;k<11;k++){
     const at=(i,d,o)=>[x+o,2.5+d*sin(i*PI/11),z+1.25+d*cos(i*PI/11)]
     const col=pick(lime),A=k+.01,B=k+.99,w=.258,D=k===5?1.324:1.224
     for(const side of [-w,w])rock.quad(at(A,.963,side),at(B,.963,side),at(B,D,side),at(A,D,side),col)
     rock.quad(at(A,.963,w),at(B,.963,w),at(B,.963,-w),at(A,.963,-w),col,.76)
     rock.quad(at(A,D,w),at(B,D,w),at(B,D,-w),at(A,D,-w),col)
    }
    if(j%2===1)vine(x-s*.37,3.82,z,1.65,-.08*s,.26,true)
    if(j%2===0||s<0)irrigation(q,z,s)
   }
   metal.beam([x,H+.1,Z],[x,H+.1,Z+len],.145,oxide,10)
   for(let sign of [-1,1])rock.box(q-s*.52+sign*.131,.035,Z+len/2,.058,.164,len,pick(lime))
   silk.box(q-s*.52,.046,Z+len/2,.214,.028,len,0x649dae)
   const bays=s>0?3:5
   for(let j=s>0?1:0;j<bays;j++){
    const z=Z+2.5*j+1.25
    shadow(q,z,.84,1.42)
    for(const side of [-1,1]){
     timber.box(q,.67,z+side*1.04,.72,.098,.091,wood[3])
     for(const sign of [-1,1])timber.box(q+sign*.243,.31,z+side*1.04,.087,.72,.087,pick(wood))
    }
    for(let k=-1;k<=1;k++)timber.box(q+k*.234,.758,z,.226,.075,2.46,pick(wood))
    for(let k=-2;k<=2;k++)pot(q+.114*sin(k),.796,z+k*.463,.178+r()*.162,r()<.33?pick([0xffefbe,0xff9890,0xfffcee]):null)
    for(let k=0;k<4;k++){
     const p=[x-s*.39,-.014,z+r()*1.94-.97]
     for(let f=0;f<9;f++)blade(p,turn*r(),.53+.41*r(),.58+1.3*r(),.177,pick(green),.52)
    }
   }
  }
  wheelbarrow(-5.64,3.07)
  for(let i=0;i<6;i++)pot(-4.83+r()*.23,-.035,.94+i*.68,.32+.22*r(),i%2?0xfff4de:null)
  for(let k=1;k<=9;k++){
   const t=k/10,A=roof(16*t,Z+len),B=roof(16*(t-.1),Z+len)
   tuft(A[0],A[1]-.11,A[2],.479,false)
   timber.beam(B,A,.151,pick(wood))
   vine(...A,1.21+r()*.7,.33*cos(k),-.2,true)
  }
  for(let j=0;j<10;j++){
   const a=j*turn/10,x=12*cos(a),z=1+12*sin(a)
   if(x< -6)continue
   rock.box(x,.127,z,4.11,.34,1.79,pick(lime),PI/2-a)
   leaf.box(x,.315,z,3.83,.054,1.51,0x493622,PI/2-a)
   for(let i=0;i<21;i++){
    const t=3.44*(r()-.5),d=r()-.5
    bouquet(x+t*sin(a)+d*cos(a),.331,z-t*cos(a)+d*sin(a),.28+.37*r(),7,j%2?0xfda699:0xffecbd)
   }
  }
  cylinder(rock,9,-.094,.3,.25,1.87,1.87,0x998265,32)
  cylinder(silk,9,.162,.3,.018,1.76,1.76,0x539cb1,32)
  for(let i=0;i<24;i++){
   const a=i*turn/24
   rock.box(9+1.86*cos(a),.162,.3+1.86*sin(a),.298,.23,.476,pick(lime),-a)
  }
 }
 let animate
 if(buildGarden)animate=buildGarden({rock,timber,leaf,metal,silk,foam,shadow,tuft,vine,bouquet,cylinder,wheelbarrow,pot,pick,r})
 else if(level===9){shrine();animate=windEye()}
 else {greenhouse();animate=springBloom()}
 const add=(g,label,options={})=>{
  if(!g.idx.length)return
  return g.attach(group,new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide,...options}),label)
 }
 add(rock,'warm limestone and fired clay')
 add(timber,'living oak and cedar')
 add(leaf,'windblown daisies and canopy')
 add(metal,'bronze and stoneware',{metalness:.21,roughness:.47})
 add(pane,'old glass',{transparent:true,opacity:.184,depthWrite:false,roughness:.2})
 add(silk,'spring water',{roughness:.23,metalness:.11,emissive:0x134558,emissiveIntensity:.39})
 add(foam,'cloud sea',{emissive:0xffedf1,emissiveIntensity:.27})
 add(umbra,'contact shade',{transparent:true,opacity:.26,depthWrite:false})
 return animate||(()=>{})
}
