// Build 79 approved silhouette in local bind coordinates. u,v index the
// profile drawing; x is the signed offset from the front-view centre.
// Only the individual RedRunner mesh owns these attributes and transforms.
function fitRunner(T,mesh){
  const src=mesh.geometry, g=new T.BufferGeometry()
  g.name=src.name;g.setIndex(src.index)
  for(const [key,a] of Object.entries(src.attributes)){
    if(key==='position'||key==='normal'){
      const v=new T.BufferAttribute(new Float32Array(a.count*3),3)
      for(let i=0;i<a.count;i++)v.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i))
      g.setAttribute(key,v)
    }else g.setAttribute(key,a)
  }
  const {position:p,surface77:surface,skinIndex}=g.attributes
  if(g.name!=='RedRunner'||p.count!==30164||!surface)throw Error('雅克鹿底模不符')
  const {sin,cos,PI,abs,sign}=Math
  const mix=(a,b,t)=>a+(b-a)*t
  function ease(a,b,v){
    const t=Math.min(1,Math.max(0,(v-a)/(b-a)))
    return t*t*(3-2*t)
  }
  const bell=t=>Math.exp(-t*t)
  function at(v,pairs){
    for(let k=2;k<pairs.length;k+=2)if(v<=pairs[k])
      return mix(pairs[k-1],pairs[k+1],(v-pairs[k-2])/(pairs[k]-pairs[k-2]))
    return pairs.at(-1)
  }
  const put=(i,x,u,v)=>p.setXYZ(i,x/390,(865-v)/390,(870-u)/390)
  const height=[300,-5,378,-11,461,-15,497,-14,548,-14,598,-14,623,-22,663,-36,702,-51,735,-58,753,-49,786,-22,818,-4,840,0,865,0]
  // Foreleg over the lower joint. Carry the hind stifle back under the flank,
  // opening the angle at the hock without narrowing either thigh.
  const fore=[440,0,515,-4,564,-21,590,-32,612,-44,635,-44,663,-36,690,-22,715,-10,742,-6,774,-6,805,-9,822,-15,843,-21,865,-28]
  const aft=[433,-3,501,-3,538,1,573,23,595,54,620,76,644,69,664,57,689,43,714,31,735,22,759,28,784,38,805,40,824,37,842,31,865,18]
  const horn=new T.CatmullRomCurve3([
    [22,563,233],[29,581,207],[39,608,177],[51,643,147],
    [61,685,124],[66,727,109],[63,766,105],[51,798,112]
  ].map(q=>new T.Vector3(...q)))
  // Transport each original ring along the revised sweep with its pigment
  // and growth marks intact. A small inward hook finishes each point.
  for(const [start,side] of [[15229,-1],[17929,1]]){
    let axis=new T.Vector3(1,0,0)
    for(let row=0;row<=96;row++){
      const t=row/96,c=horn.getPoint(t),d=horn.getTangent(t)
      axis.addScaledVector(d,-axis.dot(d)).normalize()
      const normal=new T.Vector3().crossVectors(axis,d)
      const r=(.55+15.4*(1-t**1.63)**.8)*(1+.039*cos(2*PI*(11.6*t+5.7*t*t))*ease(.91,.52,t))
      for(let k=0;k<14;k++){
        const a=k*PI/7,w=c.clone().addScaledVector(axis,r*cos(a)).addScaledVector(normal,r*sin(a))
        put(start+14*row+k,side*w.x,w.y,w.z)
      }
    }
  }
  for(let i=0;i<p.count;i++){
    const mat=surface.getX(i)
    if(mat===1)continue
    const bone=mesh.skeleton.bones[skinIndex.getX(i)].name
    const x=390*p.getX(i),s=sign(x),w=abs(x)
    const u=870-390*p.getZ(i),v=865-390*p.getY(i)
    if(i>=15229&&bone.startsWith('Ear')){
      const t=Math.floor((i-(s<0?16587:19287))/22)/17
      const a=(i-(s<0?16587:19287))%22*PI/11
      const l=sin(PI*t),b=(14*l**.78+7*(1-t)+.3)*cos(a)
      put(i,s*(29+68*t+4*l-.58*b),578+68*t-9*l-.53*b-12*l*(sin(a)-.95*Math.max(0,sin(a))**4),251-58*t-3*l-.815*b)
      continue
    }
    if(i>=15229&&bone==='Brush'){
      const t=Math.floor((i-21389)/32)/18
      put(i,(x-3*t*t)*.94,u-11*t-5*sin(t*PI),v-5+15*t)
      continue
    }
    // Shared envelope for body, pad, breast collar and girth so the straps
    // remain seated on the same cross sections while changing proportions.
    const rear=ease(808,919,u)
    const mid=at(v,height)
    const front=at(v,fore)*ease(604,697,u)*ease(867,777,u)
    const back=at(v,aft)*ease(838,925,u)*ease(1149,1065,u)
    let U=u+front+back,V=v+mid
    const hock=ease(590,680,v)
    U+=mix((u-710)*.13,(u-1063)*.135,rear)*hock
    const wrist=ease(614,740,v)*ease(827,789,v)
    U+=wrist*mix((u-715)*.10,(u-1063)*.06,rear)
    const haunch=ease(850,957,u)*ease(1124,1012,u)*ease(478,606,v)*ease(681,608,v)
    U+=26*bell((u-1062)/80)*bell((v-573)/33)
    V-=haunch*10
    V+=ease(780,737,u)*ease(638,691,u)*ease(535,624,v)*ease(688,620,v)*8
    let X=x*(1-.09*ease(890,1060,u)*ease(625,492,v))
    const leg=ease(539,673,v)
    X=mix(X,s*(mix(43,46,rear)+(w-mix(54,58,rear))*1.16),leg)
    // Centre the seat between the shoulder and croup. The throat of the
    // girth stays at the original attachment behind the foreleg.
    if(mat>=4&&mat<=6){
      V-=ease(368,477,v)*ease(552,506,v)*ease(736,815,u)*6
      V+=ease(403,331,v)*12+ease(339,301,v)*12
      X*=1+.015*ease(474,395,v)
    }
    // Lift the chin and tip the bridge up. All parts of the head including
    // the wet nose, lip seam and eyelids share one spatial deformation.
    const head=ease(781,630,u)*ease(526,356,v)
    const brow=ease(590,535,u)
    const lift=at(u,[445,58,475,58,510,49,535,37,550,31,580,22,615,16,685,7,753,4])
    const jaw=ease(260,356,v)
    const skull=u-at(u,[450,1,475,5,510,1,550,7,576,16,591,29,616,44,644,43,678,28,739,14,790,0])
    U=mix(U,skull+2*ease(277,340,v)*brow+4*ease(521,461,u),head)
    V=mix(V,v-lift-jaw*(1-brow)*14+11*ease(305,260,v)*ease(622,563,u)+13*ease(529,467,u)*ease(351,313,v),head)
    X*=1-head*(.18-.063*ease(512,460,u))
    // Round the cheek around the inner canthus and bring the iris toward
    // the bridge for visibility from the front as well as the side.
    const socket=bell((u-549)/30)*bell((v-281)/26)
    X+=s*(.28*(u-548)-1.8)*socket*ease(17,31,w)
    if(mat===2){
      X+=s*(1.7+.06*(w-41))
      U-=1.35
      V+=.103*(v-281)-.17*(u-548)-2.3
    }
    // Carry the girth over the barrel. Tuck the tail beneath the croup.
    const keel=bell((U-722)/94)*bell((V-591)/54)
    V+=14*keel+9*bell((U-812)/104)*bell((V-550)/63)
    V-=14*bell((U-964)/85)*bell((V-581)/59)
    U+=19*ease(754,650,U)*bell((V-529)/77)*ease(603,655,U)
    // A continuous wither flowing into a forward-reaching brisket. Use
    // the same section warp on the shoulder strap and front of the saddle.
    const h=U,k=V
    const throat=ease(499,568,h)*ease(826,698,h)
    U-=throat*(22*bell((k-380)/87)+11*bell((k-445)/65))
    U-=30*bell((h-704)/60)*bell((k-302)/59)
    V+=14*bell((h-719)/62)*bell((k-337)/68)
    X*=1-.06*throat*bell((k-391)/78)
    // Separate the mass of the chest from the weight-bearing forelimb.
    // Move the elbow towards the shoulder while keeping the hoof planted.
    const elbow=bell((h-704)/59)*bell((k-605)/58)
    U+=18*bell((h-646)/49)*bell((k-585)/45)-10*elbow
    U+=.22*(h-710)*elbow
    U-=18*bell((h-636)/39)*bell((k-537)/39)
    const carpus=bell((h-708)/64)*bell((k-655)/57)
    U+=carpus*(5+.36*(h-706))
    X+=s*4*carpus*ease(37,64,abs(X))
    V-=33*bell((h-662)/69)*bell((k-603)/73)
    V-=13*bell((h-762)/102)*bell((k-604)/54)
    X+=s*ease(27,60,abs(X))*(6*elbow+3*bell((h-713)/42)*bell((k-545)/69))
    // Smooth the croup into the thigh and retain a projecting hock.
    const thigh=bell((h-1084)/62)*bell((k-576)/30)
    U+=21*thigh+6*bell((h-1096)/60)*bell((k-521)/55)
    U+=5*bell((h-1103)/29)*bell((k-657)/16)
    U-=8*bell((h-1091)/45)*bell((k-778)/61)
    V+=11*bell((h-945)/85)*bell((k-561)/58)
    X+=s*ease(21,59,abs(X))*6*bell((h-1032)/73)*bell((k-568)/62)
    // The muzzle rises into the cheeks. The lower lip is slightly lower
    // at the philtrum than at the corner of the mouth.
    if(k<371&&h<600){
      const snout=ease(550,479,h)
      V+=8*snout*bell((k-295)/15)-4*bell((h-504)/23)*bell((k-303)/18)
      V-=6*bell((h-552)/32)*bell((k-319)/20)
      U-=5*snout*bell((k-294)/57)
      U+=4*bell((h-544)/25)*bell((k-251)/38)
      X*=1+.075*snout+.047*socket
      if(mat===2){
        V+=1.7-.055*(h-542)
        U+=.088*(h-542)
      }
    }
    if(mat>=4&&mat<=6){
      // Seat pommel and cantle stand clear of the dip in the middle.
      V+=13*bell((h-913)/59)*bell((k-355)/38)
      if(i>=29744)U-=5*ease(604,542,k)
      if(i>=24221&&i<=24356||i>=27508&&i<=27643)
        X-=s*3*ease(336,322,k)
    }
    // Preserve the existing riding controller's seat contact at (1.326,-.079).
    if(i>=23487&&i<=24220||i>=26774&&i<=27507){
      V-=14.35*ease(69,19,abs(X))*ease(67,13,abs(U-900.81))
    }
    if(V>810)V+=6*ease(810,860,V)
    put(i,X,U,Math.min(865,V))
  }
  // The plate has a single girth with a buckle and no hanging irons.
  const indices=[], neighbours=Array.from({length:14589},()=>new Set())
  for(let i=0;i<src.index.count;i+=3){
    const a=src.index.getX(i),b=src.index.getX(i+1),c=src.index.getX(i+2)
    if(a>=25696&&a<26209||a>=28983&&a<29496)continue
    indices.push(a,b,c)
    if(a<14589&&b<14589&&c<14589){
      neighbours[a].add(b).add(c)
      neighbours[b].add(a).add(c)
      neighbours[c].add(a).add(b)
    }
  }
  g.setIndex(indices)
  // Fair only the limb transitions of the original contiguous skin. Do
  // not average across seams, hooves, face, hardware or supporting feet.
  const temp=new Float32Array(p.array.length)
  for(let n=0;n<8;n++){
    temp.set(p.array)
    for(let i=0;i<neighbours.length;i++){
      const h=870-390*p.getZ(i),k=865-390*p.getY(i)
      if(k<450||k>735||!neighbours[i].size)continue
      const t=.68*ease(450,559,k)*ease(735,654,k)*Math.max(ease(837,754,h),ease(876,977,h))
      for(let j=0;j<3;j++){
        let sum=0
        for(const a of neighbours[i])sum+=temp[3*a+j]
        p.array[3*i+j]=mix(temp[3*i+j],sum/neighbours[i].size,t)
      }
    }
  }
  // Fit the centre strap to the *faired* brisket, including the projecting
  // clasp. Preserve leather depth along the centreline and the buckle.
  for(let i=29497;i<p.count;i++){
    const x=p.getX(i),v=865-390*p.getY(i)
    if(v<473||v>605)continue
    const lift=at(v,[473,0,484,2,498,4,511,10,522,16,534,15,548,8,558,1,572,0,605,0])
    p.setZ(i,p.getZ(i)-ease(.081,.028,abs(x))*lift/390)
  }
  // Re-seat each longitudinal ring on the continuous chest surface by
  // intersecting its centre ray with the mesh, retaining section thickness.
  const middle=[]
  for(let j=0;j<indices.length;j+=3){
    const a=indices[j],b=indices[j+1],c=indices[j+2]
    if(a>=14589||b>=14589||c>=14589)continue
    if(Math.min(p.getX(a),p.getX(b),p.getX(c))>0||
       Math.max(p.getX(a),p.getX(b),p.getX(c))<0)continue
    middle.push(j)
  }
  function chestAt(y) {
    let hit=-Infinity
    for(const j of middle){
      const a=indices[j],b=indices[j+1],c=indices[j+2]
      if(a>=14589||b>=14589||c>=14589)continue
      const x0=p.getX(a),x1=p.getX(b),x2=p.getX(c)
      if(Math.min(x0,x1,x2)>0||Math.max(x0,x1,x2)<0)continue
      const y0=p.getY(a),y1=p.getY(b),y2=p.getY(c)
      const D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
      if(abs(D)<1e-10)continue
      const u=(-x0*(y2-y0)-(x2-x0)*(y-y0))/D
      const v=((x1-x0)*(y-y0)+x0*(y1-y0))/D
      if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)
        hit=Math.max(hit,p.getZ(a)*(1-u-v)+p.getZ(b)*u+p.getZ(c)*v)
    }
    return hit
  }
  for(let a=29744;a<29996;a+=12){
    let y=0,z=0
    for(let j=a;j<a+12;j++){y+=p.getY(j)/12;z+=p.getZ(j)/12}
    const target=chestAt(y)
    if(!Number.isFinite(target))continue
    const follow=ease(29996,29936,a)*ease(29744,29792,a)
    const delta=(target+.005-z)*follow
    for(let j=a;j<a+12;j++)p.setZ(j,p.getZ(j)+delta)
  }
  mesh.geometry=g
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
}

