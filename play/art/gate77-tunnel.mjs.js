// The terrain is the walking surface. The wearing face sits millimetres
// above it, not at the height of the centre of the two-metre vault spans.
import {batch,random,shade,PI,sin,cos,abs,min,max} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
const Y=(x,z)=>height(2980+x,5625+z)-95
const p=(x,z,h)=>[x,Y(x,z)+h,z]
const tones=[0x8c7b68,0x867968,0x8e796a,0x937f6c,0x867469,0x807468]
const brick=[0x98684f,0x94604a,0x825647,0x90604f,0x845c4c,0x79544a]
const wet=[0x56595a,0x5d5852,0x6c6658,0x675e51]
const pick=(a,r)=>a[min(a.length-1,Math.floor(r()*a.length))]
// Chipped limestone paving. A continuous thin bed also fills the joints.
function stone(b,x0,z0,x1,z1,r,co,h=.009){
 const d=.01+r()*.026
 const X=x0+r()*.009,A=x1-r()*.009,Z=z0+r()*.007,B=z1-r()*.007
 const top=h*(.87+r()*.19)
 const q=[[X+d,Z],[X,Z+d],[X,B-d*.71],[X+d*.82,B],[A-d*1.36,B],[A,B-d],[A,Z+d*.71],[A-d,Z]]
 const mid=(X+A)*.5,t=(Z+B)*.5
 const c=b.pt(...p(mid,t,top+.0011),co,1.048)
 const low=[],high=[]
 for(const [x,z]of q){
  const a=x+(mid-x)*.039,k=z+(t-z)*.042
  low.push(b.pt(...p(x,z,.0037),co,.572))
  high.push(b.pt(...p(a,k,top),co,.978))
 }
 b.band(high,low)
 for(let j=0;j<8;j++)b.idx.push(c,high[j],high[(j+1)%8])
}
function tiles(b,z,w,depth,r,n){
 const span=2*w/n
 let x=-w
 for(let i=0;i<n;i++){
  const e=i===n-1?w:span*(i+1)-w+(r()-.5)*.4*span
  const c=pick(tones,r)
  stone(b,x+.003,z-depth+.003,e-.003,z-.003,r,shade(c,.923+r()*.129))
  x=e
 }
}
function verge(b,r){
 // A hand-laid apron dissolves into compact dirt at the approach.
 // Keep the threshold courses complete, then let the last few blocks
 // break at different distances. No parallel dotted tracks into the field.
 for(let j=0;j<7;j++){
  const z=1.5+j*.581,n=j%2===0?5:6
  const width=1.637+.067*sin(.557*j)
  let a=-width
  for(let i=0;i<n;i++){
   const u=i===n-1?width:-width+(i+.931+.168*r())*2*width/n
   const end=z+.58-(j===6?.147*r()+abs(a)*.117:0)
   const c=shade(pick(tones,r),.92+.25*r())
   stone(b,a+.003,z+.003,u-.003,end-.003,r,c,.009)
   // A tapered bed of worn dirt at each stone, no unbroken straight lip.
   b.quad(p(a,z,.0021),p(a,end,.0021),p(u,end,.0021),p(u,z,.0021),0x655543)
   if(j===6){
    const mid=(a+u)*.5,outer=end+.19+.51*r()
    b.quad(p(a,end,.002),p(a+.11,outer,.002),p(u-.046,outer-.065,.002),p(u,end,.002),0x967756)
    stone(b,a+.028,end+.005,u-.061,outer-.056,r,c,.007)
    for(let k=0;k<14;k++){
     const x=mid+(r()-.5)*(u-a),w=.034+.117*r(),t=outer+.838*r()**2
     b.quad(p(x-w,t,.004),p(x+.042,t+.87*w,.004),p(x+w,t,.004),p(x+w*.46,t-.049,.004),k%3?0x936e4d:0xb59566,.79+.41*r())
    }
   }
   a=u
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<15;i++){
   const z=1.515+i*.279,w=1.638+.067*sin(.557*i*.48),a=w+.153+.158*r()
   const lo=s===1?w:-a,hi=s===1?a:-w
   stone(b,lo,z,hi,z+.271,r,pick(wet,r),.012)
   if(i<4){
    const q=2.871+.28*r()
    stone(b,s>0?a:-q,z,s>0?q:-a,z+.274,r,pick(wet,r),.014)
   }
  }
  for(let k=0;k<3;k++){
   const x=s*(2.46+.14*cos(k)),z=2.57+k*6
   b.beam(p(x,z,-.076),p(x,z,.046),.328,0x6f6453,8,.314)
   for(let i=0;i<13;i++){
    const a=i*2.4,u=x+(.29+.24*r())*cos(a),v=z+(.27+.26*r())*sin(a)
    b.ell(...p(u,v,.004),.028+.063*r(),.012+.012*r(),.032+.023*r(),i%4===1?0x65513e:0x606038,5,2,a,.179)
   }
  }
 }
 for(let i=0;i<172;i++){
  const z=1.368+10.731*r(),x=(i%2?1:-1)*(1.569+.572*r()+.17*sin(z))
  const a=1.56+r()*2,w=.022+r()*.054
  const u=w*cos(a),v=w*sin(a),h=.014+r()*.004
  b.quad(p(x-u,z-v,h),p(x-v*.37,z+u*.37,h+.009),p(x+u,z+v,h),p(x+v*.39,z-u*.39,h+.012),i%6?0x8c632e:0xab502d,.7+.58*r())
 }
}
function gutter(b,z,d,s,r,narrow,slot){
 const x=narrow?1.048:1.135,u=narrow?1.256:1.485
 const flat=(a,c,h,col)=>{
  b.quad(p(s*a,z,h),p(s*c,z,h),p(s*c,z-d,h),p(s*a,z-d,h),col)
 }
 flat(x,u,.0041,0x393e3a)
 flat(x+.027,u-.113,.0052,0x505958)
 const frame=(x,w,h,c)=>{
  const a=(x-w/2)*s,q=(x+w/2)*s
  b.quad(p(a,z,h),p(q,z,h),p(q,z-d,h),p(a,z-d,h),c)
  b.quad(p(a,z,h),p(a,z-d,h),p(a,z-d,.001),p(a,z,.001),c,.61)
  b.quad(p(q,z,h),p(q,z,.002),p(q,z-d,.002),p(q,z-d,h),c,.68)
 }
 frame(x+.021,.052,.024,0x706852);frame(u-.049,.1,.051,pick(wet,r))
 if(slot){
  for(let j=0;j<6;j++){
   const t=z-.094-j*.064
   b.beam(p(s*(x+.048),t,.024),p(s*(u-.078),t,.034),.026,0x564632,5)
  }
 }
}
function floor(b,j,r){
 const low=max(-66,-8*(j+1)),high=-8*j
 for(let v=high;v>low;v-=.5){
  const z=v-.5
  for(const s of [-1,1])b.quad(p(0,v,.0026),p(s*2.07,v,.0026),p(s*2.07,z,.0026),p(0,z,.0026),0x494039)
 }
 for(let k=0;k<high-low;k++){
  const v=high-k,narrow=v> -4,w=narrow?1.05:1.137
  for(let i=0;i<2;i++)tiles(b,v-i*.5,w,.5,r,(k+j+i)%2?3:4)
  for(const s of [-1,1])gutter(b,v,1,s,r,narrow,k===0||k===5)
 }
 if(!j){
  b.quad(p(-1.59,1.52,.0021),p(1.59,1.52,.0021),p(1.59,0,.0021),p(-1.59,0,.0021),0x625744)
  for(let k=0;k<3;k++){
   tiles(b,1.5-.5*k,1.05,.5,r,k%2?3:4)
   for(const s of [-1,1])gutter(b,1.5-.5*k,.5,s,r,true,false)
  }
  verge(b,r)
 }
}

