import * as T from '../vendor/three.module.min.js'
import {height,collision,block} from '../atlas.mjs.js'
import {batch,naturalMaterial,tau,random} from '../sculpt.mjs.js'
import {step} from './basin.mjs.js'
import {wellPump} from './apron52-well.mjs.js'
import {reach} from './apron52-reach.mjs.js'
const {abs,hypot,cos,sin,min,max,floor,PI}=Math
const track=x=>{
 const u=step(4160,4261,x),a=1176-26*step(4119,4161,x)
 return a+(1176+.296*(x-4210)+18*sin(.016*x)-a)*u
}
const choose=(r,p)=>p[floor(r()*p.length)]
const pale=[0xe8b472,0xd2a35e,0xcc9556,0xc1894a,0xeda870]
const loose=[0xa46641,0xbb7851,0xcc9160,0xa97349,0xd49e6c,0x945838]
function blowouts(o,r){
 const {drift,detail}=o
 // Low wind deposits taper downwind behind isolated rocks, each fan
 // buried at its margins. No invisible ramp on the traversed tracks.
 function fan(x,z,L,W,H,a){
  const c=cos(a),s=sin(a),tone=choose(r,pale)
  let prev
  for(let j=0;j<=11;j++){
   const u=j/11,w=W*(.22+.78*sin((u**.771)*PI))
   const row=[]
   for(let k=0;k<=6;k++){
    const v=(k-3)/3,sweep=w*(v+.54*sin(u*PI)+.117*cos(u*4.86+a))
    const d=L*(u+.213*v*v*sin(u*PI))
    const X=x+d*c-sweep*s,Z=z+d*s+sweep*c
    const lift=H*sin(u*PI)**1.19*(1-v*v)**2
    const b=height(X,Z)+lift-.067
    row.push(drift.pt(X,b,Z,tone,.86+.127*v+.13*r()-.128*u))
   }
   if(prev)drift.band(prev,row,false)
   prev=row
  }
 }
 function grass(x,z,w){
  const y=height(x,z)
  for(let j=0;j<11;j++){
   const a=tau*r(),h=w*(.603+.61*r()),d=h*(.43+.228*r())
   const point=(u,v)=>{
    const q=d*(.18+.84*u)
    return [x+q*cos(a)+v*sin(a)+.266*u*h,y-.076+u*h*(1.31-.58*u),z+q*sin(a)-v*cos(a)]
   }
   const c=j%3?0xb59143:0x88723a
   detail.quad(point(0,-.06),point(0,.06),point(.6,.047),point(.6,-.047),c)
   detail.quad(point(.6,-.047),point(.6,.047),point(1,.003),point(1,-.003),c,1.194)
  }
 }
 for(let j=0;j<118;j++){
  const x=4105+142*r(),side=j%2?1:-1,z=track(x)+side*(11.731+42*r()**1.59)
  if(abs(height(x,z)-142)>4||collision(x,height(x,z),z,1.681,1.54))continue
  if(hypot(x-4156,z-1150)<16.57||hypot(x-4142,z-1143)<11||hypot(x-4140,z-1178)<14.25
    ||hypot(x-4128,z-1141)<7.39||hypot(x-4124,z-1205)<10||x<4147&&abs(z-1176)<11.24)continue
  // Keep loose scree ankle-high along the turn from the stopping
  // place to the arch. Leave the full-size rocks beyond the turn.
  const looseWidth=.21+r()*.61
  const w=hypot(x-4136,z-1165)<19?Math.min(.205,looseWidth):looseWidth
  fan(x,z,1.37+w*8.86,.743+1.476*w,.121+.224*w,.17+.13*sin(.42*x))
  const h=height(x,z)
  drift.ell(x,h-.076,z,w,w*.724,w*.694,choose(r,loose),8,4,x,.179)
  if(w>.516)block(x,z,w*.78,h-.18,h+w*.724-.07)
  if(j%3===1)grass(x-.461,z+.25,w+.17)
  for(let k=0;k<4;k++){
   const X=x+2.54*r(),Z=z+2.714*(r()-.5),W=w*(.119+.226*r())
   detail.ell(X,height(X,Z),Z,W*1.24,W*.47,W,choose(r,loose),6,3,Z,.151)
  }
 }
 // Broken fans, scrub and shingle on the approach, at human scale.
 for(let j=0;j<77;j++){
  const x=4102+108*r(),z=track(x)+(j%2?1:-1)*(6.238+8.83*r())
  if(hypot(x-4144,z-1144)<6||x>4177&&z>1189)continue
  for(let k=0;k<5;k++){
   const u=x+2.29*r(),v=z+1.164*r(),d=.035+.097*r()
   detail.ell(u,height(u,v)+.011,v,d*1.351,d*.455,d,choose(r,loose),5,3,u,.13)
  }
  if(j%4===0)grass(x,z,.22+.23*r())
 }
 // Shingle follows the fetch line to the water, but leaves the live
 // perch and the return ramp clear for the player and insect families.
 for(let j=0;j<112;j++){
  const a=tau*r(),R=5.291+4.69*r(),x=4128+sin(a)*R,z=1141+cos(a)*R
  const w=.077+.127*r()
  detail.ell(x,height(x,z),z,w,w*.446,w*.781,choose(r,loose),6,3,a,.171)
  if(j%6===2&&z<1145)grass(x,z,.51+r()*.425)
 }
}
function pennants(o,r){
 const {stem,detail,stone,fabric}=o
 // A flared pair visible from altitude. Hoists pass through short
 // pulleys on timber spars. Both lines stay outside the castle wings.
 for(const [side,x,z,H] of [[-1,4110.63,1155.915,14.13],[1,4111.66,1196.36,16.24]]){
  const y=height(x,z)
  const P=(a,b,c)=>[x+a,y+b,z+c*side]
  const A=P(-2.58,H*.86,1.99),B=P(side>0?25.14:18.54,H*.317,side>0?.21:4.613)
  const F=t=>{
   const X=A[0]+t*(B[0]-A[0]),Y=A[1]+t*(B[1]-A[1])-1.794*sin(PI*t)
   return [X,Y,A[2]+t*(B[2]-A[2])]
  }
  for(let i=0;i<16;i++){
   const A=F(i/16),B=F((i+1)/16)
   stem.beam(A,B,.053,0x975e31,5)
   if(!(i%3))continue
   const a=F((i+.114)/16),b=F((i+.95)/16),c=F((i+.6)/16)
   c[0]+=.716;c[1]-=1.61+.84*r();c[2]+=side*.298
   fabric.quad(a,b,c,c,i%3===1?0xc64521:0xf6ce7a)
  }
  const C=[B[0],height(B[0],B[2]),B[2]]
  stem.beam([C[0],C[1]-.52,C[2]],[B[0],B[1]+.42,B[2]],.136,0x693f28,8,.103)
  stone.ell(C[0],C[1]+.06,C[2],.59,.493,.526,0xa87645)
  block(C[0],C[2],.197,C[1]-.34,B[1]+.46)
  block(C[0],C[2],.51,C[1]-.14,C[1]+.51)
  const high=side<0?17.9:21.8
  const u=H*.86/high,L=[4108.4-.4*u,height(4108.4,1176+side*21.26)+H*.86,1176+side*(21.26+.44*u)]
  stem.beam(L,A,.166,0x74462b,7,.117)
  detail.beam(L,[L[0],L[1]+.35,L[2]],.285,0xb5742f,9)
 }
}

