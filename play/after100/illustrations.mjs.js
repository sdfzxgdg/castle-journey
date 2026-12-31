// Field notebook, 800 by 420 paper coordinates. Cache the wash between frames.
import {studs,mirrors,wind,ribbon,banks,rhythmic} from './benches.mjs.js'
const {PI,sin,cos,abs,min,max,hypot,atan2}=Math
const tau=2*PI,cream='#ffedbc',ink='#233336',brass='#e7aa53',red='#be4933'
export const mirrorAt=([x,y])=>[184+105*x,62+73*y]
const riverX=d=>397+52*sin(1.86*d)-26*cos(3.22*d)
const currentX=(d,l)=>riverX(d)+l*157
export function touchPoint(game,x,y){
 const {b,act}=game
 if(b.id===1){b.selected=max(0,min(2,Math.floor(x/267)));act(b.selected,true);return}
 if(b.id===3){act(b.still&&x<400?0:1);return}
 if(b.id===10){b.tiller=max(-1,min(1,(x-riverX(b.distance))/157));act(1);return}
 let best=65,k=-1
 const nodes=b.id===2?studs:mirrors.map(mirrorAt)
 for(const [i,[a,z]] of nodes.entries()){
  const d=hypot(a-x,z-y)
  if(d<best){best=d;k=i}
 }
 if(k>=0){b.selected=k;act(1,true)}
}
export function fieldDrawing(canvas,b){
 const scene=document.createElement('canvas')
 canvas.width=scene.width=1440;canvas.height=scene.height=756
 let g=scene.getContext('2d')
 function prepare(){g.setTransform(1.8,0,0,1.8,0,0);g.lineJoin=g.lineCap='round'}
 function stroke(col,w=1,dash=[]){g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 function fill(col){g.fillStyle=col;g.fill()}
 const gradient=(y1,y2,...colors)=>{
  const l=g.createLinearGradient(0,y1,0,y2)
  colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));return l
 }
 function path(points,close=false){
  g.beginPath()
  for(let i=0;i<points.length;i++)g[i?'lineTo':'moveTo'](...points[i])
  if(close)g.closePath()
 }
 function line(p,col,w,dash=[]){path(p);stroke(col,w,dash)}
 function poly(p,col,a,w){path(p,true);fill(col);if(a)stroke(a,w)}
 function dot(x,y,r,col,out=null,w=1,ry=r){
  g.beginPath();g.ellipse(x,y,r,ry,0,0,tau)
  if(col)fill(col);if(out)stroke(out,w)
 }
 function inFrame(x,y,a,fn){g.save();g.translate(x,y);if(a)g.rotate(a);fn();g.restore()}
 function label(str,x,y,size,col=cream){
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle'
  g.font='600 '+size+'px "Songti TC","Noto Serif CJK TC",serif';g.fillText(str,x,y)
 }
 let seed=713+b.id*797
 function r(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function star(x,y,R,c,n=5){
  poly(Array.from({length:n*2},(_,i)=>{const a=i*PI/n,k=i%2?.46:1;return [x+R*k*sin(a),y-R*k*cos(a)]}),c)
 }
 function petal(x,y,R,c){
  for(let i=0;i<5;i++)inFrame(x,y,i*tau/5,()=>dot(0,-R*.65,R*.41,c,null,1,R*.65))
  dot(x,y,R*.37,brass)
 }
 function bg(...c){g.fillStyle=gradient(0,420,...c);g.fillRect(0,0,800,420)}
 function mist(){
  for(let i=0;i<9500;i++){
   g.fillStyle=i%2?'#fff4c81c':'#37221f13'
   g.fillRect(r()*800,r()*420,.6+2*r(),.3+1.2*r())
  }
  g.beginPath();g.roundRect(11,11,778,398,16);stroke('#f3d9a052',1.4)
  for(const x of [24,776])for(const y of [24,396]){
   dot(x,y,5,gradient(y-4,y+4,cream,'#926537'),'#472e1c',1)
   line([[x-2,y+1],[x+2,y-1]],ink,1)
  }
 }
 function brassWheel(x,y,r,t,teeth,selected){
  inFrame(x,y,t,()=>{
   const metal=gradient(-r,r,'#ffe7a6','#bb773a','#f3ce84','#a36533')
   const outline=[]
   for(let i=0;i<teeth;i++)for(const f of [0,.28,.39,.77,.88]){
    const a=(i+f)*tau/teeth,k=r*(f===.39||f===.77?1:.892)
    outline.push([k*sin(a),k*cos(a)])
   }
   poly(outline,metal,'#412b20',2)
   dot(0,0,r*.8,'#29383a','#f6daa1',1.7)
   for(let i=0;i<6;i++)inFrame(0,0,i*tau/6,()=>{
    poly([[-.045*r,-.79*r],[.045*r,-.79*r],[.093*r,0],[-.093*r,0]],metal)
    dot(0,-.853*r,r*.018,ink)
   })
   dot(0,0,.338*r,metal,'#52321f',2.4)
   dot(0,0,.2*r,ink,cream,1.2);line([[-.13*r,0],[.13*r,0]],'#ebc887',2.7)
   if(selected)dot(0,0,1.08*r,null,cream,3)
  })
 }
 function metalPlate(){
  bg('#303e42','#1d3035','#14242a')
  for(let i=0;i<12;i++){
   const y=10+36*i
   line([[0,y],[800,y]],'#111b1e55',2);line([[0,y+1.7],[800,y+1.7]],'#ffffff0e')
  }
  for(let i=0;i<4;i++)for(const x of [90,710])line([[x+7*i,0],[x+7*i,420]],'#b3b38621',4)
  for(const x of [151,400,649]){
   dot(x,201,106,'#172425','#805c36',4)
   dot(x,201,99,null,'#56432b',1.7)
   for(let j=0;j<36;j++)inFrame(x,201,j*tau/36,()=>line([[0,-104],[0,-(j%3?99:95)]],brass,1))
   line([[x-63,329],[x+63,329]],'#d2af7755')
  }
 }
 function machine(t){
  const a=b.still?0:t*.93
  line([[0,213],[800,213]],'#7d5632',14);line([[0,209],[800,209]],'#b4864a',2.6)
  for(let i=0;i<3;i++){
   const x=151+249*i,k=b.slip===i,hit=rhythmic(t)
   const strike=timing=>b.still?.9:max(0,1-abs(hit-timing)*4.4)
   const power=max(strike(.14),k?strike(.585):0)
   brassWheel(x,201,79,a*(i%2?-1:1)+(k&&!b.still?.11*power:0),18,b.selected===i)
   brassWheel(x+69,120,34,-a*(i%2?-1:1)*2.31,10,false)
   inFrame(x-27,72,-.11-power*.32,()=>{
    line([[0,0],[7,56]],'#d9a760',10);dot(7,56,10,brass,ink,2);dot(0,0,6,'#d7c48c')
   })
   dot(x,201,9+power*4,power>.22?'#fff2bc':ink)
   if(power>.2)dot(x,201,36+19*power,null,'#ffe6a2aa',2)
   label(k&&(hit>.48||b.still)?'鏗  ·  嗒':'鏗',x,357,22,b.selected===i?cream:'#d7c49f')
  }
 }
 function cloth(){
  bg('#314d56','#203641','#1d3039')
  for(let j=0;j<240;j++)line([[0,j*2],[800,j*2]],'#e9e2bd0c',.7)
  for(let j=0;j<400;j++)line([[2*j,0],[2*j,420]],'#bde3c410',.6)
  for(let j=0;j<193;j++){
   const x=r()*800,y=r()*420
   if(r()<.93)dot(x,y,.38+r()*1.4,'#f8e0a58c');else star(x,y,4+r()*5,'#ffe2b39e',4)
  }
  for(let y of [24,396])line([[53,y],[748,y]],'#d9ceb1aa',2,[3,8])
  for(let i=0;i<4;i++)inFrame(78+i*4,303+i*5,.21,()=>dot(0,0,22,'#a94834',cream,.7,27))
  inFrame(82,308,.3,()=>{
   for(let i=0;i<10;i++)line([[-16,-23+i*4],[22,-12+i*4]],'#dfa570',1.1)
   line([[2,-61],[2,14]],'#f2e6ca',3);dot(2,-52,2.2,ink,null,1,5)
  })
  const order=b.route
  line(order.map(n=>studs[n]),'#e4d5b58c',2,[5,8])
  const printed=order.map(n=>[597+studs[n][0]*.25,26+studs[n][1]*.21])
  line(printed,'#ffdeac',1.7)
  printed.forEach(([x,y])=>dot(x,y,2.6,cream));dot(...printed[0],6,red,cream)
 }
 function seam(t){
  const next=b.route[b.n]
  if(b.n){
   const s=b.route.slice(0,b.n).map(n=>studs[n])
   line(s,'#3c211fd8',9);line(s,'#e65f3b',6);line(s,'#ffb077',1.75,[5,3])
  }
  for(const [i,[x,y]] of studs.entries()){
   const picked=b.route.indexOf(i)<b.n
   if(i===b.selected)dot(x,y,34,null,b.flaw?'#ff9070':cream,2.8)
   if(b.route[0]===i||picked)dot(x,y,25,red,cream,1.4)
   star(x,y,17,picked?cream:'#efc575');dot(x,y,4,ink,cream)
   if(i===next)dot(x,y,27+2*sin(3*t),null,'#ffad70',2)
  }
 }
 function grotto(){
  bg('#1e3840','#375a56','#152e37')
  for(let i=0;i<60;i++){
   const x=i*14,h=r()*80
   poly([[x-22,0],[x,h],[x+37,0]],'#183035aa')
   poly([[x-16,420],[x,420-h],[x+30,420]],'#112f33aa')
  }
  for(let x=0;x<5;x++)for(let y=0;y<5;y++)dot(...mirrorAt([x,y]),4,'#a6c5b272')
  dot(89,135,33,'#f2b34b',cream,3);dot(89,135,21,cream)
  for(let i=0;i<12;i++)inFrame(89,135,i*PI/6,()=>line([[0,38],[0,46]],'#f5cc88',2))
  dot(695,67,29,'#554131','#cca574',2,8)
  for(let i=0;i<3;i++)inFrame(693,67,(i-1)*.97,()=>dot(0,-10,6,'#93ba71',null,1,12))
 }
 function mirror(){
  const p=b.light.path.map(mirrorAt)
  g.save();g.shadowColor='#ffb425';g.shadowBlur=17
  line(p,'#f3aa3a99',13);line(p,cream,4.5);g.restore()
  for(const [i,o] of mirrors.entries()){
   const [x,y]=mirrorAt(o)
   if(i===b.selected)dot(x,y,39,null,cream,2.4)
   dot(x,y,31,'#264b4d','#a77439',3.7)
   inFrame(x,y,b.flags[i]?PI/4:-PI/4,()=>{
    poly([[-38,-4],[-34,-10],[34,-10],[38,-4],[34,7],[-34,7]],'#c08848',ink,2)
    line([[-31,-3],[31,-3]],'#a7e2db',8);line([[-27,-5],[31,-5]],'#e5fff6',2)
    dot(-34,0,3,brass);dot(34,0,3,brass)
   })
  }
  if(b.light.seed)petal(695,46,17,'#f7e7bd')
 }
 function fields(){
  bg('#5c9eae','#f5d698','#eeeece')
  dot(610,91,49,'#ffe9b5')
  for(let j=0;j<20;j++){
   const x=r()*810,y=54+r()*130,w=r()*94
   for(let i=0;i<6;i++)dot(x+(r()-.5)*w*1.3,y-r()*9,w*(.28+r()*.25),'#f9f2d840',null,1,5+r()*7)
  }
  for(let k=0;k<4;k++){
   const pts=[[0,422]]
   for(let i=0;i<=82;i++){
    const x=i*10
    pts.push([x,241+k*43+31*sin(x*.011+.9*k)+24*cos(.027*x+1.1*k)-r()*3])
   }
   poly(pts.concat([[810,424]]),['#81978d','#60877b','#3f715f','#20584e'][k])
  }
  for(let j=0;j<183;j++){
   const x=r()*800,y=411+r()*24
   line([[x,y],[x+8,y-r()*46]],'#e6c77599',1.6)
  }
 }
 function glide(t){
  const d=b.distance
  for(let k=0;k<3;k++){
   const x=184+(k+1-d)*466,y=405*ribbon[k]
   if(x<0||x>850)continue
   const len=405*.167
   for(let s of [-1,1]){
    const Y=y+s*len
    line([[x,Y],[x,s<0?-12:438]],ink,5)
    line([[x,Y],[x,s<0?-12:438]],cream,2)
    inFrame(x,Y,.03*sin(t*3),()=>{
     poly([[0,0],[10,0],[81,s*21],[10,s*19],[0,s*15]],k<b.n?'#426758':red,cream,1)
     poly([[23,s*4],[37,s*7],[37,s*19],[23,s*17]],cream)
    })
   }
   line([[x,y-len],[x,y+len]],'#fff6d8bc',2,[5,9])
   star(x,y,11,'#fff1b6')
  }
  for(let i=0;i<4;i++){
   const x=72+(121*i+675-75*d)%560,y=104+wind(d+.27*i)*321
   line([[x,y],[x+21,y-6],[x+35,y-6]],'#fffae59c',2)
  }
  inFrame(184,b.row*405,b.velocity*.47,()=>{
   line([[-115,3],[-56,3]],'#ffefc9cb',1.7,[9,10])
   poly([[-59,-24],[57,0],[-43,3]],'#fffbea','#845e3f')
   poly([[-43,3],[57,0],[-26,25]],'#d3c3aa','#845e3f')
   poly([[-29,-11],[57,0],[-58,16]],cream,'#845e3f')
   poly([[-32,0],[-19,-1],[-31,10]],red)
  })
 }
 function river(){
  bg('#284947','#2d6966','#46908c')
  for(let i=0;i<73;i++){
   const x=r()*800,y=r()*420
   line([[x,y],[x+12+r()*43,y+1]],'#c4e6d650',1.4)
  }
  for(let a of [-1,1])for(let i=0;i<58;i++){
   const y=i*8,x=400+a*(321+18*cos(i*.41)+r()*53)
   dot(x,y,56,'#405745',null,1,42)
   dot(x+4*a,y-12,48,'#63804a',null,1,29)
   if(i%3===0)dot(x-48*a,y,10+r()*18,'#98ad68','#5c7e50',1,9+r()*12)
   if(i%7===0)petal(x-21*a,y,10,cream)
  }
 }
 function voyage(t){
  const d=b.distance
  for(let i=0;i<29;i++){
   const y=(i*127+d*205)%452-10
   const x=130+(i*117.37)%521+10*sin(t*.69+i)
   line([[x,y],[x-1,y+13],[x+2,y+29]],'#f3fad461',1.6)
  }
  for(let k=0;k<3;k++){
   const y=309-(k+1-d)*258,x=currentX(k+1,banks[k])
   if(y< -14||y>450)continue
   const spread=157*.29
   for(let a of [-1,1]){
    const u=x+a*spread
    line([[a<0?49:761,y],[u,y]],'#4b382f',17)
    line([[a<0?49:761,y-3],[u,y-3]],'#ae7348',7)
    dot(u,y,14,'#91704b',ink,2);dot(u,y-6,12,brass,ink,2);dot(u,y-6,7,red,cream)
   }
   if(k>=b.n)petal(x,y,10,'#fffce6')
  }
  const x=currentX(d,b.lane)
  inFrame(x,315,b.velocity*.22,()=>{
   line([[-14,25],[-20,42],[-32,64]],'#a3ece582',2)
   line([[14,25],[20,42],[32,64]],'#a3ece582',2)
   dot(5,6,22,'#15353199',null,1,51)
   g.beginPath();g.moveTo(0,-51);g.bezierCurveTo(-48,-6,-12,36,0,47);g.bezierCurveTo(39,1,17,-33,0,-51);fill('#91ab52');stroke(cream,1.8)
   line([[0,-37],[0,37],[6,54]],'#48652c',2)
   for(let j=0;j<5;j++)line([[-12,-16+j*9],[1,-24+j*9],[13,-14+j*9]],'#587f45',1.5)
   for(let k=0;k<=b.n;k++)petal((k%2-.5)*16,18-k*11,8,cream)
  })
  const aim=currentX(d,b.tiller)
  line([[x,357],[aim,385]],cream,2);dot(aim,385,5,cream)
 }
 prepare()
 ;({1:metalPlate,2:cloth,3:fields,9:grotto,10:river})[b.id]()
 mist()
 g=canvas.getContext('2d');prepare()
 const paint=({1:machine,2:seam,3:glide,9:mirror,10:voyage})[b.id]
 return ()=>{g.drawImage(scene,0,0,800,420);paint(b.still?0:b.age)}
}
