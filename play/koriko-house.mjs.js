// The room and the staircase are in studio/koriko.py (local metres, +z seaward).
// The vehicle solver always sees the terrain and a solid envelope. The
// pedestrian solver alone may resolve two walkable floors at the same x,z.
import {bench} from './art/window-bench109.mjs.js'
export const X=5140,Z=4510,shop=18.068,upper=21.626,rise=(upper-shop)/20
export const seaSteps=bench(14.91,upper,18.178,0,3.96,4)
const entry=16.26,exit=10.86,pitch=.27,rail=22.214
export const insideBakery=(x,z)=>x>=11.5&&x<24.5&&z>7.5&&z<18.5
export const stairwell=(x,z)=>x>rail&&x<=24.23&&z>exit&&z<entry
export function bakeryFloor(x,z,y){
 if(!insideBakery(x,z)||y<17.76||y>22.45)return null
 if(stairwell(x,z)){
  const n=Math.min(20,Math.ceil((entry-z)/pitch))
  return {kind:'ground',water:null,y:shop+n*rise,jumpable:false}
 }
 // Pick the current floor, even directly UNDER the landing. Reject all
 // lateral arrivals at the stair via the actual guard rails in bakeryWalls.
 return {kind:'ground',water:null,y:y>20.98?seaSteps.floor(x,z):shop,jumpable:false}
}
export function bakeryWalls(wall){
 // Split the ceiling into the same three pieces as the timber deck. Real
 // wall, fascia and floor collisions also keep the orbit camera in the room.
 const block=(x0,x1,z0,z1,y0,y1)=>wall((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y0,y1)
 for(const [x0,x1,z0,z1] of [[11.5,rail,7.5,18.5],// End the underside inside the nosing: the 30 cm foot capsule
 // overlaps the next 27 cm tread just before its sole rises.
 [rail,24.5,7.5,exit-.041],[rail,24.5,entry,18.5]]){
  block(x0,x1,z0,z1,21.26,upper-.005)
 }
 block(11.5,24.5,7.5,18.5,24.61,31.22)
 for(const [x0,x1,z0,z1] of [[11.5,11.74,7.5,18.5],[24.24,24.5,7.5,18.5],[11.5,24.5,7.5,7.74],[11.5,24.5,18.24,18.5]]){
  block(x0,x1,z0,z1,21.13,24.79)
 }
 // The inner stringer and full-height side screens are closed underneath.
 block(22.139,22.289,10.77,16.37,18,22.65)
 block(22.21,24.25,16.25,16.39,21.52,22.65)
 block(12.04,22.53,7.66,9.14,18,20.88)
 block(12.15,12.88,7.84,9.97,18,19.44)
 block(22.60,23.55,7.84,10,18,19.57)
 // Loft furniture, never projected down onto the customers below.
 block(12.03,13.88,8.37,11.49,upper-.04,22.81)
 block(14.64,16.05,7.81,8.78,upper-.04,22.54)
 block(17.03,20.40,7.81,8.69,upper-.04,22.6)
 block(17.68,18.62,8.58,9.56,upper-.04,22.65)
 block(12.0,12.78,15.45,17.41,upper-.04,22.53)
 block(17.25,19.15,17.21,18.25,upper-.04,22.7)
 block(19.61,21.52,17.57,18.26,upper-.04,22.48)
}
export const stairGoal=Object.freeze({x:X+14.25,z:Z+17.364,label:'閣樓海窗',pitch:.116,look:-.066,loft:true})
export function onStairs(p){
 return insideBakery(p.x-X,p.z-Z)&&p.y>shop+.10&&p.y<upper+.62
}
export const landingHint=p=>p.x>X+20.55&&p.x<X+24.21&&p.z>Z+13.93&&p.z<Z+18.24&&p.y>=17.8&&p.y<18.29
// Only intercept the indoor part of the walk. Keep steering toward the
// middle of the long tread run. Turn on the flat landing, away from the rail.
export function viaBakery(p,up){
 const x=p.x-X,z=p.z-Z
 if(!insideBakery(x,z)||p.y<17.8||p.y>upper+.62)return
 const go=(a,b)=>{const yaw=Math.atan2(a-x,b-z);return {yaw,footYaw:yaw,boost:false}}
 if(up){
  if(p.y<shop+.1&&x<22.91)return x<21.99&&z<16.92?go(21.43,17.21):go(23.21,17.21)
  if(p.y<upper-.05||x>22.1&&z>9.83)return go(23.22,9.48)
  if(x>21.41)return go(20.98,9.42)
  if(Math.hypot(x-14.25,z-17.364)<.389)return {drive:0,strafe:0,yaw:stairGoal.look,arrived:true}
  return go(14.25,17.364)
 }
 if(p.y>upper-.07&&z>16.485&&x>21.58)return z>17.11?go(x,17.02):go(21.29,17.041)
 if(p.y>upper-.07&&x<22.87){
  // Route out of the recesses between the chest and bed, round the
  // writing chair and across the rug. No waypoints through furniture.
  if(x>14.56&&x<17.11&&z>16.764)return go(x,16.626)
  if(x<14.31&&z>11.58)return go(14.7,12.28)
  if(x<14.2&&z<8.38)return go(14.27,8.072)
  if(x<14.52&&z<9.14)return go(14.26,9.41)
  if(x>16.12&&x<16.88&&z<9.06)return go(16.54,9.32)
  if(x<18.97&&z<10.23)return go(x,10.68)
  if(x<19.26)return go(19.97,10.56)
  if(x<21.92&&z>10.08)return go(21.39,9.45)
  return go(23.21,9.56)
 }
 if(p.y>shop+.11||x>22.61&&z>15.55&&z<16.93)return go(23.21,17.24)
 if(x>21.79&&z>16.72)return go(21.52,17.17)
}
