// Window coordinates use the same courses as buildCity's wall strip.
// The existing plaster shader remains the back of the recess, including
// its curtains, light, changing glass and the gaps between shutter blades.
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI,hypot,abs,round,floor,fround}=Math
const fract=x=>x-floor(x)
const outer=p=>!p.old&&!p.quay&&p.n>0&&hypot(p.x,p.z)>165

// Local x,y below are fractions of one bay. z is the projection in metres.
function surround(arch){
 const b=batch(),stone=0xe4c7a1,ochre=0xc2a17e,cheek=0x906c52,oak=0x855c45
 const sill=arch?-.326:-.316,head=arch?.143:.269
 // The sill drains away from the sash. Close the end returns and form
 // a recessed underside instead of setting another flat strip on the wall.
 const section=[[-.001,sill-.017],[.072,sill-.017],[.089,sill-.01],[.089,sill+.022],[.077,sill+.029],[-.001,sill+.041]]
 const point=(s,j)=>[s*.263,section[j][1],section[j][0]]
 for(let j=0;j<5;j++)b.quad(point(-1,j),point(1,j),point(1,j+1),point(-1,j+1),
  [0x855e48,ochre,stone,0xf2d9b3,0xe1c192][j])
 for(const s of [-1,1]){
  const indices=s>0?[5,4,3,2,1,0]:[0,1,2,3,4,5]
  const [a,c,d,e,f,g]=indices.map(j=>point(s,j))
  b.quad(a,c,d,e,ochre);b.quad(a,e,f,g,ochre)
  // Worn inner bevel, recessed liner and stone face share their edges.
  const at=(x,z,k)=>[s*x,k===s?head:sill+.035,z]
  const profile=[[.226,-.001],[.226,.051],[.221,.062],[.193,.062],[.184,.048],[.184,.003]]
  for(let j=0;j<5;j++){
   const p=k=>at(...profile[j],k),q=k=>at(...profile[j+1],k)
   b.quad(p(-1),p(1),q(1),q(-1),[ochre,stone,stone,0xc7a37e,cheek][j])
  }
  b.box(s*.176,(head+sill+.04)/2,.015,.017,head-sill-.04,.032,oak)
  b.box(s*.088,.074,.022,.16,.019,.044,0x916742)
 }
 const y0=sill+.04,y1=arch?.271:.257
 b.box(0,(y0+y1)/2,.021,.018,y1-y0,.043,oak)
 b.box(0,.074,.047,.038,.04,.011,0xad8055)
 b.box(0,y0+.009,.018,.368,.019,.037,oak)
 if(!arch){
  b.box(0,.265,.015,.368,.018,.031,oak)
  b.box(0,.293,.03,.466,.049,.062,stone)
  b.box(0,.316,.034,.484,.014,.074,0xc8a783)
 }else{
  // Nine wedge stones, each with a return to the glass. Keep the
  // original elliptical spring rather than fitting a circle to the bay.
  for(let i=0;i<9;i++){
   const start=PI*i/9+(i?.005:0),end=PI*(i+1)/9-(i===8?0:.005)
   const crown=i===4,reach=crown?.078:.062,R=crown?.235:.225
   const p=(a,r,z)=>[r*cos(a),.143+r*sin(a)/1.315,z]
   const a=p(start,.184,reach),d=p(end,.184,reach),e=p(start,R,reach),f=p(end,R,reach)
   const A=p(start,.184,-.001),D=p(end,.184,-.001),E=p(start,R,-.001),F=p(end,R,-.001)
   b.quad(a,e,f,d,crown?0xebd0ac:i%3?stone:0xd1b18e)
   b.quad(A,a,d,D,cheek);b.quad(e,E,F,f,ochre)
   b.quad(A,E,e,a,cheek);b.quad(d,f,F,D,cheek)
   // A single rebated wood liner backs the stone joints. Leave no
   // illuminated cracks between the individual stones and the glass.
   const l=PI*i/9,h=PI*(i+1)/9
   b.quad(p(l,.1675,.031),p(l,.185,.031),p(h,.185,.031),p(h,.1675,.031),oak)
   b.quad(p(l,.1675,-.001),p(l,.1675,.031),p(h,.1675,.031),p(h,.1675,-.001),0x55382b)
  }
 }
 return b.geometry()
}
function shutters(){
 const b=batch()
 for(const s of [-1,1]){
  const x=s*.284
  for(const k of [-1,1]){
   b.box(x+k*.045,0,.021,.011,.515,.044,0xc6c3b5)
   b.box(x,k*.247,.022,.081,.021,.046,0xe7e2d4)
  }
  for(let i=0;i<11;i++){
   const y=(i-5)*.042
   b.quad([x-.041,y-.017,.036],[x+.041,y-.017,.036],[x+.041,y+.017,.009],[x-.041,y+.017,.009],0xf6f0df)
  }
 }
 return b.geometry()
}

