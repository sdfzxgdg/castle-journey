import {cycle as wingCycle} from './dune/sailplane.mjs.js'
import {pins} from './routes.mjs.js'
import {lap77} from './floatplane.mjs.js'
import {callMountain,resetMountain,handIron} from './highlands52.mjs.js'
// The stop, facing direction, set dressing and local controls all share
// these offsets. Optional encounters are repeatable, no progression flags.
const stops=[
 [0,-24,-36,-39,-98,-.245,'牧場木籬','驚起草原上的鳥群','白鳥沿湖轉向了'],
 [1,18,25,-42,27,-.15,'跑道觀測席','揮旗試飛','飛機正沿跑道加速，往山谷飛去'],
 [2,4,33,0,72,-.55,'礦場調度台','放行運礦車','礦橋已開放　·　東月台可搭車'],
 [5,19,-26,46,-104,-.072,'灣內訊號旗','送水上飛機出海','看水上飛機越過灣口'],
 [8,31,-23,24,-78,-.091,'風車村曬穀場','放出滑翔翼','滑翔翼正沿斜坡爬升'],
 [10,9,-10,0,-35,-.50,'雪嶺候車亭','呼叫纜車','雪嶺升降機靠站　·　再按 E 去月台'],
 [11,-38,38,60,7,-.255,'燈塔望台','點亮信號燈','燈束在山海之間巡迴'],
 [12,-36,-20,-78,-102,.054,'背風潟湖','揚旗招回帆船','帆船繞過礁棚，回到靜水裡'],
 [13,0,32,-78,-42,-.351,'峽谷風架','放飛長尾風箏','風箏指向風蝕拱　·　再按 E 去乾河床升測風球'],
 [14,-12,20,-85,-9,.012,'蘆岸籬門','喚鳥迎潮','潮水蓋過沙脊　·　再按 E 循棧道去渡口'],
 [15,-16,7,-45,12,.074,'石塔鐘索','敲響古鐘','鐘聲傳進拱門　·　再按 E 沿旋梯登塔'],
 [17,-27,29,-55,65,-.135,'船塢調度台','吊裝貨物','吊臂升起，貨箱往船艙移動'],
 [18,18,2,38,2,-.096,'水輪爐台','拉動鼓風桿','水輪轉動了　·　去看工匠，或往橋邊找洗砂槽'],
 [19,-9,-23,2,-62,-.241,'飯店前庭','鳴鐘迎接渡船','渡船進港了。往茶室走，先在玫瑰架下等一等。'],
 [20,5,-23,-21,-48,-.577,'西坡索道站','啟動運貨索道','貨斗下山了　·　再按 E 前往索塔發車'],
 [23,-16,-6,-32,-5,-.22,'白砂井欄','提起泉水','井桶升起，石拱後面還有一座菌林']
]
export const visits=stops.map(([id,u,v,a,b,pitch,label,task,message])=>{
 const [,x,z,y]=pins[id]
 return {id,u,v,x:x+u,z:z+v,y,look:Math.atan2(a-u,b-v),pitch,label,task,message}
})
export const outing=p=>visits.find(q=>(p.x-q.x)**2+(p.z-q.z)**2<156**2&&Math.abs(p.y-q.y)<85)
export const reached=(p,q)=>!!q&&Math.hypot(p.x-q.x,p.z-q.z)<3&&Math.abs(p.y-q.y)<5
const moments=new Map()
export function cue(p,t){
 const delivery=handIron(p,t)
 if(delivery){moments.set(18,t);return delivery}
 const stop=outing(p)
 if(!reached(p,stop))return null
 if(stop.id===5&&elapsed(5,t)<lap77)return {...stop,message:elapsed(5,t)<25?'水上飛機正越過灣口　·　可接手試飛':'水上飛機沿白岩回航，等它繫上浮標'}
 if(stop.id===8&&elapsed(8,t)<wingCycle)return {...stop,message:elapsed(8,t)<27?'滑翔翼正借海風繞過谷口':'等轉台把滑翔翼接回來'}
 if(t-(moments.get(stop.id)??-Infinity)>1.1){moments.set(stop.id,t);callMountain(stop.id,t)}
 return stop
}
export const elapsed=(id,t)=>moments.has(id)?Math.max(0,t-moments.get(id)):1e5
export const wingWait=t=>Math.max(0,wingCycle-elapsed(8,t))
export const endMoment=id=>moments.delete(id)
export const quiet=()=>{moments.clear();resetMountain()}

