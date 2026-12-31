function ward(title,nodes,chains,focus,action,reply,look){
 const edges=chains.flatMap(s=>s.split(' ').slice(1).map((v,i)=>[s.split(' ')[i],v]))
 return {title,nodes,edges,focus,id:focus+'116',action,reply,look}
}
export const wards={
 4:ward('沉沒街區',{A:[20,14],bell:[12,6],roof:[2,10],B:[-8,15],fish:[11,-4],C:[2,-10]},['A bell roof B','bell fish C'],'bell','敲響沉鐘','鐘聲沿著屋脊往下走，水裡也回了一聲。',[5,5,0]),
 3:ward('蓄水柱廳',{B:[-7,16],listen:[-16,10],D:[-17,-6],C:[3,-13],light:[17,0],E:[8,13],root:[0,5]},['B listen D C light E B','listen root light'],'light','引光入渠','那道光穿過街道的裂縫，照亮了水底的樹根。',[11,.4,0]),
 2:ward('寂靜的機庫',{D:[-12,-7],rack:[-17,4],F:[-8,7],hatch:[0,17],E:[9,11],G:[12,0],gear:[14,-10],winch:[1,-13]},['D rack F hatch E G gear winch D'],'gear','鬆開齒輪煞車','還有一枚齒輪能轉。聽，迴音從艙口下方傳來。',[16,2.9,-7.3]),
 1:ward('根心與觀雲窗',{F:[-10,6],wall:[-12,-6],north:[-1,-11],G:[10,0],H:[17,1],cloud:[0,15],crystal:[0,6]},['F wall north G H','F cloud G','cloud crystal'],'crystal','觸碰根心','樹根裡有微微的脈動。轉過身，雲海就在窗外。',[0,3,0]),
 5:ward('中城舊市集',{A:[11,1],lane:[8,-7],home:[0,-9],cloth:[-10,-6],J:[-14,4],table:[0,0],stool:[0,8]},['A lane home cloth J table A','home table stool'],'stool','透過圓窗看水城','圓窗裡有兩道鐘拱。往水痕深處走，還能找到那座塔嗎？',[0,2.1,26]),
 6:ward('高城守望塔',{J:[-11,6],shutter:[-12,-6],bridge:[-1,-9],cart:[10,-5],garden:[14,6],rain:[3,10]},['J shutter bridge cart garden rain J'],'shutter','拉開舊百葉','風穿過塔心。隔著花圃，另一座塔也響了。',[-12,1.38,-27]),
 7:ward('月泉育苗庭',{C:[6,-7],K:[-7,-6],seed:[-9,3],cart:[-3,9],home:[7,6],water:[6,0]},['C K seed cart home water C'],'seed','澆一勺泉水','小白花開了。苗床旁的車轍往高城花圃延伸。',[-5.64,1.58,3.07]),
 8:ward('王族迴廊',{H:[12,6],seal:[10,-7],arch:[-1,-10],L:[-12,-5],home:[-9,6],pond:[0,8]},['H seal arch L home pond H'],'seal','循石紋描出印記','光沿著石縫向上爬，從樹根間漏出一線天。',[10,3,-12]),
 9:ward('樹冠露天神殿',{K:[-6,-5],west:[-15,6],wind:[3,-14],temple:[19,-6],L:[13,0],fork:[0,3]},['K west fork L temple wind K'],'temple','讓風穿過石環','雲海下的遠鐘，在這裡聽得一清二楚。',[22.59,2.17,-6])
}
export const records=Object.values(wards).map(w=>w.id)
export const links={}
for(const [n,k,m,j,label] of [
 [4,'A',5,'A','市集斜巷'],[4,'B',3,'B','屋脊折梯'],[4,'C',7,'C','月泉副梯'],
 [3,'D',2,'D','維修梯'],[3,'E',2,'E','水輪吊籠'],[2,'F',1,'F','盤根梯'],[2,'G',1,'G','東側吊籠'],
 [1,'H',8,'H','深井直梯'],[5,'J',6,'J','風塔內梯'],[7,'K',9,'K','枝間梯'],[8,'L',9,'L','觀雲籠'],
 [6,'garden',7,'water','花圃步廊']]){
 links[n+k]={to:m,node:j,label};links[m+j]={to:n,node:k,label}
}
links['3C']={to:7,node:'C',label:'月泉上行梯'}
for(const level of [5,7,8])links[level+'home']={to:0,label:'原路回主城'}
const tour=[7,6,5,4,3,2,1,8,9]
export const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function project([x,z],[a,b],[u,v]){
 const t=Math.min(1,Math.max(0,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)))
 return [a+t*(u-a),b+t*(v-b)]
}
function exits(n,seen){
 const w=wards[n]
 if(!seen.has(w.id))return [w.focus]
 const order=tour.slice(tour.indexOf(n)+1).concat(tour.slice(0,tour.indexOf(n)))
 const dest=order.find(m=>!seen.has(wards[m].id))||0
 const cost={[dest]:0}
 for(let i=0;i<tour.length;i++)for(const [key,{to}] of Object.entries(links)){
  const m=+key[0]
  if(cost[to]!=null&&!(cost[m]<=cost[to]+1))cost[m]=cost[to]+1
 }
 return Object.keys(w.nodes).filter(k=>cost[links[n+k]?.to]===cost[n]-1)
}
export function route(n,seen){
 const {nodes:v,edges}=wards[n],goals=exits(n,seen),cost={},target={}
 for(const k of goals){cost[k]=0;target[k]=k}
 for(let i=0;i<Object.keys(v).length;i++)for(const [a,b] of edges){
  const d=dist(v[a],v[b])
  if((cost[a]??Infinity)>d+cost[b]){cost[a]=d+cost[b];target[a]=target[b]}
  if((cost[b]??Infinity)>d+cost[a]){cost[b]=d+cost[a];target[b]=target[a]}
 }
 return p=>{
  let score=Infinity,step
  const offer=k=>{
   const d=dist(p,v[k])+cost[k]
   if(d<score){score=d;step=k}
  }
  for(const [a,b] of edges)if(dist(p,project(p,v[a],v[b]))<=1.501){offer(a);offer(b)}
  if(!step||dist(p,v[step])<.22){
   const k=step||Object.keys(v).find(k=>dist(p,v[k])<=2.24)
   if(!k)return null
   step=k
   if(dist(p,v[k])<.22&&cost[k]>0){
    for(const pair of edges)if(pair.includes(k)){
     const j=pair.find(l=>l!==k)
     if(Math.abs(cost[k]-cost[j]-dist(v[k],v[j]))<.001){step=j;break}
    }
   }
  }
  if(!cost[step]&&dist(p,v[step])<.095)return null
  const [x,z]=v[step],facing=Math.atan2(x-p[0],z-p[1])
  return {x,z,goal:target[step],az:facing,facing,tilt:.072}
 }
}
export function move(n,p,dx,dz){
 const {nodes,edges}=wards[n],q=[p[0]+dx,p[1]+dz]
 let best=Math.hypot(dx,dz)+.001,out=p
 function bound(a,r){
  const d=dist(a,q)
  if(d<=r){out=q;best=0}
  else if(d-r<best){out=[a[0]+(q[0]-a[0])*r/d,a[1]+(q[1]-a[1])*r/d];best=d-r}
 }
 for(const c of Object.values(nodes))bound(c,2.23)
 if(best)for(const [a,b] of edges)bound(project(q,nodes[a],nodes[b]),1.5)
 return out
}
