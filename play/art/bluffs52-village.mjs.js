// The public lanes climb past a stone signal house. Narrow net lofts and
// a draughty boat shed stand below the upper courts. These are occupied
// exteriors. The only indicated open house remains across the cove.
import {casement120} from './casement120.mjs.js'
import {laneDist52} from './bluffs52-relief.mjs.js'
import {sin,cos,max,min,PI,shade,random,hypot} from '../sculpt.mjs.js'
const slate=0x3e565b,ash=0x675d50,old=0x734a34,straw=0xccc090,red=0x9d4639,ink=0x2a3537,blue=0x365e65,white=0xe7d9b9
const steel=0x475664,wine=0x74342a,coal=0x3a4145
// Easting, southing, width along ridge, depth, yaw, storeys,
// roof, plaster, gallery. Coordinates relative to the inland point.
export const cottages52=[
 [152.9,93.43,11.62,5.13,.082,1,blue,0xad7954,1],
 [179.34,91.86,8.62,5.57,.086,1,coal,0xd9c192,2],
 [194.85,91.55,12.44,5.21,.037,1,ash,0x9b613f,3],
 [220.41,88.89,8.72,5.33,.206,1,steel,0xe5d2ad,1],
 [150.67,77.45,8.67,6.18,.145,1,ash,straw,0],
 [162.68,75.81,8.31,6.77,.063,1,red,white,2],
 [186.94,74.87,9.56,6.6,.048,2,slate,0xdecfa3,1],
 [201.67,74.54,6.66,5.81,.117,1,ash,0x926342,0],
 [228.54,69.17,7.67,6.15,.124,2,blue,straw,3],
 [251.38,68.98,12.31,6.59,-.079,1,red,0xc5a877,2],
 [151.22,60.46,8.89,6.7,.09,2,coal,0xd3ac77,2],
 [178.3,58.82,8.11,7.22,.068,1,slate,white,0],
 [190.82,59.14,8.22,6.48,-.126,1,red,straw,1],
 [201.12,59.77,7.94,5.25,-.073,1,coal,0x966641,3],
 [223.54,59.53,9.64,6.98,.167,2,slate,white,2],
 [149.85,43.44,8.18,5.84,.17,1,blue,white,2],
 [160.33,41.64,7.07,6,.082,2,slate,0xb99365,1],
 [188.86,40.28,12.9,6.64,-.104,1,steel,0xd7c69f,2],
 [201.55,41.35,8.63,6.18,-.157,1,red,straw,0],
 [229.78,41.19,9.94,6.06,.136,1,coal,white,3],
 [250.73,37.47,8.62,6.76,.013,2,blue,0xd5c095,1],
 [154.58,23.61,8.56,6,.017,1,coal,0xaf7453,1],
 [176.15,24.05,10.44,6.74,-.062,2,red,white,2],
 [186.82,24.68,7.71,7.07,.024,1,steel,0xcead6f,3],
 [221.41,21.71,8.54,6,.106,1,ash,0xddcca4,0],
 [150.45,6.88,9.14,6.57,.158,1,red,white,2],
 [173.66,5.32,8.12,6.66,-.022,2,steel,straw,1],
 [202.19,2.38,7.37,6.54,.135,1,ash,0xb47249,3],
 [231.45,.32,9.14,6.62,-.113,2,coal,0xccbd9c,2],
 [233.43,-24.17,7.52,6.62,.033,1,red,straw,3],
 [199.08,-27,8.53,6.59,-.077,1,blue,0xe7dabb,1],
 [174.62,-27.8,11.72,6.51,-.043,1,ash,0xa97851,2],
 [148.29,-35.02,7.23,5.77,-.43,2,coal,0xd9ccb7,0],
 [203.54,-45.12,13.28,7.53,-.105,1,ash,0xddc490,0],
 [165.12,-48.96,10.17,7.43,.018,1,slate,straw,1],
 [125.64,-57.42,8.49,5.71,-.34,1,ash,white,2]
]
export function villaFit52(y,row){
 const [x,z,w,d,a,n]=row,C=cos(a),S=sin(a)
 const ground=(u,v)=>y(x+C*u+S*v,z-S*u+C*v)
 let base=1e4,high=-1e4
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const Y=ground(i*(w+.36)/4,j*(d+.34)/4)
  base=min(base,Y);high=max(high,Y)
 }
 const F=ground(0,d*.46)+.19,H=max(F+.1,high-.56)+n*2.79+.56
 return {C,S,F,H,base:base-.65,high,ground}
}