// Kin52 computes the planted targets from these pivots. Reset in mesh
// coordinates before makeLeg records the lengths, never in world space.
function fitPivots(mesh,j){
  for(const s of [-1,1]){
    const side=s<0?'L':'R'
    j['Lid'+side].userData.rest.set(.087*s,1.565,.840)
    j['Ear'+side].userData.rest.set(.076*s,1.579,.745)
    for(const front of [true,false]){
      const key=(front?'F':'H')+side
      const chain=front?[[.971,.396],[.683,.314],[.434,.423],[.091,.412]]
                       :[[.977,-.431],[.690,-.307],[.490,-.555],[.095,-.484]]
      for(let i=0;i<4;i++){
        const [y,z]=chain[i]
        j[key+i].userData.rest.set((front?.110:.118)*s,y,z)
      }
    }
  }
  const {bones,boneInverses}=mesh.skeleton
  for(let k=0;k<bones.length;k++){
    const b=bones[k],r=b.userData.rest
    b.position.copy(r)
    if(b.parent.isBone)b.position.sub(b.parent.userData.rest)
    boneInverses[k].makeTranslation(-r.x,-r.y,-r.z)
  }
}

// Keep the inherited tack, hoof and horn surfaces. Only the short coat and
// the iris get new shading. Fibres use bind coordinates, so turning the head
// never slides a screen-space pattern over the cheeks.
function coatAndEyes(T,mesh){
  const g=mesh.geometry,mat=mesh.material
  const aperture=new Float32Array(2*g.attributes.position.count).fill(3)
  for(const start of [16983,19683]){
    for(let i=0;i<420;i++){
      const r=.001+.999*Math.floor(i/30)/13,a=(i%30)*Math.PI/15
      aperture[2*(start+i)]=r*Math.cos(a)
      aperture[2*(start+i)+1]=r*Math.sin(a)
    }
  }
  g.setAttribute('aperture81',new T.BufferAttribute(aperture,2))
  const look={value:new T.Vector3()}
  const base=mat.onBeforeCompile
  mat.name='雅克鹿・栗紅短毛與琥珀眼'
  mat.customProgramCacheKey=()=> 'runner81-bind-coat-eye-v1'
  mat.onBeforeCompile=(shader,renderer)=>{
    base.call(mat,shader,renderer)
    shader.uniforms.runnerLook81=look
    shader.vertexShader='attribute vec2 aperture81; varying vec2 iris81;\n'+
      shader.vertexShader.replace('coat77=vec4(position,surface77);','coat77=vec4(position,surface77); iris81=aperture81;')
    shader.fragmentShader='uniform vec3 runnerLook81; varying vec2 iris81;\n'+shader.fragmentShader
      .replace('diffuseColor.rgb*=1.+.116*coat+near77*.531*fibre;',`
        float muzzle81=smoothstep(.881,1.019,p.z);
        float shoulder81=smoothstep(.17,.43,p.z)*(1.-smoothstep(1.27,1.55,p.y));
        float upper81=smoothstep(1.35,1.56,p.y);
        float under81=1.-smoothstep(.42,.89,p.y);
        // Curved comb lines around the shoulder, down the throat, along
        // the bridge and into the darker stocking. Avoid a polar seam.
        vec2 curl81=vec2(p.z+.61*abs(p.x),p.y);
        float strand81=curl81.y-.23*curl81.x;
        strand81=mix(strand81,curl81.x+.29*curl81.y+.047*sin(7.*p.y),max(shoulder81,under81));
        strand81=mix(strand81,curl81.y+.68*curl81.x,upper81);
        strand81=mix(strand81,p.x+.025*sin(8.*p.y),breast);
        float group81=grain77(vec2(strand81*93.,(p.z-p.y)*15.)+.94*coat);
        float tip81=grain77(vec2(strand81*371.,(p.z-p.y)*69.)+1.86*group81);
        float nearFur81=1.-smoothstep(.0025,.014,footprint);
        float fibre81=.32*group81+nearFur81*(.49*tip81+.41*fibre);
        float warm81=smoothstep(.04,.32,diffuseColor.r)*(1.-smoothstep(.24,.59,diffuseColor.g));
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.035,.902,.816),warm81);
        diffuseColor.rgb*=1.+.124*coat+(1.-.48*muzzle81)*fibre81;
      `)
      .replace('roughnessFactor=.27;',`
        roughnessFactor=.21;
        if(iris81.x<1.1){
          vec2 c81=iris81+vec2(.08-runnerLook81.x*sign(p.x),-.025-runnerLook81.y);
          float d81=length(c81*vec2(1.075,.88));
          float edge81=1.-smoothstep(.77,.98,length(iris81));
          float ring81=smoothstep(.435+runnerLook81.z,.597+runnerLook81.z,d81)*(1.-smoothstep(.75,1.014,d81));
          float beam81=.73-.56*iris81.y+.11*sin(atan(c81.y,c81.x)*38.);
          vec3 amber81=vec3(.012,.006,.004)+vec3(.271,.098,.029)*beam81*ring81;
          diffuseColor.rgb=mix(diffuseColor.rgb,amber81,edge81);
        }
      `)
  }
  return look.value
}

