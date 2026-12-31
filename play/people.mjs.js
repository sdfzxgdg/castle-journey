import {wardrobe,dresses} from './art/wardrobe.mjs.js'
const {sin,cos,PI,min,max,exp,hypot,acos,atan2,abs}=Math,tau=2*PI
const mix=(a,b,f)=>a+(b-a)*f,limit=x=>min(1,max(0,x))
const ease=x=>limit(x)**2*(3-2*limit(x))
// Poseable local workers. +Z is forward. Positions are local to their street.
// Times may jump while a different district is active. The gait is driven by
// metres actually walked, while eye contact, labour and breathing use time.
export function person(T,scene,baker=false,role=0){
 if(!dresses[role])role=1
 const cut=baker?0:role||5,bread=cut===0,letter=cut===1,haul=cut===2,engine=cut===3,smith=cut===4
 const {sew,face,body,limbs,build}=wardrobe(T,cut)
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 const root=group(scene),chest=group(root,0,.866,0),head=group(chest,0,.48,.008)
 root.name=['麵包師','郵差','碼頭工','機修師','打鐵師','田間人家','木匠','揀花人'][cut]
 head.scale.setScalar(haul?1.13:bread?1.105:letter?1.061:1.08)
 const eyes=face(head)
 const legs=[],arms=[]
 body(chest,legs)
 for(let s of [-1,1]){
  const leg=group(root,s*(.095+.017*(haul||smith)),.816),knee=group(leg,0,-.365),shoe=group(knee,0,-.358)
  const arm=group(chest,s*(smith?.21:.183*build),.316),elbow=group(arm,0,-.249)
  const palm=limbs(leg,knee,shoe,arm,elbow,s)
  legs.push({s,leg,knee,shoe});arms.push({s,arm,elbow,palm})
 }
 let tool=null
 if(smith||engine){
  tool=group(arms[0].elbow,0,-.268,0)
  tool.visible=false
  sew(tool,'implement',(b,{seam})=>{
   if(smith){
    b.beam([0,0,-.082],[0,0,.305],.017,0x7a4427,10,.013)
    b.box(0,0,.286,.078,.117,.086,0x504d48)
    b.box(0,-.049,.286,.08,.027,.087,0x847b69)
    b.box(0,.067,.286,.047,.026,.063,0x393d3e)
    b.beam([0,0,.325],[0,0,.34],.016,0x9f6c3b,10)
   }else{
    b.box(0,0,.067,.021,.022,.25,0x616264)
    b.box(0,0,.068,.018,.024,.199,0x797b75)
    for(const s of [-1,1])seam([[0,0,s*.11+.067],[s*.024,0,s*.13+.067],[s*.025,0,s*.168+.067]],.011,0x767d78)
   }
  })
 }
 let phase=0,amp=0,oldT=0,blow=false
 // Solve in a vertical plane through the shoulder and wrist. As the tool
 // rises it pitches back, with the handle anchored between the fingers.
 function reach({arm,elbow},h,z,toolTilt,w){
  const y=chest.rotation.x,lead=.316*sin(y),down=chest.position.y+.316*cos(y)-h
  const a=.249,b=.268,dist=hypot(down,z-lead)
  const bend=-acos(min(.99998,max(-.982,(dist**2-a*a-b*b)/(2*a*b))))
  const shoulder=-atan2(z-lead,down)-atan2(b*sin(bend),a+b*cos(bend))-y
  arm.rotation.x=mix(arm.rotation.x,shoulder,w);arm.rotation.z*=1-w
  elbow.rotation.x=mix(elbow.rotation.x,bend,w);elbow.rotation.z*=1-w
  if(toolTilt!=null)tool.rotation.x=-toolTilt-arm.rotation.x-bend-y
 }
 function animate(t,distance=0,hello=0,idle=false,work=0,shield=0,rest=0){
  const dt=max(.001,min(.1,t-oldT));oldT=t
  const stride=min(1,max(0,distance)/(1.77*dt)),walking=distance>0?min(1,.48+stride*.55):0
  amp+=(walking-amp)*(1-exp(-dt*15));phase=(phase+distance/(haul?1.12:1.27))%1
  const gait=tau*phase,breath=sin(t*(1.77+.053*cut)+cut)
  const wave=ease(hello),knead=bread?1:cut===7?.93*(1-amp):0
  const working=limit(work)*(1-amp)*(1-wave),sway=(1-amp)*(1-working)
  const impact=cos(t*3.8),lift=(1-impact)*.5
  const stoop=working*(smith?.133-.096*lift:engine?.274+.058*sin(t*3.6):.309+.065*breath)
  const shift=.015*sway*sin(t*.8+cut)
  chest.position.set(shift,.866-.035*amp+.018*amp*cos(gait*2+.31)+.005*breath*(1-working),0)
  chest.rotation.set(.09*stride+knead*(.148+.049*cos(t*4.2)-wave*.15)+stoop,
    .113*amp*sin(gait)+.054*sway*sin(t*.7+cut),.038*amp*cos(gait)-shift*.92)
  head.rotation.y=(-knead*.2+.109*sin(.873*t+cut*.5)+.057*sin(t*.38+1.63*cut))*(1-wave)-working*.21
  head.rotation.x=.018*breath+.138*wave+knead*(.273-.362*wave+.068*sin(t*3.9))+working*(.227-(smith?.21*lift:0))
  head.rotation.z=(.034*breath+.056*wave)*(1-working)
  // A forearm above the brow shields the eyes in rain. At rest, stretch
  // the shoulders and set hands at the waist. Yield to conversation.
  const cover=limit(shield)*(1-wave),relax=limit(rest)*(1-wave)*(1-amp)
  head.rotation.x+=.16*cover-.124*relax
  chest.rotation.x+=.083*cover-.072*relax
  const blink=t%(3.72+cut*.147),u=t%5.031
  eyes.scale.y=1-.942*max(0,1-abs(blink-.34)*11.6,1-abs(u-4.71)*16.2)
  eyes.position.x=.0024*sin(t*1.3+cut)*(1-wave)-working*.0016
  for(const {s,leg,knee,shoe} of legs){
   const u=(phase+(s<0?.5:0))%1,push=.565,r=limit((u-push)/(1-push)),toe=sin(PI*r)
   const z=(u<push?.5-u/push:ease(r)-.5)*push*(haul?1.12:1.27)*amp+s*.028*sway
   const down=.723-(.044-.019*cos(gait*2+.1)+.108*toe)*amp-.002
   const b=acos(min(.99999,max(-1,(down*down+z*z-.365**2-.358**2)/(2*.365*.358))))
   leg.rotation.x=-atan2(z,down)-atan2(.358*sin(b),.365+.358*cos(b))
   knee.rotation.x=b;shoe.rotation.x=-leg.rotation.x-b+.93*toe*(.58-r)*amp
   leg.position.y=.093+down+.108*toe*amp
   leg.rotation.z=-.07*shift
  }
  for(const limb of arms){
   const {s,arm,elbow}=limb,hi=s<0?wave:0
   const bag=letter&&s>0,lean=bag?.256:0
   arm.rotation.x=.49*amp*s*sin(gait+.19)-.94*hi+.031*breath-lean
   arm.rotation.z=s*(.125+hi*.98+.031*sin(t*1.5)+lean)
   elbow.rotation.x=-.182-.33*amp-hi*1.19-lean
   elbow.rotation.z=s*(hi*(.36+.407*sin(t*10.7))-.094-.05*breath)
   if(cover>.001&&s<0){
    reach(limb,1.487,.229+.013*breath,null,cover)
    elbow.rotation.z+=.41*cover
   }else if(relax>.001){
    reach(limb,.96+.013*breath,.122,null,relax)
    arm.rotation.z+=s*.58*relax;elbow.rotation.z-=s*1.09*relax
   }else if(knead){
    const roll=.5+.5*sin(t*4.2+s*.31)
    reach(limb,.878+.038*roll,.338+.123*roll,null,knead*(1-hi))
   }else if(working>.001){
    if(smith&&s<0){
     const tilt=lift*1.261
     reach(limb,.9425+.537*lift-.286*sin(tilt),.69-.193*lift-.286*cos(tilt),tilt,working)
    }else if(engine&&s<0){
     const tilt=.49+.52*sin(t*3.6)
     reach(limb,1.046-.17*sin(tilt),.626-.17*cos(tilt),tilt,working)
    }else if(s<0||!smith){
     reach(limb,engine?1.054:.793+.087*cos(2.61*t+s),engine?.471:.368+.071*sin(2.61*t+s),null,working)
    }
   }
  }
  if(tool)tool.visible=working>.81
  // Pose the mesh after the original shoulder/elbow solver. A tool is
  // still anchored exactly .268 m from the elbow in its working frame.
  for(const {s,palm} of arms){
   const press=knead?.704+.274*sin(t*4.2+s*.31):working*.777
   const grip=s<0&&tool?ease((working-.423)/.381):0
   palm(.64+.13*amp+.116*breath,s<0?wave:0,press,tool?.rotation.x,grip)
  }
  blow=smith&&working>.98&&impact>.94
 }
 return {root,chest,head,eyes,legs,arms,tool,animate,get blow(){return blow}}
}
