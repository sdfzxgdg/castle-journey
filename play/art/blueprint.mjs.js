// A wing workshop, measured from the same profile as the aircraft
// outside. The sheet is an in-world surface with a solid tilted back.
import * as T from '../vendor/three.module.min.js'
import {ribSection} from './courier.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {person} from '../people.mjs.js'
const {sin,cos,atan2,hypot,min,max,abs}=Math
const a=.621,v=cos(a),h=sin(a)
const lamp=0x395a51,dark=0x442f27,edge=0xb7854c,brass=0xca9959,steel=0x6f7165,shade=0x354042,wax=0xe4c293,paper=0xf5d9ae
const c=-18.35,d=113.93,Y=1.419
const U=-15.148,V=112.662
export const engineerOn=()=>daylight.hour>=6.4&&daylight.hour<19.43
const S=sin(Math.PI/3)
const staffX=1980+.5*U+S*V,staffZ=6400-S*U+.5*V
export const engineerSpot109={x:staffX,y:75,z:staffZ}
export const engineerNear=p=>abs(p.x-staffX)<2.11&&abs(p.z-staffZ)<2.11&&abs(p.y-75)<1.4&&engineerOn()&&hypot(p.x-staffX,p.z-staffZ)<2.11
export const engineerSolid=(x,y,z,r,H)=>r<1.3&&abs(x-staffX)<1.67&&y<76.7&&y+H>75.05&&engineerOn()&&hypot(x-staffX,z-staffZ)<r+.264
let hello=-100,folio=-100,observed=null
export const mechanicState=()=>observed
const bookX=1980+.5*c+S*d,bookZ=6400-S*c+.5*d
export function askEngineer(p,t){
 hello=t
 return atan2(staffX-p.x,staffZ-p.z)
}
export function readBoard(p,t){
 folio=t
 return [atan2(bookX-p.x,bookZ-p.z),atan2(p.y+1.585-(75+Y),max(.28,hypot(bookX-p.x,bookZ-p.z)))]
}
export function deskLens(p,t,az){
 if(t-folio<0||t-folio>6.84||abs(p.x-bookX)>4||abs(p.z-bookZ)>4)return 0
 const f=atan2(bookX-p.x,bookZ-p.z)-az,q=cos(f)
 const fade=limit(min(t-folio,6.84-t+folio)/.465)*limit((q-.853)/.147)
 const zoom=limit((hypot(bookX-p.x,bookZ-p.z)-1.55)*.94)
 return 25*fade*fade*(3-2*fade)*zoom
}
const limit=t=>max(0,min(1,t))
function printSheet(){
 if(typeof document==='undefined')return null
 const sheet=document.createElement('canvas');sheet.width=1152;sheet.height=680
 const g=sheet.getContext('2d')
 if(!g?.fillText||!g?.ellipse||!g?.strokeText)return null
 const r=random(39811)
 g.fillStyle='#264f69';g.fillRect(0,0,sheet.width,sheet.height)
 const chalk='#ece2c6',pale='#9bbac1',red='#ffa768'
 function ink(points,col=chalk,width=2,loop=false){
  g.beginPath();g.moveTo(...points[0]);for(let k=1;k<points.length;k++)g.lineTo(...points[k]);if(loop)g.closePath()
  g.strokeStyle=col;g.lineWidth=width;g.stroke()
 }
 function label(x,y,s,size=19,col=chalk){
  g.font='500 '+size+'px Georgia, serif';g.fillStyle=col;g.fillText(s,x,y)
 }
 function ring(x,y,w,h,c=chalk,line=2){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.strokeStyle=c;g.lineWidth=line;g.stroke()
 }
 for(let j=0;j<500;j++){
  g.fillStyle=r()<.5?'#ecdfb706':'#00122e07';g.fillRect(0,r()*680,1152,1)
 }
 for(let x=28;x<1132;x+=21)ink([[x,24],[x,654]],'#bdd6d221',.8)
 for(let y=24;y<655;y+=21)ink([[28,y],[1120,y]],'#bdd6d222',.8)
 ink([[26,23],[1124,23],[1124,655],[26,655]],chalk,3,true)
 ink([[37,34],[1113,34],[1113,644],[37,644]],pale,1,true)
 label(61,78,'AIR MAIL   /   No. 07',34)
 label(62,106,'RIBS     •     SPRUCE  &  LINEN',16,pale)
 const f=34,fold=.66
 const plan=(u,z)=>[396+f*u,304-f*z]
 for(let s of [-1,1]){
  for(const [span,depth,z] of [[9.24,2.69,fold],[3.37,1.62,-4.225]]){
   let left=[],right=[]
   for(let j=0;j<=40;j++){
    const a=j/40
    const w=depth*(1-(span>8?.202:.362)*a-.70*max(0,(a-.9)*10)**2),q=z-.86*a*a
    const lo=plan(s*a*span,q-.49*w),hi=plan(s*a*span,q+.494*w)
    if(j%2===0)ink([lo,hi],pale,1.54)
    if(j===30)ink([lo,hi],red,3)
    left.push(lo);right.push(hi)
   }
   ink(left.concat(right.reverse()),chalk,3,true)
  }
  ink([plan(.23*s,-5.7),plan(.37*s,-3.4),plan(.795*s,.3),plan(.81*s,4.3),plan(.74*s,5.06),plan(0,5.43)],chalk,3)
  ink([plan(.11*s,-5.6),plan(.42*s,.4),plan(.6*s,3.9)],pale)
 }
 ring(396,310,17,52);ring(396,151,15,14)
 ink([[343,117],[449,117]],pale,4)
 g.setLineDash([14,6,3,6]);ink([[396,83],[396,548]],pale);ink([[55,286],[733,286]],pale);g.setLineDash([])
 ink([[83,365],[83,389],[709,389],[709,365]],pale)
 label(430,412,'18.48 m',18)
 ink([[758,34],[758,534]],pale)
 for(let i=0;i<3;i++){
  const z=134+149*i,curve=ribSection.map(([a,y])=>[918-278*a,z-43*y])
  ink(curve,chalk,2.9,true)
  ink([[778,z],[1070,z]],pale,1)
  for(let j=0;j<5-i;j++)ring(842+42*j,z-11+j*1.12,9.1-j*.57,9-j*.35,i===1?red:pale,1.8)
  label(789,z+38,'R '+(i?'0'+(4+i):'01')+'    /    '+['ROOT','SPAR','TIP'][i],19)
 }
 ink([[36,539],[1111,539]],pale)
 const side=[[86,583],[148,575],[181,563],[235,560],[274,571],[472,590],[527,560],[547,562],[554,602],[208,614],[88,606],[86,583]]
 ink(side);ink([[75,546],[75,631]],chalk,4);ring(120,624,14,14);ring(499,621,6,6)
 ink([[114,595],[533,595]],pale,1)
 ink([[753,539],[753,645]],pale);ink([[951,539],[951,645]],pale)
 label(782,582,'W I N G',29);label(786,618,'SHEET  03',17,pale);label(985,607,'07',61,red)
 ring(1014,588,49,47,red,2.5)
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function layout(b,lit){
 const q=(x,y,t=0)=>[c-x,Y+h*y+v*t,d+v*y-h*t]
 function quad(w,l,th,color){
  b.quad(q(-w,-l,th),q(w,-l,th),q(w,l,th),q(-w,l,th),color)
 }
 quad(1.023,.572,0,0x8c572c)
 for(let s of [-1,1]){
  b.beam(q(s*1.019,-.577),q(s*1.019,.574),.031,dark,6)
  b.beam(q(-1.022,s*.58),q(1.022,s*.58),.031,edge,6)
  b.beam(q(.82*s,.446,-.02),q(.82*s,.426,-.739),.034,brass,7)
  b.beam([c+s*.88,1.032,113.41],[c+s*.88,1.032,114.56],.036,shade,6)
  for(let r of [-1,1]){
   b.beam(q(.908*r,s*.521,.006),q(.908*r,s*.521,.021),.018,brass,12)
   b.beam(q(.907*r,s*.52,.021),q(.885*r,s*.463,.014),.011,brass,6)
  }
 }
 // Slide ruler and brass dividers on the lip.
 b.beam(q(-1,-.553,.052),q(1,-.553,.052),.032,dark,4)
 b.beam(q(.306,-.515,.054),q(.899,-.515,.054),.021,wax,4)
 for(let i=0;i<41;i++){
  const x=.313+i*.0143
  b.beam(q(x,-.527,.07),q(x,i%5===0?-.502:-.513,.071),.0014,shade,4)
 }
 for(let r of [-1,1])b.beam(q(-.524,-.531,.089),q(-.748,-.469+.062*r,.081),.0057,brass,6)
 b.beam(q(-.524,-.531,.081),q(-.524,-.531,.099),.016,steel,9)
 // Articulated lamp with a rolled rim, real underside and incandescent bulb.
 const foot=[c-1.25,1.078,114.48],knee=[c-1.462,1.858,114.49],joint=[c-.822,2.162,113.719]
 b.beam([foot[0],1.022,foot[2]],foot,.122,lamp,16,.075)
 for(const s of [-1,1]){
  const offset=p=>[p[0]+s*.026,p[1],p[2]]
  b.beam(offset(foot),offset(knee),.011,lamp);b.beam(offset(knee),offset(joint),.011,lamp)
  b.beam([knee[0]+s*.032,knee[1],knee[2]],[knee[0]+s*.046,knee[1],knee[2]],.033,brass,12)
 }
 b.beam(joint,[c-.768,2.026,113.693],.054,lamp,16,.071)
 b.beam([c-.768,2.026,113.693],[c-.708,1.936,113.676],.075,lamp,20,.162)
 b.beam([c-.708,1.936,113.676],[c-.696,1.922,113.674],.168,brass,20)
 lit.ell(c-.69,1.904,113.682,.059,.061,.061,0xffdc8c,12,8)
}
function spindle(b){
 const x=U-.183*.99,y=1.046+.022,z=V+.626
 // Fixture front faces the standing mechanic. Shaft axes coincide with
 // the spanner's jaw point through its entire adjustment.
 b.box(x,.881,z+.152,.467,.224,.35,steel)
 b.box(x,.73,z+.245,.387,.59,.189,dark)
 for(let j=0;j<5;j++)b.beam([x,y,z+.04+j*.041],[x,y,z+.077+j*.041],.153+(j%2)*.022,j%2?shade:steel,18)
 for(let i=0;i<8;i++){
  const a=tau*i/8
  b.beam([x+.117*cos(a),y+.117*sin(a),z+.027],[x+.117*cos(a),y+.117*sin(a),z+.052],.014,brass,6)
 }
 b.beam([x,y,z+.026],[x,y,z-.019],.029,brass,6,.024)
 b.beam([x,y,z-.019],[x,y,z-.026],.015,shade,7)
 for(let i=0;i<3;i++){
  b.beam([x+.315+.074*i,1.025,z+.177],[x+.315+.074*i,1.06,z+.44],.014,shade,6)
  b.ell(x+.315+.074*i,1.06,z+.44,.023,.013,.019,steel)
 }
}
export function drafting(aero){
 const root=new T.Group();aero.add(root);root.visible=false
 const small=batch(),bulb=batch()
 layout(small,bulb);spindle(small)
 const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.14,side:T.DoubleSide})
 small.attach(root,matte,'製圖燈、傾斜桌與校軸台',true)
 bulb.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'工作燈')
 let printed=false,engineer,angle=0,previous=0
 function step(t,p){
  const range=hypot(p.x-bookX,p.z-bookZ,p.y-75)
  root.visible=range<64
  if(!root.visible){observed=null;return}
  if(!printed){
   const map=printSheet(),g=new T.PlaneGeometry(1.788,1.038)
   const surface=new T.Mesh(g,new T.MeshLambertMaterial({color:map?0xfffaf1:0x315d74,map,emissive:map?0x928560:0x000000,emissiveIntensity:.68,emissiveMap:map}))
   surface.position.set(c,Y+v*.009,d-h*.009);surface.rotation.order='XYZ';surface.rotation.x=Math.PI/2-a;surface.rotation.y=Math.PI
   surface.name='木製翼肋・七號郵機';root.add(surface);printed=true
  }
  if(!engineer){
   engineer=person(T,root,false,3)
   engineer.root.position.set(U,.022,V)
  }
  const dt=min(.12,max(0,t-previous));previous=t
  const e=engineer.root;e.visible=engineerOn()&&range<40
  if(!e.visible){observed=null;return}
  const age=t-hello,wave=age>=0&&age<3.68?limit(min(age/.42,(3.68-age)/.61)):0
  const x=p.x-staffX,z=p.z-staffZ
  const target=wave?atan2(.5*x-S*z,S*x+.5*z):0
  angle+=atan2(sin(target-angle),cos(target-angle))*(1-exp52(-dt*5.9))
  e.rotation.y=angle
  engineer.animate(t,0,wave,false,limit(1-abs(angle)*1.31)*(1-wave))
  if(globalThis.__sailFinish)observed={age,wave,angle,grip:!!engineer.tool?.visible}
 }
 const exp52=Math.exp
 return step
}