// The IK solver plants the joint, but a turn of the torso otherwise
// pivots the toe about that joint. A distal twist on each planted foot
// preserves its touchdown bearing until lift. The parent foot remains
// owned by Kin52 and is still its reach target.
function toeBearings(T,mesh,root){
  const old=mesh.skeleton,bones=old.bones.slice(),inverses=old.boneInverses.slice()
  const skin=mesh.geometry.attributes.skinIndex.clone()
  const remap=new Map(),pads=new Map()
  for(let k=0;k<old.bones.length;k++){
    const foot=bones[k]
    if(!/^[FH][LR]3$/.test(foot.name))continue
    const pad=new T.Bone()
    pad.name=foot.name+'Toe'
    pad.userData.rest=foot.userData.rest.clone()
    foot.add(pad)
    remap.set(k,bones.length)
    pads.set(foot,{pad,print:null,bearing:0})
    bones.push(pad);inverses.push(inverses[k].clone())
  }
  for(let i=0;i<skin.count;i++)for(let k=0;k<skin.itemSize;k++){
    const id=remap.get(skin.getComponent(i,k))
    if(id!==undefined)skin.setComponent(i,k,id)
  }
  mesh.geometry.setAttribute('skinIndex',skin)
  mesh.skeleton=new T.Skeleton(bones,inverses)
  return legs=>{
    if(!legs)return
    const yaw=root.rotation.y
    for(const leg of legs){
      const state=pads.get(leg.foot),f=leg.print
      if(!state||!f)continue
      if(f!==state.print){
        state.print=f
        state.bearing=yaw
      }
      if(f.up){
        const d=state.bearing-yaw
        const follow=Math.min(1,.14+f.lift*12)
        state.bearing=yaw+(1-follow)*Math.atan2(Math.sin(d),Math.cos(d))
      }
      const angle=state.bearing-yaw
      // A hard pivot with a blocked swing must not twist the pastern
      // indefinitely. Allow the sole to turn at the anatomical limit.
      state.pad.rotation.y=Math.max(-.52,Math.min(.52,Math.atan2(Math.sin(angle),Math.cos(angle))))
    }
  }
}

