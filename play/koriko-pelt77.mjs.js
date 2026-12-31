// Harbour residents. Shafts are combed in rest space, so the stripe on the
// lower leg travels with the paw. No transparency passes or fur billboards.
import {batch,random} from './sculpt.mjs.js'
const {PI,sin,cos,abs,min,max,exp,sqrt,hypot,atan2,pow}=Math,turn=PI*2
const sides=[-1,1],clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
const fade=(x,w)=>exp(-x*x/(w*w)),signpow=(x,f)=>Math.sign(x)*pow(abs(x),f)
const cream=0xf8ede0,porcelain=0xfff5ed,shadow=0xd5bda7,ink=0x16151f,ginger=0xe4954d,marmalade=0xa14c23
const warm=0x553529,brown=0x452c24,belly=0xf2dec5,tux=0x474246
function mix(a,b,f){return a+(b-a)*f}
function blend(T,a,b,f){return new T.Color(a).lerp(new T.Color(b),clamp(f))}
function sample(keys,u){
 const t=u*(keys.length-1),k=min(keys.length-2,Math.floor(t)),f=t-k
 const a=keys[max(0,k-1)],b=keys[k],c=keys[k+1],d=keys[min(keys.length-1,k+2)]
 return b.map((x,i)=>x+.5*f*((c[i]-a[i])+f*(2*a[i]-5*x+4*c[i]-d[i]+f*(3*(x-c[i])+d[i]-a[i]))))
}
let fleece
function hairMap(T){
 if(fleece)return fleece
 const w=256,h=128,data=new Uint8Array(w*h*4),rng=random(77861)
 const lancets=Float32Array.from({length:w*h},()=>rng()-.5)
 const strand=(x,y)=>lancets[(x&255)+((y&127)<<8)]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(x+y*w)*4
  let fine=0,body=0
  for(let j=-7;j<=7;j++){
   const q=strand(x,y+j)
   fine+=q*(8-abs(j))/8
   body+=(q*.51+strand(x+1,y+j)*.31+strand(x-1,y+j)*.18)*(8-abs(j))/8
  }
  data[i]=128+120*max(-1,min(1,fine*.78))
  data[i+1]=128+118*max(-1,min(1,body))
  data[i+2]=128+245*strand(x,y);data[i+3]=255
 }
 const map=fleece=new T.DataTexture(data,w,h,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function peltMaterial(T){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.878,side:T.DoubleSide})
 const brush=hairMap(T)
 m.customProgramCacheKey=()=> 'koriko-pelt77'
 m.onBeforeCompile=s=>{
  s.uniforms.peltGrain={value:brush}
  s.vertexShader='attribute vec3 fiberFlow;varying vec3 vfCoat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvfCoat=fiberFlow;')
  s.fragmentShader='uniform sampler2D peltGrain;varying vec3 vfCoat;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 thread=vfCoat.xy;
   vec3 fuzz=texture2D(peltGrain,thread*vec2(.39,.68)).rgb-.5;
   vec3 smallHair=texture2D(peltGrain,thread+fuzz.bg*.0043).rgb-.5;
   vec3 underFur=texture2D(peltGrain,thread*vec2(.623,.777)+.183).rgb-.5;
   float root=vfCoat.z;
   float hairLuma=root*(smallHair.r*.318+smallHair.b*.18+underFur.g*.164+fuzz.b*.147);
   diffuseColor.rgb *= max(.52,1.+hairLuma);
  `).replace('#include <opaque_fragment>',`float downyRim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
   outgoingLight += root*downyRim*downyRim*(vec3(.018,.015,.016)+diffuseColor.rgb*.066);
   #include <opaque_fragment>`)
 }
 return m
}
// Anchor the fibre coordinates before the leg or tail is animated. A zero
// weight leaves bare leather, brass, nose leather and whiskers uncombed.
export function comb(T,mesh,zone,kind,kit=false,limit=Infinity){
 const g=mesh.geometry,ps=g.attributes.position,n=ps.count,flow=new Float32Array(3*n)
 const night=kind==='black',dog=kind==='jeff',longHair=!kit&&(kind==='white'||dog)
 for(let i=0;i<n;i++){
  const x=ps.getX(i),y=ps.getY(i),z=ps.getZ(i),ax=abs(x)
  let u=0,v=0,w=i>=limit?0:1
  if(zone==='head'){
   const fan=atan2(y+.027,sqrt(x*x+.00056)+.036)
   u=fan*.071+.117*z+.033*y+.0031*sin(y*101+z*37+x*31)+.0013*cos(x*153-y*171)
   v=.613*hypot(x,y+.026)-.417*z+.178*x
  }else if(zone==='ear'){
   u=x+.28*z-.22*y+.003*sin(y*69+z*61)
   v=.86*y+.2*z
  }else if(zone==='leg'){
   u=x*.74+z*.74+.005*sin(y*51+z*21);v=.93*y+.15*z
  }else if(zone==='tail'){
   u=x*.053+z*.067+.002*sin(y*9+z*3);v=y*.596
  }else{
   u=(z-.21*y)*.91+x*.452+.0048*sin(53*y+z*15)+.0091*cos(z*24+x*21)
   v=y*.87+.26*z+.13*ax
  }
  flow[i*3]=(u+.00169*sin(v*162+u*41))*7.031
  flow[i*3+1]=v*(longHair?5.75:8.371)
  flow[i*3+2]=w*(night?1.31:longHair?1.03:.9)
 }
 g.setAttribute('fiberFlow',new T.BufferAttribute(flow,3))
 return mesh
}
function lastVertex(q){
 let n=0
 for(const j of q.idx)n=max(j+1,n)
 return n
}
// A lock follows its own underlying surface all the way from the root to
// the tapered end. The edges turn back into the coat, never pointing across
// the body like the facets of a cone. Input angles are in coat coordinates.
function feather(q,surface,normal,paint,u,v,du,dv,width,lift){
 let prev
 for(let j=0;j<6;j++){
  const f=j/5,h=sin(f*PI),spread=width*(.438+.79*h)*(1-.96*ease((f-.52)/.48))
  const row=[]
  for(let i=-2;i<=2;i++){
   const w=i/2,s=u+du*f,t=v+dv*(.37*f+.63*f*f)+w*spread
   const p=surface(s,t),n=normal(s,t)
   const depth=lift*((.45+.55*h)*(1-w*w*.741)*ease(f/.34)-.182)+lift*.53*f*f*f
   const tint=.959+.075*f-.049*w*w
   row.push(q.pt(p[0]+depth*n[0],p[1]+depth*n[1],p[2]+depth*n[2],paint(p,s,t),tint))
  }
  if(prev)du<0?q.band(row,prev,false):q.band(prev,row,false)
  prev=row
 }
}
function thread(q,points,r,color,n=8){
 let prev
 for(let j=0;j<=n;j++){
  const [x,y,z]=sample(points,j/n),w=r*(1-.812*j/n),row=[]
  const end=sample(points,min(1,j/n+.01)),start=sample(points,max(0,j/n-.01))
  const dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2]
  const k=1/max(.000001,hypot(dx,dy)),f=1/max(.000001,hypot(dx,dy,dz))
  for(let i=0;i<4;i++){
   const a=i*PI*.5,s=w*sin(a),c=w*cos(a)
   row.push(q.pt(x-k*dy*s-dz*dx*k*f*c,y+k*dx*s-dz*dy*k*f*c,z+hypot(dx,dy)*f*c,color,.98))
  }
  if(prev)q.band(prev,row)
  prev=row
 }
}
function sections(q,keys,paint,slices,steps){
 let prev
 for(let i=0;i<=steps;i++){
  const [y,cx,z,rx,rz]=sample(keys,i/steps),row=[]
  for(let j=0;j<slices;j++){
   const t=turn*j/slices,s=sin(t),c=cos(t)
   row.push(q.pt(cx+max(.00003,rx)*s,y,z+max(.00003,rz)*c,paint,.925+.076*c))
  }
  if(prev)q.band(row,prev)
  prev=row
 }
}

