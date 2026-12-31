import {elapsed,outing,reached} from './outings.mjs.js'
import {harbour} from './inlets.mjs.js'
// These are optional walks after the original interaction. No trip, target,
// save, Q/C route or flight is started for the player.
const sites=[
 [11,59.87,13.1,.036,.159,'東岬信號室',[60,7,9.38,9.38],'信號室　·　南窗看海流'],
 [17,-73.56,12.85,-2.29,.094,'滑道旁修船工場',[-74,4,19.6,23],'工場內　·　向南望見吊船台'],
 [12,-74.42,21.42,-2.99,.035,'潟湖織網亭',[-78,23,12,7.4],'織網亭　·　朝礁口看帆船'],
 [19,7.58,-54.68,.012,.043,'旅館臨海茶室',[2,-61,11.34,10.48],'海景茶室　·　向南看泊地'],
 [5,41.12,-21.9,-2.85,.013,'白岩下的營帳',[46,-20,9.41,6.34],'營帳內　·　從信號旗駕駛水上飛機']
]
const table=new Map()
for(const [id,u,v,look,pitch,label,[x,z,w,d],place] of sites){
 const base=harbour(id)
 table.set(id,{x:x+base.x,z:z+base.z,w,d,place,to:{x:u+base.x,z:v+base.z,look,pitch,label}})
}
const byTower=p=>p.x>9395&&p.x<9742&&p.z>2681&&p.z<3005&&p.y>180&&p.y<202
export function insidePort52(p){
 if(byTower(p))return (p.x-9640)**2+(p.z-2817)**2<9.39**2
 if(p.z<5125||p.z>6590||p.y>16||p.y<0)return false
 for(const zone of table.values())if(Math.abs(p.x-zone.x)<zone.w&&Math.abs(p.z-zone.z)<zone.d)return true
 return false
}
export function coastRoom52(p,t){
 if(!p||((p.z<5060||p.y>21)&&!byTower(p)))return null
 const spot=outing(p)
 if(!spot)return null
 const site=table.get(spot.id)
 return site&&elapsed(spot.id,t)<1e5?site.to:null
}
export function coastHint52(p,t){
 if(!p||((p.z<5060||p.y>21)&&!byTower(p)))return null
 const spot=outing(p),site=table.get(spot?.id)
 if(!site)return null
 if(insidePort52(p))return site.place+'　·　V 看景　·　W + Q 回堡'
 const now=elapsed(spot.id,t)
 if(now<1.25||now>=1e5)return null
 const repeat=reached(p,spot)?(spot.id===5?'E 重播　·　J 駕機　·　':'E 再次互動　·　'):''
 return repeat+'沿路去'+site.to.label+'　·　W + Q 回堡'
}
