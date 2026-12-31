// Sit each small community directly on a real triangle of the bark. The
// surface is authored in woodland local coordinates or absolute lake metres.
import * as T from '../vendor/three.module.min.js'
import {random,batch,tau} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
const {sin,cos,atan2,sqrt,max,min,abs}=Math

function bracket(b,x,y,z,a,w,r){
 const S=sin(a),C=cos(a),p=(d,u,v)=>[x+w*(S*d+C*u),y+v*w,z+w*(C*d-S*u)]
 // Upper surface with a central umbo, bands, folded lip, pale underside.
 const shade=[0x69351a,0xa44c22,0xbc692f,0xab5026,0xd79657,0xf4d298,0xc19363,0x704a31]
 const D=[.02,.24,.49,.72,.89,1,.942,.082],Y=[.157,.197,.141,.127,.087,.054,-.043,-.11],seed=r()*6.28
 let last
 for(let j=0;j<D.length;j++){
  const row=[]
  for(let i=0;i<=13;i++){
   const u=2*i/13-1,f=u*1.51,wiggle=.971+.031*sin(7*f+seed)+.052*sin(4*f-seed)
   const H=Y[j]+.058*sin(f*5+seed)*D[j]+.047*u+.057*cos(2*f)
   const mid=p(.93*D[j]*cos(f)*wiggle-.08,.88*D[j]*sin(f),H)
   row.push(b.pt(...mid,shade[j],(.87+.16*sin(f*12))*(j>5?.68:1)))
  }
  if(last)b.band(last,row,false);last=row
 }
}
function ivy(b,x,y,z,a,w,r){
 const S=sin(a),C=cos(a),k=.17+w*.6,H=.48+.68*w+.34*r()
 let prev=[x,y,z]
 for(let i=1;i<=8;i++){
  const t=i*.125,l=k*(.89*t+.26*sin(t*5.6)),s=.094*sin(t*9+a),d=H*(.72*t+.28*t*t)
  const u=x+S*l+C*s,v=y-d,m=z+C*l-S*s
  b.beam(prev,[u,v,m],.009-.004*t,0x6b662d,4,.008-.004*t,false)
  prev=[u,v,m]
  const len=(.077+.11*w)*(1.19-.71*t),sign=i%2?-1:1,f=a+sign*(1.04+.47*r())
  const si=sin(f),co=cos(f)
  let last
  for(const [b1,height,wing] of [[0,0,.018],[.19,.044,.36],[.68,-.1,.43],[.85,-.23,.18],[1,-.36,.01]]){
   const row=[-1,0,1].map(side=>b.pt(u+len*(si*b1+co*side*wing),v+len*(height+.081*(1-side*side)),m+len*(co*b1-si*side*wing),
    i%3===0?0xa5b639:0x649034,side!==0?.81:1.318))
   if(last)b.band(last,row,false);last=row
  }
 }
}
export function hosts77(host,dx=0,dz=0){
 const geo=host.geometry,idx=geo.index.array,pos=geo.attributes.position
 const r=random(dx?4560:74260),q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3()
 const buds=batch(),sources=[],lake=!dx,limit=lake?38:65
 let shelves=0,climbers=0
 const stride=lake?7:13
 for(let i=0;i+2<idx.length;i+=stride*3){
  q.fromBufferAttribute(pos,idx[i]);a.fromBufferAttribute(pos,idx[i+1]);b.fromBufferAttribute(pos,idx[i+2])
  if(lake?q.y<176.15||q.y>183.8:abs(q.x)>41||abs(q.z+62)>53||q.y>196||q.y<183.52)continue
  a.sub(q);b.sub(q)
  n.crossVectors(a,b)
  if(n.lengthSq()<1e-9)continue
  n.normalize()
  if(abs(n.y)>.77||r()>.58)continue
  q.addScaledVector(a,1/3).addScaledVector(b,1/3)
  const {x,y,z}=q
  const above=y-height(x+dx,z+dz)
  if(above<.22||above>9)continue
  const gap=lake?.301:1.48
  if(sources.some(p=>p.distanceToSquared(q)<gap*gap))continue
  const angle=atan2(n.x,n.z)
  // A narrow fungus root is actually buried in the wood, not a flat decal.
  if(above>2.82&&n.y<.28){
   for(let k=0;k<3;k++)ivy(buds,x,y,z,angle+(k-1)*.37,.55+.62*r(),r)
   climbers++
  }else{
   const w=(lake?.115:.167)+.117*r()
   bracket(buds,x,y,z,angle,w,r)
   for(const sign of [-1,1])if(r()>.22){
    // Shorter brackets share the same triangle, so their roots remain embedded.
    const t=sign*.173
    bracket(buds,x+t*a.x,y+t*a.y,z+t*a.z,angle+t*1.58,w*(.38+.37*r()),r)
   }
   shelves++
  }
  sources.push(q.clone())
  if(sources.length>=limit)break
 }
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const o=buds.attach(host,m,'樹皮上的層孔菌與垂藤')
 if(o){o.layers.enable(7);o.userData={shelves,climbers}}
 return o
}
