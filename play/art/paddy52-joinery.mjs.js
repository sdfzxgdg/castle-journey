import {batch} from '../sculpt.mjs.js'
const wood=0x6f4129,edge=0x926345,deep=0x432a22,iron=0x343634,brass=0x9d713c
// Attach to the existing authored sills. The lower and upper boxes sit at
// different heights above them, so the two storeys need different seats.
export function windowSeats52(home,mat){
 const b=batch()
 for(const high of [false,true]){
  const base=high?4.146:.846,sill=high?4.132:.772
  for(const x of [-26.62025,-24.9565,-23.2928]){
   const lip=base+.3
   b.box(x,lip,-52.111,1.346,.036,.043,0x53726e)
   b.box(x,base+.038,-52.106,1.32,.047,.024,0x263b39)
   for(const side of [-1,1]){
    const u=x+side*.446
    b.box(x+side*.654,lip,-52.306,.034,.036,.37,0x456460)
    // Paired saddles anchor into the timber sill, then project beneath
    // the tray. A bent end captures the front edge without sealing it.
    b.box(u,sill-.107,-52.554,.084,.272,.08,0x453a32)
    b.box(u,base-.025,-52.342,.082,.052,.49,0x433e32)
    b.beam([u,sill-.215,-52.538],[u,base-.045,-52.207],.031,0x3f4439,5)
    b.box(u,base+.023,-52.099,.079,.123,.031,iron)
    b.box(u,base+.189,-52.098,.048,.224,.032,0x364845)
    b.beam([u,base+.05,-52.092],[u,base+.05,-52.074],.014,brass,6)
   }
  }
  b.box(-24.9565,sill-.042,-52.537,4.963,.022,.029,edge)
  b.box(-24.9565,sill-.105,-52.581,4.964,.046,.096,deep)
 }
 // Paired rebates flank the existing shoji slot. Nothing spans the
 // aperture between the sill and the overhead lintel.
 b.box(-31,.104,-53.37,4.46,.03,.334,wood)
 b.box(-31,.119,-53.33,4.36,.002,.092,deep)
 b.box(-31,.12,-53.261,4.46,.007,.041,edge)
 b.box(-31,.12,-53.404,4.46,.006,.041,edge)
 b.box(-31,2.797,-53.38,4.48,.096,.226,deep)
 b.box(-31,2.743,-53.275,4.477,.095,.047,wood)
 b.box(-31,2.744,-53.41,4.477,.082,.05,wood)
 for(const s of [-1,1]){
  const x=-31+s*2.197
  b.box(x,1.428,-53.368,.061,2.63,.147,wood)
  b.box(x,.208,-53.36,.073,.183,.158,deep)
  b.box(x,2.664,-53.35,.08,.107,.177,deep)
 }
 b.attach(home,mat,'窗箱與拉門・木托、折鐵與雙槽',true)
}
// The pull is let into the stile, and follows the original screen.
export function shoji52(b,s){
 const x=-.192*s
 b.box(0,.173,.046,.786,.096,.038,deep)
 b.box(0,.456,.045,.784,.045,.042,wood)
 b.box(0,.48,.049,.781,.012,.04,edge)
 for(const t of [-1,1])b.box(.377*t,1.426,.038,.04,2.603,.046,wood)
 b.box(x,1.146,.052,.076,.292,.032,wood)
 b.box(x,1.146,.067,.055,.238,.014,iron)
 b.box(x,1.146,.074,.033,.18,.006,0x1e1d1b)
 b.box(x+.021*s,1.146,.077,.009,.184,.016,0x826443)
 for(const k of [-1,1])b.beam([x,1.146+k*.102,.072],[x,1.146+k*.102,.078],.007,brass,6)
}
// Work around the authored shaft and posts. The outside end of the grip
// finishes 86 mm ahead of the post, even at the bottom of the stroke.
export function handwheel52(b){
 const pi=Math.PI,rim=[]
 for(let k=0;k<30;k++){
  const a=2*pi*k/30,row=[]
  for(let j=0;j<8;j++){
   const theta=pi*j/4,r=.197+.018*Math.cos(theta)
   row.push(b.pt(r*Math.cos(a),r*Math.sin(a),.122+.019*Math.sin(theta),iron,.96+.24*Math.sin(theta)))
  }
  rim.push(row)
 }
 for(let k=0;k<30;k++)b.band(rim[k],rim[(k+1)%30])
 for(let k=0;k<6;k++){
  const a=pi*k/3-Math.PI/6
  b.beam([.051*Math.cos(a),.051*Math.sin(a),.122],[.192*Math.cos(a),.192*Math.sin(a),.122],.016,brass,6,.011,false)
 }
 const hub=(x,a,z,r,c,n=10,R=r)=>b.beam([x,0,a],[x,0,z],r,c,n,R)
 hub(0,.073,.152,.071,0x3c4541,12,.064)
 hub(0,.152,.164,.048,0x896134,12)
 hub(0,.164,.181,.031,0x554433,6)
 hub(0,-.149,-.092,.069,iron)
 b.beam([0,0,-.121],[.187,0,-.121],.024,0x56635c,6,.019)
 hub(.187,-.092,-.149,.034,brass,8)
 hub(.187,-.149,-.269,.027,0x72432b,9,.033)
 hub(.187,-.269,-.276,.032,brass,8)
}
