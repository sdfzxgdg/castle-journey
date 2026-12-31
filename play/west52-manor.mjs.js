import {porch77,blossom77} from './art/shore77-marsh.mjs.js'
import {batch} from './sculpt.mjs.js'
import {home,baySteps} from './west52-ground.mjs.js'
import {westState} from './west52.mjs.js'
import {daylight} from './almanac.mjs.js'
const {PI,max,min,cos,sin,hypot}=Math
const paper=0xe9d8ac,shade=0xa89881,oak=0x774131,cedar=0x513528,gold=0xc39e59,rail=0x36564d,cream=0xf3e3bd
const slate=0x334d63,blue=0x4b6271,brick=0x864537,timber=0xa16342,teal=0x386961,ink=0x332c26
const floors=[0x9c6447,0xac734f,0xb17b55,0x986648],roof=[0x475f70,0x455869,0x314c60,0x354d60]
const {x:X,y:Y,z:Z,storey:H}=home
export function manor(api){
 const {T,layer,materials:m,r,pick,wall,post,at,parent,point,motion,tracked}=api
 const shell=layer(m.timber,'潮汐莊園・兩層木骨與粉牆',X,Y+4,Z,1050)
 const rock=layer(m.stone,'潮痕・拱腳與滲水石基',X,Y,Z,825)
 const top=layer(m.timber,'臨汊石板瓦・山牆與老虎窗',X,Y+10,Z,945)
 const sash=layer(m.trim,'複窗・軸栓與欄杆',X,Y+4,Z,265)
 const panes=layer(m.glaze,'冬園・映光的薄玻璃',X,Y+4,Z,245,false)
 const loft=layer(m.timber,'臨窗的書樓與通向高路的門廊',X,Y+3,Z,204)
 const items=layer(m.trim,'觀鳥筆記・居所木作與銅件',X,Y+2,Z,67)
 const flora=layer(m.leaf,'花槽與屋沿攀援的紫藤',X,Y+4,Z,137)
 const warm=layer(m.glow,'黃昏・窗簷燈',X,Y+3,Z,284,false)
 function moulding(x,z,y,w,d,b=loft){
  for(const [offset,c] of [[.025,oak],[.11,cream],[.195,shade]])b.box(x,y+offset,z,w+.175-offset*.66,.094,d+.167-offset*.65,c)
 }
 function postFoot(x,z,h,foot,colour){
  rock.box(x,foot+(Y-foot)*.5-.146,z,.567,Y-foot+.19,.567,0x776752)
  moulding(x,z,Y-.26,.62,.62,rock)
  shell.box(x,Y+h*.5,z,.247,h,.247,colour)
  for(let k of [0,h-.19])moulding(x,z,Y+k,.29,.29,sash)
 }
 function windscreen(x,z,a,w,h,bay,level){
  const y=Y+H*level
  const point=(u,v,d)=>[x+u*cos(a)+d*sin(a),y+v,z-u*sin(a)+d*cos(a)]
  const box=(b,u,v,d,width,height,depth,c)=>b.box(...point(u,v,d),width,height,depth,c,a)
  const step=bay?w*.5:w*.302,low=.804,high=h-.367,mid=(low+high)*.5
  // Sills and lintels frame real openings. No opaque blue rectangle.
  box(shell,0,low*.5,0,w+.082,low,.309,paper)
  box(shell,0,high+.19,0,w+.082,.38,.309,paper)
  for(let s of [-1,1]){
   const width=w/2-step+.057
   if(width>.09)box(shell,s*(w*.5-width*.5),mid,0,width,high-low,.312,paper)
   box(sash,s*(step-.047),mid,0,.132,high-low+.16,.394,cream)
   box(sash,s*(step-.087),mid,-.211,.167,high-low,.083,0xc79e73)
   box(sash,0,s===1?high:low,0,step*2+.425,.111,.646,cream)
   box(sash,0,s===1?high+.116:low-.116,.183,step*2+.516,.101,.31,shade)
   if(!bay){
    const u=s*(step+.337)
    box(shell,u,mid,.213,.544,high-low,.134,teal)
    for(let i=0;i<14;i++)box(sash,u,low+.14+(high-low-.28)*i/13,.309,.443,.076,.057,i%2?0x48796a:0x41675f)
    for(let i of [-1,1])box(sash,u,mid+i*.719,.324,.61,.081,.044,ink)
   }
   for(let k=0;k<4;k++){
    // Folded drapery leaves the centre of each view clear.
    const v=s*(step-.111+.094*k),d=-.269-.095*sin(k*1.86)
    const P=(u,h,o)=>point(u,h,d+o)
    const c=level?0xd7c1a4:0xb67155
    loft.quad(P(v-.058,high+.101,.025),P(v+.079,high+.101,0),P(v+.115,mid-.404,-.03),P(v+.035,mid-.4,.015),c,.87+.124*cos(k))
    loft.quad(P(v+.035,mid-.4,.015),P(v+.115,mid-.404,-.03),P(v+.117,.291,-.017),P(v-.071,.308,.041),c,.79+.135*cos(k))
   }
  }
  box(panes,0,mid,0,2*step-.118,high-low-.077,.009,0xc4e3da)
  if(!bay)box(sash,0,mid,0,.057,high-low,.142,cream)
  box(sash,0,high-.45,0,2*step-.097,.055,.129,cream)
  if(!bay)box(sash,0,mid-.33,0,2*step-.097,.049,.125,cream)
 }
 function porch(y,side){
  const z=Z+side*7
  for(let i=-3;i<=3;i++){
   const x=X+4*i
   if(!i&&y===Y){
    for(let j of [-1,1]){
     shell.box(x+j*1.747,y+H/2,z,.53,H,.342,paper)
     sash.box(x+j*1.448,y+1.64,z,.173,3.28,.452,oak)
     // Panelled doors lie open outwards, beside the walking line.
     const angle=j*side*1.32
     const u=x+j*1.413,w=z+side*.705
     shell.box(u,y+1.399,w,1.366,2.798,.132,oak,angle)
     for(const f of [.494,1.366,2.263])sash.box(u,y+f,w,1.077,.717,.178,0xaa6c43,angle)
     sash.ell(u+j*.133,y+1.146,w+side*.494,.07,.071,.083,gold,8,5)
    }
    shell.box(x,y+3.219,z,4,.796,.37,cedar)
    for(let j=-3;j<=3;j++)sash.box(x+j*.365,y+3.091,z+.211*side,.289,.332,.081,0xc29152)
    continue
   }
   windscreen(x,z,side>0?0:PI,4,H,false,+(y>Y))
  }
  for(const side of [-1,1])for(const j of [-1,0,1]){
   const z=Z+j*(14/3),view=side<0&&y>Y&&j===1
   windscreen(X+14*side,z,side*PI/2,14/3,H,view,+(y>Y))
  }
 }
 function rails(x0,x1,z,h,side){
  const n=Math.ceil((x1-x0)/.34)
  for(let i=0;i<=n;i++){
   const x=x0+(x1-x0)*i/n
   sash.beam([x,h+.09,z],[x,h+.936,z],.038,cream,6)
   sash.ell(x,h+.65,z,.079,.124,.079,shade,6,4)
  }
  for(const u of [.116,.953,1.036])sash.box((x0+x1)*.5,h+u,z,x1-x0,.117,.135,u>1?rail:cream)
  wall((x0+x1)/2,z,x1-x0,.181,h,h+1.047)
 }
 // The ground level follows one dry route all the way to the back.
 rock.box(X,Y-1.75,Z,28.63,3.18,14.29,0x786d5a)
 shell.box(X,Y-.183,Z,28.2,.33,14.67,0x574739)
 wall(X,Z,28.18,14.2,Y+2*H-.034,Y+12.72)
 for(let level=0;level<=1;level++){
  const y=Y+H*level
  for(const s of [-1,1]){
   const z=Z+7*s
   wall(X+s*14,Z,.251,14.216,y-.04,y+H)
   for(let j of [-1,1])wall(X+j*7.739,z,12.49,.275,y-.04,y+H)
   wall(X,z,3.16,.275,y+2.84,y+H)
   shell.box(X,y+H-.114,z,28.53,.233,.531,rail)
   shell.box(X+14*s,y+H-.114,Z,.536,.233,14.31,rail)
   for(let i=-3;i<=4;i++){
    const x=X-2+4*i
    shell.box(x,y+H/2,z,.263,H,.414,cream)
    sash.box(x,y+H/2,z+.254*s,.145,H,.092,shade)
   }
   shell.box(X,y+H-.314,z+.237*s,28.64,.12,.163,cream)
  }
  porch(y,1)
  for(let i=-3;i<=3;i++){
   if(!level&&!i){
    const z=Z-7
    for(let j of [-1,1]){
     shell.box(X+j*1.748,y+H/2,z,.523,H,.312,paper)
     sash.box(X+j*1.44,y+1.414,z,.161,2.96,.404,oak)
     shell.box(X+j*1.71,y+1.4,z-.66,1.41,2.81,.106,teal,j*1.318)
    }
    shell.box(X,y+3.21,z,4,.824,.414,oak)
    continue
   }
   windscreen(X+i*4,Z-7,PI,4,H,false,level)
  }
  if(level){
   wall(X,Z+7,3.17,.461,y,y+H);wall(X,Z-7,3.17,.461,y,y+H)
  }
  // Exposed joists are cut around the same stair opening as the floor.
  for(let j=0;j<35;j++){
   const z=Z-6.8+j*.4
   const strips=level&&Math.abs(z-home.stair)<1.19?[[-108,-103.07],[-95.98,-80]]:[[-108,-80]]
   for(const [u,v] of strips)loft.box((u+v)*.5,y-.093,z,v-u,.186,.394,pick(floors))
  }
  for(let i=0;i<=7;i++){
   const x=-108+i*4,left=!level&&x<=-96&&x>=-103.16
   loft.box(x,y+H-.264,left?Z+1.921:Z,.213,.21,left?10.06:14.1,cedar)
  }
 }
 for(let i=0;i<4;i++)shell.box(X,Y+2*H-.081,Z-5.25+i*3.5,28,.168,3.51,paper)
 const stair=home,ds=(stair.start-stair.end)/stair.n
 for(let i=0;i<stair.n;i++){
  const x=stair.start-ds*(i+.5),y=Y+H*(i+1)/stair.n,z=stair.stair
  loft.box(x,y-.097,z,ds+.005,.194,2.45,pick(floors))
  items.box(x+.145,y-.024,z,.054,.053,2.45,gold)
  for(let s of [-1,1]){
   const v=z+s*1.189
   loft.beam([x+.16,y+.929,v],[x-.16,y+.929+H/stair.n,v],.065,oak,7)
   if(i%2===1)loft.beam([x,y,v],[x,y+.994,v],.042,rail,6)
   if(i>2)loft.box(x,y-.12-(y-Y)*.5,v,ds+.006,y-Y,.114,0x81634a)
  }
 }
 for(let s of [-1,1]){
  const z=stair.stair+s*1.209
  wall(-99.52,z,7.063,.147,Y-.05,Y+H+.967)
  rails(-102.96,-95.83,z,Y+H,s)
 }
 loft.box(-95.96,Y+H+.519,home.stair,.14,1.037,2.42,oak)
 wall(-95.96,home.stair,.14,2.42,Y+H-.157,Y+H+1.04)
 // The veranda's long, worn floor boards meet a real gangway.
 for(let side of [-1,1]){
  const z=Z+side*9.04,width=side<0?8.36:28.66,count=side<0?2:8
  shell.box(X,Y-.21,z,width,.313,4.24,cedar)
  for(let i=0;i<16;i++)loft.box(X,Y-.053,z-1.96+i*.26,width,.102,.252,pick(floors))
  for(let j=0;j<=count;j++){
   const x=X+width*(j/count-.5)
   if(Math.abs(x-X)<3.24)continue
   postFoot(x,z+1.76*side,3.28,min(Y-.55,at(x,z+1.76*side)),cream)
   post(x,z+1.76*side,.174,Y,Y+3.28)
  }
  for(let s of [-1,1]){
   const a=-width/2+X,b=width/2+X
   if(side===1&&s===1)rails(-90.33,b,z+1.797,Y,s)
   if(side===1&&s===-1)rails(a,-97.67,z+1.797,Y,s)
  }
  top.quad([X-width/2-.36,Y+3.63,z-side*2.255],[X+width/2+.36,Y+3.63,z-side*2.255],[X+width/2+.36,Y+3.091,z+side*2.366],[X-width/2-.36,Y+3.091,z+side*2.366],slate)
  shell.box(X,Y+3.01,z+side*2.343,width+.71,.177,.207,rail)
  for(let i=0;i<=count*5;i++){
   const x=X+(i/(count*5)-.5)*width
   top.beam([x,Y+3.649,z-side*2.255],[x,Y+3.123,z+side*2.366],.04,blue,5)
  }
 }
 // Dormers punctuate the larger roof. Offset wings sit on the same
 // house, with the upper ceiling hiding the high cold attic.
 function gable(x,z,w,d,y,lift,colour,along=false){
  const P=(u,v,h)=>along?[x+v,y+h,z-u]:[x+u,y+h,z+v]
  for(let s of [-1,1]){
   top.quad(P(-w/2,s*d/2,0),P(w/2,s*d/2,0),P(w/2,0,lift),P(-w/2,0,lift),colour)
   top.quad(P(s*(w/2-.351),-d/2,0),P(s*(w/2-.351),d/2,0),P(s*(w/2-.351),0,lift),P(s*(w/2-.351),0,lift),paper)
   top.beam(P(-w/2,s*d/2,0),P(w/2,s*d/2,0),.113,cream)
   for(let i=1;i<Math.ceil(lift*2.8);i++){
    const q=i/Math.ceil(lift*2.8),v=s*d*.5*(1-q)
    top.beam(P(-w/2,v,lift*q+.019),P(w/2,v,lift*q+.019),.033,pick(roof),5)
   }
   for(let k of [-1,1])top.beam(P(k*w/2,s*d/2,-.01),P(k*w/2,0,lift+.03),.102,cream)
  }
  top.beam(P(-w/2,0,lift),P(w/2,0,lift),.15,rail,8)
 }
 gable(X,Z,29.92,15.681,Y+H*2,5.91,slate)
 for(let i of [-2,0,2]){
  const x=X+i*4.49,y=Y+H*2+.3
  const z=Z+5.79
  shell.box(x,y+1.62,z,3.24,3.46,4,cream)
  gable(x,z,5.11,4.29,y+3.24,2.11,blue,true)
  shell.box(x,y+1.66,z+2.012,2.24,2.25,.163,0x304958)
  for(let j of [-1,0,1])sash.box(x+j*.933,y+1.66,z+2.136,.094,2.336,.119,cream)
  for(let j of [-1,1])sash.box(x,y+1.654+j*.46,z+2.148,2.14,.071,.115,cream)
  if(i>0)continue
  top.box(x+3.16,y+4.3,Z-2.71,1.378,7.31,1.52,brick)
  for(let j=0;j<3;j++)top.box(x+3.16,y+7.86-.173*j,Z-2.71,1.59,.135,1.76,j===0?shade:brick)
 }
 // An attached weather turret, well clear of the west-facing opening.
 const tx=-80.61,tz=-31.54
 shell.beam([tx,Y-.6,tz],[tx,Y+10.19,tz],3.135,paper,12,3.213)
 top.beam([tx,Y+10.09,tz],[tx,Y+16.42,tz],3.94,slate,12,.247)
 top.beam([tx,Y+16.32,tz],[tx,Y+18.62,tz],.091,rail,7)
 post(tx,tz,3.205,Y-.74,Y+16.31)
 for(let k=0;k<12;k++){
  const a=k*PI/6
  const point=(h,d)=>[tx+d*sin(a),Y+h,tz+d*cos(a)]
  top.beam(point(10.1,3.97),point(16.54,.193),.069,teal,5)
  for(let h of [2.1,5.7,8.71]){
   sash.box(...point(h,3.131),.89,h===8.71?1.7:2.06,.16,0x2c4d55,a)
   sash.box(...point(h,3.249),.067,h===8.71?1.7:2.06,.052,cream,a)
   sash.box(...point(h+.28,3.249),1.015,.069,.092,cream,a)
  }
 }
 // Broad shutters swing outside the real west opening. Independent
 // hinges keep the window ledge and travel lane fixed.
 baySteps.mesh(parent,m.trim,'書樓・觀潮踏台')
 const shutters=[]
 for(let s of [-1,1]){
  const b=batch(),u=s*1.122
  b.box(u,0,0,2.223,2.691,.091,rail)
  for(let i=0;i<19;i++)b.box(u,-1.23+i*.137,0,2.119,.088,.148,i%2?teal:0x508173)
  for(let side of [-1,1])b.box(u+side*.98,0,0,.134,2.7,.184,cream)
  const o=b.attach(parent,m.trim,'臨海百葉窗',true)
  o.position.set(-108.291,Y+H+2.009,Z+14/3-s*2.26);shutters.push({s,o})
  tracked(o,-108,Y+H,-19.41,171,true)
 }
 // A shut album opens on the study table with separate leaf and spine.
 const x=-99.128,z=-22.61,y=Y+.89
 function table(x,y,z,a,b){
  loft.box(x,y-.061,z,a,.122,b,oak)
  for(let u of [-1,1])for(let k of [-1,1]){
   const p=x+u*(a/2-.117),q=z+k*(b/2-.117)
   items.beam([p,y-.902,q],[p,y-.117,q],.082,oak,9,.071)
   items.ell(p,y-.688,q,.1,.142,.1,timber)
  }
  wall(x,z,a,b,y-1.14,y+.34)
 }
 table(x,y,z,1.52,2.68)
 items.box(x+.13,y+.054,z,.694,.089,.876,0x493629)
 items.box(x+.13,y+.103,z,.641,.039,.836,0xe6c994)
 const leaf=batch()
 leaf.box(0,0,.423,.708,.037,.84,0x456256)
 leaf.box(0,-.029,.423,.634,.021,.812,0xe7c790)
 for(let i=0;i<8;i++)leaf.box(.011,-.044,.186+i*.074,.32+.133*cos(i),.003,.018,0x6b6743)
 const album=leaf.attach(parent,m.trim,'觀潮筆記・手繪海鳥')
 album.position.set(x+.13,y+.131,z-.417);tracked(album,x,y,z,56)
 // A sketched white wader, tidal ruler and ink washes fill the open page.
 const sketch=(a,b,c=.008)=>[x+.117+b,y+.124+c,z+a]
 for(let i=0;i<12;i++){
  const u=(r()-.47)*.47,h=.056+.067*r()
  items.box(x+.27+r()*.075,y+.128+i*.00028,z+u,.014,.002,h,pick([0x779486,0x70958c,0xab9d70]))
 }
 const inkline=(a,b,k)=>items.beam(sketch(...a),sketch(...b),.0043,k,5)
 for(let j=0;j<16;j++){
  const a=j*PI/8,b=(j+1)*PI/8
  items.quad(sketch(.11,.014),sketch(.105+.172*cos(a),.009+.092*sin(a)),sketch(.105+.172*cos(b),.009+.092*sin(b)),sketch(.092,.016),j>8?0xd4d2b1:0xf3e2c2)
  inkline([.105+.172*cos(a),.009+.092*sin(a)],[.105+.172*cos(b),.009+.092*sin(b)],0x574c33)
 }
 for(const side of [-1,1]){
  const a=side*.057
  inkline([.11+a,.074],[.119+a,.176],ink)
  inkline([.119+a,.176],[.092+a,.224],ink)
 }
 const line=[[-.029,.057],[-.094,.004],[-.119,-.08],[-.078,-.153],[-.128,-.19],[-.19,-.149],[-.273,-.118]]
 for(let j=1;j<line.length;j++)inkline(line[j-1],line[j],0x514836)
 items.ell(...sketch(-.129,-.176),.043,.005,.043,0xeee2bd,8,4)
 items.ell(...sketch(-.144,-.18,.014),.009,.005,.008,ink,6,4)
 for(let j=0;j<9;j++)inkline([.01+j*.018,.006],[.172+j*.01,.04-j*.008],0xb39672)
 // Inkstone, a brass telescope case and pressed rushes.
 for(let j=0;j<3;j++){
  const x0=x+.41-j*.123,z0=z+.592+j*.058
  items.beam([x0,y+.024,z0],[x0-.32,y+.024,z0+.26],.018,j===0?0x9c392f:gold,7)
  items.beam([x0,y+.024,z0],[x0+.044,y+.024,z0-.038],.018,cream,7,.004)
 }
 items.box(x-.27,y+.052,z+.815,.311,.1,.359,ink)
 items.beam([x-.27,y+.074,z+.8],[x-.27,y+.141,z+.8],.103,0x28404a,10)
 items.beam([x-.27,y+.124,z+.8],[x-.27,y+.24,z+.8],.082,teal,10,.046)
 for(let j=0;j<4;j++){
  let p=[x-.27,y+.18,z+.8],q=[x-.19+.16*cos(j*2),y+.49+.07*sin(j*1.41),z+.82+.146*sin(j*2)]
  items.beam(p,q,.007,rail,5)
  items.ell(...q,.026,.067,.031,0xd0ad60,6,5,j*.23)
 }
 // A reading chair, glazed cabinet, drying papers and a lit writing desk.
 for(let level=0;level<=1;level++){
  const y=Y+H*level
  const u=level?-88.53:-104.63,v=level?-22.72:-19.95
  loft.box(u,y+.32,v,2.67,.573,1.08,cedar)
  items.box(u,y+.689,v,2.57,.258,1.07,level?0xb19459:0x2c605d)
  items.box(u,y+1.04,v+.465,2.642,.79,.214,level?0xd4bb89:0x548174)
  for(let s of [-1,1])items.ell(u+s*.775,y+.975,v+.22,.411,.336,.162,cream,12,7,.18*s,.022)
  wall(u,v,2.68,1.07,y-.026,y+1.24)
  for(let k=0;k<7;k++){
   const x=-88.39+.542*k
   loft.box(x,y+1.27,-30.548,.531,2.51,.661,cedar)
   for(let j=0;j<5;j++){
    for(let l=0;l<4;l++){
     const h=.197+.211*r()
     items.box(x-.182+l*.115,y+.091+j*.48+h*.5,-30.192,.106,h,.196,pick([0xac6649,0x83915c,0x8c542c,0x46604d,0x5e3845]))
     items.box(x-.182+l*.115,y+.091+j*.48+h-.048,-30.089,.091,.013,.012,gold)
    }
    items.box(x,y+.069+j*.48,-30.201,.532,.057,.258,timber)
   }
  }
  wall(-86.79,-30.556,4.1,.864,y,y+2.64)
  for(let i=0;i<3;i++){
   const x=-86.53-i*.14,z=-24.28-i*.12
   loft.box(x,y+.016+i*.001,z,4.89-.26*i,.022,5.51-.25*i,[0x4f2d29,0xb68b4e,0x873c32][i])
  }
  const x=-88.81,z=-24.51
  items.beam([x,y+H-.226,z],[x,y+H-.896,z],.024,ink)
  items.beam([x,y+H-.792,z],[x,y+H-1.124,z],.071,gold,7,.412)
  warm.ell(x,y+H-1.131,z,.244,.153,.245,0xffcb6b,14,7)
 }
 table(-86.91,Y+.867,-25.26,2.88,1.42)
 // A low chest with two generations of the house in washed wood frames.
 for(let level of [0,1]){
  const h=Y+H*level
  loft.box(-101.14,h+.39,-17.68,2.59,.76,.69,cedar)
  loft.box(-101.14,h+.803,-17.68,2.69,.085,.749,pick(floors))
  wall(-101.14,-17.68,2.61,.72,h,h+.84)
  for(let i of [-1,1])for(let j of [0,1]){
   items.box(-101.14+.627*i,h+.22+j*.354,-18.041,1.203,.324,.067,oak)
   items.ell(-101.14+.627*i,h+.22+j*.354,-18.096,.056,.039,.046,gold,8,5)
  }
  for(let k of [-1,1]){
   const u=-101.32+.421*k,b=h+1.107
   items.box(u,b,-17.74,.565,.488,.054,0x956b42)
   items.box(u,b,-17.778,.495,.409,.019,0xb6c9bd)
   items.box(u,b-.106,-17.792,.493,.171,.019,0x56868b)
   items.box(u,b-.033,-17.81,.161,.12,.01,cream)
   items.quad([u-.116,b+.031,-17.829],[u,b+.114,-17.829],[u+.114,b+.031,-17.829],[u+.109,b+.031,-17.829],slate)
  }
 }
 for(let j of [-1,1])for(let level of [0,1]){
  const x=-94+j*4.134,y=Y+H*level
  loft.box(x,y+1.548,-17.886,.197,3.103,.174,oak)
  loft.beam([x,y+2.566,-17.886],[x+j*.546,y+3.145,-17.886],.104,oak,5)
  post(x,-17.886,.114,y,y+3.103)
  items.beam([x,y+1.886,-17.886],[x,y+1.909,-18.164],.037,gold,5)
  items.beam([x,y+1.819,-18.164],[x,y+1.987,-18.164],.129,gold,7,.054)
  warm.ell(x,y+1.78,-18.164,.089,.131,.088,0xffcd77,8,5)
 }
 for(let i=0;i<5;i++){
  const x=-87.67+.24*i
  items.box(x,Y+.927+i*.09,-25.33,.564,.086,.814,pick([0x2e544a,0x93442e,0x855434]),i*.142)
 }
 porch77(shell,sash)
 for(let side of [-1,1]){
  const x=X+side*1.926
  warm.ell(x,Y+2.26,-16.412,.174,.264,.176,0xffc464,9,7)
  sash.beam([x,Y+2.477,-16.412],[x,Y+2.638,-16.412],.243,rail,6,.064)
  const start=X+side*3.07
  let previous
  for(let i=0;i<73;i++){
   const t=i/72,x=start+side*10.8*t,z=-12.674+.111*sin(i),y=Y+3.033-.55*r()-.24*sin(i*.35)
   const tint=pick([0x788a39,0x4d6436,0x576f34])
   const h=Y+3.002-.224*(.5+.5*sin(i*.352))+.146*(y-Y-2.762)
   if(i)flora.beam([x-side*.15,previous[0],previous[1]],[x,h+.047,z],.026,0x5a4d36,5,.024,false)
   previous=[h+.047,z]
   blossom77(flora,x,h,z,i,side,tint)
  }
 }
 point(-98.21,Y+2.377,-22.43,0xffcb86,7.23,6.22)
 point(-88.52,Y+H-1.33,-24.47,0xffc167,6.9,6.38)
 point(-102.08,Y+H+2.33,-23,0xffb672,9.17,5.93)
 let last=0
 motion.push((age,t)=>{
  const alpha=1-Math.exp(-Math.min(.064,Math.abs(t-last))*4.14);last=t
  for(const {o,s} of shutters){
   const target=-PI/2-s*(westState.window?2.68:.091)
   o.rotation.y+=(target-o.rotation.y)*alpha
  }
  album.rotation.x+=((westState.notes?-2.99:0)-album.rotation.x)*alpha
 })
 for(const {o,s} of shutters)o.rotation.y=-PI/2-s*.091
 for(let group of [shell,top,rock,sash,loft,items,flora,warm,panes])group.finish()
}
