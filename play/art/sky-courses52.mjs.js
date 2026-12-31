// Cross-section coordinates are those of the built parapets. Stations advance
// along the same incline the walker uses, including the turns at the landings.
import * as T from '../vendor/three.module.min.js'
import {random,tau} from '../sculpt.mjs.js'
import {skyBase} from '../atlas.mjs.js'
const {sin,cos,hypot,abs,max,min,atan2,PI,floor}=Math
const mix=(x,y,u)=>x+(y-x)*u

// A slightly cupped corolla with an open centre. All the old roses and the
// new climbing roses share this single draw, including their stems.
export function corolla(g,root,p,color,r=.096,spin=0){
 g.beam(root,p,r*.093,0x496331,3,r*.058,false)
 const [x,y,z]=p,d=.28+.22*sin(spin*2.2)
 const bud=g.pt(x,y,z,0xe3a13d,1.07)
 const ring=[],rim=[]
 for(let j=0;j<5;j++){
  const u=j*tau/5
  const petal=(a,s,h,c,f)=>g.pt(x+s*r*sin(a+spin),y+r*(h+d*s*cos(a)),z+s*r*cos(a+spin),c,f)
  ring.push(petal(u-.54,.245,.105,0xffcf6a,1.13))
  rim.push(petal(u-.54,.57,.17,color,.83),petal(u-.31,.981,.34,color,1.08),petal(u+.31,.94,.359,color,1.18))
 }
 for(let j=0;j<5;j++){
  const a=ring[j],b=ring[(j+1)%5],k=j*3
  g.idx.push(bud,b,a,a,rim[k+1],rim[k],a,rim[k+2],rim[k+1],a,b,rim[k+2],b,rim[(k+3)%15],rim[k+2])
 }
}

