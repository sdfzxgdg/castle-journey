import {ledgeMotion} from './ledge-motion.mjs.js';
// Crossing policy is expressed in world metres. A collider is not a step:
// only an authored support or a measured, walkable crown can be stood on.
// The two vehicle rows are diagnostic envelopes, not new driving abilities.
export const CONTACTS=Object.freeze({
 foot:Object.freeze({skim:.05,step:.24,jump:.55,width:.24,depth:.24}),
 mini:Object.freeze({skim:.12,step:.48,jump:.90,width:.778,depth:1.124}),
 full:Object.freeze({skim:.12,step:.35,jump:null,width:.778,depth:1.124})
});
const EPS=.0001,SPEED=4.16,G=9.81,PEAK=SPEED*SPEED/(2*G),R=.30,H=1.74;
const {foot:boot}=CONTACTS;
export function classifyCrossing(contact,body='foot'){
 const p=CONTACTS[body],{rise,width,depth}=contact;
 if(!p||!Number.isFinite(rise)||contact.safe!==true)return 'stop';
 if(rise<-(p.jump??p.step)-EPS)return 'stop';
 if(rise<=p.skim+EPS&&rise>=-p.step-EPS)return 'skim';
 if(!(width>=p.width-EPS&&depth>=p.depth-EPS))return 'stop';
 if(rise< -p.step-EPS)return 'drop';
 if(rise<=p.step+EPS)return 'step';
 if(p.jump!=null&&rise<=p.jump+EPS)return 'jump';
 return 'stop';
}
// Diagnostic contract only. Supply the four measured shoe contacts, not
// the drive-space radius. A loose stone can be stridden OVER when a safe,
// full landing beyond it is certified; do not balance the rig on a tip.
export function diagnoseShoes(body,samples){
 if(!['full','mini'].includes(body)||samples?.length!==4)throw TypeError('four vehicle shoes required');
 const p=CONTACTS[body];
 const feet=samples.map((s,index)=>{
  const {lift,rise}=s;
  const room=Number.isFinite(lift)?Math.min(lift-.015,p.step):0;
  const canStride=s.safe===true&&s.beyond===true&&Number.isFinite(rise)&&rise>p.skim&&rise<=room+EPS;
  let band=classifyCrossing(s,body);
  if(band==='drop')band='stop';
  else if(canStride&&band==='stop')band='over';
  else if(band==='step'&&rise>room+EPS)band=p.jump===null?'stop':'jump';
  return {index,room,band};
 });
 const decision=feet.some(f=>f.band==='stop')?'stop':feet.some(f=>f.band==='jump')?'jump':'pass';
 return {feet,decision};
}
// Only a short, smoothly graded run on the same dry land can carry the
// eye with the feet. Check the accepted segment, not a different render
// height or a position beyond the step. Hard risers keep the old easing.
function continuousGrade(sample,foot,x,z,q){
 const dx=x-foot.x,dz=z-foot.z,dy=q.y-foot.y,len=Math.hypot(dx,dz);
 if(!len||Math.abs(dy)>1.4*len+EPS)return false;
 for(const u of [0,.25,.5,.75]){
  const p=sample(foot.x+dx*u,foot.z+dz*u);
  if(p?.kind!==q.kind||p.water!==null||!Number.isFinite(p.y)||
     Math.abs(p.y-(foot.y+dy*u))>.004)return false;
 }
 return true;
}
// The navigation foot is ALWAYS the certified support, never the airborne
// eye. Doors and seams need that exact height, even on the take-off tick.
export function makeFootTraversal({walkSupport,collision,passage=null}){
 let air=null,velocity=0,settled=0,held=false,post=null,passedNativeRock=null;
 let transfer=null,climb=null,contact=null,stepBack=null;
 let canHop=true,landed=false,hint='',eyeY=null;
 function reset(){
  air=eyeY=null;velocity=settled=0;held=landed=false;canHop=true;hint='';post=null;passedNativeRock=null;
  transfer=climb=contact=stepBack=null;
 }
 function move(from,dx,dz,yaw,dt,hop,profile='top',guard=null){
  const n=Math.max(1,Math.ceil(Math.max(dt*60,Math.hypot(dx,dz)/.045)-1e-8)),t=dt/n;
  let foot={...from,view:yaw},event=null;
  let start=!!hop&&!held&&air===null&&canHop&&settled<=0&&dt>0;
  held=!!hop;landed=false;hint='';
  if(start&&profile==='top'&&!passage&&!post)
   transfer=ledgeMotion(foot,dx,dz,yaw,dt,walkSupport,collision,guard,SPEED,G);
  if(transfer){
   const q=transfer.advance(Math.max(0,Math.min(dt,.065)));
   climb=q.climb;foot=q.foot;air=q.done?null:foot.y;velocity=0;eyeY=foot.y;
   canHop=q.done;post=q.rock?.id??null;passedNativeRock=q.rock;
   contact=q.rock?{kind:'rock',id:q.rock.id,x:foot.x,y:foot.y,z:foot.z}:null;
   if(q.done){transfer=null;settled=.10;landed=true;stepBack=q.stepBack;}
   return {foot,last:null,footRebase:null,handoff:true};
  }
  for(let i=0;i<n;i++){
   const x=foot.x+dx/n,z=foot.z+dz/n;
   if(start){air=foot.y;velocity=SPEED;}
   const predicted=air===null?null:air+velocity*t-.5*G*t*t;
   // While rising, reserve headroom to the apex. A low ceiling may be
   // clear on entry yet intersect the next vertical-only tick.
   const ceiling=air===null?null:air+Math.max(0,velocity)**2/(2*G);
   // Only one vertical decision per substep. Rejected positions never
   // change the velocity, floor reference or previous safe landing.
   const check=(y,width,depth,rock=null)=>{
    if(!Number.isFinite(y))return false;
    const lowRock=rock?.terrainContact&&rock.rise<.38;
    const rise=Math.max(y-foot.y,rock&&rock.id!==post&&!lowRock?rock.rise:-Infinity);
    if(!rock&&stepBack&&Math.hypot(x-stepBack.x,z-stepBack.z)<.85&&
      Math.abs(y-stepBack.y)<.09&&foot.y>y&&foot.y-y<=1.10+EPS)return true;
    if(passedNativeRock&&post===passedNativeRock.id&&y<foot.y-boot.jump&&foot.y-y<=1.24)return true;
    if(rock?.terrainContact&&rock.id!==post&&rise>boot.step){
     if(predicted===null){hint=rock.rise>.75?'climb':'jump';return false;}
     return predicted+EPS>=y&&y<=ceiling+EPS;
    }
    const band=classifyCrossing({rise,width,depth,safe:true});
    if(band==='stop')return false;
    if(band==='jump'&&(predicted===null||predicted+EPS<y)){
     if(predicted===null)hint='jump';return false;
    }
    // A shallow upslope may meet a descending shoe halfway through a
    // timestep. Let this be the landing, not a lost movement tick.
    return predicted===null||y<=foot.y+EPS||predicted+EPS>=y||velocity<0&&rise<=boot.skim;
   };
   const gate=passage?.(foot,dx/n,dz/n,foot.view,{check,ceiling,profile:boot});
   let next=foot,rock=null,permit=true,gradeDY=0;
   if(gate){
    next=gate.foot;permit=gate.openAir===true;
    if(gate.last||gate.footRebase)event=gate;
   }else{
    const sample=(u,v)=>walkSupport(u,v,foot.y+.09,profile);
    const q=sample(x,z);
    const canLaunch=()=>{
     const at=sample(foot.x,foot.z);
     return !!at&&at.kind!=='scene-walk'&&at.jumpable!==false&&at.water===null&&
      !collision(foot.x,at.y,foot.z,R,H+PEAK+Math.max(0,foot.y-at.y),{foot:true,walkRocks:profile==='top'&&at.kind==='ground',laputaMeadow:at.kind==='laputa-meadow'})&&
      (!guard||guard(foot.x,foot.y,foot.z,H+PEAK));
    };
    permit=!!q&&q.kind!=='scene-walk'&&q.jumpable!==false;
    if(q&&Number.isFinite(q.y)&&q.water===null){
     const probe={foot:true,stone:null,walkRocks:profile==='top'&&q.kind==='ground',laputaMeadow:q.kind==='laputa-meadow'};
     const height=H+Math.max(0,(ceiling??q.y)-q.y);
     const blocked=collision(x,q.y,z,R,height,probe);
     const hit=probe.stone;
     // On canonical ground, the radius test is still an obstacle, but
     // a shoe needs an actual absolute triangle height to stand on it.
     const nativeRock=(q.homeMesh||hit?.terrainContact)&&hit?.soleAt;
     const cap=nativeRock?hit.soleAt(x,z):null;
     const solidCap=!nativeRock||Number.isFinite(cap)&&cap>q.y+EPS;
     const y=nativeRock?(solidCap?cap:q.y):q.y+(hit?.rise??0);
     // Do not relax custom indoor thresholds or ride an obstacle up a wall.
     const dy=y-foot.y;
     let clear=!blocked&&(!guard||guard(x,q.y,z,Math.max(height,H+y-q.y)))&&(permit||Math.abs(dy)<=.1901);
     // The old envelope already passed its overlap recheck. Only this
     // classified loose rock may replace its circular side proxy with
     // actual geometry (the wall path never has a soleAt callback).
     let leaving=false;
     if(clear&&nativeRock&&!solidCap){
      const low=Math.max(q.y+(hit.terrainContact?boot.step:0),predicted??q.y),h=H+Math.max(0,(ceiling??low)-low);
      const now=hit.meshDistance(x,low,z,h);
      // A jump can finish between two stones. Let the walker move away
      // from an overlapping side only while separation actually grows.
      // The general collision and room guard have already run.
      leaving=now>hit.meshDistance(foot.x,low,foot.z,h)+EPS*EPS;
      const radius=hit.terrainContact&&hit.rise<.38?.15:R;
      clear=now>=radius||leaving||hit.top<=foot.y+boot.step+EPS;
      if(!clear&&predicted===null&&hit.rise<=boot.step+EPS&&
         hit.width>=boot.width-EPS&&hit.depth>=boot.depth-EPS){
       // A low stone can admit the toe before the body centre reaches
       // its cap, but only when a true dry tread is within the body
       // radius plus half a boot and each measured lift still fits.
       const dx=x-foot.x,dz=z-foot.z,len=Math.hypot(dx,dz);
       if(len>EPS)for(const lead of [.16,.23,R,R+boot.depth/2]){
        const a=x+dx*lead/len,b=z+dz*lead/len,under=sample(a,b),step=hit.soleAt(a,b);
        if(under?.kind!==q.kind||under.water!==null||!Number.isFinite(step)||
           Math.abs(under.y-foot.y)>boot.step+EPS||step<under.y||step>foot.y+boot.step+EPS||
           guard&&!guard(a,step,b,H))continue;
        clear=true;break;
       }
      }
      if(!clear&&predicted===null&&hit.width>=boot.width-EPS&&hit.depth>=boot.depth-EPS)
       hint=hit.rise>.75?'climb':'jump';
     }
     if(start&&clear&&(x!==foot.x||z!==foot.z)&&!canLaunch())clear=false;
     if(clear&&permit&&Math.abs(dy)>boot.skim+EPS&&!hit){
      // A sharp lip needs support on the FAR side, not just at the toe.
      const len=Math.hypot(dx,dz),u=len?dx/len:0,v=len?dz/len:1;
      // Compare successive samples: a real incline changes gradually,
      // whereas a thin slab has a discontinuity under the landing foot.
      for(const a of [-boot.width/2,boot.width/2]){
       let prev=q.y;
       // Grass and paving can have a genuine shallow riser. The body
       // stays in its prior support band until the front of the actual
       // tread exists, so don't reject an open footstep at its near lip.
       for(const f of q.kind==='laputa-meadow'?[boot.depth*.63,boot.depth]:[0,boot.depth/2,boot.depth]){
        const sx=x+f*u-a*v,sz=z+f*v+a*u,s=sample(sx,sz);
        if(!s||s.water!==null||!Number.isFinite(s.y)||Math.abs(s.y-prev)>.095||
           collision(sx,s.y,sz,.06,H,{laputaMeadow:s.kind==='laputa-meadow'})||guard&&!guard(sx,s.y,sz,H)){clear=false;break;}
        prev=s.y;
       }
      }
     }
     const crown=solidCap?hit:null;
     if(clear&&permit&&profile==='top'&&!hit&&q.kind==='ground'&&predicted===null&&dy>boot.jump&&dy<=1.10)hint='climb';
     if(clear&&check(y,crown?.width??Infinity,crown?.depth??Infinity,crown)){
      next={x,y,z,view:foot.view};rock=crown?.id??null;
      if(nativeRock&&solidCap&&(predicted===null||predicted+EPS>=y))passedNativeRock=hit;
      else if(passedNativeRock&&(!nativeRock||passedNativeRock.id!==hit.id)&&
        Math.hypot(x-passedNativeRock.x,z-passedNativeRock.z)>=passedNativeRock.r+R)passedNativeRock=null;
      if(predicted===null&&permit&&!guard&&!hit&&post===null&&profile==='top'&&q.kind==='ground'&&
         Math.abs(dy)>2.4*t&&continuousGrade(sample,foot,x,z,q))gradeDY=dy;
     }else if(blocked&&probe.rail&&predicted===null&&post===null&&q.kind==='ground'&&permit){
      // The croft fence curves. Project a diagonal step onto the actual
      // rail, without letting the tangent cut the inside corner at a post.
      // A head-on push still stops. No vaulting or sliding off the bank.
      const r=probe.rail,side=Math.sign((foot.z-r.z)*r.c-(foot.x-r.x)*r.s);
      const slide=(dx*r.c+dz*r.s)/n,span=Math.hypot(dx,dz)/n;
      if(side&&Math.abs(slide)>.185*span)for(const tilt of [0,.093,.21,.36]){
       const leg=slide/Math.hypot(1,tilt),out=side*Math.abs(leg)*tilt;
       const a=foot.x+leg*r.c-out*r.s,b=foot.z+leg*r.s+out*r.c;
       if((a-foot.x)*dx+(b-foot.z)*dz<=0)break;
       const under=sample(a,b);
       if(!under||under.kind!=='ground'||under.water!==null||under.jumpable===false||
          !Number.isFinite(under.y)||Math.abs(under.y-foot.y)>boot.skim+EPS||
          collision(a,under.y,b,R,H)||guard&&!guard(a,under.y,b,H))continue;
       next={x:a,y:under.y,z:b,view:foot.view};break;
      }
     }
    }
    if(next===foot){
     // The destination may be a wall or open water. Holding the current
     // safe X/Z must not stop gravity, disable the next jump or allow
     // take-off through an overhead obstruction at the launch site.
     rock=post;permit=canHop;
     if(start)permit=canLaunch();
    }
   }
   canHop=permit;
   if(!permit){air=null;velocity=0;hint='';}
   else if(predicted!==null){
    velocity-=G*t;
    if(predicted<=next.y+EPS&&velocity<=0){
     air=null;velocity=0;settled=.10;landed=true;
    }else air=Math.max(next.y,predicted);
   }else if(next.y<foot.y-boot.step-EPS){
    air=foot.y-.5*G*t*t;velocity=-G*t;
   }
   settled=Math.max(0,settled-t);
   // Transport the eye by the accepted ground grade before easing any
   // remaining low foot lift. A jump or a drop still follows its own arc.
   const target=air??next.y;
   if(eyeY===null)eyeY=foot.y;
   const eyeBase=eyeY+gradeDY;
   eyeY=gate?.footRebase||!permit||air!==null?target:eyeBase+Math.max(-2.4*t,Math.min(2.4*t,target-eyeBase));
   foot=next;post=rock;start=false;
   if(stepBack&&(foot.y<=stepBack.y+.09||Math.hypot(foot.x-stepBack.x,foot.z-stepBack.z)>2.4))stepBack=null;
   if(gate?.footRebase)break;
  }
  contact=air===null&&post&&post===passedNativeRock?.id?{kind:'rock',id:post,x:foot.x,y:foot.y,z:foot.z}:null;
  return {foot,last:event?.last??null,footRebase:event?.footRebase??null};
 }
 const view=()=>({footAirborne:air!==null,footLanded:landed,footCanHop:canHop,footHint:hint,footClimb:climb,footContact:contact});
 return {move,reset,view,get airborne(){return air!==null},get eyeY(){return eyeY}};
}
