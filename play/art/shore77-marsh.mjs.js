// Local, batched timber and fittings for the two ends of the marsh crossing.
import {charts47} from './weathering.mjs.js'
const {sin,cos,PI,hypot,min,max}=Math
const dark=0x48332b,oak=0x8b613d,paint=0xe0cfab,ink=0x283d40,verd=0x3d695d,brass=0xb48648
export function dockWood77(base){
 const m=base.clone()
 m.customProgramCacheKey=()=>'shore77-dock'
 m.onBeforeCompile=s=>{
  const {grain}=charts47()
  if(!grain)return base.onBeforeCompile(s)
  s.uniforms.boards77={value:grain}
  s.vertexShader='varying vec3 timber77;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   timber77=position;`)
  s.fragmentShader='varying vec3 timber77; uniform sampler2D boards77;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 p77=timber77;
   vec3 n77=abs(normalize(cross(dFdx(p77),dFdy(p77))));
   bool flat77=n77.y>.67;
   bool land77=p77.x< -90.27||(p77.z>23.96&&p77.z<29.977&&abs(p77.x+57.36)<1.529);
   float walk77=land77?p77.z:p77.x;
   float run77=land77?p77.x:p77.z;
   float board77=land77?(p77.x< -90.27?(p77.z+13.1)*3.274087:(p77.z-24.)*3.177257):
    (p77.z>29.95?(p77.x+66.4)*3.166667:(p77.x+90.3)*3.238866);
   float j77=fract(floor(board77)*.7548777);
   vec2 uv77=flat77?vec2(.263*walk77+j77,.126*run77-.542*j77):vec2((p77.x+.87*p77.z)*.323,p77.y*.13);
   vec4 ripple77=texture2D(boards77,uv77*.407);
   uv77.x+=.031*(ripple77.b-.49);
   vec4 gr77=texture2D(boards77,uv77);
   vec4 line77=texture2D(boards77,uv77*vec2(2.71,1.39)+.219);
   float fibre77=.76*(gr77.b-.515)+.31*(line77.b-.51)+.24*(ripple77.b-.5);
   float stain77=smoothstep(.68,1.04,gr77.a+.32*ripple77.a);
   float salt77=1.-smoothstep(.634,1.546,p77.y+.21*(ripple77.b-.45));
   float paint77=smoothstep(.02,.163,diffuseColor.r-diffuseColor.b);
   vec3 worn77=mix(vec3(.83,.885,1.),vec3(.914,1.085,1.24),stain77);
   worn77=mix(worn77,vec3(.483,.588,.63),salt77);
   diffuseColor.rgb*=mix(vec3(1.),worn77,paint77)*clamp(.946+(.37+.59*paint77)*fibre77,.51,1.38);
   vec3 a77=flat77?(land77?vec3(0.,0.,1.):vec3(1.,0.,0.)):vec3(.76,0.,.65);
   vec3 t77=mat3(viewMatrix)*a77;
   float gouge77=(gr77.r-.5)*.67+(line77.r-.5)*.34;
   normal=normalize(normal+(t77-dot(t77,normal)*normal)*gouge77);
  `)
 }
 return m
}
export function closePlank77(b,p,i,k,w){
 // Return the ends of each board below the tread. No walk-plane offset.
 for(const f of [i,k]){
  const s=f===i?-w:w
  b.quad(p(f,-s),p(f,s),p(f,s,-.203),p(f,-s,-.203),dark)
 }
 b.quad(p(i,-w,-.203),p(k,-w,-.203),p(k,w,-.203),p(i,w,-.203),dark)
}
export function settle77(b,p,j,w){
 const h=-.243
 b.beam(p(j,-w+.04,h),p(j,w-.04,h),.149,dark,4)
}
// A copper cap, retaining wires and a wall bracket replace the unsupported
// light globes. The existing emissive core is still the only light surface.
export function lamp77(b,x,y,z,w,h,back){
 const step=2*PI/6
 const q=(i,r,h0)=>[x+r*cos(i*step),y+h0,z+r*sin(i*step)]
 b.beam([x,y+h*.78,z],[x,y+h*1.22,z],w*1.31,verd,8,w*.413)
 b.beam([x,y-h*1.041,z],[x,y-h*.806,z],w*.53,ink,8,w*1.11)
 for(let i=0;i<6;i++)b.beam(q(i,w*1.03,-h*.87),q(i,w*1.08,h*.846),.013,ink,4,.013,false)
 const p=[x,y+h*1.18,z],u=[x,y+h*1.36,z]
 b.beam(p,u,.037,brass,6)
 b.beam(u,[x,y+h*1.36,back],.036,ink,5)
}
export function shed77(b,t,x,z){
 // Post-and-beam shed. Load from each end truss returns to the six
 // existing side frames. The boatway, oar sweep and boarding stay open.
 const ridge=8.31,eave=5.02
 for(const s of [-1,1]){
  const u=x+s*6.32,v=z+s*7.31
  const face=(k,off)=>[x+s*6.32*k,ridge+(eave-ridge)*k-.122,z+off]
  b.quad(face(0,-7.89),face(1,-7.89),face(1,7.89),face(0,7.89),0x35494b)
  for(let j=0;j<5;j++){
   const a=z-7.25+2.9*j
   b.beam([u,2.672,a],[u,2.672,a+2.9],.147,dark,4)
   b.beam([u,4.242,a],[u,4.976,a+.774],.128,oak,4)
  }
  for(const sign of [-1,1]){
   const U=x+sign*6.32,V=v+.516*s
   b.beam([U,5.006,V],[x,8.254,V],.169,paint,4)
   b.beam([U,3.454,v],[U-sign*1.76,5.014,v],.142,oak,4)
   b.beam([x,5.012,v],[x+sign*3.5,6.356,v],.137,paint,4)
   t.box(U-sign*.193,5.024,v+.148*s,.591,.324,.049,ink)
   for(const m of [-1,1])t.beam([U-sign*.193+.17*m,5.024,v+.164*s],[U-sign*.193+.17*m,5.024,v+.197*s],.041,brass,6)
  }
  t.box(x,5.091,v+.147*s,.474,.481,.052,ink)
  t.box(x,5.383,v+.153*s,.163,.689,.055,ink)
  const deck=x+s*2.69
  // Sole and crossheads sit on the original piles, directly below the
  // cradle rails. Knee braces keep the long platform from rolling.
  for(const side of [-1,1]){
   const h=deck+1.342*side
   b.box(h,.884,z,.218,.188,15.804,dark)
   b.box(h,1.326,z,.101,.104,15.811,oak)
   for(let j=0;j<5;j++){
    const a=z-7.53+j*3.41
    if(side>0)b.box(deck,.787,a,3.336,.193,.208,oak)
    b.beam([deck,.19,a],[h,.797,a],.117,dark,4)
   }
   for(const v0 of [-2.08,2.08]){
    const q=deck+side*.916
    t.box(q,1.391,z+v0,.151,.126,.307,dark)
    t.box(q,1.446,z+v0,.154,.032,.312,brass)
   }
  }
  lamp77(t,x+s*4.729,4.617,z+7.331,.194,.237,z+7.32)
 }
}
export function porch77(b,t){
 // Wide veranda: jointed lintel, brackets, roof boards and gutter outlets.
 const x=-94,z=-13.2,y=3.65
 b.box(x,y+2.924,z,28.877,.228,.305,verd)
 for(let j=-4;j<=4;j++){
  const X=x+3.5825*j
  if(!j)continue
  for(const side of [-1,1]){
   if(Math.abs(j+side)>4)continue
   b.beam([X,y+2.074,z],[X+side*.816,y+2.871,z],.091,paint,4)
   b.beam([X,y+2.333,z],[X+side*.57,y+2.879,z],.046,verd,4)
  }
  b.beam([X,y+2.371,z],[X,y+3.228,z-1.27],.086,paint,4)
  b.box(X,y+2.083,z,.275,.093,.277,verd)
 }
 for(let i=0;i<=24;i++){
  const u=x+28.58*(i/24-.5)
  b.beam([u,y+3.498,-16.945],[u,y+3.012,-12.666],.103,i%3?0xb79e79:dark,4)
 }
 for(let j=0;j<11;j++){
  const Z=-16.91+.399*j
  b.box(x,y+3.526-.0463*j,Z,28.621,.089,.401,j%3?0xbba884:0xbaa17d)
 }
 t.beam([x-14.632,y+3.051,-12.527],[x+14.632,y+3.051,-12.527],.098,verd,8)
 for(const sign of [-1,1]){
  const u=x+14.328*sign
  t.beam([u,y+3.051,-12.527],[u,y+2.751,-12.972],.078,verd,7)
  t.beam([u,y+2.751,-12.972],[u,y-.46,-12.972],.078,verd,7)
  for(const h of [.213,1.988,2.723])t.beam([u,y+h,-12.972],[u,y+h+.055,-12.972],.091,brass,7)
  lamp77(t,x+sign*1.926,y+2.26,-16.412,.174,.264,-16.975)
 }
}
// Taper a folded blade from its actual joint on the leaning stem.
export function blade77(b,foot,top,a,t,c){
 const f=min(.93,max(.17,t)),u=top.map((v,i)=>foot[i]+f*(v-foot[i]))
 const C=cos(a),S=sin(a)
 const p=(d,y,w,k)=>b.pt(u[0]+C*d-S*w,u[1]+y,u[2]+S*d+C*w,c,k)
 const base=p(0,0,0,.65),l=p(.172,.181,-.044,.83),r=p(.184,.173,.038,1.07)
 const h=p(.326,.213,.014,1.1),v=p(.506,.13,-.029,1.22)
 b.idx.push(base,l,r,r,l,h,h,r,v)
}
export function blossom77(b,x,y,z,i,side,k){
 const line=[x,y+.047,z]
 b.beam([x,6.655,-12.655],line,.019,0x574839,4,.014,false)
 // Leaves drape over two sides of the runner; the pendulous racemes
 // share the same knots, opening from the top.
 for(let j=0;j<8;j++){
  const a=i*2.391+j*2.118,C=cos(a),S=sin(a),len=.21+.106*cos(j*1.83+i*.97)
  const p=(d,w,h,f)=>b.pt(x+d*C-w*S,y+.046+h,z+d*S+w*C,k,f)
  const root=p(0,0,0,.633),u=p(len*.44,.08,.041,1.072),v=p(len*.56,-.078,.027,.914)
  const end=p(len,0,-.131*cos(.847*i+j)-.065,1.234)
  b.idx.push(root,u,v,u,end,v)
 }
 if(i%2===0)return
 const h=.351+.212*(.51+.49*cos(i*1.176))
 b.beam(line,[x+side*.038,y-h-.052,z+.048],.013,0x66654a,4,.006,false)
 for(let j=0;j<19;j++){
  const a=j*2.396,t=j/19,C=cos(a),S=sin(a)
  const d=.136*(1-.73*t),tint=[0xd2bde1,0xc19dcc,0x9b81b4,0xaf84bc,0x8c74a9][(i+j)%5]
  const p=(u,v,w,k)=>b.pt(x+side*t*.038+d*(C*u-S*v),y+.023-t*h+d*w,z+.048*t+d*(S*u+C*v),tint,k)
  const q=p(0,0,0,.82),L=p(.611,-.4,-.292,.935),R=p(.62,.397,-.31,1.29)
  const U=p(1,.21,-.67,1.07),V=p(.858,-.22,-.71,.812)
  b.idx.push(q,L,R,L,R,U,L,U,V)
 }
}
// A folded copper cap stays inside the existing 147 mm collision radius
// and 60 mm crown allowance. Keep the flat top separate from the rim so
// the triangulated fan across the old plug no longer rounds its normals.
function crown97(b,x,h,z,r){
 const ring=(radius,y,c)=>Array.from({length:8},(_,j)=>{
  const a=PI*j/4
  return b.pt(x+radius*cos(a),h+y,z+radius*sin(a),c)
 })
 let row=ring(r*1.164,-.061,ink)
 for(const [w,y,c] of [[1.164,-.048,brass],[1.172,-.042,0xc69b54],[1.172,.017,0x37525a],[1.156,.029,0x476565],[1.04,.041,0x52726b]]){
  const next=ring(w*r,y,c)
  b.band(row,next);row=next
 }
 const rim=ring(1.04*r,.041,0x405e60),centre=b.pt(x,h+.045,z,0x4b6969)
 for(let j=0;j<8;j++)b.idx.push(centre,rim[(j+1)%8],rim[j])
 for(const sign of [-1,1]){
  const u=x+sign*.071
  b.beam([u,h+.042,z],[u,h+.051,z],.014,brass,6,.011)
 }
}
export function wrap77(b,x,h,z,r){
 crown97(b,x,h,z,r)
 // The shaft is tapered and octagonal. Bend the lashing around the
 // corners, pressing the inner face into the oak by less than 2 mm.
 const pitch=.041,step=PI/8,apothem=.963*r*cos(step)
 let last
 for(let j=0;j<=48;j++){
  const a=step*(j+1),u=cos(a),v=sin(a),row=[]
  const seat=apothem/(j%2?cos(step):1.)
  for(let i=0;i<6;i++){
   const q=i*PI/3,d=seat+.0165+.0175*cos(q)
   const light=.79+.19*sin(q)+.09*cos(q)+.052*cos(j*2.36+q)
   row.push(b.pt(x+d*u,h-.469+pitch*j/16+.021*sin(q),z+d*v,0xc69a5f,light))
  }
  if(last)b.band(row,last)
  last=row
 }
 // Return both ends over the same face. The keeper traps them on the
 // outside of all three turns, clear of the white metal sleeve above.
 const tie=(d,y)=>[x+d*cos(step),h+y,z+d*sin(step)]
 const heel=tie(apothem+.031,-.469),neck=tie(apothem+.031,-.346)
 b.beam(heel,neck,.012,0x896139,6,.012,false)
 for(const y of [-.469,-.346])b.beam(tie(apothem+.012,y),tie(apothem+.031,y),.017,0x966633,6,.013)
}
export function line77(b,A,B,c){
 const dx=B[0]-A[0],dz=B[2]-A[2],L=hypot(dx,dz)
 if(L<.34)return
 const P=t=>[A[0]+t*dx,A[1]+(B[1]-A[1])*t-.168*sin(t*PI)-.141,A[2]+t*dz]
 // Shallow catenary between sockets. Use the local pitch to keep the
 // cross section perpendicular even on the sloping manor gangway.
 let last
 for(let j=0;j<=16;j++){
  const t=(.15+(L-.30)*j/16)/L,p=P(t),row=[]
  const rise=B[1]-A[1]-.168*PI*cos(t*PI),span=hypot(L,rise)
  for(let k=0;k<6;k++){
   const q=k*PI/3,u=.024*cos(q),v=.024*sin(q),offset=v*rise/span
   row.push(b.pt(p[0]+(u*dz-offset*dx)/L,p[1]+v*L/span,p[2]-(u*dx+offset*dz)/L,c,
    .81+.154*sin(q)+.057*cos(q*2-j*2.31)))
  }
  if(last)b.band(row,last)
  last=row
 }
 for(const sign of [-1,1]){
  const Q=d=>P(sign<0?d/L:1.-d/L)
  b.beam(Q(.096),Q(.138),.048,ink,8,.043,false)
  b.beam(Q(.137),Q(.16),.045,brass,8,.031,false)
  b.beam(Q(.16),Q(.166),.031,ink,8,.023,false)
 }
}
