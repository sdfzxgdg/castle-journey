import {stops52 as stops50,landing} from './cabin-plan.mjs.js'
import {height,support,collision,block} from './atlas.mjs.js'
import {craft} from './cabin-craft.mjs.js'
export function thresholds(T,scene){
 const group=new T.Group(),signals=[]
 const hoop=new T.TorusGeometry(.32,.025,6,36)
 group.name='旅門'
 for(const g of stops50){
  const leaf=new T.Group()
  group.add(leaf)
  leaf.position.set(g.x,height(g.x,g.z),g.z)
  leaf.rotation.y=g.yaw
  const {box,oval,ring,rod,bake}=craft(T,leaf)
  const y=leaf.position.y
  for(const sign of [-1,1]){
   const X=.751*sign
   const px=g.x+X*Math.cos(g.yaw),pz=g.z-X*Math.sin(g.yaw)
   const foot=height(px,pz)-y
   box(X,1.191,0,.128,2.492,.148,0x673a25)
   box(X,.176+foot*.5,0,.246,.466-foot,.261,0x887665,'lime')
   for(const h of [.469,2.103])box(X,h,0,.166,.074,.176,0xcf9c50,'iron')
   for(const h of [.523,1.994])for(const s of [-1,1])oval(X,h,s*.074,.028,.028,.014,0xe5b967,'iron')
   if(g===stops50[4])block(px,pz,.089,y+foot,y+2.49)
  }
  box(0,2.26,0,1.84,.22,.227,g.color)
  for(const s of [-1,1]){
   box(s*.466,2.51,0,1.11,.112,.658,0x314a45,'iron',0,0,-s*.331)
   box(s*.561,1.986,0,.094,.58,.111,0x57311a,'oak',0,0,-s*.709)
   rod([s*.99,2.39,-.34],[s*.99,2.39,.34],.046,0xc08b4b)
   for(const k of [-.25,-.1,.1,.25])rod([0,2.714,k],[s*.986,2.377,k],.024,0x607066)
  }
  oval(0,2.31,0,.272,.271,.17,g.color,'clay')
  for(const s of [-1,1]){
   ring(0,2.31,s*.119,.197,.03,0xffcf78)
   if(g===stops50[4])for(let k=-1;k<=1;k++){
    const a=k*.57
    oval(.085*Math.sin(a),2.275+.03*Math.cos(a),s*.168,.018,.091,.009,0xffeda2,'clay',0,0,-a)
   }
  }
  bake()
  const beacon=new T.Group()
  const mat=new T.MeshBasicMaterial({color:0xffdc75,transparent:true,depthWrite:false})
  for(const side of [-1,1]){
   const ring=new T.Mesh(hoop,mat)
   ring.position.z=.2*side;beacon.add(ring)
  }
  beacon.position.y=2.31;beacon.visible=false;leaf.add(beacon)
  signals.push({beacon,mat,leaf})
 }
 scene.add(group)
 const linked=new Set()
 let index=0,preview=null,outside=false
 function load(list){
  linked.clear()
  if(Array.isArray(list))for(const i of list)if(Number.isInteger(i)&&stops50[i])linked.add(i)
  index=0;outside=false;preview=null
 }
 function nearby(p){
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))return -1
  return stops50.findIndex(g=>Math.hypot(p.x-g.x,p.z-g.z)<13.5&&Math.abs(p.y-height(g.x,g.z))<3)
 }
 function check(s,moving){
  if(!linked.has(index))return '尚未連接　·　徒步到'+stops50[index].label+'彩門旁按 E'
  if(moving||s.mode!=='land'||s.profile!=='top'||Math.abs(s.v)>.05||Math.abs(s.vy||0)>.05)return '請先取消尋路，讓大堡在陸地停穩'
  const dest=landing(stops50[index],support,collision)
  if(!dest||Math.hypot(dest.x-s.x,dest.z-s.z)<11)return '門外空間不足　·　請改選其他出口'
  return dest
 }
 function draw(eye,t,still){
  const glow=still?.75:.5+.5*Math.sin(t*3.6)
  for(const [i,{leaf,beacon,mat}] of signals.entries()){
   const d=eye?leaf.position.distanceTo(eye):Infinity
   beacon.visible=!linked.has(i)&&d<52
   if(!beacon.visible)continue
   mat.opacity=(.46+.54*glow)*Math.min(1,(52-d)/12)
   beacon.scale.set(.96+.24*glow,.96+.24*glow,1)
  }
 }
 return {load,nearby,draw,save:()=>[...linked],get outside(){return outside},get preview(){return preview},
  get index(){return index},get label(){return stops50[index].label},has:i=>linked.has(i),
  link(i){if(Number.isInteger(i)&&stops50[i])linked.add(i)},cycle(){index=(index+1)%(linked.has(4)?5:4);return index},
  cancel(){preview=null},peek(s,moving){
   const dest=check(s,moving)
   if(typeof dest==='string')return dest
   preview=dest;return ''
  },cross(helm,s,moving){
   if(!preview||outside)return '請先看門外'
   const dest=check(s,moving)
   if(typeof dest==='string'){preview=null;return dest}
   if(!helm.crossDoor(dest)){preview=null;return '出口暫時無法通行'}
   outside=true;preview=null;return ''
  },back(helm){
   if(!outside||!helm.backThroughDoor())return false
   outside=false;return true
  },read:()=>({index,links:[...linked],peek:!!preview,outside})}
}