export function dressRunner81(T,mesh,j,root){
  if(mesh.parent!==root)throw Error('雅克鹿骨架接點不符')
  fitRunner(T,mesh)
  fitPivots(mesh,j)
  const gaze=coatAndEyes(T,mesh),bearing=toeBearings(T,mesh,root)
  const {sin,cos,PI,exp,min,max}=Math
  const {Neck,Poll,Brush,EarL,EarR,LidL,LidR}=j
  let previous=-1,lastAlert=0,attention=0,aim=0
  return (t,alert,glance,pace,travel,look=0,legs)=>{
    bearing(legs)
    // The free animal and saddle use different clocks. Reset the response
    // filter across a handover instead of replaying the previous gesture.
    const dt=t-previous
    if(previous<0||dt<0||dt>.36){
      aim=look;lastAlert=alert;attention=0
    }else{
      aim+=(look-aim)*(1-exp(-10*dt))
      attention=min(1,attention*exp(-3.7*dt)+max(0,alert-lastAlert)*1.9)
    }
    previous=t;lastAlert=alert
    const still=1-pace,beat=2*PI*travel
    const orient=max(-1,min(1,aim+.6*(look-aim)))
    const search=still*(1-alert)*sin(1.55*t+.24*sin(3.31*t))
    gaze.set(.165*orient+.046*search,.048*attention-.033*still+.018*sin(t*1.73),.055*(1-alert))
    // The eye leads the near ear. The poll then settles above the chest.
    const notice=.19*attention+.052*alert
    EarL.rotation.y+=notice+.127*orient
    EarR.rotation.y-=notice-.127*orient
    EarL.rotation.x+=.215*pace-.084*orient
    EarR.rotation.x+=.215*pace+.084*orient
    EarL.rotation.z+=.083*attention+.036*sin(beat-.43)*pace
    EarR.rotation.z-=.083*attention+.036*sin(beat-.87)*pace
    const blink=(t%8.61)
    const lid=1-.956*max(exp(-(((blink-1.72)/.073)**2)),exp(-(((blink-5.35)/.081)**2)),.61*exp(-(((blink-5.69)/.066)**2)))
    LidL.scale.y=LidR.scale.y=lid
    Neck.rotation.x+=.034*still-.055*attention+.032*pace*sin(beat*2-.88)
    Poll.rotation.x+=.028*attention-.024*pace*sin(beat*2-.36)+.013*search
    Poll.rotation.z+=.031*orient*still
    Brush.rotation.y+=.127*pace*sin(beat-.84)+.19*still*Math.pow(max(0,cos(t*1.97)),7)*sin(t*7.74)
    Brush.rotation.x+=.133*pace+.052*attention
  }
}
