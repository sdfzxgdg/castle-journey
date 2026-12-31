import {litPortrait103,hairLight104,softFace134} from './light.mjs.js'
// Based on the Build 72 character studio. The working scarf and wardrobe
// are fitted here to the live arms, camera and hood.
import * as T from '../vendor/three.module.min.js'
import {collar77,velvetNormals} from './collar77.mjs.js'
import {fitSatchel77} from './satchel77.mjs.js'
// Read exported joint order, bind-space pivots and skin weights directly from the loaded glTF.
function bonesFor(doc){
 const list=doc.skins[0].joints
 const palette=list.map(()=>new T.Matrix4())
 const world=list.map(()=>new T.Matrix4()),euler=new T.Euler()
 const hierarchy=[],idx=new Map(list.map((v,i)=>[v,i]))
 function visit(node,parent=undefined){
  const j=idx.get(node),ob=doc.nodes[node]
  const offset=new T.Vector3().fromArray(ob.translation||[0,0,0])
  const rest=offset.clone().add(parent?.rest||new T.Vector3())
  const joint={j,name:ob.name,offset,rest,parent,inv:new T.Matrix4().makeTranslation(-rest.x,-rest.y,-rest.z)}
  hierarchy.push(joint)
  for(const child of ob.children||[])if(idx.has(child))visit(child,joint)
 }
 visit(doc.nodes.findIndex(n=>n.name==='Body'))
 if(hierarchy.length!==list.length||list.length!==32)throw Error('skeleton')
 const keyed=Object.fromEntries(hierarchy.map(({j,name})=>[name,world[j]]))
 const face=new T.Vector4(),muscles=new T.Vector4(),rounding={value:0}
 function pose(sample){
  for(const {j,name,offset,parent,inv} of hierarchy){
   const [a,b,c,x,y,z]=sample.bones[name]
   const frame=world[j].makeRotationFromEuler(euler.set(a,b,c))
   frame.setPosition(offset.x+x,offset.y+y,offset.z+z)
   if(parent)frame.premultiply(world[parent.j])
   palette[j].multiplyMatrices(frame,inv)
  }
  muscles.fromArray(sample.face,4)
  rounding.value=sample.face[8]
  face.set(...sample.face.slice(0,3),sample.face[3]||0)
 }
 return {pose,palette,face,keyed,muscles,rounding,index:Object.fromEntries(hierarchy.map(({j,name})=>[name,j]))}
}
const skinGLSL=`
attribute vec4 ids, mix4;
attribute vec3 shut, gaze, smile, pant, arc;
uniform mat4 joints[32];
uniform vec4 expression,muscles;
uniform float rounding;
attribute vec3 elevation,browL,browR,cheekLift,purse;
mat4 deformation(){
 return joints[int(ids.x)]*mix4.x+joints[int(ids.y)]*mix4.y+joints[int(ids.z)]*mix4.z+joints[int(ids.w)]*mix4.w;
}
vec4 skinned(mat4 bone){return bone*vec4(position+elevation*muscles.x+browL*muscles.y+browR*muscles.z+cheekLift*muscles.w+purse*rounding+shut*expression.x+gaze*expression.y+smile*expression.z+pant*expression.w+arc*(4.*expression.x*(1.-expression.x)),1.);}
`

;
function makeHead(T,art){
const head=new T.Group()
const paper=new T.Texture(art);paper.colorSpace=T.SRGBColorSpace;paper.needsUpdate=true;paper.anisotropy=4
const gray=new T.MeshStandardMaterial({roughness:.92,color:0xddd4c8,side:T.DoubleSide})
const {sin,cos,PI,exp,abs,pow,sqrt,max,min}=Math, tau=PI*2,cl=x=>max(0,min(1,x)),sq=x=>x*x,G=x=>exp(-x*x),lerp=(a,b,t)=>a+(b-a)*t
const tone=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),cl(t))
function spline(path,t){
 const n=path.length-1,q=cl(t)*n,i=min(n-1,Math.floor(q)),v=q-i,a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(n,i+2)]
 return b.map((k,j)=>k+v*.5*(c[j]-a[j]+v*(2*a[j]-5*k+4*c[j]-d[j]+v*(3*(k-c[j])+d[j]-a[j]))))
}
// Colour runs down each curved lock, so brushwork keeps its scale as the head turns.
const hairMat=hairLight104('hood',{},`
 varying vec2 flow;varying vec3 n;varying float seed;varying float h;
 attribute vec3 brush;
 `,`flow=brush.xy;seed=brush.z;h=position.y;n=normalMatrix*normal;`,`
 varying vec2 flow;varying vec3 n;varying float seed;varying float h;
 vec3 hairDye104(){
 float q=flow.x,v=flow.y;
 float path=q+.06*sin(v*6.+seed)*sin(q*3.14);
 float aa=1.-smoothstep(.016,.083,fwidth(q));
 float brush=sin(15.*path+seed+2.14*v)*.026+aa*(sin(37.*path-2.*v+seed)*.026+sin(73.*path+v*6.)*.019+sin(103.*path)*.016);
 float wisp=aa*sin(38.*path+v*v*5.+seed)*sin(path*17.2+seed*1.7)*.069;
 float glow=exp(-pow(abs((v-.38+.12*q+.071*sin(seed)+.04*sin(12.*path+seed))/.189),2.));
 float glint=exp(-pow(abs((path-.18*sin(seed))/.4),2.));
 float rim=smoothstep(.76,.998,abs(q));
 float silhouette=smoothstep(.028,.25,abs(normalize(n).z));
 float base=.33+.217*smoothstep(-80.,123.,h)+.033*sin(seed*21.)+.14*glint;
 base+=.103*glow+.048*glow*sin(15.*path+seed)+brush+wisp+.018*sin(q*9.+seed+v*8.);
 base-=.121*rim+.133*smoothstep(.82,1.,v)+.13*(1.-smoothstep(.0,.21,v))+.21*(1.-silhouette);
 vec3 col=mix(vec3(.068,.015,.004),vec3(.433,.114,.021),smoothstep(.09,.87,base));
 col+=vec3(.235,.119,.041)*smoothstep(.636,.98,base);
 float streak=fract(sin(dot(floor(vec2(q*140.+1.8*sin(v*9.+seed),v*122.)),vec2(293.27,47.33)))*34761.1);
 col*=1.+aa*((streak-.5)*.235+.054*sin(q*118.+v*6.+seed)*sin(q*53.+seed));
 col*=1.-.26*smoothstep(.94,.998,abs(q));
 col+=vec3(.053,.021,.003)*(1.-smoothstep(.0,.23,abs(normalize(n).z)))*glow;
 return col;
 }`)
