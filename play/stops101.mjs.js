// Same stable order as pins and redFlags. No unlocking, steering or input here.
// First landmark, flag action, local activity after stamping. A saved stamp
// doesn't imply the machine is still running or the boat is still moored.
const stops=[
 ['牧場木籬','驚起白鳥','沿湖看白鳥轉向'],
 ['跑道觀測席','觀賞木翼機試飛','試飛結束可選駕駛'],
 ['礦場調度台','放行運礦車','放行後到東月台按 E 乘車'],
 ['田埂竹風車','拉動竹風車','到大樟樹站等車'],
 ['港邊旗台','升旗等船回應','旗旁按 J 找鐘樓掃帚'],
 ['灣內訊號旗','觀賞水上機試飛','旗旁按 J 駕駛水上機'],
 ['黃屋門廊','搖動貝殼風鈴','進門找紅桶，屋內有熱麵和信號燈'],
 ['溪畔樹根','輕聲回應白狼','樹根旁按 E 選山徑'],
 ['風車村曬穀場','觀賞滑翔翼繞谷','轉台停穩可選駕駛'],
 ['外環坡道','轉動銅星盤','藍光升降口按 E 搭梯'],
 ['雪嶺候車亭','呼叫纜車','叫車後到上站按 E 搭車'],
 ['燈塔望台','點亮信號燈','起旗後沿石牆進燈塔，在南窗回信'],
 ['背風潟湖','揚旗招回帆船','到織網亭拉起曬網'],
 ['峽谷風架','放飛長尾風箏','穿過風蝕拱，升測風球傳燈號'],
 ['蘆岸籬門','喚鳥迎潮','漲潮時到渡口按 E 搭艇'],
 ['石塔鐘索','敲響古鐘','旋梯中段翻舊書，塔頂找石秤'],
 ['紅花田竹籃','揚起籃裡的花瓣','想循石燈前行，按住 W 點 Q'],
 ['船塢調度台','吊裝貨物','去工場試裝船板'],
 ['水輪爐台','拉動鼓風桿','到橋邊淘洗鐵砂，找工匠'],
 ['飯店前庭','鳴鐘迎接渡船','先到玫瑰架等飛艇，再進茶室'],
 ['西坡索道站','啟動運貨索道','到西海索塔扳下發車信號'],
 ['潮庭紅浮標','發出回聲','浮穩後按 E 回裝'],
 ['林心湖水際','呼喚水邊的響枝精','在水際停步觀察'],
 ['石拱前井欄','提起泉水','按 Z 讓城堡跟著走進岩拱']
]
const card=(key,title,detail)=>({key,title,detail})
// Q here can favour a bus stop, a shop, a lift, or a point beyond the
// flag. Picking the local map label on foot resolves to the flag itself.
const mapWalk=new Set([3,4,9,16,23])
const watch=new Set([1,5,8])

// 'water' means piloting the detached fish. 'swim' alone is the mother's
// surface berth. 'board' is the actual ladder / small hatch boarding test.
export function stop101(id,{foot,near,done,mode='land',mini,water,inside,board}={}){
 if(inside||!Number.isInteger(id)||!stops[id])return null
 const [place,action,extra]=stops[id]
 if(water){
  if(id!==21||foot||mini)return null
  if(done)return card('W+Q','循水門回母堡',extra)
  return near?card('E',action,'在紅浮標旁選「紅旗・發出回聲」蓋章'):
   card('W+Q','跟魚群下潛','按住 W 點 Q，穿水門到紅浮標')
 }
 if(foot){
  if(id===21)return null
  if(done){
   if(board)return card('E',mini?'登上小堡':'登上城堡',mini?'空地停穩再按 E 重組':id===23?extra:'上堡後按 M 選下一站')
   return card('W+Q',mini?'回小堡艙口':'回城堡梯口',near?extra:'按住 W 點 Q，到梯口按 E 登堡')
  }
  if(near){
   if(id===7)return card('E',action,'停步靜候，等白狼現身再回應')
   if(watch.has(id))return card('E',action,'選「觀賞」才蓋章，也可直接駕駛')
   return card('E',action,'若有選單，選「紅旗」蓋章')
  }
  if(mapWalk.has(id)){
   if(mini)return card('W','走向'+place,'找紅旗，靠近後按 E')
   return card('M','找'+place,'選本站，再按「步行前往」')
  }
  return card('W+Q','走向'+place,'按住 W 點 Q，到紅旗旁停步')
 }
 if(mode==='air'&&!mini)return id===21?card('F','停在雙燈間','鬆開方向鍵，停穩後降到水面'):
  card('F','停穩後降落',id===9?'對準外環泊台，降落後按 G':'落地收翼後按 G 下堡')
 if(mode==='swim'&&!mini){
  if(id!==21)return null
  return done?card('M','選下一站','也可按 W+Q 沿浮標回坡腳'):
   card('E','放出甲骨魚','雙燈間停穩後放艇，跟魚群下潛')
 }
 if(mode!=='land')return null
 if(mini){
  if(id===22)return done?card('W+Q','駛回外林','回到空地停穩後按 E 重組'):
   card('W+Q','駛往雙木門','門前停穩，按 G 下堡步行')
  return card('E','重組大堡','空地停穩後重組，也可按 G 下堡')
 }
 if(id===21)return card('M','先到雙燈間','選海底王國，前往水面放艇')
 if(id===23&&done)return card('W+Q','駛入兩旗間的岩拱','按住 W 點 Q，沿流沙坡下行')
 if(done)return card('M','選下一站','本站已蓋章，也可按 G 下堡散步')
 return card('G','下堡找紅旗','停穩收翼後，往'+place+'走')
}
