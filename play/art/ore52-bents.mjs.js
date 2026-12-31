// Snow sheds of the coal gorge. Everything beneath the ore staircase
// follows its actual three pitches and leaves the measured train clear.
import {mine} from '../ore-topology.mjs.js'
import {yard,oak,iron,ash,tin,brass,tar} from './ore52-kit.mjs.js'
const {sin,cos,hypot,PI,max,min,abs}=Math
const frost=0xd6e0ea,ice=0x9daeb9,slate=0x55585f,oxide=0x984f35
const coal=[0x514a42,0x423b37,0x464148,0x232226],flint=[0x534a3f,0x806b53,0x73514a,0x9d8875]
const {columns,start,end,n,rise,turn,y:H}=mine
function moraine({r,ground,snowDust:stone,box,shelf,pile,crumbs}){
 // Sedimentary steps on the near faces. Keep the adit mouths open.
 shelf([-97,-26],[-97,29],[-1,0],14.217,5.771,6,false,true)
 shelf([-97,29],[-103,61],[-1,-.153],11.372,4.791,5,false,true)
 shelf([96,-38],[96,16],[1,0],16.347,4.222,5,false,true)
 shelf([-64,102],[-36,97],[0,1],14.427,3.649,4,false,true)
 // Scalloped, eroded drifts. Sample each ray where it meets the real
 // heightfield. Except at a pier, toe height stays below a boot sole.
 function snowbank(x,z,w,d,a,rise){
  const count=14,pit=.09,phase=r()*6.283,far=ground(x,z)
  const c=cos(a),s=sin(a)
  const pt=(u,v,h,colour,shade)=>{
   const ox=x+w*c*u+d*s*v,oz=z-w*s*u+d*c*v
   return stone.pt(ox,ground(ox,oz)+h,oz,colour,shade)
  }
  const center=pt(-.07,.132,rise,frost,1.063),row=[[],[],[],[]]
  for(let i=0;i<count;i++){
   const t=2*PI*i/count
   const u=cos(t),v=sin(t),b=.882+.106*sin(3*t+phase)+.095*cos(5*t)+.12*r()
   const h=rise*(.71+.243*r()+.116*sin(2*t+phase))
   // A soiled underside, blue shaded lip, and a clean windward crest.
   const lee=.5+.5*sin(3*t+phase)
   row[0].push(pt(u*b,v*b,-pit,0x6c6460,.68))
   row[1].push(pt(u*b*.883,v*b*.791,h*.271,lee<.26?0x8c847b:ice,.763+.133*r()))
   row[2].push(pt(u*b*.762,v*b*.521+.137,h*.648,lee<.14?0xafc2cf:0xc7d4e0,.86+.117*r()))
   row[3].push(pt(u*b*.397-.081,v*b*.239+.166,h*.945,frost,.934+.117*r()))
  }
  for(let i=1;i<=3;i++)stone.band(row[i-1],row[i])
  stone.band(row[3],row[3].map(()=>center))
  if(rise>.442)box(x,z,1.25*w,d,far-.474,far+rise*.765,a)
 }
 // The inside edge of the path is broken up by snow shovelled to the
 // side of the rut. It widens at the signal and the turning circle.
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const z=7.31+j*3.946+1.67*r()
   const x=3.4+.035*z+1.451*sin(z*.078)+side*(2.953+r()*.758)
   snowbank(x,z,1.447+3.342*r(),.562+1.473*r(),1.446+r()*.457,.041+.071*r())
  }
 }
 for(const [x,z,w,d,a,h] of [
  [-16,9,6.61,1.83,.443,.742],[-33.45,6.41,6.78,1.721,-1.278,.731],[-44,18,7.71,2.14,-.23,.832],
  [-32,27,6.673,2.727,.613,.698],[-50,32,6.26,3.832,.597,1.048],[-26,53,6.389,3.113,-.644,.829],
  [-56,56,8.073,4.443,.015,1.037],[-41,63,7.871,3.625,.643,1.716],
  [10.361,52.177,7.677,3.227,1.431,.74],[9.46,67,7.217,3.261,1.357,1.103],
  [28.431,61.703,5.297,2.364,1.418,.731],[32.87,67.62,6.742,3.861,-.274,.906],
  [46.91,64.72,6.614,2.751,.464,1.27],[56.81,13.768,5.421,1.86,-.612,.649],
  [24.23,2.846,6.368,1.141,-.289,.32],[21.231,-13.76,6.21,1.717,.227,.688],
  [56.229,-15.19,7.184,1.369,1.41,.551],[-6.292,-16.34,12.46,4.37,.118,.622]
 ])snowbank(x,z,w,d,a,h)
 crumbs([[2.7,1],[3.899,10],[6.124,19],[5.916,26],[4.889,31.2]],1.325,1.395,flint,3.129)
 crumbs([[-21.197,33.143],[-6.365,32.27],[8.016,33.074],[15.187,32.959]],1.716,1.361,flint,2.377)
 crumbs([[-31.74,.931],[-23.18,-3.09],[-15.573,-4.04],[6,-9.08],[30,-13.141]],.956,1.719,coal,2.614)
 pile(-18.861,6.539,2.616,1.68,39,coal)
 pile(11.467,48.721,2.136,1.32,18,flint)
 pile(24.961,43.164,1.671,1.221,23,coal)
}
// Existing steps have 53 treads per run. Shoe plates and collars share
// the foot of every bent. Opening at the first turn stays two bays wide.
function bents({stone,wood,works,trim,ground,box,lamp}){
 const span=(end-start)/6
 for(const [j,x] of columns.entries()){
  const sign=j===1?-1:1
  for(let m=0;m<6;m++){
   const z=(sign>0?start:end)+sign*m*span,h=H+n*rise*(j+m/6)
   if(j===0&&m===0)continue
   const base=min(h-.67,H+(m===1&&j===0?.414:1.232))
   const y=ground(x,z)
   stone.box(x,(base+y)/2-.217,z,3.214,base-y+.514,1.291,0x695a4d)
   stone.box(x,base,z,3.252,.217,1.341,0x97806c)
   box(x,z,3.198,1.296,y-.416,base+.091)
   for(let s of [-1,1]){
    const a=x+1.351*s
    works.box(a,base+.15,z,.621,.206,.641,slate)
    works.beam([a,base+.24,z],[a,min(h-.306,base+.813),z],.232,oxide,7,.159)
    for(let v of [-1,1])trim.box(a+.219*v,base+.251,z,.072,.063,.392,iron)
   }
   for(let k=0;k<3;k++){
    const q=H+1.614+k*4.495
    if(q>=h-1.321)break
    works.box(x,q,z,3.017,.223,.322,oxide)
    const t=min(h-.682,q+4.487)
    for(let s of [-1,1]){
     if(t-q>1.44)works.beam([x+s*1.289,q,z+s*.05],[x-s*1.289,t,z+s*.05],.089,0x6f4334,5)
     if((m+k)%2===0)works.beam([x+s*1.339,q,z],[x+s*1.339,t,z+span*sign],.106,0x644f43,6)
    }
   }
  }
 }
 // Cross-braced shed with a pair of closed shutters beneath the elevated
 // landing. No false doorway competes with the real stair to its right.
 const front=turn[1]-1.37
 for(const side of [-1,1]){
  const u=20.37+3.074*side
  const h=H+2*n*rise-.469
  stone.box(u,H+.57,front,.619,1.488,.74,0x776457)
  works.box(u,(h+H)*.5+.3,front,.376,h-H-.653,.461,slate)
  works.beam([u,H+4.634,front],[20.37-side*3.074,H+8.665,front],.137,oxide)
  works.beam([u,H+8.814,front],[20.37-side*3.074,h-.224,front],.198,oxide)
  lamp(u,H+3.68,front-.458,1.213)
  wood.box(u,H+3.977,front-.249,.137,.141,.764,oak)
  for(let i=0;i<6;i++){
   const x=20.37+(.241+.472*i)*side
   wood.box(x,H+1.596,front,.465,3.193,.191,i%4===1?0x69422c:0x885431)
  }
  for(let j of [.436,2.832])wood.box(20.37+1.493*side,H+j,front-.124,2.865,.133,.113,0x573a29)
  works.box(20.37+side*.297,H+1.522,front-.167,.098,.441,.178,brass)
 }
 for(const h of [3.371,4.617,8.714,12.353])works.box(20.37,H+h,front,6.466,.254,.353,iron)
 for(const side of [-1,1])wood.box(20.37+side*3,H+1.655,front+2.3,.206,3.331,4.73,0x644632)
 works.box(20.37,H+3.44,front+1.629,6.883,.209,6.192,oxide)
 box(20.37,front+2.361,6.421,4.953,H-.21,H+3.547)
 // Flight number by the call signal. A hanging train wheel and linked
 // enamel arrow face the stairs; no duplicate interaction marker.
 const x=11.76,z=36.269
 wood.box(x,H+1.735,z,.204,3.729,.212,tar)
 works.box(x,H+3.459,z,.253,.269,.316,brass)
 box(x,z,.22,.24,H-.17,H+3.717)
 works.box(x,H+2.231,z,1.772,.588,.115,0x315856)
 works.box(x+.058,H+2.231,z-.068,.97,.071,.026,0xf2cd87)
 for(const s of [-1,1])trim.beam([x+.578,H+2.231,z-.087],[x+.217,H+2.231+s*.174,z-.087],.048,0xf2cd87,5)
 for(let j=0;j<15;j++){
  const p=k=>[x+.423*cos(k*2*PI/15),H+2.979+.423*sin(k*2*PI/15),z-.192]
  works.beam(p(j),p(j+1),.044,brass,5)
  if(j%3===0)works.beam(p(j),[x,H+2.979,z-.192],.044,brass)
 }
}
// Close up the windowless end below the coal office. Its loading doors
// face the sidings. Existing dormer, roof and chimney stay in place.
function office({ground,stone,snowDust,wood,works,box,lamp,lit}){
 const a=.54,c=cos(a),s=sin(a),x=-38,z=43,y=ground(x,z)
 const P=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
 const A=(draw,u,h,v,w,b,d,col)=>draw.box(...P(u,h,v),w,b,d,col,a)
 const q=(u,v)=>{const [i,,k]=P(u,0,v);return ground(i,k)-y}
 const hit=(u,v,w,d,l,h)=>{const [i,,k]=P(u,0,v);box(i,k,w,d,y+l,y+h,a)}
 const face=10.117
 for(let i=-3;i<=3;i++){
  const v=i*1.819,base=q(face+.187,v)
  A(stone,face,.394+.5*base,v,.49,1.638-base,1.794,i%3?0x795f52:0x887969)
 }
 for(let j of [-1,1]){
  const v=4.763*j
  for(let k of [4.036,6.452]){
   A(wood,face,k,v,.203,.136,2.595,0x764632)
   A(wood,face,k,0,.229,.141,6.517,tar)
  }
  A(wood,face,3.918,j*3.191,.339,7.684,.228,0x583528)
  A(wood,face,3.918,j*6.302,.339,7.684,.288,tar)
  A(works,face,5.238,v,.287,2.148,1.878,oak)
  A(lit,face+.176,5.238,v,.141,1.851,1.606,0xe7c88b)
  A(wood,face+.236,5.238,v,.131,1.878,.071,0xf0dfbf)
  A(wood,face+.236,5.542,v,.143,.061,1.816,0xf0dfbf)
  const t=11.497,low=q(t,v)
  A(wood,t,(3.256+low)*.5,v,.197,3.748-low,.211,oak)
  wood.beam(P(t,2.384,v),P(face,3.656,v),.127,oak,5)
  A(stone,t,(.443+low)*.5-.08,v,.496,.689-low,.526,0x73685a)
  A(wood,face+.186,1.787,1.476*j,.297,3.419,2.878,0x5e3929)
  for(let l=0;l<6;l++)A(wood,face+.336,1.666,j*(.254+.474*l),.094,2.895,.456,l%2?0x63452f:0x825738)
  A(works,face+.386,1.336,j*.389,.133,.66,.127,iron)
  A(works,face+.476,1.331,j*.389,.097,.302,.117,brass)
  hit(t,v,.461,.431,low-.379,3.254)
  lamp(...P(t+.171,2.79,v),1.17)
  for(const k of [-1,1]){
   const q=j*4.142+k*.563
   wood.beam(P(10.952,7.848,q),P(10.952,15.137-abs(q)*1.021,q),.108,oak)
  }
  A(works,11.047,9.491,1.572*j,.148,2.211,1.825,tar)
  for(let h=0;h<6;h++)A(wood,11.138,8.698+h*.308,1.572*j,.228,.123,1.873,oak)
 }
 A(wood,10.181,3.788,0,.387,.277,12.871,tar)
 for(let j=-6;j<=6;j++){
  works.quad(P(10.045,3.806,j*.818-.411),P(12.512,3.115,j*.818-.411),P(12.512,3.115,j*.818+.411),P(10.045,3.806,j*.818+.411),j%3?tin:0x586263)
  works.beam(P(10.05,3.852,j*.818-.41),P(12.522,3.171,j*.818-.41),.035,iron,5)
 }
 hit(11.224,0,2.587,10.676,3.104,3.893)
 hit(10.248,0,.492,6.019,-.16,3.659)
 // Taper the soot-dark snow under the eave and cap the brick stack.
 for(const j of [-1,1]){
  const u=-10.438,v=10.438
  snowDust.quad(P(u,15.522,0),P(v,15.522,0),P(v,8.215,j*7.037),P(u,8.215,j*7.037),frost,.908)
  snowDust.quad(P(u,8.215,j*7.037),P(v,8.215,j*7.037),P(v,7.821,j*7.211),P(u,7.821,j*7.211),ice,.839)
 }
 A(snowDust,6.2,17.439,-2.73,1.466,.162,1.639,frost)
}
// Two flanged wheels on each side of the low hand wagon run on the
// screened gauge. The travel stops just short of the office doorstep.
function coalSiding({ground,works,wood,trim,stone,lamp,post,box,r,ore}){
 const x=-21.72,start=-8.967,end=27.33,bed=ground(x,0)
 const hewn=(a,z)=>[x+a,ground(x+a,z)+.11,z]
 for(let j=0;j<41;j++){
  const z=start+(end-start)*j/40
  wood.box(x,ground(x,z)+.022,z,2.327,.137,.274,j%4?0x715338:0x50382b)
  for(let a of [-.821,.821]){
   if(j!==40)works.beam(hewn(a,z),hewn(a,z+(end-start)/40),.073,iron,6)
   trim.box(x+a,ground(x,z)+.084,z,.257,.053,.142,slate)
  }
 }
 const z=7.637,h=ground(x,z)+.179,spokes=0x754c37
 for(let s of [-1,1]){
  const v=z+1.116*s
  works.beam([x-1.071,h+.411,v],[x+1.071,h+.411,v],.111,ash,8)
  for(const q of [-1,1]){
   const P=(a,l=.411)=>[x+q*.826,h+.411+l*sin(a),v+l*cos(a)]
   for(let i=0;i<16;i++){
    const a=i*PI/8
    works.beam(P(a,.371),P(a+PI/8,.371),.046,ash,6)
    if(!(i%2))trim.beam(P(0,0),P(a,.371),.036,spokes,5)
   }
   works.beam(P(0,0),[x+q*1.018,h+.411,v],.131,oxide,8)
  }
  wood.box(x,h+.621,v,2.056,.214,.267,tar)
  for(let j=0;j<4;j++){
   const w=.937+j*.118,L=1.43+j*.086,y=h+.832+j*.218
   wood.box(x+w*s,y,z,.104,.237,L*2+.118,j%3?oak:0x8a6545)
   wood.box(x,y,z+s*L,w*2,.237,.119,j%2?0x855033:0x774730)
  }
  for(const q of [-.871,.871])works.beam([x+.884*s,h+.733,z+q],[x+1.379*s,h+1.682,z+q],.062,iron)
 }
 wood.box(x,h+.736,z,1.947,.194,2.943,oak)
 for(let j=0;j<79;j++){
  const u=2.235*(r()-.5),v=3.093*(r()-.5)
  ore.ell(x+u,h+1.76-.137*hypot(u,v)+.127*r(),z+v,.275+r()*.107,.257,.29,coal[j%4],6,3,j,.282)
 }
 box(x,z,2.653,3.491,h-.157,h+1.957)
 // The beam hopper tilts out over the loaded wagon. Longitudinal keys
 // hold the legs together, pinned through to the concrete shoes.
 const v=15.014
 for(const a of [-1,1])for(const s of [-1,1]){
  const u=x+a*2.151,w=v+s*2.766,lo=ground(u,w)
  stone.box(u,lo+.166,w,.809,.839,.811,slate)
  wood.box(u,(bed+10.145+lo)*.5,w,.361,bed+10.145-lo,.389,tar)
  works.box(u,lo+.727,w,.431,.276,.471,iron)
  post(u,w,.339,lo-.117,bed+10.147)
  wood.beam([u,lo+.692,w],[u,bed+4.066,v-s*2.766],.136,oak)
  wood.beam([u,bed+3.837,w],[u,bed+6.251,v-s*2.766],.123,oak)
  lamp(u,bed+2.426,w-.351,1.543)
 }
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const t=(j+.5)/12,Y=bed+3.817+t*4.811
   const p=2.291*t+.681,q=2.756*t+.817
   wood.box(x+p*s,Y,v,.206,.414,2*q+.237,j%3?0x875031:oak)
   wood.box(x,Y,v+q*s,2*p+.171,.414,.206,j%4?0x735036:tar)
   if(j%3===0){
    works.box(x+(p+.095)*s,Y,v,.162,.129,2*q+.29,iron)
    works.box(x,Y,v+(q+.123)*s,2*p+.271,.129,.169,iron)
   }
  }
  wood.box(x,bed+8.733,v+3.572*s,6.717,.273,.256,tar)
  wood.box(x+3.201*s,bed+8.736,v,.261,.29,7.337,tar)
  for(let i=-4;i<=4;i++){
   const lo=v+.926*i-.46,hi=lo+.921,col=i%3?0x594d43:0x544746
   works.quad([x,bed+12.318,lo],[x,bed+12.318,hi],[x+3.883*s,bed+9.916,hi],[x+3.883*s,bed+9.916,lo],col)
   works.beam([x,bed+12.393,hi],[x+3.877*s,bed+9.973,hi],.047,0x918880,5)
  }
  wood.beam([x+3.817*s,bed+9.891,v-4.263],[x+3.817*s,bed+9.891,v+4.262],.152,tar)
  wood.beam([x+3.815,bed+9.926,v+2.75*s],[x-3.815,bed+9.926,v+2.75*s],.196,oak)
 }
 const toe=v-5.373
 for(let j of [-1,1]){
  const P=(u,d)=>[x+.683*j,bed+u,d]
  works.beam(P(4.431,v),P(2.423,toe),.087,iron,6)
  works.quad(P(4.443,v),P(4.899,v),P(2.911,toe),P(2.401,toe),oxide)
 }
 works.quad([x-.669,bed+4.415,v],[x+.669,bed+4.415,v],[x+.669,bed+2.376,toe],[x-.669,bed+2.376,toe],slate)
 box(x,v,5.987,7.109,bed+3.853,bed+11.125)
 box(x,v-3.299,1.387,4.337,bed+2.446,bed+4.381)
}
// Turn the existing miners' cottages toward the yard. The three walks
// share a floor datum with places.house but have different uses. A
// glazed drying gallery, shop awning and slatted ore shed replace a
// long, repeated strip of the same elevation.
function rows({ground,wood,works,lit,stone,lamp,box,trim}){
 for(const side of [-1,1])for(let row=0;row<3;row++){
  const x=side*46,z=(row-1)*18-12
  let floor=ground(x,z)
  for(const a of [-1,1])for(const d of [-1,1])floor=max(floor,ground(x+a*5.5,z+d*8))
  floor+=.35
  const P=(u,h,d)=>[x-side*(5.5+d),floor+h,z+side*u]
  const b=(draw,u,h,d,w,a,k,col)=>draw.box(...P(u,h,d),k,a,w,col)
  const hold=(u,h,d,w,k,t)=>{const [i,y,v]=P(u,h,d);box(i,v,k,w,y,floor+t)}
  const use=(row+(side>0?0:1))%3,canopy=use===2?0x497066:use===1?0x9b482d:0x62503d
  b(wood,0,3.496,.161,15.947,.297,.352,0x503327)
  for(let j=-2;j<=2;j++){
   const u=j*3.863
   b(wood,u,3.582,.229,.181,7.121,.197,0x644530)
   const at=P(u,0,.41),h=ground(at[0],at[2])-floor
   b(stone,u,h/2+.176,.235,.511,.796-h,.423,0x81705f)
   wood.beam(P(u,5.834,.241),P(u,7.04,.841),.113,oak)
   wood.beam(P(u,7.072,.229),P(u,7.04,.929),.149,oak)
  }
  if(use===0){
   // Open loft rail, protected behind a lean-to roof.
   b(wood,0,3.526,1.138,16.113,.227,2.349,0x604436)
   hold(0,3.41,1.148,16.141,2.394,4.646)
   for(let j=-9;j<=9;j++)b(wood,j*.843,4.113,2.118,.081,1.079,.094,0x633c25)
   b(wood,0,4.629,2.118,15.471,.094,.132,0x48372c)
   for(const j of [-1,0,1]){
    b(wood,j*7.532,5.17,2.074,.191,3.26,.193,oak)
    wood.beam(P(j*7.532,2.073,.243),P(j*7.532,3.449,2.112),.137,0x553422)
   }
  }
  const top=use===0?7.012:3.397
  for(let j=-6;j<=6;j++){
   const u=j*1.211,l=u-.598,h=u+.598,drop=use===0?.546:.486
   const c=use===1&&j%3===1?0xb99360:canopy
   works.quad(P(l,top,.087),P(h,top,.087),P(h,top-drop,2.633),P(l,top-drop,2.633),c)
   works.beam(P(l,top,.081),P(l,top-drop,2.633),.062,use===2?iron:tar,5)
   if(use===1&&j!==2)works.quad(P(l,top-drop,2.63),P(h,top-drop,2.63),P(h,top-drop-.401,2.697),P(l,top-drop-.401,2.697),c)
  }
  hold(0,top-.548,1.368,15.794,2.679,top)
  for(let v of [-6.669,6.782]){
   const [a,,d]=P(v,0,2.272),h=ground(a,d)-floor
   b(wood,v,(top-.43+h)*.5,2.272,.157,top-.12-h,.188,oak)
   b(stone,v,h+.163,2.272,.377,.511,.381,slate)
   hold(v,h,2.272,.211,.211,top-.396)
   if(v<0)lamp(...P(v,2.573,2.471),1.343)
  }
  // The full roof and its thaw line are now carried by snow52-eaves.
  for(const j of [-1,1]){
   const u=j*6.182
   works.beam(P(u,-.231,.521),P(u,7.023,.521),.094,tin,6)
   trim.beam(P(u,7.022,.521),P(u,7.163,.126),.12,tin,6)
  }
  if(use===2){
   for(let i=0;i<4;i++){
    const u=-5.913+1.325*i
    b(wood,u,.422,1.195,1.231,.811,1.477,i%2?0x745736:0x655142)
    for(let s of [-1,1])b(works,u+s*.438,.463,1.934,.068,.912,.077,iron)
    b(wood,u,.882,1.194,1.269,.097,1.514,oak)
   }
   hold(-3.96,.029,1.263,5.636,1.654,.95)
  }else{
   const u=-3.94
   b(wood,u,1.249,.729,4.904,1.971,.531,oak)
   for(let i=0;i<4;i++)b(lit,u-1.746+i*1.166,1.638,1.007,1.063,.958,.038,0xffbb76)
   b(wood,u,.959,1.308,5.142,.238,1.253,0x926143)
   hold(u,.247,1.147,5.138,1.371,2.242)
  }
 }
}
export function mineWard(g){
 const k=yard(g,mine,'霜谷')
 moraine(k)
 bents(k)
 office(k)
 coalSiding(k)
 rows(k)
 return k.finish()
}
