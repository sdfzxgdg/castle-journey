import {landing} from './landings.mjs.js'
import {southPier,berthThrottle} from './sky-approach52.mjs.js'
import {pins} from './routes.mjs.js'
import {height,waterY,collision} from './atlas.mjs.js'
// Recommendations only. Never gate progression or overwrite a save on route changes.
export const circuit=[0,1,16,3,14,9,20,2,10,23,8,13,15,22,7,18,4,19,5,12,17,21,6,11]
export const routes=[
 [0,1,16,3,14,0],[14,9,20,2,10,3],[10,23,8,13,15,22,7,18,4],
 [4,19,5,12,17,1],[17,12,19,5],[5,21,6,11,15]
]
export const nearby=i=>{
 const next=new Set()
 for(const row of routes){
  for(let j=0;j<row.length;j++)if(row[j]===i){
   if(row[j+1]!=null)next.add(row[j+1])
   if(row[j-1]!=null)next.add(row[j-1])
  }
 }
 return [...next]
}
// Offsets in the local frame. Water levels, tower height and clearance matter more than pin altitude.
const approach=[
 [-108,162,76],[-141,-139,84],[31,132,113],[-83,121,54],[75,340,128],
 [-81,-259,130],[108,171,99],[-79,128,71],[-54,182,99],[483,883,214],
 [27,-127,95],[-121,-168,106],[-101,-212,94],[-32,168,123],[-143,74,57],
 [118,133,103],[-95,147,65],[85,173,73],[119,111,72],[-127,151,68],
 [-103,112,84],[0,-174,84],[173,0,90],[-37,145,81]
]
export function stationStart(id,south=false){
 if(id===9&&south===true)return {x:southPier.x,y:1210,z:3630,yaw:Math.PI,pitch:.34,mode:'air',profile:'top',aim:id,southGate:true}
 const {x:cx,z:cz}=landing(id), [dx,dz,lift]=approach[id]
 const sea=(x,z)=>Math.max(height(x,z),waterY(x,z))
 const datum=id===9?810:sea(cx,cz)
 const x=cx+dx,z=cz+dz,dist=Math.hypot(dx,dz)
 let y=datum+lift
 for(let n=0;n<=32;n++)y=Math.max(y,sea(cx+dx*n/32,cz+dz*n/32)+32)
 for(let i=0;i<60;i++){
  let clear=true
  for(let j=0;j<=64;j++){
   if(collision(cx+dx*j/64,y-2,cz+dz*j/64,7,17)){clear=false;break}
  }
  if(clear)return {x,y,z,yaw:Math.atan2(-dx,-dz),pitch:id===9?-.043:Math.atan2(y-datum-7,dist)+.035,mode:'air',profile:'top',aim:id}
  y+=4
 }
 throw Error('no overhead approach '+id)
}
export function guideLeg(start,s,aim,input){
 if(!start||s.mode!=='air'||s.mini||aim!==start.aim||input.strafe||input.rise||Math.abs(s.y-start.y)>.45)return null
 const {x:cx,z:cz}=start.southGate?southPier:landing(aim),x=cx-s.x,z=cz-s.z
 const {yaw}=start
 if(Math.abs(x*Math.cos(yaw)-z*Math.sin(yaw))>2.5||x*Math.sin(yaw)+z*Math.cos(yaw)<-2)return null
 if(input.drive<=0)return {idle:true}
 const gap=Math.hypot(x,z)
 if(start.southGate)return {travelYaw:yaw,drive:berthThrottle(s,x*Math.sin(yaw)+z*Math.cos(yaw)),boost:gap>110}
 return {travelYaw:yaw,drive:gap>4.92?1:0,boost:aim===9&&gap>145}
}
