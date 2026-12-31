import {resetStones,stoneAt} from './src/stone-contact.mjs.js'
import {resetUpperCity,upperCityFloor,upperCityHit} from './sky-support52.mjs.js'
import {sculptRim} from './art/north52-range.mjs.js'
import {buildSeafront,quayHeight,upperWalk} from './art/harbour-edge.mjs.js'
import {onFlume} from './art/beni-plan.mjs.js'
import {walkPaddy52} from './art/paddy52-survey.mjs.js'
import {westFoot,westTread,towerRail,baySteps} from './west52-ground.mjs.js'
import {bakeryFloor,stairwell,seaSteps} from './koriko-house.mjs.js'
import {openOreCut} from './ore-line96.mjs.js'
import {shelf as mountainShelf,mine as ore,stairY,ridgeDecks,rackStair} from './ore-topology.mjs.js'
import {raiseDowns} from './art/folds.mjs.js'
import {eastShelf} from './east-seabed.mjs.js'
import {coastRange,millPond,marsh} from "./watershed.mjs.js"
import {millDelta} from './dune/mill-river.mjs.js'
import {duneFloor,rockHit,spring,streamReach} from './dune/basin.mjs.js'
import {shapeGrove,treeLimit} from './landings.mjs.js'
import {soundCoast,setDecks,board} from './inlets.mjs.js'
import {uplift} from './relief.mjs.js'
import {inundate,wetLevel,tideWeight} from './art/basins.mjs.js'
import {grade} from './landscape.mjs.js'
import {farmBenches} from './art/window-bench109.mjs.js'
import {coastStep} from './art/coast-bench109.mjs.js'
import {sill77,sillContact77} from './art/sill77.mjs.js'
import {formCape,inCape,capeY} from './cape.mjs.js'
// Atlas 03 coordinates: +X east, +Z south, Y metres above sea.
// D8 legacy layer hooks only. The new shaft and tunnel use top terrain and solid roof contact.
export const SHAFT={rim:-1000},DATUM={foundation:-300},BERTHS=[],undergroundOpen=()=>false;
export let lakes=[],data;const solids=new Map();
export function init(field,ponds){data=field.slice();grade(data);uplift(data);raiseDowns(data);soundCoast(data);shapeGrove(data);duneFloor(data);coastRange(data);sculptRim(data);openOreCut(data);eastShelf(data);marsh.y=0;lakes=[...ponds,millPond,marsh];inundate(data,[...ponds,millPond,millDelta]);solids.clear();parcels.clear();resetStones();resetUpperCity();formCape(atlasHeight);setDecks(height);buildSeafront(height)}
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function height(x,z){return inCape(x,z)?capeY(x,z):atlasHeight(x,z)}
export function atlasHeight(x,z){
 x=clamp(x/8,0,1399.9999);z=clamp(z/8,0,974.9999);
 const i=x|0,j=z|0,n=j*1401+i,u=x-i,v=z-j;
 return .1*(u+v<=1?data[n]*(1-u-v)+data[n+1]*u+data[n+1401]*v:data[n+1402]*(u+v-1)+data[n+1]*(1-v)+data[n+1401]*(1-u))
}
export function waterY(x,z){
 if(streamReach(x,z)&&height(x,z)<spring)return spring
 const level=wetLevel(x,z)
 return level|| (marsh.y>0?marsh.y*tideWeight(x,z):0)
}
export const skyX=1240,skyZ=2700,skyBase=1078;
// Only these four decks are solid across their whole width. The three
// higher contours belong to the map and cannot fill the open galleries.
export const tiers=[[820,810],[680,889],[575,974],[471,1060]];
export const skyBands=[...tiers,[417,1154],[325,1217],[240,1272]];
export function deck(r){for(let i=tiers.length-1;i>=0;i--)if(r<=tiers[i][0])return tiers[i][1];return null}
export const base=r=>r<501?Math.min(689,810-Math.sqrt(501*501-r*r)):r<780?689+(r-501)*.22:750+(r-780)*.75;
export function surfaceAt(x,z){
 if(x<0||z<0||x>11200||z>7800)return null;
 const y=height(x,z),w=waterY(x,z);
 return {y,water:y<w?w:null,kind:y<w?'sea':'ground'}
}
export function support(x,z,y=0,layer='top'){
 const d=Math.hypot(x-skyX,z-skyZ);
 if(d<447&&y>=skyBase-.12){
  const floor=upperCityFloor(x-skyX,z-skyZ,y-skyBase,layer)
  // The drive probe is 5.8 m above the previous support. At an open
  // edge it must not fall back to the solid disk a hundred metres below.
  if(layer==='sky-drive'&&(floor===null||y-skyBase-floor>6.32))return null
  if(floor!==null)return {kind:'sky-stone',water:null,y:floor+skyBase}
 }
 if(d<=820&&y>=deck(d)-.12)return {kind:'sky-stone',water:null,y:deck(d)};
 if(layer.includes('sky'))return null;
 if(x>3599&&x<3619&&z>4647&&z<4660){
  const u=(x-3609)/.711-31,w=(z-4654)/.835-56
  if(u>=-43&&u<=-19&&w>=-63&&w<=-50.73){
   let foot=.103*Math.min(1,(-50.73-w)*1.65,(u+43)*2,(-19-u)*1.76)
   if(w<=-59.91&&w>=-62.52&&u>=-32&&u<=-26)foot=.11+3.37*(u+32)/6
   if(u>=-26&&w<=-52&&(w<-59.88||y>116.1))foot=3.472
   return {kind:'ground',water:null,y:114+foot}
  }
 }
 if(z>4620&&z<4745&&x>=4824&&x<=5456){
  const edge=upperWalk(x,z,height)??quayHeight(x,z)
  if(edge!==null&&edge>0&&edge>height(x,z))return {kind:'ground',water:null,y:edge}
 }
 const deckHeight=board(x,z)
 if(deckHeight!==null)return {kind:'ground',water:null,y:deckHeight}
 return surfaceAt(x,z)
}
export function walkSupport(x,z,y=0,layer='top'){
 if(layer==='top'){
  if(x>3613&&x<3617&&z>4653&&z<4656){
   const b=farmBenches[+(y>116.1)],level=b.floor(x-3640,z-4710)
   if(level>b.base)return {kind:'ground',water:null,y:114+level,surface:'wood'}
  }
  if(x>3926&&x<3966||x>6080&&x<6104){
   const level=coastStep(x,z)
   if(level!==null)return {kind:'ground',water:null,y:level,surface:'wood'}
  }
  if(x>8254&&x<8257&&z>4181&&z<4183){
   const shelf=sill77(x-8254,z-4180)
   if(shelf!==null)return {kind:'ground',water:null,y:shelf}
  }
  if(x>2956&&x<3004&&z>5633&&z<5692){
   const y0=onFlume(x,z,height)
   if(y0!==null)return {kind:'ground',water:null,y:y0}
  }
  if(x>=3626.89&&x<=3653.11&&z>=4679&&z<=4740){
   const y0=walkPaddy52(x,z)
   if(y0!==null)return {kind:'ground',water:null,y:y0}
  }
  const west=westFoot(x,z,y)
  if(west!==null)return {kind:'ground',water:null,y:west}
  const h=mountainShelf(x,z,y)
  if(h!==null)return {kind:'ground',water:null,y:h}
 }
 if(x>=5151.5&&x<5164.5&&z>4517.5&&z<4528.5&&layer==='top'){
  const floor=bakeryFloor(x-5140,z-4510,y)
  if(floor)return floor
 }
 return support(x,z,y,layer)
}
// Render-time foot contacts can sample a stone without turning a vehicle
// berth, a doorway or a route planner's ground plane into a rock surface.
export function bootSupport(x,z,y=0,layer='top'){
 const floor=walkSupport(x,z,y,layer)
 if(layer!=='top'||!floor||floor.water!==null||floor.kind!=='ground')return floor
 const top=stoneAt(x,z,floor.y,0)?.soleAt(x,z)
 return Number.isFinite(top)&&top>floor.y?{...floor,y:top}:floor
}
export const underneath=support;
const measuredRocks=new WeakSet()
export function block(x,z,r,b,t,stone=null){
 if(!(r>0&&b<t&&Number.isFinite(x+z+r+b+t)))return;
 const o={x,z,r,b,t}
 if(stone?.terrainContact)measuredRocks.add(o)
 for(let i=(x-r)/64|0;i<=(x+r)/64;i++)for(let j=(z-r)/64|0;j<=(z+r)/64;j++){
  const k=i*256+j;if(!solids.has(k))solids.set(k,[]);solids.get(k).push(o)
 }
}
// The terrain under a moving actor must not include its own live capsule.
// Actor pairs and player avoidance are tested separately by the local group.
const landscapeProbe=Object.freeze({})
export function landscapeCollision(x,y,z,r=.3,h=11.7){
 return collision(x,y,z,r,h,landscapeProbe)
}
export function collision(x,y,z,r=.3,h=11.7,probe=null){
 if(rockHit(x,y,z,r,h))return true
 if(x>7520&&x<7700&&z>2020&&z<2220&&towerRail(x,y,z,r,h))return true
 // Only solid vehicle envelopes count. A 5 m vegetation placement query
 // or camera ray must never remove the trees it is testing.
 if((r>=9&&h>=10||r>=4.6&&r<5&&h>=7.4)&&y>=164&&y<treeLimit(x,z,r<5))return true
 // The stair mesh has measured 30.8 cm treads. A sideways probe at the
 // front edge can overlap the previous riser, even with both soles safe.
 // Keep the regular rise/clearance tests; supply the true landing depth.
 if(probe?.foot&&(x>2049&&x<2131||x>7595&&x<7627)){
  const step=westTread(x,y,z)
  if(step)probe.stone=step
 }
 // An oblique descent can leave one heel on the last 159 mm riser
 // while the other sole is on the surveyed return landing. Keep the
 // same tread classification for one stride on the actual deck only.
 if(probe?.foot&&x>ore.x+13&&x<ore.x+24&&z>=ore.z+ore.start-ore.stride&&z<=ore.z+ore.end+ore.stride){
  const a=x-ore.x,b=z-ore.z
  const groundApron=b<ore.start&&Math.abs(a-ore.columns[0])<=1.42
  const tread=groundApron?ore.y:stairY(a,b)
  if(tread!=null&&Math.abs(y-tread)<.023)probe.stone={id:'ore-stairs',rise:0,width:2.84,depth:ore.stride}
 }
 // Oblique steps on the three viewing treads and the cable stairs.
 if(probe?.foot&&((x>=2969&&x<2973.4)||(x>=2827&&x<2847.5))&&z>2620&&z<2631){
  const summit=x>2960,d=ridgeDecks[0]
  const tread=mountainShelf(x,z,y)
  if(tread!=null&&Math.abs(y-tread)<.023)probe.stone=summit?
   {id:'ore-lookout',rise:0,width:d.z1-d.z0,depth:(d.x1-d.x0)/Math.ceil((d.x1-d.x0)/.388)}:
   {id:'ore-rack',rise:0,width:rackStair.width,depth:rackStair.step}
 }
 if(probe?.foot&&x>3613&&x<3617&&z>4652&&z<4656){
  const step=farmBenches[+(y>116.1)].contact(x-3640,y-114,z-4710)
  if(step)probe.stone=step
 }
 if(probe?.foot&&(x>3926&&x<3966||x>6080&&x<6104))coastStep(x,z,probe,y)
 if(probe?.foot&&x>8254&&x<8257&&z>4181&&z<4183){
  const step=sillContact77(x-8254,y,z-4180)
  if(step)probe.stone=step
 }
 // Keep the first landing underfoot when descending obliquely: the rear
 // corner of the shoe can still lie on the 20 cm stone lip behind it.
 if(probe?.foot&&x>8261.327&&x<8265.947+.308&&Math.abs(z-4179.06)<.96){
  if(x<8265.947||Math.abs(y-capeY(x,z))<.002)
   probe.stone={id:'cape-tread',rise:0,width:2.16,depth:.308}
 }
 if(probe?.foot&&(x>5152&&x<5158&&z>4525&&z<4529||x>2051&&x<2055&&z>4658&&z<4663)){
  const step=x>5000?seaSteps.contact(x-5140,y,z-4510):baySteps.contact(x-2160,y,z-4680)
  if(step)probe.stone=step
 }
 if(probe?.foot&&x>5162&&x<5164.28&&y>18.13&&y<21.65&&stairwell(x-5140,z-4510)){
  probe.stone={id:'bakery-tread',rise:0,width:1.95,depth:.27}
 }
 for(let i=(x-r)/32|0;i<=((x+r)/32|0);i++)for(let j=(z-r)/32|0;j<=((z+r)/32|0);j++){
  const cell=parcels.get(i*512+j)
  if(cell)for(const o of cell){
   if(y+h<=o.b||y>=o.t)continue
   const dx=x-o.x,dz=z-o.z
   const u=Math.max(0,Math.abs(dx*o.c+dz*o.s)-o.w),v=Math.max(0,Math.abs(dz*o.c-dx*o.s)-o.d)
   if(u*u+v*v<r*r){
    if(o.rail&&probe?.foot&&probe.walkRocks)probe.rail=o
    return true
   }
  }
 }
 if(r>=4.45&&y<12&&y+h>0&&board(x,z)!==null)return true
 if(liveContact&&probe!==landscapeProbe&&liveContact(x,y,z,r,h))return true
 if(x<r||z<r||x>11200-r||z>7800-r)return true;
 const d=Math.max(0,Math.hypot(x-skyX,z-skyZ)-r);
 if(d<820 && y+h>base(d)&&y<deck(d)-.12)return true;
 if(d<447&&y+h>1060&&upperCityHit(x-skyX,y-skyBase,z-skyZ,r,h,probe?.foot))return true
 const walking=probe?.foot&&probe.walkRocks&&!probe.stone&&r<=.301
 if(walking)probe.stone=stoneAt(x,z,y,r)
 for(let i=(x-r)/64|0;i<=(x+r)/64;i++)for(let j=(z-r)/64|0;j<=(z+r)/64;j++){
  const cell=solids.get(i*256+j);if(cell)for(const o of cell)if(y+h>o.b&&y<o.t&&(o.x-x)**2+(o.z-z)**2<(r+o.r)**2&&!(walking&&measuredRocks.has(o)))return true
 }
 return false
}
// Rectangular footprints keep narrow streets and the walk-in shop traversable.
const parcels=new Map()
export function parcel(x,z,w,d,b,t,angle=0,rail=false){
 const c=Math.cos(angle),s=Math.sin(angle),r=Math.hypot(w,d)*.5
 const o={x,z,w:w/2,d:d/2,b,t,c,s}
 if(rail)o.rail=true
 for(let i=(x-r)/32|0;i<=((x+r)/32|0);i++)for(let j=(z-r)/32|0;j<=((z+r)/32|0);j++){
  const key=i*512+j
  if(!parcels.has(key))parcels.set(key,[])
  parcels.get(key).push(o)
 }
}
// A copy of static silhouettes near the traveler's boots. The navigation
// instrument reads them once per tile and cannot change collision records.
export function chartObjects(x,z,r,high=false){
 const footprints=[],marks=new Set()
 const bins=(set,unit,stride)=>{
  for(let i=Math.floor((x-r)/unit);i<=Math.floor((x+r)/unit);i++)
  for(let j=Math.floor((z-r)/unit);j<=Math.floor((z+r)/unit);j++){
   const bin=set.get(i*stride+j)
   if(!bin)continue
   for(const o of bin){
    const loose=o.r??o.w+o.d
    if(Math.abs(o.x-x)>r+loose||Math.abs(o.z-z)>r+loose||o.t-o.b<.66)continue
    if(high?o.t<800:o.b>710)continue
    if(marks.has(o))continue
    marks.add(o)
    const plane=high?deck(Math.hypot(o.x-skyX,o.z-skyZ)):height(o.x,o.z)
    if(plane==null||o.b>plane+3.4||o.t<plane+.75||(o.r!==undefined&&o.r<.25))continue
    footprints.push({...o})
   }
  }
 }
 bins(parcels,32,512);bins(solids,64,256)
 return footprints
}
// Maximum registered static roof under a local swept footprint. Flight
// still samples terrain, rendered roof details and moving vehicles separately.
// In particular a decorative canopy must not become support for a walker.
export function registeredRoof(x,z,r=.85){
 let h=-Infinity
 for(let i=(x-r)/32|0;i<=((x+r)/32|0);i++)for(let j=(z-r)/32|0;j<=((z+r)/32|0);j++){
  const list=parcels.get(i*512+j)
  if(!list)continue
  for(const o of list){
   if(o.t<=h)continue
   const a=x-o.x,b=z-o.z
   const u=Math.max(Math.abs(a*o.c+b*o.s)-o.w,0),v=Math.max(Math.abs(b*o.c-a*o.s)-o.d,0)
   if(u*u+v*v<r*r)h=o.t
  }
 }
 for(let i=(x-r)/64|0;i<=((x+r)/64|0);i++)for(let j=(z-r)/64|0;j<=((z+r)/64|0);j++){
  const list=solids.get(i*256+j)
  if(list)for(const o of list)if(o.t>h&&(o.x-x)**2+(o.z-z)**2<(o.r+r)**2)h=o.t
 }
 return h
}
let liveContact=null
export function movingBody(fn){liveContact=fn}
