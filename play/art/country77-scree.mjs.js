// A thin cornice is built across the wind, never used as an invisible
// platform. Both ends and the foot of the uphill lip run under the snow.
// Small crusts catch low sun while areas too steep for snow show bedrock.
import {batch,random,tau} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {bankAt,trackAt,trackWidth} from './country77-routes.mjs.js'
const {sin,cos,abs,max,min,floor,hypot,atan2}=Math
export function flurry77(){
 const b=batch()
 const stations=[[-1,-.12],[-.83,.46],[-.39,.85],[-.087,.97],[.28,1],[.64,.69],[.861,.25],[1,-.15]]
 const contour=[[-.93,-.337,0x8a99ac],[-.699,.227,0xa9b6ce],[-.474,.716,0xfffeeb],[-.371,1,0xfffdfa],[-.038,.872,0xf9f8f6],[.54,.269,0xdee7f7],[.997,-.244,0xb9c5d6]]
 let last
 for(const [s,lift] of stations){
  const f=sin(5.637*s)
  const row=contour.map(([u,h,c])=>b.pt(s+.02*f,h*lift-.192*(1.-lift),u*(.609+.49*lift)+.11*f+.311*s,c))
  if(last)b.band(row,last,false)
  last=row
 }
 return b.geometry()
}
export function drifts77(X,Z,p,cells,at,tended){
 if(Z>4430||X<1820||X>5140||height(X,Z)<304||hypot((X-3430)*.96,Z-2680)>1480)return
 const r=random((Math.imul(at+531,948721)^Math.imul(at-61,478571))>>>0)
 const light=[0xfffefa,0xdce8fd,0xeff6ff,0xf7f7fc]
 const dark=[0xb8bcc6,0x9fa2ae,0x878b97,0xc1bcb9]
 for(let i=0;i<26;i++){
  const x=X+24*(r()-.5),z=Z+24*(r()-.5),t=r(),s=r()
  const gx=height(x+.5,z)-height(x-.5,z),gz=height(x,z+.5)-height(x,z-.5)
  const g=hypot(gx,gz)
  const snow=height(x,z)>362&&g<.821&&t>.164+g*g*.85
  const a=snow?.638+.183*cos(.183*x+.32*z)+.206*r():atan2(gx,gz)+.262*r()
  const u=cos(a),v=-sin(a),strength=snow?1.25:.83
  const group=2+floor(r()*5)
  for(let j=0;j<group;j++){
   const f=3.171*j+sin(x+.068*z)
   const shift=.373*j+r()*.4,k=(r()-.5)*1.43
   const xx=x+u*k-v*shift,zz=z+u*shift+v*k,y=height(xx,zz)
   const L=(.143+.878*r())*(1.-j*.048)*strength
   const D=L*(snow?.238+r()*.234:.229+r()*.375)
   const H=min(.157,L*(snow?.057+.113*r():.093+.136*r()))
   if(y<336||H<.024||bankAt(p,xx,zz)<r()||tended(xx,zz))continue
   if(trackAt(p,xx,zz)<trackWidth(xx,zz)+max(L,D)*1.25+.19)continue
   const dx=height(xx+.5,zz)-height(xx-.5,zz),dz=height(xx,zz+.5)-height(xx,zz-.5)
   if(hypot(dx,dz)>1.33)continue
   const tilt=a+.107*sin(f),A=cos(tilt),B=-sin(tilt)
   const check=(X,Z)=>abs(height(xx+X,zz+Z)-y-dx*X-dz*Z)>H*.218
   if(check(A*L,B*L)||check(-A*L,-B*L)||check(-B*D,A*D)||check(B*D,-A*D))continue
   const tint=(snow?light:dark)[floor(4*s)]
   cells.push([snow?14:12,xx,y,zz,L,H,D,tilt,tint,snow?.922+.074*r():.69+.42*r(),30+r()*35,dx,dz])
  }
 }
}
