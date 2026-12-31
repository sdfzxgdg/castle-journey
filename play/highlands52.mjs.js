// Local prompts take over only after a voluntary call at the old
// dispatch point or after the traveller walks onto the platform.
import {mine,pass,west,westPath,cut,cutPath,forge,forgePath,quayPath,minePath,ironLook,passPath,shoulder,snowLook,platform,stairY} from './ore-topology.mjs.js'
const {max,min,abs,hypot,atan2,PI}=Math
const commands=new Map()
export const mountainCall=id=>commands.get(id)
export const callMountain=(id,time)=>{if(id===2||id===10||id===13||id===18||id===20)commands.set(id,time)}
export const anvil={id:18,x:forge.x+forgePath[1][0],z:forge.z+forgePath[1][1],y:89,
 look:2.412,pitch:.10,label:'水輪下的鐵砧',task:'把打好的鐵坯送過橋',message:'鐵坯已送上推車　·　看推車過橋'}
export function handIron(p,t){
 if(p.x>5549&&commands.has(18)&&abs(p.y-89)<.58&&hypot(p.x-anvil.x,p.z-anvil.z)<1.588){
  commands.set('load',t);return anvil
 }
 return null
}
export const loadingAge=t=>commands.has('load')?max(0,t-commands.get('load')):1e5
export const resetMountain=()=>commands.clear()
const mark=(line,row,label,look)=>({x:line.x+row[0],z:line.z+row[1],look,label})
let lines
function build(path){
 const via=(line,points,label,look)=>({id:line.id,line:path(points.map(([x,z])=>[x+line.x,z+line.z])),goal:mark(line,points.at(-1),label,look)})
 return {
  stairs:via(mine,minePath,'礦橋東月台',0),
  ore:via(mine,ironLook,'西坑礦光',2.751),
  tram:via(pass,passPath,'雪嶺上站',PI/2),
  switchbacks:via(pass,shoulder,'融雪溪下站',PI/2),
  gorge:via(pass,snowLook,'冰澗鐵橋',.548),
  ledge:via(west,westPath,'西海索塔',-1.673),
  portal:via(cut,cutPath,'風蝕拱外的乾河床',.55),
  mill:{...via(forge,forgePath,'鐵砧',1.77),goal:anvil},
  quay:via(forge,quayPath,'炭舟河埠',-1.021)
 }
}
export function highTrip(p,s,path){
 if(!s||s.mini||s.profile==='sky')return null
 if(p.x>6992&&p.x<7156&&p.z>1047&&p.z<1184&&commands.has(13)&&hypot(s.x-cut.x,s.z-cut.z)<88){
  if(!lines)lines=build(path)
  return lines.portal
 }
 if(p.x>5540&&p.x<5612&&p.z>3603&&p.z<3642&&hypot(s.x-forge.x,s.z-forge.z)<94){
  if(!commands.has(18))return null
  if(!lines)lines=build(path)
  return commands.has('load')?lines.quay:lines.mill
 }
 if(p.x>2718&&p.x<2834&&p.z>2592&&p.z<2624&&commands.has(20)&&hypot(s.x-west.x,s.z-west.z)<92){
  if(!lines)lines=build(path)
  return lines.ledge
 }
 if(p.x<3096||p.x>3857)return null
 const x=p.x-mine.x,z=p.z-mine.z
 if(x>=-74&&x<38&&z>23.36&&z<86&&hypot(s.x-mine.x,s.z-mine.z)<106){
  const y=stairY(x,z),upper=y!=null&&abs(p.y-y)<.741
  if(!upper&&!commands.has(2))return null
  if(!upper&&(z>63||x< -7||x>28))return null
  if(!lines)lines=build(path)
  return upper&&z>65.38&&x<19.727?lines.ore:lines.stairs
 }
 if(abs(p.x-pass.x)<41&&p.z<pass.z-6.45&&p.z>pass.z-201.83&&hypot(s.x-pass.x,s.z-pass.z)<101){
  const v=p.z-pass.z
  if(!commands.has(10)&&v>-28)return null
  if(!lines)lines=build(path)
  return (v< -167.49||v< -165.28&&p.x-pass.x< -20.116)?lines.gorge:v< -36.1||p.x-pass.x< -3.2?lines.switchbacks:lines.tram
 }
 return null
}
function follow(line,p,back,snap=.183){
 const {offset,k}=line.near(p),d=back?k:line.end-k
 const q=line.at(k+(back?-1:1)*(offset>1.21?.372:.951))
 return {offset,d,heading:atan2(q.x-p.x,q.z-p.z),done:d<snap&&offset<.474}
}
export function highWalk(trip,p,back,input){
 const {line,goal}=trip
 let q=follow(line,p,back),ridge=trip===lines.stairs
 const dist=back?hypot(p.x-line.at(0).x,p.z-line.at(0).z):hypot(p.x-goal.x,p.z-goal.z)
 if(back&&q.done){
  if(trip===lines.gorge)q=follow(lines.switchbacks.line,p,true)
  else if(trip===lines.switchbacks)q=follow(lines.tram.line,p,true)
  else if(trip===lines.quay){commands.delete('load');q=follow(lines.mill.line,p,true)}
  else if(trip===lines.ore){q=follow(lines.stairs.line,p,true);ridge=true}
 }
 if(!back&&dist<.42)return {drive:0,strafe:0,boost:false,arrived:true,yaw:goal.look,pitch:trip===lines.gorge?-.324:trip===lines.portal?-.5:trip===lines.ledge?-.178:trip===lines.mill?.10:.014}
 if(back&&(trip===lines.stairs||trip===lines.tram||trip===lines.ledge||trip===lines.portal||trip===lines.mill)&&dist<.661){
  // Drop below the switch threshold on the way to the ordinary foot
  // solver. Leave the visible dispatch signal available for a later trip.
  commands.delete(trip.id)
  return {drive:1,yaw:PI,footYaw:PI,boost:false,pitch:.018}
 }
 const pitch=trip===lines.ledge?(p.x-west.x< -78?-.178:p.x-west.x< -24?(back?-.157:.133):(back?.138:-.165)):ridge?(back?.241:-.194):trip===lines.switchbacks?(back?-.11:.174):.009
 const u=!back&&trip===lines.mill?max(0,min(1,(4.771-dist)/3.2)):!back&&trip===lines.portal?max(0,min(1,(10-dist)/8)):!back&&trip===lines.gorge?max(0,min(1,(9-dist)/7)):!back&&trip===lines.ore?max(0,min(1,(6-dist)/4.73)):0
 const yaw=q.heading+atan2(Math.sin(goal.look-q.heading),Math.cos(goal.look-q.heading))*u*u*(3-2*u)
 const bend=trip===lines.gorge&&back&&q.d>4.56&&q.d<9.49
 return {drive:1,strafe:0,yaw,footYaw:q.heading,pitch:pitch-(trip===lines.gorge?.333:trip===lines.portal?.504:trip===lines.mill?-.091:0)*u,boost:!!input.boost&&!bend&&q.d>2&&q.offset<.84}
}
