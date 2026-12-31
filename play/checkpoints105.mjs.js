// One dirty bit per journey. Observe a station by identity (including the small
// stops inside a pin). Arrival, journal and manual triggers share the same slot.
// Never clear requests made *during* an asynchronous native or Web Locks write.
export function checkpoints105(){
 let place,progress,last,pending,retry,attempts
 function reset(station,stamp){
  place=station;progress=stamp;last=null;pending=false;retry=attempts=0
 }
 function observe(station,stamp){
  if(station&&station!==place||stamp!==progress)pending=true
  place=station;progress=stamp
 }
 function begin(q,automatic,stamp,filmRevision=0){
  // Time passes continuously. It is stored but cannot by itself rotate the
  // backup, nor should minor settling of the castle cause duplicate writes.
  const pose=p=>p&&[p.x,p.y,p.z,p.yaw].map(x=>Math.round(x*100))
  const identity=JSON.stringify([stamp,q.mode,q.profile,pose(q),pose(q.walk),q.walk?.ridge,q.visit,q.marked,q.aim,q.southGate,filmRevision])
  pending=false;progress=stamp
  return automatic&&identity===last?null:identity
 }
 function finish(identity,ok,now,conflict){
  if(ok){last=identity;attempts=retry=0;return}
  pending=true
  // A competing window owns this slot now. Never keep retrying over it.
  // For transient failures allow two delayed retries, then a manual retry.
  retry=conflict?Infinity:now+([2,10][attempts++]??Infinity)
 }
 return {reset,observe,begin,finish,request(){pending=true},get dirty(){return pending},
  ready:now=>pending&&now>=retry}
}
