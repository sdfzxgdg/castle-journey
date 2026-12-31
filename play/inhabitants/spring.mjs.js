import {course,ford} from './inlet-steps.mjs.js'
import {dayCrown} from './crown.mjs.js'
import {stag} from '../assets/actors/lake-stag.mjs.js'
import {prepareGroveWalker} from '../assets/actors/grove-walker.mjs.js'
import {decode} from '../animal.mjs.js'
import {batch,random} from '../sculpt.mjs.js'

// Solver vertices are local to the flat surface of the lake. Keep world coordinates
// out of the skinning buffers so the lower legs do not jitter near the shore.
export function spring(T,scene){
 const job=prepareSpring(T,scene)
 let part
 do{part=job.next()}while(!part.done)
 return part.value
}
function* unpack(text,type,unit){
 const src=decode(text,type),target=new Float32Array(src.length)
 for(let i=0;i<src.length;i++){
  if(i&&i%24576===0)yield
  target[i]=src[i]/unit
 }
 return target
}
export function* prepareSpring(T,scene){
 const water=new T.Group(),g=new T.BufferGeometry(),P=yield* unpack(stag.p,Int16Array,8192)
 yield
 g.setIndex(new T.BufferAttribute(decode(stag.i,Uint16Array),1))
 g.setAttribute('position',new T.BufferAttribute(P.slice(),3))
 yield
 g.setAttribute('color',new T.BufferAttribute(yield* unpack(stag.c,Uint8Array,255),3))
 yield
 // Taper the hanging mane around the throat and open the crown.
 const skin=g.attributes.position
 for(let i=0;i<P.length;i+=3){
  const x=P[i]*7.1658,y=P[i+1]*7.1658,z=P[i+2]*7.1658
  const mane=Math.max(0,1-Math.abs(y-2.17)/1.54)*Math.min(1,Math.max(0,(z-.51)*2))
  const crown=Math.max(0,(y-4.67)/2.6)
  // The widest silhouette seen from shore is the flank behind the
  // throat. Taper both sides above the carpus, preserving head landmarks.
  const flank=Math.min(1,Math.max(0,(y-1.13)*1.53),Math.max(0,(3.93-y)*1.76))
  P[i]*=1-.24*flank-.21*mane+.24*crown;P[i+2]-=.036*mane
  // Narrow the breast in profile and draw out the cheek fringe. Leave the
  // original eye sockets and all toe weights untouched.
  const fringe=Math.max(0,1-Math.abs(y-3.48)/.58)*Math.min(1,Math.max(0,(z-.84)*3))
  P[i+1]-=.031*fringe*Math.min(1,Math.abs(x)*2.2)
  skin.setXYZ(i/3,P[i],P[i+1],P[i+2])
 }
 g.computeBoundingSphere()
 // Survey the complete original foot data once. A solver-only carrier
 // avoids updating the old skin alongside the newly bound visible legs.
 const body=new T.Mesh(g)
 body.userData.asset=stag.asset;body.name='林心湖・白晝的訪客'
 yield
 const crossing={x:0,y:0,z:0,pitch:0,roll:0,crossing:true,crossingYaw:-.743,renderVertex:()=>false}
 const rig=yield* prepareGroveWalker(T,body,P,6.4,crossing,()=>0)
 if(!rig)throw Error('湖畔步態資料不符')
 // Enter across the lake from the wooded spur, then turn only the neck.
 // The support surface is at 176 m for the full 9.91 m of this crossing.
 let path
 function orient(observer){
  path=course(observer)
  water.position.set(path.x,176.036,path.z)
  water.rotation.y=path.heading-PI
 }
 yield
 const face=yield* dayCrown(water,g,P,rig)
 water.visible=false
 const rand=random(3063),marks=[]
 const {sin,cos,PI,min,max}=Math
 for(let i=0;i<6;i++){
  yield
  // Each contact leaves two broken wave fronts. A continuous analytic
  // crest gets narrower as it spreads. Preserve the flat optical surface.
  const ripple=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{age:{value:0},fade:{value:0},salt:{value:i*6.12}},
   vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;
    uniform float age,fade,salt;
    void main(){
     float t=atan(q.y,q.x),f=length(q);
     float line=.774+.019*sin(7.*t+age*.91+salt)+.013*sin(13.*t-1.04*age+.3*salt);
     float d=f-line,w=max(.009,fwidth(f)*.69)+.007/(age+.223);
     float curl=1.-smoothstep(.0,w,abs(d+.044*sin(t*8.-age)));
     float front=1.-smoothstep(.0,w,abs(d));
     float behind=1.-smoothstep(.0,w*1.38,abs(d+.143+.021*cos(9.*t+3.*age)));
     float arc=.457+.26*cos(7.*t+salt+.242*age)+.185*sin(19.*t+age)+.235*cos(37.*t-age*2.);
     float glint=smoothstep(.25,.71,arc);
     float dip=1.-smoothstep(.0,w*1.9,abs(d+.069));
     float foam=(front+.55*behind+.31*curl)*(.21+.93*glint);
     gl_FragColor=vec4(mix(vec3(.01,.072,.054),vec3(.71,.887,.63)+.61*glint,clamp(foam*1.57,.0,1.)),fade*(.18*dip+.64*foam));
    }`
  })
  const ring=new T.Mesh(new T.PlaneGeometry(2,2),ripple)
  ring.renderOrder=5;ring.rotation.x=-PI/2;water.add(ring)
  const b=batch()
  for(let k=0;k<16;k++){
   const a=k*2.4,d=.16+rand()*.57,x=d*sin(a),z=d*cos(a),h=.21+.42*rand()
   b.beam([x,0,z],[x*1.16,h,z*1.16],.019,0x719044,5,.006)
   for(let j=0;j<6;j++){
    const u=.18+j*.132,l=.32*(1-.65*u),w=a+j*2.9,dx=sin(w),dz=cos(w)
    const pt=(f,r)=>[x*(1+.16*u)+l*(dx*f+dz*r),h*u+l*(.69*f-.51*f*f),z*(1+.16*u)+l*(dz*f-dx*r)]
    b.quad(pt(0,0),pt(.45,-.21),pt(1,0),pt(.4,.18),j%2?0xadce56:0x568f47)
   }
   if(k%3===0){
    for(let j=0;j<5;j++)b.ell(x*1.16+.049*sin(j*1.257),h,z*1.16+.049*cos(j*1.257),.049,.036,.049,0xffefd1,5,3)
    b.ell(x*1.16,h+.019,z*1.16,.041,.033,.041,0xfaae31,6,4)
   }
  }
  const flora=b.attach(water,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'鹿足・一息榮枯')
  marks.push({ring,flora,at:-100})
 }
 const veil=new T.Mesh(new T.CircleGeometry(1,32),new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(.012,.05,.04,.52*(1.-smoothstep(.24,1.,d)));}'}))
 veil.renderOrder=4;veil.position.y=.043;veil.rotation.x=-PI/2;veil.scale.set(1.82,2.5,1);water.add(veil)
 const fall=new T.Color(.47,.24,.12),fresh=new T.Color(1.13,1.16,.97)
 const skins=new Set()
 water.traverse(m=>{
  if(m.isMesh&&m!==veil&&(!m.material.transparent||skins.has(m.material))){
   m.layers.enable(7)
   m.material.transparent=true;m.material.forceSinglePass=true;skins.add(m.material)
  }
 })
 let call=0,light=0,reveal=0,last=0,clock=0,age=0,count=0,feet=rig.state.contacts
 function reset(){
  if(clock)rig.reset()
  crossing.crossingYaw=-.743;call=light=reveal=clock=age=count=0;feet=rig.state.contacts;water.visible=false
  for(const m of marks)m.at=-100
 }
 reset();scene.add(water)
 return {reset,get approached(){return water.visible&&reveal>.72&&rig.state.travel>.25},listen(){
  if(!water.visible||light<.67||call>0)return false
  call=2.56;return true
 },position(){
  if(!water.visible)return null
  return {x:path.x+rig.state.travel*sin(path.heading),z:path.z+rig.state.travel*cos(path.heading)}
 },draw(t,show,answer,weight=1,observer=null){
  if(!show&&!light){if(water.visible)reset();last=t;return}
  if(water.visible&&t>=last&&t-last<.043)return
  if(!water.visible)orient(observer)
  water.visible=true
  const dt=min(.125,max(0,t-last));last=t
  light=min(1,max(0,light+dt*(show?.53:-.8)))
  if(light<1e-6&&!show){reset();last=t;return}
  reveal=light*light*(3-2*light)*weight
  for(const mat of skins)mat.opacity=reveal
  veil.visible=reveal>.35
  if(answer&&light>.31){
   // A brief listening hesitation, integrated on the rig clock. Hoof
   // contacts still drive each plant and each ripple at its own position.
   const rate=1.06-.66*Math.exp(-(((clock-4.52)/.31)**2))
   if(observer){
    // The hooves stay planted. The eyes follow a quiet walker, within
    // anatomical limits, without spinning the body to face the player.
    const axis=path.heading+crossing.crossingYaw*.246
    const dx=observer.x-ford.x-1.28*sin(axis),dz=observer.z-ford.z-1.28*cos(axis)
    const heading=Math.atan2(dx,dz)-path.heading
    const wanted=min(.722,max(-1.06,Math.atan2(sin(heading),cos(heading))-.014))
    const error=wanted-crossing.crossingYaw
    crossing.crossingYaw+=min(.465*dt,max(-.465*dt,error*(1-Math.exp(-dt*2.8))))
   }
   clock+=dt*rate;rig.advance(dt*rate)
   for(const key in feet)if(!feet[key]&&rig.state.contacts[key]){
    const m=marks[count++%marks.length],toe=rig.footprint(key)
    m.at=clock;m.ring.position.set(toe.x,.044,toe.z);m.flora.position.set(toe.x,.02,toe.z)
   }
   feet=rig.state.contacts
  }
  age+=dt
  call=max(0,call-dt)
  face(age,dt,observer,call?sin(Math.PI*call/2.56)**2:0)
  veil.position.z=-rig.state.travel
  for(const {at,ring,flora} of marks){
   const age=clock-at
   ring.visible=reveal>.11&&age<2.7
   if(ring.visible){
    ring.scale.setScalar(.166+age*1.17)
    ring.material.uniforms.fade.value=reveal*.76*(1-age/2.7)**1.4
    ring.material.uniforms.age.value=age
   }
   flora.visible=reveal>.11&&age>.04&&age<3.86
   if(flora.visible){
    const growth=.717*min(1,age*1.93),dry=max(0,min(1,(age-1.65)*.63))
    flora.scale.set(growth,growth*(1-.99*dry*dry),growth)
    flora.material.color.copy(fresh).lerp(fall,dry)
    flora.position.y=.02-.14*dry**4
   }
  }
 },state:()=>water.visible?{opacity:light,reveal,listen:call,stage:rig.state.phase,metres:rig.state.travel,regard:crossing.crossingYaw,heading:path.heading,prints:count,bloom:marks.filter(m=>m.flora.visible).length}:null}
}
