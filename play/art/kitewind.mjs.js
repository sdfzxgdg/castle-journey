import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {cut} from '../ore-topology.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {sin,cos,max,min,sqrt,hypot,atan2,PI}=Math
const {x:X,z:Z}=cut
const ochre=0xf2aa49,red=0xb33823,gold=0xc78944,ivory=0xffebba,ink=0x225561,wood=0x704127
const h=(x,z)=>height(X+x,Z+z)
const rise=x=>{const u=min(1,max(0,x));return u*u*(3-2*u)}
const face=()=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
function vane(b,center){
 const [x,y,z]=center
 for(let d of [-1,1]){
  const right=x+d*.488
  b.beam([right,y-.134,z-.378],[right,y+1.317,z],.073,wood,7)
  b.beam([right,y-.106,z+.647],[right,y+1.294,z],.071,wood,7)
  b.beam([right-.046,y+1.006,z],[right+.023,y+1.006,z],.381,red,13)
 }
 b.beam([x-.641,y+1.04,z],[x+.647,y+1.04,z],.202,wood,11)
 for(let j=0;j<16;j++){
  const v=x-.386+j*.05
  b.beam([v,y+1.05,z],[v+.044,y+1.05,z],.247,ivory,12)
 }
 block(X+x,Z+z,.652,y-.134,y+1.262)
}
function rest(b){
 // A small weather station built on the lee side of the dry trench.
 const x=17.74,z=58.69,Y=h(x,z)
 // Each cross spar rests on the front and rear beams. The pitched
 // canvas hangs between these supports, with a folded hem at both ends.
 const roof=(u,v)=>[x+4.147*u,Y+4.223+.61*(1-Math.abs(v))-.064*sin(4*PI*u)**2,z+2.752*v]
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const u=x+s*3.765,v=z+t*2.326,y=h(u,v)
   b.beam([u,y-.41,v],[u,Y+4.17,v],.154,wood,8)
   b.beam([u,y-.12,v],[u,y+.24,v],.188,0x544739,8)
   b.beam([u,Y+2.839,v],[u-s*.829,Y+4.012,v],.082,wood,7)
   b.beam([u,Y+3.28,v],[u,Y+4.425,z],.078,wood,7)
   for(let j=0;j<4;j++)b.beam([u,Y+3.61+j*.046,v],[u,Y+3.65+j*.046,v],.169,gold,8)
   block(X+u,Z+v,.173,y-.246,Y+4.411)
  }
  b.box(x,Y+4.038,z+s*2.326,8.564,.246,.217,wood)
  for(let j=0;j<24;j++){
   const u=j/12-1,v=(j+1)/12
   const lower=a=>{const [x,y,z]=roof(a,s);return [x,y-.218+.047*cos(8*PI*a),z]}
   const tint=j===2||j===21?ivory:j===3||j===20?ink:j<2||j>=22?red:0xc9854e
   b.quad(roof(u,0),roof(v,0),roof(v,s),roof(u,s),tint)
   b.quad(roof(u,s),roof(v,s),lower(v),lower(u),j%6<3?0x733121:0x974029)
  }
  for(let j=-4;j<=4;j++){
   const spar=v=>{const [x,y,z]=roof(j/4,v);return [x,y-.082,z]}
   b.beam(spar(0),spar(s),.086,wood,7)
  }
 }
 b.box(x,Y+4.614,z,8.543,.212,.157,0x603523)
 // Fasten the previously unsupported shelf to the back posts. Spools sit
 // on the shelf under their own weight, with a lip and narrow cord bands.
 for(const s of [-1,1]){
  b.box(x+3.117*s,Y+1.277,z+2.303,.128,2.14,.132,wood)
  for(const y of [.349,2.23])b.box(x+3.41*s,Y+y,z+2.303,.729,.134,.132,wood)
 }
 for(let i=0;i<3;i++){
  const y=Y+.646+.513*i
  b.box(x,y,z+2.013,6.227,.127,.737,wood)
  b.box(x,y+.089,z+1.671,6.211,.099,.079,0x54352a)
  for(const s of [-1,1])b.beam([x+3.117*s,y-.29,z+2.303],[x+3.117*s,y-.046,z+1.694],.056,wood,6)
  for(let k=0;k<6;k++){
   if((3*i+k)%7===2)continue
   const a=x-2.694+k*.948,r=.137+.018*((i+k)%3)
   const rod=(p,q,d,c)=>b.beam([a+p,y+.063+r,z+1.997],[a+q,y+.063+r,z+1.997],d,c,10)
   rod(-.029,.691,r*.39,wood)
   rod(0,.659,r,k%3===1?ink:k%2?red:ochre)
   for(const t of [.09,.54])rod(t,t+.031,r+.007,ivory)
  }
 }
}
export function canvas(parent){
 const b=batch()
 for(const s of [-1,1]){
  // Bowed leading spars, split swallow-tip, ochre striping across a
  // double sail. The back of the cloth is also visible from the gorge.
  const q=(t,f)=>[s*t*(5.901-.673*f),3.317-.974*t-(.273*t**3)-f*(6.51-5.613*t+.811*sin(t*6.72)),.943*sin(PI*t)+.68*t-.46*f*f+.28*sin(t*7.94)*f]
  for(let i=0;i<26;i++){
   const u=i/26,v=(i+1)/26
   b.beam(q(u,0),q(v,0),.054,wood,7)
   b.beam(q(u,.332),q(v,.332),.027,wood,5)
   for(let j=0;j<14;j++){
    const a=j/14,t=(j+1)/14
    const inked=j===3||j===12||i===0||i===23
    const c=inked?ivory:j<3?ink:i>23?ochre:(i+j)%13===0?0xe6bd75:i<6||i>15?red:ochre
    b.quad(q(u,a),q(v,a),q(v,t),q(u,t),c,.933+.131*cos(i+t))
   }
   if(i%4===0)b.beam(q(u,.06),q(u,1),.023,wood,6)
  }
  b.beam([0,.973,1.215],q(.407,.287),.023,ivory,6)
  b.beam([0,.973,1.215],q(.08,.843),.017,ivory,6)
 }
 b.beam([0,-3.34,-.431],[0,3.484,0],.078,wood,8)
 b.attach(parent,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'風絹燕翼',true)
}
export function streamer(parent,s,lit=false){
 const N=30,positions=new Float32Array(6*(N+1)),color=[],indices=[]
 for(let i=0;i<=N;i++){
  const c=new T.Color(i%7<2?ivory:s<0?red:ochre)
  color.push(c.r,c.g,c.b,c.r,c.g,c.b)
  if(i){const j=2*i;indices.push(j-2,j-1,j,j,j-1,j+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(indices)
 const Material=lit?T.MeshLambertMaterial:T.MeshBasicMaterial
 const shape=new T.Mesh(g,new Material({side:T.DoubleSide,vertexColors:true}))
 shape.frustumCulled=false;shape.receiveShadow=lit;parent.add(shape)
 return (time,air)=>{
  for(let i=0;i<=N;i++){
   const v=i/N,w=.187-.093*v,r=i*.448*(s<0?1:.766)*air
   const a=.911*time+i*.31+s
   const x=s*.361+s*r*.242+.16*r*sin(a)
   const y=-2.977-r*(.735+.029*cos(a)),z=-.43+r*(.532-.059*sin(a+.53))
   positions.set([x-w,y-.06*sin(a),z,x+w,y+.06*sin(a),z+.031],6*i)
  }
  g.attributes.position.needsUpdate=true
  if(lit)g.computeVertexNormals()
 }
}
export function kitewind(parent){
 const b=batch(),anchor=[-3.157,h(-3.157,28.849),28.849]
 vane(b,anchor);rest(b)
 b.attach(parent,face(),'河床風架與捲輪',true)
 const kite=new T.Group();parent.add(kite);canvas(kite)
 const ribbons=[-1,1].map(s=>streamer(kite,s,true))
 const N=42,g=new T.BufferGeometry(),points=new Float32Array((N+1)*3)
 g.setAttribute('position',new T.BufferAttribute(points,3))
 const line=new T.Line(g,new T.LineBasicMaterial({color:0xf0d9a7}));line.frustumCulled=false;parent.add(line)
 const top=new T.Vector3()
 return (age,time)=>{
  const u=rise(age/6.92)-rise((age-39)/9.13)
  kite.visible=line.visible=u>.001
  if(!kite.visible)return
  const force=.32+.68*daylight.wind,gust=sin(time*.82)+.26*sin(2.339*time+.35)
  const a=sin(time*.419)
  // The first gust lifts the sail beside the traveller. Only then does
  // the reel pay out a longer line toward the distant sandstone throat.
  const out=rise((age-6)/13)
  kite.position.set(-3.157+u*(-27.43-22.998*out+4.579*a),anchor[1]+1.24+u*(37.06+10.991*out+force*gust*2.43),28.849+u*(-45.813-14.29*out-4.091*a))
  kite.scale.setScalar(min(1,.042+2.163*u))
  kite.rotation.set(-.352+.084*gust,.833+.241*sin(time*.491),.222*a+.113*force*gust,'YXZ')
  for(let f of ribbons)f(time,u)
  kite.updateMatrix()
  top.set(0,.973,1.215).applyMatrix4(kite.matrix)
  for(let i=0;i<=N;i++){
   const v=i/N,sag=4*v*(1-v)*u
   points[3*i]=anchor[0]*(1-v)+top.x*v+sag*.896*sin(time*.8+2*v)
   points[3*i+1]=(anchor[1]+1.168)*(1-v)+top.y*v-sag*2.987
   points[3*i+2]=anchor[2]*(1-v)+top.z*v+sag*1.095*cos(time*.68+1.31*v)
  }
  g.attributes.position.needsUpdate=true
 }
}
