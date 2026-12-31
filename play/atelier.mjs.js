import {asset137} from './asset137.js'
import {portCanopy} from './koriko-green.mjs.js'
import {prepareSky} from './art/sky-dome.mjs.js'
import {keeperSites} from './art/keeper-sites.mjs.js'
import {block,height,parcel} from './atlas.mjs.js'
import {quayFinish} from './koriko-evening.mjs.js'
// Offline assets use metres, Y-up. Split normals, corner paint and light are
// welded independently. Keep bone indices exact when loading an armature.
import {surface} from './surface.mjs.js'
let bay,animal,paper,sky,grade,country
export const rural=()=>country
export const streetLight=()=>grade
export const daylight=()=>sky
export const hasBay=()=>!!bay
export const wolfStudy=()=>animal
export const ink=()=>paper
function decode(T,raw,skinned){
 const data=new Uint8Array(raw)
 if(data.length<16)throw Error('模型不完整')
 const header=new DataView(data.buffer).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(data.subarray(4,4+header)))
 if(meta.version!==1||header%4||skinned!==(meta.bind.length===25))throw Error('模型版本不符')
 let offset=4+header
 function read(typed,n){
  const a=new typed(data.buffer,offset,n);offset+=a.byteLength;return a
 }
 const obj=meta.meshes.map(h=>{
  const {name,n,f,far,c,s,rig}=h,g=new T.BufferGeometry()
  if(!Number.isInteger(n)||n<=0||!Number.isInteger(f)||f<=0||rig!==skinned)throw Error('網格錯誤 '+name)
  const pts=read(Int16Array,n*3),v=new Float32Array(n*3)
  for(let i=0;i<v.length;i++)v[i]=c[i%3]+s[i%3]*pts[i]
  const a=read(Uint8Array,n*10),no=new Int8Array(3*n),paint=new Uint8Array(4*n),bake=new Uint8Array(2*n)
  for(let i=0,k=0;i<n;i++,k+=10){
   no[i*3]=a[k];no[i*3+1]=a[k+1];no[i*3+2]=a[k+2]
   paint[i*4]=a[k+4];paint[i*4+1]=a[k+5];paint[i*4+2]=a[k+6];paint[i*4+3]=a[k+7]
   bake[i*2]=a[k+3];bake[i*2+1]=a[k+8]
  }
  g.setAttribute('position',new T.BufferAttribute(v,3))
  g.setAttribute('normal',new T.BufferAttribute(no,3,true))
  g.setAttribute('paint',new T.BufferAttribute(paint,4,true))
  g.setAttribute('bake',new T.BufferAttribute(bake,2,true))
  if(rig){
   g.setAttribute('skinIndex',new T.BufferAttribute(read(Uint8Array,n*4).slice(),4))
   g.setAttribute('skinWeight',new T.BufferAttribute(read(Uint8Array,n*4).slice(),4,true))
  }
  if(h.motion){
   const motion=read(Int8Array,n*4),targets=[]
   for(let k=1;k<=3;k++){
    const a=new Float32Array(n*3)
    for(let i=0;i<n;i++)if(motion[4*i+3]===k){
     for(let j=0;j<3;j++)a[i*3+j]=motion[4*i+j]*.001
    }
    const key=new T.BufferAttribute(a,3)
    key.name=['Rest','Blink','Flick L','Flick R'][k]
    targets.push(key)
   }
   g.morphAttributes.position=targets;g.morphTargetsRelative=true
  }
  const indices=read(Uint32Array,3*f)
  g.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(indices):indices.slice(),1))
  g.computeBoundingSphere();g.name=name
  return {name,g,far}
 })
 if(offset!==data.length)throw Error('模型長度錯誤')
 return {obj,bind:meta.bind,author:meta.author,pines:meta.pines||[],solids:meta.solids||[]}
}
function setTextures(T,maps,shade){
 const a=new Uint8Array(maps)
 if(a.byteLength!==512*512*4)throw Error('材質資料不完整')
 const t=new T.DataTexture(a,512,512,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 if(shade){
  const q=new Uint8Array(shade)
  if(q.byteLength!==512*1024*2)throw Error('投影資料不完整')
  grade=new T.DataTexture(q,512,1024,T.RGFormat)
  grade.magFilter=T.LinearFilter;grade.minFilter=T.LinearMipmapLinearFilter
  grade.generateMipmaps=true;grade.needsUpdate=true
 }
 paper=t
}
export async function prepare(T,mobile=false){
 const read=name=>asset137('assets/bay/'+name+'.bin').then(r=>r.arrayBuffer())
 // Decode the two biggest meshes in separate turns. No raw object array
 // keeps the harbour and village streams alive together during conversion.
 async function villages(){
  bay=decode(T,await read('bay'),false)
  await new Promise(resolve=>setTimeout(resolve,0))
  country=decode(T,await read('sato'),false)
 }
 const [skyTexture,maps,shade]=await Promise.all([prepareSky(T),read('surface'),read('street'),
  mobile?null:villages(),read('wolf').then(raw=>{animal=decode(T,raw,true)})])
 skyTexture.wrapS=T.RepeatWrapping;sky=skyTexture
 setTextures(T,maps,shade)
 if(!mobile)return
 // Defer these two large files, including their raw and decoded buffers.
 // Their geometry and their collision shapes must become available together.
 return {
  async village(){ country=decode(T,await read('sato'),false) },
  async harbour(){ bay=decode(T,await read('bay'),false) }
 }
}
export function harborSet(T,scene){
 if(!bay)return ()=>{}
 const group=new T.Group();group.position.set(5140,0,4510);scene.add(group)
 // The shoreline was regraded after the original Blender study. Use the
 // authored tree origins and heights, rooted in today's bank. In particular
 // trees at the end of the breakwater used to float up to 7 metres.
 const pines=bay.pines,soil=(x,z)=>height(5140+x,4510+z)
 for(const [x,z,r,b,h] of bay.solids)block(5140+x,4510+z,r,b,h)
 // The cottage walls are not discs. Corner clearance belongs to the
 // lighthouse path, so keep the real footprint instead of a radius.
 for(const [x,z,w,d,n] of keeperSites){
  const bed=soil(x,z)
  parcel(5140+x,4510+z,w+.197,d+.193,bed-4.86,bed+n*3.35+2.04,0)
 }
 const begin=group.children.length
 const grove=portCanopy(T,group,pines,soil)
 for(const m of group.children.slice(begin))m.layers.enable(5)
 const mat=surface(T,paper,false)
 const evening=quayFinish(T,mat,group,(x,z)=>height(5140+x,4510+z))
 const meshes=bay.obj.map(({name,g,far})=>{
  const m=new T.Mesh(g,mat)
  m.castShadow=m.receiveShadow=true;m.name=name;group.add(m)
  // The roof, belfry and reading room project beyond the foot parcels.
  // Share only fixed structural shells with the castle camera.
  if(/^(?:Houses\/|Landmark\/|Atelier\/(?:Bakery|Delivery loft|Rafters|Timber and tile)|Quarter\/(?:Old arcades|Maps and reading room|Delivery yard))/.test(name))m.userData.townArm=true
  if(name.startsWith('Breakwater/')||name.startsWith('Houses/')&&g.boundingSphere.center.z>91)m.layers.enable(5)
  return {m,far,c:g.boundingSphere.center,r:g.boundingSphere.radius}
 })
 // Light stays inside the counter and oven alcoves. Keep shared materials
 // outside town free of unnecessary lights while the building is far away.
 const oven=new T.PointLight(0xff903c,12,5.4,2),lamp=new T.PointLight(0xffd490,9,7.1,2)
 oven.position.set(21.042,19.67,9.3);lamp.position.set(17.68,20.56,11.78)
 group.add(oven,lamp)
 const glow=bakehouse(T,group)
 return (t,p,camera,quality)=>{
  mat.userData.clock.value=t
  const x=camera.position.x-5140,y=camera.position.y,z=camera.position.z-4510
  group.visible=Math.hypot(x,y,z)<(quality?2200:1770)
  if(!group.visible)return
  glow(t,x,y,z,quality);evening(x,y,z);grove.draw(x,y,z,quality)
  // Keep the same two lights throughout the walk. A second room never
  // adds another whole-world lighting pass. Track the stair continuously.
  const mix=Math.max(0,Math.min(1,(y-21.12)/2.19))
  lamp.position.set(17.68,20.56+3.06*mix,11.78+1.326*mix)
  lamp.intensity=9+6*mix
  lamp.distance=7.1+3*mix
  oven.visible=lamp.visible=Math.hypot(x-18,y-19,z-12)<31
  oven.intensity=9.5+1.41*Math.sin(9.7*t)+1.1*Math.sin(17*t)+.52*Math.sin(21.5*t)
  for(const {m,c,r,far} of meshes){
   const d=Math.hypot(c.x-x,c.y-y,c.z-z)-r
   m.visible=d<far*(quality?1:.78)
   m.castShadow=d<62
  }
 }
}

// A local haze at hot light sources. The counter, eaves and window frames
// still block the light. Do not pay for a full-frame bloom pass.
function bakehouse(T,group){
 const n=64,px=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  let x=(i%n+.5)/n-.5,y=(Math.floor(i/n)+.5)/n-.5,d=4*(x*x+y*y)
  px[4*i]=px[4*i+1]=px[4*i+2]=255
  px[4*i+3]=Math.round(255*Math.max(0,1-d)**2*(.48*Math.exp(-d*11)+.52*Math.exp(-d*2.1)))
 }
 const tex=new T.DataTexture(px,n,n,T.RGBAFormat);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const haze=new T.Group();haze.name='Hearth and flour';group.add(haze)
 function at(x,y,z,w,h,c,a){
  const m=new T.SpriteMaterial({color:c,map:tex,opacity:a,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);haze.add(o);return m
 }
 for(const x of [13.83,16.611,19.58,21.567])at(x,20.307,11.719,2.31,2.17,0xffbf52,.325)
 const fire=at(21.056,19.388,9.126,4.08,2.875,0xff8428,.39)
 const b=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(3*83),3)
 b.setAttribute('position',a)
 const motes=new T.Points(b,new T.PointsMaterial({color:0xffde97,map:tex,size:.045,transparent:true,opacity:.672,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;haze.add(motes)
 return (t,x,y,z,quality)=>{
  haze.visible=quality&&Math.hypot(x-17.8,z-12.5,y-19.5)<16
  if(!haze.visible)return
  fire.opacity=.441+.048*Math.sin(11.*t)+.03*Math.sin(13.57*t)
  for(let i=0;i<a.count;i++){
   const u=i*5.1349,f=((u+.048*t)%1),v=i*2.399
   a.setXYZ(i,12.98+(u*17.6)%10+.181*Math.sin(.93*t+v),18.45+2.219*f,15.64+f+Math.sin(v)*.68+.143*Math.cos(.84*t+u))
  }
  a.needsUpdate=true
 }
}
