// Seat the supplied six-arm figure at the actual raised counter and keep
// the old drawer, weighing pans, seat pad, and gallery walking limits.
import {stokingPost,seatShift,counterScale} from './pressure-stand.mjs.js'
import {createModel} from '../assets/actors/kamaji-desk-v4/model.mjs.js';

export function bathOperator(T,room){
 const socket=room.sockets.operator,pivot=new T.Group(),probe=new T.Vector3();
 pivot.name='鍋爐爺爺 • 六臂操作員';pivot.position.fromArray(socket.position);
 pivot.rotation.y=Math.atan2(socket.facing[0],socket.facing[2]);pivot.scale.setScalar(counterScale);pivot.position.z+=seatShift;
 pivot.visible=false;room.group.add(pivot);
 let actor=null,rig=null,stamp=0,last=-1,lastDesk=-1,lastFeed=-1
 function update(t,p,effects={}){
  const f=p.foot;
  if(!f){pivot.visible=false;return;}
  probe.set(f.x,f.y,f.z);room.group.worldToLocal(probe);
  const visitor=probe.y<pivot.position.y+.5&&Math.abs(probe.y-pivot.position.y)<2.9
   &&probe.distanceToSquared(pivot.position)<14**2;
  pivot.visible=visitor;if(!visitor)return;
  if(!actor){
   actor=createModel(T);
   for(const o of actor.stage.children)o.visible=/^(石臼|木杵)$/.test(o.name);
   actor.group.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
   pivot.add(actor.group);stamp=t;rig=stokingPost(T,pivot,actor)
   // The surrounding desk uses baked fixture light; a newly added physical
   // actor would otherwise be black against that already-lit room. One
   // short-range practical from the existing overhead lamp gives warm skin,
   // moving sleeves and the tool the same light without lifting the hall.
   const lamp=new T.PointLight(0xffd4a7,14.37,4.369,2.057);
   lamp.name='鍋爐工作檯暖燈';lamp.position.set(-1.03,2.94,2.25);pivot.add(lamp);
  }
  const tick=Math.floor((t-stamp)*24);
  const desk=effects.desk||0,feed=effects.feed||0
  if(tick===last&&desk===lastDesk&&feed===lastFeed)return
  last=tick;lastDesk=desk;lastFeed=feed
  rig.apply((t-stamp)%actor.TIME,desk,feed)
 }
 function release(){
  pivot.removeFromParent();
  const resources=new Set();
  pivot.traverse(o=>{if(o.isMesh){resources.add(o.geometry);for(const m of [].concat(o.material))resources.add(m)}});
  for(const o of resources)o.dispose();pivot.clear();actor=null;rig=null;
 }
 return {pivot,update,release,get rig(){return rig},get actor(){return actor}};
}