function fishingHouse({b,t,at,lot,mark},row,index){
 const [x,z,w,d,a,n,tile,light,style]=row
 const {F,H,base,C,S}=villaFit52(at,row)
 const peak=d*(style===2?.247:.324),upper=H+peak,g=H-.161
 const xw=w*.5,zd=d*.5
 const P=(u,h,v)=>[x+C*u+S*v,h,z-S*u+C*v]
 const box=(u,h,v,l,k,q,c,fine=false)=>(fine?t:b).box(...P(u,h,v),l,k,q,c,a)
 const face=(m,A,B,D,E,c,l=1)=>m.quad(P(...A),P(...B),P(...D),P(...E),c,l)
 const strip=(m,x1,x2,lo,hi,v,c,l=1)=>face(m,[x1,lo,v],[x2,lo,v],[x2,hi,v],[x1,hi,v],c,l)
 box(0,(F+base)*.5,0,w+.36,F-base+.114,d+.34,index%2?0x736656:0x655a4d)
 box(0,(H+F)*.5,0,w,H-F,d,light)
 lot(x,z,w+.39,d+.37,base,H+peak,-a)
 mark(x,z,w*.83,d,.62)
 // A flashed ridge, contrasting broad eaves and bent return tiles.
 for(const s of [-1,1]){
  const D=s*(zd+.75),U=xw+.491
  const pitch=t=>[upper-(upper-g)*t-.167*sin(PI*t),D*t]
  const E=(u,t)=>[u,...pitch(t)]
  for(let j=0;j<3;j++){
   const l=j/3,r=(j+1)/3
   face(b,E(-U,l),E(U,l),E(U,r),E(-U,r),tile,.739+j*.119)
  }
  face(b,[s*xw,H,-zd],[s*xw,H,zd],[s*xw,upper,0],[s*xw,upper,0],light,.809)
  box(0,g-.09,D,w+1.08,.162,.154,0x4a392d)
  box(0,g-.128,D*.917,w+.83,.179,.777,old,true)
  for(const u of [-U,U])t.beam(P(...E(u,.002)),P(...E(u,1)),.087,ash,4,.112,false)
  const material=style===3?0x614836:old
  for(const l of [-1,1]){
   const u=l*(xw-.089)
   box(u,(g+F)*.5,s*(zd+.026),.194,g-F,.138,material,true)
   box(u,H-.26,s*(zd+.19),.092,.15,.69,ash,true)
  }
  const opening=(u,v,f)=>P(u,v,s*(zd+f))
  const windows=s<0?2:Math.max(2,Math.floor(w/2.56))
  for(let j=0;j<n;j++){
   const lo=F+(H-F)*j/n,hi=F+(H-F)*(j+1)/n
   const p=s*(zd+.024)
   strip(t,-xw,xw,lo,lo+.46,p,material)
   strip(t,-xw,xw,hi-.47,hi-.29,p,material,.68)
   for(let m=0;m<windows;m++){
    const span=(w-.951)/windows,u=(m+.5-windows*.5)*span
    const door=s>0&&m===style%windows&&!j,l=door?lo+.032:lo+.794,r=hi-.749
    const q=span*(door?.44:.362)
    strip(b,u-q-.111,u+q+.111,l-.092,r+.094,p+s*.032,0x4b3524)
    strip(t,u-q,u+q,l,r,p+s*.042,door?style===3?0x8c6746:0x664e38:(index+m+2*j)%7?ink:0xc28a4c)
    if(door){
     casement120(t,opening,u,l,r,q,.066,.189,material,.093,null)
     strip(t,u-q+.14,u+q-.14,l+.531,l+.773,p+s*.051,0x875f40)
     strip(t,u-q+.14,u+q-.14,r-.739,r-.113,p+s*.056,0x48616b)
    }else{
     strip(t,u-q,u+q,r-.585,r,p+s*.058,0x63818a,.73+s*.22)
     // Dark glass stays behind the jambs and the ledge sheds spray.
     casement120(t,opening,u,l,r,q,.066,.177,style===2?0x365454:material,.102,0xccc8a8)
     box(u,r-.585,s*(zd+.124),2*q,.059,.087,material,true)
    }
    for(let k=-1;k<=1;k++)strip(t,u+.52*q*k-.025,u+.52*q*k+.026,l,r,p+s*.086,0x775638)
   }
  }
  const u=(xw+.019)*s,lo=H-2.24
  face(b,[u,lo,-.262*d],[u,lo,.262*d],[u,lo+1.51,.262*d],[u,lo+1.51,-.262*d],ink)
  for(let j=-2;j<=2;j++){
   const v=j*d*.134
   face(t,[u+s*.035,lo,v-.079],[u+s*.035,lo,v+.079],[u+s*.035,lo+1.56,v+.079],[u+s*.035,lo+1.56,v-.079],old)
  }
 }
 box(0,upper+.029,0,w+1.19,.223,.31,shade(tile,.653))
 if(style===1||style===3){
  const h=F+(H-F)/n-.43,l=.721*xw,q=zd+1.589,c=style===3?0x78432e:slate
  face(b,[-l,h,zd],[l,h,zd],[l,h-.43,q],[-l,h-.43,q],c)
  box(0,h-.513,q,2*l+.071,.137,.196,0x5c4129)
  for(const s of [-1,1]){
   const [X,,Z]=P(l*s,0,q-.21),Y=at(X,Z),K=h-.413
   t.beam([X,Y-.174,Z],[X,K,Z],.097,old,5)
   // A scarfed knee under the canopy rail, clear of the walking lane.
   t.beam([X,K-.512,Z],P((l-.537)*s,h-.503,q-.082),.072,old,5)
   t.beam(P(l*s,h-.059,zd),P(l*s,h-.465,q),.093,old,5)
   lot(X,Z,.19,.19,Y-.16,K,-a)
  }
  if(style===1)for(let j=-3;j<=3;j++){
   const u=j*l*.207
   strip(t,u-.096*l,u+.096*l,h-.923-.071*sin(j),h-.52,q,0x2f5962)
   strip(t,u-.096*l,u+.096*l,h-.887,h-.819,q+.012,0xe4dcc0)
  }
 }else if(style===2){
  const H0=H-2.772
  box(0,H0,zd+.31,w*.823,.172,.745,old)
  box(0,H0+.829,zd+.612,w*.807,.12,.104,0xa27242)
  for(let j=-5;j<=5;j++){
   const u=j*w*.079
   strip(t,u-.042,u+.042,H0,H0+.842,zd+.638,old)
  }
 }
 if(index%4===1){
  const u=-w*.251
  box(u,upper-.084,-.812,.371,1.88,.384,0x76563d)
  box(u,upper+.884,-.812,.552,.179,.596,ink,true)
 }
}
export function fishingHamlet52(q,t,lot,post,stand){
 const {ground:at,draw:b,mark}=q,r=random(601226)
 const rows={at,b,t,lot,post,mark}
 for(const [j,row] of cottages52.entries())fishingHouse(rows,row,j)
 // Walks wind under the low eaves. Short retaining walls expose the
 // uphill streets where foundations rise from the stair landings.
 for(const [x,z,X,Z,dy] of [[150,37,161,35,1.04],[177,30.1,194,31.86,.72],[179,45.4,202,46.6,1.49],[216,55.93,231,54.09,.82],[243.9,44,260.7,42.47,1.08],[144,80.6,162.04,79.51,.81],[216,77,232.48,75.54,.86],[166,10.94,181,11.88,.89],[136,65,134.68,75.26,.74],[144,-42.6,154,-33.54,.66]]){
  const len=hypot(X-x,Z-z),n=Math.ceil(len/2.4),a=Math.atan2(Z-z,X-x)
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,u=x+(X-x)*f,v=z+(Z-z)*f,h=at(u,v)
   if(laneDist52(u,v)<2.87)continue
   b.box(u,h+(dy-1.41)*.5,v,len/n+.041,dy+1.41,.507,i%3?0x8c806e:0x817060,-a)
   t.box(u,h+dy-.069,v,len/n+.044,.17,.657,0xada08c,-a)
   lot(u,v,len/n+.076,.57,h-1.41,h+dy+.03,a)
  }
 }
 // Windbreak on the uphill side of the houses. No new stand on the
 // apron, the sea reach, or the public shortcut to the keeper.
 gardenBanks52(rows,stand)
 for(let j=0;j<92;j++){
  const v=j*2.399,h=j<23?9.2:6.66
  const x=j<23?102+r()*127:134+r()*147,z=j<23?-57+r()*37-34:-65+r()*146
  const width=2.93+3.66*r()
  if(laneDist52(x,z)<width*.86+2.26||hypot(x-186,z+13)<10.4)continue
  if(cottages52.some(([a,b,w,d])=>hypot(x-a,z-b)<hypot(w,d)*.55+width*.776))continue
  stand(x,z,width,h+r()*5.8+.45*sin(v))
 }
 for(let j=0;j<19;j++)stand(-93-r()*35,-19+r()*162,4+r()*4,6+9*r())
}

