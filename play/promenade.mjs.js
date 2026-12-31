// Outdoor rooms along the walk from the bakery down to the signal station.
import {parcel} from './atlas.mjs.js'
const {sin,cos,PI,hypot}=Math
const ivory=0xffecc3,terra=0xb05c38,gold=0xe4a537,wood=0x72412a,oak=0xad7141,blue=0x28636a,iron=0x284341
export function quayLife(a){
 const {add,box,h,hit,line,shade,rand,pick}=a
 // Shop fittings. The old wall of identical loaves is interrupted by an oven and tins.
 const q=18
 for(let j=0;j<8;j++){
  const u=14.4+j*1.03
  box(u,q+.518,11.077,.89,.689,.045,0x8e4526,0,0,0,90)
  box(u,q+.516,11.104,.726,.54,.02,0x683622,0,0,0,90)
  box(u,q+.816,11.139,.27,.031,.031,gold,0,0,0,90)
 }
 for(const y of [.167,.919])box(18,q+y,11.113,8.23,.09,.12,oak,0,0,0,105)
 for(let x=12.4;x<24.6;x+=2.7)box(x,q+3.29,13,.19,.17,10.89,wood)
 for(let j=0;j<3;j++){
  const z=9.88+j*3.02
  box(18,q+3.18,z,12.9,.16,.18,wood)
 }
 for(let i=0;i<35;i++){
  box(12+.35*i,q+.614,7.83,.337,1.25,.109,pick([wood,0x7d4631,0x6d4439]))
 }
 // A shallow brick arch above a dark iron door.
 const ox=21.21
 box(ox,q+1.47,8.332,2.396,2.98,.132,0x894331)
 for(let j=0;j<17;j++){
  let f=PI*j/16
  box(ox+cos(f)*1.024,q+1.16+sin(f)*1.024,8.56,.29,.196,.36,pick([terra,0xad4d2a,0xc77242]),0,0,f,115)
 }
 add('round',ox,q+1.172,8.45,.925,.161,.925,iron,0,PI/2)
 box(ox,q+.87,8.479,1.83,.637,.17,iron)
 box(ox,q+.72,8.811,2.42,.155,.86,0xc29e7c)
 for(let i=-2;i<=2;i++)add('ball',ox+i*.279,q+1,8.561,.19,.062+(i%3+2)*.037,.047,0xeb7434,0,0,.3,100)
 // A striped runner with a woven border.
 box(17.54,q+.088,13.445,6.89,.014,2.83,0x9b4335)
 for(let s of [-1,1]){
  for(let k=0;k<2;k++)box(17.54,q+.099,13.445+s*(1.17+.095*k),6.7,.006,.042,0xedbe75)
  for(let k=-8;k<=8;k++)box(17.54+k*.375,q+.099,13.445+s*.966,.137,.008,.137,0xd7955f,.75)
 }
 // Twin herb pots at the outer entrance.
 for(let z of [9.54,16.4]){
  add('round',10.97,18.39,z,.41,.75,.41,terra);hit(10.97,z,.41,1)
  add('round',10.97,18.743,z,.458,.113,.458,0xdb8759)
  add('leaves',10.97,18.98,z,.733,.55,.732,0x6e8b21,0,0,0,190)
 }
 // Broad cloth pennants high over the two crossings; room for people underneath.
 for(let z of [41.6,71.83,101.5]){
  const y=h(0,z)+7.15
  for(let j=-13;j<=12;j++){
   const d=j*.862,f=t=>y-1.37*cos(t*PI/23)
   line(d,f(d),z,d+.862,f(d+.862),z,.021,iron,225)
   if(j%2===0)continue
   const x=d+.41,c=pick([0x9e2e20,ivory,0xe5ab45,blue])
   for(let k=0;k<5;k++)box(x,f(x)-.074-k*.122,z+k*.027,.61-k*.113,.135,.047,c,0,-.17,-.13*sin(j),216)
  }
 }
 // Bays by the road with plane trees and low stone wells.
 for(const s of [-1,1])for(const z of [31,54,80,101,120]){
  const x=s>0?({31:18.97,54:16.842,80:16.94}[z]||8.65):-8.65,u=h(x,z)
  if(s<0&&z===31)continue
  add('round',x,u+.089,z,.933,.536,.933,0xc9a77d)
  add('round',x,u+.416,z,1.023,.158,1.023,ivory)
  add('round',x,u+.49,z,.855,.054,.855,0x483424)
  line(x,u+.38,z,x+.11,u+3.46,z,.164,wood)
  hit(x,z,.87,3.82)
  for(let k=0;k<5;k++){
   const f=k*2.391,j=x+1.01*sin(f),v=z+.93*cos(f),y=u+3.94+rand()
   line(x,u+2.13,z,j,y,v,.081,wood,231)
   add('bush',j,y,v,1.47,1.47,1.37,pick([0x839135,0x678530,0x718b26]))
   add('leaves',j,y,v,1.61,1.6,1.49,0x8eaa43,f,0,0,213)
  }
  for(let k=0;k<6;k++){
   const f=k*1.047
   add('bush',x+.6*sin(f),u+.61,z+.6*cos(f),.31,.24,.31,0x56842b)
  }
 }
 for(const [x,z,c] of [[-11,36,terra],[11.35,53,blue],[-11,82,0xeaac37],[12,118,0xb13127],[-13,118,blue]]){
  const y=h(x,z)
  for(let i=0;i<9;i++){
   box(x,y+2.98,z-2+i*.499,3.95,.076,.504,i%2?c:ivory,0,0,-Math.sign(x)*.144)
   box(x-Math.sign(x)*1.943,y+2.52,z-2+i*.499,.07,.38,.504,i%2?c:ivory)
  }
  for(let k of [-1,1]){
   for(let j of [-1,1])box(x+j*1.48,y+1.33,z+2.06*k,.124,3.68,.124,wood)
   box(x,y+.74,z+2.07*k,3.16,.189,.075,oak)
  }
  box(x,y+.18,z,3.08,1.47,4.22,wood)
  parcel(5140+x,4510+z,3.25,4.32,y-1,y+3.21)
  for(let i=0;i<4;i++){
   const k=z-1.5+i,fruit=[0xf7b727,0xb42f23,0x75a43b,0xe27837][i]
   box(x,y+.986,k,3.22,.231,.94,oak)
   for(let j=0;j<18;j++)add('rock',x+(j%6-2.5)*.388,y+1.14+rand()*.078,k+Math.floor(j/6)*.31-.314,.16,.164,.169,fruit,j,0,0,129)
  }
 }
}
