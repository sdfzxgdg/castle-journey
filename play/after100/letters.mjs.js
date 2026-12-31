// These are independent memories. They never inflate red flags, tutorial
// completion, album achievements or the number of travelling companions.
import {friends} from '../fern/roster77.mjs.js'
export const letters=[
 [null,'一張也不能少','戶外的城堡','邀一人同行。下堡後拍城堡，再與旅伴合照，兩張都要收進相簿。','我拍了好多風景。翻到最後，最喜歡的還是有你在的那一張。'],
 [2,'少了一拍的輪子','雪山礦城','到調度台聽三組輪軸。找出空轉的那一組，把齒輪合上。','今天收車時，鐵橋上一聲多餘的響動都沒有。我又多聽了一會兒。'],
 [0,'把星空縫回來','湖畔草原','牧場的風扯開了星星布。照著小滿畫過的針路，補起破洞。','最後一針有點歪。就留著吧，這樣我一眼就認得是你縫的。'],
 [1,'比風多飛一里','迎風跑道','去觀測席摺一架紙飛機。順著上升的暖流，穿過三道風標。','我們沒追上候鳥。倒是有一隻，折回來陪我們飛了一程。'],
 [16,'替晚歸的人留燈','異境紅橋','穿過隧道，沿著紅橋，把河灘到門廊的三盞引路燈一一點亮。','第三盞燈亮時我才發現，這次走在前面的是我。'],
 [4,'分你半個麵包','港城碼頭','到碼頭灑一把麵包屑，退開幾步，等最後一隻麻雀也肯落地。','最小的那隻總是慢半步。我在窗台上，給牠留了整個麵包角。'],
 [5,'白灣低飛郵路','白岩內灣','從棧橋駕紅機出灣。每過一道郵標前，用本領封一封信。送完後返航。','從空中看，海灣像一隻張開的手。那是每天等我們回來的人。'],
 [21,'陪魚群回到光裡','海底潮庭','在雙浮標間放出甲骨魚。到深水發出回聲，陪小魚分段上浮。','我把最後一顆泡泡留在了浪底。那裡正好住得下一隻小魚。'],
 [7,'別踩到新芽','白狼溪岸','從溪岸紅旗辨腳印。循足跡走到最後一片葉子，跟林間的訪客打招呼。','牠記得上次我們在哪裡停過腳。今天又在那裡，留下一對梅花印。'],
 [23,'把光帶進井裡','白沙井','到井口轉動舊鏡片，讓陽光繞過石壁，落到種子上。','這是井底長出的第一片葉子。它知道太陽在哪，哪怕隔著一整座山。'],
 [3,'過水門的葉舟','里山水圳','在田埂小風車旁放下葉船，順著水勢，載著白花過三道水門。','原來葉子真的能走得比我遠。明天，我也要去水圳的另一頭。']
].map(([pin,title,place,story,reply],id)=>Object.freeze({id,pin,title,place,story,reply,name:id?friends[id-1].name:'綠披風'}))
export const valid=id=>Number.isInteger(id)&&id>=0&&id<letters.length
export const table=id=>[1,2,3,9,10].includes(id)
export function ledger(){
 const signed=new Set()
 let active=-1,photo=0,sequence=0
 function choose(id){
  active=valid(id)?id:-1;sequence++;photo=0
 }
 function restore(q){
  signed.clear();choose(-1)
  if(q?.v!==1||!Array.isArray(q.letters)||q.letters.length>letters.length)return
  for(const i of q.letters)if(valid(i))signed.add(i)
  if(valid(q.active)){
   choose(q.active)
   if(active===0&&(q.photo===1||q.photo===2))photo=q.photo
  }
 }
 function claim(id,token){
  if(active!==id||!valid(id)||sequence!==token)return false
  signed.add(id);choose(-1)
  return true
 }
 function expose(bit,token){
  if(active!==0||sequence!==token||bit!==1&&bit!==2)return false
  photo|=bit
  return photo===3&&claim(0,token)
 }
 const save=()=>({v:1,letters:[...signed].sort((a,b)=>a-b),...(active>=0?{active}:{}),...(photo?{photo}:{})})
 return {get id(){return active},get token(){return sequence},get photos(){return photo},get count(){return signed.size},
  has:i=>signed.has(i),restore,choose,claim,expose,save}
}
