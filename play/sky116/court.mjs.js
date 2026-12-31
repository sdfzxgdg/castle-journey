// Upper garden. The double bell arch here is a working model of the drowned ward.
import * as T from '../vendor/three.module.min.js'
import {batch,shade,tau} from '../sculpt.mjs.js'
import {canopy} from './canopy.mjs.js'
import {root,fern,halo,lamp} from './deep.mjs.js'
const {sin,cos,hypot,min,max,PI}=Math
const cream=[0xf1dcab,0xd4bb91,0xbfa383,0xcbb493,0xe5cea8]
const bloom=[0xffedda,0xfff9dd,0xf5c4a9,0xffef8c,0xd2d9ff]
const gold=0xf6bb53,blue=0x33475e
function arch(b,x,y,z,r,w,d,count,pick){
 for(let i=0;i<count;i++){
  const a=(u,v,h)=>[x+v*cos(PI*(i+u)/count),y+v*sin(PI*(i+u)/count),z+h]
  const col=pick(cream),outer=r+w*(i===(count-1)/2?1.34:1)
  for(const k of [-1,1])b.quad(a(.006,r,d*k),a(.994,r,d*k),a(.994,outer,d*k),a(.006,outer,d*k),col)
  for(const t of [r,outer])b.quad(a(.006,t,d),a(.994,t,d),a(.994,t,-d),a(.006,t,-d),col,.82)
  for(const t of [.006,.994])b.quad(a(t,r,d),a(t,r,-d),a(t,outer,-d),a(t,outer,d),col,.61)
 }
}
export function court(ctx){
 const {group:g,nodes,edges}=ctx
 return canopy(ctx,({rock:b,timber,metal,leaf,silk,shadow,tuft,vine,bouquet,cylinder,pick,r})=>{
  const time={value:0}
  // Water lilies grow between the curb and the remains of a miniature campanile.
  cylinder(b,0,-13,0,12.83,18,21.3,0xa69a77,48)
  cylinder(b,0,-.17,0,.105,21.56,21.62,0x829342,48)
  for(let i=0;i<64;i++){
   const a=i*tau/64
   b.box(21.44*sin(a),-.41,21.44*cos(a),2.12,.77,.62,pick(cream),a)
   b.box(5.15*sin(a),.097,5.15*cos(a),.505,.346,.57,pick(cream),a)
   b.box(5.15*sin(a),.278,5.15*cos(a),.498,.09,.63,pick(cream),a)
  }
  const pond=batch()
  cylinder(pond,0,-.051,0,.121,4.96,4.96,0x3f919c,72)
  const water=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  water.customProgramCacheKey=()=> 'lilypond116'
  water.onBeforeCompile=s=>{
   s.uniforms.waterTime=time
   s.vertexShader='varying vec3 basin;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    basin=position;`)
   s.fragmentShader='varying vec3 basin; uniform float waterTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 U=basin.xz;
    float t=waterTime;
    float wave=sin(U.y*25.+U.x*5.+sin(U.x*13.+t)+t*1.7)*sin(U.y*16.-U.x*3.-t);
    vec3 V=normalize(basin-cameraPosition);
    vec3 R=reflect(V,normalize(vec3(.019*wave,1.,.022*wave)));
    vec3 P=basin+R*max(0.,-dot(U,R.xz)/max(.03,dot(R.xz,R.xz)));
    float tower=(1.-smoothstep(.19,.26,abs(P.z)))*(1.-smoothstep(1.,1.15,abs(P.x)))*(1.-smoothstep(1.5,1.7,P.y));
    outgoingLight=mix(vec3(.039,.182,.165),vec3(.32,.62,.82),.92-.61*abs(V.y)+.12*wave);
    outgoingLight=mix(outgoingLight,vec3(.69,.49,.27),tower*.65);
    outgoingLight+=.41*smoothstep(.85,.99,wave);
    #include <opaque_fragment>`)
  }
  pond.attach(g,water,'蓮池・鐘樓倒影')
  cylinder(b,0,.069,0,.17,1.32,1.16,0x92846a,18)
  cylinder(b,0,.23,0,.11,1.21,1.21,0xe0c796,18)
  for(const x of [-.84,0,.84]){
   b.box(x,.76,0,.19,.92,.39,pick(cream))
   b.box(x,1.21,0,.27,.084,.44,pick(cream))
  }
  for(const x of [-.42,.42]){
   arch(b,x,1.24,0,.324,.153,.19,9,pick)
   cylinder(metal,x,1,0,.28,.132,.055,0xa9773c,12)
   cylinder(metal,x,1.27,0,.31,.024,.024,gold,6)
  }
  for(let j=0;j<44;j++){
   const a=r()*tau,d=2.64+2.05*r(),x=d*sin(a),z=d*cos(a),u=.13+.21*r()
   cylinder(leaf,x,.075,z,.021,u,u,pick([0x659d54,0x447849,0x86ab49]),13)
   if(j%4===0){
    leaf.ell(x,.16,z,.087,.056,.087,0xffce4c,8,4)
    for(let k=0;k<12;k++){
     const f=tau*k/12,rad=.11+.034*(k%2)
     leaf.ell(x+rad*sin(f),.163+.035*(k%2),z+rad*cos(f),.056,.048,.127,k%2?0xffecd6:0xfffcee,6,3,f)
    }
   }
  }
  const clear=(x,z)=>edges.every(([a,c])=>{
   const [u,v]=nodes[a],dx=nodes[c][0]-u,dz=nodes[c][1]-v
   const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
   return hypot(x-u-dx*t,z-v-dz*t)>2.34
  })
  for(let i=0;i<520;i++){
   const a=r()*tau,d=5.74+r()**1.45*14.8,x=sin(a)*d,z=cos(a)*d
   if(!clear(x,z))continue
   const s=.17+r()*.31
   bouquet(x,-.066,z,s,6,pick(bloom))
   if(d>8&&i%5===0)tuft(x,.04,z,.49+r()*.58)
   if(i%8===0)fern(leaf,r,x,-.049,z,.37+r()*.42)
  }
  // Ruined cloister. The western colonnade opens back onto the sky.
  for(let i=0;i<7;i++){
   const x=-15+i*4,z=-14.25,H=i===0?2.7:5.2
   b.box(x,.32,z,1.47,.77,1.51,pick(cream))
   cylinder(b,x,.7,z,H-.7,.52,.43,pick(cream),16)
   shadow(x,z,1.53,1.02,-.054)
   for(const y of [.75,1,H-.39,H-.21])cylinder(b,x,y,z,.127,.58,.58,pick(cream),16)
   b.box(x,H-.02,z,1.31,.27,1.22,pick(cream))
   for(let k=0;k<12;k++){
    const a=k*tau/12
    b.beam([x+.509*sin(a),1,z+.509*cos(a)],[x+.42*sin(a),H-.25,z+.42*cos(a)],.043,0xe7d3af,5)
   }
   if(i>1){
    arch(b,x-2,H+.11,z,1.48,.51,.52,13,pick)
    b.box(x-2,H+2.31,z,4,.42,1.28,pick(cream))
    b.box(x-2,H+2.57,z,3.97,.19,1.41,pick(cream))
    for(let j=0;j<3;j++)vine(x-r()*3,H+2.63,z+.74,1+r()*2.55,.22,0,j===1)
   }
  }
  for(let i=0;i<11;i++){
   const a=.21+i*.29,x=-19*sin(a),z=19*cos(a),h=.64+r()**2*7.6
   b.box(x,.24,z,1.51,.61,1.49,pick(cream),a)
   cylinder(b,x,.48,z,h,.56,.43,pick(cream),16)
   cylinder(b,x,h+.32,z,.18,.62,.61,pick(cream),16)
   b.box(x,h+.64,z,1.46,.31,1.56,pick(cream),a)
   vine(x,h+.73,z+.82,h*.71,.1,.08,true)
  }
  // Behind the leaves, a blue slot running through five nested stone reveals.
  const wall=batch()
  for(const sign of [-1,1]){
   for(let j=0;j<6;j++){
    const w=sign<0?4.44:4.12,offset=(j%2)*.41
    for(const k of [0,1]){
     const d=k?w*.5-offset:w*.5+offset
     wall.box(10+sign*(2.03+(k?w-d/2:d/2)),.788+j*1.7,-13.06,d-.034,1.67,1.84,shade(blue,.76+.39*r()))
    }
   }
   wall.box(10+1.22*sign,3.43,-12.63,1.64,7.32,1.29,sign<0?0x38546a:0x263e52)
   for(const x of [.48,1.98])metal.box(10+x*sign,3.51,-11.964,.069,7.12,.068,gold)
   for(let j=0;j<5;j++)wall.box(10+sign*(1.07+j*.09),3.62,-13.54-j*.73,1.29,7.73,.39,shade(0x5581a7,.58+.19*j))
   for(let j=0;j<6;j++)vine(10+sign*(2.28+r()*3.4),10.16,-12,1.57+r()*2.95,.16,.14)
  }
  for(let j=0;j<3;j++)wall.box(10,7.43+j*.98,-13.13,4.12,.94,2.02,shade(blue,1+.23*j))
  wall.box(10,10.27,-12.93,13,.43,2.39,0x54717a)
  wall.attach(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73,emissive:0x07131d}),'青石密門')
  const glow=batch()
  glow.box(10,3.51,-17.2,1.86,7.33,.09,0x87edff)
  glow.attach(g,new T.MeshBasicMaterial({vertexColors:true}),'門後天光')
  const sealLight=lamp(g,10,2.97,-10.68,0xffd273,4.83,7.6)
  const aura=halo(g,10,3.51,-11.54,6.73,10.3,0x94e9ff,.33)
  // Roots travel over the lintel, split around the jamb and reach the bank.
  for(const s of [-1,1]){
   const q=(dx,y,z)=>[10+s*dx,y,z]
   root(timber,[q(-1,11,-15),q(1,10,-12),q(3.76,7.41,-11.65),q(4.19,4.42,-11.28),q(4.76,.63,-11.76),q(5.12,-.52,-11.56)],1.63,.52,s+1)
   for(let n=0;n<4;n++){
    const k=n*.48
    root(timber,[q(3.51,7.41,-11.71),q(3.1+k,5.46,-10.93),q(4.05+k,3.42,-11.04),q(3.29+k,1.53,-11.56),q(3.75+k,-.51,-11.33)],.393,.13,n)
   }
   for(let j=0;j<11;j++){
    const x=10+s*(2.43+r()*5),z=-12+r()*1.74
    if(clear(x,z))fern(leaf,r,x,-.02,z,.58+r())
   }
   for(let j=0;j<8;j++)tuft(10+s*r()*6,10.27+r(),-13.51+r(),1.2+r()*1.75)
  }
  // The two halves illuminate from the foot of each leaf towards the crown.
  const signs=[]
  for(const s of [-1,1]){
   const trace=batch()
   const points=[[.62,.11],[.62,1.51],[1.24,1.95],[1.24,2.29],[.61,3.37],[1.24,4.45],[1.86,3.37],[1.24,2.29],[1.24,3.37],[.92,3.37],[1.24,3.91],[1.56,3.37],[1.24,2.84],[.92,3.37],[1.24,3.37],[1.24,4.45],[1.24,5.42],[.68,5.84],[.68,6.86]]
   for(let i=1;i<points.length;i++){
    const [a,y]=points[i-1],[c,v]=points[i]
    const q=(t,z)=>[10+s*(a+t*(c-a)),y+t*(v-y),z]
    metal.beam(q(0,-11.93),q(1,-11.93),.051,gold,6)
    metal.ell(...q(1,-11.93),.079,.078,.063,0xffcf78,7,4)
    for(let j=0;j<6;j++)trace.beam(q(j/6,-11.883),q((j+1)/6,-11.883),.031,0xffef9a,5,.031,false)
   }
   const m=trace.attach(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'向上流動的印記')
   m.geometry.setDrawRange(0,0)
   signs.push(m)
  }
  const fragments=[]
  for(let j=0;j<11;j++){
   const stone=batch(),u=.25+r()*.7
   stone.box(0,0,0,u,.67*u,u,blue)
   stone.box(0,0,0,u+.014,.048,u+.014,gold)
   const m=stone.attach(g,new T.MeshStandardMaterial({vertexColors:true}),'浮石')
   m.position.set(10+(j%2?1:-1)*(3.07+r()*3.62),2+r()*5.14,-9.82+r()*.41)
   fragments.push({m,y:m.position.y})
  }
  const rays=batch()
  for(const x of [9.83,10,10.16])rays.beam([x,.01,-9.73],[x+.2,7.03,-12.29],.21,0x9edaff,8,.075)
  const shaft=rays.attach(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.07,depthWrite:false,blending:T.AdditiveBlending}),'穿過門縫的日光')
  let fill=0
  return (dt,t,p,seen)=>{
   time.value=t
   fill=seen?.has('seal116')?min(1,fill+dt*.52):0
   for(const m of signs)m.geometry.setDrawRange(0,30*Math.floor(m.geometry.index.count*fill/30))
   aura.material.opacity=.23+.38*fill+.033*sin(t*1.52)
   shaft.material.opacity=.055+.096*fill
   sealLight.intensity=5+fill*13.4
   fragments.forEach(({m,y},i)=>{
    m.position.y=y+.21*sin(i+t*.82)+.47*fill
    m.rotation.set(.24*sin(t*.41+i),i*.72+t*.07,.37*cos(t*.42+i))
   })
  }
 })
}