// The dry side of the fossil forest is stratified by age. Mature
// organisms have buttressed stems, hooded gills and radial hanging sacs.
function fungi(o,r){
 const {leaf:b,detail:G}=o
 function organ(x,z,H,a){
  const Y=height(x,z),R=.277*H
  const C=[0x22525c,0x316e79,0x4d8990,0x376267,0x4b7973]
  const tone=choose(r,C),n=13
  const axis=t=>[x+R*(.169*t+.229*sin(t*3.356))*cos(a),Y+t*H,z+R*(.332*sin(t*2.444))*sin(a)]
  if(collision(x,Y,z,.37*R,H))return
  const pad=(u,v)=>{const p=axis(u);block(p[0],p[2],.223*R,v[0],v[1])}
  pad(.157,[Y-1,Y+H*.431]);pad(.672,[Y+H*.411,Y+H*.91])
  let last
  for(let i=0;i<=7;i++){
   const t=i/7,p=axis(t*.871),w=R*(.195+.211*(1-t)**6+.19*t**4),row=[]
   for(let j=0;j<n;j++){
    const u=j*tau/n+a,W=w*(1+.09*sin(6*u+t*2.4))
    const X=p[0]+W*cos(u),Z=p[2]+W*sin(u),V=i?p[1]:height(X,Z)-.533
    row.push(b.pt(X,V,Z,i<2?0x5e725b:0x69978d,.68+.17*t+.24*sin(4*u+.41*t)))
   }
   if(last)b.band(last,row)
   last=row
  }
  for(let j=0;j<5;j++){
   const u=tau*j/5+a,X=x+R*.738*sin(u),Z=z+R*.79*cos(u)
   b.beam([X,height(X,Z)-.226,Z],axis(.283),R*.077,0x587870,6,R*.126)
  }
  const [x0,y0,z0]=axis(.845)
  const ring=(u,w,t)=>{
   const k=w*R*(1+.11*sin(4*u+a)+.062*sin(7*u+.27)+.134*sin(2*u))
   return [x0+k*cos(u),y0+R*(t+(.16*cos(u+a)+.07*sin(5*u))*w),z0+.87*k*sin(u)]
  }
  const table=[[.172,-.381],[.659,-.286],[1,-.063],[1.034,.027],[.934,.125],[.71,.258],[.448,.413],[.233,.508],[.001,.521]]
  last=null
  for(let i=0;i<table.length;i++){
   const row=[]
   for(let j=0;j<n;j++){
    const u=tau*j/n+a,c=i<2?0x81a298:i===2?0xa9c5a6:tone
    row.push(b.pt(...ring(u,...table[i]),c,.66+.061*i+.181*sin(5*u+.252)))
   }
   if(last)b.band(last,row)
   last=row
  }
  block(x0,z0,R*.848,y0-R*.235,y0+R*.24)
  block(x0,z0,R*.446,y0+R*.22,y0+.532*R)
  if(H<10)return
  for(let j=0;j<n;j++){
   const u=tau*j/n+a,p=ring(u,...table[2])
   G.beam(ring(u,...table[0]),p,.03*R,0xbdd7bd,5,.008*R)
   if(!(j%3)){
    const D=[p[0]+.195,p[1]-R*(.397+.482*r()),p[2]+.131]
    G.beam(p,D,.013*R,0x97b08d,5,.008*R)
    G.ell(...D,.048*R,.104*R,.058*R,0xd0c495,6,4)
   }
  }
 }
 for(const [x,z,n,h] of [[4133,1059,9,23],[4162,1038,11,17],[4190,1056,13,26],[4215,1042,8,18],[4231,1069,9,28],[4140,1076,7,13]]){
  for(let j=0;j<n;j++){
   const a=tau*(j*.382+.215*r()),d=3+j*1.29
   organ(x+d*cos(a),z+.771*d*sin(a),h*(.451+.64*r())*(1-.36*j/n),a)
  }
 }
}
export function apron(parent,noise){
 const near=new T.Group(),site=new T.Group()
 site.name='白沙井・取水處與背風棚';near.name='井邊繫索、罐甕與穗葉'
 site.add(near);parent.add(site)
 const r=random(542821),o={parent:site,near,stone:batch(),drift:batch(),stem:batch(),detail:batch(),fabric:batch(),leaf:batch()}
 const pump=wellPump({...o,wood:o.stem})
 reach(o);pennants(o,r);blowouts(o,r);fungi(o,r)
 const masonry=naturalMaterial(noise,'stone'),green=naturalMaterial(noise,'leaf')
 const dry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 o.stone.attach(site,masonry,'井沿砌石、石墩與陶罐',true)
 o.stem.attach(site,dry,'井架與棚下行李架',true)
 o.fabric.attach(site,dry,'雙簷帆棚與結繩風幟',true)
 o.leaf.attach(site,green,'溪岸風棕與井旁褶菌',true)
 o.drift.attach(near,masonry,'風積沙脊與護井礫')
 o.detail.attach(near,dry,'雙列繩繫、羽葉與細礫')
 return (p,t)=>{
  const d=hypot(p.x-4129,p.z-1158,p.y-145)
  site.visible=d<1681
  near.visible=d<248
  if(site.visible)pump(t)
 }
}
