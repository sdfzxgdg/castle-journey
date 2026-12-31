// Sculpt in bind space once per pasture, without changing the shared specimen.
// Preserve skin weights, toe pads and the muzzle clearance landmarks.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,max,min,exp,hypot,abs}=Math
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
export function fleece86(source){
 // These buffers are interleaved. Cloning via the geometry's buffer
 // cache can alias the byte bone palette to the float position stream.
 // Share the immutable skin and index, own only the channels we sculpt.
 const g=new T.BufferGeometry()
 g.setIndex(source.index)
 for(const key of ['skinIndex','skinWeight'])g.setAttribute(key,source.attributes[key])
 for(const key of ['position','color']){
  const src=source.attributes[key],a=new T.BufferAttribute(new Float32Array(src.count*3),3)
  for(let i=0;i<src.count;i++)a.setXYZ(i,src.getX(i),src.getY(i),src.getZ(i))
  g.setAttribute(key,a)
 }
 const {position:p,color:c}=g.attributes
 const mouth=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=c.getX(i),b=c.getZ(i),green=c.getY(i)
  // Roll the outer staples over the shoulder and down the flanks. Displace
  // coincident vertices together, even at a pigment seam.
  const wool=smooth((r-.42)/.25)*smooth((y-.29)/.17)*(1-smooth((z-.56)/.13))*
    (1-smooth((y-.96)/.14)*smooth((z-.39)/.14))
  const cap=smooth((y-1.046)/.092)*smooth((z-.46)/.13)
  if(wool+cap>.001){
   const row=31*y+2.1*sin(13*z+3*x)+sin(21*x+2*y)
   const curl=.46*sin(row)*cos(29*z+7*x)+.29*sin(43*x-11*z+cos(row))+.25*cos(19*z+5*y+8*x)
   const relief=(.013+.033*curl)*wool+(.007+.02*curl)*cap
   const dx=x*2.6,dy=(y-(cap>.2?1.115:.68))*2.4,dz=z*1.12
   const s=relief/max(.54,hypot(dx,dy,dz))
   p.setXYZ(i,x+dx*s,y+dy*s,z+dz*s)
   const shadow=1+(.125*curl-.044)*(wool+cap),dust=wool*smooth((.67-y)/.34)
   c.setXYZ(i,r*shadow,green*shadow*(1-.052*dust),b*shadow*(1-.16*dust))
  }
  // Recess the nostrils, warm the cheek plane and cut a fine central cleft
  // in the lip. Leave the separate lid, eye glints and ear weights intact.
  if(z>.77&&y<.922&&r<.41){
   const cheek=Math.exp(-((abs(x)-.108)**2/.0027+(y-.851)**2/.0036+(z-.814)**2/.004))
   const cleft=smooth((z-.922)/.026)*(1-smooth(abs(x)/.012))*smooth((.777-y)/.037)
   const nose=smooth((z-.928)/.021)*smooth((y-.738)/.025)*(1-smooth(r/.053))
   const shade=(1-.47*cleft)*(1-.29*nose)
   p.setXYZ(i,x*(1+.075*cheek),y,z-.005*nose)
   c.setXYZ(i,r*shade*(1+.31*cheek),green*shade*(1+.14*cheek),b*shade)
   const lip=smooth((z-.776)/.138)*smooth((.767-y)/.061)
   mouth[i*3]=.007*lip;mouth[i*3+1]=-.007*lip;mouth[i*3+2]=-.004*lip
  }
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new T.BufferAttribute(mouth,3)]
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
// Painted on the undeformed fleece so the brow stripe follows the head
// and the saddle turns with the wool. Reuse all skin, position and morph
// buffers. Only the colour attribute differs across the three families.
export function flockCoats(source){
 const {position:p,color:c}=source.attributes
 const result=[source]
 for(const grey of [false,true]){
  const g=new T.BufferGeometry(),coat=c.clone()
  g.setIndex(source.index)
  for(const [name,attribute] of Object.entries(source.attributes))g.setAttribute(name,name==='color'?coat:attribute)
  g.morphTargetsRelative=source.morphTargetsRelative
  g.morphAttributes=source.morphAttributes
  g.boundingSphere=source.boundingSphere
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=c.getX(i),green=c.getY(i),blue=c.getZ(i)
   const fleece=smooth((r-.395)/.237)*smooth((y-.305)/.201)
   if(fleece>0){
    const line=.839+.068*sin(8*z+3*x)+.028*sin(26*z+11*x)
    const back=smooth((y-line+.093)/.208)*(1-smooth((z-.193)/.36))
    const shoulder=smooth((z+.121)/.31)*(1-smooth((z-.352)/.221))
    const shade=fleece*(grey?.093+.237*back:.055+.133*shoulder)
    coat.setXYZ(i,r*(1-shade),green*(1-shade*(grey?.78:1.51)),blue*(1-shade*(grey?.41:1.85)))
   }else if(z>.766&&y>.797&&y<1.096&&abs(x)<.094&&r>.077&&green>.04){
    // A fine white star for the grey ewes, a tapering blaze for the
    // honey-coloured group. Exclude eyelids, nose leather and ear tips.
    const width=grey?.038:.026+.042*smooth((y-.854)/.141)
    const off=abs(x+.009*sin(y*28))
    const mark=(1-smooth((off-width*.44)/(width*.73)))*
      smooth((y-(grey?.89:.812))/.077)*(1-smooth((y-(grey?.974:1.04))/.045))
    coat.setXYZ(i,r+.345*mark,green+.297*mark,blue+.218*mark)
   }
  }
  result.push(g)
 }
 return result
}
export function canPet86(a,p){
 return !!a&&a.quiet>=.75&&a.v<.33&&a.petTime<=0&&a.alert>.72&&
  abs(a.skin.root.position.y-p.y)<1.15&&hypot(p.x-a.x,p.z-a.z)<=2.2
}
export function gesture86(a,dt,t,look,rest,rain){
 const {joints:j,mesh}=a.skin
 const stroke=a.petTime>0?smooth((3.9-a.petTime)/.51)*smooth(a.petTime/.78):0
 const ease=1-exp(-3.4*dt)
 a.nap=(a.nap||0)+(+rest-(a.nap||0))*ease
 const f=t+a.t,doze=a.nap,chew=(.5+.5*sin(6.6*f+.43*sin(2*f)))*
   (1-stroke)*(1-doze)*max(0,1-a.v*1.9)*smooth((.69+sin(.88*f))/.68)
 if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=chew
 // Transfer weight toward the planted foreleg. Cancel the trunk's
 // shift at each hip so the feet keep their stance.
 const sway=.014*min(1,a.v/.27)*sin(Math.PI*2*(a.travel+.02))
 j.Chest.position.x=sway
 const support=sway*cos(j.Chest.rotation.y)/j.Chest.scale.x
 for(const leg of a.skin.legs)leg.hip.position.x=leg.a.x-support
 // Let the head settle into the palm; the hooves and chest keep the
 // existing terrain solution. Near ear folds first, then the tail flicks.
 const lean=stroke*(.8+.2*cos(4.6*f)),side=look<0?-1:1
 j.Neck.rotation.x+=.32*doze-.087*lean
 j.Poll.rotation.x+=.145*doze-.13*lean-.026*chew
 j.Poll.rotation.z-=side*.23*lean
 j.Poll.rotation.y+=.026*chew
 j.Brush.rotation.y+=.42*stroke*sin(f*11.7)
 for(const s of [-1,1]){
  const key=s<0?'L':'R'
  j['Ear'+key].rotation.z-=s*(.27*doze+.15*rain+lean*(s===side?.51:.24))
  j['Lid'+key].scale.y*=1-.91*max(doze,lean)
 }
}
