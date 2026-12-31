// Hoist boat for the west sea. The original four sling sockets, seats and
// motion stay on the bowl. Two geared screws and a timber-keel cradle give
// it a readable front, profile and underside even through the field glass.
import {batch,tau} from '../sculpt.mjs.js'
import {sweep} from '../art/anatomy.mjs.js'
const {sin,cos,PI}=Math
const tin=0x817957,dark=0x36352e,bronze=0xb8864d,copper=0xd5a362,plank=0x724329
const green=0x516459,canvas=0xd6b57b,rust=0x9f4a31,violet=0x392928
function rim(b,point,w,c,n=30){
 let a=point(0)
 for(let i=1;i<=n;i++){
  const p=point(tau*i/n)
  b.beam(a,p,w,c,6,w,false);a=p
 }
}
function sail(b,p,q,h,color){
 b.quad(p[0],p[1],p[2],p[3],color)
 b.quad(q[3],q[2],q[1],q[0],color,.77)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  b.quad(p[i],p[j],q[j],q[i],h)
 }
}
export function skycrane(T,vessel,geom,mat){
 const hull=batch(),metal=batch(),glow=batch(),blades=batch()
 // Longitudinal formers support the two belts. They follow the measured
 // exterior of the open ceramic body, including under its shoulder.
 const profile=[[1.684,1.462],[1.872,1.076],[2.18,.746],[2.388,.23],[2.443,-.23],[2.409,-.82],[2.213,-1.407],[1.869,-1.84],[1.408,-2.25]]
 for(let i=0;i<14;i++){
  const a=tau*(i+.5)/14
  const path=profile.map(([r,y])=>[sin(a)*r,y,cos(a)*r])
  sweep(metal,path,[.066,.041,.052,.072],i%2?bronze:dark,7,16)
  for(let j of [2,4,6,8])metal.ell(...path[j],.072,.067,.069,copper,7,4)
 }
 for(const [r,y,w,c] of [[2.167,.738,.081,bronze],[2.41,-.192,.072,dark],[2.421,-.804,.112,green],[2.205,-1.399,.069,bronze],[1.356,-2.265,.084,dark]]){
  rim(metal,a=>[r*sin(a),y,r*cos(a)],w,c,42)
 }
 // A deep undercarriage with a load-bearing crossbeam and four fairleads.
 hull.box(0,-1.642,-.117,3.803,.95,2.76,plank)
 hull.box(0,-2.065,-.117,4.058,.269,2.916,dark)
 hull.box(0,-1.184,-.117,4.139,.141,2.868,tin)
 for(const s of [-1,1]){
  for(let i=-2;i<=2;i++){
   const z=.497*i-.123
   hull.box(s*1.93,-1.59,z,.053,.526,.39,green)
   if(i%2===0)glow.box(s*1.961,-1.578,z,.032,.277,.225,0xecac57)
  }
  for(const u of [-1,1]){
   const a=s*1.817,z=u*1.244-.117
   metal.beam([a,-2.176,z],[a,-1.092,z],.093,bronze,8)
   metal.beam([a,-2.126,z],[s*.89,-2.257,u*.72],.071,dark,7)
   metal.beam([a,-1.921,z],[s*2.63,-1.443,u*.68],.066,bronze,6)
   metal.ell(a,-1.985,z,.148,.163,.148,bronze,11,6)
  }
  // Tapered, cambered stub wing. The front and rear spars share the
  // nacelle axis. Blade sweep lies ahead of all supports.
  const wing=(x,y)=>[s*x,.61+.16*(x-2)+y,.91-.24*(x-2)]
  const back=(x,y)=>[s*x,.61+.16*(x-2)+y,-1.262+.19*(x-2)]
  for(let i=0;i<7;i++){
   const l=2+.312*i,h=l+.312
   const panel=d=>[wing(l,d),wing(h,d),back(h,d),back(l,d)]
   sail(hull,panel(.116),panel(-.144),plank,i>4?rust:i%2?0xcba670:canvas)
   metal.beam(wing(l,.115),back(l,.115),.044,bronze,6)
  }
  metal.beam(wing(1.83,0),wing(4.27,0),.086,plank,7)
  metal.beam(back(1.83,0),back(4.27,0),.087,plank,7)
  for(let j of [-1,1]){
   const arm=[s*3.785,.785,j*.446]
   metal.beam([s*1.807,-1.86,j*.875],arm,.087,green,7,.063)
   metal.beam([s*2.04,-1.343,j*.29],arm,.04,copper,6)
   metal.beam([s*1.488,1.513,j*.492],[s*3.814,1.157,j*.423],.027,dark,6)
  }
  const X=s*3.79,Y=.89
  const pod=(z,d,w,c)=>metal.beam([X,Y,z],[X,Y,z+d],w,c,14,w*.971)
  pod(-1.025,2.263,.484,green)
  pod(-1.101,.16,.517,bronze);pod(1.031,.29,.521,tin);pod(1.24,.421,.195,dark)
  for(let j=0;j<7;j++)pod(.137*j-.839,.061,.507,dark)
  metal.ell(X,Y,-1.12,.484,.477,.481,plank,12,7)
  metal.ell(X,Y,1.61,.284,.273,.332,bronze,12,8)
  rim(metal,a=>[X+1.213*cos(a),Y+1.213*sin(a),1.552],.046,bronze,34)
  for(let j=0;j<4;j++){
   const a=j*PI/2+.73
   metal.beam([X+.4*cos(a),Y+.4*sin(a),1.013],[X+1.21*cos(a),Y+1.21*sin(a),1.53],.046,dark,6)
  }
  glow.ell(s*4.174,1.117,-.819,.097,.088,.104,s<0?0xd05833:0x85bb98,10,6)
  // Forked tail fins and horizontal elevator.
  metal.beam([s*1.65,-.381,-1.49],[s*1.097,.469,-3.864],.14,dark,8,.089)
  const fin=x=>[[x,.032,-2.13],[x,1.524,-3.311],[x,1.641,-3.97],[x,.129,-4.13]]
  sail(hull,fin(s*1.04),fin(s*1.165),bronze,rust)
  const plate=y=>[[0,y,-2.01],[s*2.12,y,-3.054],[s*2.168,y,-3.671],[0,y,-3.82]]
  sail(hull,plate(.314),plate(.169),bronze,green)
  // Raised glass windscreen shelters the two original seats.
  const P=(x,y,z)=>[s*x,y,z]
  for(let j=0;j<3;j++){
   const f=j/3,k=f+1/3,l=f*1.343,h=k*1.343
   const point=(x,t)=>P(x,1.214+.704*t,1.493-.31*t-.288*x*x)
   hull.quad(point(l,0),point(h,0),point(h,1),point(l,1),0x496d71)
   metal.beam(point(l,0),point(l,1),.046,dark,6)
   metal.beam(point(l,1),point(h,1),.06,bronze,7)
  }
 }
 for(let j=0;j<3;j++){
  const a=j*tau/3
  const p=(u,v,h)=>[(.15+u*.958)*cos(a)-v*sin(a),(.15+u*.958)*sin(a)+v*cos(a),h+.117*v-.043*u]
  const q=h=>[p(0,-.056,h),p(.637,-.151,h),p(1,.04,h),p(.88,.136,h)]
  sail(blades,q(.028),q(-.027),copper,canvas)
  blades.quad(p(.768,-.073,.032),p(.812,-.056,.032),p(.82,.119,.032),p(.778,.126,.032),rust)
 }
 const solid=mat(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.077,roughness:.757}))
 const aged=mat(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.305,roughness:.53}))
 const emissive=mat(new T.MeshBasicMaterial({vertexColors:true}))
 const attach=(b,m,n)=>{const node=b.attach(vessel,m,n,true);geom(node.geometry);return node}
 attach(hull,solid,'風帆與吊艙');attach(metal,aged,'繫帶骨架與雙發動機');attach(glow,emissive,'航標燈')
 const left=attach(blades,solid,'木槳左'),right=left.clone()
 vessel.add(right);left.position.set(-3.79,.89,1.592);right.position.set(3.79,.89,1.592)
 right.name='木槳右'
 return t=>{left.rotation.z=t*14.292+sin(t*3.91)*.37;right.rotation.z=-left.rotation.z+.87}
}
