// Original model sheet 17, with the beak seam, brow and toe web from 07.
// All dimensions are in metres. Geometry is shared between individuals.
import {batch} from '../sculpt.mjs.js'
import {soft,sweep} from './anatomy.mjs.js'
import {Vector3} from '../vendor/three.module.min.js'
const {sin,cos,PI,abs,max}=Math
const cream=0xf4f0e8,ink=0x202530,slate=0x646f81
function solid(b){
 // The round joints have coincident pole vertices. Keep their individual
 // shading normals, dropping only the collapsed half of each pole quad.
 // These are the rigid forms. No opening wing or neck folds pass here.
 const g=b.geometry(),idx=g.index.array,p=g.attributes.position
 const a=new Vector3(),u=new Vector3(),v=new Vector3(),faces=[]
 for(let i=0;i<idx.length;i+=3){
  a.fromBufferAttribute(p,idx[i])
  u.fromBufferAttribute(p,idx[i+1]).sub(a)
  v.fromBufferAttribute(p,idx[i+2]).sub(a)
  if(u.cross(v).lengthSq()>1e-30)faces.push(idx[i],idx[i+1],idx[i+2])
 }
 g.setIndex(faces)
 return g
}
function flightShape(geo,move){
 const target=geo.clone(),p=target.attributes.position
 for(let i=0;i<p.count;i++){
  const [y,z]=move(p.getY(i),p.getZ(i))
  p.setY(i,y);p.setZ(i,z)
 }
 target.computeVertexNormals()
 geo.morphAttributes.position=[p];geo.morphAttributes.normal=[target.attributes.normal]
 geo.computeBoundingSphere()
 return geo
}
function rings(b,rows,paint,n=24){
 let last
 for(const [z,y,w,h,bend=0] of rows){
  const row=[]
  for(let j=0;j<n;j++){
   const a=j*PI*2/n,k=sin(a)
   row.push(b.pt(w*cos(a),y+h*k,z+bend*k,paint(k,z,a),.908+.087*k+.023*cos(3*a+z)))
  }
  if(last)b.band(row,last)
  last=row
 }
}
export function trunk(wader){
 const b=batch()
 const rows=wader?[
  [-.326,-.266,.013,.009],[-.283,-.159,.074,.097],[-.191,-.069,.117,.152],
  [-.092,-.009,.135,.167],[.012,.022,.147,.174]
 ]:[
  [-.45,-.062,.007,.005],[-.336,-.034,.076,.036],[-.228,-.009,.094,.074],
  [-.149,.006,.121,.099],[-.063,.009,.135,.124],[.022,.017,.134,.127],
  // A single contour turns from the scapula to the base of the skull.
  // Each row spans the back of the neck and the front of the breast.
  [.063,.023,.127,.123,-.027],[.098,.039,.117,.111,-.053],
  [.124,.062,.106,.094,-.073],[.142,.087,.097,.081,-.088],
  [.151,.118,.09,.068,-.094],[.155,.147,.086,.054,-.094],
  [.154,.169,.081,.042,-.087],[.153,.187,.074,.031,-.074],
  [.156,.201,.066,.023,-.061],[.162,.215,.042,.012,-.026]
 ]
 rings(b,rows,(k,z)=>z>.092||k<-.63?cream:k<.04?0xd5d4d1:k<.31?0x9da3ab:0x9299a4)
 for(let j=-5;j<=5;j++){
  const x=j*.0136,z=(wader?-.334:-.459)+.0011*j*j,y=(wader?-.284:-.076)+.00083*j*j
  sweep(b,[[x*.61,wader?-.066:.005,-.177],[x*.87,wader?-.155:-.023,-.257],[x,y*.88,z+.029],[x*1.06,y,z]],
   [.006,.018,.013,.0008],wader?(j%2?0x79828e:0x969fac):0xf1f0eb,6,5,3,[1,0,0])
 }
 for(const s of [-1,1])b.ell(.051*s,wader?-.105:-.076,-.042,.043,wader?.067:.041,.058,wader?0xb1aca0:0xe7e2da,11,6)
 // Back coverts lie along the actual elliptical sections, across the
 // shoulder seam. Their roots remain anchored when the arms lift.
 for(let j=-6;j<=6;j++){
  let prev
  for(let k=0;k<=7;k++){
   const t=k/7,m=(wader?3.995:5.22)-((wader?2.35:3.34)+.19*cos(j*4.839))*t
   const i=Math.floor(m),a=m-i
   const [z,y,rx,ry]=rows[i].map((v,h)=>v+a*(rows[i+1][h]-v))
   const band=[-1,0,1].map(f=>{
    const r=.116*j*(1.258-.261*t)+f*(.017+.102*sin(.29+2.828*t))
    return b.pt(rx*sin(r),y+(ry+.002+.005*(1-f*f))*cos(r),z,j%2?0x969da9:0x9ea5b0,.89+.106*(1-f*f))
   })
   if(prev)b.band(prev,band,false)
   prev=band
  }
 }
 const body=solid(b)
 if(!wader)return flightShape(body,(y,z)=>{
  const pull=soft(.014,.211,y)*soft(-.051,.071,z)
  return [y-.049*pull,z+.055*pull]
 })
 return flightShape(body,(y,z)=>{
  const q=max(0,-z-.067)
  return [y+q*(.626-1.05*y),z+q*(.946*y-.211)]
 })
}
function iris(b,s,wader){
 // The amber iris follows the curved lateral skull. Its dark perimeter
 // sits beneath the brow instead of being a sphere stuck to the outside.
 const x=wader?.0486:.0667,y=wader?.012:.015,z=wader?.058:.062,r=wader?.0119:.0127
 const at=(dx,dy,dz)=>[s*(x+dx-.277*dz-.187*dy),y+dy,z+dz]
 let last
 for(const [scale,depth,c] of [[1.25,-.0014,0x7a6652],[1.09,.0015,0x4a392c],[.978,.0024,0x1f1a16],[.836,.0032,0xd79129],[.608,.004,0xf6ca55],[.532,.0047,0x17161b],[.23,.0051,0x131417],[.001,.0053,0x111116]]){
  const row=[]
  for(let i=0;i<20;i++){
   const a=PI*i/10
   row.push(b.pt(...at(depth,scale*r*sin(a),scale*r*cos(a)),c,.945-.174*sin(a)+.051*cos(9*a)))
  }
  if(last)b.band(last,row)
  last=row
 }
 b.ell(...at(.0055,r*.31,r*.28),.0015,.0021,.0022,0xfffdfa,7,5)
 b.ell(...at(.0049,-r*.4,-r*.17),.0008,.001,.001,0xe4cb94,5,4)
 const edge=[at(-.0041,.0022,-r*2.09),at(.001,r*.978,-r*.68),at(.0015,r*1.06,r*.23),at(-.001,r*.76,r*1.07),at(-.005,r*.34,r*1.89)]
 sweep(b,edge,[.001,.0034,.0036,.0027,.0004],wader?0x3c424e:0xc2b5a0,7,9)
}
function bill(b,wader){
 // z, half-width, meeting edge, upper/lower thickness. The lower jaw
 // ends first so the gull's hook can curve over it.
 const shape=wader?[
  [.077,.031,-.009,.024,.019],[.106,.029,-.007,.022,.016],[.135,.025,-.009,.018,.014],
  [.166,.022,-.011,.016,.012],[.252,.013,-.017,.012,.009],[.314,.0059,-.021,.0052,.0048],
  [.359,.00038,-.023,.0004,.00034]
 ]:[
  [.066,.029,-.013,.021,.017],[.097,.031,-.011,.027,.021],[.133,.025,-.009,.022,.018],
  [.172,.0195,-.007,.0183,.015],[.203,.0177,-.009,.021,.018],
  [.221,.0156,-.013,.022,.012],[.235,.0091,-.019,.018,.003],[.241,.0032,-.027,.011,.001],[.242,.0003,-.034,.0005,.0004]
 ]
 for(const dir of [1,-1]){
  let last
  for(let i=0;i<shape.length;i++){
   const [z,w,y,top,low]=shape[i]
   const row=[]
   for(let j=0;j<13;j++){
    const a=PI*j/12,h=sin(a)
    const paint=j===0||j===12?0x504036:wader?dir<0?0xd6a152:i<2?0x646571:0x545769:dir>0?0xf7b536:0xd68e22
    row.push(b.pt(w*cos(a),y+dir*(dir>0?top:low)*h,z,paint,.84+.193*h))
   }
   if(last)b.band(row,last,false)
   last=row
  }
 }
 for(const s of [-1,1]){
  const y=wader?.0008:.002,z=wader?.14:.149,x=s*(wader?.0209:.0197)
  b.ell(x,y,z,.0022,.0034,.0155,wader?0x302d2a:0x934e1e,10,5,-s*.209)
  b.ell(x+s*.0013,y,z,.0012,.00173,.0102,0x392922,9,4,-s*.209)
  if(!wader)b.ell(s*.0132,-.019,.204,.0031,.0043,.009,0xae4a2e,9,5,-s*.173)
 }
}
export function portrait(wader){
 const b=batch()
 rings(b,wader?[
  [-.068,-.017,.006,.005],[-.054,-.009,.034,.039],[-.031,-.001,.046,.054],
  [-.004,.003,.056,.061],[.018,.006,.056,.059],[.038,.005,.054,.055],
  [.056,.003,.051,.049],[.074,-.002,.044,.043],[.092,-.007,.039,.035],
  [.111,-.008,.03,.024],[.137,-.01,.008,.011],[.143,-.011,.001,.001]
 ]:[
  [-.093,-.013,.008,.006],[-.084,-.008,.034,.044],[-.062,.002,.056,.064],
  [-.031,.01,.071,.079],[.006,.009,.079,.087],[.039,.007,.077,.083],
  [.06,.006,.07,.076],[.076,.004,.062,.064],[.097,.002,.048,.048],
  [.116,-.004,.031,.031],[.137,-.007,.015,.019],[.147,-.009,.001,.001]
 ],(k,z,a)=>{
  if(wader&&z<.067&&k>.199+.19*sin(11*z)){
   if(z>.016&&abs(cos(a))<.213)return cream
   return z<.016&&k>.83?0x555f70:0x303849
  }
  return k<-.52?0xded7c8:0xf4efe4
 },32)
 for(const s of [-1,1]){
  iris(b,s,wader)
  if(wader){
   for(let i=0;i<2;i++)sweep(b,[[.041*s,.034,.033],[.038*s,.05,-.026],[.031*s,.037,-.081],[s*(.033+i*.014),-.011,-.156],[s*(.035+i*.018),-.106+i*.049,-.208-.019*i]],
    [.005,.013-i*.004,.008-i*.003,.0048-i*.0012,.00038],i?0x414657:ink,7,16,1.74,[1,0,0])
   sweep(b,[[.049*s,.014,.057],[.052*s,.02,.006],[.044*s,.023,-.047],[.033*s,.016,-.092]],
    [.002,.008,.011,.001],0x252c39,6,9)
  }
  for(let k=0;k<4;k++){
   const a=1-k*.18
   sweep(b,[[s*.038*a,-.017,.075],[s*(wader?.049:.068)*a,-.029-k*.008,.024],[s*(wader?.037:.054)*a,-.032-k*.008,-.038]],
    [.001,.0041,.0003],k%2?0xe9e5db:0xddd5c7,5,4)
  }
 }
 bill(b,wader)
 return solid(b)
}
export function shoreFoot(s){
 const b=batch(),x=.045*s,c=0xca9781,deep=0x976656
 b.beam([x,0,.002],[x,-.085,-.058],.0128,0xb68d77,9,.0083)
 b.ell(x,-.085,-.058,.0117,.0118,.0128,deep,9,5)
 b.beam([x,-.085,-.058],[x,-.164,-.032],.0089,c,9,.0063)
 for(let k=1;k<7;k++)b.beam([x,-.088-.011*k,-.057+.0037*k],[x,-.091-.011*k,-.056+.0037*k],.0092-k*.00029,0xb3806e,7,.0092-k*.00029,false)
 // Resting height relative to the sternum is -.261 m. Keep all web and
 // claw contact points on the same plane before the brass cap adjustment.
 const toe=[[-.032,.014],[0,.034],[.037,.009]]
 b.ell(x,-.17,-.031,.009,.011,.013,c,9,6)
 for(const [dx,z] of toe){
  const X=x+dx*s,Z=(z-.032)*.5
  b.beam([x,-.171,-.031],[(X+x)*.5,-.176,Z],.0056,deep,7,.0049)
  b.beam([(X+x)*.5,-.176,Z],[X,-.178,z],.0049,c,7,.0033)
  b.beam([X,-.178,z],[X+dx*s*.092,-.181,z+.0071],.0034,0x413632,6,.0007)
 }
 for(let k=0;k<2;k++){
  const a=toe[k],u=toe[k+1]
  let prev
  for(let i=0;i<=5;i++){
   const f=i/5,row=[]
   // Start with four separately shaded fan corners. The fifth point
   // in a rectangular strip would be unused at the web's common root.
   for(let j=i?0:1;j<=4;j++){
    const v=j/4,r=f*(.963-.173*sin(v*PI)*f)
    row.push(b.pt(x+s*r*(a[0]+(u[0]-a[0])*v),-.172-.0086*f,-.031+r*(.031+a[1]+(u[1]-a[1])*v),j%2?0xca9580:0xe4b39f))
   }
   if(i===1){
    for(let j=0;j<4;j++)b.idx.push(row[j],row[j+1],prev[j])
   }else if(prev)b.band(prev,row,false)
   prev=row
  }
 }
 // The web folds back at the ankle after the shank leaves the cap.
 // Changing the flight target never moves a planted contact vertex.
 return flightShape(solid(b),(y,z)=>{
  if(y>-.158)return [y,z]
  const dy=y+.171,dz=z+.031
  return [-.171+dy*cos(1.597)-dz*sin(1.597),-.031+dy*sin(1.597)+dz*cos(1.597)]
 })
}
export const upper=.261,lower=.303
export function reedFoot(){
 const toe=batch(),tibia=batch(),shin=batch(),dark=0x625449
 tibia.beam([0,0,0],[0,-upper,0],.018,0x837568,10,.011)
 tibia.ell(0,-upper,0,.0148,.025,.0155,dark,12,7)
 shin.beam([0,0,0],[0,-lower,0],.0116,0x837058,9,.0084)
 for(let k=1;k<11;k++){
  const y=-lower+k*.0254,r=.0088+.00028*k
  shin.beam([0,y,0],[0,y+.0034,0],r,0xa08a73,7,r,false)
 }
 toe.ell(0,.011,0,.013,.013,.014,dark,9,5)
 for(const [x,z] of [[0,-.063],[-.058,.082],[0,.122],[.057,.088]]){
  const mid=[x*.55,.008,z*.54],end=[x,.006,z]
  toe.beam([0,.011,0],mid,.0079,0x76624e,7,.0064)
  toe.beam(mid,end,.0063,0x9b8360,7,.0042)
  toe.beam(end,[x*1.091,.001,z*1.118],.0042,0x342e2c,6,.0005)
 }
 return {upper:solid(tibia),lower:shin.geometry(),toe:solid(toe)}
}