let strandSerial=0
function comb(g,w,h){
 const values=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)values.push(-cos(tau*i/w),j/h,1.41*strandSerial)
 g.setAttribute('brush',new T.Float32BufferAttribute(values,3));strandSerial++
}
const ink=new T.MeshBasicMaterial({color:0x542619,side:T.BackSide})
const white=new T.Color('white'),parts=[]
function patch(name,w,h,fn,tex=null,line=0,inv=false){
 const pos=[],uv=[],colors=[],idx=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const [x,y,z,u=0,v=0,t=white]=fn(i/w,j/h)
  if(!Number.isFinite(x+y+z+u+v))throw Error(name)
  // The crown retains its full volume. The side locks follow the inset ear.
  const lockFit=/^(sweep|lock|crown)/.test(name)?1-.066*G((y-277)/68)*cl((abs(x)-44)/50):1
  pos.push(x*lockFit,245-y,z);uv.push(u/1254,1-v/1254);colors.push(t.r,t.g,t.b)
  if(i<w&&j<h){let a=i+j*(w+1),b=a+1,c=a+w+1,d=c+1;idx.push(...(inv?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}
 }
 const g=new T.BufferGeometry();for(const [n,v,d] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(n,new T.Float32BufferAttribute(v,d))
 g.setIndex(idx);g.computeVertexNormals()
 const strand=/^lock|^sweep/.test(name)
 if(strand)comb(g,w,h)
 const mat=strand?hairMat:new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide})
 const m=new T.Mesh(g,mat);m.name=name;parts.push({m,mat});head.add(m)
 if(line){
  const hull=g.clone(),a=hull.attributes.position,b=hull.attributes.normal
  for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)+line*b.getX(i),a.getY(i)+line*b.getY(i),a.getZ(i)+line*b.getZ(i))
  const f=new T.Mesh(hull,ink);head.add(f);m.userData.hull=f
 }
}
// Sections constrained to the A/B jaw silhouettes and to the ear-to-nose distance of the profile.
const skull=[[116,1,-7,-5,-8],[132,59,-6,65,-75],[171,88,-8,109,-110],[208,94,-7,127,-115],[244,91,-4,127,-111],[265,88,-3,122,-104],[282,86,0,122,-95],[301,86,3,128,-81],[319,83,12,130,-57],[336,76,25,128,-34],[351,62,48,123,2],[362,45,69,116,35],[370,24,85,106,63],[372,1,91,94,88]]
function skin(u,v){
 const a=(u-.5)*tau,[y,w,center,top,rear]=spline(skull,v),x=w*sin(a),X=abs(x),f=cos(a),e=G((X-44)/24)*G((y-269)/18)
 let z=center+(f<0?(center-rear)*f:(top-center)*pow(f,.88))
 if(f>0){
   z+=(8.1*G((y-297)/8.9)*G(x/11)+3.1*G((y-290)/15)*G(x/9)+5.5*G((X-56)/24)*G((y-306)/23)
    -4.1*G((X-44)/30)*G((y-258)/23)+5.9*e+1.0*G((y-326)/6)*G(x/19)
    -0.55*G((y-331+.009*x*x)/1.4)*G(x/19)+1.*G((y-334)/4)*G(x/16))*cl(f*2)
 }
 const light=cl(.26+.91*f-.10*sin(a)-.1*G((y-368)/8))
 return [x,y,z,247+x,y,tone(0xbd6441,0xffffff,light)]
}
// Hand-inked features in surface coordinates. Lids clip a moving iris, never scale it.
const U={shadeHood:{value:1},fullness:{value:0},chart:{value:paper},lids:{value:new T.Vector4()},mood:{value:new T.Vector4()},gaze:{value:new T.Vector2()}}
const deformation=`
uniform vec4 mood,lids;
uniform vec2 gaze;
float bell(float x){return exp(-x*x);}
vec3 shape(vec3 P,vec2 st){
 float y=st.y,x=abs(st.x),s=sign(st.x);
 float nearSide=smoothstep(34.,78.,P.z);
 float openM=mood.x,smile=mood.y,surprise=mood.z,cheeky=mood.w;
 float jaw=smoothstep(322.,367.,y)*smoothstep(-20.,75.,P.z);
 float cheek=bell((x-56.)/26.)*bell((y-311.)/18.)*nearSide;
 float lid=bell((x-44.)/22.)*bell((y-268.)/17.)*nearSide;
 float shut=mix(lids.x,lids.y,step(0.,s));
 P.y-=jaw*openM*5.6;
 P.z-=jaw*openM*3.2;
 P.x+=s*cheek*smile*1.8;
 P.y+=cheek*smile*2.8;
 P.z+=cheek*smile*2.4+lid*(1.5*surprise-1.65*shut);
 P.y-=lid*shut*1.4;
 float lip=bell(x/21.)*bell((y-332.)/7.)*nearSide;
 P.z+=lip*(1.3*surprise-2.7*openM);
 return P;
}`
const faceVert=deformation+`
 varying vec3 tint;varying vec2 pt;varying float depth;varying float yaw;
 void main(){
 pt=vec2(uv.x*1254.-247.,(1.-uv.y)*1254.);
 vec3 deformed=shape(position,pt);
 depth=deformed.z;tint=color;
 yaw=abs(normalize(modelViewMatrix[0].xyz).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(deformed,1.);
 }`
const travellerPaint=`
uniform sampler2D chart;uniform float fullness,shadeHood;
uniform vec4 mood,lids;uniform vec2 gaze;
varying vec2 pt;varying float faceDepth;varying float yaw;
float sat(float a){return clamp(a,0.,1.);}
float bell(float x){return exp(-x*x);}
float disk(vec2 v,vec2 radius){return length(v/radius);}
float ink(float d,float feather){return 1.-smoothstep(-feather,feather,d);}
float mask(float d){return ink(d,max(.28,fwidth(d)*.62));}
vec3 sampleAt(vec2 p){return texture2D(chart,vec2(p.x,1254.-p.y)/1254.).rgb;}
float noise(vec2 p){return fract(52.982*fract(dot(floor(p),vec2(.06711056,.00583715))))-.5;}
vec3 portraitPaint(){
 float x=abs(pt.x),s=sign(pt.x),y=pt.y;
 float smile=mood.y,joy=mood.x,sur=mood.z,imp=mood.w,cur=lids.z,rest=lids.w;
 float shut=mix(lids.x,lids.y,step(0.,s));
 float edge=smoothstep(.46,.98,yaw);
 vec3 base=vec3(1.,.647,.398);
 float warm=bell((x-54.)/(28.+0.58*4.))*bell((y-306.-4.*0.58)/(17.+3.*0.58));
 vec3 c=mix(base,vec3(1.,.433,.231),warm*(.62+smile*.22+.13));
 vec3 source=sampleAt(vec2(247.+pt.x,y+1.5*smile));
 float cheeks=smoothstep(289.,297.,y)*(1.-smoothstep(311.,319.,y))*(1.-smoothstep(68.,79.,x));
 c=mix(c,source,cheeks*(.39+.25*bell(x/13.)));
 // Watercolour strokes feather around the cheek, never over the eyelids.
 float blush=bell((x-57.)/23.)*bell((y-310.)/14.);
 c+=vec3(.032,-.049,-.030)*blush*(1.+.39*sin(pt.x*1.196+.57*pt.y));
 float nose=abs(length((vec2(pt.x,y)-vec2(.4,300.))*vec2(.88,1.))-6.);
 c=mix(c,vec3(.564,.16,.043),.66*mask(nose-.48)*(1.-smoothstep(300.,303.,y))*smoothstep(-3.5,2.5,pt.x));
 c=mix(c,vec3(.59,.183,.059),.8*mask(length(vec2(x-4.91,y-302.17))-.78));
 c*=1.-.115*bell((y-208.)/28.);
 // A few distinct, asymmetric sun freckles dotted across the bridge.
 vec2 l=vec2(x,y)+vec2(s*1.37,s*1.08);
 float freck=max(max(mask(length(l-vec2(16.,299.))-1.04),mask(length(l-vec2(30.,301.))-.87)),max(mask(length(l-vec2(48.,307.))-.94),mask(length(l-vec2(39.,295.))-.79)));
 c=mix(c,vec3(.57,.172,.029),freck*.74);
 float scale=1.+.162*fullness;
 c+=vec3(.022,-.028,-.017)*bell((y-300.)/8.)*bell(x/15.);
 c+=vec3(.055,.036,.012)*bell((y-295.)/2.7)*bell((pt.x+1.1)/3.5);
 c*=1.-.056*bell((y-303.)/2.5)*bell(x/7.1);
 float u=(x-44.8+.95*fullness)/((18.94+sur*.9)*scale);
 float U=abs(u);
 float arc=sqrt(max(0.,1.-u*u));
 float lifted=smile*4.8+rest*1.5;
 float row=269.55+1.8*fullness+.62*u-imp*u*3.+rest*1.6+gaze.y*2.7;
 float closed=row+7.+(1.-u*u)*(4.-smile*12.-rest*4.)-lifted;
 float high=row-(21.8+sur*3.4-rest*4.1-imp*2.25-smile*2.26)*arc*scale-.8;
 float low=row+(17.93+sur*2.1)*arc*scale-lifted*(1.-u*u);
 float top=mix(high,closed,shut);
 float bottom=mix(low,closed,shut);
 float clipX=1.-smoothstep(.91,1.04,U);
 float margin=max((U-1.)*21.,max(top-y,y-bottom));
 float eye=mask(margin)*(1.-smoothstep(.959,.998,shut));
 vec3 sclera=mix(vec3(1.,.944,.817),vec3(.67,.413,.259),.48*bell((y-top)/6.)+.18*U);
 vec2 delta=vec2(x-43.+fullness*.9+edge*1.7-s*gaze.x*6.*scale,y-270.5-1.7*fullness-gaze.y*7.35*scale+smile*1.2)/vec2(1.+fullness*.19,1.+fullness*.226);
 vec2 iris=delta/vec2(11.68-sur*1.5,17.14-sur*1.47);
 float ir=length(iris);
 vec3 amber=mix(vec3(.082,.022,.006),vec3(.53,.219,.046),smoothstep(-.58,.91,iris.y));
 amber*=1.+.11*sin(atan(iris.y,iris.x)*28.+ir*7.)*smoothstep(.48,.8,ir);
 amber=mix(amber,vec3(.048,.013,.004),smoothstep(.82,.985,ir));
 amber=mix(amber,vec3(.038,.011,.004),ink(length((iris+vec2(0.,.07))/(vec2(.49,.57)+vec2(.033*fullness)))-1.,.073));
 amber*=1.-.35*bell((y-top)/7.);
 amber=mix(amber,vec3(1.,.911,.696),mask(length(delta-vec2(-s*3.2,-7.7))-2.92));
 amber+=vec3(.48,.31,.15)*mask(length(delta-vec2(s*6.5,7.1))-1.28);
 c=mix(c,mix(sclera,amber,mask((ir-1.)*14.)),eye);
 float width=(1.2+.81*arc+.45*u)*(1.+.12*fullness)*(1.-.32*shut);
 float stroke=mask(abs(y-top+.28)-width)*clipX;
 vec3 umber=vec3(.061,.016,.006);
 c=mix(c,vec3(.428,.164,.049),ink(abs(y-top+5.4)-.49,.71)*clipX*.37*(1.-shut));
 c=mix(c,vec3(.516,.201,.072),mask(abs(y-bottom)-.43)*clipX*.53*(1.-shut)*(1.-eye));
 c=mix(c,umber,stroke);
 float v=(x-46.)/19.5;
 float brow=222.9+1.4*fullness+10.83*v*v+2.1*v-(sur*8.+smile*2.4+cur*6.7*s+imp*(5.*v+4.*s))+rest*4.+shut*2.2;
 float browEdge=max(abs(y-brow)-(2.7-.7*v)*sqrt(max(0.,1.-v*v)),20.*(abs(v)-1.));
 c=mix(c,mix(vec3(.066,.018,.005),vec3(.237,.066,.019),smoothstep(-2.,.8,y-brow)),mask(browEdge));
 float mouthWidth=mix(19.7+smile*5.62+imp*3.,10.,sur);
 float t=pt.x/(mouthWidth*(1.+1.025*edge));
 float arcM=max(0.,1.-t*t);
 float mid=327.6-5.45*t*t-smile*3.5*t*t-imp*3.*t+sur*1.5;
 float lip=mid-joy*(7.65+2.*edge)*arcM-sur*2.*arcM;
 float lower=mid+joy*(15.9+smile*3.1)*pow(arcM,.68);
 float lipD=max((abs(t)-1.)*mouthWidth,max(lip-y,y-lower));
 vec3 mouth=vec3(.142,.025,.008);
 mouth=mix(mouth,vec3(.79,.232,.116),mask(y*-1.+mid+joy*(4.1+5.*(t+.17)*(t+.17))));
 mouth=mix(mouth,vec3(.99,.838,.645),mask(y-lip-joy*(4.1-4.9*t*t))*smile);
 c=mix(c,mouth,mask(lipD));
 c=mix(c,vec3(.147,.031,.008),mask(abs(lipD)-(.90+.10*joy)));
 c*=1.-.072*bell((y-336.-joy*11.)/2.)*bell(x/8.);
 c=mix(base,c,smoothstep(23.,60.,faceDepth));
 c+=noise(pt*2.6)*vec3(.035,.032,.025)+noise(pt*.85)*.031+noise(pt*.37)*.008;
 // Warm reflected light from the scarf. Cool shadow follows the moving hood.
 float topShade=(1.-smoothstep(206.,280.,y-abs(pt.x)*.13))*.67;
 float temple=smoothstep(56.,97.,x)*(1.-smoothstep(280.,322.,y));
 float shade=shadeHood*min(.6,.41*topShade+.20*temple);
 c*=1.-shade*vec3(.87,1.,.96);
 c+=vec3(.079,.019,.004)*smoothstep(323.,369.,y)*(1.-eye);
 c*=1.-.047*bell((y-356.)/8.)*smoothstep(28.,74.,x);
 return max(c,vec3(0.));
 }`
const skinMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
skinMat.uniforms=U
skinMat.customProgramCacheKey=()=>'103-walker-skin'
skinMat.onBeforeCompile=h=>{
 Object.assign(h.uniforms,U)
 h.vertexShader=deformation+'\nvarying vec2 pt;varying float faceDepth;varying float yaw;\n'+
 softFace134(h.vertexShader).replace('#include <begin_vertex>',`
  pt=vec2(uv.x*1254.-247.,(1.-uv.y)*1254.);
  vec3 transformed=shape(position,pt);
  faceDepth=transformed.z;
  yaw=abs(normalize(modelViewMatrix[0].xyz).z);
 `)
 h.fragmentShader=travellerPaint+'\n'+litPortrait103(h.fragmentShader).replace('#include <color_fragment>',`
  #include <color_fragment>
  diffuseColor.rgb*=portraitPaint();
 `)
}
patch('portrait',142,104,skin,null,1.2)
const face=parts.at(-1)
face.mat=face.m.material=skinMat
face.m.receiveShadow=true
face.m.userData.hull.material=new T.ShaderMaterial({uniforms:U,vertexColors:true,side:T.BackSide,vertexShader:faceVert,fragmentShader:'void main(){gl_FragColor=vec4(.326,.136,.063,1.);}'})
for(const s of [-1,1]){
 patch('ear',44,30,(u,v)=>{
  const a=(u-.5)*tau,b=PI*(v-.5),x=cos(b)*sin(a),y=sin(b),z=cos(b)*cos(a)
  return [s*(83.5+15*x+2.5*y),305+23.5*y,2+22*z-11*x-8*max(0,z)*G(x/.6)*G(y/.65),152-10*x-2*max(0,z),305+15.5*y,tone(0xeebc88,0xfffbef,z*.6+.65)]
 },paper,1.25,s<0)
}
function tube(name,rows,col,inkSize=1){
 rows=rows.map(a=>a.length==4?[...a,0]:a)
 patch(name,56,32,(u,v)=>{
  const a=tau*(u-.5),[y,w,d,c,b=0]=spline(rows,v),l=.35+cos(a)*.52-sin(a)*.2
  return [sin(a)*w,y+b*sin(a),c+cos(a)*d,0,0,tone(col[0],col[1],l)]
 },null,inkSize)
}
// Hair volumes: each lock has two independently traced edges and a rounded return.
// Local pigment coordinates use the interior of the drawing, with no projected background.
const palette=[[292,138,2],[284,153,9],[271,181,13],[255,209,7],[237,235,1]]
let count=0
function lock(left,right,thick=10,light=1,type='fore'){
 const serial=count++
 patch('lock '+serial,18,28,(u,v)=>{
  const [a,b,c]=spline(left,v),[d,e,f]=spline(right,v),q=(1-cos(tau*u))*.5,side=sin(tau*u),
   x=lerp(a,d,q),y=lerp(b,e,q),z=lerp(c,f,q)+thick*side*pow(max(0,sin(PI*v)),.55),
   [px,py,breadth]=spline(palette,v*.87+.05),
   hue=light*(.56+.32*side+.14*G((v-.38)/.18)+.065*sin(serial*12))*(.74+.26*cl((.98-v)*14))
  let sx=px+(q-.5)*1.47*breadth,sy=py+(q-.5)*.68*breadth
  if(type==='fore'){
   let t=.12+.76*q
   const faceX=lerp(a,d,t),faceY=lerp(b,e,t)
   if(faceY>139&&faceY<233&&faceX>206&&faceX<318&&serial===0){sx=faceX;sy=faceY}
  }
  const rgb=new T.Color(hue,hue*(.9+.09*side),hue*.89)
  if(type==='side'||type==='near')return [(type==='side'?1:-1)*z,y,x-215,sx,sy,rgb]
  if(type==='rear')return [247-x,y,-z,sx,sy,rgb]
  return [x-247,y,z,sx,sy,rgb]
 },paper,0)
}
tube('crown',[[99,2,2,-12],[119,49,51,-17],[139,89,94,-16],[159,108,110,-18],[204,116,114,-22],[245,110,102,-31],[278,97,76,-45],[305,84,52,-52],[324,66,29,-60],[338,1,1,-64]],['#522215','#8e4324'],1.65)
lock([[296,128,74],[272,142,108],[252,174,132],[249,212,140],[231,247,136]],[[296,128,74],[300,158,118],[288,194,134],[264,220,141],[231,247,136]],13,1.12)
lock([[289,125,73],[256,131,86],[218,158,109],[204,191,124],[204,232,131]],[[289,125,73],[277,155,110],[255,187,132],[226,209,130],[204,232,131]],13,1.13)
lock([[296,126,75],[291,151,115],[302,178,124],[313,202,114],[310,228,112]],[[296,126,75],[322,145,98],[336,177,99],[327,206,106],[310,228,112]],14,1.1)
lock([[291,124,71],[254,113,69],[213,122,75],[183,150,80],[163,168,78]],[[291,124,71],[251,143,100],[223,160,106],[193,170,96],[163,168,78]],11,1.18)
lock([[295,132,80],[302,108,77],[297,86,61],[274,73,39]],[[295,132,80],[325,105,51],[319,76,51],[274,73,39]],10,1.26)
lock([[293,128,57],[331,121,52],[360,133,39],[382,162,18],[388,202,27]],[[293,128,57],[327,151,93],[352,168,78],[376,179,54],[388,202,27]],12,1.16)
lock([[248,114,73],[211,103,45],[171,115,53],[137,127,42],[116,117,34]],[[248,114,73],[214,131,91],[167,155,80],[133,148,55],[116,117,34]],9,1.05)
lock([[194,157,94],[163,204,97],[161,255,65],[170,285,39]],[[194,157,94],[140,207,71],[131,263,47],[170,285,39]],10,.89)
// Overlapping scalp sections follow the cranial vault. Each section extends
// to a separate tip, directing bangs away from the eyes and leaving the ears free.
for(let level=0;level<2;level++){
 const n=level?9:12,arc=level?4.57:4.08,span=arc/n
 for(let i=0;i<n;i++){
 const a=PI-arc*.5+(i+.5)*span,freq=sin(i*5+level),rv=cos(7*i+1.4+level),l=level
 const ay=l?248+16*freq+11*rv:301-16*cos(a)+freq*12
 patch('sweep '+l+'-'+i,16,30,(u,v)=>{
  const q=-cos(tau*u),h=sin(tau*u),k=sin(v*PI/2),end=pow(v,4)
  const theta=a+(.92-1.04*k)*(l?.83:.62)+.062*freq*k-(.115+.072*rv)*end*(i%4===2?-1:1)+.095*sin(v*PI)*freq+q*span*.99*pow(max(0,sin(v*PI)),.69)
  const y=99-5*l+(ay-99+5*l)*pow(v,1.52)
  let radius=132*sqrt(max(0,1-sq((min(y,213)-213)/120)))-max(0,y-224)*.34
  radius+=12*G((y-256)/49)+l*7+(h*9+rv*4)*pow(max(0,sin(v*PI)),.46)+end*(8*rv+12)
  const x=sin(theta)*radius+28*(1-k),z=-16+(radius+6)*cos(theta)+22*(1-k)+sq(max(0,(y-258)/82))*28*max(0,-cos(theta))-.152*max(0,y-237)-end*(12+12*rv)*max(0,-cos(theta))
  const [sx,sy,bw]=spline(palette,.08+.83*v)
  const light=max(.24,(.395+.34*h+.043*sin(20*q+v*2)+.022*cos(31*q)+.10*rv+.12*G((v-.54)/.14))*(l?1.04:.94))
  return [x,y,z,sx+q*bw*.88,sy+q*bw*.32,new T.Color(light,light*.92,light*.83)]
 },paper)
 }
}
lock([[297,130,70],[247,121,110],[196,149,109],[172,185,110],[154,221,91]],[[297,130,70],[230,105,85],[172,125,67],[140,181,75],[154,221,91]],12,1)
lock([[290,116,72],[238,80,41],[194,98,47],[154,87,36]],[[290,116,72],[229,108,88],[192,114,57],[154,87,36]],11,1.19)
for(const t of ['side','near']){
 lock([[202,150,97],[163,184,116],[128,214,111],[105,246,87],[89,249,47]],[[202,150,97],[199,206,131],[171,244,124],[116,259,83],[89,249,47]],12,.87,t)
}
lock([[219,144,94],[172,164,104],[136,204,88],[104,225,70],[82,221,15]],[[219,144,94],[174,202,117],[155,224,101],[113,244,72],[82,221,15]],10,1.09)
lock([[313,138,88],[329,182,125],[347,209,99],[364,237,53],[386,216,13]],[[313,138,88],[352,167,102],[365,192,79],[373,223,52],[386,216,13]],11,1.03)
lock([[296,131,87],[301,120,69],[319,110,42],[348,126,5]],[[296,131,87],[317,119,82],[337,126,50],[348,126,5]],9,1.0)

