import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos} from '../sculpt.mjs.js'
import {panelArt92,cedarLight92} from './inn-screens92.mjs.js'
import {kilnGlow} from './kiln-glow.mjs.js'
import {plantation} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {soft} from './anatomy.mjs.js'
// One continuous caldera beyond the viaduct. The silhouette and the
// three receding bands of pines remain visible when walking back uphill.
export function riverHills(scene){
 const b=batch(),plants=[],pine=batch(),r=random(24196)
 for(let j=0;j<4;j++){
  const lineage=a=>22+8*j+13*sin(8*a+j*.64)+6*sin(19*a+j)+2*sin(67*a)+sin(83*a)+15*Math.cos(2.08*a)
  const P=(a,y,d)=>[4+d*sin(a),y,67+d*cos(a)]
  // Leave the supplied inn's rear stair and its roof free. The original
  // first cliff ran through the apothecary and the service room.
  const R=88+j*57,bank=a=>R+(j===0?43:0)*Math.max(0,-cos(a)*1.8-.8)**.8
  // Lower the last ridge points into the channel before ending a strip.
  // Cutting a strip at full height left a vertical wall across the sunset.
  const mouth=a=>Math.max(R*(sin(a)+.345),Math.abs(67+R*cos(a)-109)-51-.152*R)
  const h=a=>-7+(lineage(a)+7)*soft(0,33+.144*R,mouth(a))
  for(let i=0;i<327;i++){
   const a=i*2*Math.PI/327,n=(i+1)*2*Math.PI/327
   // Flooded western notch, low enough to see the train leave the basin.
   if(mouth(a)<0&&mouth(n)<0)continue
   for(let k=0;k<8;k++){
    const v=(a,k)=>P(a,h(a)-k*(5+.98*j),bank(a)+8*sin(6*a+j)-k*2.2)
    b.quad(v(a,k),v(n,k),v(n,k+1),v(a,k+1),[0x384235,0x3d4a44,0x465269,0x42415a][j],.55+.4*k*.1+.17*r())
    if(k===7)b.quad(v(a,8),v(n,8),P(n,-39,bank(n)-12),P(a,-39,bank(a)-12),0x383541)
   }
   if(j>1||h(a)<1.1)continue
   const W=2.93+3.04*r()
   plants.push([i%4?'Fir2':'Oak1',...P(a,h(a)-W*.71,bank(a)+8*sin(6*a+j)-.52),W*.68,W*(1.01+r()),W*.73,i%2?0x355445:0x414831,a])
  }
 }
 for(const s of [-1,1])for(let k=0;k<35;k++){
  const x=4+s*(26+.31*k+5*r()),z=19+k*.97,h=4+r()*8,w=h*.69
  const p=[x,8.+4.5*cos(k*.23),z]
  pine.beam([x,-22,z],p,h*.16,0x463435,7,.32)
  for(let j=0;j<6;j++)plants.push(['Hedge',x+.44*w*sin(j*2.4),p[1]-2+r()*2,z+.43*w*cos(j*2.4),w*.81,h*.62,w*.88,j%2?0x394934:0x55633f,j])
 }
 b.attach(scene,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock'),'山城・四重岩坡')
 pine.attach(scene,new T.MeshLambertMaterial({vertexColors:true}),'溪岸・杉木')
 plantation(scene,plants)(308)
 const water=new T.Mesh(new T.PlaneGeometry(186,196),new T.MeshStandardMaterial({color:0x354559,roughness:.24,metalness:.03}))
 water.rotation.x=-Math.PI/2;water.position.set(4,-22.31,30);scene.add(water)
}
// A single batch follows the 10 × 6 paper globes already baked into
// the ceiling. Test the pole pair before reading a profile so a changed
// source model cannot accidentally receive ribs on a beam or finial.
function chandelier96(group){
 const ceiling=group.getObjectByName('hall:ceiling | structure')
 if(!ceiling||ceiling.userData.paper96)return
 const {color:c,position:p,normal:n}=ceiling.geometry.attributes
 const metal=batch()
 for(let i=0;i+76<p.count;i++){
  if(p.getY(i)>14||c.getX(i)<1.25||c.getY(i)<.8||n.getY(i)<.999||
    n.getY(i+76)>-.999||Math.abs(n.getY(i+33))>.001)continue
  const x=p.getX(i),z=p.getZ(i),h=.5*(p.getY(i)-p.getY(i+76)),y=p.getY(i)-h
  if(h<.18||Math.abs(x-p.getX(i+76))>.001||Math.abs(z-p.getZ(i+76))>.001)continue
  const centre=c.getZ(i)<.42
  if(centre){
   // The pear-shaped pendant stopped short of the brass boss above it.
   metal.beam([x,y+h*.94,z],[x,y+h*2.16,z],.043,0x875328,8,.048,false)
  }
  for(let j=0;j<77;j++){
   const k=i+j,v=Math.abs(n.getY(k)),light=1.-v*v
   const pleat=.942+.058*cos((j%11)*Math.PI)*light
   c.setXYZ(k,pleat*(.71+.29*light),pleat*(.277+(centre?.25:.392)*light),pleat*(.068+(centre?.059:.24)*light))
  }
  // Lay the hoops on the actual facets, including the asymmetric end
  // caps. A circular torus here would float clear of the ten flat faces.
  for(const level of [1,2,3,4,5]){
   const rim=level===1||level===5,w=rim?.037:.018
   const ring=side=>Array.from({length:10},(_,j)=>{
    const k=i+level*11+j,t=k+side*11
    const u=p.getX(k)-x,v=p.getZ(k)-z
    return metal.pt(x+u*1.007+w*(p.getX(t)-p.getX(k)),p.getY(k)+w*(p.getY(t)-p.getY(k)),
     z+v*1.007+w*(p.getZ(t)-p.getZ(k)),rim?0x814629:0xd99650,.91+.13*n.getX(k))
   })
   metal.band(ring(-1),ring(1))
  }
  i+=76
 }
 if(metal.idx.length){
  c.needsUpdate=true
  metal.attach(group,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'hall:ceiling | 紙燈篾環與銅吊桿')
  ceiling.userData.paper96=true
 }
}
// The private hall uses vertex-baked light. Retain the existing lighting
// without relighting the full geometry. Bring out joinery and reflections.
export function innSurface(group,clock,heat){
 panelArt92(group)
 chandelier96(group)
 const mood={value:.35},standing={value:new T.Vector3(0,90,30)}
 const flame=group.children.filter(m=>m.name.startsWith('stoke:flames'))
 if(flame.length&&clock&&heat){
  for(const m of flame)m.visible=false
  kilnGlow(group,clock,heat)
 }
 for(const mesh of group.children){
  if(!mesh.material?.isMeshBasicMaterial||!/^(hall|stoke):/.test(mesh.name)||!mesh.name.includes('structur'))continue
  const mat=mesh.material
  const stove=mesh.name.startsWith('stoke:drum')&&clock&&heat
  if(mesh.name.startsWith('hall:')){cedarLight92(mat,mood,standing);continue}
  mat.customProgramCacheKey=()=>stove?'billowing-drum52':'baked-reception47'
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 join47;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n join47=position;')
   if(stove){
    // Keep the furnace frame rigid. The reflected light dims with the
    // gate and falls off before it reaches the work table.
    s.uniforms.stoke52=heat;s.uniforms.stove52=clock
    s.fragmentShader='uniform float stoke52,stove52;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 a52=(join47-vec3(-3.74,-5.283,1.85))*vec3(1.63,.991,.813);
      float bounce52=(.52+.36*stoke52+.077*sin(6.6*stove52+join47.z*4.51))*(1.-smoothstep(.778,2.048,length(a52)));
      outgoingLight+=bounce52*vec3(.251,.047,.009);
      #include <opaque_fragment>`)
   }
   s.fragmentShader='varying vec3 join47;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec3 P47=join47;
    vec3 N47=abs(normalize(cross(dFdx(P47),dFdy(P47))));
    float aged47=sin(45.*P47.x+3.*sin(2.*P47.z)+P47.y)*sin(P47.z*6.+52.*P47.y);
    vec3 aim47=normalize(cameraPosition-P47);
    float gloss47=pow(max(0.,1.-abs(aim47.y)),2.8);
    float beam47=length(vec2((abs(P47.x-4.)-2.),mod(P47.z+1.,4.)-2.));
    float pool47=.039+.151/(1.+beam47*beam47*.83);
    outgoingLight*=vec3(.91,.884,.84)*(.9+.12*aged47+.159*sin(.64*P47.z)+.096*sin(2.4*P47.x));
    outgoingLight+=vec3(1.,.55,.21)*pool47*(.42+gloss47)*N47.y;
    outgoingLight+=vec3(.86,.40,.13)*pool47*pow(clamp(1.-abs(dot(N47,aim47)),0.,1.),4.)*.36;
    #include <opaque_fragment>`)
  }
 }
 return (dt,p,baths,dusk)=>{mood.value=.31+.69*dusk;standing.value.set(p.x,p.y-1.56,p.z)}
}
