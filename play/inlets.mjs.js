// South coast in metres. Every slip, bar and headland deforms the same
// 8 m grid used by navigation, water colours and vehicle contact.
import {pins} from './routes.mjs.js'
import {cayGrade52} from './art/cay52-relief.mjs.js'
const {hypot,min,max,sin,cos,abs,exp}=Math
export const ports=[17,12,19,5]
export const harbour=id=>({id,x:pins[id][1],z:pins[id][2],label:pins[id][0]})
const ease=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const fade=(u,w)=>exp(-((u/w)**2))
export const bars=[
 [-225,-39,50,42,7],[-219,-80,34,43,5],[-194,-117,31,40,3],
 [-57,-216,40,24,5],[-14,-221,44,27,8],[29,-207,34,22,4],
 [210,-20,57,74,12],[197,-78,41,61,9],[178,-130,38,38,5],[159,-159,25,27,4]]
// Forked north shoulder. The long low arm in front of the inner anchorage
// masks the beach and hangar from the west; a dogleg clears the two points.
export const cliffs=[
 [-256,-81,67,103,82],[-241,-175,65,93,69],[-215,-227,66,71,68],
 [-148,-253,68,55,57],[-89,-257,55,43,48],[-35,-257,51,34,38],
 [203,-270,54,58,53],[234,-200,56,102,77],[250,-93,67,109,86],
 [212,1,83,83,91],[129,57,77,58,67],[56,79,73,49,72],
 [-28,83,71,51,84],[-114,57,73,53,68],[-190,16,78,78,74]]
// Low rocks outside the approach, also used by the silhouette generator.
export const rocks=[[4308,6504,59,27,21],[4630,6355,34,18,7],[4881,6480,30,20,11],
 [5532,6055,53,23,24],[5870,5896,41,35,16],[6102,5689,39,29,32],
 [5962,5155,26,25,10],[6493,5271,20,19,26],[6555,5281,38,24,15]]
const noise=(u,v)=>sin(.042*u+.014*v)*.46+.34*cos(.071*v-.026*u)+sin(.151*u+.089*v)*.2
function raised(x,z,centres,bed,tall=false){
 for(const [u,v,w,d,h] of centres){
  if(abs(x-u)>w*1.84||abs(z-v)>d*1.84)continue
  const n=noise(x,z),dist=hypot((x-u)/w,(z-v)/d)+n*.091
  const shoulder=1-ease(.76,1.74,dist)
  const arc=h*(1-ease(tall?.65:.14,tall?.97:1.,dist))*(.83+.09*n)
  bed=max(bed,-62+(tall?57:60)*shoulder+arc)
 }
 return bed
}
function shipyard(x,z,y){
 const slope=8-10.8*ease(10,70,z)-12*ease(61,115,z)
 const ramp=ease(29,15,abs(x))
 const sea=ease(38,77,z)
 const wharf=7.5-3.6*ease(-21,48,z)-15*ease(54,69,z)
 const creek=min(wharf,wharf-6.5*fade(x+47,15)*ease(41,70,z))
 const dry=creek*(1-ramp)+ramp*slope
 const bank=abs(x)+noise(x,z)*9
 const t=ease(-88,-28,z)*ease(145,96,bank)*ease(169,94,z)
 return y+(dry-13*sea*ease(100,146,z)-y)*t
}
function islet(x,z,y){
 const r=hypot((x-17)/133,(z+17)/95)
 const contour=r+.067*noise(x,z)+.12*sin(z*.026+x*.015)
 const shoulder=9+6*fade(x-63,54)*fade(z+39,53)+1.6*noise(x,z)
 let base=shoulder-(shoulder+6.2)*ease(.52,1.03,contour)-33*ease(.94,1.76,r)
 const lawn=5+3.4*ease(-8,-35,z)
 const grade=lawn-6.6*ease(10,58,z)-14*ease(53,98,z)
 const t=ease(39,18,abs(x))*ease(-52,-25,z)*ease(128,92,z)
 base+=t*(grade-base)
 const garden=ease(87,62,abs(x))*ease(-91,-68,z)*ease(-7,-32,z)
 base+=garden*(8.4-base)
 const quay=ease(24,36,abs(x))*ease(106,72,abs(x))*ease(-16,14,z)*ease(96,58,z)
 base=min(base,base+(4.7-19*ease(42,61,z)-base)*quay)
 return y+(base-y)*ease(1.9,1.37,r)
}
function cay(x,z,y){
 const inlet=hypot(x/218,(z+91)/157)
 const bank=23+9*cos(x*.042)+12*sin(x*.019)+6*noise(x,z)
 const d=z+bank
 const strand=5+1.35*noise(x,z)-8*ease(41,-7,d)-5*ease(4,-21,d)
 const bowl=-11.5-17*fade(x-83,67)*fade(z+125,46)+1.5*noise(x,z)
 // Let the bowl descend below the shelf. A lower bound of −14 m would
 // level the entire dive site and put the mast above the waterline.
 const bottom=strand+(bowl-strand)*ease(-14,-36,d)
 let base=raised(x,z,bars,bottom-15*ease(1.08,1.73,inlet))
 const clear=5-7*ease(-6,-46,z)-10*ease(-39,-77,z)
 base+=(clear-base)*ease(65,24,abs(x))*ease(54,23,z)*ease(-115,-76,z)
 return cayGrade52(x,z,y+(base-y)*ease(1.57,1.02,inlet)*ease(95,35,z))
}
function basin(x,z,y){
 const r=hypot(x/304,(z+102)/243)
 const noise1=noise(x,z),depth=-14.4+3.7*noise1-8*fade(x+12,86)*fade(z+150,70)
 const strand=4.1+noise1+2*ease(30,145,abs(x))
 const rim=z+36+13*sin(.031*x-.7)+noise1*4
 let floor=strand+(depth-strand)*ease(22,-62,rim)
 floor+= (4-5.4*ease(-8,-55,z)-13.2*ease(-50,-110,z)-floor)*ease(58,20,abs(x))*ease(-137,-108,z)
 let base=raised(x,z,cliffs,floor,true)
 // Outer transition continues under the north entrance, never across it.
 const notch=ease(-199,-245,z)*ease(-18,42,x)*ease(160,110,x)
 base+=(min(-15,depth)-base)*notch
 return y+(base-y)*ease(1.38,1.04,r)
}
export function soundCoast(field){
 function cut(X,Z,r,fn){
  for(let j=Math.floor((Z-r)/8);j<=(Z+r)/8;j++)for(let i=Math.floor((X-r)/8);i<=(X+r)/8;i++){
   const k=i+j*1401,x=i*8-X,z=j*8-Z,v=field[k]*.1
   const h=fn(x,z,v)
   if(!Number.isFinite(h))throw Error('soundings')
   field[k]=Math.round(h*10)
  }
 }
 cut(4020,6250,190,shipyard)
 // Finished floors are part of the footing, not platforms superimposed
 // over a second collision surface. Preserve the centre launch ramp.
 cut(3946,6254,48,(x,z,y)=>y+(5.9-y)*ease(40,26,abs(x))*ease(45,30,abs(z)))
 cut(5420,6510,410,cay)
 cut(6090,5230,265,islet)
 cut(6092,5169,46,(x,z,y)=>y+(8.4-y)*ease(30,18,abs(x))*ease(30,18,abs(z)))
 cut(5363,6536,34,(x,z,y)=>y+(3.2-y)*ease(19,9,abs(x))*ease(-31,-14,z)*ease(19,7,z))
 cut(5342,6533,33,(x,z,y)=>y+(3.2-y)*ease(29,20,abs(x))*ease(25,15,abs(z)))
 cut(6900,5770,467,basin)
 // The westward crossing needs depth at both the keel and bow.
 cut(6935,5390,130,(x,z,y)=>min(y,-17+61*ease(37,114,hypot(x,z))))
 for(const [x,z,w,d,h] of rocks){
  cut(x,z,max(w,d)*2.1,(u,v,y)=>raised(u,v,[[0,0,w,d,h]],y))
 }
}


