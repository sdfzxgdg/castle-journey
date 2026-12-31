// Adapter for main-world first-person camera. No authority to move the parked
// hull, change world level, or decide whether the player can stand outside.
import {stairScore} from './rig/child-stride77.mjs.js'
import {eyeLocal,track} from './rig/profile.mjs.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Shared, side-effect-free approach validation. Native boarding still runs
// these checks again when the player actually commits to the crossing.
export function bowApproach(down,start,landing,validFloor){
  const floor=validFloor(landing.x,landing.z);
  if(!Number.isFinite(floor)||Math.abs(landing.y-floor)>.08)return null;
  const approach=down?0:start.distanceTo(landing);
  if(!down&&(approach>.74||!Number.isFinite(validFloor(start.x,start.z))))return null;
  // Use a supported apron when joining the ladder from a nearby position.
  if(approach){
    for(let i=0;i<=16;i++){const p=start.clone().lerp(landing,i/16);
      const y=validFloor(p.x,p.z);
      if(!Number.isFinite(y)||Math.abs(y-p.y)>.09)return null;
    }
  }
  return approach;
}
export function bowTrip(T,body,route,{down,person,validFloor,graded=false}){
  if(typeof validFloor!=='function'||!route)return null;
  const ground=track(route,T,body),length=ground.length;
  const entry=ground.world(0),landing=ground.world(length);
  const start=person?.clone()??landing.clone();
  const approach=bowApproach(down,start,landing,validFloor);
  if(approach===null)return null;
  const stamp=body.matrixWorld.clone();let distance=0;
  const total=approach+length;
  let elapsed=0,beat=0
  const lip=route.nodes[2],tip=route.nodes.at(-1);
  const sill=ground.out+lip.z-route.nodes[0].z;
  // Bind contacts to real slide sections rather than a uniform incline.
  const treadDistances=route.nodes.slice(3).map((_,i)=>ground.out+ground.dist[(i+3)*64]);
  const from=down?entry:landing,to=down?landing:entry;
  const yaw=Math.atan2(to.x-from.x,to.z-from.z);
  const score=stairScore(ground,sill,treadDistances,down,approach,start,yaw);
  return {yaw,down,end:to.clone(),length:total,advance(dt=0){
    body.updateWorldMatrix(true,false);
    if(!stamp.equals(body.matrixWorld))throw Error('moving hull while Sophie is on the physical ladder');
    const previous=distance;
    const delta=clamp(Number.isFinite(dt)?dt:0,0,.1);
    elapsed+=delta;
    const stride=score.read(elapsed);
    distance=stride.distance;
    let feet,cam;
    if(distance<approach){
      feet=start.clone().lerp(landing,distance/approach);
      cam=feet.clone();cam.y+=1.585;
    }else{
      const s=down?distance:total-distance;
      const local=ground.local(s);
      feet=body.localToWorld(local.clone());
      // Soles follow each rise exactly, but the head travels across them
      // without a horizontal stop-and-start at every riser.
      if(down&&s>sill)local.z=lip.z+(tip.z-lip.z)*((s-sill)/(length-sill));
      local.y=eyeLocal(local.z);
      cam=body.localToWorld(local);
      const u=clamp((s-(length-.36))/.36,0,1),ease=u*u*(3-2*u);
      cam.y+=(landing.y+1.585-cam.y)*ease;
      if(graded){
       // The model-up eye also has lateral displacement on this bank.
       // Transition to the real world-upright walking eye before the
       // handoff instead of jumping sideways as the outside mode starts.
       const edge=clamp((s-(length-.90))/.90,0,1),blend=edge*edge*(3-2*edge);
       cam.x+=(feet.x-cam.x)*blend;cam.z+=(feet.z-cam.z)*blend;
      }
    }
    const prior=beat;beat=stride.beat;
    feet=stride.center;
    const steps=beat,phase=stride.phase;
    return {x:feet.x,y:feet.y,z:feet.z,eyeY:cam.y,eyeX:cam.x,eyeZ:cam.z,gangway:true,descending:down,
      vx:0,vz:0,speed:distance===previous?0:(distance-previous)/delta,boots:stride.boots,stride,stepPhase:phase,climbPhase:phase,
      progress:distance/total,stepIndex:Math.floor(steps),
      footfall:Math.floor(steps)>Math.floor(prior),done:distance>=total};
  }};
}
