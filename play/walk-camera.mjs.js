// A swept camera arm for walking and framing a portrait. Pull in immediately, release gradually.
const {sin,cos,max,min,hypot,exp}=Math
const clamp=(a,b,c)=>max(b,min(c,a))
// A walkable shrub does not belong in the physics grid. For an opening
// portrait only, bound nearby sprays from the actual visible instance
// transforms. Neither a new draw nor a change to the hedge is needed.
function lowFoliage(T,scene,p,radius){
 const boxes=[]
 if(!scene)return boxes
 const area=new T.Sphere(new T.Vector3(p.x,p.y+.85,p.z),radius)
 const pose=new T.Matrix4(),sphere=new T.Sphere(),box=new T.Box3()
 scene.traverseVisible(o=>{
  if(!o.isInstancedMesh||!o.geometry.userData.lowLeaves||!o.material.visible)return
  if(o.boundingSphere&&!area.intersectsSphere(sphere.copy(o.boundingSphere).applyMatrix4(o.matrixWorld)))return
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,pose);pose.premultiply(o.matrixWorld)
   if(!area.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(pose)))continue
   box.copy(g.boundingBox).applyMatrix4(pose)
   if(box.max.y>p.y+.48&&area.intersectsBox(box)){
    const leaf=new T.Mesh(g,o.material)
    leaf.matrixWorld.copy(pose)
    boxes.push({box:box.clone(),leaf})
   }
  }
 })
 return boxes
}
const openings=[]
for(const rise of [0,.145,.295,.46,.622,.714])for(const spin of [0,-.18,.18,-.36,.36,-.56,.56,-.79,.79,-1.04,-1.25,-1.48]){
 openings.push({spin,rise,cost:Math.abs(spin)+1.77*rise})
}
openings.sort((a,b)=>a.cost-b.cost)
export function walkingCamera(T,ground,water,blocked,scene){
 const center=new T.Vector3(),ideal=new T.Vector3(),arm=new T.Vector3()
 let rail=0,pivot=null,bias=0,freeAz=null
 let opening=0,widest=0,lens=63
 let length=0,zoom=1,want=1,live=false,offset=0,eye=0,ry=0,snap=false,hidden=false
 function reset(){opening=0;widest=0;lens=63;rail=0;pivot=null;bias=0;live=false;hidden=false;offset=0;length=0;snap=false;freeAz=null}
 function wheel(n){widest=1;want=clamp(want*exp(n*.0017),.258,1.92)}
 function update(dt,camera,focus,p,v,az,el,context){
  const ease=n=>1-exp(-n*dt),{shop,porch,side,near,roof}=context
  zoom+=(want-zoom)*ease(15)
  const close=clamp((.69-zoom)/.44,0,1)
  const jump=v.footAirborne?max(0,v.eye.y-1.585-p.y):0
  // On the approach from the sheep lane use the longer arm only until
  // the player has walked up to the landing. An orbit releases the shot.
  // Both the arm and the shoulder continue to use the swept volume below.
  let intro=0
  if(context.approach){
   const dx=context.approach.x-p.x,dz=context.approach.z-p.z
   const delta=az-Math.atan2(dx,dz)
   const turn=Math.abs(Math.atan2(sin(delta),cos(delta)))
   widest=max(widest,clamp((34-hypot(dx,dz))/18,0,1),
    clamp((turn-.08)/.41,0,1),clamp((Math.abs(el-.087)-.035)/.21,0,1))
   intro=1-widest*widest*(3-2*widest)
  }
  opening=live?opening+(intro-opening)*ease(8.2):intro
  const width=clamp(((camera.aspect||1)-.34)/1.07,.18,1)
  az+=.168*opening*width
  el-=.107*opening
  const portrait=context.portrait
  // Keep the normal wall sweep as we make headroom for taller companions.
  const wide=shop||context.localBlock?0:(portrait?.wide??0)
  const baseline=portrait?p.y+.651+.292*portrait.focus+.76*wide:p.y+.842+porch*.34+close*.25+.675*opening
  if(!live||portrait?.entering||Math.abs(eye-baseline)>1.1){eye=baseline;ry=0}
  eye+=(baseline-eye)*ease(24)
  ry+=(jump*.67-ry)*ease(jump>ry?21:13)
  const y=eye+ry
  let reach=(shop?min(2.6,3.85*zoom):near?3.22*zoom:(3.88+porch*4.2)*zoom)
  if(context.pair&&!shop)reach=max(reach,4.32*zoom)
  reach+=6.29*opening
  if(portrait)reach=shop?2.51:3.05+.94*wide
  // Only the outdoor portrait uses the pair midpoint. Do not move either
  // traveller to fit a shot. Telephoto framing returns to the photographer.
  const mate=portrait&&context.mate
  const together=mate&&Math.abs(mate.y-p.y)<.6?(1-portrait.focus)*clamp((2.3-hypot(mate.x-p.x,mate.z-p.z))/.65,0,1):0
  if(together)reach+=together*(camera.aspect<1?1.04:.36)
  const {parked:s,hullRadius:R}=context
  let include=context.hull,elbow=1,shoulder=0,weight=0
  if(s){
   // On either side of the ladder, approach the tangent from outside.
   // A walk around the foot of the castle should never enter the cockpit.
   const dx=p.x-s.x,dz=p.z-s.z,d=hypot(dx,dz)
   const distance=max(.05,d),guard=min(R-.26,d-.22)
   include=(x,b,z)=>b<s.y+(s.mini?6.6:10.7)&&b>s.y-.15&&hypot(x-s.x,z-s.z)<guard
   const wrap=a=>Math.atan2(sin(a),cos(a))
   const angle=Math.atan2(dx,dz),phi=wrap(az-angle)
   const radius=min(distance-.06,R-.066),len=max(.12,reach*cos(el))
   const clearance=Math.sqrt(max(0,distance*distance-radius*radius))
   const limit=len>=clearance?clearance/distance:(distance*distance+len*len-radius*radius)/(2*distance*len)
   const cone=Math.acos(clamp(limit,-1,1))
   const rim=cone+min(.096,cone*.54)
   // Use coordinates on the free arc, not a shortest-angle interpolation
   // across the castle. Hold our side through the centre of the blind
   // sector so tiny stick reversals cannot send us around the other side.
   let desired=az
   if(rim>0){
    const tau=Math.PI*2
    const positive=theta=>theta<0?theta+tau:theta
    const last=pivot==null?phi:wrap(pivot-angle)
    if(!bias||Math.abs(phi)>min(.61,rim*.84))bias=Math.sign(phi)||Math.sign(last)||1
    const wanted=Math.abs(phi)<rim?positive(bias*rim):positive(phi)
    const from=clamp(positive(last),rim,tau-rim)
    desired=angle+(pivot==null?wanted:from+clamp(wanted-from,-dt*4.12,dt*4.12))
    const strength=clamp(.38+1.55*(rim-Math.abs(phi)),0,1)*clamp(rim*1.55,0,1)
    rail=live?rail+(strength-rail)*ease(9):strength
    pivot=desired
   }else{
    bias=0;rail*=1-ease(9)
    if(pivot!==null){
     const delta=wrap(az-pivot)
     desired=pivot+clamp(delta,-dt*4.46,dt*4.46)
     pivot=Math.abs(delta)>dt*4.46?desired:null
    }
   }
   az=desired
   reach*=1-.13*rail
   el+=.123*rail
   elbow=clamp((d-R-.27)/2.85,0,1)*clamp((Math.abs(phi)-rim-.19)*1.77,0,1)
   // Along the ladder, turn the shoulder out from the parked belly. Keep
   // the player's intended bearing, and return smoothly to the usual arm
   // as soon as the side of the vessel is outside the walking corridor.
   if(!s.mini&&!shop&&Math.abs(p.y-s.y)<3.8){
    const outer=(dz*sin(az)-dx*cos(az))/distance
    const local=clamp((R+4.06-d)/3.36,0,1)
    const across=clamp((Math.abs(outer)-.38)/.57,0,1)
    weight=local*local*(3-2*local)*across*across*(3-2*across)
    // A portrait phone has much less lateral field. Keep the traveller
    // in the middle 28% even on a narrow view or a short zoom.
    shoulder=Math.sign(outer)*min(1.01,.151*reach*clamp(camera.aspect||1,.32,1.74))
   }
  }else{rail=0;bias=0;pivot=null}
  const targetOffset=portrait?0:(1-close)*((side+.695*opening*width)*(1-rail)*elbow*(1-weight)+shoulder*weight)
  offset=portrait?0:live?offset+(targetOffset-offset)*ease(8):targetOffset
  center.set(p.x,y,p.z)
  // Detached rooms have their own datum and wall volumes. Never test them
  // against the continent directly below their local coordinates.
  const obstruct=context.localBlock||((x,b,z)=>b<ground(x,z)+.24||b<water(x,z)+.22||include?.(x,b,z)||blocked(x,b-.13,z,.185,.29))
  if(!portrait)freeAz=null
  // A fence beside the centre of the lens can still run right across the
  // second traveller's eyes. Only on the first outdoor V, try short sweeps
  // from both faces. Keep the first clear composition and hand control
  // straight back. No new offset while the player is dragging or zooming.
  if(portrait?.entering&&portrait.align&&!s&&!context.localBlock&&!portrait.focus){
   const pair=together>.45,faces=pair?[mate,p]:[p]
   const dx=pair?mate.x-p.x:0,dz=pair?mate.z-p.z:0
   const bushes=lowFoliage(T,scene,p,reach+1.05)
   // The bounding boxes of a tilted spray include a lot of empty air.
   // Check just the handful of nearby instances against the real sightline,
   // not the entire forest or the imaginary arm between the travellers.
   const ray=new T.Raycaster(),hits=[]
   const leaves=(face,level,x,h,z,u=0,v=0)=>{
    ray.ray.origin.set(x,h,z)
    const d=ray.ray.direction.set(face.x+u,face.y+level,face.z+v).sub(ray.ray.origin)
    ray.far=d.length()-.052
    d.normalize()
    for(const {box,leaf} of bushes){
     if(!ray.ray.intersectsBox(box))continue
     hits.length=0
     leaf.raycast(ray,hits)
     if(hits.length)return true
    }
    return false
   }
   let fallback,lowest=Infinity
   const survey=(spin,rise,cost)=>{
    const angle=az+spin,t=el+rise,c=cos(angle),a=sin(angle),span=dz*a-dx*c
    if(pair&&Math.abs(span)<.69||t>.81)return false
    const shift=clamp(span*.5,-.8,.8)*together
    const X=p.x-c*shift,Z=p.z+a*shift
    const x=X-a*reach*cos(t),z=Z-c*reach*cos(t),h=y+reach*sin(t)
    // Check the same shoulder, arm and near-pivot ray as the live rig,
    // including the original unshifted pivot used by the wall guard.
    const clear=(u,b,v,toX,toH,toZ)=>{
     const n=Math.ceil(hypot(u-toX,b-toH,v-toZ)/.155)
     for(let k=1;k<=n;k++){
      const f=k/n
      const x=u+(toX-u)*f,h=b+(toH-b)*f,z=v+(toZ-v)*f
      if(obstruct(x,h,z))return false
     }
     return true
    }
    if(!clear(p.x,y,p.z,X,y,Z)||!clear(X,y,Z,x,h,z))return false
    if(!clear(p.x,y,p.z,p.x-a*2.4*cos(t),y+2.4*sin(t),p.z-c*2.4*cos(t)))return false
    let covered=0
    for(const face of faces){
     if(!clear(face.x,face.y+.86,face.z,x,h,z)||!clear(face.x,face.y+.57,face.z,x,h,z))return false
     if(bushes.length){
      for(const side of [0,-.134,.134]){
       for(const level of [.79,.87,.95,1.03,1.11]){
        if(leaves(face,level,x,h,z,c*side,-a*side))covered+=(side||level===.79)?1:2
       }
      }
     }
    }
    if(covered){
     const penalty=covered*2+cost
     if(penalty<lowest){lowest=penalty;fallback={spin,rise,cost}}
     return false
    }
    return true
   }
   if(pair||bushes.length){
    const chosen=openings.find(a=>survey(a.spin,a.rise,a.cost))||fallback
    if(chosen?.cost){
     az+=chosen.spin;el+=chosen.rise
     portrait.align(chosen.spin,el)
    }
   }
  }
  if(portrait&&!s){
   // Survey rays originate on the subject, in the same coordinate system
   // as the real wall/floor tests. At the elbow of a kitchen counter the
   // heading facing the child often runs straight into the cupboard.
   if(portrait.entering)freeAz=null
   const base=az
   const seek=min(reach-.036,2.364-.854*portrait.focus)
   const budget=portrait.entering?seek:1.204
   function range(theta,limit){
    const a=sin(theta),b=cos(theta),du=-cos(el)*a,dv=-cos(el)*b,dy=sin(el)
    if(dy<-.36&&context.localBlock&&!context.stairs)limit=min(limit,(y-p.y-.305)/(-dy))
    for(let d=.1;d<limit+.12;d+=.117){
     const u=min(limit,d),x=p.x+u*du,z=p.z+u*dv,h=y+u*dy
     if(obstruct(x,h,z))return max(0,u-.13)
    }
    return limit
   }
   if(range(az,budget)<budget-.012){
    let score=-1e4
    const consider=(theta,cost)=>{
     const span=range(theta,seek+.074)
     const q=Math.min(span,seek)-cost-(span<1.15?1:0)
     if(q>score){az=theta;score=q}
     return span>=seek
    }
    // On an active drag slide along the safe side. Keep the last clear
    // angle only against a wall and release it immediately in free space.
    if(freeAz==null||range(freeAz,1.226)<1.164){
     consider(base,0)
     for(let i=1;i<=24;i++){
      const step=i*Math.PI/24
      const l=consider(base+step,.232*step)
      const r=consider(base-step,.232*step)
      if(l||r)break
     }
    }else az=freeAz
    const turn=Math.atan2(sin(az-base),cos(az-base))
    if(Math.abs(turn)>.00001)portrait.nudge?.(turn)
   }
  }
  if(together&&!s){
   const mid=((p.x-mate.x)*cos(az)+(mate.z-p.z)*sin(az))*.5
   offset=clamp(mid,-.8,.8)*together
  }
  // Shoulder includes its own short sweep so the pivot cannot cross a thin fence.
  let safe=0
  const dx=Math.abs(offset),sign=Math.sign(offset)
  for(let d=0;d<dx;d+=.115){
   const k=sign*min(dx,d+.115)
   if(obstruct(p.x-cos(az)*k,y,p.z+sin(az)*k))break
   safe=k
  }
  if(weight>0&&safe){
   // At a railing the offset point can fit while the first half metre
   // behind it clips the rail. Spend the extra shoulder before shortening
   // the arm to an eye-level cut. Each alternative is inside the sweep.
   const stride=(lean)=>{
    const X=p.x-cos(az)*lean,Z=p.z+sin(az)*lean
    for(let k=.11;k<min(1.21,reach);k+=.173){
     if(obstruct(X-k*sin(az)*cos(el),y+k*sin(el),Z-k*cos(az)*cos(el)))return k
    }
    return 1.21
   }
   const a=safe
   let best=stride(a)
   if(best<1.21)for(const part of [.68,.38,.14,0]){
    const gap=stride(a*part)
    if(gap>best){best=gap;safe=a*part}
    if(best>=1.21)break
   }
  }
  focus.copy(center);focus.x-=cos(az)*safe;focus.z+=sin(az)*safe
  const x=focus.x-reach*cos(el)*sin(az),z=focus.z-reach*cos(el)*cos(az)
  const surface=context.localBlock?context.floor(x,z)+.32:max(ground(x,z)+.55,water(x,z)+.55,roof(x,z))
  ideal.set(x,max(y+reach*sin(el),min(y+reach*.75,surface)),z)
  arm.copy(ideal).sub(focus)
  let cap=arm.length();arm.multiplyScalar(1/max(cap,.001))
  const clear=d=>!obstruct(focus.x+arm.x*d,y+arm.y*d,focus.z+arm.z*d)
  for(let i=.11;i<cap+.12;i+=.12){
   let hi=min(i,cap)
   if(clear(hi))continue
   let lo=max(0,i-.12)
   for(let j=0;j<3;j++){let m=(hi+lo)*.5;if(clear(m))lo=m;else hi=m}
   cap=max(.048,lo-.055);break
  }
  length=!live||portrait?.entering?cap:min(cap,length+max(0,cap-length)*ease(6.8))
  // Out on foot a low rail may leave enough room to look past a hood,
  // though not through the centre of it. Sweep the entire wedge, including
  // the near end of each parallel arm. Keep the bearing chosen by the player.
  let aside=false
  if(!shop&&!portrait&&!context.localBlock&&!close&&length>=.54&&length<1.32&&Math.abs(arm.y)<.49){
   // The parked-hull sensor ends at R+12. Blend well before its edge
   // so walking past that boundary cannot kick the camera sideways.
   const outside=s?clamp((hypot(p.x-s.x,p.z-s.z)-R-7.7)/3.3,0,1):1
   const extra=clamp((1.32-length)/.66,0,1)
   const maxLean=min(.424,.61*length*clamp(camera.aspect||1,.5,1.4))
   const aim=max(0,maxLean-Math.abs(safe))*extra*extra*(3-2*extra)*outside
   let lean=0
   for(let i=0;i<aim;i+=.093){
    const part=min(aim,i+.093),w=part*(Math.sign(safe)||1)
    const a=focus.x-cos(az)*w,b=focus.z+sin(az)*w
    let clear=true
    for(let j=0;j<length+.112;j+=.112){
     const k=min(j,length)
     if(obstruct(a+arm.x*k,y+arm.y*k,b+arm.z*k)){clear=false;break}
    }
    if(!clear)break
    lean=w
   }
   focus.x-=cos(az)*lean;focus.z+=sin(az)*lean
   aside=Math.abs(safe+lean)>=.306
  }
  // A forced retract under a tree must never trap the player in a long lens.
  const sweep=clamp((length-3.87)/max(.01,reach-3.87),0,1)
  lens=opening>.0001?2*Math.atan(Math.tan(63*Math.PI/360)/(1+1.107*opening*sweep))*180/Math.PI:63
  live=true
  const dXZ=hypot(focus.x+arm.x*length-p.x,focus.z+arm.z*length-p.z)
  // At a raised lookout the head is below the camera even with a very
  // short arm. The same swept wall and ceiling limits still apply.
  const limit=context.aboveRail&&y+arm.y*length>p.y+1.695?.091:shop&&reach>1.24?(snap?1.17:.91):aside?(snap?.69:.54):(snap?.865:.635)
  const cut=length<limit||(dXZ<(snap?.60:.45)&&y+arm.y*length<p.y+jump+1.44)
  snap=cut
  if(cut){
   camera.position.copy(v.eye);camera.position.y-=context.eyeDrop||0
   focus.set(sin(az)*cos(el),-sin(el),cos(az)*cos(el)).add(camera.position)
  }else camera.position.copy(focus).addScaledVector(arm,length)
  if(portrait&&!cut)freeAz=az
  hidden=cut
  return !hidden
 }
 return {reset,wheel,update,get lens(){return lens},state:()=>({length,zoom,hidden,live,snap,rail})}
}