// Corneas are shallow cuts of the actual sculpted head. The lid closes
// over the same curved patch, without shrinking, squashing or moving the eye.
function corneas(T,neck,kind,kit,point,eye){
 const dog=kind==='jeff',night=kind==='black',tab=kind==='tabby',pied=kind==='pied'
 const [cx,cy,rx,ry]=eye,mask=batch(),data=[]
 for(const side of sides){
  let prev
  for(let j=0;j<=8;j++){
   const r=max(.0001,j/8),row=[]
   for(let k=0;k<36;k++){
    const t=turn*k/36,u=r*sin(t),v=r*cos(t),x=side*(cx+rx*u)
    const y=cy+ry*(v+(dog?-.176:night?.038:.145)*u)
    const z=point(x,y)+.00156+(night?.0066:.0041)*(1-r*r)
    row.push(mask.pt(x,y,z,night?0xfff2df:0x392f26))
    data.push(u,v,side)
   }
   if(prev)mask.band(prev,row)
   prev=row
  }
 }
 const lid=new T.Vector4(1,0,0,0)
 const pigment=new T.Color(dog?0x996238:tab?0x8ab346:pied?0xbaa274:0x85a5ae)
 const m=new T.MeshStandardMaterial({roughness:.346,vertexColors:true,side:T.DoubleSide})
 m.userData.lid=lid
 m.customProgramCacheKey=()=> 'koriko-corneas86'
 m.onBeforeCompile=s=>{
  s.uniforms.eyeMotion={value:lid}
  s.uniforms.eyePigment={value:pigment}
  s.uniforms.eyeClass={value:night?0:dog?3:kit?2:1}
  s.vertexShader='attribute vec3 eyeXY;varying vec3 vEyeXY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEyeXY=eyeXY;')
  s.fragmentShader='uniform vec4 eyeMotion;uniform vec3 eyePigment;uniform float eyeClass;varying vec3 vEyeXY;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 stEye=vEyeXY.xy;
    float sideEye=vEyeXY.z;
    float lidOpen=eyeMotion.x;
    bool wide=eyeClass<.5;
    bool hound=eyeClass>2.5;
    float aperture=sqrt(max(0.,1.-stEye.x*stEye.x));
    float seamEye=(-.085+.119*stEye.x*stEye.x)*(1.-lidOpen);
    float lidTop=aperture*mix(.055,hound?.42:.99,lidOpen)+seamEye;
    float lidBottom=-aperture*mix(.055,hound?.877:1.,lidOpen)+seamEye;
    float edgeEye=min(lidTop-stEye.y,stEye.y-lidBottom);
    if(edgeEye<0.)discard;
    vec2 centerEye=vec2((wide?-.241:-.106)+eyeMotion.y*sideEye,(hound?.143:.008)+eyeMotion.z);
    vec2 irisEye=stEye-centerEye;
    float outerEye=length(irisEye*vec2(1.,hound?.72:.928));
    vec2 pupilSize=wide?vec2(.272,.468):hound?vec2(.409,.594):eyeClass>1.5?vec2(.558,.688):vec2(.396,.627);
    pupilSize=mix(pupilSize,wide?vec2(.398,.525):hound?vec2(.483,.626):vec2(.694,.736),eyeMotion.w);
    float pupilEye=length(irisEye/pupilSize);
    float spoke=atan(irisEye.y,irisEye.x+.00001);
    float ringEye=sin(53.*spoke+7.*outerEye)+.67*cos(29.*spoke-3.*outerEye);
    vec3 pearlEye=wide?vec3(1.,.926,.786):vec3(.798,.681,.538);
    vec3 coatEye=eyePigment*(.874-.456*stEye.y+.107*ringEye);
    coatEye=mix(coatEye,vec3(.031,.019,.015),smoothstep(.688,.87,outerEye));
    vec3 resultEye=wide?pearlEye:mix(coatEye,pearlEye,smoothstep(.868,.934,outerEye));
    resultEye=mix(vec3(.004,.004,.007),resultEye,smoothstep(.947,1.062,pupilEye));
    float borderEye=min(edgeEye,1.-length(stEye));
    float trimEye=smoothstep(.016,wide?.068:.093,borderEye);
    resultEye=mix(vec3(.018,.009,.008),resultEye,trimEye);
    float upperShade=smoothstep(.008,hound?.41:.243,lidTop-stEye.y);
    resultEye*=mix(hound?.355:.536,1.,upperShade);
    vec2 glintEye=irisEye-vec2(-.165*sideEye,.226);
    float glareEye=(1.-smoothstep(.034,wide?.09:.152,length(glintEye)))*trimEye*smoothstep(.26,.63,lidOpen);
    glareEye+=.24*(1.-smoothstep(.018,.065,length(glintEye+vec2(.173*sideEye,.091))))*trimEye;
    diffuseColor.rgb=resultEye;
  `).replace('#include <opaque_fragment>',`outgoingLight += vec3(.933,.964,1.)*glareEye;
    #include <opaque_fragment>`)
 }
 const gaze=mask.attach(neck,m,'Port / irises')
 gaze.geometry.setAttribute('eyeXY',new T.Float32BufferAttribute(data,3))
 return lid
}

