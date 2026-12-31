// A pair of reversible services sharing the existing shuttle contract.
// No passenger state or old station progress is rewritten on a visit.
import {station as village} from './station.mjs.js'
import {height} from './atlas.mjs.js'
import {mine,pass,platform,railAt,ridgeView} from './ore-topology.mjs.js'
import {oreLength,oreTrack,oreStops} from './ore-line96.mjs.js'
import {mountainCall,resetMountain} from './highlands52.mjs.js'
import {floorAt,stock} from './art/ore-stock.mjs.js'
const {min,max,cos,sin,abs,PI,hypot,atan2}=Math
const gap=(q,p)=>hypot(q.x-p.x,q.z-p.z)
const smooth=v=>{const u=max(0,min(1,v));return u*u*(3-2*u)}
const mix=(x,y,f)=>x+(y-x)*f
function run(u){
 const a=.147
 return (u<a?.5*u*u/a:u>1-a?1-a-.5*(1-u)**2/a:u-.5*a)/(1-a)
}
const oreNames=['東月台','西坑礦脈','山頭觀景台','西坡索道站']
const nextStation=i=>i===0?1:i-1
const bothWays=i=>i===1||i===2
const trackU=(r,i)=>r.ore?oreStops[i]/oreLength:i
function service(line){
 const ore=line.id===2,u=ore?0:.371,length=ore?oreLength:gap(railAt(line,0),railAt(line,1))
 return {line,ore,u,length,mode:'stop',retry:false,last:undefined,from:0,to:0,age:0,q:railAt(line,u),phase:0,open:ore?1:0,
  name:ore?'礦橋慢車':'雪嶺升降機',stations:ore?oreNames:['雪線上站','冰澗鐵橋'],stops:(ore?oreStops:[0,1]).map((_,i)=>platform(line,i))}
}
function oreView(r){
 const m=r.u*oreLength,d=Math.round(abs(oreStops[r.to]-m))
 const place=m<33?'東站棧橋':m<124?'融雪谷':m<236?'南灣大彎道':m<340?'西崖高架橋':m<oreLength+42?'西坑礦脈':m<oreLength+109?'岩廊彎道':m<oreStops[2]-18?'雪谷棧橋':m<oreStops[2]+18?'山頭觀景台':m<oreStops[3]-19?'西坡齒軌':'西坡索道站'
 return place+'　·　'+(r.mode==='exit'?'到站':d+' m')
}
export function highRails(scene){
 const routes=[service(mine),service(pass)]
 let rider,skip,mark,initial
 const moveTo=(r,end,mode)=>{
  r.from=r.u;r.to=end;r.age=0;r.mode=mode;r.open=0
  // An empty train may run faster, but passenger speed is independent of route length.
  const speed=mode==='fetch'?12.2:9.1
  r.duration=r.ore?max(1,r.length*abs(trackU(r,end)-r.u)/(.853*speed)):
   18.65*abs(r.to-r.u)*(mode==='fetch'?.605:1)+.723
 }
 function restore(point){
  resetMountain();rider=mark=initial=null;skip=false
  for(const r of routes)Object.assign(r,service(r.line))
  // Resume on a known platform without summoning a second coach. The save
  // contains only the walker, never a speculative moving train position.
  const ore=routes[0]
  const index=point&&ore.stops.findIndex(q=>abs(point.y-q.y)<.65&&gap(point,q)<2.183)
  if(index>0){ore.u=trackU(ore,index);ore.q=railAt(mine,ore.u)}
 }
 function at(p){
  if(!p||rider||p.x<2830||p.x>3841)return
  for(const r of routes)for(let i=0;i<r.stops.length;i++){
   const q=r.stops[i]
   if(abs(p.y-q.y)<.65&&gap(p,q)<2.183)return [r,i]
  }
 }
 // The branch crosses a ravine without a walking trail. Only route
 // back via the mine if the castle is actually parked at that end.
 function oreReturn(p,castle){
  if(!p||castle.mini||castle.mode!=='land'||castle.profile!=='top'||gap(castle,mine)>100)return null
  const deck=ridgeView(p)
  if(!deck)return null
  const i=deck===2?2:3
  return {...routes[0].stops[i],label:oreNames[i]+'月台燈',railStop:oreNames[i],nextStop:oreNames[i-1]}
 }
 function oreStation(p){
  const hit=at(p)
  return hit?.[0].ore?oreNames[hit[1]]:null
 }
 function oreChoices(p){
  const hit=at(p)
  if(!hit)return null
  const [r,i]=hit
  if(!r.ore||!bothWays(i)||r.mode!=='stop'||r.u!==trackU(r,i))return null
  const notes=['繞過融雪谷，回城堡','沿高架橋回到礦脈','上山看雪谷與西海','沿齒軌下山，步行去索道']
  return [i+1,i-1].map(j=>({id:'ore'+j,name:'搭礦車往'+oreNames[j],note:notes[j]}))
 }
 function approach(p){
  const spot=at(p)
  if(!spot)return ''
  const [r,i]=spot
  if(r.mode==='fetch')return r.name+'進站約 '+Math.ceil(r.duration-r.age)+' 秒　·　請留在燈旁'
  if(r.u!==trackU(r,i))return 'E　呼叫'+r.name+'來接你'
  if(r.ore&&bothWays(i))return 'E　選擇礦車方向　·　'+r.stations[i+1]+'／'+r.stations[i-1]
  if(r.ore)return 'E　搭'+r.name+'往'+r.stations[nextStation(i)]+(i?'　·　往西下階梯去索道':'　·　W + Q 回堡')
  return 'E　搭'+r.name+'往'+r.stations[1-i]+(i?'　·　Q + W 去看風景':'　·　C + W 下山')
 }
 function obstructed(r,castle,end=0){
  if(!castle)return false
  const target=trackU(r,end),n=max(1,Math.ceil(r.length*abs(target-r.u)/1.5))
  for(let j=0;j<=n;j++){
   const q=railAt(r.line,mix(r.u,target,j/n))
   if(gap(q,castle)<11.73&&castle.y<q.y+5.3&&castle.y+11.7>q.y)return true
  }
  return false
 }
 function action(p,castle,id){
  const spot=at(p)
  if(!spot)return ''
  const [r,i]=spot
  if(castle?.mini)return '請在山腳合回大城堡，再步行上月台搭車'
  if(r.mode==='fetch')return '等'+r.name+'停穩後，再按 E 搭乘'
  if(id&&!oreChoices(p)?.some(q=>q.id===id))return '請回到月台燈旁再選方向。'
  const end=id?Number(id.slice(3)):nextStation(i)
  if(obstructed(r,castle,r.u===trackU(r,i)?end:i))return '城堡太靠近軌道了。請先移到空地。'
  if(r.u!==trackU(r,i)){moveTo(r,i,'fetch');return '月台響鈴　·　'+r.name+'往這邊來了'}
  skip=false;rider=r;initial={x:p.x,y:p.y,z:p.z};r.origin=i;r.from=r.u;r.to=end;r.forward=end>i;r.age=0;r.mode='board'
  updateMark(r)
  if(r.ore&&max(i,end)>1)return '前往'+r.stations[end]+'　·　按 V 看山谷'
  return '前往'+r.stations[end]+(r.ore?'　·　繞過南灣，按 V 看山谷':'　·　按 V 看冰澗鐵橋')
 }
 function updateMark(r){
  const q=r.q,start=r.mode==='board',end=r.mode==='exit'
  const w=start?smooth(r.age/1.74):end?1-smooth(r.age/1.74):1
  const shore=start?initial:r.stops[r.to]
  const heading=q.a+(r.forward?0:PI)
  if(!r.ore&&(start||end)){
   // Both lift platforms are west of the car. Approach the foot of
   // the steps squarely before climbing the 2.412 m rise. A diagonal
   // from the edge of the boarding radius cuts through the jamb.
   const u=start?r.age/1.74:1-r.age/1.74
   const align=smooth(u/.46),climb=smooth((u-.42)/.38),enter=smooth((u-.76)/.24)
   const offset=mix(2.28,1.17,climb)*(1-enter)
   const x=mix(shore.x,q.x-offset,align),z=mix(shore.z,q.z,align)
   const y=mix(shore.y,q.y+floorAt(r.line),climb)
   const face=start?PI/2:-PI/2
   const a=heading+atan2(sin(face-heading),cos(face-heading))*(1-smooth((u-.52)/.48))
   mark={x,y,z,a}
   return
  }
  const z=mix(shore.z,q.z,w),x=mix(shore.x,q.x,w)
  const y=mix(shore.y,q.y+floorAt(r.line),smooth((w-.29)/.595))
  const face=start?atan2(q.x-shore.x,q.z-shore.z):atan2(shore.x-q.x,shore.z-q.z)
  const a=heading+atan2(sin(face-heading),cos(face-heading))*(1-w)
  mark={x,y,z,a}
 }
 function advance(dt,p,foot,castle,transfer){
  for(const r of routes){
   // A ferry moves only while the valley is occupied. Arrivals continue
   // if the caller leaves on foot, without keeping dormant meshes ticking.
   if(r!==rider&&r.mode==='stop'&&(!p||gap(p,r.line)>(r.ore?455:303)))continue
   const signal=mountainCall(r.line.id)
   if(signal!==r.last){
    r.last=signal
    if(signal!==undefined&&r!==rider&&r.mode==='stop'&&r.u>.001&&!obstructed(r,castle))moveTo(r,0,'fetch')
   }
   if(r.mode==='stop')continue
   r.age+=dt*(skip&&r===rider&&r.mode==='ride'?3:1)
   if(r.mode==='board'){
    r.open=1-smooth((r.age-1.32)/.415)
    if(r.age>=1.74)moveTo(r,r.to,'ride')
   }else if(r.mode==='exit'){
    r.open=smooth(r.age/.507)
    if(r.age>=1.74){
     const destination=r.stops[r.to],a=r.ore?[PI,-1.19,-1.54,-PI/2][r.to]:(r.to?-1.84:0)
     const landed=transfer(destination,a)
     if(!landed){
      // No invalid drop or jump through buildings. Remain seated and
      // carry the traveller back to the known starting platform.
      if(!r.retry){
       r.retry=true;initial=destination;r.to=r.origin;r.forward=!r.forward;r.mode='board';r.age=0;skip=true
       updateMark(r);return '出口受阻，沿原路回到上車處。'
      }
     }
     r.mode='stop';r.open=1;r.retry=false;rider=mark=initial=null;skip=false
     if(!landed)return '月台仍受阻，留在原上車處。'
     if(r.ore)return ['回到東月台　·　按住 W 點 Q 回堡','已抵達西坑礦脈　·　按 E 選擇山頭觀景台或回程',
      '已抵達山頭觀景台　·　看完風景，回到燈旁按 E 搭車','已抵達西坡索道站　·　往西下階梯，或按 E 搭回山頭'][r.to]
     return r.to?'已抵達'+r.stations[1]+'　·　Q + W 散步　·　E 搭回程':'回到'+r.stations[0]+'　·　C + W 回梯口'
    }
   }else{
    const f=min(1,r.age/r.duration),v=mix(r.from,trackU(r,r.to),run(f))
    const q=railAt(r.line,v)
    const d=hypot(q.x-r.q.x,q.y-r.q.y,q.z-r.q.z)
    r.phase+=v>=r.u?d:-d;r.u=v;r.q=q
    if(f===1){
     r.u=trackU(r,r.to);r.q=railAt(r.line,r.u);r.age=0
     if(r===rider)r.mode='exit'
     else{r.mode='stop';r.open=1}
    }
   }
   if(r===rider)updateMark(r)
  }
 }
 function draw(t,p){
  for(const r of routes){
   const near=gap(p,r.q)<448&&abs(p.y-r.q.y)<331
   if(!r.draw&&near)r.draw=stock(scene,r.line)
   if(r.draw)r.draw(near?r.q:null,r.u,r.open,r.phase)
  }
 }
 function rideView(camera,cabin,yaw,pitch){
  if(!rider)return
  const r=rider,a=mark.a+yaw,q=r.q,c=camera.position,travel=r.forward?1:-1
  const after=railAt(r.line,r.u+.012),before=railAt(r.line,r.u-.012)
  const slope=atan2(after.y-before.y,max(.03,gap(after,before)))*travel
  if(cabin){
   c.set(mark.x,mark.y+1.491+.008*sin(r.phase*4.1),mark.z)
   camera.lookAt(c.x+sin(a),c.y-Math.tan(pitch-.38*slope*cos(yaw)),c.z+cos(a))
  }else{
   // The viaduct tunnel has only 6.3 m of side clearance. Dolly in
   // before crossing its mouth, rather than cutting through the rock.
   const m=(r.u-1)*oreLength
   const hood=r.ore?smooth((28+m)/18)*(1-smooth((m-100)/26)):0
   const d=mix(r.ore?14.6:12.1,5.483,hood)
   // Keep a long broadside view in the valley. Only the last 28 m enter
   // the actual adit, even where the southern curve lies farther west.
   // The outside camera follows the car, not the passenger turning on
   // the steps. Otherwise it swings across the entire station on exit.
   const angle=(r.ore?mark.a+1-.86*hood:q.a+(r.forward?0:PI)-.935)+yaw
   c.set(q.x-d*sin(angle),q.y+mix(7.78+4*sin(pitch),5.361,hood),q.z-d*cos(angle))
   if(hood){
    const throat=hood*(1-smooth((m-31)/10))
    c.z=mix(c.z,max(66.9+mine.z,min(74.483+mine.z,c.z)),throat)
   }
   c.y=max(c.y,height(c.x,c.z)+1.074)
   camera.lookAt(q.x,q.y+floorAt(r.line)+.83,q.z)
  }
 }
 function onFootCollision(x,y,z,rad,h){
  if(x<2830||x>3841)return false
  for(const r of routes){
   const q=r.q
   if(y+h<q.y-.34||y>q.y+floorAt(r.line)+2.629)continue
   const dx=x-q.x,dz=z-q.z,sa=sin(q.a),ca=cos(q.a)
   const across=abs(dx*ca-dz*sa),along=dx*sa+dz*ca
   if(across<1.614+rad&&abs(along)<2.481+rad)return true
   if(r.ore){
    const w=oreTrack(r.u*oreLength-5.598),u=x-w.x,v=z-w.z
    if(abs(u*cos(w.a)-v*sin(w.a))<1.545+rad&&abs(u*sin(w.a)+v*cos(w.a))<2.16+rad)return true
   }
  }
  return false
 }
 function cancelRide(){
  const r=rider
  if(!r)return ''
  // The walker stays on the platform until transfer succeeds. A blocked
  // destination can reverse from/to, so keep the original stop separately.
  r.u=r.from=trackU(r,r.origin);r.to=r.origin;r.q=railAt(r.line,r.u)
  r.mode='stop';r.retry=false;r.age=0;r.open=1
  rider=mark=initial=null;skip=false
  return '已下車　·　回到'+r.stations[r.origin]
 }
 return {restore,oreChoices,oreStation,oreReturn,oreWaiting:()=>routes[0].mode==='fetch',approach,action,advance,draw,rideView,onFootCollision,cancelRide,
  get riding(){return !!rider},get position(){return mark},
  fast(){if(rider)skip=!skip},
  info(){return rider?{inside:true,mark,skip,lineName:rider.name,direction:'往'+rider.stations[rider.to],
   next:rider.ore?oreView(rider):'沿融雪溪越嶺',railState:rider.mode,railU:rider.u}:{}}
 }
}
export function station(T,scene,camera){
 const base=village(T,scene,camera),rails=highRails(scene)
 // Future village-specific methods (save/gesture, etc.) remain inherited.
 return Object.create(base,Object.getOwnPropertyDescriptors({
  restore(m,point){base.restore(m);rails.restore(point)},
  oreStation:rails.oreStation,oreReturn:rails.oreReturn,oreWaiting:rails.oreWaiting,oreChoices:rails.oreChoices,
  action(p,s,id){return base.riding?'':rails.action(p,s,id)||base.action(p,s)},
  approach(p){return rails.approach(p)||base.approach(p)},
  onFootCollision(...args){return base.onFootCollision(...args)||rails.onFootCollision(...args)},
  advance(dt,p,foot,s,transfer){
   const onRail=rails.riding
   const message=rails.advance(dt,p,foot,s,transfer)
   return onRail||message?message:base.advance(dt,p,foot,s,transfer)
  },
  draw(t,p,quality,cabin){base.draw(t,p,quality,cabin);rails.draw(t,p)},
  rideView(...args){return (rails.riding?rails:base).rideView(...args)},
  fast(){return (rails.riding?rails:base).fast()},
  cancelRide(){return (rails.riding?rails:base).cancelRide()},
  info(){const data=base.info();return rails.riding?{...data,...rails.info()}:data},
  get position(){return rails.riding?rails.position:base.position},
  get riding(){return rails.riding||base.riding}
 }))
}
