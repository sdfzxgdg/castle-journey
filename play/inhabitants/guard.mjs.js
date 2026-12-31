// Retain the authored head morphs and the adult's planted stride.
// The younger animals have a single axial chain, different jaw lengths,
// ear profiles, shoulder breadth and guard hair.
import {groom,soft} from '../art/anatomy.mjs.js'
import {random,shade,sin,cos,tau} from '../sculpt.mjs.js'
const {abs,min,max,floor}=Math
const cache=new WeakMap()
export function coatVariant(T,study,age){
 if(!age)return study
 if(!cache.has(study))cache.set(study,[])
 let older=cache.get(study)
 if(older[age])return older[age]
 const {obj,bind}=study
 const spine=bind.slice(19,22).map(b=>b[1]).concat([bind[21][2]])
 const center=z=>{
  const i=z>spine[1][2]?0:z>spine[2][2]?1:2
  const a=spine[i],b=spine[i+1],u=min(1,max(0,(z-a[2])/(b[2]-a[2])))
  return a[0]+(b[0]-a[0])*u
 }
 const chain=bind.slice(0,22).map(([name,a,b,p],i)=>i<19?[name,a,b,p]:[name,[0,a[1],a[2]],[0,b[1],b[2]],p])
 const parts=[]
 for(const {name,g} of obj){
  if(name.endsWith('Train 1'))continue
  const tail=name.endsWith('Train 0'),head=name.startsWith('02'),body=name.startsWith('01')
  const geo=g.clone(),v=geo.attributes.position
  for(let i=0;i<v.count;i++){
   let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   if(tail){
    x=(x-center(z))*(age===1?.88:.96)
    y-=.028*soft(-1.45,-2.21,z)
   }
   if(head||body){
    const muzzle=soft(1.56,2.43,z/.842),skull=soft(1.28,1.76,z/.842),neck=soft(.88,1.45,y)*(1-skull)
    x*=1-skull*(age===1?.096:.056)-neck*(age===1?.149:.101)
    if(head){
     // Smaller animal stays alert, with more open eyes and a shorter nose.
     // The elder has a broader orbital break and ears that spread to listen.
     const eye=soft(1.615,1.795,z/.842)*(1-soft(1.96,2.08,z/.842))*soft(2.091,2.195,y)*(1-soft(2.281,2.364,y))
     const tip=soft(2.366,2.637,y)*soft(1.76,1.48,z/.842)
     y+=eye*((y-2.245)*(age===1?.184:.093)+(age===1?-.42:.27)*(abs(x)-.14))
     x+=tip*(x<0?-1:1)*(age===1?-.018:.06)
     z+=tip*(age===1?.024:-.023)
    }
    z-=(age===1?.059:.008)*muzzle
    y+=.021*skull+soft(2.25,2.54,y)*(age===1?.076:.037)
   }
   // The smaller sibling has a cool saddle and ash cheeks.
   // The taller one has a tawny nape and dark ear tips.
   const C=geo.attributes.paint
   if(body||tail||name.includes('Cranium')){
    const line=1.435+.115*cos(2.1*z+.49)+.038*sin(z*7.1+x*6)
    const mantle=tail?soft(.63,1.4,y)*.67:soft(line-.19,line+.44,y)*(1-soft(1.22,1.69,z))
    const ears=soft(2.36,2.71,y),face=soft(1.26,1.86,z)
    const strength=age===1?.077*mantle+.052*ears+.022*face:.061*mantle+.103*ears
    const factor=(a)=>a*(1-strength)
    C.setXYZ(i,factor(C.getX(i))*(age===1?.978:1),factor(C.getY(i))*(age===1?1:.986),factor(C.getZ(i))*(age===1?1:.968))
   }
   v.setXYZ(i,x,y,z)
  }
  // Normals were packed into signed bytes in the Blender export.
  // Accumulate small triangle cross products in floats, then normalize.
  geo.deleteAttribute('normal');geo.computeVertexNormals()
  // A welded eyelid may contain isolated points with no incident face.
  // Preserve their rest normal to avoid a zero vector in tangent lighting.
  const N=geo.attributes.normal,src=g.attributes.normal
  for(let j=0;j<v.count;j++)if(!N.getX(j)&&!N.getY(j)&&!N.getZ(j))N.setXYZ(j,src.getX(j),src.getY(j),src.getZ(j))
  geo.computeBoundingSphere()
  parts.push({name,g:geo})
 }
 const item={bind:chain,obj:parts}
 older[age]=item
 return item
}
export function collar(T,root,skeleton,age,clock){
 const r=random(25047+age),fur=groom(713+age,true,1.72),adult=age===0
 // Downward over the chest, back and out at the nape. Leave the mouth
 // and eyes unobstructed and use the same two bones as the neck skin.
 for(let j=0;j<(adult?125:97);j++){
  const u=r(),a=j*2.399,c=cos(a),s=sin(a)
  const w=(.383+.049*sin(3.14*u))*(age===1?.88:age?.92:1),az=.44+u*1.018
  const h=1.536+.498*u,wy=s>0?w*.895:w*1.12
  const x=c*w,y=h+wy*s
  const flank=1-abs(s),len=(.165+.264*r())*(adult?1:.81)
  const start=[x*.823,h+(y-h)*.818,az]
  const tip=[x+c*(.044+.094*flank+.057*r()),y+min(.106,s*.142)-.29*flank-(s<0?.071:0)+.10*(r()-.5),az-len]
  const brightness=.862+.123*r()+.031*s
  fur.tuft(start,tip,[c,s,.16],.016+.018*r(),.008,shade(age===1?0xe4e3df:0xf2f1e9,brightness),4,.018+r()*.027,.028*(r()-.5))
 }
 // Primary cheek fans belong to the skull in Blender. The live tips peel
 // back from inside that mass instead of hanging as white sticks in front.
 for(const side of [-1,1])for(let i=0;i<(adult?64:45);i++){
  const v=r(),j=r(),y=1.914+v*.37,x=(.286+.036*j)*(age===1?.899:age?.933:1),z=1.41+.159*r()
  const length=.25+.215*r(),spread=.078+.085*r(),lift=.032+.193*(1-v)+r()*.064
  const c=shade(age===1?0xdddcd6:0xe5e1d6,.78+.19*r())
  fur.tuft([side*x,y,z],[side*(x+spread),y-lift,z-length],[side,.271,.07],.008+.015*r(),.007,c,4,.036+.015*r(),.012*(r()-.5))
 }
 return fur.model(root,'胸頸・逆光長毛',null,(g,mat)=>{
  const p=g.attributes.position,I=new Uint8Array(p.count*4),W=new Float32Array(p.count*4)
  for(let i=0;i<p.count;i++){
   const restZ=p.getZ(i),t=soft(.297,1.23,restZ),u=soft(1.183,1.643,restZ)
   p.setZ(i,restZ*.842)
   I.set([0,1,2,0],4*i)
   W.set([1-t,t*(1-u),t*u,0],4*i)
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4))
  const m=new T.SkinnedMesh(g,mat);m.bind(skeleton,new T.Matrix4());m.frustumCulled=false;return m
 },clock)
}

