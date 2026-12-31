import {daylight} from '../almanac.mjs.js'
import {tideWeight} from './basins.mjs.js'
import {marsh} from '../watershed.mjs.js'
const {min,max,sin,cos,PI,hypot}=Math
// A hand-cut, water-worn stone. The bevel follows the very same ground
// as the soles at every corner. Retain generous gaps for the clay joints.
export function flag52(b,at,x,z,w,d,a,col,r,lift=.034,worn=false){
 const c=cos(a),s=sin(a),base=[],shoulder=[],rim=[]
 for(const [u,v] of [[-.91,-.623],[-.687,-.986],[.671,-1],[1,-.692],[.977,.691],[.72,.963],[-.673,.946],[-.99,.703]]){
  const K=worn?.791+.209*r():.914+.086*r(),dx=(u*w*c+v*d*s)*K,dz=(v*d*c-u*w*s)*K
  const Y=at(x+dx,z+dz)
  base.push(b.pt(x+dx,Y-.083,z+dz,col,.462))
  shoulder.push(b.pt(x+dx,Y+.329*lift,z+dz,col,.698))
  const bevel=worn?.71+.22*K:.88
  rim.push(b.pt(x+bevel*dx,at(x+bevel*dx,z+bevel*dz)+lift,z+bevel*dz,col,.84+.243*r()))
 }
 b.band(base,shoulder);b.band(shoulder,rim)
 const top=b.pt(x,at(x,z)+lift+.011,z,col,1.024)
 // The upper face of a worn slab shares its normals with the bevel.
 // Wind it upwards. Leave distant shell and tower meshes unchanged.
 for(let j=0;j<8;j++)b.idx.push(top,rim[j],rim[(j+(worn?7:1))%8])
}

