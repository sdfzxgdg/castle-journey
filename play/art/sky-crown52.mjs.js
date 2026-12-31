// A layered crown on the original 305 terminal boughs. A darker interior
// screens the overlapping wood. Smaller heads carry sun-facing stepped
// shoots, bent leaves and the lit edge. No card follows the camera.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
import {crownLight,filterSun} from './sky-grove52.mjs.js'
import {skyBase} from '../atlas.mjs.js'
import {windCrops} from './terrace-greens.mjs.js'
import {random,tau,shade} from '../sculpt.mjs.js'
import {limb} from './sylvan.mjs.js'
const {min,max,sqrt,abs,floor,ceil,cos,sin}=Math
function cloud(detail){
 const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,n=g.attributes.normal
 // All levels evaluate the same shape at common vertices.
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  const f=1+.112*sin(5*x-3*z+2*y)+.078*cos(6*y-1.6*z+8*x)+.095*sin(8*z+6*y)
  p.setXYZ(j,x*f+.12*y,y*f+.076*sin(7*x)*sin(3*z),z*f)
  n.setXYZ(j,x,y,z)
 }
 g.computeBoundingSphere();return g
}
function shadeCloud(noise,volume,old=false){
 const m=new T.MeshLambertMaterial({vertexColors:old,side:old?T.DoubleSide:T.FrontSide})
 m.customProgramCacheKey=()=> 'high-garden-crown52-'+old
 m.onBeforeCompile=s=>{
  s.uniforms.hazeLeaves={value:noise}
  s.uniforms.mottle52={value:charts47().crown}
  s.uniforms.cluster52={value:charts47().lea52}
  const site=old?'position+vec3(0.,'+skyBase.toFixed(1)+',0.)':'(instanceMatrix*vec4(position,1.)).xyz'
  filterSun(s,volume,site)
  s.vertexShader='varying vec3 restBranch52;varying vec2 profile52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   restBranch52=${site};
   float sky52=${old?'normal.y':'position.y'};
   vec3 viewDir52=normalize(cameraPosition-(modelMatrix*vec4(${old?'position':'restBranch52'},1.)).xyz);
   profile52=vec2(sky52*.5+.5,abs(dot(viewDir52,${old?'normal':'normalize(mat3(instanceMatrix)*normal)'})));
  `)
  s.fragmentShader='uniform sampler2D hazeLeaves,mottle52,cluster52;varying vec3 restBranch52;varying vec2 profile52;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 k=restBranch52;
   vec2 a=k.xz+vec2(.65,-.74)*k.y;
   vec2 b=vec2(-.57*k.x+k.z*.79,.45*k.x+.34*k.z+.66*k.y);
   float cloud=texture2D(hazeLeaves,a*.000167).r;
   vec4 c=texture2D(mottle52,a*.00583+.029*cloud);
   vec4 f=texture2D(mottle52,b*.022+.13*c.rg);
   vec4 d=texture2D(cluster52,a*.075+.051*f.rg);
   vec4 l=texture2D(cluster52,b*.281+.076*d.rg);
   float pin=texture2D(hazeLeaves,b*.00137+.005*c.rg).r;
   float ridge=clamp(.5+1.68*(.48*c.a+.29*c.b+.27*pin-.578),.0,1.);
   float grain=smoothstep(.351,.715,.33*f.b+.24*f.a+.27*d.a+.16*l.a);
   float holes=.216*c.a+.244*f.b+.287*d.a+.153*l.a+.1*pin;
   // At a grazing angle on either side of a lobe, break the boundary
   // into finer leaflets. Keep the deep part of the bough continuous.
   if(holes+.27*smoothstep(.1,.69,profile52.y)<.535)discard;
   float crown=clamp(profile52.x+.34*(ridge-.5)+.38*(grain-.5)+.19*(cloud-.5),0.,1.);
   vec2 t52=transmission52;
   float sheltered=clamp(.177+.32*t52.y+.29*t52.x+.295*crown+.21*grain,0.,1.);
   vec3 leaf=mix(vec3(.434,.634,.871),vec3(1.033,.9,.773),sheltered);
   float amber52=clamp(.093+.32*cloud+.578*crown+.32*pin+.11*c.a-.36,0.,1.);
   leaf*=mix(vec3(.722,.813,1.079),vec3(1.087,.917,.962),amber52);
   ${old?'diffuseColor.rgb=vec3(.91*diffuseColor.r+.182*diffuseColor.g,.786*diffuseColor.g,.414*diffuseColor.b);':''}
   diffuseColor.rgb*=leaf*(.35+.19*c.b+.271*ridge+.386*grain+.17*d.b+.142*l.b+.17*pin);
   diffuseColor.rgb*=.475+.207*t52.y+.347*t52.x;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.027,.061,.051),.31*(1.-sheltered));
  `)
 }
 return m
}
// A single spray contains clusters of leaflets, with small breaks between
// them. Mip levels keep a broad silhouette for an approach from below.
function leafAtlas(){
 const n=256,pixels=new Uint8Array(n*n*4),r=random(257113)
 function leaflet(x,y,A,w,h,lum){
  const dx=cos(A),dy=sin(A),a=abs(w*dx)+abs(h*dy),b=abs(w*dy)+abs(h*dx)
  const red=.77+.21*r(),blue=.68+.23*r()
  for(let j=max(0,floor(y-b));j<=min(n-1,ceil(y+b));j++)for(let i=max(0,floor(x-a));i<=min(n-1,ceil(x+a));i++){
   const u=((i-x)*dx+(j-y)*dy)/w,v=((j-y)*dx-(i-x)*dy)/h
   if(u*u+v*v*(1+.65*abs(u))>1)continue
   const k=(i+j*n)*4,t=min(255,lum*(.99+.1*v+.11*u+(abs(v)<.23?.075:0)))
   pixels[k]=t*red;pixels[k+1]=t;pixels[k+2]=t*blue;pixels[k+3]=255
  }
 }
 for(let j=0;j<101;j++){
  const a=2.4*j,d=99*sqrt(r())*(.89+.129*cos(a*7))
  const x=128+d*sin(a),y=124+d*cos(a)
  for(let k=0;k<10;k++){
   const A=a+k*2.392,w=5.54+r()*5.23,s=r()*21
   leaflet(x+s*sin(A),y+s*cos(A),A-1.19,w,w*(.38+.34*r()),(.59+.38*r()+.13*y/n)*257)
  }
 }
 const texture=new T.DataTexture(pixels,n,n,T.RGBAFormat)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true
 texture.needsUpdate=true;texture.anisotropy=2
 return texture
}
function fan(n){
 const p=[],uv=[],normal=[],I=[],rgb=[],r=random(17291),panels=n<=7?1:2
 // Coherent leaves on the sunny top AND the shadowed side of the head.
 // The tangent is rotated within its local surface, not in view space.
 for(let j=0;j<n;j++){
  const A=j*2.399+.37,rise=1.913*((j*7%17+.45)/17)-.849
  const dy=max(-.906,min(.96,rise)),s=sqrt(1-dy*dy)
  const N=new T.Vector3(cos(A)*s,dy,sin(A)*s)
  const right=new T.Vector3(sin(A),0,-cos(A))
  right.applyAxisAngle(N,1.31*(r()-.5))
  const up=right.clone().cross(N).normalize()
  const w=(.712+.218*r())*(n<=7?1.26:n<=11?1.09:.92)
  const offset=.68+.236*r(),h=w*(.69+.42*r())
  const glow=(.796+.27*dy)*(.89+.28*r())
  const base=p.length/3
  for(let k=0;k<=panels;k++)for(let l=0;l<2;l++){
   const t=k/panels,b=(2*l-1)*w,d=(t-.5)*h*2
   const v=N.clone().multiplyScalar(offset-(panels===1?.108:.23)*abs(d))
   v.addScaledVector(right,b*(1-.19*abs(d))).addScaledVector(up,d)
   p.push(v.x,v.y+.065*cos(A)*b,v.z);uv.push(l,t)
   const light=glow*(.91+.17*t+.12*v.y+.041*l)
   rgb.push(light*.992,light,light*(1.-.19*dy))
   const m=v.multiplyScalar(.69).addScaledVector(N,.31)
   m.y+=.57;m.normalize()
   normal.push(m.x,m.y,m.z)
  }
  I.push(base,base+1,base+2,base+1,base+3,base+2)
  if(panels===2)I.push(base+2,base+3,base+4,base+3,base+5,base+4)
 }
 const g=new T.BufferGeometry()
 for(const [k,b] of Object.entries({position:p,normal,color:rgb,uv}))g.setAttribute(k,new T.Float32BufferAttribute(b,k==='uv'?2:3))
 g.setIndex(I);g.computeBoundingSphere();return g
}
function solar(clock,volume){
 const m=new T.MeshLambertMaterial({map:leafAtlas(),vertexColors:true,side:T.DoubleSide,alphaTest:.318})
 m.customProgramCacheKey=()=> 'twigs-52'
 m.onBeforeCompile=s=>{
  s.uniforms.tSwirl={value:clock}
  filterSun(s,volume,'(instanceMatrix*vec4(position,1.)).xyz')
  s.vertexShader='uniform float tSwirl;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 b52=instanceMatrix[3].xyz;
   float swirl52=sin(b52.x*.047+b52.z*.023+.97*tSwirl+position.y*1.54);
   transformed.xz+=uv.y*uv.y*vec2(.018*swirl52,.014*cos(.077*b52.z+.51*tSwirl));
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;
   float outer52=.37*transmission52.y+.63*transmission52.x;
   diffuseColor.rgb*=mix(vec3(.393,.552,.792),vec3(1.088,.928,.96),outer52);
   totalEmissiveRadiance+=.134*diffuseColor.rgb;
  `)
 }
 return m
}
function underStory(mesh,tufts){
 // Attach small sunlit sprays to the vertices on the older crown itself.
 // No independently seeded second circle cutting through the city walls.
 const randomPoint=random(915225)
 const {position:p,color:c,normal:n}=mesh.geometry.attributes,tip=new T.Vector3()
 const green=new T.Color(0x617e35),shadow=new T.Color(0x374e37)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=skyBase+p.getY(i),z=p.getZ(i)
  const d=Math.hypot(x,z)
  if(y<1344||y>1463||d<124||randomPoint()>.147)continue
  tip.fromBufferAttribute(n,i).normalize()
  const side=tip.x*x/d+tip.z*z/d
  if(side<.12&&tip.y>-.41)continue
  const s=.8+randomPoint(),a=Math.atan2(x,z)
  const t=.3+.7*Math.max(0,Math.min(1,tip.y*.5+.42+.24*s))
  const tone=shadow.clone().lerp(green,t).multiplyScalar(.49+.3*s+c.getY(i))
  const r=(2.84+.046*(d-116))*s
  tufts.push([x+.321*r*tip.x,y+r*tip.y*.31,z+.321*r*tip.z,r*.97,r*(.58+.29*randomPoint()),r*1.145,tone,a,.24*tip.y,.214*(s-1.28)])
 }
}
export function highCanopy(parent,stems,primary,infills,noise,garden,coppice=[]){
 const volume=crownLight(primary.concat(coppice))
 const bodies=[],heads=[],shoots=[],clock={value:0}
 const r=random(557212),green=new T.Color(0x435c35)
 for(const [x,y,z,w,h,d,col,a] of primary){
  const c=shade(col,.866).lerp(green,.32)
  const loft=max(0,min(1,(y-1460)/215))
  bodies.push([x,y,z,.69*w,.67*h,.69*d,c.clone().multiplyScalar(.70+.34*loft),a])
  const n=11+floor(7*r())
  for(let j=0;j<n;j++){
   const U=2.39996*j+a,z0=1.88*(j+.5)/n-.936,g=sqrt(max(0,1-z0*z0)),b=.63+.218*r()
   const u=x+b*g*w*cos(U),v=y+b*z0*h,q=z+b*g*d*sin(U)
   const k=shade(c,.78+.24*r()+.18*z0+.21*loft)
   const B=w*(.228+.179*r()),F=h*(.38+.22*r()),L=d*(.27+.11*r())
   heads.push([u,v,q,B*.57,F*.53,L*.6,k,U,.279*sin(3*U),.211*cos(5*U)])
   shoots.push([u+cos(U)*.31*B,v+.36*F*z0,q+sin(U)*.3*L,B*1.12,F*.986,L*1.04,shade(k,1.57+.39*r()),U])
  }
  if(w>64){
   const a0=[x,y-h*.63,z],j0=[x+.13*w,y-.14*h,z-.12*d]
   const r0=w*.037
   for(let k=0;k<3;k++){
    const g=a+2.16*k,U=sin(g)*w,V=cos(g)*d
    const path=[a0,j0,[x+.3*U,y+.17*h,z+.23*V],[x+.69*U,y+.51*h,z+.55*V]]
    limb(stems,path,t=>r0*(1-.894*t),7,6,a+k,0x604433,false)
   }
  }
 }
 for(const [x,y,z,w,h,d,col,a] of infills){
  heads.push([x,y,z,.942*w,.883*h,.89*d,col,a])
  shoots.push([x,y+h*.44,z,.74*w,.7*h,.85*d,col,a])
 }
 for(const [x,y,z,w,h,d,col,a,tilt=0] of coppice){
  heads.push([x,y,z,.818*w,.757*h,.77*d,col,a,tilt])
  shoots.push([x,y+h*.17,z,w*1.036,h*1.06,d*.973,shade(col,1.38),a,tilt])
 }
 parent.userData.crown52=volume
 const trunk=shadeCloud(noise,volume)
 garden?.group.traverse(m=>{
  if(!m.isMesh||parseInt(m.name)!==9)return
  m.material=shadeCloud(noise,volume,true)
  m.receiveShadow=true
  underStory(m,shoots)
 })
 const [A,B,C]=[0,1,2].map(cloud)
 const heart=windCrops(parent,bodies,[C,B,B],trunk,'古樹・林陰',8680,[480,1208])
 const branch=windCrops(parent,heads,[B,A,A],trunk,'古樹・分枝冠',8440,[217,660])
 const spray=windCrops(parent,shoots,[fan(17),fan(11),fan(7)],solar(clock,volume),'風梢・葉簇',3660,[251,890])
 return (p,t,d,quality,refresh)=>{
  clock.value=t
  if(refresh){heart(d,p,!quality);branch(d,p,!quality);spray(d,p,!quality)}
 }
}
