import {batch,random,shade,sin,cos,tau,hypot,min,max} from '../sculpt.mjs.js'
import {ropes,iron,mahogany,cedar,linen} from '../quays.mjs.js'
const palm=0xc69c5c,dark=0x442e23,sea=0x1b6663
// Behind the open net pavilion and its neighbours the tide runs through
// a row of *raised* slatted drying lofts. Broad hips face the two gables.
export function loft52(o,x,z,w,d,col){
 const {main:b,trim:t,near:n,y:Y}=o
 let floor=3.1,base=100
 for(const i of [-.57,0,.57])for(const j of [-.63,0,.63]){
  const h=Y(x+i*w,z+j*d)
  floor=max(floor,h+.83);base=min(base,h-.71)
 }
 const eave=floor+4.21,rise=w*.247+(x>0?.071:1.41),ridge=eave+rise
 b.box(x,floor-.201,z,w*1.18,.431,d*1.31,cedar)
 b.box(x,floor+1.985,z+.087*d,w*.985,3.947,d*.91,0x9e7647)
 o.lot(x,z,w*1.178,d*1.297,base,ridge+.43)
 o.mark(x,z,w*.94,d)
 for(const side of [-1,1]){
  const face=x+side*w*.492
  for(const m of [-.59,-.23,.17,.59]){
   const u=x+side*w*.54,v=z+m*d
   b.beam([u,Y(u,v)-.42,v],[u,eave+.201,v],.209,mahogany,7,.163)
   t.beam([u,floor-1.1,v],[u-side*2.14,floor-.157,v],.143,dark,5)
   t.beam([u,floor+.38,v],[u,floor+.92,v],.226,col,7)
  }
  for(let j=0;j<9;j++){
   t.box(face,floor+3+j*.098,z,.143,.054,d*.96,j%2?0x614433:0x55402e)
  }
  for(let j=0;j<6;j++){
   const X=x+(j-2.5)*w/5,Z=z+side*d*.425+.07*d
   t.box(X,floor+2.07,Z,.232,4.18,.41,mahogany)
   if(j===5)continue
   const u=X+w*.099
   t.box(u,floor+2.2,Z+side*.218,w*.169,1.71,.078,0x473c31)
   if(side<0&&j!==3)for(let k=0;k<6;k++){
    const h=floor+1.49+.237*k
    n.box(u,h,Z-.33,w*.172,.158,.196,k%3?0xc39757:0xae854f)
   }
  }
  // Raised gable finials and the woven face beneath the ridge.
  const end=z+side*d*.632
  b.quad([x-w*.552,eave,end],[x+w*.552,eave,end],[x+.33,ridge,end],[x-.33,ridge,end],0x987049)
  t.box(x,eave,end,w*1.19,.309,.44,mahogany)
  for(const m of [-1,1]){
   t.beam([x,ridge+.088,end],[x+m*w*.608,eave-.14,end],.177,mahogany,5)
   t.beam([x+m*.69,ridge-.044,end],[x-m*.733,ridge+.88,end],.103,col,5)
  }
  for(let j=-6;j<=6;j++){
   const u=j/13,H=rise*(1-Math.abs(u)*1.76)
   t.box(x+w*u,eave+H*.5,end+.13*side,.104,H,.122,j%2?palm:mahogany)
  }
  const P=(u,v,h=0)=>[x+side*w*(.021+.646*u),eave+rise*(1-u)**1.48+.474*v*v-.135+h,z+v*d*(.705+.045*u)]
  for(let j=-5;j<5;j++){
   for(let k=0;k<7;k++){
    const a=j*.2,c=(j+1)*.2,p=k/7,q=(k+1)/7
    const A=P(q,a),B=P(q,c)
    b.quad(P(p,a),P(p,c),B,A,x>0?0x977c4f:0xb6946c,.833+.303*o.r())
    t.quad(A,B,P(q,c,-.127),P(q,a,-.127),k%3?0x765236:0x897258)
   }
  }
  for(const v of [-.9,-.53,0,.63,.97])for(let k=0;k<7;k++)t.beam(P(k/7,v,.072),P((k+1)/7,v,.072),.082,col,5)
 }
 b.beam([x,ridge+.45,z-d*.75],[x,ridge+.45,z+d*.75],.465,col,8)
 const z0=z-d*.588
 for(const m of [-1,1]){
  const p=x+m*w*.38
  t.beam([p,floor,z0],[p,eave,z0],.139,mahogany,5)
  ropes(t,[p,floor+1.177,z0],[x,floor+.87,z0],.291,.038,linen)
 }
 t.box(x,floor+1.39,z0,.13,2.83,.156,dark)
 // Broad indigo and ochre woven awning visible from the harbour.
 for(let k=0;k<12;k++){
  const u=x+w*(k/12-.5)*.82,v=u+w*.82/12
  const p=(X,f)=>[X,eave-.66-f*.85+.17*f*f,z-d*(.387+.27*f)]
  t.quad(p(u,0),p(v,0),p(v,1),p(u,1),k%6<2?linen:col,.89+.12*sin(k*.32))
 }
}
// The wreck retains its exact submerged frames and mast. A splintered
// foremast is still stepped in the keel and heels away from the dive lane.
// It, the ochre buoy and the surviving rigging identify the reef from above.
export function foremast52(o,X,Y,Z){
 const b=batch(),r=random(112071)
 const P=t=>[X+.43+8.62*t,Y+1.037+(3.71-Y)*t,Z+5.97+8.19*t]
 const root=P(0),tip=P(1)
 b.beam(root,tip,.556,0x764629,10,.284)
 const k=(y)=>(y-Y-1.037)/(3.71-Y)
 for(let i=0;i<12;i++){
  const a=P(i/12),c=P((i+1)/12)
  o.solid((a[0]+c[0])/2,(a[2]+c[2])/2,.756,a[1]-.07,c[1]+.23)
 }
 for(const y of [-21.7,-16.3,-9.75,-5.67,-.93,-.42,-.137,2.56,2.79,3.06]){
  b.beam(P(k(y)),P(k(y+.188)),.352-.0093*y,y<0?0x514b36:0x85684a,8)
 }
 const pole=(d,y=0)=>[tip[0]+d-.58,2.541+.261*d+y,tip[2]-.167*d-.513]
 const A=pole(-6.12),B=pole(4.43)
 b.beam(A,B,.263,0x775036,7,.177)
 const alpha=Math.atan2(B[2]-A[2],B[0]-A[0])
 for(let j=0;j<5;j++){
  const a=-6.12+j*2.11,c=a+2.11,m=pole((a+c)*.5)
  o.lot(m[0],m[2],2.221,.556,pole(a)[1]-.26,pole(c)[1]+.238,alpha)
 }
 for(let j=0;j<6;j++){
  const d=tau*j/6,X=tip[0]+.188*sin(d),Z=tip[2]+.188*cos(d)
  b.beam([X,tip[1]-.286,Z],[X+.486*r(),tip[1]+.14+.589*r(),Z+.111],.091,0x956d46,5,.018)
 }
 for(const side of [-1,1])ropes(b,pole(4.28*side),P(k(-6)),.848,.053,0x536551)
 ropes(b,P(.84),[X-2.93,Y+16.55,Z-2],1.566,.081,0x5f6040)
 for(let i=0;i<18;i++){
  const a=-5.68+i*.453
  if(i===10||i===4)continue
  const loss=(i<5?1.39:i>12?.86:2.51)+.83*r()
  const rag=(d,t)=>{
   const [x,y,z]=pole(d)
   return [x+.91*t+.33*t*sin(d),y-.1-loss*t,z+.44*sin(t*2.46)+.41*t*t+.186*sin(d*4.2)*t]
  }
  for(let j=0;j<3;j++)b.quad(rag(a,j/3),rag(a+.457,j/3),rag(a+.457,(j+1)/3),rag(a,(j+1)/3),i%5===4?0x8c4e33:0xc4aa79,.66+r()*.181)
 }
 for(let j=0;j<38;j++){
  const t=k(-2.21+r()*2.83),p=P(t),a=tau*r()
  b.ell(p[0]+.303*sin(a),p[1],p[2]+.303*cos(a),.099,.121,.146,j%3?0x574c32:0x9a9161,5,3)
 }
 const spar=o.part(b,'潟湖・露出水面的斷桅')
 o.plans.push((d,q)=>{spar.visible=d<(q?913:670)**2;spar.castShadow=d<280**2})
}