// Match the two possible doorways, covered oriel, gallery and shop in
// streetFoot / streetFront. Store only occupied areas, in wall space.
export function wardBays77(p,ground){
 if(!outer(p))return []
 const {x,z,w,d,n,low,r,t,f,mews,angle}=p,c=cos(angle),s=sin(angle),side=-p.side
 const y=p.level??ground(x,z),base=low-1.26,top=y+n*3.38+.72,lower=(base-y)/3.38
 const H=(top-base)/(n-lower),interest=hypot(x,z+39),gallery=n>=3&&t>.45,shop=r>.446&&f>.801
 const at=(u,v)=>ground(x+c*u-s*v,z+s*u+c*v),town=side*d/2
 const front=at(0,-town)<at(0,town)-.4||gallery||shop?-side:side
 const doorU=(r-.51)*w*.426,doorY=at(doorU,front*(d/2+.15)),half=.5*(1.149+.43*f)
 const flank=f>.52?1:-1,doorV=(r-.5)*d*.46,flankY=at(flank*(w/2+.11),doorV)
 const key=fround(r*17),pick=fract(fround(key*fround(4.881))),arch=pick<=.368
 const rows=[]
 for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){
  const along=b?w:d,count=round(along/(b?3.19:3.22)),W=along/count
  const nx=a*c-b*s,nz=a*s+b*c
  for(let i=0;i<count;i++){
   const off=(i+.5)*W-along/2,u=a*w/2+b*off,v=b*d/2-a*off
   const px=x+c*u-s*v,pz=z+s*u+c*v
   const grade=at(u,v),pad=.342*W
   for(let j=0;j<n;j++){
    const centre=base+(j+.5-lower)*H,lo=centre-.344*H,hi=centre+.323*H
    if(hi<=grade-.48)continue
    if(interest<=341){
     if(b===front){
      if(doorY+.45<top-2.43&&abs(u-doorU)<half+.216+pad&&lo<doorY+1.75+half&&hi>doorY-.39)continue
      if(!mews&&interest<246&&n>=2&&r<.37&&d>4&&w>8&&abs(u-(f-.49)*w*.57)<1.64+pad&&lo<y+7.17&&hi>y+2.914)continue
     }
     if(a===flank&&(mews||interest<212)&&flankY<y+1.55&&n>=2&&abs(v-doorV)<.89+pad&&lo<flankY+2.426&&hi>flankY-.39)continue
    }
    if(b===side){
     if(shop&&abs(u)<.416*w+pad&&lo<y+3.88&&hi>y+.06)continue
     if(gallery&&abs(u)<.336*w+pad&&hi>=y+3.136&&lo<y+3.22)continue
    }
    // Match atelierWindow's float key. Leave borderline shutters to
    // the painted layer so a GPU sine rounding cannot add a stray pair.
    const dot=fround(fround(i*fround(17.31))+fround(j*fround(11.191)))
    const ran=fract(fround(fround(sin(fround(dot+key)))*fround(151.9)))
    const slat=ran>.241&&(ran<.995)
    rows.push({x:px,y:centre,z:pz,nx,nz,W,H,depth:j&&lo>grade+2.4?1.32:1,arch,slat,red:pick>.65,i,j})
   }
  }
 }
 return rows
}

