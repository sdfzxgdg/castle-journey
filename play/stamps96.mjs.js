import {records} from './sky116/routes.mjs.js'
import {post96,routes96} from './post96.mjs.js'
const moments=[
 ['plumes',0,'白羽回信'],['paper',1,'小小試飛員'],['ore',2,'鐵道星光'],['tracks',3,'雨中的足跡'],
 ['mail',4,'風捎來的信'],['scarlet',5,'紅色底片'],['keys',8,'風車的種子'],['trail',22,'沿著微光']
]
export function stampBook96({team,flags,marginNote,achievements,animals,shore,links=[]}){
 const seen=new Set(achievements)
 const groups=routes96.map((name,i)=>({name,rows:post96.filter(q=>q.route===i).map(q=>({...q,done:seen.has(q.id)}))}))
 const flag=id=>flags.entries.some(x=>x.id===id&&x.done)
 const row=(title,clue,done)=>({title,clue,done})
 groups.push({name:'路上的奇遇',rows:[
  row('給郵差的回信','步行靠近任一艘郵船，向它揮手。',seen.has('reply')),
  row('迎風的魚','從里山往港城，留意路南側的鯉魚旗。到旗桿旁停步或揮手，也能駕堡帶起一陣風。',seen.has('carp')),
  ...moments.map(([id,site,title])=>row(title,marginNote(site),seen.has(id)))
 ]})
 groups.push({name:'一路同行',rows:[
  row('出門第一站','親手蓋下第一枚紅旗章。',flags.count>0),
  row('高山與深海','在雪線山口、雲根浮城和海底王國各蓋一枚章。',[10,9,21].every(flag)),
  row('跟著溪水走','在里山、溪谷鐵村、魔法森林與林心湖蓋章。',[3,18,7,22].every(flag)),
  row('海風一圈','在鐘坡港、海岬、南島泊地、島嶼飯店蓋章。',[4,5,12,19].every(flag)),
  row('全境留印','集齊 '+flags.total+' 枚紅旗章。',flags.complete),
  row('多一雙腳印','邀請第一位旅伴。',team.count>0),
  row('坐滿一桌','邀請全部 '+team.total+' 位旅伴。',team.complete),
  row('寫滿的航海日誌','收到三條郵路的全部十二封信。',post96.every(q=>seen.has(q.id)))
 ]})
 if(animals)groups.unshift({name:'鏡頭裡的相遇',rows:[
  row('第一卷底片','舉起相機，讓一種生物清楚入鏡。',animals.length>0),
  row('林間低語','在樹根間拍到響枝精，或等林心湖的訪客現身。',animals.some(n=>['響枝精','湖冠鹿'].includes(n))),
  row('潮聲之下','拍下海裡的水母、鯨或青海龜。',animals.some(n=>['水母','長鰭鯨','青海龜'].includes(n))),
  row('自然觀察家','收錄十種不同的生物。照片書籤裡能翻閱圖鑑。',animals.length>=10)
 ]})
 if(shore)groups.splice(1,0,{name:'隔海的問候',rows:[
  row('雨後的一碗麵','到崖頂的家，找玄關的小船和桌上的熱麵。',['seaMeal104','seaToy104'].every(id=>shore.includes(id))),
  row('平安抵達','從南窗送出燈號，再去旗臺升旗、到燈塔回信。',['seaLamp104','uw104','tower104'].every(id=>shore.includes(id)))
 ]})
 const photographed=(...names)=>names.every(n=>animals?.includes(n))
 groups.splice(animals?1:0,0,{name:'故事裡的線索',rows:[
  row('風箱裡的一口氣','在溪谷鐵村淘洗鐵砂、鏟炭、踏動風箱。',['wash109','coal109','pedal109'].every(k=>seen.has(k))),
  row('海風裡的約定','島嶼飯店前庭的玫瑰架、茶室櫃檯的舊合照與鋼琴，各藏著一段往事。',['garden109','portrait109','salon109'].every(k=>seen.has(k))),
  row('星落湖心','沿著湖邊石塔的旋梯上樓，翻開塔主的舊書。',seen.has('folio109')),
  row('第十三顆石頭','在塔頂風向盤旁試著讓石秤平衡。',seen.has('balance109')),
  row('門的另一邊','徒步靠近閃光的彩門，將它連上城堡的轉盤門。',links.length>0),
  row('森林的守望者','分別拍下霜鬃狼和白狼。',photographed('莫納','白狼')),
  row('沙海尋親','找到潮甲獸與幼潮甲獸，將兩者收入圖鑑。',photographed('王蟲','幼王蟲')),
  row('海裡的姊妹','用鏡頭記下緋鰭魚和緋鰭幼魚。',photographed('波妞','妹妹魚')),
  row('古樹前的一束花','在高城的古樹下獻上花束。',seen.has('bloom110')),
  row('水下的屋脊','循花庭水路，尋找沉睡的街道。',seen.has('basin110')),
  row('群星記得來時路','在樹梢用渾儀點亮星圖。',seen.has('atlas110')),
  row('一扇窗，兩口鐘','從中城圓窗找到水城，再去敲響沉鐘。',seen.has('stool116')&&seen.has('bell116')),
  row('根下的光','從蓄水柱廳、機庫一路探訪根心。',['light116','gear116','crystal116'].every(k=>seen.has(k))),
  row('九層足跡','在高城九層留下各自的記憶。',records.every(k=>seen.has(k))),
  row('雲上的花園','拍下雲根浮城的園丁鐵衛。',photographed('機械守衛')),
  row('等車的夜晚','將大樟貓與長足夜車都收入圖鑑。',photographed('龍貓','貓巴士'))
 ]})
 const all=groups.flatMap(g=>g.rows)
 return {groups,count:all.filter(q=>q.done).length,total:all.length}
}
function ink(q){
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
 svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true')
 p.setAttribute('d',q.seal||(q.done?'M6 17L13 23L26 8':'M4 16H28M16 4V28M9 9L23 23M9 23L23 9'))
 svg.append(p);return svg
}
export function writeStamps96(book,list,note,el){
 const {groups,count,total}=book
 note.textContent=count===total?'旅途成就全數解鎖。記得儲存旅程，留住每一封信。':
  '綠披風按 P 取景、E 拍照。拍到的生物會記在照片頁的圖鑑。展開各行看線索。'
 const first=groups.find(g=>g.rows.some(r=>!r.done))||groups[0]
 for(const group of groups){
  const section=el('details'),summary=el('summary'),grid=el('div',null,'stamps96')
  const rows=group.rows,n=rows.filter(r=>r.done).length
  summary.append(el('b',group.name),el('span',(n===rows.length?'已集齊　':'')+n+' / '+rows.length))
  section.append(summary,grid)
  section.open=group===first
  for(const q of rows){
   const item=el('article',null,q.done?'earned96':''),head=el('div'),text=el('div')
   head.append(el('strong',q.title),el('small',q.done?q.letter?'已收信':'已解鎖':q.letter?'待收信':'未解鎖'))
   text.append(head,el('p',q.done&&q.letter?q.letter:q.clue))
   if(q.done&&q.letter)text.append(el('small',q.clue))
   item.append(ink(q),text);grid.append(item)
  }
  list.append(section)
 }
}
