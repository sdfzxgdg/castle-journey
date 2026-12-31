// Surface, never destination, decides whether the original hull can settle.
// All distances are metres. This module knows neither checkpoints nor routes.
import {SHAFT,undergroundOpen} from '../atlas.mjs.js';
import {CAVERN,cavernRoofAt,cavernSides} from './cavern-profile.mjs.js';

const body=9.65;
const directions=Array.from({length:8},(_,k)=>[Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)]);
const profileOf=q=>q.kind==='sky-stone'?'sky':q.kind==='white-sand'?'cave':'top';
const effective=q=>Math.max(q.y,q.water??q.y);
const wet=q=>Number.isFinite(q.water)&&q.water>q.y;
const valid=q=>!!q&&Number.isFinite(q.y)&&!!q.kind&&(q.water===null||Number.isFinite(q.water));
const notice={
 missing:['下方沒有地面或水面，仍可自由飛行。','下に地面や水面がありません。そのまま飛行できます。'],
 deck:['這裡沒有足夠的實體支撐，請移到較寬的露天平台。','足場が足りません。広い屋外の台へ移動してください。'],
 slope:['坡面太陡或凹凸過大，請往平緩處移動。','斜面が急か、段差が大きすぎます。平らな場所へ移動してください。'],
 verge:['四腳無法穩穩落地，請遠離崖邊或岸邊。','足場が不安定です。崖や岸の縁から離れてください。'],
 obstacle:['下方有障礙，請避開樹冠、屋頂或岩壁。','降下経路に障害物があります。木や屋根、岩壁を避けてください。'],
 shaft:['堡身會碰到井壁，請對準井口中央再下降。','井戸の壁に当たります。開口部の中央に合わせてください。'],
 timber:['翼面前有樹枝，請朝開闊處移動，再起降。','翼の先に木の枝があります。開けた方へ操縦してから離着陸してください。'],
 shift:['落點已改變，已恢復飛行。請移到空曠處再降落。','着陸地点が変わりました。飛行を再開します。広い場所へ移動してください。'],
 park:['先在陸地停穩，再放下梯子。','陸地に停まってから、はしごを下ろしてください。'],
 ladder:['梯前太斜或有障礙。請轉個方向，讓梯子落在平地。','はしごの先に段差か障害物があります。平らな方向に向き直してください。'],
 ladderRange:['前方高低差超出梯程。把梯子朝向平地，或退回開闊處再放梯。','高低差ではしごが届きません。平地へ向き直すか、開けた場所へ戻ってください。'],
 ladderSlope:['梯腳兩側高低不平。轉向較平坦的地面再放梯。','はしごの両脚を支える平地へ向き直してください。'],
 ladderBlock:['梯子前方被擋住了。退開障礙，再放梯。','はしごの前に障害物があります。離れてから下ろしてください。'],
 ladderFoot:['梯腳前沒有安全落點。先轉向開闊平地。','はしごの先に安全な足場がありません。広い平地に向き直してください。'],
 driveTrees:['樹幹擋住去路。請倒退或繞開樹木。','木の幹で進めません。後退するか、脇を回ってください。'],
 shoreRock:['前方岩岸太陡。請退回海上找緩坡，或直接起飛。','前方の岩岸は急すぎます。沖に戻って緩い斜面を探すか、離陸してください。'],
 shore:['先駛上岸，再放下梯子。','岸に上がってから、はしごを下ろしてください。']
};
export const landingMessage=(reason,lang)=>(notice[reason]??notice.missing)[lang==='ja'?1:0];

// A central contact is enough. A missing outboard contact (a bank, ledge or
// overhanging wing) is NOT an obstacle. For unmeshed height-field terrain,
// distinguish an abrupt raised wall from the local slope the rig can follow.
// A steep bank can run straight through a folded spar even on a
// constant grade. At three metres the original hull can take about
// 1.2 m from its .38 rad tilt and a further metre from its clearance.
// Only a visible dry rise, never the absence of support, is a wall.
export function bankAcross(x,z,y,raw,u,v,onWater=true){
 const mid=raw(x+3*u,z+3*v,y+16,'top');
 const middle=valid(mid)&&profileOf(mid)==='top';
 if(middle&&!wet(mid)&&mid.y-y>2.25){
  if(onWater)return true;
  const seaward=raw(x-3*u,z-3*v,y+16,'top');
  if(valid(seaward)&&wet(seaward))return true;
 }
 const rim=raw(x+6*u,z+6*v,y+16,'top');
 if(!valid(rim)||profileOf(rim)!=='top'||wet(rim)||rim.y<y+2.25)return false;
 return !middle||rim.y-y>2*(mid.y-y)+1.65;
}
function terrainWall(x,z,y,profile,raw,water){
 if(profile!=='top')return false;
 for(const [u,v] of directions)if(bankAcross(x,z,y,raw,u,v,water))return true;
 return false;
}

export function landingProbe({world,raw=world,collide,wantsLanding=()=>true}){
 let cached=null;
 return function probe(x,z,fromY,initial=false){
  const q=world(x,z,fromY+.0001,'landing');
  if(!valid(q)){
   const under=raw(x,z,fromY+.0001,'any');
   return {reason:under&&under.kind!=='sky-stone'?'obstacle':'missing'};
  }
  const y=effective(q),profile=profileOf(q),water=wet(q);
  if(y>fromY+.001||!wantsLanding(x,z,fromY,q))return {reason:'missing'};
  if(!initial&&cached?.x===x&&cached.z===z&&cached.y===y&&cached.high>=fromY&&
     cached.profile===profile&&cached.water===water)return cached.result;
  if(profile==='cave'){
   const throughRoof=x>=CAVERN.covered&&fromY+11.7>=cavernRoofAt(x,z)-.48;
   if(!cavernSides(x,z,body)||throughRoof&&Math.hypot(x-SHAFT.x,z-SHAFT.z)+body+.22>=SHAFT.clear||
      !undergroundOpen(x,y,z,body))return {reason:'shaft'};
  }
  // A sweep, spaced more tightly than the hull height (11.7 m), protects
  // protruding eaves and canopies even when the ground beneath is flat.
  // Only sweep the actual approach: an object above the pilot is not in its path.
  const high=fromY;
  if(collide){
   for(let k=y;k<high;k+=9)if(collide(x,k,z,body))return {reason:'obstacle'};
   if(collide(x,high,z,body))return {reason:'obstacle'};
  }
  if(terrainWall(x,z,y,profile,raw,water))return {reason:'obstacle'};
  const result={y,profile,mode:water?'swim':'land'};
  cached={x,z,y,profile,water,high,result};
  return result;
 };
}
