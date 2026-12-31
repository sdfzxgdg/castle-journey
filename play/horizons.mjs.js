import {holdTrail} from './art/homestead.mjs.js'
import {keepTrail} from './landings.mjs.js'
import {pins} from './routes.mjs.js'
import {waterY} from './atlas.mjs.js'
// Rebuild the silhouettes from the same anchors as navigation. Supports are
// variable in length. Water, cables and the tops of decks stay level.
export function horizons({site,at,ground,sapling,hit,face,box,beam,cone,blob,ao,house,fir,flag,mill,sail,giant,frame,hedge}){
 const {cos,sin,PI,abs,max,min}=Math
 const chalk=0xeee3bf,wood=0x735139,iron=0x464852,rust=0xae4828,pine=0x224f47,sea=0x348e92
 let seed,isDowns=false
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const region=(id,name,f)=>{isDowns=id===0;seed=9017+id*97;site(name,pins[id][1],pins[id][2],f)}
 const pillar=(x,z,top,w,c)=>{
  const y=ground(x,z)-1
  if(y>=top)return
  box(x,y,z,w,top-y,w,c);hit(x,z,w*.64,top,y)
 }
 function grove(x,z,r,h,palm=false){
  const y=ground(x,z)
  if(y<.5)return
  const dx=(random()-.5)*.26*h
  if(palm)beam([x,y-.5,z],[x+dx,y+h,z],.053*h,wood)
  if(palm){
   for(let i=0;i<9;i++){
    const a=2.399*i,u=r*cos(a),v=r*sin(a)
    const o=[x+dx,y+h,z],l=[o[0]+u*.57-v*.15,y+h+.15*r,z+v*.57+u*.15],b=[l[0]+v*.3,l[1],l[2]-u*.3]
    const e=[o[0]+u,y+h-r*(.11+.38*random()),z+v]
    face(i%2?0x3a7148:0x578d37,[o,l,e,b])
   }
  }else{
   const phase=random();for(let i=1;i<6;i++)random()
   if(x>=-120&&x<=80&&z>=-128&&z<=-88&&holdTrail(1500+x,6530+z,3.4)&&r>4&&isDowns)return
   sapling(x,z,r,h,phase)
  }
  hit(x,z,h*.055,y+h,y-.5);ao(x,z,r*1.6,r)
 }
 function ribbons(x,z,a,w,length,colors,n){
  at(x,z,a,()=>{
   const strip=w/n
   for(let i=0;i<n;i++){
    const color=colors[i%colors.length]
    const lateral=(t,q)=>-w/2+(i+q)*strip+3.8*sin(t*.045)
    const point=(t,q)=>{const u=lateral(t,q);return [u,ground(u,t)+.22,t]}
    const edge=length*(.42+.08*random())
    for(let t=-edge;t<edge;t+=4)face(color,[point(t,0),point(t+4,0),point(t+4,.86),point(t,.86)],.91+.08*random())
   }
  })
 }
 // Grassland, airstrip and the approach to the red plateau.
 region(0,'草原・沿湖牧場',()=>{
  for(let [x,z,l,a] of [[-119,-19,47,.65],[53,-97,56,-.36],[160,82,69,.4]])hedge(x,z,l,a)
  mill(-138,-32,1.04,.13)
  for(let i=0;i<13;i++)grove(-120+i*16,-108+18*sin(i*.65),4+random()*5,8+random()*7)
 })
 region(1,'飛行場・引導風帶',()=>{
  at(0,0,PI/3,()=>{
   for(let s of [-1,1]){
    flag(s*126,-37,14,rust,true)
   }
   for(let i=0;i<9;i++){
    const x=i*22-125,z=-71-5*cos(i*.67)
    // The meadow road crosses this windbreak diagonally in runway space.
    if(abs(x-z)>34)grove(x,z,5,10+random()*4)
   }
   ribbons(-33,-126,.06,187,67,[0xcbaa42,0xdabe68,0x9caa46],29)
  })
 })
 region(20,'西坡・越嶺索道',()=>{
  // Freight towers and cable are measured together in art/cabletrail.
  house(-48,-9,31,17,2,-.28,0x353d41,0xb97a4d)
  flag(32,23,18,rust,true)
 })
 region(23,'白沙井・井台與風蝕石門',()=>{
  // The visible draw-well, supports, moving rope, and every palm
  // own their exact footprints in dune/apron52-way.
  ao(-32,-9,7.82,7.17)
 })
 // The heartwood trees and wet-shore plants own the lake. A second set of
 // polygon trees and decorative floating discs would obscure their silhouettes.
 // Dry and wet horizons use different silhouettes, not repeated house sets.
 region(14,'潮汐莊園・水岸林帶',()=>{
  for(let i=0;i<36;i++){
   let x=-104+random()*46,z=112*sin(i*2.39)
   if(z< -49||z>52)grove(x,z,4+random()*4,7+random()*7)
  }
  for(let i=0;i<70;i++){
   let z=180*random()-90,x=-174
   while(x<-53&&ground(x,z)<.21)x+=3
   if(ground(x,z)>2.8)continue
   for(let j=0;j<7;j++){
    const xx=x+random()*3,y=ground(xx,z),h=1.6+random()
    // The exposed bar carries footsteps at low tide. The near bank has
    // its own reed beds. Only sparse distant stems belong to this pass.
    if(abs(xx-z+84)<7.8||xx>-60&&z<38)continue
    beam([xx,y,z],[xx+.29+.12*sin(j),y+h,z+.19+.164*cos(i+j)],.026,0x8a873b)
   }
  }
 })
 region(18,'鐵村・炭林',()=>{
  for(let i=0;i<29;i++)grove(198+19*sin(i),i*8-112,5+random()*3,8+random()*5)
 })
 region(11,'東岬・雙翼風標',()=>{
  for(const [x,z,h] of [[-63,44,15],[1,38,9.7],[86,35,12.6]])flag(x,z,h,0x277893,true)
 })
}
