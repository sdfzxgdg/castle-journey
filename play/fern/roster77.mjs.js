// Original travellers only. Site coordinates are walkable places, distinct
// from the flags, doors and their assisted return paths. The lamplighter is
// local to the other side of the tunnel and has no exterior coordinate.
const notes=[
 [1,'鉚釘','雪山礦城・調度台',3191.88,355,2453,1.571,'噓。第二個輪子，多響了一下。','聽！這次兩個輪子拍子一樣了。','聽輪聲'],
 [2,'小滿','湖畔花田・牧場木籬',1479.26,72.767,6500.83,-2.704,'怎麼又破了。你喜歡哪個顏色？','還好，這回一針都沒鬆。','攏袖比線'],
 [3,'阿禾','迎風跑道・觀測席',2000.12,75,6425,-1.571,'剛才那次不算，風還沒準備好。','往那邊看，今天的風跳過了草垣！','試風'],
 [4,'小宵','異境・紅橋',5.91,0,57.68,-1.04,'你走裡面，我……我看得到。','我替你留了燈。靠這邊走吧。','提燈回望'],
 [5,'麥麥','港城・海風麵包店',5158.436,18.068,4525.31,-2.094,'等一下，這個味道……我的第二盤！','今天有留一個脆脆的麵包角給你。','招呼熟客'],
 [6,'洛洛','白崖內灣・沙灘',6921.12,2.228,5744,-1.571,'我可不暈船。我只是，呃，喜歡站在岸上。','我綁的繩結撐過了昨晚的大浪！','收繩'],
 [7,'泡泡','黃屋裡・餐桌旁',8255.76,41.14,4180.52,2.1,'小聲一點，你聽。桶子裡有一點點海浪的聲音。','想看看我的小船嗎？','捧桶聽海'],
 [8,'炭豆','外林溪岸・入林小徑',6450.818,184,2915,1.571,'你踩這塊。那塊……會搖。','腳印還在。跟著走，別踩到青苔。','試石回望'],
 [9,'穗穗','白沙井・背風處',4144,142,1141.88,0,'這顆我只剩一粒。這裡的光剛剛好。','這一點綠，長得比昨天更高了。','護種'],
 [10,'小路','里山・水圳邊',3640.064,114,4683.04,1.047,'猜猜看，哪片葉子先到大樹下？','欸，葉子怎麼又回來了？我們繞了一圈！','看葉船']
]
export const friends=notes.map(([id,name,place,x,y,z,yaw,line,again,sign])=>Object.freeze({id,name,place,x,y,z,yaw,line,again,sign}))
const byId=n=>Number.isInteger(n)&&n>=1&&n<=friends.length?friends[n-1]:null
export function roster(){
 const met=new Set()
 let lead=0,buddy=0,invited=false
 const complete=()=>met.size===friends.length
 function restore(q){
  met.clear();lead=buddy=0;invited=false
  if(q?.v!==1||!Array.isArray(q.met)||q.met.length>friends.length)return
  for(const n of q.met)if(byId(n))met.add(n)
  if(complete()&&byId(q.lead))lead=q.lead
  if(byId(q.buddy)&&q.buddy!==lead&&met.has(q.buddy)){buddy=q.buddy;invited=q.outing===true}
 }
 function meet(i){
  const person=byId(i)
  if(!person||i===lead)return null
  const old=met.has(i)
  met.add(i)
  if(!old){buddy=i;invited=false}
  return {name:person.name,line:old?person.again:person.line,newFriend:!old,unlock:!old&&complete(),total:met.size}
 }
 function select(i,home){
  if(!home||!complete()||!byId(i)&&i!==0||lead===i)return false
  if(i!==0&&i===buddy)boarded()
  lead=i;return true
 }
 function page(seen=false){
  return {count:met.size,total:friends.length,complete:complete(),lead,buddy,name:byId(lead)?.name||'綠披風',
   friends:friends.map(({id,name,place,sign})=>id===4&&!seen&&!met.has(4)?
    {id,name:'未相遇',place:'等你穿過那條路',sign:'？',met:false}:
    {id,name,place,sign,met:met.has(id)})}
 }
 function accompany(id,home){
  if(!home||id!==0&&(!byId(id)||!met.has(id)||id===lead))return false
  buddy=id;invited=!!id;return true
 }
 // The invitation for a walk lasts until we board again. The whole
 // household remains in met, including anyone who is currently leading.
 function boarded(){buddy=0;invited=false}
 return {page,select,meet,restore,accompany,boarded,get buddy(){return buddy},has:i=>met.has(i),get lead(){return lead},
   save:()=>({v:1,met:[...met].sort((a,b)=>a-b),lead,...(buddy?{buddy}:{}),...(invited?{outing:true}:{})})}
}
