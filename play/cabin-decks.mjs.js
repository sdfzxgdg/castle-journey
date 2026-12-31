import {sill as low,railHalf} from './cabin-sills109.mjs.js'
import {craft} from './cabin-craft.mjs.js'
import {curtains} from './cabin-lens.mjs.js'
import {stair,bed,tub,deckHeight} from './cabin-plan.mjs.js'
import {loftGoods,millGoods,household} from './cabin-goods.mjs.js'
const {sin,cos,PI,abs,max,min,atan2,hypot}=Math
const oak=0x935534,beam=0x563327,light=0xc5824a,brass=0xe3ac57,bronze=0xb87740,iron=0x403d39,cream=0xefce9f,teal=0x38655b,sage=0x829278
// Both flights abut the wheelhouse. The lower tread of the upper stair and
// upper tread of the lower one meet the same strip of floor behind the helm.
function flights(T,room){
 const {box:B,rod:R,oval:O,curve:C,bake}=craft(T,room)
 const {start:a,end:b,x:W,width:w,count:n}=stair,d=(b-a)/n
 for(const s of [-1,1]){
  const x=W*s,H=deckHeight(s),h=H/n
  const point=(z,raise)=>.055+(z-a)*H/(b-a)+raise
  const rail=i=>x+i*(w/2-.122)
  // Pause landing and two continuous stringers under the stairs.
  B(x,0,-2.781,w,.109,1.28,oak)
  B(x,H,2.502,w,.112,1.135,oak)
  B(x,H+1.24,3.052,w,2.52,.122,teal)
  B(x,s>0?1.55:-1.387,3.057,w,abs(H),.125,beam)
  for(let i=0;i<6;i++)B(x-w*.41+i*.209,H+.54,2.975,.202,1.03,.05,i%2?oak:beam)
  B(x,H+1.07,2.911,w,.116,.106,light)
  if(s<0){
   B(x,1.682,3.047,w,2.948,.122,cream,'lime')
   B(x,.843,2.968,w,1.355,.146,teal)
   B(x,1.472,2.844,w,.086,.164,beam)
   B(x,2.392,2.842,w,.113,.188,beam)
   B(x,1.928,2.946,.758,.704,.125,0x4d3728)
   O(x,1.923,2.869,.252,.252,.018,0x326256,'clay')
   for(const u of [-1,1])R([x-u*.263,2.127,2.831],[x+u*.263,1.712,2.831],.017,brass)
   B(x-w*.5,1.437,2.498,.137,3.057,1.162,teal)
   B(x+w*.5,1.468,2.52,.14,2.949,1.125,teal)
  }
  B(x,H+1.88,2.965,.68,.66,.054,beam)
  B(x,H+1.88,2.926,.541,.551,.028,0x304f4e)
  for(let i=-1;i<=1;i++)B(x+.141*i,H+1.83-.047*i,2.905,.099,.031,.018,brass,'iron')
  for(const u of [-1,1]){
   B(rail(u),H*.5-.113,(a+b)/2,.15,.169,hypot(H,b-a)+.18,beam,'oak',-atan2(H,b-a))
   R([rail(u),point(a,.942),a],[rail(u),point(b,.942),b],.048,light,'oak')
   for(const k of [0,n]){
    const z=a+k*d,y=point(z,0)
    R([rail(u),y-.081,z],[rail(u),y+1.007,z],.063,beam,'oak')
    for(const e of [.089,.813,.984])R([rail(u),y+e,z],[rail(u),y+e+.025,z],.073,brass)
    O(rail(u),y+1.078,z,.071,.083,.071,bronze,'iron')
   }
   B(x+u*w*.5,1.211,-2.173,.122,2.413,.176,beam)
   for(const y of [.14,2.27])B(x+u*w*.5,y,-2.18,.154,.075,.196,brass,'iron')
  }
  B(x,2.685,-2.154,w+.145,.532,.171,oak)
  B(x,2.415,-2.208,w+.15,.089,.16,beam)
  for(const u of [-1,1]){
   B(x+.43*u,2.29,-2.195,.111,.499,.133,beam,'oak',0,0,-u*.78)
   B(x+.453*u,2.32,-2.264,.027,.402,.029,brass,'iron',0,0,-u*.78)
  }
  // Carved stair sign. Its stair silhouette, arrow and lamp make the two
  // directions legible without adding another panel to the HUD.
  B(x,2.632,-2.286,.67,.282,.063,0x2f4e46)
  for(let i=0;i<4;i++)B(x-.21+.104*i,2.634+s*(i-1.5)*.049,-2.324,.12,.032,.016,brass,'iron')
  R([x+.23,2.641-s*.074,-2.33],[x+.23,2.641+s*.081,-2.33],.013,cream)
  for(const u of [-1,1])R([x+.23,2.641+s*.081,-2.33],[x+.23+.059*u,2.641+s*.019,-2.33],.011,cream)
  for(let i=0;i<n;i++){
   const y=.055+(i+(s>0?1:0))*h,z=a+d*(i+.5)
   B(x,y-.033,z,w-.093,.066,d+.022,i%3?oak:0x874e30)
   B(x,y-h/2-(s<0?-h:0),z-s*d*.475,w-.149,abs(h),.041,beam)
   B(x,y-.017,z-d*.475,w-.073,.043,.055,light)
   B(x,y+.002,z,.623,.009,d+.009,s>0?0x825043:0x2d504c,'linen')
   for(const u of [-1,1]){
    B(x+.255*u,y+.009,z,.025,.006,d+.005,brass,'linen')
    if(i>0&&i<n-1){
     R([rail(u),y-.04,z],[rail(u),point(z,.927),z],.019,iron)
     if(i%2===1)O(rail(u),point(z,.542),z,.042,.067,.042,bronze,'iron')
    }
   }
  }
  const X=x+w*s/2
  // A rising clerestory casts natural light onto the steps. No flat sky pane.
  for(let k=0;k<8;k++){
   const dz=(b-a)/8,z=a+(k+.5)*dz,y=point(z,0)
   const bottom=min(0,H)-.17,top=max(0,H)+2.826
   B(X,(bottom+y+1.15)/2,z,.097,y+1.15-bottom,dz+.009,teal)
   B(X,(top+y+2.079)/2,z,.098,top-y-2.079,dz+.01,cream,'lime')
   for(const t of [1.15,2.084])B(X-s*.05,y+t,z,.1,.079,dz,oak)
   B(X,y+1.609,z+dz*.498,.101,1.393,.057,beam)
   B(X-s*.061,y+2.01,z,.071,.101,dz+.032,beam)
   B(X-s*.061,y+1.205,z,.071,.066,dz+.037,beam)
  }
  B(X,H+1.324,2.499,.129,2.701,1.183,cream,'lime')
  B(x-s*w*.5,H*.5+(s>0?2.779:.043),-.073,.114,abs(H)+.294,4.139,teal)
  if(s>0){
   B(x,4.31,a-.026,w,2.895,.129,cream,'lime')
   B(x,5.81,.41,w+.152,.135,5.36,beam)
  }else {
   B(x,-1.456,a-.023,w,2.899,.13,teal)
   B(x,2.948,.42,w+.152,.132,5.33,beam)
  }
  B(x-s*w*.5,H+2.352,2.516,.142,.436,1.16,beam)
  B(x-s*w*.5,H+1.084,1.99,.128,2.17,.142,beam)
  // The thin underfloor and outside corner close the return-view seams.
  B(x,min(0,H)-.118,.395,w+.061,.124,5.35,beam)
  B(X,1.46,-2.854,.111,3.015,1.32,teal)
  B((abs(X)+3.544)*s*.5,1.469,-3.489,.473,3.017,.129,beam)
  B(X,1.423,-2.713,.134,2.91,.084,beam)
 }
 bake()
}
// Boarded half walls with separate outer and inner casings. The gaps are the
// actual windows, shared with the aperture tests in cabin-light.
function shell(m){
 const {box:B,rod:R,oval:O,ring:H,bake,rnd}=m
 const top=2.704
 function wall(x,z,len,side=false,window=false,sill=1.032,head=2.196,color=cream,count=4){
  const panel=(u,y,w,h,d,c,k='oak')=>B(x+(side?0:u),y,z+(side?u:0),side?d:w,h,side?w:d,c,k)
  panel(0,sill*.5,len,sill,.146,teal)
  panel(0,window?(top+head)*.5:(top+sill)*.5,len,window?top-head:top-sill,.15,color,'lime')
  const n=Math.max(1,Math.round(len/.205))
  const lining=window?sill-.069:.941
  for(let i=0;i<n;i++)panel((i+.5)*len/n-len*.5,(lining+.099)/2,len/n-.005,lining-.099,.166,i%3===1?0x46675d:0x386054)
  for(const y of [.158,window?sill-.086:.955,2.544])panel(0,y,len,.099,.215,beam)
  for(const s of [-1,1])panel(len*.5*s,1.37,.126,2.709,.205,beam)
  if(window){
   for(const y of [sill,head])panel(0,y,len,railHalf*2,.247,oak)
   panel(0,head-.286,len,.031,.082,beam)
   for(let i=1;i<count;i++)panel(i*len/count-len/2,(sill+head)/2,.038,head-sill,.093,beam)
  }
 }
 // Upper landing, workshop, washroom corridor, bedroom. Keep the open stair
 // well entirely outside the upper floor footprint.
 const l=-3.431,r=2.625
 B(-.403,-.056,-2.842,r-l,.051,11.771,0x41251c)
 B(-.403,2.761,-2.842,r-l,.054,11.782,0x41251c)
 for(let i=0;i<24;i++){
  const x=l+(r-l)*(i+.5)/24
  B(x,0,-2.842,(r-l)/24-.003,.114,11.763,[0x935534,0x9f6136,0x825130,0xa56139][i%4])
  B(x,top,-2.85,(r-l)/24+.002,.121,11.798,0x906044)
 }
 wall(-.6,3.006,4.14,false,true,low,2.27,cream,5)
 wall(-3.05,3.006,.769);wall(2.053,3.006,1.176)
 wall(l,2.331,1.34,true)
 wall(l,.22,2.88,true,true,low,2.12,cream,4)
 wall(l,-1.551,.667,true)
 wall(l,-3.506,3.25,true,true,low,2.266,0xb7d4c5,5)
 wall(l,-6.89,3.544,true)
 wall(-3.102,-8.66,.646)
 wall(-.81,-8.66,3.96,false,true,low,2.19,cream,6)
 wall(1.903,-8.66,1.46)
 wall(r,-2.221,.608,true)
 wall(r,-3.5,2.06,true,true,low,2.14,cream,4)
 wall(r,-6.61,4.161,true)
 for(const z of [-1.88,-5.15]){
  wall(-1.715,z,3.43)
  wall(2.179,z,.894)
  B(.869,2.477,z,1.828,.464,.161,cream,'lime')
  B(.866,2.24,z,1.861,.127,.216,beam)
  for(const u of [-1,1]){
   B(.868+u*.814,1.126,z,.135,2.26,.202,beam)
   B(.868+u*.686,2.088,z,.113,.402,.19,oak,'oak',0,0,-u*.771)
   B(.868+u*.813,.149,z,.173,.133,.236,brass,'iron')
  }
 }
 wall(-.72,-2.294,.831,true);wall(-.72,-4.717,.859,true)
 B(-.72,2.488,-3.46,.162,.456,1.656,teal,'lime')
 B(-.72,2.221,-3.46,.215,.136,1.718,beam)
 for(const s of [-1,1]){
  B(-.72,1.15,-3.46+s*.754,.189,2.301,.131,beam)
  B(-.72,2.085,-3.46+s*.605,.162,.42,.116,oak,'oak',s*.762)
 }
 for(const z of [-8.54,-6.93,-5.19,-3.567,-1.91,-.332,1.31,2.882]){
  B(-.41,2.558,z,6.12,.186,.127,beam)
  for(const s of [-1,1]){
   B(-.403+s*2.767,2.361,z,.105,.663,.116,oak,'oak',0,0,-s*.823)
   B(-.402+s*2.971,2.31,z,.104,.411,.14,beam)
  }
 }
 for(const z of [-5.29,-1.99]){
  B(.859,.065,z,1.57,.021,.097,brass,'iron')
  for(const s of [-1,1])O(.874+s*.686,.079,z,.019,.008,.022,bronze,'iron')
 }
 // Warm woven runner to connect the three thresholds.
 for(const [w,d,y,c] of [[1.201,4.955,.063,0x6b322b],[1.123,4.881,.069,0xb68b51],[1.076,4.807,.075,0x943d32],[.853,4.58,.08,0x81483d]])B(.862,y,-3.523,w,.006,d,c,'linen')
 for(let k=0;k<14;k++)for(const s of [-1,1]){
  B(.862+s*.231,.086,-5.61+k*.318,.214,.004,.027,k%2?0xb28456:0x622f2a,'linen',0,s*(k%2?.46:-.46))
 }
 // Handwoven curtains are gathered at the sides, not planar decals.
 for(const [x,z,w,side] of [[-.6,2.944,4.14,-1]])for(const s of [-1,1]){
  R([x-w*.5,2.315,z],[x+w*.5,2.315,z],.021,brass)
  for(let k=0;k<5;k++)H(x+s*(w*.5-.058-k*.119),2.299,z,.034,.006,bronze,0,PI/2)
  const fold=(u,v)=>[x+s*(w*.5-.031-u*(.573-.247*sin(PI*v))),2.285-1.391*v+.045*u*sin(v*3.14),z+side*(.04+.051*cos(9*PI*u+.546*v)+.066*sin(PI*v))]
  m.sheet(fold,36,12,0xd8ba86)
  m.sheet((u,v)=>{const p=fold(u,.957+.026*v);p[2]+=.005*side;return p},36,2,0x795841)
  const [tx,ty,tz]=fold(.42,.61)
  B(tx,ty,tz+.073*side,.402,.046,.079,0x8e462f,'linen')
  O(tx+.121*s,ty-.024,tz+.122*side,.039,.037,.028,brass,'iron')
 }
}
function engineHull(m){
 const {box:B,rod:R,oval:O,ring:H}=m
 B(0,-.058,.396,5.18,.056,5.291,0x2a2524,'iron')
 for(let i=0;i<17;i++){
  const x=(i-8)*.304
  B(x,0,.394,.299,.113,5.29,i%3?0x4c4f49:0x434b4a,'iron')
  B(x,2.843,.4,.303,.093,5.286,i%2?0x74513d:0x573829)
  for(const z of [-1.72,-.16,1.72,2.91])O(x,.064,z,.017,.008,.018,brass,'iron')
 }
 for(const s of [-1,1]){
  for(const [z,len] of s>0?[[.403,5.358]]:[[-.141,4.179]]){
   B(2.612*s,1.361,z,.146,2.806,len,0x3c5c51,'iron')
   B(2.541*s,.482,z,.1,.971,len,0x415449,'iron')
   for(const h of [.236,1.047,2.423])B(2.479*s,h,z,.071,.077,len,bronze,'iron')
  }
  for(const z of s>0?[-2.077,-.811,.612,1.849,2.912]:[-2.077,-.811,.612,1.849]){
   B(2.487*s,1.382,z,.168,2.815,.127,0x493023)
   R([2.485*s,2.061,z],[1.872*s,2.728,z],.064,iron)
  }
  B(1.907*s,1.384,2.984,1.492,2.795,.142,0x365146,'iron')
 }
 B(0,low/2,2.984,2.366,low,.141,0x365146,'iron')
 B(0,2.411,2.984,2.369,.779,.148,0x365146,'iron')
 for(const x of [-1.176,-.406,.406,1.176])B(x,(low+2.068)/2,2.979,.095,2.068-low,.199,beam)
 for(const y of [low,2.068])B(0,y,2.905,2.526,railHalf*2,.214,bronze,'iron')
 B(0,1.403,-2.201,5.365,2.796,.174,0x416158,'iron')
 for(const z of [-1.91,-.829,.578,1.767,2.849])B(0,2.736,z,5.146,.14,.159,beam)
 for(const s of [-1,1])for(let i=0;i<12;i++){
  B(s*.964,.068,.213+i*.216,.107,.015,.062,0xc69455,'iron',0,-s*.472)
 }
}
export function decks(T,room,light,life){
 flights(T,room)
 const loft=new T.Group(),mill=new T.Group()
 loft.name='上層・工作室浴室臥室';mill.name='下層・機械間'
 room.add(loft,mill);loft.position.y=stair.upper;mill.position.y=-stair.lower
 const m=craft(T,loft,{daylight:light.loft}),n=craft(T,mill)
 shell(m);engineHull(n)
 m.bake();n.bake()
 const furnishing=new T.Group(),machinery=new T.Group()
 furnishing.name='上層・工作桌寢具';machinery.name='下層・運轉機構'
 loft.add(furnishing);mill.add(machinery)
 const f=craft(T,furnishing,{daylight:light.loft}),e=craft(T,machinery)
 const draw=curtains(T,furnishing,f,life,light.loft)
 const top=loftGoods(T,furnishing,f,life),bottom=millGoods(T,machinery,e,life),home=household(T,room,life,light.salon)
 f.bake();e.bake()
 return function tick(t,dt,p,s,camera,az,pitch){
  // Keep both landings visible on the steps. An opaque floor on each side
  // lets the opposite deck sleep while the player is in a closed cabin.
  loft.visible=p.level>=0||p.y>-.51
  mill.visible=p.level<=0||p.y<.51
  // Props cannot be seen through the closed deck. The landing comes into
  // view after two or three treads; draw its contents well before that.
  furnishing.visible=p.y>.31
  machinery.visible=p.y<-.29
  if(furnishing.visible){draw();top(t,dt,p,s)}
  if(machinery.visible)bottom(t,dt,p,s)
  home(t,dt,p,s,camera,az,pitch)
 }
}
