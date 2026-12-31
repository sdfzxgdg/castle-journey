import * as T from './vendor/three.module.min.js'
import {flowerBanks} from './art/sky-border.mjs.js'
import {courtSystems} from './art/sky-court.mjs.js'
import {limb} from './art/sylvan.mjs.js'
import {PI,tau,sin,cos,abs,min,max,shade} from './sculpt.mjs.js'
// Open air garden on the windward side. The two axes are the original
// landing approach and the promenade into the sea-facing gallery.
const tuff=[0xb6a380,0xbca98a,0xddc8a2,0xb8a27e,0xc8b890,0xd3bf9c]
const wood=[0x644735,0x534432,0x463725,0x614735,0x6e533d]
const leaf=[0x567729,0x35622a,0x6b8e37,0x608239,0x335725,0x2f5831]
const flowers=[0xd8c4d6,0xfbcd7e,0xf8edde,0xfca19d,0xe4dfbe,0xad93cf]
const pale=0xd6caa9,brass=0xb29454,oxide=0x3e7063,shadow=0x705f4e
export function skyTerrace(parent,noise,angle){
 const frame=new T.Group()
 frame.position.set(363,810,670);frame.rotation.y=angle;parent.add(frame)
 const c=courtSystems(frame,angle)
 const {stone,bark,metal,herbs,petals,caps,trees,strands,trails,yard,rng:r,pick,foliage,post,solid}=c
 c.paving();c.parapet()
 function plinth(x,z,low,H,rad,tip,col){
  stone.beam([x,low,z],[x,low+H,z],rad,col,16,tip)
 }
 function pillar(x,z,j){
  const side=Math.sign(x)
  const waist=.991+r()*.154
  stone.box(x,.326,z,3.49,.684,3.86,0x9d8d6e)
  for(let i=0;i<3;i++)stone.box(x,.76+.176*i,z,3.324-.134*i,.171,3.65-.161*i,pick(tuff))
  plinth(x,z,1.17,.37,1.55,1.27,0x927e5b)
  plinth(x,z,1.52,.21,1.49,1.32,pale)
  for(let i=0;i<7;i++){
   const y=1.702+i*.731,R=waist+.208-.026*i
   plinth(x,z,y,.727,R,R-.023,pick(tuff))
   if(!(i%3))plinth(x,z,y+.662,.067,R+.017,R,0x918064)
  }
  for(let k=0;k<18;k++){
   const a=tau*k/18,portico=k%3===1
   const pt=(y,R)=>[x+sin(a)*R,y,z+cos(a)*R]
   stone.beam(pt(1.73,waist+.199),pt(6.65,waist+.028),.063,portico?0xcfb890:0xa59577,6,.049)
   stone.beam(pt(6.71,waist-.13),pt(7.365,waist+.41),.124,pick(tuff),5,.212)
   if(portico)metal.beam(pt(6.578,waist-.03),pt(6.758,waist+.03),.129,brass,6,.096)
  }
  plinth(x,z,6.615,.75,1.06,1.61,0xb9a98a)
  for(let k=0;k<3;k++)stone.box(x,7.24+k*.26,z,3.21+.17*k,.254,3.31+.164*k,k===1?0x9b8762:pale)
  post(x,z,1.251,1.2,7.21)
  solid(x,z,3.49,3.86,0,1.29)
  solid(x,z,3.71,3.81,7.1,8.25)
  if((j+side)%3===1){
   const sign=j===1?-1:1
   const root=[[x+.24*side,14.74,z+.433],[x+side*1.32,10,z-.7],[x+.66*side,7.2,z-2.1*sign],
    [x+side*1.66,4.2,z-sign],[x+side*1.76,1.8,z+.18],[x+side*2.6,-.192,z+1.197*sign]]
   limb(bark,root,t=>.173+.614*(1-t),24,12,j+.77,0x685139)
   post(x+side*2.13,z+.73*sign,.574,0,3.61)
  }
 }
 function arch(x,z,j){
  // Each wedge has a deep return, a tapered keystone and two raised
  // archivolts. The buttresses are integral with the adjacent capitals.
  const side=Math.sign(x),radius=6.34,Y=7.79
  const pos=(q,R,v)=>[x+v,Y+.917*R*sin(q),z+R*cos(q)]
  const n=23
  for(let k=0;k<n;k++){
   const Q=k*PI/n,P=(k+1)*PI/n-.0017
   const key=k===(n-1)/2,H=key?1.141:1.24
   const R=radius-(key?.247:0),R2=radius+(key?1.39:1.027)
   const col=key?pale:pick(tuff)
   for(const s of [-1,1]){
    const depth=s*(key?1.57:H)
    stone.quad(pos(Q,R,depth),pos(Q,R2,depth),pos(P,R2,depth),pos(P,R,depth),col)
    stone.quad(pos(P,R,-depth),pos(P,R,depth),pos(P,R2,depth),pos(P,R2,-depth),shadow)
    for(const t of [0,1]){
     const A=t?R2-.192:R+.058,D=depth+s*.09
     stone.quad(pos(Q,A,D),pos(Q,A+.144,D),pos(P,A+.144,D),pos(P,A,D),t?pale:0x998869)
     stone.quad(pos(Q,A,D),pos(P,A,D),pos(P,A,depth),pos(Q,A,depth),0x887658)
    }
   }
   stone.quad(pos(Q,R,-H),pos(P,R,-H),pos(P,R,H),pos(Q,R,H),col,.681)
   stone.quad(pos(Q,R2,-H),pos(P,R2,-H),pos(P,R2,H),pos(Q,R2,H),0x918669)
   if(k%3===1)solid(x,z+cos((Q+P)*.5)*6.78,2.56,2.795,Y+sin((Q+P)*.5)*5.86-.72,Y+sin((Q+P)*.5)*6.774+.84)
   if(r()<.814){
    const A=Q+r()*.04,[u,h,v]=pos(A,R2,1.72*r()-.86)
    caps.push(foliage(u,h+.29,v,1.27+r(),.61+.724*r(),1.27+r()))
    for(let t=0;t<2;t++){
     let p=pos(A,R2+.18,-side*1.21)
     const count=2+Math.floor(11*r()**1.45),w=.214+r()*.43,hue=pick(leaf)
     for(let l=0;l<count;l++){
      const B=[p[0]+(r()-.53)*.18,p[1]-.294,p[2]+sin(l*.71+t+j)*.163]
      bark.beam(p,B,.028,0x63623a,4,.016)
      strands.push(foliage(...B,w*(1-.42*l/count),.411,.48,hue,j+l))
      p=B
     }
    }
   }
  }
  // Cracked spandrels over the feet, purposefully unequal on either side.
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const w=2.22-.408*i
   stone.box(x,8.304+.64*i,z+s*(7.5-.5*w),2.32,.612,w-.033,pick(tuff))
  }
 }
 function elder(x,z,j){
  const side=Math.sign(x),W=1.254+1.127*r(),H=13+10*r(),a=r()*tau
  const trunk=[[x,-.71,z],[x+.22,2.2,z],[x+.73,H*.314,z+.91*sin(a)],
   [x+.31*side,H*.55,z-.822],[x+1.29*side,H*.92,z+sin(a)*2.117]]
  const tone=pick(wood)
  limb(bark,trunk,t=>W*(.82+.47*(1-t)**5-.61*t),21,13,a,tone)
  post(x,z,1.033*W,0,H*.633)
  for(let k=0;k<9;k++){
   const phi=k*2.399+a,span=3+r()*4.343
   const pos=(s,y)=>[x+cos(phi)*s,y,z+sin(phi)*s]
   const root=[[x,4.691,z],pos(W,1.244),pos(.611*span,.46),pos(span,-.24)]
   limb(bark,root,t=>W*(.41-.29*t+.068*cos(6*t)),9,7,phi,tone)
   if(k%2)post(x+cos(phi)*W*1.1,z+sin(phi)*W*1.1,.39*W,0,1.112)
   for(let l=0;l<5;l++){
    const [u,,v]=pos(W+r()*span,.036)
    yard.push(foliage(u,.26,v,.59+.87*r(),.43+r()*.97,.715))
   }
  }
  for(let k=0;k<12;k++){
   const B=k*2.34+sin(a)*1.27,A=6.8+r()*5.8,dy=H*(.55+.44*r()),endY=dy+2.51
   const end=[x+A*cos(B),endY,z+A*sin(B)]
   const elbow=[x+.497*A*cos(B+.33),dy-1.331,z+.487*A*sin(B+.33)]
   const root=[x+.511,H*(.34+.138*r()),z]
   limb(bark,[root,elbow,end],t=>W*(.45-.353*t),11,8,k+.68,tone)
   const hue=pick(leaf)
   for(let i=0;i<7;i++){
    const d=2+r()*3.3,U=B+i*2.4,jitter=r()-.5
    trees.push(foliage(end[0]+2.98*cos(U),endY+2.86*jitter,end[2]+3.443*sin(U),d*1.48,d*.87,d*1.32,hue,U))
   }
  }
 }
 function drape(s){
  // One buttress coils round a column. Across the path, the companion
  // descends over a broken span and fans into the shaded flower bed.
  const P=(u,v,y)=>[s*u,y,v]
  const spine=s<0?
   [[61,-89,79],[49,-76,72],[34,-74,51],[26,-66,43],[19,-62,31],[21,-54,19],[24,-49,12],[22,-44,8],[19.2,-42,3.1],[15,-40,-.55]]:
   [[34,-86,77],[29,-78,68],[31,-72,48],[38,-67,39],[34,-62,29],[29,-55,21],[26,-49,14],[27,-42,8],[28,-39,3.5],[25,-33,-.44]]
  const axis=spine.map(p=>P(...p))
  const stroke=(points,w,c,a,k=1)=>{
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const R=t=>w*(.051+.949*(1-t)**.87)
   limb(bark,points,R,points.length*5,14,a,c,false)
   const N=Math.ceil(curve.getLength()/Math.max(.5,.31*w))
   for(let i=0;i<=N;i++){
    const q=i/N,W=R(q),o=curve.getPoint(q)
    if(o.y>-.81&&o.y<51)post(o.x,o.z,W*k,o.y-W,o.y+W)
   }
  }
  stroke(axis,5.512,pick(wood),1.23)
  for(let j=0;j<6;j++){
   const hx=j%2?1:-1,i0=2+j%4,pts=[axis[i0]],off=.32+j*.43
   for(let i=i0+1;i<10;i++){
    const [u,v,y]=spine[i],f=(i-i0)/(9-i0)
    const extra=hx*(7.5+.36*j)*f**2.58
    pts.push(P(max(12.96,u+3.52*sin(i*1.189+off*1.6)+extra),v+cos(i*1.4+off*3)*3.28+(j%2?2.63:-2.71)*f,y+f*(i===9?-.74:1.19*sin(i+j))))
   }
   stroke(pts,1.931-j*.139,pick(wood),.82+off)
  }
  for(let j of [3,5,6,8]){
   const [x,h,z]=axis[j],shelf=(j===5?6.1:j===3?9.57:3.23)
   for(let k=0;k<9;k++){
    const a=2.38*k-j*.82,l=shelf*(.68+.253*sin(k*1.29))
    const X=x+cos(a)*l,Y=h+l*(.23+.32*sin(k)),Z=z+sin(a)*l
    trees.push(foliage(X,Y,Z,l*.68,l*.384,l*.72,pick(leaf),a))
    if(j!==8&&sin(a)>.1)for(let t=0;t<5;t++)
     strands.push(foliage(X+.281*sin(a+1.21*t),Y-.877*t,Z+.751,.91-t*.11,1.13,.71,pick(leaf),a))
   }
  }
 }
 for(const s of [-1,1]){
  for(let j=-3;j<=2;j++)pillar(s*25,15*j,j)
  for(let j=-3;j<2;j++)arch(s*25,(j+.5)*15,j)
  for(let j=-2;j<3;j++){
   const X=s*(41.8+4.14*r()),Z=j*16+3*r()
   elder(X,Z,j)
  }
  drape(s)
 }
 flowerBanks(c)
 const step=c.finish()
 step.frame=frame
 return step
}
