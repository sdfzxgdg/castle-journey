import * as T from '../vendor/three.module.min.js'
import {batch,random,shade,tau} from '../sculpt.mjs.js'
import {groom,profile,sweep,finishForm,soft} from '../art/anatomy.mjs.js'
const {sin,cos,PI,min,max,floor}=Math
const bronze=0xda8a25,honey=0xf0ad32,sepia=0x602f19,cream=0xffe2a9,coal=0x201816
function joint(parent,label,x,y,z){
 const g=new T.Group();g.name=label;g.position.set(x,y,z);parent.add(g);return g
}
// V3 sheet 28. One tufted animal, re-posed for the tree-root, porch and
// shoulder perches. Reuse geometry and material, not the skeletal transforms.
function origin(){
 const root=new T.Group(),body=joint(root,'腰背',0,.186,0),neck=joint(body,'領巾',0,.035,.115)
 const head=joint(neck,'面頰',0,.049,.041)
 const tail=joint(body,'尾根',0,.01,-.158)
 const trunk=batch(),mane=batch(),face=batch(),eyes=batch(),ears=[batch(),batch()],brush=batch()
 const coatNoise=random(321),r=random(1967),ruff=groom(8),tuft=groom(23),mask=groom(44),tip=groom(329)
 const spine=u=>[0,.001+.012*cos(6.28*u),-.188+.35*u]
 const stripes=u=>u<.073||u>.328&&u<.424||u>.678&&u<.723?0x98511e:bronze
 const abdomen=u=>.077+.013*cos(6.28*u)-.054*(soft(.795,1,u)+soft(.176,0,u))
 let prev
 for(let i=0;i<=36;i++){
  const u=i/36,[,Y,Z]=spine(u),w=abdomen(u),ring=[]
  for(let k=0;k<22;k++){
   const a=tau*k/22
   ring.push(trunk.pt(w*cos(a),Y+w*1.09*sin(a),Z,sin(a)<-.47?cream:stripes(u+.025*cos(a)),.85+.16*sin(a)))
  }
  if(prev)trunk.band(prev,ring)
  prev=ring
 }
 for(let j=0;j<16;j++)for(let i=0;i<9;i++){
  const u=.085+.088*i+.031*sin(i+j*2.18),a=tau*(j+r()*.838)/16,w=abdomen(u),[,Y,Z]=spine(u)
  tuft.tuft([cos(a)*w,Y+sin(a)*w,Z],[(w+.001)*cos(a),Y+sin(a)*(w+.003),Z-.059-.019*r()],
   [cos(a),sin(a),0],.018,.004,sin(a)<-.49?cream:shade(stripes(u-.042),.89+.19*r()),4,.004)
 }
 // Pale ruff separates head from chest without a planar colour boundary.
 profile(mane,[[-.116,.023,.033,.019],[-.034,.089,.093,.015],[.029,.092,.077,.016],
  [.054,.079,.073,.013],[.092,.058,.05,.001]],cream,19)
 for(let j=0;j<4;j++)for(let i=0;i<21;i++){
  const a=tau*(i+.47*j+.71*coatNoise())/21,level=.063-.017*j+.008*coatNoise(),w=.074+.008*j
  ruff.tuft([w*cos(a),level,.011+w*sin(a)],[(w+.012+.011*coatNoise())*cos(a),level-.064-.041*r()-.033*sin(a),.018+(w+.016)*sin(a)],
   [cos(a),.1,sin(a)],.014+.008*coatNoise(),.004,shade(cream,.798+.237*r()),4,.014+ .012*coatNoise(),.011*(coatNoise()-.5))
 }
 // +Z is the muzzle. Ears pivot separately so their orange inner ridges
 // and the brown tips follow a sound before the whole head turns.
 profile(face,[[-.052,.022,.027,.035],[-.043,.049,.063,.028],[-.022,.075,.073,.013],
  [.012,.079,.078,.002],[.049,.071,.068,-.001],[.068,.052,.047,-.009],[.077,.003,.003,-.014]],
  (x,y,z)=>z>0&&y>-.012&&Math.abs(x)<.015+.19*y?sepia:honey,24)
 for(let i=-7;i<=7;i++){
  const xx=i*.00368
  mask.tuft([xx,.058,.044],[xx*.52,.009+.012*coatNoise(),.0825],[0,0,1],.0042,.0018,shade(sepia,.67+.3*r()),4,.006)
 }
 face.ell(0,-.021,.081,.031,.021,.022,0xe9a741,16,8)
 face.ell(0,-.015,.103,.009,.0063,.006,0x47251b,10,6)
 for(const s of [-1,1]){
  const side=s===1?1:0,E=ears[side]
  const e=joint(head,'耳'+s,.044*s,.043,-.014)
  let before
  for(let j=0;j<=16;j++){
   const u=j/16,w=.036*(.77+.388*sin(PI*u))*(1-u**1.973)+.00031
   const x=.083*s*u+s*.012*sin(PI*u),y=.17*u,z=-.004*u-.032*u*u,ring=[]
   for(let k=0;k<14;k++){
    const a=tau*k/14,mouth=sin(a)>.618&&u<.715&&u>.064
    const c=mouth?u<.5?0xffe2ac:0xc8813a:u>.626+.066*cos(a)?sepia:honey
    ring.push(E.pt(x+cos(a)*w,y,z+w*(mouth?.37:.71)*sin(a),c,.86+.22*sin(a)))
   }
   if(before)E.band(before,ring)
   before=ring
  }
  for(let k=0;k<11;k++){
   const u=k*.048+.115,x=.083*s*u+s*.012*sin(PI*u),z=-.004*u-.032*u*u
   const w=.019*(1-u*u)
   sweep(E,[[x-w*s,.17*u,z+.019],[x-w*s*.71,.17*u+.009,z+.021],[x+.01*s,.17*u+.035,z+.018]],[.004,.003,.0002],0xffde9d,5,5)
  }
  // The outer ear has a deeper brown pinna. Short hairs cross the edge
  // into the cheek so the inner face does not read as a painted triangle.
  for(let j=0;j<11;j++){
   const u=.2+j*.056,x=.083*s*u+s*.012*sin(PI*u),w=.034*(1-u*u)
   const z=.018-.031*u*u
   sweep(E,[[x+s*.71*w,.17*u,z],[x+s*w,.17*u+.003,z-.006],
    [x+s*(w+.012),.17*u+.023,z-.013]],[.003,.004,.0001],j<7?0xd58925:sepia,4,4)
  }
  finishForm(E,e,'耳廓')
  for(let k=0;k<18;k++){
   const f=k/18,a=.21+.971*f,h=.014-.048*coatNoise()
   const x=.074*cos(a),z=.069*sin(a)
   mask.tuft([x*s,h,z],[s*(x+.017),h-.022+.014*coatNoise(),z-.025],
    [s*cos(a),0,sin(a)],.007,.0025,shade(h<-.021?0xf9c66a:honey,.769+.263*coatNoise()),3,.004)
  }
  // Wet, faceted almond with a dark rim, iris and distinct pupil.
  const X=.041*s,Z=.066
  for(const [u,v,h,w,d,c] of [[0,.013,0,.016,.024,coal],[0,.013,.0018,.014,.02,0x58992b],
   [.0002,.015,.0042,.007,.015,0x215328],[.0008,.015,.0058,.004,.0135,0x101b12]]){
   let prev
   for(let j=0;j<=9;j++){
    const f=j/9,l=2*f-1,q=(1-l*l)**.68,row=[]
    for(let k=0;k<8;k++){
     const a=tau*k/8,x=l*d*.63+w*q*cos(a)
     row.push(eyes.pt(X+s*(u+x),v+l*d-x*.41,Z+h-x*.69+w*sin(a)*q*.39,c,.86+.21*f))
    }
    if(prev)eyes.band(prev,row)
    prev=row
   }
  }
  eyes.ell(X+.003*s,.019,.074,.003,.0031,.003,0xfff7dd,7,4)
  sweep(face,[[.001*s,-.032,.099],[.007*s,-.035,.098],[.014*s,-.034,.096]],[.001,.0014,.0004],sepia,5)
  for(let k=0;k<3;k++){
   sweep(face,[[.021*s,-.023-.003*k,.091],[.051*s,-.022-.005*k,.10],[.083*s,-.02-.009*k,.095]],[.00072,.00052,.0001],0xe9be82,4,4)
  }
  for(let n=0;n<2;n++){
   const hind=n===0,limb=joint(body,'足'+s+n,.049*s,-.009,hind?-.097:.102)
   const fur=batch()
   const limbX=hind?.003:0,base=hind?.032:.026
   profile(fur,[[-.158,.017,.018,.019],[-.127,.017,.019,-.003],[-.112,.018,.017,-.01],
    [-.092,.016,.017,-.013],[-.078,.019,.023,-.013],[-.064,.022,.023,-.009],
    [-.04,base,.033,.001],[-.012,base+.01,.042,.011],[.028,base+.014,.043,0],
    [.054,base,.023,-.003],[.064,.004,.002,0]],(x,y)=>y<-.112&&y>-.141||y<-.055&&y>-.09?sepia:bronze,11)
   fur.ell(limbX,-.158,.019,.021,.019,.029,bronze,11,7)
   for(let j=-1;j<=1;j++)fur.ell(j*.011,-.169,.041,.0046,.0073,.009,0xeac795,7,5)
   finishForm(fur,limb,'掌趾與腿斑')
  }
 }
 // Brush follows a single swept centreline. Bands wrap around the whole
 // volume; tapered fibres grow into the following band at the silhouette.
 const coat=u=>u>.871||u>.606&&u<.731||u>.376&&u<.491||u<.156?sepia:0xe99c27
 const C=u=>[.121*sin(2.2*u),.294*u+.115*u*u-.041*sin(u*6.2),-.245*u-.073*sin(PI*u)]
 const size=u=>(.033+.064*sin(PI*u*.90)**1.34)*(1-soft(.76,1,u))+.0005
 const path=Array.from({length:15},(_,k)=>C(k/14))
 sweep(brush,path,size,coat,19,54,1,[1,0,0],.017)
 const d=V3(),n=V3(),q=V3()
 for(let j=0;j<15;j++)for(let i=0;i<21;i++){
  const u=.011+.063*j+.052*r(),A=tau*(i+.43*j+r()*.73)/21,c=C(u),v=C(min(1,u+.074+r()*.089))
  d.fromArray(v).sub(q.fromArray(c)).normalize()
  n.set(cos(A),-d.z*sin(A),d.y*sin(A)).normalize()
  const p=q.fromArray(c).addScaledVector(n,size(u)*(.871+.131*r())).toArray()
  const end=q.fromArray(v).addScaledVector(n,size(min(1,u+.072))*(.91+.16*r())).toArray()
  tip.tuft(p,end,n.toArray(),.006+.008*sin(PI*u),.0024,shade(coat(u+.031),.83+.28*r()),3,.009+.009*r(),(r()-.5)*.011)
 }
 finishForm(trunk,body,'胸腹與背紋');tuft.model(body,'體毛')
 finishForm(mane,neck,'圍領');ruff.model(neck,'胸前長毛')
 finishForm(face,head,'鼻吻和臉紋',.65);mask.model(head,'眉心絨毛')
 const iris=finishForm(eyes,head,'綠色眼珠',.26);iris.geometry.translate(0,-.014,0);iris.position.y=.014
 finishForm(brush,tail,'蓬尾');tip.model(tail,'尾端毛簇')
 return root
}
const V3=()=>new T.Vector3()
let reference
export function brushTail(parent){
 if(!reference)reference=origin()
 const root=reference.clone()
 root.name='樹根間的狐松鼠';parent.add(root)
 const node=n=>root.getObjectByName(n)
 const head=node('面頰'),body=node('腰背'),tail=node('尾根'),iris=node('綠色眼珠')
 const ears=[-1,1].map(s=>node('耳'+s)),feet=[]
 for(let s of [-1,1])for(let n=0;n<2;n++)feet.push(node('足'+s+n))
 function pose(t,{run=0,travel=0,look=0,alert=0,crouch=0}={}){
  const breath=sin(t*2.86),beat=travel*2*PI/.345
  body.position.y=.186+.002*breath+.036*run*sin(beat)**2-.044*crouch
  body.rotation.x=.051*breath+.19*run*cos(beat)-.09*alert
  head.rotation.x=-.036*breath-.17*alert+.24*crouch-.13*run*cos(beat)
  head.rotation.y=look*.84+.112*sin(t*1.6);head.rotation.z=.139*alert*sin(2.1*t)
  tail.rotation.x=-.18+.113*sin(t*2.3)+.43*alert-.34*run*sin(beat+.8)
  tail.rotation.y=-.182+.131*sin(t*1.7)+.16*look
  ears.forEach((e,i)=>{e.rotation.z=(i?1:-1)*(-.015+.126*alert+.167*run+.136*max(0,sin(t*4.1+1.34*i))**11)})
  feet.forEach((limb,i)=>{
   // Keep the pads on the support under the animal's chest as it breathes
   // or crouches. Otherwise the rear paws can lift while the nose dips.
   const lean=body.rotation.x,plant=(.177-body.position.y+sin(lean)*limb.position.z)/cos(lean)
   limb.rotation.x=-lean+.82*run*sin(beat+PI*(i%2)+.54*floor(i/2))
   limb.position.y=plant+.032*max(0,cos(beat+PI*(i%2)))*run
  })
  iris.scale.y=1-.965*soft(.991,.999,sin(1.49*t-.91))
 }
 pose(0)
 return {root,pose,head,tail}
}
