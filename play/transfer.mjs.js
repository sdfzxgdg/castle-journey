// The drive solver always advances in 1/60 s increments. Only the same
// mechanical job can spend an extra step, never free travel or a new job.
const {min,max,sin,cos,hypot,atan2,PI}=Math
const sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x))
export function gearbox(){
 const seen=new Set()
 let rushing='',current='',elapsed=0
 function job(s,fish){
  if(fish==='assemble')return 'launch'
  if(fish==='unbuild'||fish==='capture')return 'recover'
  return ['join','split'].includes(s.mini)?s.mini:''
 }
 function speedup(){
  if(!current||!seen.has(current))return false
  rushing=rushing?'':current;return true
 }
 function update(s,fish){
  const next=job(s,fish)
  if(current!==next){
   if(current&&({split:s.mini==='mini',join:!s.mini,launch:fish==='sailing',recover:fish==='aboard'})[current])seen.add(current)
   current=next;rushing='';elapsed=0
  }else if(next)elapsed+=1/60
 }
 return {update,speedup,get job(){return current},get quick(){return !!rushing},get repeat(){return seen.has(current)},
  get steps(){return rushing?(current==='split'?2:3):1},get time(){return elapsed},
  reset(){rushing=current='';elapsed=0}}
}
export function stairPlayer(T,avatar){
 const {root,pelvis,body,head,bag,hat,limbs,scarf,eyes}=avatar.rig
 const y=[0,0],z=[0,0]
 function frame(v){
  const q=v.passage,h=v.miniHatch
  if(q)return q
  if(!h?.feet||!['down','up','board-walk'].includes(h.stage))return null
  const [x,y,z]=h.feet,down=h.stage==='down'
  const progress=h.stage==='board-walk'?0:sat(h.clock/(down?2.62:2.73))
  return {x,y,z,progress,descending:down,stepPhase:PI*9*ease(progress),small:true}
 }
 function pose(v,q){
  const a=v.yaw,s=sin(a),c=cos(a),p=q.stepPhase,u=q.descending?q.progress:1-q.progress
  const duck=q.small?1-ease((u-.54)/.42):1-ease((u-.32)/.18)
  const climb=q.small?0:ease((u-.30)/.18)*(1-ease((u-.94)/.06))
  const rhythm=q.stride?.gait??sin(p),stride=q.small?sin(PI*q.progress):(q.stride?.active??1)
  let hip=.875-.024*Math.abs(rhythm)-duck*(q.small?.24:.085)
  for(let i=0;i<2;i++){
   const m=q.boots?.[i],side=limbs[i].s
   z[i]=m?(m.x-q.x)*s+(m.z-q.z)*c:side*.184*cos(p)*stride
   y[i]=.083+(m?m.y-q.y:max(0,side*rhythm)*.124*stride)
   hip=min(hip,y[i]+Math.sqrt(max(.12,.826**2-z[i]**2)))
  }
  root.position.set(q.x,q.y,q.z);root.rotation.y=a
  pelvis.position.set(.023*rhythm,hip,0)
  const weight=q.stride?.weight??climb,force=q.stride?.dip??0
  body.rotation.set(.055+duck*(q.small?.88:.47)+weight*(q.descending?.063:.206)+1.1*force,.061*rhythm,-.049*rhythm)
  head.rotation.set(-body.rotation.x*.73+(q.descending?.235:-.088)*weight+.119*duck,0,.021*rhythm)
  eyes.scale.y=1;eyes.position.x=0;hat.rotation.x=-.07
  bag.rotation.x=-.05+.045*sin(2*p-.4);bag.position.y=.225
  limbs.forEach(({s,hip:upper,shin,boot,shoulder,elbow,hand},i)=>{
   const d=hip-y[i],b=Math.acos(sat(hypot(d,z[i])/.828))
   upper.rotation.x=-atan2(z[i],d)-b
   shin.rotation.x=2*b
   boot.rotation.x=-upper.rotation.x-2*b+.24*max(0,s*rhythm)*climb
   // This is a stair with low steel stringers, not a vertical ladder.
   // Counter-swing follows actual boot placement. Ease off the shoulders
   // on descent and open the hands for balance. Keep hatch duck intact.
   const balance=q.descending?.323:.136
   const swing=.275*s*cos(p-.29)*stride
   const strideArm=Math.max(-.459,Math.min(.411,z[i]*1.43))
   const arm=swing+(strideArm-swing)*climb*.77
   shoulder.rotation.set(arm-.13*duck+climb*(q.descending?-.062:.11),
    s*climb*.074,s*(.18+balance*climb+.12*duck-.049*s*rhythm*climb))
   elbow.rotation.set(-.35-climb*(q.descending?.051:.253)+.11*s*rhythm-.081*arm*climb,0,0)
   hand.rotation.set(-.12-.13*s*rhythm,s*(q.descending?.31:.126)*climb,-.033*s*climb)
   hand.morphTargetInfluences[0]=.31+climb*((q.descending?-.191:.071)+.042*s*sin(p+.97))
  })
  scarf.forEach((f,i)=>f.rotation.set(i===0?.52+.14*rhythm:-.08+.08*sin(p-i),0,i===0?-.6:.06))
  avatar.rig.fit?.()
 }
 return {frame,pose}
}
export function movie(T,ground,water,blocked){
 const anchor=new T.Vector3(),at=new T.Vector3(),last=new T.Vector3(),oldQ=new T.Quaternion()
 let state='',mix=1,fromF=55,fromR=0,fromA=0,fromY=0,duration=0,sign=1
 function reset(){state='';mix=1}
 function update(dt,c,v,f,first,person,q,helm){
  const s=v.s,mini=!!s.mini,h=v.miniHatch,deck=v.stage!=='closed'&&v.stage!=='foot'
  const next=deck?(first?'eye':'deck'):v.stage==='foot'?'foot':f.active?'sea':'ride'
  const swap=next!==state
  if(swap){
   const entry=state==='ride'&&deck,leaving=state==='deck'&&next==='ride'
   // The full-size bow opens in 1.38 s. Settle the view before the
   // first tread. Camera blend time never advances the walker's score.
   const bow=!mini&&(state==='deck'||next==='deck')
   duration=!state||first?0:entry?(bow?1.23:1.62):leaving?(bow?1.89:2.48):
     bow?.48:state==='deck'||next==='deck'?.62:state==='sea'||next==='sea'?.46:0
   if(duration&&hypot(last.x-s.x,last.z-s.z)<105){
    fromR=hypot(last.x-s.x,last.z-s.z);fromY=last.y-s.y
    fromA=atan2(last.x-s.x,last.z-s.z);mix=0
    const da=fromA-s.yaw;sign=sin(da)<-.03?-1:1
   }else mix=1
   state=next
  }
  // A long simulation frame can cross the whole jaw stroke before a
  // single render. Follow the actual mechanism rather than replay the pan.
  if(next==='deck'&&q&&q.descending)mix=max(mix,ease(q.progress/.34))
  if(next==='deck'&&q&&!q.descending)mix=max(mix,ease(q.progress/.19))
  if(next==='deck'){
   const sc=mini?.69:1,base=mini?2.34:4.15
   const progress=q?(q.descending?q.progress:1-q.progress):0
   const focusY=q?q.y-s.y+.89:mini?1.21:2.95
   const along=q?max(base-.56,(q.x-s.x)*sin(s.yaw)+(q.z-s.z)*cos(s.yaw)):base-.56
   const close=q?ease(progress/.42):0
   const pull=mini?0:1-ease(progress/.58)
   const x=sign*(4.9-1.42*close-3.85*pull)*sc,z=base+(6.6-3.28*close+5.6*pull)*sc
   const right=cos(s.yaw),front=sin(s.yaw)
   at.set(s.x+along*front,s.y+max(.84,focusY+pull*1.08),s.z+along*right)
   anchor.set(s.x+x*right+z*front,at.y+(2.04-.96*close)*sc,s.z-x*front+z*right)
   c.position.copy(anchor)
   for(let j=1;j<20;j++){
    const k=j/20
    anchor.copy(at).lerp(c.position,k)
    if(blocked(anchor.x,anchor.y-.1,anchor.z,.15,.28)||anchor.y<ground(anchor.x,anchor.z)+.19){
     c.position.lerp(at,1-max(.19,k-.075));break
    }
   }
   c.lookAt(at);c.fov=52-6*close
   person.visible=!!q
  }
  // The simulation can consume several seconds of foot travel before a
  // resumed view draws the first frame. A hull orbit is no longer valid if
  // the walker has left the ladder or if the destination is first person.
  if(next==='foot'&&mix<1&&v.foot){
   const gap=hypot(v.foot.x-s.x,v.foot.z-s.z)
   if(first||gap>(mini?8.6:15.2))mix=1
  }
  if(mix<1){
   // Interpolate around the hull rather than through the pressure vessel.
   const b=ease(mix),p=c.position
   const a=atan2(p.x-s.x,p.z-s.z),diff=atan2(sin(a-fromA),cos(a-fromA))
   const radius=fromR+(hypot(p.x-s.x,p.z-s.z)-fromR)*b
   const angle=fromA+diff*b
   p.set(s.x+radius*sin(angle),s.y+fromY+(p.y-s.y-fromY)*b,s.z+radius*cos(angle))
   if(next!=='sea'&&next!=='eye')p.y=max(p.y,ground(p.x,p.z)+.34,water(p.x,p.z)+.26)
   if(next==='foot'&&!first&&person.visible){
    const target=c.quaternion.clone()
    at.set(v.foot.x,v.foot.y+1.11,v.foot.z)
    const n=Math.ceil(at.distanceTo(p)/.18)
    for(let j=1;j<=n;j++){
     anchor.copy(at).lerp(p,j/n)
     if(anchor.y<=ground(anchor.x,anchor.z)+.15||blocked(anchor.x,anchor.y-.1,anchor.z,.18,.24)){
      p.lerp(at,1-max(.018,(j-1.55)/n))
      if(at.distanceTo(p)<.47)person.visible=false
      break
     }
    }
    c.lookAt(v.foot.x,v.foot.y+1.11,v.foot.z)
    c.quaternion.slerp(oldQ,1-ease(b/.29)).slerp(target,ease((b-.6)/.4))
   }else if((fromR>10||next==='ride')&&next!=='sea'){
    const dest=c.quaternion.clone()
    c.lookAt(s.x,s.y+(mini?1.62:3.48),s.z)
    c.quaternion.slerp(oldQ,1-ease(b/.27)).slerp(dest,ease((b-.41)/.59))
   }else c.quaternion.slerp(oldQ,1-b)
   c.fov=fromF+(c.fov-fromF)*b
   mix=min(1,mix+dt/duration)
  }else{oldQ.copy(c.quaternion);fromF=c.fov}
  last.copy(c.position);if(next==='deck'||mix<1)c.updateProjectionMatrix()
 }
 return {update,reset,get tracking(){return mix>=1}}
}