function muzzle(T,kind,kit,q,rng){
 const dog=kind==='jeff',night=kind==='black',tab=kind==='tabby',pie=kind==='pied'
 const eye=dog?[.056,.036,.0228,.0168]:night?[.056,.018,.0321,.0357]:kit?[.045,.018,.0225,.0226]:tab?[.048,.016,.0231,.0234]:[.046,.018,.0211,.0212]
 const [ex,ey,rx,ry]=eye
 const y0=dog?.001:night?.009:.006,ry0=dog?.15:night?.114:.106
 const radius=dog?.15:night?.116:tab?.117:.113
 const base=night?0x29272e:dog?brown:tab?ginger:pie?tux:cream
 function ring(y){
  const n=(y-y0)/ry0,r=sqrt(max(.000001,1-n*n))
  const w=r*radius*(1+(dog?.04:-.061)*n+(night?.021:.04)*fade(n+.25,.488))
  return [w,r*(dog?.128:night?.111:.102),dog?-.009:.003]
 }
 function detail(x,y,c){
  const ax=abs(x)
  const u=(ax-ex)/rx,v=(y-ey)/ry-(dog?-.176:night?.038:.145)*u
  const d=hypot(u,v)
  const orbital=((dog?.01:.0056)*fade(d-1.085,.355)-.0027*fade(d,.82))*(dog?1+.29*v:1+.13*v)
  if(dog){
   const brow=.025*fade(ax-.071,.057)*fade(y-.066-.20*(.06-ax),.034)
   const stop=.056*fade(x,.057)*fade(y-.002,.058)
   const muzzle=.08*exp(-pow(ax/.09,4)-pow((y+.064)/.081,4))
   return c*(orbital+brow+stop+muzzle)
  }
  const cheek=(night?.015:.019)*fade(ax-.034,.035)*fade(y+.029,.034)
  const muzzle=(night?.01:.027)*fade(x,.037)*fade(y+.014,.041)
  const jaw=(night?.011:.019)*fade(x,.049)*fade(y+.061,.027)
  return c*(orbital+cheek+muzzle+jaw)
 }
 const [orbitW,orbitR,orbitZ]=ring(ey),faceCos=sqrt(1-(ex/orbitW)**2)
 const eyeDepth=orbitZ+orbitR*faceCos+detail(ex,ey,faceCos)
 function orbit(x,y,z){
  if(dog||night)return z
  const d=hypot((abs(x)-ex)/rx,(y-ey)/ry)
  // Preserve the rounded upper orbit, relax the sharp nose-facing plane.
  const plane=eyeDepth-.382*(abs(x)-ex)-.202*(y-ey)
  return mix(z,plane,.673*(1-ease((d-.537)/1.019)))
 }
 function front(x,y){
  const [w,d,z]=ring(y),c=sqrt(max(0,1-(x/w)**2))
  return orbit(x,y,z+d*c+detail(x,y,c))
 }
 function paint(x,y,z,c){
  const ax=abs(x),f=clamp(c)
  if(dog){
   const stripe=.018+.014*ease((y-.076)/.057)+.053*ease((.037-y)/.06)
   const forehead=clamp((stripe+.003*sin(y*87)-ax+.002)/.006)*ease((z+.101)/.112)
   const bib=ease((-.062-y)/.061)*ease((z+.14)/.108)
   return blend(T,base,belly,max(forehead,bib))
  }
  if(pie){
   const taper=.005+.015*ease((.09-y)/.08)+.081*ease((.014-y)/.071)
   return blend(T,tux,cream,max(ease((-y-.022)/.03),ease((taper-ax+.005)/.009)*ease((z-.031)/.038)))
  }
  if(tab){
   const brow=fade(ax-(.014+.009*sin((y-.06)*46)),.006)+.81*fade(ax-(.031+.012*sin((y-.041)*32)),.005)+.71*fade(ax-.054,.006)
   const widow=ease((y-.033+.009*sin(ax*152))/.024)*brow
   const cheek=fade((y-.013)+.4*(ax-.069)+.18*(.07-z),.008)+.746*fade(y+.017+.316*(ax-.073),.005)
   const stripes=max(widow*ease((z+.009)/.061),cheek*ease((ax-.058)/.023))
   const creamMask=max(ease((-y-.012-ax*.42)/.033),fade(x,.034)*fade(y+.02,.033)*f)
   return blend(T,blend(T,base,marmalade,.911*stripes),0xfff1d0,creamMask)
  }
  return base
 }
 // More meridians in front; a continuous nasal bridge and split whisker
 // pads grow out of the same cross-section as the orbit and lower jaw.
 const bands=dog?44:38,sectors=dog?76:68
 let prev
 for(let j=0;j<=bands;j++){
  const y=y0+ry0*sin((j/bands-.5)*PI),[w,d,z0]=ring(y),row=[]
  for(let k=0;k<sectors;k++){
   const t=k*turn/sectors,a=t-.526*sin(t),c=cos(a),x=w*sin(a)
   const z=c>0?orbit(x,y,z0+d*c+detail(x,y,c)):z0+d*c
   const eyeR=hypot((abs(x)-ex)/rx,(y-ey)/ry)
   const shade=.955+.075*(y-y0)/ry0-(.198+.232*ease((y-ey)/ry))*fade(eyeR-1.011,.25)*max(0,c)
   row.push(q.pt(x,y,z,paint(x,y,z,c),shade))
  }
  if(prev)q.band(row,prev)
  prev=row
 }
 if(!night&&!tab&&!dog){
  const furFace=(y,t)=>{
   const [w,d,z]=ring(y),x=w*sin(t),c=cos(t)
   return [x,y,z+d*c+detail(x,y,max(0,c))]
  }
  for(const side of sides)for(let n=0;n<(kit?9:19);n++){
   const y=.053-rng()*.082,t=side*(.98+1.038*rng())
   const pigment=([x,y,z],f,t)=>paint(x,y,z,cos(t))
   feather(q,furFace,(y,t)=>[sin(t),-.16,cos(t)],pigment,y,t,kit?-.033:-.05,side*(.114+.245*rng()),kit?.064:.079,kit?.0034:.0066)
  }
 }
 if(dog){
  // Relaxed upper lips drape past the jaw. The nose and philtrum stop
  // at the join instead of floating above a dark inverted triangle.
  sections(q,[[-.149,0,.113,.002,.002],[-.143,0,.127,.051,.037],[-.121,0,.135,.075,.058],[-.083,0,.12,.069,.058],[-.069,0,.107,.005,.005]],0xcbbb9f,22,10)
  for(const s of sides){
   const folds=[[-.145,.055,.159,.002,.002],[-.137,.052,.153,.025,.033],[-.118,.049,.155,.038,.049],[-.092,.046,.156,.047,.061],[-.062,.044,.161,.052,.066],[-.029,.039,.168,.049,.064],[-.001,.033,.161,.041,.054],[.018,.027,.155,.027,.041],[.027,.019,.14,.002,.003]]
   sections(q,folds.map(([y,x,z,w,d])=>[y,x*s,z,w,d]),0xf1dfc5,24,21)
  }
 }
 const limit=lastVertex(q)
 if(dog){
  sections(q,[[-.051,0,.223,.002,.002],[-.042,0,.225,.018,.011],[-.029,0,.228,.035,.017],[-.015,0,.225,.041,.019],[-.002,0,.221,.036,.018],[.004,0,.215,.014,.011],[.006,0,.213,.002,.002]],0x343036,24,12)
  for(const s of sides){
   // Root each guard hair just inside the matching lip section.
   for(const [j,[x,y,z]] of [[.044,-.062,.227],[.054,-.077,.222],[.063,-.092,.213]].entries()){
    q.ell(s*x,y,z-.001,.003,.0025,.0021,0x997864,7,4)
    thread(q,[[s*x,y,z-.005],[s*(x+.016),y+.002,z+.006],[s*(x+.046),y-.005,z+.011],[s*(x+.088),y-.022-j*.007,z+.007]],.00123,0xb2977a,7)
   }
   q.ell(s*.018,-.021,.241,.009,.007,.004,0x131014,13,6)
   thread(q,[[s*.027,-.021,.242],[s*.022,-.014,.244],[s*.014,-.015,.245],[s*.011,-.024,.244]],.0019,0x736568,6)
   thread(q,[[0,-.091,.207],[s*.009,-.108,.188],[s*.024,-.123,.186]],.0035,0x6a483b)
  }
  thread(q,[[0,-.036,.234],[0,-.063,.214],[0,-.093,.207]],.003,0x674d40)
 }else{
  const noseZ=front(0,-.019)
  sections(q,[[-.031,0,noseZ-.001,.001,.002],[-.027,0,noseZ+.001,.006,.004],[-.021,0,noseZ+.001,.013,.006],[-.017,0,noseZ,.013,.006],[-.015,0,noseZ-.001,.006,.004],[-.014,0,noseZ-.003,.001,.001]],night?0xb24e52:0xe39486,16,10)
  const lip=night?0x120f1a:0x774c42
  const mark=(x,y,depth=.0015)=>[x,y,front(x,y)+depth]
  thread(q,[mark(0,-.029),mark(0,-.036),mark(0,-.046)],.0017,lip,6)
  for(const s of sides){
   if(!night){
    // Superciliary hairs sweep back over the outside of the eye.
    for(let j=0;j<2;j++){
     const x=s*(ex+.009+j*.01),y=ey+ry+.009+j*.002,z=front(x,y)
     thread(q,[[x,y,z-.002],[x+s*.015,y+.012,z+.006],[x+s*.047,y+.028-j*.01,z+.005],[x+s*.073,y+.034-j*.018,z-.012]],.00097,0xfff4d9,7)
    }
   }
   q.ell(.008*s,-.022,noseZ+.005,.0022,.00148,.001,0x642c2a,8,4)
   thread(q,[mark(0,-.044),mark(.008*s,-.047),mark(.016*s,-.049),mark(.024*s,-.048)],.0017,lip,9)
   for(let j=0;j<(night?3:5);j++){
    const u=night?j/2:j/4,y=-.026-.018*u,x=(.039+.008*sin(u*PI))*s
    const endY=y+.012-u*(night?.042:.064),len=(kit?.149:night?.197:.193)-.022*u*u
    const end=night?.117:.127
    const start=mark(x,y,-.0005)
    thread(q,[start,[s*(x*s+.035),y+.003-u*.003,mix(start[2],end,.47)+.008],[s*(len*.674),y+.008-u*.011,mix(start[2],end,.78)+.007],[s*len,endY,end]],night?.00143:.00098,night?0x211922:0xfff6eb,19)
   }
  }
 }
 return {front,eye,limit}
}
function auricle(T,q,kind,kit,rng){
 const dog=kind==='jeff',night=kind==='black',tab=kind==='tabby',pie=kind==='pied'
 if(dog){
  const shape=[[-.161,.032,.012,.002,.002],[-.151,.036,.016,.022,.037],[-.114,.046,.022,.037,.062],[-.051,.047,.023,.047,.085],[.009,.033,.01,.051,.089],[.066,.019,-.005,.039,.072],[.093,-.005,-.014,.018,.043],[.097,-.012,-.015,.001,.002]]
  sections(q,shape,0x493027,26,22)
  const drop=(u,t)=>{
   const [y,x,z,w,d]=sample(shape,u)
   return [x+w*sin(t),y,z+d*cos(t)]
  }
  for(let n=0;n<13;n++)feather(q,drop,(u,t)=>[sin(t),-.07,cos(t)],()=>0x493027,.36+.51*rng(),-.25+rng()*3.87,-.254,.08,.121,.0053)
  return
 }
 const shell=night?0x221f2a:tab?ginger:pie?tux:cream
 const inside=night?0x765482:pie?0x9e6b63:0xde9b8a
 const high=night?.174:kit?.094:.106
 const rows=[[-.03,-.004,.05,.038],[.014,.003,.049,.035],[.318*high,.011,.043,.026],[.676*high,.022,.027,.018],[.889*high,.026,.013,.012],[.977*high,.026,.006,.007],[high,.025,.001,.001]]
 let prev
 for(let j=0;j<=19;j++){
  const t=j/19,[y,x,w,d]=sample(rows,t),row=[]
  for(let k=0;k<34;k++){
   const theta=k*turn/34,along=sin(theta),forward=cos(theta)
   const bowl=ease((forward-.336)/.32)*ease((t-.097)/.12)*ease((.936-t)/.052)
   const col=blend(T,shell,inside,bowl)
   const edge=fade(forward-.465,.165)
   const z=forward*d*(night?1.13:1.05)-.014*t-.014*bowl*(1-t*.785)+.0028*edge
   row.push(q.pt(x+w*along,y,z,col,.938-.18*bowl*(1-t)+.146*edge))
  }
  if(prev)q.band(row,prev)
  prev=row
 }
 if(!night)for(let k=0;k<6;k++){
  const y=.011+k*.008,x=-.016+k*.004
  thread(q,[[x,y,.019-.002*k],[x+.014,y+.011,.017-.002*k],[.031,y+.008,.014-.002*k]],.00091,pie?0xbd978f:0xf6d6bf,7)
 }
}
export function portFace(T,neck,kind,small,m,rng){
 const q=batch(),ear=batch()
 const {front,eye,limit}=muzzle(T,kind,small,q,rng)
 auricle(T,ear,kind,small,rng)
 const head=comb(T,q.attach(neck,m,'Muzzle and crest',true),'head',kind,small,limit)
 const lids=corneas(T,neck,kind,small,front,eye)
 const dog=kind==='jeff',ears=[]
 for(const s of sides){
  const e=comb(T,ear.attach(neck,m,'Port / ear',true),'ear',kind,small)
  e.position.set((dog?.111:.068)*s,dog?.021:.061,dog?-.01:.001)
  e.scale.x=s;ears.push({m:e,s})
 }
 return {head,lids,ears}
}

