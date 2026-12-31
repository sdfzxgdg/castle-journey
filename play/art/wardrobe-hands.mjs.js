// Local residents only. All poses share one indexed forearm mesh. The
// wrist solver and the worksite props keep their original elbow-space grip.
import {batch} from '../sculpt.mjs.js'
import {cutters} from './tailoring.mjs.js'
const {sin,cos,min,max,PI,hypot}=Math
const clamp=u=>min(1,max(0,u)),blend=(a,b,f)=>a+(b-a)*f
const ease=u=>{const f=clamp(u);return f*f*(3-2*f)}
const dressCache=new WeakMap()
const angles=[-.23,.085,.4,.715,1.03,1.345,1.66,1.95]

// Swept knuckles, with a rounded pad and a short nail at the far end.
// Transport each cross-section along the actual finger centreline.
function digit(T,b,at,sections,skin,back,nail){
 const rows=sections.map(([x,y,z])=>new T.Vector3(...at(x,y,z)))
 const axis=new T.Vector3(),side=new T.Vector3(),n=new T.Vector3()
 let last
 for(let j=0;j<rows.length;j++){
  const center=rows[j],r=sections[j][3]
  axis.copy(rows[min(j+1,rows.length-1)]).sub(rows[max(j-1,0)]).normalize()
  if(!j)side.copy(back)
  side.addScaledVector(axis,-axis.dot(side)).normalize()
  n.crossVectors(axis,side).normalize()
  const band=[]
  for(let i=0;i<7;i++){
   const a=i*2*PI/7,u=cos(a)*r,w=sin(a)*r*.947
   const c=nail&&j===rows.length-3&&cos(a)>.568?nail:skin
   const tint=(.954+.071*cos(a))*(j===3?.841:j===4?1.029:1)
   band.push(b.pt(center.x+side.x*u+n.x*w,center.y+side.y*u+n.y*w,center.z+side.z*u+n.z*w,c,tint))
  }
  if(last)b.band(band,last)
  last=band
 }
}
function make(T,cut,s,mode,angle=0){
 const b=batch(),{sweep}=cutters(b)
 const {shirt,trim,skin,role}=cut
 const baker=role===0,post=role===1,glove=role===3||role===4,cloth=post||role>=5
 const grasp=mode==='tool',wave=mode==='wave',press=mode==='press',loose=mode==='loose'
 const hue=glove?role===4?0x834423:0x945832:skin
 const belt=post?trim:glove?0x583021:0x533326
 // As a shaft tilts back alongside the sleeve the heel of a glove has
 // to lie on its outer side. Do not move the handle or the palm anchor.
 const drift=grasp?(role===3?.086:.072)*ease((angle-.168)/.857):0
 const wrist=u=>s*drift*ease((u-.052)/.115)
 sweep([[wrist(.231),-.231,0,.024,.025],[wrist(.233),-.233,0,.032,.034],[wrist(.206),-.206,0,.039,.041],
  [wrist(.167),-.167,0,.043,.047],[wrist(.106),-.106,.001,.054,.056],
  [wrist(.052),-.052,.001,.061,.063],[0,.007,0,.058,.065],[0,.037,0,.037,.039]],
  cloth?shirt:skin,13,2,.975,cloth?.041:.016)
 if(!baker){
  sweep([[wrist(.224),-.224,0,.028,.029],[wrist(.226),-.226,0,.042,.046],[wrist(.22),-.22,0,.046,.049],
   [wrist(.186),-.186,0,.05,.051],[wrist(.18),-.18,0,.048,.049]],belt,14,1,.96,.038)
  sweep([[wrist(.217),-.217,0,.047,.05],[wrist(.213),-.213,0,.0475,.05]],glove?0xba7f46:trim,14,1)
 }
 const A=cos(angle),B=sin(angle)
 const roll=press?(baker?1.143:.526):wave?-.912:loose?.088:.24
 const C=cos(roll),S=sin(roll)
 // +u is back of hand, v runs wrist to fingertip, w toward the index.
 const at=grasp?(u,v,w)=>[s*u,-.268-v*A-w*B,-v*B+w*A]:
  (u,v,w)=>[s*(u*C-S*w),-.268-v,u*S+w*C]
 const back=new T.Vector3(...at(1,0,0)).sub(new T.Vector3(...at(0,0,0)))
 const rows=grasp?[
  [.034,-.044,.014,.017],[.034,-.031,.018,.033],[.034,-.011,.018,.044],
  [.033,.003,.017,.043],[.028,.016,.013,.039],[.025,.024,.009,.034],[.022,.029,.002,.029]
 ]:[
  [0,-.059,.031,.034],[.001,-.042,.032,.036],[.002,-.023,.026,.042],
  [0,-.003,.024,.045],[.002,.009,.021,.043],[.001,.018,.014,.037],[0,.024,.005,.03]
 ]
 let prior
 for(const [u,v,du,dw] of rows){
  const row=[]
  for(let i=0;i<14;i++){
   const a=2*PI*i/14,U=u+du*cos(a),W=dw*sin(a)
   row.push(b.pt(...at(U,v,W),hue,.917+.129*cos(a)))
  }
  if(prior)b.band(s<0?row:prior,s<0?prior:row)
  prior=row
 }
 // A radial wedge of leather joins the cuff and the thumb web as the
 // wrist hinges from palm-down to a closed, side-on power grip.
 if(grasp)b.beam([wrist(.222),-.222,0],at(.034,-.017,-.024*B),.029,hue,11,.017)
 else b.beam([0,-.222,0],at(.002,-.018,0),.03,hue,11,.023)
 const nail=glove?null:0xf2b18a
 for(let j=0;j<4;j++){
  const w=(1.5-j)*.0202,r=[.0101,.0105,.0099,.0086][j],len=[.055,.061,.056,.043][j]
  const spread=(1.4-j)*(wave?.0069:press?.0029:.0019)
  const curl=wave?.057:press?.391:loose?.474:.824
  const k=role===3?.957-.033*j:.979-.003*j
  const path=grasp?[
   [.034,.004,w,.0117],[.028,.016,w,r*1.14],[.0188*k,.0234*k,w,r*1.023],
   [.005*k,.0272*k,w,r],[-.009*k,.0258*k,w,r*.968],[-.021*k,.0173*k,w,r*.911],
   [-.0255*k,.004*k,w,r*.87],[-.0247*k,-.004*k,w,r*.683],[-.023*k,-.008*k,w,.0004]
  ]:[0,.18,.31,.52,.61,.737,.92,.978,1].map((f,i)=>{
   const bend=curl*(1.17+j*.059)
   const u=.0055-.003*f-.052*bend*f*f*(.76+.21*f)
   const v=.007+len*(f-.383*bend*bend*f*f*f)
   return [u,v,w+spread*f,r*[1.3,1.135,1.077,.942,.983,.899,.816,.601,.062][i]]
  })
  digit(T,b,at,path,hue,back,nail)
 }
 const thumb=grasp?[
  [.029,-.024,.013,.016],[.023,-.026,.022,.0145],[.01,-.0278,.032,.0138],
  [-.004,-.028,.035,.012],[-.017,-.0235,.036,.0125],[-.024,-.0154,.034,.011],
  [-.029,-.007,.029,.0092],[-.029,-.005,.027,.006],[-.028,-.004,.026,.001]
 ]:[
  [.003,-.032,.016,.017],[-.007,-.026,.026,.017],[-.019,-.02,.033,.015],
  [-.026,-.011,.042,.013],[-.031,-.004,.044,.0125],
  [-.033,.004,.045,.0117],[-.035,.013,wave?.059:.045,.01],
  [-.035,.018,wave?.061:.043,.007],[-.034,.021,wave?.062:.041,.0005]
 ]
 digit(T,b,at,thumb,hue,back,nail)
 return b.geometry()
}
export function workPalm(T,elbow,s,cut,material){
 const {role}=cut,key=role*2+(s>0?1:0)
 let cache=dressCache.get(T)
 if(!cache)dressCache.set(T,cache=new Map())
 let geo=cache.get(key)
 if(!geo){
  geo=make(T,cut,s,'loose')
  const poses=['rest','wave','press'].map(mode=>make(T,cut,s,mode))
  if(s<0&&(role===3||role===4))for(const a of angles)poses.push(make(T,cut,s,'tool',a))
  for(const k of ['position','normal'])geo.morphAttributes[k]=poses.map(g=>g.attributes[k])
  geo.computeBoundingSphere()
  geo.userData.shared47=true;cache.set(key,geo)
 }
 const mesh=new T.Mesh(geo,material)
 mesh.name='local '+role+' wrist';mesh.castShadow=mesh.receiveShadow=true;elbow.add(mesh)
 const influence=mesh.morphTargetInfluences
 return (rest,wave,press,toolAngle,grip)=>{
  influence.fill(0)
  influence[0]=clamp(rest)*(1-wave)*(1-press)*(1-grip)
  influence[1]=wave*(1-grip)
  influence[2]=press*(1-wave)*(1-grip)
  if(grip<=0)return
  let i=0
  while(i<angles.length-2&&toolAngle>angles[i+1])i++
  const f=clamp((toolAngle-angles[i])/(angles[i+1]-angles[i]))
  influence[3+i]=(1-f)*grip;influence[4+i]=f*grip
 }
}
