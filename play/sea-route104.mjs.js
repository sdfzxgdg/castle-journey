import {path} from './paths.mjs.js'
// Soundings run from the bow to the side entrance. Leave the centre
// meridian available for the short return and the existing dive lesson.
export function driftRoute(port,origin,returning=false){
 const points=[[port.x,port.z,.75,'母堡船首'],[8064,4500,7,'雙燈淺灘'],[8100,4506,8,'雙燈淺灘'],[8144,4511,13,'水母浮庭'],[8182,4515,26,'水母浮庭'],[8242,4542,43,'青藍裂谷'],[8262,4598,44,'青藍裂谷'],[8238,4643,33,'古魚洄游帶'],[8208,4670,24,'古魚洄游帶'],[8170,4684,22,'海扇草坡'],[8138,4684,23,'海扇草坡'],[8095,4688,11,'東側礁隙'],[8054,4688,11,'東側礁隙'],[8040,4688,19,'東側礁隙']]
 if(Math.abs(origin.z-4688)>1)points.push([8040,origin.z,46,origin.label])
 // Rejoin the centre of the outbound channel before the twin lights.
 // This keeps the deployed fins clear of both pillars and the moored hull.
 if(returning&&port.z<4524){
  const k=(4524-port.z)/(4560-port.z)
  points.splice(1,1,[port.x+(8040-port.x)*k,4524,7,'雙燈淺灘'],[8052,4535,9,'雙燈淺灘'],[8074,4524,9,'雙燈淺灘'])
 }
 const line=path(points),marks=points.map(([x,z,d,name])=>({x,z,d,name,k:line.near({x,z}).k}))
 const at=k=>Math.max(1,marks.findLastIndex(m=>m.k<k)+1)
 function trim(k){
  const i=Math.min(marks.length-1,at(k)),a=marks[i-1],b=marks[i]
  return a.d+(b.d-a.d)*Math.max(0,Math.min(1,(k-a.k)/(b.k-a.k)))
 }
 return {line,trim,target:origin,look:6,station(p,back){
  const {k}=line.near(p),i=Math.min(marks.length-1,at(k))
  const m=marks[back?i-1:i],q=line.at(k+(back?-1:1)*26)
  return {...q,label:m.name}
 }}
}