// A longitudinal section carries dorsal and ventral landmarks independently.
// Shoulder, throat and breast are one continuous shell (no neck cylinder).
export function portTorso(T,upper,kind,kit,m,rng){
 const dog=kind==='jeff',tab=kind==='tabby',pie=kind==='pied',night=kind==='black',mane=kind==='white'&&!kit
 const q=batch()
 const rows=dog?[
  [.003,.263,-.343,.26,-.343],[.097,.362,-.304,.16,-.305],[.129,.411,-.234,.126,-.231],
  [.131,.407,-.13,.124,-.129],[.135,.406,-.018,.117,-.009],[.142,.423,.071,.107,.079],
  [.15,.446,.129,.116,.177],[.157,.455,.156,.158,.262],[.159,.464,.178,.237,.327],
  [.15,.474,.203,.304,.361],[.132,.489,.239,.383,.381],[.103,.493,.279,.422,.363],[.002,.47,.29,.47,.29]
 ]:[
  [.003,.267,-.281,.264,-.281],[.071,.338,-.245,.2,-.239],[.087,.361,-.187,.19,-.181],
  [.081,.356,-.107,.193,-.099],[.078,.35,-.015,.185,-.014],[.082,.363,.067,.183,.074],
  [.087,.382,.104,.187,.149],[.088,.406,.128,.216,.216],[.083,.434,.135,.274,.249],
  [.07,.461,.142,.348,.255],[.065,.49,.149,.421,.257],[.062,.515,.163,.477,.246],[.002,.519,.193,.519,.193]
 ]
 function surface(f,t){
  const [w,by,bz,fy,fz]=sample(rows,f),c=cos(t),s=sin(t),u=(1+c)*.5
  const volume=(night?.98:tab?1.15:kit?1.055:mane?1.17:1)
  const r=1+(volume-1)*ease(f/.161)*ease((1-f)/.144)
  const shoulder=1+.043*fade(f-.549,.135)*fade(abs(s)-.841,.32)
  let x=w*r*s*shoulder,y=mix(fy,by,u),z=mix(fz,bz,u)
  if(!dog&&!night){
   y+=(r-1)*c*.078
   z-=(r-1)*c*.073*ease((f-.518)/.28)
  }
  return [x,y,z]
 }
 function fur(x,y,z,f,t){
  const c=cos(t),s=sin(t)
  if(dog){
   // White undercoat, broad saddle, two descending lobes by the ribs
   // and hindquarters, a pale collar and a white-pointed tail.
   const edge=.298-.082*fade(z+.213,.064)-.104*fade(z-.012,.079)+.059*fade(z+.113,.052)+.143*ease((z-.056)/.09)
   const variation=.009*sin(63*z+2.38*s)+.005*cos(79*z-3*s)
   let coverage=ease((y-edge+variation)/.019)*ease((.179-z)/.028)
   coverage*=1-.61*fade(x,.031)*fade(z+.116,.133)
   return blend(T,belly,0x55342a,coverage)
  }
  if(night)return 0x29272e
  if(tab){
   const stripes=cos(z*79+1.4*c+.49*sin(31*z)+1.284*sin(t*2.31+20*z))
   const creamPatch=max(ease((.221-y)/.059),ease((f-.489)/.126)*ease((-c-.291)/.631))
   const pigment=blend(T,ginger,marmalade,ease((stripes+.02)/.76)*(.59+.273*c))
   return blend(T,pigment,0xffefd6,creamPatch)
  }
  if(pie){
   const patch=ease((y-.201+.016*cos(23*z+3*c))/.034)*ease((.218-z)/.043)
   const scarf=1-ease((f-.671)/.084)
   return blend(T,cream,tux,patch*scarf)
  }
  return cream
 }
 let prev
 const count=dog||tab?50:38,slices=tab?37:31
 for(let k=0;k<=count;k++){
  const f=k/count,row=[]
  for(let j=0;j<slices;j++){
   const t=turn*j/slices,[x,y,z]=surface(f,t)
   const tint=.942+.081*cos(t)+.032*sin(19*t+53*f)
   row.push(q.pt(x,y,z,fur(x,y,z,f,t),tint))
  }
  if(prev)q.band(prev,row)
  prev=row
 }
 // Long hair is rooted on the silhouette and follows the contour down and
 // back. The undercoat remains continuous right through the neck and haunch.
 const strands=mane?98:dog?76:kit?24:0
 for(let j=0;j<strands;j++){
  const chest=j<strands*.55
  const f=chest?.637+.268*rng():.235+.391*rng()
  const t=chest?PI+2.043*(rng()*2-1):turn*rng()
  const length=chest?(mane?.164:dog?.136:.096):.066
  const spread=mane?.112:dog?.094:.074
  const lift=mane?.0093:dog?.0065:.0032
  const normal=(u,t)=>[sin(t),cos(t)*(1-ease((u-.483)/.23)),-cos(t)*ease((u-.483)/.23)]
  const pigment=(p,s,t)=>fur(...p,s,t)
  const sway=Math.sign(sin(t))*(.085+.269*rng())
  feather(q,surface,normal,pigment,f,t,-length*(.81+.29*rng()),chest?-sway:sway,spread,lift)
 }
 const limit=lastVertex(q)
 if(dog){
  function choker(t,level,offset=0){
   return [(.158+offset)*sin(t),.353-.092*cos(t)+level,.235+(.128+offset)*cos(t)+level*.362]
  }
  let prev
  for(const [y,o] of [[-.023,-.007],[-.021,.003],[-.016,.008],[.017,.008],[.022,.005],[.024,-.008]]){
   let row=[]
   for(let k=0;k<40;k++){
    const t=k*turn/40
    row.push(q.pt(...choker(t,y,o),o>.006?0x282933:0x151423,.984+.03*sin(8*t)))
   }
   if(prev)q.band(row,prev)
   prev=row
  }
  for(let k=0;k<14;k++){
   const t=k*turn/14,p=choker(t,0,.011)
   q.ell(...p,.0098,.0098,.0079,0xc69455,11,5,t)
   q.ell(p[0]+sin(t)*.006,p[1]+.003,p[2]+cos(t)*.006,.004,.0034,.003,0xf5cea0,7,4)
  }
 }
 return comb(T,q.attach(upper,m,'Port / connected trunk',true),'body',kind,kit,limit)
}
