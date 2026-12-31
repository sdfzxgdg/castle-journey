import {post96} from './post96.mjs.js'
import {airPost} from './airPost96.mjs.js'
import {height} from './atlas.mjs.js'
import {daylight} from './almanac.mjs.js'
const {min,max,sin,cos,abs,PI}=Math
const echoes=new Set(['plumes','paper','ore','tracks','mail','scarlet','keys','trail'])
import {records} from './sky116/routes.mjs.js'
const finds109=new Set([...records,'garden109','portrait109','salon109','wash109','coal109','pedal109','folio109','balance109','z109','bloom110','basin110','atlas110'])
const known=new Set([...finds109,...post96.map(x=>x.id),...echoes,'carp','reply'])
const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const inRange=(q,p,r)=>p&&(p.x-q.x)**2+(p.z-q.z)**2<r*r
export function discovery96(scene){
 const seen=new Set(),ports=post96.map(q=>({...q,h:max(height(q.x,q.z),height(q.roadX,q.roadZ)),rig:null}))
 let t=0
 function start(saved){
  seen.clear()
  if(Array.isArray(saved))for(const k of saved.slice(0,64))if(known.has(k))seen.add(k)
  for(const q of ports){
   q.age=10;q.here=false;q.lift=0;q.direction=null
   if(q.rig)q.rig.root.visible=false
  }
 }
 start(null)
 function draw(dt,p,foot,still,sign,eye,echo,carp,live){
  dt=max(0,min(dt,.12))
  if(!still)t+=dt*(.67+.33*daylight.wind)
  if(live&&p){
   if(foot&&echo?.fired&&echo.age>=0&&echoes.has(echo.kind))seen.add(echo.kind)
   if(carp?.visible&&carp.kind&&carp.age>=0&&carp.age<6.6)seen.add('carp')
  }
  for(const q of ports){
   if(!inRange(q,eye,480)||abs(eye.y-q.h)>400){
    if(q.rig)q.rig.root.visible=false
    q.here=false;q.age=10;q.lift=0;q.direction=null;continue
   }
   if(!q.rig){q.rig=airPost(q);scene.add(q.rig.root)}
   const {root,animate}=q.rig
   root.visible=true
   // Only direct outdoor play can receive a letter. A map preview, a
   // far-away camera or an airship on a high deck cannot claim one.
   const close=live&&p&&(foot||['land','air'].includes(p.mode))&&
      p.y>=q.h-14&&p.y<q.h+42&&inRange(q,p,48)
   if(close){
    const reply=foot&&sign==='wave'
    if(!q.here||reply){q.age=0;q.here=true;seen.add(q.id)}
    if(reply)seen.add('reply')
   }else if(!inRange(q,p,65))q.here=false
   const u=min(1,q.age/5.6)
   if(live)q.age+=dt
   // Climb clear of the walking castle. Above the balloon the same
   // distance field lets it slip below the hull instead of chasing it.
   const d=p&&!foot&&p.mode?Math.hypot(p.x-q.x,p.z-q.z):Infinity
   const avoid=smooth((42-d)/26)
   const dy=avoid?p.y-q.h:0,over=smooth((dy-15)/19)
   // A crossing at mid-altitude needs lateral room, not an abrupt switch
   // from above to below the hull. Retain one side until the crossing ends.
   if(!avoid||over===0||over===1)q.direction=null
   else if(!q.direction){
    const yaw=p.yaw??q.yaw
    const side=cos(yaw)*(q.x-p.x)-sin(yaw)*(q.z-p.z)
    const a=yaw+(side<0?-1:1)*PI/2
    q.direction={x:sin(a),z:cos(a)}
   }
   const lift=max(0,dy+14)*avoid*(1-over)
   const slide=avoid*sin(PI*over)*23
   const settle=1-Math.exp(-dt*3.8)
   q.lift=p?.mode||lift>q.lift?lift:q.lift+(lift-q.lift)*settle
   const clock=still?0:t+q.yaw
   root.position.set(q.x+1.13*sin(clock*.64)+(q.direction?.x||0)*slide,
    q.h+7.4+q.lift+.44*sin(clock*1.11),q.z+.96*sin(clock*.74)+(q.direction?.z||0)*slide)
   root.rotation.set(.037*sin(clock*1.33),q.yaw+.19*sin(clock*.61),.064*sin(clock),'YXZ')
   animate(clock,u,still,daylight.night)
  }
 }
 const save=()=>[...seen]
 const read=()=>({seen:save(),active:ports.filter(q=>q.rig?.root.visible).map(q=>({
  id:q.id,craft:q.craft,here:q.here,age:q.age,position:q.rig.root.position.toArray()})),
  sites:ports.map(({id,x,z,h,roadX,roadZ})=>({id,x,z,h,roadX,roadZ}))})
 function remember(id){
  if(!finds109.has(id)||seen.has(id))return false
  seen.add(id);return true
 }
 return {draw,start,save,book:save,read,remember,has:id=>seen.has(id)}
}