const cutStone=[0xc8bc9b,0xb4a481,0xdacba6,0xe3d2ac,0xbdae8c]
const foliage=[0x40652e,0x8a9c36,0x36552a,0x5e842d,0x739339]
const flowerTones=[0xe28e83,0xffefcb,0xf3c3a4,0xffeddf,0xd57874]
export function roadside(city,stone,trim,flowers,hedge,ivy){
 const r=random(722042),pick=a=>a[floor(r()*a.length)]
 const leaf=(q,p,w,h,d,c=pick(foliage),yaw=r()*tau,pitch=0,roll=0)=>q.push([p[0],p[1]+skyBase,p[2],w,h,d,c,yaw,pitch,roll])
 function makeRail(id,side){
  const path=city.roads.find(o=>o.id===id).path
  const rail=new Map()
  for(const {a,b,id:road,i,s} of city.anchors52.parapets){
   if(id!==road||s!==side)continue
   const x=b[0]-a[0],z=b[2]-a[2],D=hypot(x,z),angle=atan2(x,z)
   const dx=(a[0]-path[i][0])/3.62,dz=(a[2]-path[i][2])/3.62
   const ex=(b[0]-path[i+1][0])/3.62,ez=(b[2]-path[i+1][2])/3.62
   const pos=(u,h,d)=>[a[0]+x*u+d*mix(dx,ex,u),mix(a[1],b[1],u)+h,a[2]+z*u+d*mix(dz,ez,u)]
   rail.set(i,{pos,D,angle})
  }
  return rail
 }
 // Each pier grows from a corbel bonded to the 1.58m deep road slab.
 // The cap heights step with the rise. Nothing reaches across the road.
 function footing({pos,angle},u,w=.95){
  const beam=(a,b,m,c,k)=>stone.beam(pos(u,...a),pos(u,...b),m,c,7,k)
  beam([-1.26,.051],[-.28,.88],.306,0x887658,w*.52)
  stone.box(...pos(u,-.212,.62),1.489,.345,w*1.07,0xab9877,angle)
  stone.box(...pos(u,-.027,.703),1.572,.171,w*1.16,0xd5c39e,angle)
 }
 function arcade(rail,stations,height,dye){
  const pts=stations.map(i=>rail.get(i)),tops=pts.map(({pos})=>pos(0,0,.88))
  const springs=tops.slice(1).map((p,i)=>max(p[1],tops[i][1])+height)
  for(let j=0;j<pts.length;j++){
   const {pos}=pts[j],base=tops[j][1],y1=springs[max(0,j-1)]-base,y2=springs[min(j,springs.length-1)]-base
   const h=max(y1,y2),lo=min(y1,y2)
   footing(pts[j],0)
   const pier=(a,b,r1,r2,c,k=8)=>stone.beam(pos(0,a,.88),pos(0,b,.88),r1,c,k,r2)
   pier(.047,.52,.528,.445,0x918260)
   pier(.51,.735,.47,.386,0xe5d5ad)
   pier(.732,h-.22,.341,.296,pick(cutStone))
   for(const y of h-lo<.21?[h]:[lo,h]){
    // The diagonals of the springing blocks extend farther than half a span
    // in depth. Seat all four corners, including the projecting copper edge.
    pier(y-.251,y-.104,.367,.616,0xb4a182)
    pier(y-.105,y+.038,.681,.681,0xe6d4ab)
   }
   if(j===0||j===pts.length-1){
    trim.beam(pos(0,h+.019,.88),pos(0,h+.192,.88),.426,dye,8,.306)
   }
  }
  for(let j=0;j<springs.length;j++){
   const a=tops[j],b=tops[j+1],d=hypot(a[0]-b[0],a[2]-b[2]),E=(b[0]-a[0])/d,F=(b[2]-a[2])/d
   const rise=min(d*.445,3.48),A=d*.5-.349,y=springs[j]
   const pt=(u,t,v)=>[a[0]+E*(d*.5-(A+t)*cos(u))+F*v,y+(rise+t)*sin(u),a[2]+F*(d*.5-(A+t)*cos(u))-E*v]
   const n=d>7?15:11
   for(let k=0;k<n;k++){
    const c=pick(cutStone),key=k===(n-1)/2,lo=k*PI/n,up=(k+1)*PI/n,top=key?.91:.765+.036*r(),depth=key?.452:.356
    const ring=(v)=>[pt(lo,key?-.173:0,v),pt(lo,top,v),pt(up,top,v),pt(up,key?-.173:0,v)]
    const q=ring(-depth),w=ring(depth)
    stone.quad(...q,c);stone.quad(w[3],w[2],w[1],w[0],c)
    stone.quad(q[0],q[3],w[3],w[0],c,.734);stone.quad(q[1],q[2],w[2],w[1],c,1.036)
    if(key||k===0||k===n-1){
     for(const m of [0,2])stone.quad(q[m],w[m],w[m+1],q[m+1],0x91826a)
    }
    // Each adjacent segment uses the very same mitre plane. Round rods
    // used to leave daylight at the facets and the foot of the archivolt.
    if(!key){
     const edge=(u,v,h)=>pt(u,h?.884:.741,v*.138)
     for(const v of [-1,1])trim.quad(edge(lo,v,0),edge(up,v,0),edge(up,v,1),edge(lo,v,1),dye)
     trim.quad(edge(lo,-1,1),edge(up,-1,1),edge(up,1,1),edge(lo,1,1),dye,1.18)
    }
   }
   // The vines take root in the crown and trail on alternating shoulders.
   const end=r()<.5
   for(let k=0;k<7;k++){
    const u=(end?.62:.12)+k*.059,a=PI*u
    leaf(hedge,pt(a,.677,.11),.56,.481+r()*.41,.564)
    if(k%2===0){
     const tip=pt(a,.671,.3),h=.9+r()*1.8
     for(let l=0;l<5;l++){
      const t=l/4,w=.578-.302*t
      leaf(ivy,[tip[0]+E*sin(t*3.2)*.131,tip[1]-t*h,tip[2]+F*sin(t*3.2)*.131],w,w*1.76,w)
     }
    }
   }
  }
 }
 function spindle(seg,u,h){
  const {pos}=seg
  footing(seg,u,1.149)
  stone.beam(pos(u,.04,.878),pos(u,.949,.878),.497,0x88775d,8,.648)
  stone.beam(pos(u,.898,.878),pos(u,1.103,.878),.696,0xcebea3,8,.693)
  trim.beam(pos(u,1.102,.878),pos(u,1.138,.878),.614,0x594930,8)
  trim.beam(pos(u,1.107,.878),pos(u,1.27+.77*h,.877),.121,0x62503c,6,.031)
  for(let j=0;j<9;j++){
   const t=j/8,w=(.792+.12*r())*(1-.747*t*t),H=h*(.29-.147*t)
   const branch=pos(u+.084*sin(11*t)/seg.D,1.113+h*(.158+.771*t),.971+.123*cos(7*t))
   leaf(hedge,branch,w,H,w,j<4?0x21432d:j<7?0x3f6334:0x587837)
  }
 }
 function trailing({pos,D,angle},u,c,size){
  const N=4+floor(size*3)
  for(let j=0;j<N;j++){
   const v=u+size*(j/(N-1)-.5)/D
   const y=1.051+sin(PI*j/N)*.21+r()*.154
   const root=pos(v,.92,.072),p=pos(v,y,.019)
   flowers.beam(root,p,.037,0x534728,3,.026,false)
   leaf(ivy,pos(v,y-.171,.019),.39,.398,.424,pick(foliage),angle)
   if(j%5===1){
    const len=.36+r()*.482
    for(let k=0;k<4;k++){
     const w=.296-k*.034
     leaf(ivy,pos(v-.064*k/D,y-.216-k*len*.333,-.139-.042*sin(k*.46)),w,w*1.68,w)
    }
   }
   for(let m=0;m<1+(j%3===0);m++){
    const top=pos(v+(.23*r()-.13)/D,y+.136+r()*.164,-.048-.204*r())
    corolla(flowers,p,top,c,.072+r()*.055,r()*tau)
   }
  }
 }
 const dawnL=makeRail('dawn',-1),dawnR=makeRail('dawn',1),upperL=makeRail('sky',-1),upperR=makeRail('sky',1)
 // Staggered open views: morning's rust copper, then green patina towards
 // the gate market. The higher garden is read through cypress silhouettes.
 arcade(dawnR,[20,22,24],2.62,0x99724c)
 arcade(dawnL,[52,54,56,58],2.87,0x547769)
 arcade(dawnR,[73,75,77],2.54,0x916748)
 arcade(dawnR,[97,98,99,100],2.92,0x417265)
 arcade(upperL,[23,24,25],2.49,0x507763)
 arcade(upperR,[50,51,52,53],2.94,0x65795d)
 arcade(upperL,[90,91,92,93,94],2.73,0x3b715d)
 for(const [edge,indices] of [[dawnL,[15,48,86,98]],[dawnR,[32,59,92]],[upperL,[15,43,83,88]],[upperR,[32,69,72,86,92,96]]]){
  for(const i of indices)spindle(edge.get(i),.52,3.41+2.31*r())
 }
 for(const edge of [dawnL,dawnR,upperL,upperR]){
  const phase=r()*tau
  for(const [i,seg] of edge){
   if(i<9||i>100||sin(i*.418+phase)+.73*sin(.92*i+phase)<.79 && ![49,96,88].includes(i))continue
   trailing(seg,.367+.264*r(),pick(flowerTones),min(seg.D*.643,1.22+1.431*r()))
  }
 }
}