for(const t of ['side','near']){
 lock([[276,145,80],[269,191,108],[251,224,105],[246,255,96],[264,282,80]],[[276,145,80],[217,179,118],[205,222,120],[221,264,109],[264,282,80]],16,.97,t)
 lock([[222,134,61],[160,146,100],[119,198,105],[94,214,77],[76,215,22]],[[222,134,61],[205,180,119],[151,223,106],[103,238,77],[76,215,22]],12,.91,t)
 lock([[193,211,103],[151,231,112],[130,274,94],[139,307,78],[128,321,57]],[[193,211,103],[187,247,124],[152,281,111],[153,315,85],[128,321,57]],11,.94,t)
 lock([[171,256,97],[148,295,93],[165,326,74],[196,346,46]],[[171,256,97],[183,299,99],[176,321,91],[196,346,46]],10,.95,t)
}
lock([[293,128,69],[237,97,60],[192,101,54],[160,96,27]],[[293,128,69],[250,116,85],[195,122,60],[160,96,27]],9,1.1)
// Whorls and the spring of wind-swept fringe, anchored under the swirl.
lock([[281,125,22],[257,85,39],[209,65,33],[176,82,21],[167,93,11]],[[281,125,22],[255,100,51],[206,82,43],[180,89,24],[167,93,11]],5.5,1.06)
lock([[282,129,4],[307,104,20],[316,76,17],[297,57,8],[278,56,4]],[[282,129,4],[294,103,27],[305,78,20],[294,63,11],[278,56,4]],5.6,1.13)
lock([[282,124,46],[336,120,29],[391,150,7],[404,142,-27]],[[282,124,46],[329,157,65],[393,171,16],[404,142,-27]],9.5,1.11)
lock([[183,142,57],[137,186,41],[91,191,14],[68,174,3]],[[183,142,57],[159,215,71],[101,217,30],[68,174,3]],10.4,.93)
lock([[326,192,62],[361,217,55],[395,218,35],[408,201,21]],[[326,192,62],[356,244,72],[394,240,42],[408,201,21]],9.7,.99)
// The temple locks are visible with either hood position.
const alwaysHair=[]
for(const s of [-1,1]){
 const side=curve=>curve.map(([x,y,z])=>[247+x*s,y+.03*x*s,z])
 alwaysHair.push(count)
 lock(side([[46,154,86],[76,183,91],[95,213,81],[124,235,54],[136,228,35]]),side([[46,154,86],[55,211,115],[78,238,91],[119,252,54],[136,228,35]]),9.2,1.06)
 alwaysHair.push(count)
 lock(side([[73,194,64],[84,234,81],[90,263,74],[78,286,63]]),side([[73,194,64],[113,209,64],[109,261,65],[78,286,63]]),10.2,.91)
 alwaysHair.push(count)
 lock(side([[97,211,43],[106,254,43],[121,270,25],[138,265,9]]),side([[97,211,43],[85,273,65],[119,285,26],[138,265,9]]),8.1,.94)
}
// Small counter-curves break up the fringe and give the nape a swept outline.
for(const side of ['near','side']){
 lock([[186,175,86],[143,178,122],[107,194,111],[77,186,67],[61,174,30]],[[186,175,86],[140,205,124],[109,217,107],[72,199,63],[61,174,30]],5,.96,side)
 lock([[165,226,88],[126,253,96],[99,258,81],[79,246,45],[74,233,23]],[[165,226,88],[135,277,99],[114,281,78],[81,267,40],[74,233,23]],6,.94,side)
 lock([[156,241,65],[130,282,70],[106,294,42],[95,287,17]],[[156,241,65],[147,292,74],[118,308,43],[95,287,17]],4.4,.95,side)
}
alwaysHair.push(count)
lock([[293,143,105],[281,174,129],[260,223,139],[240,242,131]],[[293,143,105],[291,189,134],[263,229,140],[240,242,131]],4,1.04)
alwaysHair.push(count)
lock([[318,170,96],[333,199,97],[354,215,90],[374,210,59]],[[318,170,96],[322,207,108],[355,228,93],[374,210,59]],4.2,.965)
lock([[277,118,66],[243,86,38],[213,82,16],[192,93,3]],[[277,118,66],[245,93,48],[215,86,19],[192,93,3]],4,1.03)
lock([[284,126,53],[318,90,42],[347,92,23],[366,107,22]],[[284,126,53],[322,100,47],[348,98,28],[366,107,22]],3.5,.97)
// Cache a continuous cheek and chin surface per design, including its outline.
const shapes=[.91].map(amount=>{
 const original=face.m.geometry
 if(!amount)return {amount,mesh:original,rim:face.m.userData.hull.geometry}
 const mesh=original.clone(),p=mesh.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=245-p.getY(i),z=p.getZ(i),xx=abs(x)
  const front=cl((z+50)/115),chin=cl((y-341)/30)
  const pad=G((xx-56)/25)*G((y-313)/20)
  const jaw=G((y-342)/23)
  // Keep upper cheek volume directly under the eye. Trim the lateral
  // lower face, retaining more width right at the rounded point of the chin.
  const temple=cl((y-191)/64),bloom=G((y-303)/24)
  const dx=x*(-.068*temple+.039*bloom-.018*jaw+.072*chin)*(.87+.13*front)
  const dz=front*(7.8*pad+4.9*G((y-321)/25)*G(xx/36)-1.9*chin)
  const dy=8.1*cl((y-325)/47)**2*(3-2*cl((y-325)/47))+.72*front*pad
  p.setXYZ(i,x+amount*dx,245-y+amount*dy,z+amount*dz)
 }
 mesh.computeVertexNormals();mesh.computeBoundingSphere()
 const rim=mesh.clone(),rp=rim.attributes.position,n=mesh.attributes.normal
 for(let i=0;i<p.count;i++)rp.setXYZ(i,p.getX(i)+1.2*n.getX(i),p.getY(i)+1.2*n.getY(i),p.getZ(i)+1.2*n.getZ(i))
 return {amount,mesh,rim}
})
face.m.geometry=shapes[0].mesh
face.m.userData.hull.geometry=shapes[0].rim
U.fullness.value=.591
const skullBox=new T.Box3().setFromBufferAttribute(face.m.geometry.attributes.position)
const bootY=.0003644444514,chin=.9534,pivot=.9477824568748474
const unit=(chin-bootY)/(2.22*(skullBox.max.y-skullBox.min.y))
const local=new T.Matrix4().makeScale(unit*1.117,unit,unit*.977)
local.setPosition(0,chin-pivot-skullBox.min.y*unit,-.003)
head.matrixAutoUpdate=false
const ratio=(chin-bootY+(skullBox.max.y-skullBox.min.y)*unit)/((skullBox.max.y-skullBox.min.y)*unit)
const accent={think:[1,0,0,0],surprise:[0,1,0,0],imp:[0,0,1,0],laugh:[0,0,0,1]}
let weights=[0,0,0,0],from=weights,style='',grayLast=false
function pose(matrix,frame,mode,age,muted,look=0){
 head.matrix.multiplyMatrices(matrix,local);head.matrixWorldNeedsUpdate=true
 if(grayLast!==muted){
  for(const {m,mat} of parts){
   m.material=muted?gray:mat
   if(m.userData.hull)m.userData.hull.visible=!muted
  }
  grayLast=muted
 }
 if(style!==mode){from=weights;style=mode}
 const v=cl((age-.028)/.35),l=v*v*(3-2*v)
 weights=from.map((x,i)=>lerp(x,accent[mode]?.[i]||0,l))
 const [cur,sur,imp,peace]=weights
 const [blink,gaze,smile,jaw,rise]=frame.face
 const closure=cl((blink-.14)/.86)
 const open=cl(jaw*(1.-.5*cur-.24*sur)+.23*imp)
 const laugh=cl((smile-.055)*1.06)
 U.mood.value.set(open,laugh,sur,imp)
 U.lids.value.set(closure,max(closure,imp),cur,peace)
 U.gaze.value.set(look||cl(gaze)*1.8-.9,-rise*.66)
}
// Motion is evaluated in hair root space. A seek at a given time yields the same vertices.
const winds=parts.filter(o=>/^(sweep|lock) /.test(o.m.name)).map(({m},i)=>{
 const p=m.geometry.attributes.position,flow=m.geometry.attributes.brush
 const src=p.array.slice(),amount=new Float32Array(p.count)
 const n=Number(m.name.slice(5)),front=n<=3||n===7||n===8||alwaysHair.includes(n)
 const whorl=!front&&!m.name.startsWith('sweep')&&src[1]>103
 for(let j=0;j<p.count;j++){
   const t=flow.getY(j),x=src[j*3],z=src[j*3+2]
   amount[j]=t*t*(1.73-.73*t)*(front?.185:whorl?.71:.68+.59*cl((-z+64)/149))*(.89+.13*sin(i*2.51))
 }
 p.setUsage(T.DynamicDrawUsage)
 return {p,src,amount,i,front,whorl}
})
function fluff(cue){
 const {phase,run,drop,lift}=cue,spin=cue.sway||0,wind=cue.ripple,loose=cl((drop-.12)/.58)
 U.shadeHood.value=cl(1.-drop*1.33+.16*cue.grab)
 for(const {p,src,amount,i,front,whorl} of winds){
   if(!front&&drop<.155)continue
   const wave=phase*2-i*.37,air=run*loose,free=front?1:loose
   const x=free*(2.8*wind*sin(wave*.5)+spin*(whorl?18:27)+1.16*lift)
   const y=free*(air*(14+7*sin(i*1.4))+(1.5*wind+2.7*run)*cos(wave)+lift*9.1-(cue.settle||0)*3.2)
   const z=front?3.1*lift:-free*(air*((whorl?24:29)+8*cos(i*4.8))+7.1*lift+4.1*wind*sin(wave))
   for(let j=0,k=0;j<p.count;j++,k+=3){
     const a=amount[j]
     p.array[k]=src[k]+x*a;p.array[k+1]=src[k+1]+y*a;p.array[k+2]=src[k+2]+z*a
   }
   p.needsUpdate=true
 }
}
return {head,pose,fluff,local,ratio,U,parts,temple:alwaysHair.map(i=>'lock '+i)}
}