// Narrow discontinuous foam caught in stubble on the wet side only.
// A sparse set of tidal cells, with surfaces and interpolation identical
// to basins.flatOcean. Vertices outside the shallow band emit no fragments.
function lace(api){
 const {T,X,Z,parent,at,tracked,motion}=api
 const g=new T.BufferGeometry(),uv=[],indices=[],pos=[]
 const w=24
 for(let i=0;i<17;i++)for(let j=0;j<w;j++){
  const x=(j-22)*8,z=(i-4)*8
  pos.push(x,0,z);uv.push(tideWeight(X+x,Z+z),at(x,z))
 }
 const add=(a,b,c)=>{
  const A=uv[2*a+1],B=uv[2*b+1],C=uv[2*c+1]
  if(min(A,B,C)<1.02&&max(A,B,C)>-.36)indices.push(a,b,c)
 }
 for(let i=0;i<16;i++)for(let j=0;j<w-1;j++){
  const k=i*w+j
  add(k,k+w,k+1);add(k+w,k+1,k+w+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 const phase={value:new T.Vector3()}
 const mat=new T.ShaderMaterial({uniforms:{foam52:phase},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`uniform vec3 foam52;varying float wet52;varying vec3 locus;
 void main(){
  vec3 pos52=position;
  pos52.y=uv.x*foam52.y;
  wet52=pos52.y-uv.y;
  pos52.y+=.012;
  locus=(modelMatrix*vec4(pos52,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(locus,1.);
 }`,
 fragmentShader:`uniform vec3 foam52;varying float wet52;varying vec3 locus;
 void main(){
  if(wet52<.002||wet52>.298)discard;
  float t=foam52.x;
  float f=sin(.73*locus.x+.317*locus.z+t*1.241)+.73*cos(1.73*locus.z-.746*locus.x-t*.45);
  float ridge=wet52-.022*f-.048;
  float edge=1.-smoothstep(.009,.053,abs(ridge));
  float fine=sin(dot(locus.xz,vec2(20.97,-9.4))+.81*t)+.48*cos(16.17*locus.z+t*.52);
  float veil=1.-smoothstep(.033,.236,wet52);
  float alpha=.31*edge*(.67+.19*f)+.13*smoothstep(.221,1.09,fine+.34*f)*veil;
  alpha*=1.-smoothstep(108.,214.,distance(locus,cameraPosition));
  gl_FragColor=vec4(vec3(.681,.827,.792)*(.141+.859*foam52.z),alpha);
 }`})
 const sheen=new T.Mesh(g,mat)
 sheen.name='鹽花・退潮時的碎沫';sheen.renderOrder=4;parent.add(sheen)
 tracked(sheen,-83,1,21,293,false)
 motion.push((age,t)=>{phase.value.set(t,marsh.y,daylight.heat)})
}

// An open-bottomed chip only a few centimetres long. Use a fan on
// the surveyed surface rather than tessellating invisible undersides.
function chip(b,x,y,z,w,h,d,a,col){
 const c=cos(a),s=sin(a),row=[]
 const k=b.pt(x,y+h,z,col,1.133)
 for(let j=0;j<6;j++){
  const f=1.0472*j,u=w*cos(f),v=d*sin(f)
  row.push(b.pt(x+c*u+s*v,y-h*.714,z+c*v-s*u,col,.543+.211*sin(f+.71)))
 }
 for(let j=0;j<6;j++)b.idx.push(k,row[j],row[(j+1)%6])
}
function steps(api,r,garden){
 const {at,materials,layer}=api
 const eddy=layer(materials.stone,'潮路・蠣殼與退潮踏痕',-71,.483,13,188,false)
 // Footprints follow the dry diagonal rather than the straight chord
 // between berths. The highest tread is drowned when the water rises.
 for(let j=0;j<31;j++){
  const t=j/30,x=-57.19-27.751*t,z=24.13-25.79*t
  const u=.47*sin(6.1*t)+.17*sin(j*2.347)
  for(let k of [-1,1]){
   if(r()<.29)continue
   const a=(u+k*.51)*.7,b=(r()-.5)*.218
   const tint=[0xa39882,0x8f8976,0xaa9882,0x8c7e6b,0x857c6d][j%5]
   flag52(eddy,at,x+a+b,z-a+b,.24+r()*.229,.258+.253*r(),.827+r()*.324,tint,r,.017+r()*.036)
  }
  // Dark mussel drifts and broken pairs of shell valves sit below the
  // high water stain. Patches are kept clear of the travelling centre.
  for(let k=0;k<2;k++){
   const t=(k?1:-1)*(1.57+1.41*r()),u=x+t*.731,v=z-t*.682
   for(let i=0;i<6;i++){
    const X=u+r()*.527,Z=v+r()*.573,Y=at(X,Z),a=r()*PI
    const d=.023+.05*r()
    if(i===0)flag52(eddy,at,X,Z,.24,.179,a,0x635a4d,r,.028)
    chip(eddy,X,Y+.009,Z,d,.038,.059+r()*.038,a,i%3?0x4d4445:0xe3d2b2)
   }
  }
 }
 // Continue the same stone batch up the shore. The yard's timber and
 // physical rails keep their own draw distance and collision envelope.
 garden(api,eddy)
 eddy.finish()
}
function saltWrack(api,r){
 const {layer,materials,at}=api
 const wood=layer(materials.timber,'大潮線・斷蘆與漂木',-81,1,16,208,false)
 const clay=layer(materials.stone,'潮緣・碎礫和泥灘',-84,1,16,221,false)
 for(let j=0;j<3220;j++){
  const x=-153+r()*138,z=-31+r()*104,y=at(x,z)
  if(y<.975||y>1.371||x>-78&&x< -25&&z>23&&z<36||x> -60&&z<24||x< -85&&z>-17&&z<0&&x> -104)continue
  const a=Math.atan2(at(x+1,z)-at(x-1,z),at(x,z+1)-at(x,z-1))
  const c=cos(a),s=sin(a)
  for(let k=0;k<11;k++){
   const u=(r()-.5)*3.71,v=(r()-.5)*.63,X=x+u*c+v*s,Z=z-u*s+v*c,Y=at(X,Z)
   if(Y<.847||Y>1.667)continue
   if(k%4===0)flag52(clay,at,X,Z,.114+.267*r(),.079+.16*r(),a,0x766746,r,.027+.045*r())
   else{
    const w=.186+.817*r(),U=X+w*c+.161*r(),V=Z-w*s+.134*r()
    wood.beam([X,Y+.009,Z],[U,at(U,V)+.023,V],k===1?.036:.013,k===1?0x885f3c:0xa28d5f,4,.008)
   }
  }
 }
 wood.finish();clay.finish()
}

// A receding line of glacial gravel and scalloped moss fingers borders the
// belfry pool. Paving falls away into the same gravel at the outer approach.
function verge(api,r){
 const {layer,materials,at}=api
 const lips=layer(materials.stone,'塔前・石縫積苔與濕石渠',-22,305,7,126,false)
 const ivy=layer(materials.leaf,'集水池邊・鳶尾和鹿角蕨',-25,305,3,99,false)
 const grey=[0x6c6c61,0x717269,0x5d625c,0x948977,0x797664]
 for(let j=0;j<216;j++){
  const a=2.399*j,w=1.127+.214*sin(a*3.0)+.089*cos(a*7)+.147*r()
  const x=-24.37+6.66*cos(a)*w,z=5.267+3.028*sin(a)*w
  if(z>8.41&&x< -19.115)continue
  const h=at(x,z)
  if(j%3===1){
   for(let k=0;k<5;k++){
    const f=a+2.396*k,k0=.131+r()*.316,C=cos(f)*k0,S=sin(f)*k0
    const pt=(b,y,q)=>[x+C*b+S*q,h+y,z+S*b-C*q]
    const c=k%2?0x3e7038:0x6e903d
    ivy.quad(pt(0,-.019,.054),pt(.03,.03,-.11),pt(.54,k0*.631,-.116),pt(.529,k0*.688,.096),c)
    ivy.quad(pt(.529,k0*.688,.096),pt(.54,k0*.631,-.116),pt(1,k0*.591,0),pt(.911,k0*.68,.054),c)
   }
  }
  if(j%6===0&&z<5.65){
   const c=j%18?0x9288ba:0xe5d2ac
   const h0=h+.277+r()*.41
   ivy.beam([x,h-.022,z],[x+.071,h0,z+.034],.014,0x4a6934,4,.009)
   for(let j=0;j<6;j++){
    const C=.113*cos(j*1.047),S=.113*sin(j*1.047),k=j%2?-1:1
    ivy.quad([x+.071,h0,z+.034],[x+.071+.41*C-.43*S,h0+.043,z+.034+.413*S+.42*C],
     [x+.071+C,h0+k*.095,z+.034+S],[x+.071+.5*C+.34*S,h0+.061,z+.034+.5*S-.34*C],c)
   }
  }
  if(j%2)flag52(lips,at,x,z,.241+.291*r(),.121+.278*r(),a,grey[j%5],r,.068+.067*r())
 }
 // Foreground patches follow the stone ridge now. Keep the fine gravel
 // peripheral so it does not obscure the hand-set flags on the trail.
 for(let i=0;i<215;i++){
  const x=-31+r()*46,z=-15+r()*37
  const edge=hypot(x+24.37,(z-5.267)*1.927)
  if(edge<6.17||hypot(x,z)<5.81||z>7.341&&z<14.61&&x< -16)continue
  if(i%4===0)flag52(lips,at,x,z,.177+.29*r(),.114+.17*r(),-1.016+r()*.3,grey[i%5],r,.014+.021*r())
  for(let j=0;j<4;j++){
   const a=r()*PI,w=.024+.089*r(),u=x+.726*r(),v=z+.515*r()
   chip(lips,u,at(u,v),v,w,.018+.031*r(),w*.61,a,grey[j%5])
  }
 }
 lips.finish();ivy.finish()
}
export function shoreBanks(api,tide,r,garden){
 if(tide){lace(api);steps(api,r,garden);saltWrack(api,r)}
 else verge(api,r)
}