// Extend only the actual ramp material. Keep the original weathering,
// lighting, UVs and triangles. No new texture reads. Each stone in the
// parapet follows the chainage of the real cross-section, even on a bend.
export function inclineCourses(city){
 const mesh=city.group.children.find(o=>o.name.startsWith('24 ·')&&o.geometry?.attributes.path52)
 if(!mesh||mesh.material.customProgramCacheKey()!=='sky-ashlar52-path')return
 const {geometry:g,material:m}=mesh,{position:p,path52:q}=g.attributes
 const cut=new Int16Array(2*p.count)
 // Only corners on the two wall faces and their coping are marked.
 // Posts, the retaining slab and the old inlaid bands keep their own UVs.
 let i=0
 while(i<p.count){
  if(q.getZ(i)<=0){i++;continue}
  let end=i+4
  while(end<p.count&&q.getZ(end)===0)end++
  for(const a of [i,i+1]){
   const b=i+3-(a-i)
   const x=(p.getX(a)+p.getX(b))*.5,z=(p.getZ(a)+p.getZ(b))*.5
   const nx=(x-p.getX(a))/q.getZ(a),nz=(z-p.getZ(a))/q.getZ(a)
   for(let j=i+4;j<end;j++){
    const h=p.getY(j)-p.getY(a)
    if(h<-.003||h>.964)continue
    const dx=p.getX(j)-x,dz=p.getZ(j)-z
    const depth=abs(abs(dx*nx+dz*nz)-3.62)
    if(abs(dx*nz-dz*nx)>.003||min(abs(depth-.136),abs(depth-.197))>.003)continue
    cut[2*j]=Math.round(q.getY(a)*50)
    cut[2*j+1]=1000+Math.round(h*1000)
   }
  }
  i=end
 }
 g.setAttribute('cut52',new T.BufferAttribute(cut,2))
 const inherited=m.onBeforeCompile
 m.customProgramCacheKey=()=>'sky-ashlar52-path-courses'
 m.onBeforeCompile=function(s,gl){
  inherited.call(this,s,gl)
  const start='#include <begin_vertex>',mark='vec3 dx52=dFdx(-vViewPosition)'
  s.vertexShader='attribute vec2 cut52;varying vec2 wall52;\n'+s.vertexShader.replace(start,start+'\nwall52=cut52*vec2(.02,.001);')
  // Estimate pixel width on continuous chainage, not the half-brick
  // stagger. Differentiating the row offset made tiny dotted cross-lines.
  s.fragmentShader=s.fragmentShader
   .replace('vec2 pix52=fwidth(stoneST);','vec2 pix52=fwidth(slope52.xy)*vec2(.878,1.224);')
   .replace('float break52=(1.-smoothstep(.0,spall52,groove52))*read52;',`
    float kerf52=clamp(.53*max(pix52.x,pix52.y),.004,.168);
    float break52=(1.-smoothstep(spall52*.43-kerf52,spall52*.85+kerf52,groove52))*read52;
   `)
  s.fragmentShader='varying vec2 wall52;\n'+s.fragmentShader.replace(mark,`
    // A margin under the weathered coping, the narrow open rain joint
    // and pale blocks worn through by the feet of the passers-by.
    float bed52=1.-smoothstep(.27,1.34,sideline+.31*(grain52.b-.51));
    float drip52=abs(sideline-.689);
    float lip52=smoothstep(.024,.043,drip52)*(1.-smoothstep(.051,.066,drip52));
    float rain52=(1.-smoothstep(.008,.039,drip52));
    float bevel52=1.-smoothstep(.009-kerf52,.041+kerf52,groove52-.008*(quartz.r-.4));
    vec3 slab52=base52*(.814+.328*coarse.b+.21*(coin52.g-.49)*read52);
    slab52*=1.-.51*bevel52*read52;
    float watch52=(1.-smoothstep(.94,2.52,abs(slope52.x)+.63*(coarse.b-.5)));
    vec3 worn52=mix(diffuseColor.rgb,slab52,.18+.31*watch52);
    worn52=mix(worn52,oxide*.617,bed52*bloom*.58);
    diffuseColor.rgb=mix(diffuseColor.rgb,worn52*(1.-.369*bed52+read52*(.312*lip52-.449*rain52-.284*bevel52)),sample52);
    relief52.x+=sample52*read52*sign(sideline-.689)*.263*lip52;
    float courseH52=wall52.y-1.;
    float row52=courseH52*3.75;
    vec2 ash52=vec2(wall52.x*.994+.407*mod(floor(row52),2.),row52);
    vec2 gap52=abs(fract(ash52+.5)-.5)*vec2(1.,.267);
    float rock52=min(gap52.x,max(gap52.y,step(.813,courseH52)));
    float inside52=step(.91,wall52.y);
    float fine52=inside52*(1.-smoothstep(.071,.339,cell52));
    float faceJoin52=1.-smoothstep(.003,.019+.009*grain52.b,rock52);
    float rag52=1.-smoothstep(.009,.036,rock52);
    float violet52=fract(dot(floor(ash52),vec2(.31771,.2321)));
    float skirt52=1.-smoothstep(.016,.26,courseH52+.153*(wet52-.47));
    float cornice52=1.-smoothstep(.7,.803,courseH52);
    vec3 facing52=mix(diffuseColor.rgb,oxide*.65,.24*skirt52*bloom);
    float baked52=.87+.13*cornice52-.29*skirt52-.193*(1.-smoothstep(.002,.095,abs(courseH52-.8)));
    facing52*=baked52*(1.+(.28*violet52-.116-.653*faceJoin52+.181*(rag52-faceJoin52))*fine52);
    diffuseColor.rgb=mix(diffuseColor.rgb,facing52,inside52);
    relief52+=fine52*rag52*vec2(.28,-.23);
    `+mark)
 }
}