// A shared plan supplies the deck contact, timber ribbons and mooring piles.
export const wharfs=[
 [17,-33,32,110,9.4,2.48],[17,44,37,127,10.8,2.18],
 [12,-57,26,-84,4.9,1.61],[12,51,-7,-48,4.7,1.59],
 [19,43,18,99,6.3,2.14],[19,-49,16,67,4.8,1.8],
 [5,69,-25,-91,4.7,1.24]
].map(([id,u,v,end,width,h])=>({id,u,v,end,width,h,dir:Math.sign(end-v),X:pins[id][1]+u,Z:pins[id][2]+v}))
export function setDecks(ground){
 for(const a of wharfs){
  a.length=Math.abs(a.end-a.v)
  const n=Math.ceil(a.length),heights=[]
  for(let j=0;j<=n;j++){
   const z=a.Z+j*a.dir
   let y=a.h
   for(let i=-2;i<=2;i++)y=max(y,ground(a.X+a.width*.25*i,z)+.057)
   heights.push(y)
  }
  for(let j=n-1;j>=0;j--)heights[j]=max(heights[j],heights[j+1]-.125)
  for(let j=1;j<=n;j++)heights[j]=max(heights[j],heights[j-1]-.125)
  a.at=t=>{
   const i=max(0,min(n-1,Math.floor(t)))
   return heights[i]+(heights[i+1]-heights[i])*max(0,min(1,t-i))
  }
  // The crown on the west cargo berth clears a high outside corner.
  // At the centre this left a 0.32825 m step, requiring an unmarked
  // jump. Blend the actual dry apron up to the same deck ordinate.
  if(a.id===17&&a.u===-33){
   a.lead17=2.65
   a.sill17=(x,t)=>ground(x,a.Z+t)+(heights[0]-ground(x,a.Z))*ease(-a.lead17,0,t)
  }
 }
}
export function board(x,z){
 if(z<5150||x<3940||x>7010||z>6550)return null
 for(let a of wharfs){
  if(abs(a.X-x)>a.width*.5)continue
  const t=(z-a.Z)*a.dir
  if(t>=0&&t<=a.length)return a.at(t)
  if(a.sill17&&t<0&&t>=-a.lead17)return a.sill17(x,t)
 }
 return null
}
export const keepHarbour=(x,z)=>z>5090&&x>3830&&x<7290&&
 (hypot(x-4020,z-6250)<156||hypot(x-6090,z-5230)<138||
  hypot(x-5420,z-6475)<229||hypot(x-6900,z-5675)<355)

