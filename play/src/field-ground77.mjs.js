// Sound-only material probes. Walkable decks deliberately report "ground"
// to physics. Consult the very same deck surveys at contact time, then use
// the local biome for undifferentiated terrain. Never write a world sample.
import {walkSupport,waterY} from '../atlas.mjs.js'
import {pins} from '../routes.mjs.js'
import {board} from '../inlets.mjs.js'
import {westFoot,westTread} from '../west52-ground.mjs.js'
import {stairY,westSlope} from '../ore-topology.mjs.js'
import {stairwell,insideBakery} from '../koriko-house.mjs.js'
import {walkPaddy52} from '../art/paddy52-survey.mjs.js'
import {stair} from '../cabin-plan.mjs.js'
const {abs,hypot}=Math
export const surfaces=['earth','grass','leaves','gravel','stone','sand','snow','wood','stairs','metal','mud','water']
const explicit=new Map([
 ['ground',null],['soil','earth'],['sea','water'],['wet-earth','mud'],['laputa-meadow','grass'],
 ['quay-entry','wood'],['port-pier','wood'],['boardwalk','wood'],['bridge','wood'],['planks','wood'],
 ['sky-stone','stone'],['cape-rock','stone'],['rock','stone'],['white-sand','sand'],['cove-sand','sand'],
 ...surfaces.map(s=>[s,s])
])
// street.local intentionally covers only three pedestrian districts. Its
// undefined result elsewhere must not make the beach, pass and white well
// sound identical. Ignore pins on a different vertical layer.
export function district(p,site){
 if(Number.isInteger(site)&&site>=0&&site<pins.length)return site
 let id=-1,best=1
 for(let i=0;i<pins.length;i++){
  const [,x,z,y]=pins[i]
  const reach=i===9?850:i===22||i===7?405:i===13||i===23?361:258
  const dx=p.x-x,dz=p.z-z
  if(abs(dx)>reach||abs(dz)>reach||abs(p.y-y)>175)continue
  const d=(dx*dx+dz*dz)/(reach*reach)
  if(d<best){id=i;best=d}
 }
 return id
}
function world(o,p,q,level){
 const {x,z,y}=p,id=district(p,o.site)
 // 'footContact' can be 0. An obstacle is not proof of a planted boot.
 if(o.rock!=null&&o.rock!==false)return 'stone'
 if(q?.water!=null&&y<=q.water+.025)return 'water'
 const material=explicit.get(q?.surface)||explicit.get(q?.material)||explicit.get(q?.kind)
 if(material&&material!=='water')return material
 if(o.shaft)return 'sand'
 if(stairwell(x-5140,z-4510)&&y>17.7&&y<22.38)return 'stairs'
 if(insideBakery(x-5140,z-4510)&&y>17.7&&y<22.38)return 'wood'
 // The roof covers both the wooden manor steps and the stone tower.
 if(westTread(x,y,z)?.id==='manor-stairs')return 'stairs'
 if(x>7500&&westFoot(x,z,y)!=null)return 'stone'
 if(o.eaves)return 'wood'
 if(board(x,z)!=null||x>3599&&x<3619&&z>4647&&z<4660)return 'wood'
 if(walkPaddy52(x,z)===114.1915)return 'wood'
 if(westFoot(x,z,y)!=null)return 'wood'
 if(abs(x-3190)<76&&abs(z-2420)<80&&stairY(x-3190,z-2420)!=null)return 'metal'
 if(abs(x-2820)<100&&abs(z-2640)<50&&westSlope(x-2820,z-2640)!=null)return 'wood'
 if(o.profile==='sky'||id===9)return 'stone'
 if(id===10||y>485)return 'snow'
 if(id===23||id===13&&y<126)return 'sand'
 if(y-level<.36&&y>=level-.1)return 'mud'
 if((id===5||id===6||id===12||id===19)&&y<5.45)return 'sand'
 if(id===4&&z>4620&&z<4652&&abs(x-5140)<8&&y<4)return 'wood'
 if(id===5||id===11||id===15||id===4||id===17||id===2)return 'stone'
 if(id===7||id===22||hypot(x-5890,z-2498)<344)return 'leaves'
 if(id===20||id===13||id===8||id===18||y>320)return 'gravel'
 if(id===3&&abs(x-3640)<5&&abs(z-4710)<77)return 'earth'
 if(id===0||id===1||id===3||id===14||id===16||id===6)return 'grass'
 return 'earth'
}
export function footMaterial(o,p=o.p){
 if(o.cabin){
  const name=p.zone||''
  // Both stair runs have a linen runner on oak. Only the lower room
  // itself has an iron floor. Its landing extends past the zone label.
  if(name==='機房梯'||name==='閣樓梯')
   return p.z<stair.start||p.z>=stair.end?'wood':'stairs'
  if(name==='機械間'&&!(p.x<=-(stair.x-stair.width/2)&&p.z>=stair.end))return 'metal'
  return 'wood'
 }
 if(o.room){
  const name=o.view?.name||''
  if(o.room==='sky')return /花園|花庭|花圃|垂根/.test(name)?'grass':/懸橋/.test(name)?'wood':'stone'
  if(o.room==='bath'&&/外梯|鍋爐/.test(name)&&o.view.x>=20.75&&o.view.z<=2.31)return 'wood'
  if(o.room==='bath')return /鍋爐/.test(name)?'metal':/外梯/.test(name)?'stairs':
   /石灘/.test(name)?'gravel':/街/.test(name)?'stone':/草坡/.test(name)?'grass':'wood'
  return 'stone'
 }
 return world(o,p,walkSupport(p.x,p.z,p.y+.32,o.profile),waterY(p.x,p.z))
}
// Reuse the existing five full-scale resonances. A mini or a landing uses
// the packed two-material bank, so map after resolving the physical sole.
export function hullMaterial(state,foot,support,otherwise=null){
 const correct=foot?.planted&&Number.isFinite(foot.x+foot.z)&&hypot(foot.x-state.x,foot.z-state.z)<28
 const x=correct?foot.x:state.x,z=correct?foot.z:state.z
 const q=support?.(x,z,state.y+5.8,state.profile)
 if(!q)return 'grass'
 const m=world({profile:state.profile},{x,z,y:q.y},q,waterY(x,z))
 if(m==='stairs')return 'wood'
 if(m==='metal'||m==='gravel')return 'stone'
 if(m==='water')return 'mud'
 if(m==='wood'||m==='stone'||m==='sand'||m==='mud')return m
 return otherwise?otherwise(state,foot,()=>q):'grass'
}
