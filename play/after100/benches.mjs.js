// Simulation for the small handiworks. Seconds are local to the open card.
// A missed pass returns to the near side of the same marker.
const {PI,sin,cos,min,max,abs,floor}=Math
const wrap=(n,len)=>(n+len)%len
const clamp=(v,a,b)=>max(a,min(b,v))
export const studs=[[156,236],[256,96],[392,211],[552,104],[643,241],[451,333],[265,340]]
export const mirrors=[[1,1],[1,3],[3,3],[3,0]]
export function trace(flags){
 let x=-.9,y=1,u=1,v=0
 const path=[[x,y]],lit=new Set()
 x=0
 for(let i=0;i<26&&x>=0&&y>=0&&x<5&&y<5;i++){
  const j=mirrors.findIndex(([a,b])=>a===x&&b===y)
  if(j>=0){
   path.push([x,y])
   lit.add(j)
   const s=flags[j]?1:-1
   ;[u,v]=[s*v,s*u]
  }
  x+=u;y+=v
 }
 path.push([x-.21*u,y-.21*v])
 return {path,lit,seed:x===5&&y===0&&lit.size===4}
}
export const ribbon=[.57,.32,.52],banks=[-.61,.54,-.17]
export const wind=(d)=>.086*sin(3.9*d+.2)-.04*cos(2.2*d)
export const current=d=>.29*sin(3.24*d+.2)-.1*cos(4.31*d)
export const rhythmic=t=>t%2.1
const pinOrders=[[0,1,3,2,4,5,6],[1,2,0,6,5,3,4],[3,4,2,5,6,0,1]]
export function bench(id,round=0,still=false){
 const b={id,age:0,selected:0,n:0,done:false,round,still,flaw:0,outcome:'',running:false,held:0,
  distance:0,velocity:0,row:.56,lane:0,tiller:0,faults:0}
 const nit=(msg,fail=false)=>{b.outcome=msg;b.flaw=fail?.65:0}
 if(id===1){
  b.slip=(round*2+1)%3;b.pulse=0
  b.goal=3;b.hint='找出每圈多響一下的輪軸，選它接合。'
  b.buttons=['左輪','中輪','右輪']
  b.idle='輪軸上的銅珠會跟著敲擊跳動。'
 }else if(id===2){
  b.route=pinOrders[round%3];b.goal=b.route.length
  b.hint='從打結處起針，照布邊的圖樣把星星連起來。'
  b.buttons=['上一針','穿線','下一針']
  b.idle='點布上的星釘，或用方向鍵選好再按 E。'
 }else if(id===9){
  b.flags=[false,round%2===1,true,true];b.light=trace(b.flags)
  b.goal=mirrors.length;b.n=b.light.lit.size
  b.hint='轉動鏡片，讓光穿過四面鏡子，落在右上方的種子。'
  b.buttons=['上一面','轉動','下一面']
  b.idle='先轉光線碰到的那一面。'
 }else if(id===3){
  b.goal=3;b.hint='紙翼會慢慢下滑。點一下借風爬升，穿過風標的缺口。'
  b.buttons=['滑行','借風']
  b.idle=still?'選滑行或借風，每次推進一小段。':'按 E 或點飛機借風，滑行時會慢慢下降。'
 }else if(id===10){
  b.goal=3;b.hint='左右掌舵，迎著水流把葉船送過三道水門。'
  b.buttons=['左舵',still?'順流':'放船','右舵']
  b.idle=still?'選好方向，每次移動一小段。':'點放船出發。點水面左右或用方向鍵調整船頭。'
 }else throw Error('unknown handicraft')
 function move(dt){
  if(!b.running||b.done)return
  const sail=id===10
  const d=b.distance
  if(sail){
   b.tiller=clamp(b.tiller+b.held*dt*1.28,-1.04,1.04)
   b.velocity+=(clamp((b.tiller-b.lane)*3.4,-1.48,1.48)+current(d)-b.velocity)*(1-Math.exp(-5.8*dt))
   b.lane=clamp(b.lane+b.velocity*dt,-1.12,1.12)
  }else{
   b.velocity=clamp(b.velocity+dt*(.56+wind(d)),-.46,.265)
   b.row=clamp(b.row+b.velocity*dt,.13,.884)
   if(b.row<=.13||b.row>=.884)b.velocity*=.25
  }
  b.distance+=dt*(sail?.281:.315)
  if(b.distance>=b.n+1){
   const gap=sail?abs(b.lane-banks[b.n]):abs(b.row-ribbon[b.n])
   if(gap>(sail?.29:.167)){
    b.running=false;b.distance=b.n+.48;b.velocity=0;b.faults++;b.held=0
    nit(sail?(b.lane>banks[b.n]?'靠左一些，再放船。':'靠右一些，再放船。'):(b.row>ribbon[b.n]?'風標在上面，稍早借風，別等到門口。':'飛得高了，先滑行一會兒。'),true)
    return
   }
   b.n++
   nit(sail?'白花坐穩了。還有 '+(3-b.n)+' 道水門。':'穿過了！留意下一股風。')
   b.done=b.n===b.goal
  }
 }
 function step(dt){
  if(b.done)return
  b.flaw=max(0,b.flaw-dt)
  const old=b.age
  b.age+=dt
  if(id===1){
   const j=old%2.1,k=b.age%2.1
   if(k<j||j===0)b.pulse=1
   if(j<.445&&k>=.445)b.pulse=2
  }
  if(!still)move(dt)
 }
 function select(dir){
  if(b.done)return
  b.selected=wrap(b.selected+dir,id===1?3:id===2?studs.length:4)
 }
 function act(button=1,point=false){
  if(b.done)return
  if(id===3||id===10){
   b.running=true;nit('')
   if(id===3){
    if(button!==0)b.velocity=-.43
   }else if(button!==1)b.tiller=clamp(b.tiller+(button-1)*.32,-1,1)
   if(still)for(let i=0;i<18&&b.running;i++)move(1/60)
   return
  }
  if(id===1){
   if(!point&&button!==b.slip){b.selected=button;nit('這隻輪軸很安靜。再聽一圈。',true);return}
   if(point&&b.selected!==b.slip){nit('這隻輪軸很安靜。再聽一圈。',true);return}
   b.n++;b.slip=wrap(b.slip+1+round%2,3);b.age=0
   nit('齒輪咬合了。再聽下一組。')
  }else{
   if(!point&&button!==1){select(button-1);return}
   if(id===2){
    if(b.route[b.n]!==b.selected){nit('線先別剪。看看布邊下一顆針的位置。',true);return}
    b.n++;nit('線繞好了。')
   }else if(id===9){
    b.flags[b.selected]=!b.flags[b.selected];b.light=trace(b.flags)
    b.n=b.light.lit.size
    nit(b.light.seed?'照到種子了。':b.n===4?'四面都亮了。最後一道光要朝右。':'光碰到 '+b.n+' 面鏡子。')
    b.done=b.light.seed;return
   }
  }
  b.done=b.n===b.goal
 }
 return {b,step,select,act}
}