const width=k=>k===0?1.36:k===1?1.56:k%4?1.76:1.67
function courses(b,k,r){
 const z=-2*k,rad=width(k)-.011
 const front=Y(0,z),drop=(Y(0,z-2)-front)*.5
 const at=(x,t,h)=>[x,front+drop*t+h,z-t]
 for(const s of [-1,1]){
  // Give both ends a return where the arch springs change width.
  const q=rad*s,w=(width(k+1)-.011)*s
  b.quad(at(q,0,-.208),at(q,0,1.659),at(q,2,1.659),at(q,2,-.208),0x553f37)
  if(abs(w-q)>.01){
   b.quad(at(q,2,-.18),at(q,2,1.65),at(w,2,1.65),at(w,2,-.18),0x745344)
   for(const [h,d] of [[1.655,.061],[.57,.058]]){
    const u=q-d*s,v=w-d*s
    b.quad(at(u,2,h-.067),at(u,2,h),at(v,2,h),at(v,2,h-.067),0x685040,.84)
   }
  }
  for(let j=0;j<7;j++){
   const base=j===0?-.134:j===1?.28:.557+(j-2)*.218
   const top=j===0?.271:j===1?.549:base+.211
   let a=.004
   while(a<1.995){
    const t=min(1.996,a+.46+.391*r()-(j%2&&a<.01?.221:0))
    const e=t>1.71?1.996:t
    const x=q-s*(.009+r()*.011+(j<2?.019:0))
    const co=pick(j<2?wet:brick,r)
    const c=shade(co,.76+r()*.23)
    b.quad(at(x,a,base),at(x,a,top),at(x,e,top),at(x,e,base),c)
    b.quad(at(q,a,top+.005),at(x,a,top),at(x,e,top),at(q,e,top+.005),c,.65)
    b.quad(at(q,a-.004,base),at(x,a,base),at(x,a,top),at(q,a-.004,top),c,.54)
    b.quad(at(x,e,base),at(q,e+.004,base),at(q,e+.004,top),at(x,e,top),c,.63)
    a=e+.009
   }
  }
  const trim=(h,size,color)=>{
   b.quad(at(q,0,h+.044),at(q-s*size,0,h),at(q-s*size,2,h),at(q,2,h+.044),color,.8)
   b.quad(at(q-s*size,0,h),at(q-s*size,0,h-.065),at(q-s*size,2,h-.065),at(q-s*size,2,h),color)
   b.quad(at(q-s*size,0,h-.065),at(q,0,h-.081),at(q,2,h-.081),at(q-s*size,2,h-.065),color,.66)
  }
  trim(1.655,.061,0x806149);trim(.57,.058,0x716459)
 }
}
function arch(b,k,r){
 const z=-2*k-1,y=Y(0,z)+1.642
 const R=k===0?.968:1.186
 const point=(a,u,d)=>[1.35*u*cos(a),y+.95*u*sin(a),z+d]
 for(let i=0;i<19;i++){
  const a=(i+.016)*PI/19,e=(i+.984)*PI/19
  const width=i===9?.263:.214,hi=R+.142
  const c=pick(tones,r)
  b.quad(point(a,R,width),point(a,R,-width),point(e,R,-width),point(e,R,width),c,.759)
  for(const s of [-1,1]){
   const d=s*width
   b.quad(point(a,R,d),point(e,R,d),point(e,hi,d),point(a,hi,d),c,.96)
  }
 }
 for(const s of [-1,1]){
  const x=(R*1.35+.068)*s
  const at=h=>y-1.645+h
  for(let j=0;j<5;j++)b.box(x,at(.166+j*.336),z,.142,.33,.421,pick(j<2?wet:tones,r))
  b.box(x,at(.212),z,.217,.427,.565,0x645849)
  b.box(x,at(1.607),z,.224,.117,.563,0x8f785a)
 }
}
function sconce(b,glow,z,s,x){
 const y=Y(0,z)+1.424,h=0x5d4130,c=0x9a6a3f
 b.box((x+.084)*s,y,z,.133,.438,.281,0x453936)
 glow.box(s*x,y,z,.143,.305,.194,0xf4b45f)
 for(const j of [-1,1]){
  b.box(s*x,y+.164*j,z,.219,.028,.274,c)
  b.box(s*(x-.077),y,z+j*.101,.025,.313,.027,h)
 }
 for(const j of [-1,0,1])b.box(s*(x-.075),y+.096*j,z,.017,.016,.206,h)
 b.beam([s*x,y+.18,z],[s*x,y+.253,z],.172,h,6,.073)
}
export function galleryBay77(root,j,mat,glow){
 const r=random(16719+j),b=batch()
 floor(b,j,r)
 for(let k=j*4;k<min(33,j*4+4);k++)courses(b,k,r)
 const z=-8*j-1
 arch(b,4*j,r)
 for(const s of [-1,1])sconce(b,glow,z,s,j===0?1.284:1.55)
 return b.attach(root,mat,'林間隧道・排水與拱肋 '+j)
}
