// Recess the water line inside a solid earth lip. The border, rice and
// reflected sky all use the same field centre and the same clock.
import {daylight as sky,ink} from './atelier.mjs.js'
import {daylight} from './almanac.mjs.js'
import {villageState as v,riceYear} from './sato-household.mjs.js'
import {batch,random} from './sculpt.mjs.js'
import {turnOut52,field52,plantAround52} from './art/paddy52-survey.mjs.js'
import {paddyEdges52} from './art/paddy52-edges.mjs.js'
const {cos,sin,PI,hypot,max,min}=Math
const TAU=PI*2
const common=`
 uniform float tm,bright,cloud,drizzle,gust,dusk;
 uniform vec2 gate;
 uniform vec4 crop;
 uniform vec3 sun;
 vec3 lightOn(vec3 base){
  vec3 warm=mix(vec3(.17,.235,.39),vec3(.991,1.,.966),bright);
  return base*warm*mix(vec3(1.),vec3(1.25,.79,.555),.61*dusk)*(1.-.18*drizzle);
 }
`
const waterVertex=`
 attribute vec3 pond;
 varying vec3 localPoint;
 varying vec3 bed;
 void main(){
  bed=pond;
  float drain=pond.z<.5?0.:smoothstep(.004,.278,pond.z-.9);
  vec3 p=position;
  float side=p.x>0.?gate.y:gate.x;
  p.y+=.034*max(min(1.,crop.x+.18*side),drain);
  localPoint=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`
