import {lower72} from './phys.mjs.js'
// Fixed step. The traveller never owns position or controls. Hood, hands and gait
// can be interrupted even when a render frame is skipped by the host.
const {sin,cos,min,max,abs,PI,exp}=Math
export const sat=x=>max(0,min(1,x)),mix=(a,b,f)=>a+(b-a)*f
export function ease(x){x=sat(x);return x*x*(3-2*x)}
function spring(o,k,target,h,hz,drag=.84){
 const vel=k+'V',a=o[vel]||0
 o[vel]=a+h*((target-o[k])*hz*hz-2*drag*hz*a)
 o[k]+=h*o[vel]
}
// The lead and the escort use one contact clock. Distance advances the
// pose, elapsed simulation time smooths the transition and limits cadence.
export function advanceGait(z,h,speed,ds,air=0,mounted=false){
 const follow=(a,b,k)=>mix(a,b,1-exp(-k*h))
 z.run=follow(z.run,ease((speed-1.48)/1.85),15)
 z.weight=follow(z.weight,ease(speed/.68),speed>.15?22:13)
 const extra=mounted?ease((speed-5.2)/2.4):0
 const stride=mix(.753,1.966,z.run)+.30*extra
 z.phase=(z.phase+min(ds/stride,h*(mix(2.22,2.64,z.run)+.72*extra))*(1-air))%1
 return stride
}
export function life(){
 const z={}
 function reset(rebase=false){
  // Changing rooms or stepping onto a vehicle rebuilds locomotion, but
  // it must not put the hood back on while the hands are occupied.
  const bare=rebase&&(z.force||z.down>.55||z.fall>=0),manualDown=bare&&z.force
  Object.assign(z,{climb:null,vertical:0,time:0,run:0,weight:0,phase:0,brake:0,brakeV:0,bank:0,bankV:0,tail:0,tailV:0,
   swing:0,swingV:0,breath:0,wind:.2,pace:0,grade:0,down:0,fast:0,still:0,pull:-1,blend:0,
   latch:0,fall:-1,force:false,turn:0,action:0,mode:'wave',air:0,impact:0,manual:false,arrange:0,busyHands:false,keepDown:false,readyToRun:true,
   wet:false,detail:'idle',runAge:0,beat:0,prior:0,aim:0,plants:[{},{}],lead:0,trail:0,trailV:0,turnSize:0,stepArc:0,coat:0,coatV:0,windstart:0,glance:0,shift:0,shiftV:0})
  if(bare){z.down=1;z.force=manualDown;z.keepDown=true}
 }
 reset()
 function toggle(){
  if(z.busyHands||z.action>.02)return
  z.keepDown=false;z.readyToRun=false
  if(z.down>.55||z.force){z.force=false;z.manual=true;z.still=2;z.fast=0}
  else{z.force=true;z.manual=false;z.pull=-1;z.fall=0;z.windstart=z.down}
 }
 // Wind can start the next automatic catch. A deliberate interaction
 // while bareheaded has priority until the next run, or a manual Y.
 function reserve(hands=true){
  z.busyHands=!!hands
  if(!hands)return
  if(z.down>.55||z.fall>=0){
   z.keepDown=true;z.readyToRun=z.pace<1.5;z.manual=false
  }
  if(z.pull>=0){z.pull=-1;z.arrange=0}
  z.still=0
 }
 function advance(h,input){
  const {speed,ds,grade,turn,air,impact,action,mode,wave,look,still}=input
  const accel=(speed-z.pace)/h
  z.time+=h;z.pace=speed;z.turn=turn;z.action=action;z.mode=mode;z.air=air;z.impact=impact;z.aim=look
  const follow=(a,b,k)=>mix(a,b,1-exp(-k*h))
  z.grade=follow(z.grade,grade,10)
  advanceGait(z,h,speed,ds,air)
  z.breath=follow(z.breath,z.run*z.weight,z.run>.5?1.8:1.16)
  z.beat+=h*(.84+z.breath*.4)
  const motion=still?.32:1
  spring(z,'brake',max(-.72,min(1,-accel*.093))*motion,h,15,.65)
  // Eyes arrive first. Shoulder and loaded pack follow without changing the movement controller.
  const yaw=input.yawRate??turn
  z.lead=follow(z.lead,yaw,27)
  z.glance=follow(z.glance,z.lead,19)
  spring(z,'bank',turn*motion,h,15,.92)
  spring(z,'trail',z.lead*motion,h,12,.78)
  spring(z,'coat',z.trail*motion,h,9,.64)
  spring(z,'shift',z.weight*(.46*z.bank+.54*z.trail),h,19,.86)
  const pivot=Math.abs(yaw)*h*9
  z.turnSize=follow(z.turnSize,(1-z.weight)*ease((Math.abs(yaw)-.08)*2),18)
  z.stepArc=(z.stepArc+pivot*.81)%1
  
  spring(z,'swing',z.bank*(.26+.74*z.weight),h,9,.6)
  spring(z,'tail',motion*(z.run*.48+.18*sin(4*PI*z.phase)*z.weight-.56*z.brake+.35*impact),h,14,.57)
  z.wind=motion*(.23+.11*sin(z.time*1.17)+.08*sin(z.time*3.13)+z.run*.57)
  const moving=ds>.0001||speed>.26||air>.05, intent=wave>.01||action>.02||input.climb||air>.05
  if(intent&&!z.busyHands){reserve();z.busyHands=false}
  const busy=!!(intent||z.busyHands||abs(turn)>.14)
  if(speed<1.5)z.readyToRun=true
  z.fast=speed>2.15&&!busy?min(.73,z.fast+h):max(0,z.fast-h*2)
  if(z.keepDown&&z.readyToRun&&z.fast>.70&&!busy){
   z.keepDown=false;z.readyToRun=false
  }
  z.still=moving||busy?0:z.still+h
  if(z.fast>.70&&z.pull<0&&z.fall<0&&z.down<.1){z.fall=0;z.manual=false;z.windstart=z.down}
  if(z.fall>=0){
   z.fall+=h
   z.down=mix(z.windstart,1,ease(z.fall/.694))
   if(z.fall>=.72){z.down=1;z.fall=-1}
  }
  if(z.pull>=0&&(moving||busy||z.force)){
   z.pull=-1;z.manual=false;z.arrange=0
  }
  if(z.pull<0&&z.fall<0&&!z.force&&!z.keepDown&&!busy&&z.still>(z.manual?.08:.72)&&z.down>.55){
   z.pull=1.12;z.manual=false
  }
  if(z.pull>=0){
   z.pull+=h;z.latch=z.pull
   z.down=lower72(z.pull)
   z.arrange=ease((z.pull-2.76)/.17)*(1-ease((z.pull-2.93)/.26))
   if(z.pull>3.83){z.pull=-1;z.down=0;z.arrange=0}
  }else if(z.fall<0){
   z.down=follow(z.down,z.force||z.down>.55?1:0,12)
  }
  z.blend=follow(z.blend,z.pull>=0?1:0,z.pull>=0?28:21)
  z.detail=air>.12?'jump':action>.06?mode:z.pull>=0?'pull':z.fall>=0?'wind':z.turnSize>.28?'turn':z.weight<.09?'idle':z.run>.46?'run':'walk'
 }
 return {z,advance,reset,toggle,reserve}
}