const vert=skinGLSL+`attribute vec3 color;varying vec3 C,N,V,P;varying vec2 U;
void main(){C=color;U=uv;P=position;mat4 bone=deformation();N=normalMatrix*mat3(bone)*normal;vec4 p=modelViewMatrix*skinned(bone);V=-p.xyz;gl_Position=projectionMatrix*p;}`
const frag=`varying vec3 C,N,V,P;varying vec2 U;
uniform float fresh,locks,wash,clay,sideLight,skin,shimmer,glow,eye,fiber,metal;
uniform bool textured;
uniform sampler2D cloth;
void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(V),l=keyDirection134();
 vec3 base=C;
 if(textured)base*=texture2D(cloth,U).rgb*mix(1.11,1.,wash);
 base=mix(base,vec3(.62,.55,.452),clay);
 float nd=.32+.08*dot(n,l);
 float ramp=.63*smoothstep(-.085,.104,nd)+.37*clamp(.55+.52*nd,0.,1.);
 vec3 shade=mix(vec3(.54,.426,.37),vec3(1.159,1.069,.933),ramp);
 shade+=vec3(.065,.059,.05)*max(0.,n.y);
 shade=mix(shade,vec3(1.),max(eye*.79,skin*.43)*(1.-clay));
 float rim=pow(1.-max(0.,dot(v,n)),3.);
 float spec=pow(max(0.,dot(n,normalize(l+v))),mix(14.,42.,metal));
 float outlines=mix(.43,.2,skin);
 vec3 col=base*shade*(1.-rim*outlines);
 col+=vec3(1.,.8,.55)*spec*(.017+shimmer*.022+metal*.26+fiber*.008)*(1.-eye);
 col+=.25*rim*vec3(.14,.078,.035);
 col=mix(col,base*1.6,glow*(1.-clay));
 float grain=fract(sin(dot(floor((P.xy+.67*P.z)*1100.),vec2(13.21,41.87)))*24627.91);
 col=col*(.926+.148*grain)+vec3(.011,.005,.003)*(1.-skin);
 if(wash>.5 && clay<.5){
  vec3 paint=base*mix(vec3(.82,.70,.63),vec3(1.045,1.02,1.),smoothstep(-.6,.61,nd));
  col=mix(paint*(1.-rim*.19),base,eye*.82);
  if(locks>.5)col*=vec3(1.04,.987,.948)*(.98+.04*smoothstep(.89,1.24,P.y));
 }else if(clay<.5){
  col=mix(col,base*(.88+.12*ramp),.23);
 }
 if(fresh>.5 && clay<.5 && wash>.5){
   if(locks>.5){
     float lit=smoothstep(-.24,.69,nd);
     vec3 warm=pow(max(base,vec3(0.)),vec3(.90,.94,.96))*vec3(1.045,1.075,1.05);
     col=mix(warm*vec3(.75,.61,.56),warm*vec3(1.14,1.14,1.05),lit)*(1.-rim*.17);
     col+=vec3(.027,.010,.002)*smoothstep(1.14,1.23,P.y)*lit;
   }else if(eye>.5){
     col*=vec3(1.12,1.08,1.025);
   }else if(skin>.5){
     float mask=smoothstep(.056,.094,P.z);
     float blush=exp(-pow(abs(abs(P.x)-.059)/.034,2.)-pow(abs(P.y-1.029)/.023,2.))*mask;
     float nose=exp(-pow(abs(P.x)/.019,2.)-pow(abs(P.y-1.032)/.018,2.))*mask;
     col=mix(col,base*vec3(1.06,1.048,1.0),.35);
     col=mix(col,vec3(.92,.485,.26),nose*.52);
     col*=vec3(1.0+.059*blush,1.-.039*blush,1.-.063*blush);
   }
 }
  if(clay<.5){
  float threads=.028*sin(P.y*2610.)+.021*sin((P.x+P.z)*2150.);
  if(fiber>.5)col*=vec3(1.089,1.003,.91)*(1.+threads);
  if(fiber>.5 && P.y<.616 && P.y>.404 && abs(P.x)>.128){
    float nap=fract(sin(dot(floor(P.xy*942.+P.z*273.),vec2(13.39,77.35)))*28173.37);
    col*=.94+nap*.15;
  }
  if(skin>.5 && wash<.5)col=mix(col,vec3(.99,.625,.34),.22);
  if(wash>.5)col=mix(vec3(.48,.188,.066),vec3(.97,.547,.288),smoothstep(-.5,.66,nd));
  if(P.z<-.14&&P.y>.57&&P.y<.856&&shimmer>.5&&base.g>.36*base.r)col*=1.+threads*1.35;
 }

// The red wool is matte, with a dark return on overlapping folds.
if(clay<.5&&P.y>.69&&base.r>.152&&base.r>base.g*4.4&&skin<.5){
 float chalk=fract(sin(dot(floor((P.xy+.64*P.z)*538.),vec2(49.61,183.87)))*12517.6);
 col*=vec3(.92,.93,.86)*(.901+.198*chalk);
 col+=vec3(.017,.002,.001);
}

 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
const clay={value:0},sideLight={value:0}
// The camera is brought up from underneath. The silk gives under the
// wrists and the knot rolls onto the left shoulder. Apply one continuous
// transform to the band and the attachment points of both tails.
function tie77(p,w){
 if(!w)return p
 const {x,y,z}=p,side=Math.min(1,Math.abs(x)/.18)
 const t=.51*w,c=Math.cos(t),s=Math.sin(t)
 p.x=(c*x+s*z)*(1-.121*w)
 p.z=(c*z-s*x)*(1-.218*w)-.049*w
 p.y=y+w*(.024*side+.247*(.919-y))
 return p
}
// Two cut wool tails in the same chest-space as the knot. Conserve ribbon length
// even at full turn. Resolve the outside edge against both left sleeve segments.
function stream72(model,rig,clay){
 const V=T.Vector3,M=T.Matrix4,{sin,cos,PI,min,max,sqrt}=Math
 const clamp=t=>min(1,max(0,t)),ease=t=>(t=clamp(t),t*t*(3-2*t))
 const inv=new M(),upper=new V(),elbow=new V(),hand=new V(),chest=rig.palette[rig.index.Chest]
 const vec=new V(),axis=new V(),n=new V(),plane=new V(),local=new V()
 const shader=new T.ShaderMaterial({uniforms:{clay},side:T.DoubleSide,vertexShader:
 'varying vec2 q;varying vec3 n;void main(){q=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 q;varying vec3 n;uniform float clay;void main(){vec3 N=normalize(n);float light=.88;float fold=abs(sin(q.y*6.283));float yarn=fract(sin(dot(floor(q*vec2(246.,68.)),vec2(55.84,32.12)))*8531.9);vec3 c=mix(vec3(.286,.029,.009),vec3(.641,.075,.015),light*.84+.17*fold);c*=.64+.35*light+.32*(yarn-.5);c*=.72+.28*smoothstep(.0,.21,q.x);c*=.78+.22*smoothstep(.03,.20,fold);c*=.77+.23*smoothstep(.02,.18,abs(N.z));gl_FragColor=vec4(mix(c,vec3(.58,.49,.39)*light,clay),1.);\n#include <colorspace_fragment>\n}'})
 const W=16,H=32,parts=[],axisHold=new V(),sleeves=[[upper,elbow,.134],[elbow,hand,.144]]
 for(let k=0;k<2;k++){
  const geometry=new T.BufferGeometry(),idx=[],uv=[],p=new T.BufferAttribute(new Float32Array((H+1)*W*3),3).setUsage(T.DynamicDrawUsage)
  for(let j=0;j<=H;j++)for(let i=0;i<W;i++){
   const m=j*W+i,b=j*W+(i+1)%W
   uv.push(j/H,i/W)
   if(j<H)idx.push(m,b,m+W,b,b+W,m+W)
  }
  geometry.setAttribute('position',p);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx)
  const mesh=new T.Mesh(geometry,shader)
  mesh.frustumCulled=false;mesh.name=(k?'20 Short':'19 Long')+' woven tail';model.add(mesh)
  parts.push({geometry,p,k,chain:Array.from({length:H+1},()=>new V())})
 }
 function avoid(q,a,b,radius,u,motion){
  vec.subVectors(q,a);axis.subVectors(b,a)
  const t=clamp(vec.dot(axis)/max(.000001,axis.lengthSq()))
  vec.addScaledVector(axis,-t)
  const r=vec.length()
  if(r<radius){
   // Sliding over the outside of the sleeve avoids flickering around the medial axis.
   const slide=ease((u-.021)/.224)*(radius-r)
   vec.z+=.029*(1-motion);vec.y+=.031*motion;vec.x+=.035
   q.addScaledVector(vec.normalize(),slide)
  }
 }
 return cue=>{
   inv.copy(chest).invert()
   const joint=(v,name)=>v.setFromMatrixPosition(rig.keyed[name]).applyMatrix4(inv)
   joint(upper,'ArmL');joint(elbow,'ElbowL');joint(hand,'HandL')
   const brisk=clamp(cue.run),stow=cue.grab,energy=cue.ripple,motion=ease(brisk)
   const spiral=cue.sway||0,clock=cue.time||0,loaded=cue.tuck77||0
   for(const {geometry,p,k,chain} of parts){
    // Behind the shoulder in a run, tucked ahead of the raised arm when gathering.
    // Length paid out of the folded knot is released progressively.
    const wave=clock*4.79+.75*k
    const spread=ease((brisk-.11)/.87),air=spread*(1.-stow),furl=ease(stow)
    const length=(k?.283:.354)+air*(k?.438:.583)-.035*furl
    chain[0].set(.174+.027*air,.903-.026*k+(.058+.011*k)*air,.164-.115*air+.042*furl)
    tie77(chain[0],loaded)
    chain[0].z-=.027*loaded
    for(let j=1;j<=H;j++){
     const u=j/H,v=cue.phase*1.01-k*.86-3.58*u
     const lag=cue.lag||0
     const jet=sin(PI*u*.5)
     const gust=(.135*energy*sin(wave-5*u)+.128*brisk*cos(v)+.167*lag)*jet
     const down=k?-.03-.34*u-.62*u*u:.74-1.13*u+.072*sin(8*u+.21)
     const angle=.86*air+(.51+.21*k)*air*ease(u/.44)+spiral*.45*jet+.08*sin(5.3*u+.53*k)
     const up=(1-air)*down+air*(.36-.84*u-k*.198+.161*sin(5.92*u+v*.96)+.133*cue.lift-.23*ease((u-.23)/.46))
     axis.set(cos(angle)+(.071+.157*k)*air,up+gust-.20*furl,-sin(angle)-.26*jet+.19*cos(u*6.2)+.56*furl*(1-u))
     if(loaded)axis.z-=loaded*(.63+.154*k-.259*jet)
     if(air>.01)axis.x+=air*(.69-.48*ease(u/.38))*(1-ease((u-.41)/.23))
     const q=chain[j].copy(chain[j-1]).addScaledVector(axis.normalize(),length/H)
     avoid(q,upper,elbow,.154-.016*u-.062*loaded,u,motion)
     avoid(q,elbow,hand,.173-.019*u-.067*loaded,u,motion)
     axis.subVectors(q,chain[j-1]).normalize()
     q.copy(chain[j-1]).addScaledVector(axis,length/H)
    }
    for(let j=0;j<=H;j++){
     const u=j/H,mid=chain[j]
     axis.subVectors(chain[min(H,j+1)],chain[max(0,j-1)]).normalize()
     plane.set(.14*sin(PI*u),1,.21*cos(3*u+k)).addScaledVector(axis,-plane.dot(axis)).normalize()
     plane.applyAxisAngle(axis,.245*sin(4.1*u+wave*.3+k)+.14*k+.22*motion*cos(cue.phase-2.21*u))
     n.crossVectors(axis,plane).normalize()
     const width=(k?.039:.047)*(.74+.31*ease(u*4)-.72*ease((u-.54)/.47))
     for(let i=0;i<W;i++){
      const q=PI*2*i/W,side=cos(q),back=sin(q),end=ease((u-.79)/.21)
      const curl=.008*side*side+.0043*side*sin(7*u+.5)+.004*sin(side*5+u*8)*sin(u*PI)
      local.copy(mid).addScaledVector(plane,side*width).addScaledVector(n,curl+back*.0078).addScaledVector(axis,-end*.012*(1-side*side))
      // Each cloth edge, not just the centre curve, respects the rounded cuff.
      for(const [a,b,rest] of sleeves){
       const r=rest-.047*loaded
       axisHold.subVectors(b,a)
       vec.subVectors(local,a)
       const at=clamp(vec.dot(axisHold)/max(1.e-5,axisHold.lengthSq()))
       vec.addScaledVector(axisHold,-at)
       const d=vec.length()
       if(d<r){
        // Slide along the capsule normal. A binary front/back test made the
        // free edge flip sides when the shoulder passed the neckline.
        const pad=.005,depth=r-d
        if(d>1e-6)local.addScaledVector(vec,(depth+pad*ease(depth/.012))/d)
        else local.y+=r
       }
      }
      local.applyMatrix4(chest);p.setXYZ(j*W+i,local.x,local.y,local.z)
     }
    }
    p.needsUpdate=true;velvetNormals(geometry)
   }
 }
}

// Articulated replacement fittings cut on the same 32 pivots as the travelling suit.
function fit71(model,rig,skeleton){
 const buf=fittings,view=new DataView(buf.buffer)
 const length=view.getUint32(0,true),list=JSON.parse(new TextDecoder().decode(buf.subarray(4,4+length)))
 let offset=4+length
 function read(count,C=Uint8Array){
  const start=offset;offset+=count*C.BYTES_PER_ELEMENT
  return new C(buf.buffer.slice(start,offset))
 }
 const localVertex=`
 uniform mat4 joints[32];attribute vec4 ids,mix4;attribute vec3 pigment;
 varying vec3 N,V,p,P;
 void main(){
   mat4 bone=joints[int(ids.x)]*mix4.x+joints[int(ids.y)]*mix4.y+joints[int(ids.z)]*mix4.z+joints[int(ids.w)]*mix4.w;
   vec4 q=modelViewMatrix*bone*vec4(position,1.);
   P=position;p=pow(max(pigment,.001),vec3(2.2));N=normalMatrix*mat3(bone)*normal; V=-q.xyz;
   gl_Position=projectionMatrix*q;
 }`
 const patina=`
 uniform float kind,clay,sideLight,sleeveLength89;
 varying vec3 N,V,p,P;
 float seed(vec2 s){vec3 q=fract(s.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise1(vec2 xy){vec2 i=floor(xy),b=fract(xy);b=b*b*(3.-2.*b);
 return mix(mix(seed(i),seed(i+vec2(1,0)),b.x),mix(seed(i+vec2(0,1)),seed(i+1.),b.x),b.y);}
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  if(dot(n,v)<0.)n*=-1.;
  vec3 sun=keyDirection134();
  float mu=.36+.09*dot(n,sun),front=abs(dot(n,v)),grazing=1.-front;
  // Broken parallel chalk strokes are anchored to the cut cloth, never the screen.
  float clothY=P.y+max(0.,P.y-.658)*(sleeveLength89-1.);
  vec2 q=vec2(P.x-P.z*.46,clothY+P.z*.77)*138.;
  vec2 twist=mat2(.75,-.63,.63,.75)*q;
  float moss=noise1(q*.24)-.5;
  float wool=noise1(q*1.2+.28*noise1(q*.48))-.5;
  float nap=noise1(twist*vec2(1.68,5.2)+.45*wool)-.5;
  float canvas=.15*noise1(1.5*q)+.19*noise1(4.1*twist)-.17;
  float bobble=noise1(1.34*q+2.34*noise1(q*.73))-.5;
  float grit=kind<1.5?.25*moss+.38*wool+.51*nap:kind<2.5?.16*moss+.25*wool+.34*bobble+.33*nap:kind<3.5?canvas+.18*nap+.13*moss:.13*nap+.065*wool;
  float tone=.39+.58*smoothstep(-.42,.63,mu)+.195*max(0.,mu);
  float border=smoothstep(.014,.28,front);
  vec3 sunTint=mix(vec3(.89,.77,.71),vec3(1.09,1.,.91),smoothstep(-.75,.63,mu));
  vec3 rgb=p*sunTint*tone*(1.+grit);
  if(kind<1.5)rgb*=1.-.17*smoothstep(.77,.89,P.y);
  
  else if(kind<2.5){
    float loops=noise1(q*1.54+1.35*noise1(q*.58))-.5;
    rgb=mix(rgb,p*(.64+.356*mu)*vec3(1.09,1.,.896),.27);
    rgb+=vec3(.055,.048,.032)*(1.+bobble*2.2+loops*1.41);
    rgb*=.96+loops*.21;
  }
  else if(kind<3.5){
    vec2 crossWeave=twist*3.;
    float warp=sin(crossWeave.y)*sin(crossWeave.x);
    rgb*=(1.-.145*smoothstep(.694,.82,P.y))*(1.+.078*warp*(1.-smoothstep(.65,3.,length(fwidth(crossWeave)))));
  }
  else rgb+=vec3(.131,.079,.033)*pow(max(0.,dot(n,normalize(sun+v))),21.)*(.55+wool*.54);
  rgb=rgb*(.48+.52*border)+vec3(.086,.064,.034)*pow(grazing,3.)*border;
  rgb=mix(rgb,vec3(.64,.56,.466)*tone,clay);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`
 const fabrics=[],cuffs=[]
 let harness77
 for(const [name,kind,n,fc] of list){
   const g=new T.BufferGeometry(),a=(k,v,l,normal=false)=>g.setAttribute(k,new T.BufferAttribute(v,l,normal))
   a('position',read(3*n,Float32Array),3);a('pigment',read(3*n),3,true)
   a('ids',read(4*n),4);a('mix4',read(4*n),4,true)
   harness77=fitSatchel77(name,g)||harness77
   g.setIndex(new T.BufferAttribute(read(fc,Uint32Array),1));g.computeVertexNormals()
   if(!fabrics[kind])fabrics[kind]=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{joints:skeleton.joints,kind:{value:kind},sleeveLength89:{value:1},sideLight,clay},vertexShader:localVertex,fragmentShader:patina})
   const m=new T.Mesh(g,fabrics[kind]);m.name=name;model.add(m)
   if(name==='Northstar brass pin'){
     // The compass is riveted to the coat surface rather than a fixed chest-space plane.
     g.translate(-.088,-.695,-.178);g.deleteAttribute('ids');g.deleteAttribute('mix4')
     m.material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{sideLight,clay,kind:{value:4},sleeveLength89:{value:1}},
       vertexShader:localVertex.replace(/mat4 bone=[^;]*;/,'mat4 bone=mat4(1.);'),fragmentShader:patina})
   }
   if(kind===2)cuffs.push([g,g.attributes.position.array.slice(),name.endsWith('L')?1:-1])
 }
 if(offset!==buf.length)throw Error('Fitting data length')
 // Pulling a cuff bunches the wool away from the fingers without changing wrist weights.
 let last=0
 const scarf=model.children.find(m=>m.name.startsWith('10 ')).geometry
 const resting=scarf.attributes.position.array.slice()
 const invHead=new T.Matrix4(),frame=new T.Matrix4(),back=new T.Matrix4(),point=new T.Vector3()
 function fitFrame(id){
   frame.copy(invHead).multiply(rig.palette[rig.index[id]])
   back.copy(frame).invert()
 }
 const contact=(x,k)=>x<-.07?0:.5*(x+Math.sqrt(x*x+k))
 const stream=stream72(model,rig,clay),joint=collar77(T,model,rig)
 model.userData.release77=joint.reset
 model.userData.fit=cue=>{
   const press=Math.min(1,Math.max(0,((cue.raised77||0)-.28)/.448))
   cue.tuck77=press*press*(3-2*press)
   harness77?.(cue.raised77)
   joint.fit(cue)
   stream(cue)
   invHead.copy(rig.keyed.Head).invert()
   fitFrame('Chest')
   // A continuous jaw envelope in head coordinates keeps the woven band below the cheeks
   // through head turns and the deep nod that accompanies the catch.
   const v=scarf.attributes.position
   for(let j=0;j<resting.length;j+=3){
     joint.settle(tie77(point.fromArray(resting,j),cue.tuck77)).applyMatrix4(frame)
     if(point.y<-.084){point.applyMatrix4(back);v.setXYZ(j/3,point.x,point.y,point.z);continue}
     const y=-.004+.98*point.x**2+.72*(point.z-.077)**2
     point.y-=contact(point.y-y,.0001)
     point.applyMatrix4(back)
     joint.chin(point,cue)
     v.setXYZ(j/3,point.x,point.y,point.z)
   }
   v.needsUpdate=true;velvetNormals(scarf)

   const d=cue.grab
   if(last===0&&d===0)return joint.cuffs()
   last=d
   for(const [g,rest,s] of cuffs){
    const pos=g.attributes.position
    fitFrame(s>0?'ElbowL':'ElbowR')
    for(let i=0;i<rest.length;i+=3){
      const [x,y,z]=[rest[i],rest[i+1],rest[i+2]],k=d*Math.min(1,Math.max(0,(.63-y)*7.3))
      point.set(x+(.218*s-x)*.125*k,y+.053*k,z+(.022-z)*.116*k)
      point.applyMatrix4(frame)
      const envelope=.211-2.26*(point.y-.137)**2-1.37*(point.z-.054)**2
      if(s*point.x>0)point.x+=s*contact(envelope-s*point.x,.00019)*Math.min(1,d*2)
      point.applyMatrix4(back)
      pos.setXYZ(i/3,point.x,point.y,point.z)
    }
    pos.needsUpdate=true;velvetNormals(g)
   }
   joint.cuffs()
 }
}
// Change the cloth and its three pivots together, so the ribbon cannot orbit an old hinge.
function ribbon71(g){
 for(const node of g.nodes)if(/^Silk[LR][12]$/.test(node.name)&&node.translation)node.translation[0]*=.635
}
function cut71(n,g){
 const p=g.attributes.position,sign=Math.sign
 if(!/^(08|10|19|20|21|22) /.test(n))return
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(n.startsWith('08')){
     const w=sign(x)*.111
     x=w+1.07*(x-w)
   }else if(n.startsWith('10')){x*=1.155;z*=z<0?.667:1.107;y=.901+(y-.898)*1.135
     // Shape the scarf in a continuous curve below the jaw rather than intersecting the lower lip.
     const diff=y-(.947+1.31*x*x+1.39*(z-.062)*(z-.062))
     y-=.5*(diff+Math.sqrt(diff*diff+.00019))}
   else if(n.startsWith('19')||n.startsWith('20')){
     const long=n.startsWith('19'),t=Math.min(1,Math.max(0,(x-.169)/(long?.474:.356)))
     x=.171+(x-.169)*(long?.619:.749)
     y=.889+(y-.889)*(long?1.86:2.13)+(long?.022:-.075)*t+.023*Math.sin(t*Math.PI)
     z=.145+(z-.057)*1.32-.024*t+.034*Math.sin(t*Math.PI)
   }else if(n.includes('Twill')){
     const d=Math.min(1,Math.max(0,(y-.24)/.09));z=.006+(z-.006)*(1.-.23*d)
   }
   p.setXYZ(i,x,y,z)
 }
 g.computeVertexNormals()
}

async function build(key,classic=false){
const buf=wardrobe,dv=new DataView(buf.buffer)
const n=dv.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(buf.subarray(20,20+n)))
const offset=28+n
if(!classic)ribbon71(g)
const rig=bonesFor(g)
const skeleton={joints:{value:rig.palette},expression:{value:rig.face},muscles:{value:rig.muscles},rounding:rig.rounding}
const maps=await Promise.all(g.images.map(async img=>{
 const b=g.bufferViews[img.bufferView],u=URL.createObjectURL(new Blob([buf.subarray(offset+(b.byteOffset||0),offset+(b.byteOffset||0)+b.byteLength)],{type:img.mimeType}))
 const map=await new T.TextureLoader().loadAsync(u)
 URL.revokeObjectURL(u);map.wrapS=map.wrapT=T.RepeatWrapping;map.flipY=false;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return map
}))
function attr(i){
 const a=g.accessors[i],s={VEC3:3,VEC4:4,VEC2:2,SCALAR:1}[a.type]
 function raw(b,count,code){
  const v=g.bufferViews[b.bufferView],D={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[code]
  if(!D||!s||v.byteStride)throw Error('asset')
  return new D(buf.buffer,offset+(v.byteOffset||0)+(b.byteOffset||0),count)
 }
 const D=a.bufferView===undefined?new Float32Array(a.count*s):raw(a,a.count*s,a.componentType)
 if(a.sparse){
  const r=a.sparse,keys=raw(r.indices,r.count,r.indices.componentType),vals=raw(r.values,r.count*s,a.componentType)
  keys.forEach((v,i)=>D.set(vals.subarray(i*s,(i+1)*s),s*v))
 }
 return new T.BufferAttribute(D,s,!!a.normalized)
}
const materials=g.materials.map(m=>{
 const k=m.name,index=m.pbrMetallicRoughness.baseColorTexture?.index,tex=index==null?null:maps[g.textures[index].source]
 const bit=(...keys)=>({value:+keys.includes(k)})
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,uniforms:{...skeleton,fresh:{value:+(key==="A")},clay,sideLight,locks:bit('Lock'),wash:bit('Wash','Lock','Eyes','Brush'),skin:bit('Skin','Wash'),shimmer:bit('Hair','Hide'),glow:bit('Glint'),eye:bit('Eyes','Brush','Glint','Glaze','Ink'),fiber:bit('Linen','Cloth','Coat'),metal:bit('Brass'),textured:{value:!!tex},cloth:{value:tex}}})
})
const model=new T.Group();model.visible=true;
const etch=new T.ShaderMaterial({side:T.BackSide,uniforms:{...skeleton,clay},vertexShader:skinGLSL+`
 varying vec3 paint;attribute vec3 color;uniform float clay;
 void main(){
 mat4 bone=deformation();vec4 q=modelViewMatrix*skinned(bone);
 paint=clamp(color*vec3(.16,.125,.106),vec3(.042,.015,.012),vec3(.064,.024,.01));
 float inner=smoothstep(.052,.073,position.z)*(1.-smoothstep(.075,.093,abs(position.x)))*smoothstep(.97,1.01,position.y)*(1.-smoothstep(1.088,1.12,position.y));
 q.xyz+=normalize(normalMatrix*mat3(bone)*normal)*min(.00110,.00078*-q.z)*(1.-clay)*(1.-inner);
 q.z-=inner*.006;
 q.z-=.0006;
 gl_Position=projectionMatrix*q;
 }`,fragmentShader:`varying vec3 paint;
 void main(){gl_FragColor=vec4(paint,1.);
 #include <colorspace_fragment>
 }`})
for(const m of g.meshes)for(const p of m.primitives){
 if(!classic&&/^(06|09|18|19|20) /.test(m.name))continue
 if(/Linen and belt|Split travelling coat|Hands and gestures|Knee pleats .*Brass/.test(m.name))continue
 const geom=new T.BufferGeometry()
 for(const [k,name] of Object.entries({POSITION:'position',NORMAL:'normal',COLOR_0:'color',TEXCOORD_0:'uv',JOINTS_0:'ids',WEIGHTS_0:'mix4'}))geom.setAttribute(name,attr(p.attributes[k]))
 geom.setIndex(attr(p.indices))
 if(!classic)cut71(m.name,geom)
 for(const [j,k] of ['shut','gaze','smile','pant','arc','elevation','browL','browR','cheekLift','purse'].entries()){
  if(p.targets?.[j])geom.setAttribute(k,attr(p.targets[j].POSITION))
  else materials[p.material].defaultAttributeValues[k]=[0,0,0]
  etch.defaultAttributeValues[k]=[0,0,0]
 }
 const obj=new T.Mesh(geom,materials[p.material]);obj.frustumCulled=false;obj.name=m.name;model.add(obj)
 if(['Wash','Lock','Coat','Linen','Hair','Hide','Skin','Twill','Wool','Silk','Straw'].includes(g.materials[p.material].name))obj.add(new T.Mesh(geom,etch))
}
if(!classic)fit71(model,rig,skeleton)
model.traverse(o=>o.frustumCulled=false);model.userData.rig=rig;model.userData.maps=maps.length
return model
}

let wardrobe,fittings
export {sideLight}
export async function shell(asset,art,trim){
 wardrobe=asset;fittings=trim
 try{return {body:await build('A'),portrait:makeHead(T,art)}}
 finally{wardrobe=fittings=null}
}
