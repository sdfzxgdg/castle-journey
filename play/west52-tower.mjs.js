import {waterPlants77,ledge77} from './art/shore77-waterline.mjs.js'
import {masonry77,arch77,jamb77,bind77,schist77} from './art/shore77-tower.mjs.js'
import {flag52} from './art/west52-strand.mjs.js'
import {batch} from './sculpt.mjs.js'
import {daylight} from './almanac.mjs.js'
import {keep,gallery as stair} from './west52-ground.mjs.js'
import {westState} from './west52.mjs.js'
const {sin,cos,max,min,hypot,abs,PI,atan2}=Math
const X=-49,Z=12,Y=keep.y,H=stair.h,A=PI*2
const ink=0x373537,brass=0xcca356,limestone=0xc8b18d,moss=0x51613d,iron=0x403936,tile=0x435663,patina=0x598273
const natural=[0xa19077,0xa6977a,0xad9979,0x978671,0x8e836e,0xc0a989]
const R=y=>15.34-y*.039
const polar=(a,r,h)=>[X+r*cos(a),Y+h,Z+r*sin(a)]
function band(b,y0,y1,r,s,n,c){
 for(let i=0;i<n;i++){
  const a=(i-.5)*A/n,k=(i+.5)*A/n
  b.quad(polar(a,r,y0),polar(k,r,y0),polar(k,s,y1),polar(a,s,y1),c,.92+.074*sin(i*2.17))
 }
}
// The shallow rock pool projects the reflected view ray against the
// measured taper, ribs, stone openings and top lantern. Its outline is
// tessellated on the entrance terrace. It is not another lake plane.
function skyBasin(api){
 const {T,parent,tracked,motion,r,at}=api
 const x=X+24.63,z=Z-6.733,y=305.026
 const pos=[x,y,z],ix=[]
 const shore=batch()
 const n=81
 for(let i=0;i<n;i++){
  const a=i*A/n,w=1+.118*sin(a*3)+.068*cos(a*7)+.041*sin(a*15)
  const u=x+6.56*cos(a)*w,v=z+3.061*sin(a)*w
  const gap=.242+.141*sin(a*13.01)
  const s=u+gap*cos(a),q=v+gap*sin(a)
  schist77(shore,s,at(s,q)-.031,q,.281+.314*r(),.061+.141*r(),.331+.21*r(),i%3?0x6c7150:0x6f705a,8,4,a,.159)
  for(let k=0;k<3;k++){
   const c=u+(r()-.487)*.754,d=v+(r()-.5)*.712
   schist77(shore,c,at(c,d)+.005,d,.022+.145*r(),.027+.055*r(),.062+.061*r(),i%4?0x8c856e:0x555f48,6,3,a,.19)
  }
  if(i%5===0)for(let j=0;j<6;j++){
   const C=cos(j*2.39),S=sin(j*2.39),h=.12+r()*.32
   shore.quad([s+.109*C,y-.036,q+.179*S],[s+.146*C,y-.023,q+.187*S],[s+.382*C,y+h*.72,q+.4*S],[s+.164*C,y+h,q+.233*S],i%2?0x5e632e:0x435d30)
  }
  pos.push(u,max(y,at(u,v)+.015),v)
  ix.push(0,i+1,1+(i+1)%n)
 }
 const border=shore.attach(parent,api.materials.stone,'集水口・濕礫岸',false)
 tracked(border,x,y,z,154)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('lip',new T.Float32BufferAttribute([0,...Array(n).fill(1)],1));g.setIndex(ix)
 const uniforms={clock:{value:0},haze:{value:1},rain:{value:0}}
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms,
 vertexShader:`attribute float lip;varying vec3 pt;varying float edge;
 void main(){edge=lip;pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
 fragmentShader:`uniform float clock,haze,rain;varying vec3 pt;varying float edge;
 void main(){
   vec3 eye=normalize(pt-cameraPosition);vec2 d=pt.xz-vec2(7611.,2122.);
   float ripple=sin(dot(pt.xz,vec2(6.31,9.45))+clock*2.11)*.36+.42*sin(pt.z*19.6+clock)+.15*cos(pt.x*31.3-clock*.8);
   vec3 q=reflect(eye,normalize(vec3(.005*ripple,1.,(.006+.009*rain)*ripple)));
   float A=dot(q.xz,q.xz)-.001521*q.y*q.y;
   float B=dot(d,q.xz)+15.34*.039*q.y;
   float C=dot(d,d)-15.34*15.34;
   float disc=B*B-A*C;float s=(-B-sqrt(max(0.,disc)))/max(.0001,A);
   vec3 sky=mix(vec3(.193,.306,.35),vec3(.134,.277,.453),q.y);
   float slope=.147+.033*sin(q.x*19.+q.z*7.)+.014*cos(23.*q.z-q.x*31.);
   sky=mix(vec3(.049,.09,.069),sky,smoothstep(slope-.021,slope+.036,q.y));
   if(disc>0.&&s>0.&&q.y*s<54.){
    vec2 hit=d+q.xz*s;
    float v=abs(fract(atan(hit.y,hit.x)*2.54648+.5)-.5);
    float band=mod(q.y*s,8.8);
    float shade=smoothstep(.09,.14,v)+1.-smoothstep(.3,2.4,band);
    sky=mix(vec3(.064,.119,.132),vec3(.239,.279,.268),min(shade,1.));
    if(v>.395||band<.92)sky*=.64;
    sky+=vec3(.23,.215,.143)*(1.-smoothstep(.73,.99,abs(band-.66)));
   }
   vec3 base=vec3(.037,.127,.111);
   float f=.31+.633*pow(1.-abs(eye.y),4.);
   vec3 colour=mix(base,sky,f)+.021*ripple;
   float stone=sin(3.131*pt.x+4.27*pt.z)*sin(9.63*pt.z-.633*pt.x);
   colour+=vec3(.052,.068,.024)*(1.-f)*stone;
   colour+=.105*pow(max(0.,ripple),8.);
   colour*=1.-.36*smoothstep(.628,.98,edge+.053*stone);
   gl_FragColor=vec4(colour*mix(.25,1.,haze),.994*(1.-smoothstep(.946,.999,edge)));
 }`})
 const o=new T.Mesh(g,m);o.name='拱門前・雨水石窪';parent.add(o);tracked(o,x,y,z,126)
 motion.push((age,t)=>{uniforms.clock.value=t;uniforms.haze.value=daylight.heat;uniforms.rain.value=daylight.rain})
}
export function belfry(api){
 const {T,layer,materials:m,r,pick,wall,post,at,parent,point,motion,tracked}=api
 const shell=layer(masonry77(m.stone),'石塔・開拱與分層石砌',X,Y+26,Z,980)
 const caps=layer(m.timber,'石塔・雨檐與通風塔',X,Y+48,Z,965)
 const face=layer(masonry77(m.stone,1),'塔身・拱肩楔石',X,Y+27,Z,338)
 const course=layer(masonry77(m.stone,2),'旋梯・磨損的石踏與塔心',X,Y+24,Z,181)
 const rails=layer(m.trim,'旋梯・黃銅與鍛鐵雙欄',X,Y+24,Z,145,false)
 const ivy=layer(m.leaf,'水汽與附石片葉',X,Y+15,Z,235)
 const floor=layer(m.timber,'登塔・風玫瑰與觀景臺',X,Y+H,Z,346)
 const lamps=layer(m.glow,'內塔・琥珀玻璃路燈',X,Y+25,Z,142,false)
 const lane=layer(masonry77(m.stone,3),'山嘴・汲水道與腳下石徑',X+22,Y,Z,198)
 const pointShell=(a,u,h,d)=>[X+d*cos(a)-u*sin(a),Y+h,Z+d*sin(a)+u*cos(a)]
 const brick=(b,a,u,h,d,w,t,l,c)=>b.box(...pointShell(a,u,h,d),l,t,w,c,-a)
 const n=16,S=A/n
 // Six galleries around a single open stair volume. Each opening
 // has thickness, a reveal and individual voussoirs.
 for(let j=0;j<n;j++){
  const a=j*S
  for(let k=0;k<6;k++){
   const lo=8.8*k,hi=lo+8.8,mid=(lo+hi)/2,D=R(mid),radius=!j&&!k?2.32:.974+.134*(k%2),ledge=k||j?lo+1.58:lo-.05
   const spring=hi-(k||j?2.54:3.63),width=2*D*Math.tan(S*.5)
   const B=(u,v,w,t,d=D,l=1.06,c=pick(natural))=>brick(shell,a,u,v,d,w,t,l,c)
   for(let side of [-1,1])B(side*(width/2+radius)*.5,mid,width*.5-radius+.081,8.855)
   if(ledge>lo)B(0,(lo+ledge)/2,radius*2,ledge-lo)
   const q=12,pt=(i,l,d=D+.53)=>pointShell(a,l*cos(i*PI/q),spring+l*sin(i*PI/q),d)
   for(let i=0;i<q;i++){
    const q0=pt(i,radius),q1=pt(i+1,radius),c=pick(natural)
    for(let sign of [-1,1]){
     const u=D+sign*.53
     shell.quad(pt(i,radius,u),pt(i+1,radius,u),pointShell(a,radius*cos((i+1)*PI/q),hi+.01,u),pointShell(a,radius*cos(i*PI/q),hi+.01,u),c)
     arch77(face,pt,i,radius,u,sign,k,j===0&&k===0,i===q/2?0xe0c68e:pick(natural))
    }
    shell.quad(q0,q1,pt(i+1,radius,D-.53),pt(i,radius,D-.53),0x806f58,.74)
   }
   for(let side of [-1,1]){
    for(let l=0;l<6;l++){
     const step=(spring-ledge)/6
     brick(face,a,side*(radius+.14),ledge+step*(l+.5),D+.67,.317,step-.016,.34,pick(natural))
    }
    brick(face,a,side*(radius+.029),(ledge+spring)/2,D-.571,.19,spring-ledge,.19,limestone)
   }
   if(ledge>lo)brick(face,a,0,ledge-.117,D,radius*2+.87,.22,1.94,limestone)
   const angle=a+S*.5
   brick(shell,angle,0,mid,D+.73,1.07+(.94-.12*k),8.9,1.326,pick(natural))
   brick(caps,angle,0,hi-.61,D+.863,2.39-.09*k,.7,1.67,k%2?0x7a7464:0x8e8a71)
   if(k===0){
    const s=pointShell(angle,0,0,D+.76)
    post(s[0],s[2],.97,Y-4,Y+9.2)
   }
   const a0=pointShell(a,0,0,D)
   if(j===0&&k===0){
    jamb77(face,D,pointShell)
    for(let sign of [-1,1])wall(a0[0],Z+sign*2.824,1.09,1.18,Y-.5,Y+6)
    wall(a0[0],Z,1.12,6.14,Y+5.12,Y+9.2)
   }else wall(a0[0],a0[2],1.18,width+.18,Y+lo-.09,Y+hi,-a)
  }
  if(j%3!==0||!j)continue
  bind77(ivy,pointShell,a+S*.5,R,r,pick)
 }
 for(let k=0;k<=6;k++){
  const h=k*8.8,d=R(h)
  band(shell,h-.45,h,d+.83,d+1.22,n,0x8e836b)
  band(shell,h,h+.148,d+1.22,d+.68,n,limestone)
  if(k===0){
   // Keep the threshold level, including the opening through the belt course.
   const x0=shell.idx.length; shell.idx.splice(x0-2*n*6,n*6*2)
   for(let j=1;j<n;j++){
    const a=(j-.5)*S,b=(j+.5)*S
    shell.quad(polar(a,d+.93,-6),polar(b,d+.93,-6),polar(b,d+.93,.18),polar(a,d+.93,.18),0x756f5e)
   }
  }
 }
 // The central lantern rises through the lookout floor. Warm recesses
 // indicate landings. Each carved tread shares its angle with atlas support.
 course.beam([X,Y-.23,Z],[X,Y+H-.13,Z],5.89,0x766b56,32,5.89)
 const W=stair.inner,D=stair.outer
 for(let i=0;i<stair.count;i++){
  const a=stair.da*i,b=(i+1)*stair.da,h=(i+1)*stair.rise
  const top=[polar(a,W,h),polar(a,D,h),polar(b,D,h),polar(b,W,h)],base=top.map(([x,y,z])=>[x,y-.38,z])
  course.quad(...top,pick([0xb4a589,0xc1b397,0xb8a489,0xb4a58e]))
  course.quad(...base.reverse(),0x706356)
  course.quad(top[1],top[2],base[1],base[2],pick(natural))
  const l=polar(a,W,h-.198),r=polar(a,D,h-.198)
  course.quad(l,r,top[1],top[0],0x796b5a)
  if(i%5===0)course.beam(top[0],top[1],.018,limestone,4)
  for(const radius of [W+.045,D-.047]){
   if(radius>8&&(i<6||i>=stair.count-2))continue
   const p=polar(a,radius,h+.94),q=polar(b,radius,h+.94+stair.rise)
   rails.beam(p,q,.054,0x965f38,7)
   if(i%2===0)rails.beam(p,polar(a,radius,h),.037,iron,6)
   if(i%8===0)rails.ell(...p,.083,.119,.083,brass,6,4)
  }
  if(i%12===5){
   const q=polar(a,5.96,h+2.37),p=polar(a,5.96,h+1.62)
   rails.beam(p,q,.203,ink,7)
   lamps.beam(polar(a,6.061,h+1.667),polar(a,6.061,h+2.325),.158,0xffc374,8)
   for(const v of [1.667,2.34])rails.beam(polar(a,6.061,h+v),polar(a,6.061,h+v+.071),.227,brass,8)
  }
 }
 for(let i=0;i<132;i++){
  const a=i*stair.da,b=a+stair.da
  const arc=(inner,outer,h,c)=>floor.quad(polar(a,inner,h),polar(b,inner,h),polar(b,outer,h),polar(a,outer,h),c)
  arc(5.86,14.88,.018,pick(natural))
  arc(.01,W,H,pick(natural))
  if(i<47||i>=66)arc(W,D,H,pick(natural))
  arc(D,14.71,H,pick(natural))
  arc(10.79,11.14,H+.025,0x725e41)
  arc(12.72,12.84,H+.026,0x775944)
  if(i%3===0)arc(11.13,11.91,H+.026,0x776853)
  if(i%6===0&&i!==0)arc(9.9,10.77,H+.027,0x77846e)
  const p=polar(a,14.31,H+.988),q=polar(b,14.31,H+.988)
  floor.beam(p,q,.084,brass,7)
  if(i%2===0)floor.beam(polar(a,14.31,H+.21),p,.054,iron,6)
  if(i%11===0)floor.beam(polar(a,14.31,H-.27),polar(a,14.31,H+1.26),.382,limestone,7,.249)
 }
 // A cross rail guards the headroom cut where the stair emerges.
 const stop=47*stair.da,tie=polar(stop,stair.r,H)
 wall(tie[0],tie[2],stair.outer-stair.inner,.082,Y+H-.058,Y+H+1.03,-stop)
 for(let h of [.109,.531,1.02])rails.beam(polar(stop,stair.inner,H+h),polar(stop,stair.outer,H+h),.057,brass)
 for(let k=0;k<=6;k++){
  const d=stair.inner+(stair.outer-stair.inner)*k/6
  rails.beam(polar(stop,d,H),polar(stop,d,H+1.019),.037,iron)
 }
 band(shell,H-.14,H+.32,14.7,14.65,32,0x837760)
 band(shell,H+.32,H+.421,14.65,14.05,32,0xc4b89b)
 band(shell,H+.07,H+.41,14.1,14.05,32,0x62594b)
 const crown=[[-.59,4.38],[.18,4.84],[1.1,4.33],[8.7,4.41],[9.29,5.85],[10.4,5.29],[15.66,4.08],[18.2,5.88],[27.44,1.31],[30.6,.17],[32,.03]]
 for(let i=1;i<crown.length;i++){
  const [a,R]=crown[i-1],[b,D]=crown[i]
  band(caps,H+a,H+b,R,D,16,i>6?tile:i===5?0x7a643f:i%2?0x887962:limestone)
  for(let j=0;j<16;j++){
   const t=(j-.5)*S
   caps.beam(polar(t,R+.1,H+a),polar(t,D+.1,H+b),i===2?.244:.094,i>6?patina:0x635843,5)
   if(i===2||i===5)brick(floor,j*S,0,H+(a+b)*.5,(R+D)*.5+.054,.85,3.61,.14,0x34413f)
  }
 }
 post(X,Z,4.63,Y+H-.11,Y+H+30.7)
 const wind=batch(),anchor=polar(PI-.079,13.589,H-.216)
 floor.beam(anchor,[anchor[0],anchor[1]+1.11,anchor[2]],.189,iron,12,.127)
 floor.beam([anchor[0],anchor[1]+1.11,anchor[2]],[anchor[0],anchor[1]+1.22,anchor[2]],.486,0x925f33,32)
 for(let i=0;i<24;i++){
  const a=i*A/24
  const p=l=>[anchor[0]+l*cos(a),anchor[1]+1.237,anchor[2]+l*sin(a)]
  floor.beam(p(.443),p(i%6?.357:.221),.012,0xfbe2a9,5)
 }
 wind.beam([0,0,.52],[0,0,-.52],.041,patina)
 wind.quad([0,.02,-.835],[-.137,.012,-.291],[0,.022,-.19],[.14,.02,-.31],0xad441d)
 wind.ell(0,.032,0,.103,.064,.103,brass)
 const vane=wind.attach(parent,m.trim,'水塔・風向銅盤');vane.scale.setScalar(.81);vane.position.set(anchor[0],anchor[1]+1.28,anchor[2])
 post(anchor[0],anchor[2],.41,Y+H,Y+H+1.46)
 tracked(vane,X,Y+H,Z,109)
 motion.push((age,t)=>{vane.rotation.y+=.095*(westState.turn*2.094+.184*sin(t*1.61)-vane.rotation.y)})
 // Low mossy paving meanders past a shallow still pool. Preserve the
 // gap from the survey mast through the arch even in the spring growth.
 for(let j=0;j<26;j++){
  const x=-34.18+.697*j,z=12-.0029*j*j
  for(let i=-2;i<=2;i++){
   const u=x+.291*(i%2)+.038*sin(j*5.22)+.047*sin(2.61*i+j*.527),v=z+i*.83+.039*sin(i+j)+.109*cos(j*.467)+.093*sin(.63*j+i*.471)
   flag52(lane,at,u,v,.346+.013*r(),.398+.016*r(),.086*sin(i+j),pick([0x887f68,0x7f8173,0x958977,0x797662]),r,.021+.013*r())
   if(abs(i)>1)for(let k=0;k<3;k++){
    const s=u+.511*(r()-.5),q=v+Math.sign(i)*(.49+r()*.746),h=at(s,q)
    schist77(lane,s,h-.03,q,.117+r()*.309,.091,.124+.199*r(),k?0x75794b:0x646d49,7,4,.12,.134)
   }
  }
 }
 for(let j=0;j<106;j++){
  const a=.47+5.39*r(),d=17.48+6.2*r(),u=X+d*cos(a),v=Z+d*sin(a),h=at(u,v)
  schist77(lane,u,h+.016,v,.316+r()*.73,.141+r()*.31,.227+r()*.82,pick([moss,0x707047,0x67644c]),6,4,a,.247)
 }
 const aprons=Array.from({length:13},(_,k)=>[X+68*cos(2.27+k*.171),Z+64*sin(2.27+k*.171)])
 ledge77(lane,ivy,at,aprons)
 waterPlants77(ivy,at,false,(x,z)=>aprons.some(([u,v])=>hypot(x-u,z-v)<4.21))
 // Reuse the lake's clipped mirror pass for the silhouette and roof.
 // No spiral, hidden interior, lights or vines repeat in that pass.
 for(const o of [shell,caps,face,course,rails,ivy,floor,lamps,lane]){
  const mesh=o.finish()
  if(o===shell||o===caps)mesh?.layers.enable(8)
 }
 skyBasin(api)
}
