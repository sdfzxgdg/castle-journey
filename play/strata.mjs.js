import {beds,seaArch} from './limestone.mjs.js'
import {coveRim52} from './art/cove52-ridge.mjs.js'
// Shore forms share the hydrographic survey. The darker, undercut band
// sits just above mean sea level. Long seams are interrupted by buttresses.
import {rocks} from './inlets.mjs.js'
import {reefRibs52} from './art/cay52-reef.mjs.js'
import {sin,cos,min,max,abs,tau,shade,hypot} from './sculpt.mjs.js'
import {pine,vermilion,linen,brass,iron} from './quays.mjs.js'
function head(o,x,z,w,d,h,chalk=false,green=false,small=false){
 const {r,stone:b,leaf,solid}=o,n=small?10:chalk?29:17
 const seed=r()*6.28,k=r()*.6+.77
 const rad=Array.from({length:n},(_,j)=>{
  const a=tau*j/n
  return .925+.073*sin(a*3+seed)+.052*cos(a*5-seed)+.146*(r()-.47)
 })
 const crown=Array.from({length:n},(_,j)=>.103*sin(seed+tau*2*j/n)+.059*sin(seed+tau*j*5/n)+.064*(r()-.5))
 const rock=chalk?o.pick([0xead7b0,0xe4cca8,0xe6d8c1,0xffe4ba,0xe0d5bf]):o.pick([0xba9076,0xb99470,0xbdb18c,0xb2a490])
 const heights=chalk&&h>13?[
  [-8,1.08,.39],[-.58,1.02,.52],[.64,.966,.57],[1.52,.947,.37],[2.12,.994,.79],
  [.16*h,1.02,.77],[.22*h,1.01,.97],[.41*h,.962,1],[.44*h,.935,.79],
  [.47*h,.988,.91],[.76*h,.918,1.06],[.82*h,.88,.96],[.91*h,.824,1.1],[h,.64,1.12]]
 :[[-Math.max(6,h*.6),1.16,.34],[-.56,1,.58],[.13*h,.965,.52],[.24*h,.88,.87],[.73*h,.704,.95],[h,.438,1.08]]
 if(chalk&&o.id===5)beds(o,x,z,w,d,h,rad,seed,small,green)
 let last
 const X=cos(seed)*.114*w,Z=sin(seed)*.103*d
 for(const [y,f,tone] of [...heights,[h*1.023,.38,.79],[h*1.026,0,.82]]){
  const row=[],v=max(0,y/h)
  for(let j=0;j<n;j++){
   let a=tau*j/n,bend=.074*sin(a*4+seed)*v
   const scale=f*(rad[j]+.032*cos(a*9+v*6)+bend)
   const u=x+w*scale*cos(a)+X*v,s=z+d*scale*sin(a)+Z*v
   const rise=y+(f===0?0:h*crown[j]*v)
   const turf=green&&f<=.38
   const toneAt=tone*(.824+.159*cos(seed+j*.73)+r()*.21)
   if(!chalk||o.id!==5)row.push(b.pt(u,rise,s,turf?0x75803d:rock,toneAt))
  }
  if(last&&row.length)b.band(last,row)
  last=row
 }
 // Elliptical collision rings follow both faces, leaving the entrance navigable.
 const short=min(w,d)
 solid(x,z,short*.77,-8,h*.94)
 for(let j=0;j<n;j++){
  const a=tau*j/n,f=rad[j]-.194,u=x+w*f*cos(a),v=z+d*f*sin(a)
  solid(u,v,short*.21,-6,h*(chalk?.755:.48))
  if(chalk&&!small&&j%3===0){
   const k=short*(.12+.23*r()),top=h*(.24+r()*.59)
   head(o,x+w*rad[j]*cos(a),z+d*rad[j]*sin(a),k*1.32,k*.817,top,true,false,true)
  }
 }
 if(small)return
 if(green){
  for(let i=0;i<(chalk?15:5);i++){
   const a=i*2.4,R=r()*(chalk?.57:.18)
   const u=x+X+R*w*sin(a),v=z+Z+R*d*cos(a),y=h*(.992+.02*r())
   const m=short*(.12+.1*r())
   const hue=o.pick([0x496339,0x547132,0x647236,0x3a613f])
   o.plants.push(['Hedge',u,y-.24*m,v,1.17*m,m*.83,m,hue,a])
   if(i%3===0&&h>13)pine(o,u,v,11+12*r(),6+r()*6,y-1,false)
  }
 }
 for(let j=0;j<(chalk?11:6);j++){
  const a=r()*tau,u=x+cos(a)*w*(1+.17*r()),v=z+sin(a)*d*(1+.14*r()),base=o.y(u,v)
  if(base>h*.41||base< -19)continue
  const width=min(w,d)*(.04+.135*r()),t=max(0,base)+width*(.04+.33*r())
  o.crags.push([(chalk?'Chalk':'Granite')+((chalk?11:13)+j%2),u,t-.6,v,width*1.46,width*k,width,rock,a])
  solid(u,v,width*.91,base-1,t+width*.85)
 }
}
function daymark(o,x,y,z){
 const {trim:b,lit}=o
 b.beam([x,y-1.5,z],[x,y+2,z],4.1,0x756452,9,3.5)
 for(let i=0;i<4;i++)b.beam([x,y+2+i*2.7,z],[x,y+4.7+i*2.7,z],3-i*.37,i%2?vermilion:linen,10,2.63-i*.37)
 b.beam([x,y+12.75,z],[x,y+13.36,z],2.68,iron,12)
 lit.beam([x,y+13.36,z],[x,y+15.17,z],1.58,0xffde85,10)
 b.beam([x,y+15.18,z],[x,y+16.58,z],2.13,vermilion,10,.17)
 b.beam([x,y+15.55,z],[x,y+19.28,z],.101,brass)
 o.solid(x,z,2.6,y-1.6,y+17)
}
export function strata(o){
 const {id,X,Z}=o
 if(id===5){
  coveRim52(o)
  seaArch(o)
 }
 if(id===12)reefRibs52(o)
 for(let j=0;j<rocks.length;j++){
  const owner=[17,17,12,12,12,19,19,19,19][j]
  if(owner!==id)continue
  const [u,v,w,d,H]=rocks[j],x=u-X,z=v-Z,h=H*(j===5?1.57:1.08)
  head(o,x,z,w,d,h,j>=5,j%2===1&&j!==5)
  if(j===0||j===6)daymark(o,x,h,z)
  if(j===5||j===7)head(o,x+w*.83,z+d*.22,12,15,h*.69,true,true)
 }
}