// Sheltered citrus terraces, private gardens and a timber rack for
// drying nets. Occupy the side courts, never the walking clearances.
function gardenBanks52({at,b,t,lot,mark},stand){
 const r=random(654281)
 function clearance(x,z){
  if(at(x,z)<2.61||hypot(x-186,z+13)<8.14)return 0
  let d=laneDist52(x,z)-1.274
  for(const [u,v,w,h,a] of cottages52){
   const X=(x-u)*cos(a)-(z-v)*sin(a),Z=(x-u)*sin(a)+(z-v)*cos(a)
   d=min(d,max(Math.abs(X)-w*.5,Math.abs(Z)-h*.5-.76))
  }
  return d
 }
 // Roof returns, open on the sides and supported by their own
 // foundation posts. The eaves project downhill toward the water.
 for(const [x,z,w,d,a,c] of [[142.11,93.1,5.67,4.12,-.17,0x53635f],[166.77,93.29,6.21,5.29,.135,ash],
  [190.5,99.19,7.54,4.19,.083,blue],[210.36,90.85,5.8,3.6,.38,old],[235.01,89.39,6.76,3.88,.189,0x6f7c73],
  [177.34,68.77,5.96,4.26,.156,ash],[218.6,70.73,5.72,5.21,-.167,slate],[147.57,29.73,6.11,4.75,-.257,old],
  [176.26,40.22,5.72,5.42,.263,ash],[231.22,27.15,7.64,3.74,.113,slate],
  [218.35,-16.43,6.86,5.18,-.27,blue],[195.06,-5.81,6.02,5.1,.37,ash]]){
  const P=(u,v,y)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)]
  let high=1,low=1e4,room=true
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   const [u,,v]=P(.59*w*j,.61*d*k,0),y=at(u,v)
   high=max(high,y);low=min(low,y)
   if(laneDist52(u,v)<1.95||hypot(u-186,v+13)<8)room=false
  }
  if(!room||low<.51)continue
  const H=high+2.39,D=d*.5+.361,W=w*.5+.307
  const roof=(u,v)=>P(u,v,H-.136*v)
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    const [u,,v]=P(s*(W-.5),k*(D-.526),0)
    const g=at(u,v)
    b.beam([u,g-.38,v],roof(s*(W-.5),k*(D-.526)),.126,old,5)
    lot(u,v,.24,.251,g-.42,H+.38,-a)
   }
   t.beam(roof(W*s,D),roof(W*s,-D),.09,ink,4)
   t.beam(roof(W,s*D),roof(-W,s*D),.131,old,4)
   const [u,,v]=P(0,(D-.53)*s,0)
   lot(u,v,W*1.76,.153,H-2.091,H-1.21,-a)
   for(let k=0;k<3;k++){
    const v=(D-.53)*s
    t.beam(P(-W*.84,v,H-1.3-.35*k),P(W*.84,v,H-1.3-.35*k),.06,0x987155,4)
   }
  }
  for(let j=0;j<9;j++){
   const u=(j/9*2-1)*W,v=u+2*W/9
   b.quad(roof(u,-D),roof(v,-D),roof(v,D),roof(u,D),c,.928+.173*r())
   t.beam(roof(u,-D),roof(u,D),.035,ink,4)
  }
  lot(x,z,2*W,2*D,H-.136*D-.08,H+.136*D+.073,-a)
  mark(x,z,W*1.27,D*1.5,.711)
 }
 for(const [x,z,X,Z,h] of [[136,94,147.5,97.34,.81],[159.91,97.73,171,96.42,1.02],
  [204,96,225.31,90.52,.81],[240,86.59,254,84.17,1.12],
  [144.15,68.83,162.58,66.36,1.33],[175.6,66.9,199,66.39,.68],[218.6,64.9,234.43,63.15,1.16],
  [227,31.5,238.5,30.07,.99],[147.5,33.57,163.27,30.51,1.04],[174.13,32.41,203.28,33.6,.96],
  [138.81,-73,166.46,-65.09,1.33],[177,-58,200,-56.39,1.11],[248.66,-23.1,262.47,-31,1.06],
  [126,-18.7,149.6,-12.73,1.51],[169,-16,181.08,-18.65,.98],[201,-13.7,218,-6.82,1.31]]){
  const length=hypot(X-x,Z-z),n=Math.ceil(length/2.29),a=Math.atan2(Z-z,X-x)
  for(let j=0;j<n;j++){
   const f=(j+.5)/n,u=x+(X-x)*f+sin(a)*.633*sin(.174*j),v=z+(Z-z)*f-.633*cos(a)*sin(.174*j)
   if(clearance(u,v)<1.271)continue
   const y=at(u,v),height=h*(.86+.138*r()),L=length/n
   b.box(u,y+(height-1.35)*.5,v,L+.034,height+1.35,.551,j%3?0x877766:0x696450,-a)
   t.box(u,y+height,v,L+.068,.127,.623,0x9f9076,-a)
   lot(u,v,L+.062,.579,y-1.38,y+height+.136,a)
   if(r()<.821){
    for(const k of [-.6,.55]){
     const U=u-.446*sin(a)+k*cos(a),V=v+.446*cos(a)+k*sin(a),c=r()>.7?0x73873b:0x45662c
     b.ell(U,at(U,V)+height*.61,V,1.28,.67+r()*.67,.836,c,6,3,-a,.316)
    }
   }
  }
 }
 for(const [u,v,R,H] of [[137,-17,11,11],[165,-14,11,10],[208,-15,12,11],[231,-5,11,9],
   [148,31,9,8],[177,33,9,9],[206,28,8,12],[229,28,9,9],[253,22,18,10],
   [137,60,7,8],[158,64,11,8],[188,66,9,7],[219,61,7,7],[242,68,9,9],
   [143,94,7,7],[164,93,6,7],[209,94,8,7],[231,89,8,6]]){
  const placed=[]
  for(let i=0;i<15&&placed.length<3;i++){
   const a=2.399*i+u,h=R*Math.sqrt(r()),x=u+h*cos(a),z=v+h*sin(a),w=2.01+2.07*r()
   if(clearance(x,z)<.629*w||placed.some(([q,e])=>hypot(q-x,e-z)<w*1.31))continue
   stand(x,z,w,H*(.794+.464*r()))
   placed.push([x,z])
   mark(x,z,w,w*.94,.63)
  }
 }
}
