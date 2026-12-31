import {bench} from './window-bench109.mjs.js'
const hotel=[],shop=[]
for(const sign of [-1,1]){
 const wallZ=-61+sign*9.44
 for(const x of [-6.77,-2.35,6.35,10.77])
  hotel.push(bench(x,8.4,wallZ,sign>0?0:Math.PI,2.72,3,.15,.93))
 // Shipwrights' inspection galleries break before the timber rack.
 shop.push(bench(-74+sign*19.06,5.9,sign===1?-2:4,sign*Math.PI/2,sign===1?31:43,9,.18,1.24))
}
export function fitGalleries(o,inn){
 const m=(inn?hotel:shop).map(q=>q.mesh(o.frame,o.mat.trim,inn?'茶室・窗下木階':'修船場・檢視踏台'))
 o.plans.push(d2=>{for(const part of m)part.visible=d2<155**2})
}
export function coastStep(x,z,probe,y){
 const inn=x>6080&&x<6104&&z>5159&&z<5179
 if(inn){x-=6090;z-=5230}
 else if(x>3926&&x<3966&&z>6231&&z<6277){x-=4020;z-=6250}
 else return null
 const base=inn?8.4:5.9
 for(const q of inn?hotel:shop){
  if(probe){
   const hit=q.contact(x,y,z)
   if(hit){probe.stone=hit;return null}
  }else{
   const h=q.floor(x,z)
   if(h>base)return h
  }
 }
 return null
}
