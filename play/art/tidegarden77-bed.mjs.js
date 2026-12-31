// Windrows of shell sand follow the shallow side of the measured bed.
// Staggered deposition, not a second surface for navigation.
import * as T from '../vendor/three.module.min.js'
import {sin,cos,abs,min,max,PI,tau,random,clamp01} from '../sculpt.mjs.js'
import {floor77} from './tidegarden77-piers.mjs.js'
import {reefFinish77} from './tidegarden77-patina.mjs.js'
export function shoal77(parent,clock){
 const p=[],rgba=[],ix=[],W=23
 const pale=new T.Color(0xc6c3a6),slate=new T.Color(0x42817f)
 const colour=new T.Color()
 // 2 m vertices coincide with each 8 m atlas cell and its diagonal.
 for(let z=-196;z<=56;z+=2)for(let x=-22;x<=22;x+=2){
  const k=p.length/3,fracture=.41*sin(.237*z+.13*x)+.35*sin(.469*x-.24*z)+.24*sin(.32*x+.041*z)
  const bank=abs(x+1.62*sin(.24*z)+fracture*2.17)
  const lee=clamp01((bank-5.41)/7.98+.37*fracture)
  const edge=clamp01(min((22-abs(x))/6,(z+196)/17,(56-z)/17))
  colour.copy(pale).lerp(slate,lee).multiplyScalar(.78+.14*fracture+.091*sin(z*.47+.371*x))
  rgba.push(colour.r,colour.g,colour.b,(.26+.231*lee+.073*fracture)*edge)
  p.push(x,floor77(x,z)+.019,z)
  if(z> -196&&x> -22)ix.push(k-W-1,k-1,k-W,k-W,k-1,k)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere()
 const mat=reefFinish77(clock),previous=mat.onBeforeCompile
 mat.side=T.FrontSide;mat.transparent=true;mat.depthWrite=false
 mat.polygonOffset=true;mat.polygonOffsetFactor=-.4;mat.polygonOffsetUnits=-1
 mat.customProgramCacheKey=()=>'tide77-sand'
 mat.onBeforeCompile=(shader,renderer)=>{
  previous(shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 sand77=reef77.xz;
    float bed77=.27*sand77.x+.84*sand77.y+.27*sin(.759*sand77.x+.122*sand77.y)+.14*sin(1.15*sand77.y-.43*sand77.x);
    float drifts77=.5+.5*cos(9.47*bed77+.48*sin(sand77.x*2.4+1.16*sand77.y));
    float filter77=1.-smoothstep(.023,.182,fwidth(bed77));
    float lip77=drifts77*drifts77;
    diffuseColor.rgb*=1.+.29*(drifts77-.5)*filter77;
    diffuseColor.a*=1.+.62*(lip77-.38)*filter77;
    normal=normalize(normal+(viewMatrix*vec4(.046,0.,.116,0.)).xyz*sin(9.47*bed77)*filter77);
  `)
 }
 const bed=new T.Mesh(geo,mat)
 bed.name='潮庭・淺灘貝砂';bed.renderOrder=-3;parent.add(bed)
}
// Place every point relative to its own bit of sand. This keeps the curled
// arms and valve lips seated even when crossing a diagonal in the terrain.
function star(b,x,z,R,a){
 const center=b.pt(x,floor77(x,z)+.243*R,z,0xffbc62,1.24)
 let prev=[]
 for(const [scale,h,c] of [[.19,.219,0xff9956],[.61,.138,0xe37546],[.91,.076,0xc1573b],[1,.015,0xe88158],[.982,-.103,0x7b4737]]){
  const row=[]
  for(let j=0;j<40;j++){
   const u=tau*j/40,q=.5+.5*cos(5*u),r=scale*R*(.342+.657*q*q)*(1+.093*cos(3*u))
   const w=u+a+.13*scale*sin(2*u+.7*a)
   const X=x+cos(w)*r,Z=z+sin(w)*r
   row.push(b.pt(X,floor77(X,Z)+R*h*(.89+.34*q),Z,c,.75+.57*q))
  }
  if(prev.length)b.band(prev,row)
  else for(let j=0;j<40;j++)b.idx.push(center,row[(j+1)%40],row[j])
  prev=row
 }
}
function valve(b,x,z,R,a,peach){
 let prev
 const c=peach?0xde875f:0xe8d5b2
 for(const [r,h,tint] of [[.031,-.131,.54],[.33,.186,.88],[.68,.249,.94],[.94,.119,1.124],[1,.076,1.21],[.99,-.071,.66]]){
  const row=[]
  for(let j=0;j<=16;j++){
   const v=(j-8)/8,angle=a+v*1.108,rib=j%2?1:.86
   const edge=R*r*(.994-.16*v*v)*(1+.19*(rib-1))
   const u=x+cos(angle)*edge,w=z+sin(angle)*edge
   row.push(b.pt(u,floor77(u,w)+R*h*(1-.8*v*v)*rib,w,r===1?0xffe5b9:c,tint*rib))
  }
  if(prev)b.band(prev,row,false)
  prev=row
 }
}
// Flexible ribbons have a curved midrib, folded edges, and no root offset.
function sedge(leaves,x,z,H,rnd){
 const {b,flex}=leaves
 for(let i=0;i<6;i++){
  const a=i*2.39+rnd()*.36,ca=cos(a),sa=sin(a),h=H*(.71+.36*rnd()),spread=.21+.36*rnd()
  const c=i%3===0?0x8faa55:i%3===1?0x418b67:0x447d70
  let prev
  for(let j=0;j<=5;j++){
   const f=j/5,k=h*(.079+spread*f**1.39),w=(.16+.84*sin(.18+2.9*f))*.064*h
   const row=[]
   for(let side=-1;side<=1;side++){
    const u=x+ca*k-side*sa*w+.13*h*f*f,v=z+sa*k+side*ca*w+.062*h*sin(4*f+a)*f
    const y=floor77(x+ca*.079*h,z+sa*.079*h)+h*(f-.113-.19*f**4-.043*abs(side))
    row.push(b.pt(u,y,v,c,(.51+.75*f)*(side===0?1.16:.85)))
    flex.push(.117*h*f*f)
   }
   if(prev)b.band(prev,row,false)
   prev=row
  }
 }
}
export function lowReef77(b,leaves){
 const rnd=random(774301)
 // Small eddies under the gate and beside the turn into the rose gallery.
 const beds=[[3.29,-18.46,1.16],[-4.86,-15.68,.76],[7.21,-14.48,1.21],
  [-6.14,-21.98,1],[-5.62,-30.81,.93],[4.62,-28.42,.85],[4.09,-4.8,.71],
  [-6.91,7.47,1.14],[5.71,16,.71],[-4.88,29.69,.88],[4.47,44,.87]]
 for(const side of [-1,1])for(let i=0;i<11;i++)beds.push([side*(5.4+3.6*rnd()),-174+12.34*i+6*rnd(),.9+rnd()*.46])
 // Tight fans around the sheltered toes of the two nearest outcrops.
 // The narrow central strip stays free of all sediment relief.
 for(const [u,v,side] of [[8.88,-14.87,1],[-8.24,-19.3,-1],[9.34,-9.51,1],[-9.42,-29.79,-1],[8.9,-35.19,1],[8.5,8.22,1],[-9.16,18.71,-1]]){
  for(let j=0;j<8;j++){
   const t=j*.61,a=t+1.12*rnd(),x=u+side*(.73*cos(a)+.36*rnd()),z=v+1.46*sin(a)
   sedge(leaves,x,z,.42+.85*rnd(),rnd)
  }
 }
 for(const [x,z,s] of beds){
  const handed=x>0?1:-1
  if(s===1.16||abs(z)<32&&rnd()<.37||rnd()<.19)star(b,x,z,.293*s+.074,rnd()*tau)
  for(let i=0;i<2;i++){
   const u=x+handed*(.38+i*.71+rnd()*.52)*s,v=z+(rnd()-.47)*2.28
   valve(b,u,v,(.209+rnd()*.127)*s,rnd()*tau,i===0)
   sedge(leaves,u+.42*handed,v+.44+i*.57,(.33+rnd()*.323)*s,rnd)
  }
  for(let i=0;i<7;i++){
   const u=x+handed*(-.07+rnd()*2.63)*s,v=z+(rnd()-.5)*3.22*s
   const w=(.044+.178*rnd()**2)*s
   b.ell(u,floor77(u,v)-w*.129,v,w,.52*w,.71*w,i%4===0?0xbfa980:i%3===1?0x628a7f:0x415e62,5,3,rnd()*PI,.131)
  }
 }
}