const waterFragment=`
 varying vec3 localPoint;
 varying vec3 bed;
 uniform sampler2D soil,clouds;
 void main(){
  vec2 p=localPoint.xz;
  vec2 f=abs(bed.xy);
  float side=p.x>0.?gate.y:gate.x;
  float field=1.-step(.5,bed.z);
  float sill=step(1.5,bed.z);
  float outside=min(11.19-f.x,10.69-f.y);
  float channel=.962-f.x;
  float edge=mix(mix(channel,.226-f.y,sill),outside,field);
  vec3 view=normalize(localPoint+vec3(3640.,114.,4710.)-cameraPosition);
  vec3 soilC=texture2D(soil,p*.142).rgb;
  float pebble=texture2D(soil,p*.52).b;
  float base=.51*soilC.y+.49*pebble;
  vec2 shift=vec2(.005*gust,-.003*gust);
  shift+=mix(vec2(-.075*sign(p.x),0.),vec2(0.,.048),1.-sill)*(1.-field)*(.35+.91*side);
  vec2 n=texture2D(soil,p*.237+tm*shift).rb-.5;
  float phase=sin(dot(p,vec2(.838,1.356))+tm*2.32+5.*n.x);
  // bed.xy is unwarped, like the grower's planting grid. The sampled
  // shadow and the warped stalk still meet on the same clump.
  float root=length(fract(bed.xy/vec2(.84,.796)+vec2(0.,.5))-.5);
  float wave=sin((length(fract(p*.777)-.5)*7.-tm*.923)*7.);
  vec3 dir=reflect(view,normalize(vec3(.078*n.x+.0041*phase,1.,.083*n.y+.007*phase+.0047*wave*drizzle)));
  vec3 env=texture2D(clouds,vec2(.5+atan(dir.x,dir.z)*.159155,asin(clamp(dir.y,.002,.99))*.63662)).rgb;
  env=env*vec3(.724,.836,.957)+vec3(.015,.022,.039);
  env=mix(env*vec3(.75,.884,.936),vec3(.546,.623,.64),cloud*.456);
  float treeH=.183+.09*sin(p.x*.69+.27*sin(p.y))+.047*n.x+.092*cos(p.x*.264);
  float trees=1.-smoothstep(treeH-.03,treeH+.12,dir.y);
  env=mix(env,vec3(.198,.281,.114)*(.774+.468*base),.92*trees);
  float current=texture2D(soil,p*vec2(1.97,.377)+vec2(.62*n.x,.031*tm)).g;
  float slit=.85+.125*sin(p.y*1.19+sign(bed.x))+.065*cos(.61*p.y+.84*p.x);
  float shadow=smoothstep(-.14,.36,slit-f.x+.26*n.x);
  float cut=1.-smoothstep(.34,.94,f.x+.09*n.x);
  float lace=.46+.31*sin(p.y*1.72+27.*n.x+tm*.73)+.159*sin(12.*p.x-.42*tm);
  float skyWindow=.24+.76*shadow;
  vec3 reflectionC=mix(vec3(.072,.141,.068),env,cut*skyWindow);
  env=mix(reflectionC*.89,env,max(field,sill));
  vec3 silt=mix(vec3(.167,.117,.069),vec3(.418,.341,.221),base);
  vec3 shallows=mix(silt,vec3(.113,.276,.209),.68*clamp(.2+1.44*edge,.06,1.));
  float fresnel=.074+.58*pow(1.-abs(view.y),3.277);
  vec3 water=mix(shallows,env,fresnel);
  float reflection=pow(max(0.,dot(dir,sun)),154.)*(1.-cloud*.9);
  water+=vec3(1.,.914,.693)*reflection+.016*phase+.036*n.y;
  float canal=(1.-field)*(1.-sill);
  float bridge=1.-smoothstep(.885,1.61,min(abs(p.y-14.),abs(p.y+23.04)));
  vec3 clearWater=water*(.61+.42*shadow+.2*(current-.5))*(1.-.51*bridge);
  clearWater+=vec3(.043,.068,.069)*lace*cut;
  float shoal52=(1.-cut)*(.53+.51*base);
  vec3 ribbon52=mix(vec3(.061,.177,.176),vec3(.106,.223,.158),current);
  float streak52=texture2D(soil,p*vec2(1.64,.51)+n*.116-tm*shift*.5).g;
  vec3 bed52=mix(ribbon52,vec3(.176,.119,.068),shoal52);
  bed52*=.67+.69*streak52+.12*lace;
  clearWater=mix(clearWater,bed52,.36+.23*shoal52);
  water=mix(water,clearWater,canal);
  float planted=1.-smoothstep(.012,.271,root);
  water*=1.-field*(.087+.16*crop.y)*planted;
  float flow=exp(-abs(p.y+19.42)*2.11)*(1.-field)*side;
  float wash=sin(6.1*p.y+4.71*tm+3.*n.x);
  float foam=flow*(.317+.24*wave+.082*sin(43.*p.x+tm*8.));
  foam+=canal*side*.198*smoothstep(0.,.61,wash)*exp(-1.53*abs(p.y+20.17))*current;
  water+=vec3(.49,.515,.524)*foam;
  float wet=mix(mix(.94,.016+side,sill),max(crop.x,.26*side),field);
  wet=smoothstep(.075,.656,wet+.269*(base-.5)+min(0.,edge-.42)+.19*drizzle);
  float rows=cos((p.x+.025*soilC.b)*7.48);
  vec3 dry=mix(silt*1.17,vec3(.515,.462,.269),crop.w*.51)*(.89+.06*rows);
  vec3 c=mix(dry,water,wet);
  float bank=1.-smoothstep(-.03,.359,edge+.198*(base-.5));
  c=mix(c,vec3(.204,.224,.117)*(.58+.692*base),.63*bank);
  c*=1.-.216*canal*(1.-cut)+.164*canal*(current-.361);
  c*=.977+.047*field*sin(bed.y*.57+p.x*.13)+.045*field*sin(p.y*.362+p.x*.274);
  // Preserve the texture's display encoding, as used by the sky dome.
  gl_FragColor=vec4(lightOn(c),1.);
 }
`
const riceVertex=`
 attribute float grain;
 varying vec3 colour;
 void main(){
  vec4 start=instanceMatrix*vec4(0.,0.,0.,1.);
  vec4 q=instanceMatrix*vec4(position,1.);
  float rhythm=sin(dot(start.xz,vec2(.411,.652))+tm*1.747+.409*sin(tm+start.z));
  float wave=.62*sin(.344*start.x+.39*start.z+.611*tm)+.38*cos(.58*start.z-.26*start.x+tm);
  float upper=clamp(position.y+.081,0.,1.1);
  float seed=grain*crop.z*(1.-crop.w);
  float head=step(.5,grain);
  q.xz=start.xz+(q.xz-start.xz)*(.475+.54*crop.y);
  q.y=start.y+(q.y-start.y)*(.146+.857*crop.y);
  q.xz+=vec2(.149,.057)*upper*upper*gust*crop.y*(.67+.741*rhythm+.3*wave);
  if(head>.5&&seed<.046)q.xyz=start.xyz;
  if(grain<0.)q.y-=.429*crop.w;
  vec3 green=mix(vec3(.053,.175,.028),vec3(.49,.636,.124),pow(upper,.91));
  vec3 gold=mix(vec3(.397,.294,.09),vec3(.863,.695,.231),upper);
  vec3 blade=mix(green,gold,crop.z);
  colour=mix(blade,vec3(.942,.736,.268),head*.95);
  colour*=.843+.064*rhythm+.156*wave+.076*sin(start.z*7.11+start.x*4.18);
  colour=lightOn(colour);
  gl_Position=projectionMatrix*modelViewMatrix*q;
 }
`
const riceFragment='varying vec3 colour;void main(){gl_FragColor=vec4(colour,1.);}'
function riceStool(T,rng,fine){
 const p=[],grain=[],ix=[]
 function v(x,y,z,kind=0){grain.push(kind);p.push(x,y,z);return grain.length-1}
 const count=fine?8:4
 for(let i=0;i<count;i++){
  const a=2.399*i,n=fine?3:2,C=cos(a),S=sin(a),w=.246+.152*rng(),H=.69+.396*rng()
  for(let s=0;s<=n;s++){
   const f=s/n,h=(fine?.023:.043)*(.93+.283*sin(PI*f))*(1-.971*f*f*f)
   const d=w*(.18*f+f**2.416),y=H*f*(1.-.162*f*f*f)
   // Pinch the last pair to one point. Its previous 1–2 mm top edge
   // cost an additional triangle per leaf on every visible stool.
   if(s===n){const tip=v(C*d,y,S*d);ix.push(tip-2,tip-1,tip);continue}
   const u=v(C*d+S*h,y,S*d-C*h)
   v(C*d-S*h,y,S*d+C*h)
   if(s)ix.push(u-2,u-1,u,u-1,u+1,u)
  }
 }
 const bladesEnd=ix.length
 if(fine){
  for(let j=0;j<2;j++){
   const a=j*2.374+.91,C=cos(a),S=sin(a)
   let b=-1
   for(let i=0;i<6;i++){
    let f=i/5,s=.044+.211*f*f,t=.045+.849*(f+.327*sin(f*2.982))
    const u=v(C*s+.012,t+.05,S*s,1)
    v(C*s-.012,t+.05,S*s,1)
    if(b>=0)ix.push(b,b+1,u,b+1,u+1,u)
    b=u
    if(i<3)continue
    for(let side of [-1,1]){
     const d=s+side*.043
     const q=v(C*s,t+.051,S*s,1)
     v(C*d+.025*S,t-.011,S*d-.025*C,1)
     v(C*d,t-.066,S*d,1)
     v(C*d-.025*S,t-.011,S*d+.025*C,1)
     ix.push(q,q+1,q+2,q,q+2,q+3)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.userData.bladesEnd=bladesEnd
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('grain',new T.Float32BufferAttribute(grain,1))
 return g
}
export function paddies(T,group,cards=null){
 const rand=random(219927)
 const U={soil:{value:ink()},clouds:{value:sky()},tm:{value:0},bright:{value:1},cloud:{value:0},drizzle:{value:0},gust:{value:.88},dusk:{value:0},
  gate:{value:new T.Vector2()},crop:{value:new T.Vector4()},sun:{value:daylight.sun}}
 const shader=(vs,fs)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:common+vs,fragmentShader:common+fs})
 const p=[],attributes=[],ix=[]
 function slab(x,z,w,d,y,shape){
  const n=shape===0?5:1
  // Refine the wet edge only in the two irrigation channels and their
  // six adjoining plots. Bed coordinates remain in the planting grid.
  const rows=shape===1?144:shape===0&&Math.abs(x)<22?35:n
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
   const dx=(i/n-.5)*w,dz=(j/rows-.5)*d
   const pos=shape===0?field52(x+dx,z+dz):[x+dx+(shape===1?Math.sign(x)*turnOut52(x,z+dz):0),z+dz]
   const k=p.length/3
   p.push(pos[0],y,pos[1]);attributes.push(dx,dz,shape)
   if(i&&j)ix.push(k-n-2,k,k-n-1,k-n-2,k-1,k)
  }
 }
 const mats=shader(riceVertex,riceFragment),high=riceStool(T,rand,true),low=riceStool(T,rand,false)
 const plots=[],m=new T.Object3D(),banks=batch(),rush=batch()
 // A common bank line supports the adjoining plots. The top edge stays
 // above the highest growing-season water, including the side channels.
 function ridge(x,z,length,angle,width,phase){
  const c=cos(angle),s=sin(angle),steps=Math.ceil(length/.744)
  let prev
  for(let j=0;j<=steps;j++){
   const f=j/steps,u=(f-.5)*length,q=u*.468+phase,r=sin(q)*.055+.032*sin(2.819*q)
   const crest=.183+.038*sin(q+.64)+.016*sin(u*3.34)
   const row=[]
   for(const [h,y,co] of [[-.67,-.019,0x695431],[-.481,.092,0x74653b],[-.282,crest,0x6b7826],[.283,crest*.934,0x737c29],[.482,.094,0x625532],[.67,-.019,0x554427]]){
    const w=width*(h+r)
    const [rx,rz]=field52(x+u*c-s*w,z+u*s+c*w)
    const cut=Math.abs(Math.abs(rx)-8.5)<1.1&&Math.abs(rz+19.42)<.454
    row.push(banks.pt(rx,cut?Math.min(y,.081):y,rz,co,.74+.45*rand()))
   }
   if(prev)banks.band(prev,row,false)
   prev=row
   if(j%2===0){
    for(let i=0;i<4;i++){
     const off=(rand()-.5)*.72,k=(rand()-.5)*.476*width
     const [x1,z1]=field52(x+(u+off)*c-s*k,z+(u+off)*s+c*k)
     for(let b=0;b<3;b++){
      const a=i+b*2.39,dx=.038*sin(a),dz=.038*cos(a)
      const h=.124+.117*rand()
      rush.quad([x1+dx,crest-.041,z1-dz],[x1-dx,crest-.04,z1+dz],[x1-dx-.133*cos(a),crest+h,z1+.107*sin(a)],[x1+dx-.093*cos(a),crest+h-.063,z1+.069*sin(a)],0x728a2a,.649+.686*rand())
     }
    }
   }
  }
 }
 for(const sign of [-1,1]){
  slab(sign*6.399,-.807,2.143,59.768,.056,1)
  slab(sign*8.114,-19.42,3.354,.439,.134,2)
  for(let j=0;j<4;j++){
   ridge(sign*43,-31+22*j,69.02,0,1.261,2*j+sign)
   ridge(sign*(8.5+23*j),2,66.02,PI*.5,1.371,j+1.45)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=sign*(20+23*i),z=-20+22*j
   slab(x,z,22.978,21.98,.033,0)
   const n=26,a=25,blades=new T.InstancedMesh(low,mats,n*a)
   for(let k=0;k<n;k++)for(let l=0;l<a;l++){
    const dx=(k-12.5)*.84,dz=(l-12)*.796
    const [u,t]=plantAround52(...field52(x+dx+.079*(rand()-.5),z+dz+.073*(rand()-.5)))
    m.position.set(u,.035,t)
    m.rotation.y=TAU*rand()
    m.scale.set(.89+.173*rand(),.79+.289*rand(),.91+.215*rand())
    m.updateMatrix();blades.setMatrixAt(k*a+l,m.matrix)
   }
   blades.name='田埂內的秧行'
   const [cx,cz]=field52(x,z)
   let r=0
   for(let s of [-11.5,11.5])for(let t of [-11,11]){
    const [ux,uz]=field52(x+s,z+t)
    r=max(r,hypot(ux-cx,uz-cz))
   }
   blades.boundingSphere=new T.Sphere(new T.Vector3(cx,.58,cz),r+1.24)
   group.add(blades);plots.push({x:cx,z:cz,blades})
  }
 }
 const wet=new T.BufferGeometry();wet.setIndex(ix)
 wet.setAttribute('position',new T.Float32BufferAttribute(p,3));wet.setAttribute('pond',new T.Float32BufferAttribute(attributes,3))
 const water=new T.Mesh(wet,shader(waterVertex,waterFragment))
 water.name='里山 / 灌渠與水田';group.add(water)
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const top=banks.attach(group,material,'里山 / 共用田埂',true)
 const root=rush.attach(group,material,'里山 / 田埂草坡')
 const edgeTick=paddyEdges52(T,group,U,top,root,cards)
 let day=-1
 return (t,x,z,q,eyeY=0)=>{
  const d=hypot(x,z,eyeY)
  if(day!==daylight.day){
   day=daylight.day
   const c=riceYear(day)
   U.crop.value.set(c.water,c.height,c.ripe,c.reaped)
   // Drop the exact triangles the vertex shader would collapse to a point.
   high.setDrawRange(0,c.ripe*(1-c.reaped)<.0459?high.userData.bladesEnd:high.index.count)
   root.material.color.setRGB(1+.347*c.ripe,1-.233*c.ripe,1-.05*c.ripe)
  }
  U.tm.value=t;U.bright.value=daylight.heat;U.cloud.value=daylight.cloud
  U.drizzle.value=daylight.rain;U.gust.value=daylight.wind;U.dusk.value=daylight.dusk
  U.gate.value.set(v.pool[0],v.pool[1])
  for(const r of plots){
   const l=hypot(x-r.x,z-r.z,eyeY)
   r.blades.visible=l<(q?137:75)
   r.blades.geometry=l<(q?39:22)?high:low
  }
  water.visible=top.visible=d<656;root.visible=d<162
  edgeTick(x,z,q,eyeY)
 }
}