// Fade to the existing painted window without stippling the street.
// Reduce the actual shadow projection over the same interval.
function coverage(material,eye){
 const depth=material.isMeshDepthMaterial
 material.customProgramCacheKey=()=>depth?'ward77-depth-v2':'ward77-fade-v2'
 material.onBeforeCompile=shader=>{
  shader.uniforms.wardEye=eye
  shader.vertexShader='uniform vec4 wardEye; varying float wardCover;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 wardDelta=instanceMatrix[3].xyz-wardEye.xyz;
   wardCover=1.-smoothstep(.305,1.,dot(wardDelta,wardDelta)*wardEye.w);
   ${depth?'transformed.z=mix(-.001,transformed.z,wardCover);':''}`)
  shader.fragmentShader='varying float wardCover;\n'+shader.fragmentShader.replace('void main() {',`void main() {
   if(wardCover<.001)discard;`)
  if(!depth)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`diffuseColor.a*=wardCover;
   #include <opaque_fragment>`)
 }
 return material
}
export function wardOpenings77(T,group,plots,ground){
 const homes=plots.filter(outer).map(p=>({p,extent:.5*hypot(p.w,p.d),rows:null}))
 const eye={value:new T.Vector4()},M=new T.Matrix4(),color=new T.Color()
 let parts,lastX=Infinity,lastY=Infinity,lastZ=Infinity,lastHigh
 function create(){
  const paint=coverage(new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:true}),eye)
  const depth=coverage(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),eye)
  return [surround(false),surround(true),shutters()].map((g,i)=>{
   // Capacity checked against a padded grid encompassing every road.
   const m=new T.InstancedMesh(g,paint,640)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.name=['外港・方窗木梃與斜檐台','外港・拱磚與窗楣','外港・透風百葉'][i]
   m.count=0;m.visible=false;m.frustumCulled=false;m.renderOrder=-2
   m.receiveShadow=true;m.castShadow=i!==2;m.customDepthMaterial=depth
   group.add(m)
   return m
  })
 }
 function add(m){
  const k=m.count++
  m.setMatrixAt(k,M);m.setColorAt(k,color)
 }
 return (x,y,z,high)=>{
  const d=x*x+z*z
  if(d<95*95||d>702*702||y>295||y< -55){
   if(lastX!==Infinity){for(const m of parts)m.visible=false;lastX=Infinity}
   return
  }
  const range=high?28:19
  eye.value.set(x,y,z,1/(range*range))
  // Three metres of overlap cover the entire movement between refreshes.
  // Standing still or turning the camera never rebuilds a neighbourhood.
  if(lastHigh===high&&(x-lastX)**2+(y-lastY)**2+(z-lastZ)**2<6.25)return
  lastX=x;lastY=y;lastZ=z;lastHigh=high
  if(!parts)parts=create()
  for(const m of parts)m.count=0
  const limit=range+3
  for(const house of homes){
   const {p,extent}=house
   if((p.x-x)**2+(p.z-z)**2>(limit+extent)**2)continue
   if(!house.rows)house.rows=wardBays77(p,ground)
   for(const q of house.rows){
    const dx=x-q.x,dz=z-q.z
    if(dx*q.nx+dz*q.nz< -3||dx*dx+dz*dz+(y-q.y)**2>limit*limit)continue
    M.set(q.nz*q.W,0,q.nx*q.depth,q.x,0,q.H,0,q.y,-q.nx*q.W,0,q.nz*q.depth,q.z,0,0,0,1)
    color.setRGB(.91+.08*p.t,.876+.112*p.f,.821+.126*p.t)
    add(parts[q.arch?1:0])
    if(q.slat){color.setHex(q.red?0x843e2e:0x35635a);add(parts[2])}
   }
  }
  for(const m of parts){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
}
