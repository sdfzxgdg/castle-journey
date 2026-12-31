// The tower occupies a spur between two flooded arms. Wet schist breaks
// through the saddle in angled sheets. The front clefts point at the
// rain basin. Their backs dip away towards the moraine and the old wall.
import {random} from '../sculpt.mjs.js'
import {flag52} from './west52-strand.mjs.js'
import {bell52,segments52} from './west52-lines.mjs.js'
const {cos,sin,min,max,abs,hypot,atan2,PI}=Math
const ledges=[
 // x,z, length, breadth, exposed crown in m, strike, dip sign
 [-18.74,-6.01,5.183,3.715,1.246,.261,1],
 [-24.6,-6.88,8.35,6.91,2.91,.208,1],
 [-33.48,-9.21,10.113,6.81,4.119,.174,1],
 [-40.12,-13.7,11.84,5.54,5.85,.197,1],
 [-54,-12.21,11.64,6.63,3.716,.399,1],
 [-67.23,-3.53,10.63,8.67,5.39,.409,1],
 [-17.44,18.91,5.18,3.38,1.422,.163,-1],
 [-24.18,20.73,9.743,5.483,2.217,.093,-1],
 [-29.79,24.14,7.753,4.452,1.81,.314,-1],
 [-22.55,28.69,11.9,4.776,2.85,.19,-1],
 [-27.61,33.44,9.669,6.354,2.013,.31,-1],
 [-44.32,39.12,19.1,7.6,1.92,.316,-1],
 [-59.37,40.113,21.11,8.22,2.132,.234,-1],
 [-76.3,32.51,16.86,7.216,5.21,.293,-1],
 [-76.79,17.522,13.51,12.352,5.83,.371,-1],
 [-97,24.1,22.1,12.64,4.97,.281,-1],
 [-106.74,38.11,24.08,12.77,6.3,.169,-1],
 [-102.214,-65.661,23.82,17.4,6.276,.384,1],
 [-133.455,-82.455,29.971,15.722,11.7,.162,1],
 [27.67,44.7,16.22,7.4,3.49,.54,1],
 [40.14,52.33,13.022,6.976,2.067,.42,1],
 [61.14,94.726,31,15.24,5.136,.533,1],
 [77.3,104.14,19.06,10.44,3.82,.336,1],
 [49.1,84,18.73,10.87,3.911,.295,1],
 [71.332,-20.87,25.118,8.257,7.44,.427,-1],
 [90.073,-16.318,15.6,7.83,5.825,.245,-1]
].map(([x,z,w,d,h,a,side])=>({x,z,w,d,h,a,side,c:cos(a),s:sin(a)}))
export function underRidge52(x,z,buffer=0){
 for(const a of ledges){
  const u=x-a.x,v=z-a.z
  if(abs(u*a.c-v*a.s)<.513*a.w+buffer&&abs(u*a.s+v*a.c)<.521*a.d+buffer)return true
 }
 return false
}
export function highStone52(api){
 const b=api.layer(api.materials.stone,'高湖・片岩山嘴與汲水階',-29,302,13,328,true)
 const {at,wall}=api,r=random(751489)
 const shale=[0x656662,0x797669,0x696562,0x656762,0x62686a,0x515857]
 const turf=[0x4e603a,0x6b7643,0x5f7148,0x405c3c]
 for(const [i,{x,z,w,d,h,a,side,c,s}] of ledges.entries()){
  // Each lamina fractures along the same plan. End faces are nearly
  // vertical. A broken bottom course buries itself beneath the slope.
  const polygon=[[-.493,-.347],[-.318,-.486],[.091,-.5],[.477,-.412],[.511,.186],[.338,.479],[.178,.517],[-.133,.45],[-.451,.364]]
  const points=polygon.map(([u,v])=>[u+.061*(r()-.5),v+.089*(r()-.5),r()-.5])
  const colour=shale[i%shale.length],moss=turf[(i+1)%4]
  const levels=[
   [-.166,1.145,.455],[.167,1.011,.638],[.318,1.039,.849],[.416,.948,.721],
   [.444,.906,.404],[.498,.974,.946],[.709,.79,.812],[.727,.757,.511],
   [.786,.819,.94],[.915,.664,.886],[1,.569,.991]
  ]
  const P=(u,v)=>[x+c*u*w+s*side*v*d,z-s*u*w+c*side*v*d]
  const y=at(x,z)
  let low=y,peak=y,ring
  for(const [j,[t,f,g]] of levels.entries()){
   const row=[]
   for(const [u,v,cut] of points){
    const [X,Z]=P(u*f+.031*t,v*f-.081*t+.047*cut)
    const ground=at(X,Z)
    const H=t<0?ground-max(.73,.289*h):ground+h*t*(.78-.33*u-.47*v+.174*cut)
    const stone=H<278.35?0x343f3e:j===4||j===7?0x393e3e:j===9&&cut>.081||j>9&&v<.075?moss:colour
    row.push(b.pt(X,H,Z,stone,g*(.852+.242*r())))
    low=min(low,ground);peak=max(peak,H)
   }
   if(ring)b.band(ring,row)
   ring=row
  }
  const [x0,z0]=P(-.021,-.171),top=b.pt(x0,at(x0,z0)+h*.937,z0,moss,1.061)
  for(let j=0;j<ring.length;j++)b.idx.push(top,ring[j],ring[(j+1)%ring.length])
  // A low rectangular bed to boot height. Step inward with the rock so
  // the camera and the flying hull clear the receding shoulders.
  wall(x,z,w*.912,d*.801,low-.912,y+h*.353,a)
  wall(x-.051*d*s*side,z-.051*d*c*side,w*.749,d*.611,y+h*.35,peak,a)
 }
 for(const [x,z,c,s,L] of segments52(bell52.slice(0,2))){
  for(let j=0;j<L-.3;j+=.846){
   const u=x+c*j,v=z+s*j
   if(hypot(u,v)<6.11)continue
   for(let q of [-1,0,1]){
    if(q&&r()<.432)continue
    const k=q*.982+.051*sin(j*1.774)
    flag52(b,at,u-s*k,v+c*k,.371,.453,-atan2(s,c)+.121*(r()-.5),shale[(4+q)%6],r,.026)
   }
  }
 }
 const face=b.finish()
 if(face)face.layers.enable(8)
}
