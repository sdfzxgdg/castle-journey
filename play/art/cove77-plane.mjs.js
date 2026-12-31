// White Bay's flying boat, +Z forward. All dimensions use the original
// mooring datum y=-1.82. The water run, camera eye and pilot are unchanged.
import * as T from '../vendor/three.module.min.js'
import {wakeLace} from '../src/rig/wake-lace.mjs.js'
import {batch,tau,sin,cos,mix} from '../sculpt.mjs.js'
const red=0xb5251a, vermilion=0xd53b23, oxide=0x791e17, silk=0xffe8b7
const bronze=0xbb8747, gunmetal=0x303d41, steel=0x819492, ebony=0x201f1b
const sides=[-1,1],between=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const arc=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
function loft(b,rows,reverse=false){
 let last
 for(const row of rows){
  const v=row.map(([p,c,f])=>b.pt(...p,c,f))
  if(last)reverse?b.band(v,last):b.band(last,v)
  last=v
 }
 for(const [seq,start] of [[rows[0],true],[rows.at(-1),false]]){
  const v=seq.map(([p,c,f])=>b.pt(...p,c,f))
  if(start===reverse)v.reverse()
  for(let j=2;j<v.length;j++)b.idx.push(v[0],v[j-1],v[j])
 }
}
function fitting(b,a,c,r,col=gunmetal){
 b.beam(a,c,r,col,7,r*.87,false)
 for(const [u,v] of [[0,.075],[.925,1]])b.beam(between(a,c,u),between(a,c,v),1.25*r,steel,7,1.25*r)
}
function cord(b,pts,r,c,n=6){
 for(let i=1;i<pts.length;i++)b.beam(pts[i-1],pts[i],r,c,n,r,false)
}
// Deck, chine and keel are separate station heights. Only the wet bottom
// jumps at the planing step. The narrow stern does not carry a deep draft.
const frames100=[
 [-6.29,.035,.82,.54,.46],[-6.08,.137,.886,.42,.36],[-5.61,.207,.924,.344,.239],
 [-4.78,.324,.947,.215,.054],[-3.57,.483,.991,-.058,-.252],[-2.38,.652,1.057,-.419,-.679],
 [-1.64,.783,1.087,-.641,-.937],[-1.11,.896,1.052,-.937,-1.263],[-.91,.949,1.007,-1.006,-1.331],
 [-.89,.956,.986,-1.375,-1.884],[-.56,1.015,.89,-1.431,-2.011],[-.08,1.071,.726,-1.439,-2.054],
 [.63,1.115,.728,-1.433,-2.089],[1.44,1.125,.814,-1.397,-2.108],[2.32,1.088,.884,-1.323,-2.058],
 [3.39,1.002,.934,-1.132,-1.917],[4.27,.861,.93,-.856,-1.583],[4.98,.659,.898,-.532,-1.13],
 [5.43,.445,.842,-.123,-.54],[5.72,.225,.734,.186,-.025],[5.87,.094,.62,.383,.308],[5.91,.027,.546,.51,.49]
]
function hull(b,wood=b,far=false){
 const seam=([z,w,h,c,k],u,s)=>[s*w*.942*(1-u),mix(c,k,u)-.055*Math.sin(u*3.142)*w,z]
 const chine=([z,w,h,c,k],s)=>[s*w*.942,c,z]
 for(const s of sides){
  let prev,prior
  for(const f of frames100){
   const [z,w,h,c,k]=f
   // Keep the sheer fair as the underside steps upward aft of the seat.
   const shoulder=z===-.91?-1.252:z===-.89?-1.263:c
   const t=(.86-z)/4.43
   const line=z>=-3.57&&z<=.86?.012+.596*t**1.32:mix(h,shoulder,.365)
   const row=[[0,h,red],[.33,h-.017*w,vermilion],[.63,h-.086*w,red],[.837,h-.189*w,red],
    [.946,mix(h,shoulder,.218),red],[.987,line+.046*w,red],[.99,line+.038*w,oxide],
    [.992,line+.029*w,silk],[.997,line-.031*w,silk],[.998,line-.038*w,oxide],
    [1,line-.053*w,red],[.998,mix(h,shoulder,.595),red],[.97,mix(h,c,.961),red],
    [.957,c+.021*w,oxide],[.942,c,0x592619]]
   // Recess the footwell beneath both seat pans. No deck through the
   // seated pilot's thighs; the rim and instrument bulkhead close it.
   const ring=row.map(([x,y,col],j)=>{
    const well=(z===-.08||z===.63)&&j<3
    return b.pt(s*x*w,well?.253:y,z,well?0x44291e:col,1.04-j*.013)
   })
   if(prev)s>0?b.band(prev,ring,false):b.band(ring,prev,false)
   prev=ring
   const plank=[]
   const count=far?3:6
   for(let j=0;j<=count;j++){
    const u=j/count,q=seam(f,u,s),shade=(j%2?.9:1)*(.92-.19*u)
    if(!far&&j)plank.push(wood.pt(...seam(f,u-.012,s),0xbb7a47,shade))
    plank.push(wood.pt(...q,0x794023,shade))
    if(j<count)plank.push(wood.pt(...seam(f,u+.012,s),j%2?0xc6874b:0xe1ae71,shade))
   }
   if(z===-.89){
    const aft=frames100[8]
    wood.quad(chine(aft,s),seam(aft,1,s),seam(f,1,s),chine(f,s),0x72391f)
   }else if(prior)s>0?wood.band(prior,plank,false):wood.band(plank,prior,false)
   prior=plank
  }
  cord(wood,frames100.slice(9,-2).map(f=>chine(f,s)),.033,0x764427)
  cord(wood,frames100.slice(9,-1).map(f=>seam(f,.965,s)),.023,0x622f20)
 }
 for(const f of [frames100[0],frames100.at(-1)]){
  const [z,w,h,c,k]=f
  b.quad([-w,c,z],[w,c,z],[w,h,z],[-w,h,z],red)
  b.quad([-w,c,z],[w,c,z],[.006,k,z],[-.006,k,z],bronze)
 }
 // A fairing behind the head rest, carried by the two aft frames.
 loft(b,[[-3.86,.24,.951,.968],[-3.18,.38,.95,1.12],[-1.78,.54,.96,1.39],
  [-.94,.581,.861,1.488],[-.67,.54,.79,1.545],[-.525,.507,.79,1.462]]
  .map(([z,w,h,u])=>arc(20,a=>[[w*sin(a),mix(h,u,.5+.5*cos(a)),z],cos(a)<-.4?oxide:red])))
 b.beam([0,.912,4.42],[0,1.061,4.42],.081,steel,9,.06)
 b.beam([-.158,1.073,4.42],[.158,1.073,4.42],.037,bronze,8)
}
// Outboard stabilisers below the two through-spars. Each pair of V legs
// lands on reinforced shoes, with crossed steel stays against yaw.
const floatX=5.99
function stabilisers(b,d){
 const frames=[[-2.56,.062,-1.374,-1.526],[-2.08,.176,-1.237,-1.638],[-1.42,.249,-1.183,-1.755],
  [-.72,.302,-1.143,-1.821],[-.694,.302,-1.143,-1.924],[.19,.291,-1.121,-1.892],
  [.845,.237,-1.127,-1.764],[1.27,.132,-1.103,-1.429],[1.49,.024,-1.125,-1.196]]
 for(const s of sides){
  const X=s*floatX
  loft(b,frames.map(([z,w,h,k])=>arc(16,a=>{
   const v=.5-.5*cos(a)
   return [[X+w*sin(a),mix(h,k,v),z],v>.67?0xc18b4d:v>.55?silk:v>.48?oxide:red,1.02-.23*v]
  })))
  for(const [z,base] of [[-1.446,-1.44],[.243,.095]]){
   const shoe=[X,z<0?-1.218:-1.172,z]
   b.ell(...shoe,.183,.129,.25,oxide,9,4)
   for(const x of [5.28,6.62]){
    const cap=[s*x,2.263+x*.025,base]
    fitting(b,shoe,cap,.049,red)
    b.ell(...cap,.114,.086,.16,oxide,8,4)
   }
   fitting(b,shoe,[s*3.11,2.285,base],.021,steel)
   d.beam([X-.18,shoe[1]+.051,z],[X+.18,shoe[1]+.051,z],.037,bronze,7)
  }
  d.beam([X,-1.138,.243],[s*6.619,2.42,-1.44],.011,steel,4)
  d.beam([X,-1.17,-1.446],[s*6.619,2.42,.095],.011,steel,4)
 }
}
// Pressed leading edge, undercamber, fabric bays and a real hinge recess.
// The spars, float struts and ribs all pick up the same wing section.
const foil100=[[.503,.036],[.495,.316],[.458,.695],[.377,.898],[.234,1],[.075,.966],
 [-.11,.783],[-.24,.588],[-.249,.396],[-.262,.555],[-.392,.289],[-.495,.05],
 [-.495,-.034],[-.264,-.159],[-.249,-.087],[-.24,-.169],[-.064,-.208],[.198,-.234],[.405,-.194],[.487,-.096]]
function foil(b,s,tail=false,far=false){
 const span=tail?2.782:8.035,base=tail?1.64:3.152,h=tail?.948:2.302,origin=tail?-5.14:-.772
 const sections=[],n=tail?5:14
 const station=(u,relief=0)=>{
  const tip=u<.857?1:Math.sqrt(Math.max(.0003,1-((u-.857)/.143)**2.12))
  const chord=base*(1-.232*u*u)*tip,dep=(tail?.11:.356)*(1-.41*u*u)*tip
  const sweep=origin-(tail?.096:.209)*u*u,Y=h+(tail?.043:.322)*u*u
  const stripe=!tail&&(u>.854&&u<.923||u>.804&&u<.824)
  const control=tail||u>.448&&u<.927
  sections.push(foil100.map(([a,v],j)=>{
   const hinge=j===8||j===14
   if(hinge&&!control)v=j===8?.571:-.159
   const trailing=control&&j>=9&&j<=13
   const c=hinge&&control?(stripe?0xb59562:oxide):stripe?silk:trailing||tail?red:j<3?0xe44728:0xc92a1c
   return [[s*u*span,Y+v*dep+(j>=3&&j<=10?relief*dep:0),sweep+chord*a],c,(j>11?.796:.984)*(1+relief*2.3)]
  }))
 }
 station(0)
 if(far){for(const u of [.25,.44,.62,.776])station(u)}
 else for(let i=1;i<=n;i++){
  const u=.774*i/n
  station(u-.006);station(u,.013);station(u+.005,-.005)
 }
 for(const u of [.803,.805,.823,.825,.853,.855,.889,.922,.924,.946,.971,.989,.998,1])station(u)
 loft(b,sections,s<0)
}
const post100=-5.467
function empennage(b,rudder,far=false){
 // Split the ribbed fin along a vertical pintle so the blade can actually
 // turn. The tip of the blade clears the leading fin even at full bank.
 const fixed=[[.71,-3.415,.132],[1.038,-3.959,.18],[1.517,-4.44,.161],
  [2.101,-4.827,.147],[2.474,-5.044,.11],[2.741,-5.236,.076],[2.804,-5.436,.042]]
 loft(b,fixed.map(([y,z,r])=>{
  const p=(s,u,w,col)=>[[s*w*r,y,mix(post100+.019,z,u)],col]
  const half=[[0,.414,oxide],[.073,.843,0x166354],[.495,1,0x147065],[.508,1,silk],[.842,.68,silk],[.854,.652,red],[1,.043,red]]
  return sides.flatMap(s=>(s>0?half.slice().reverse():half).map(q=>p(s,...q)))
 }))
 const blade=[[.777,-.686,.093],[1.01,-.851,.107],[1.38,-.933,.102],[1.935,-.942,.1],
  [2.344,-.85,.095],[2.616,-.696,.084],[2.754,-.485,.072],[2.807,-.223,.056],[2.81,-.047,.026]]
 loft(rudder,blade.map(([y,w,r])=>{
  const v=[[0,.074,oxide],[.282,.54,red],[.56,.814,red],[.775,1,vermilion],[.997,.537,oxide]]
  return [1,-1].flatMap(s=>(s===1?v:v.slice().reverse()).map(([d,x,c])=>[[s*r*x,y,mix(w,-.014,d)+(rudder===b?post100:0)],c]))
 }))
 for(const y of [1.131,1.834,2.456])b.beam([0,y-.063,post100],[0,y+.063,post100],.081,bronze,9)
 for(const s of sides){
  foil(b,s,true,far)
  fitting(b,[s*.163,.386,-5.26],[s*1.883,.987,-5.13],.033,red)
  fitting(b,[s*.088,1.921,-5.21],[s*1.894,1.001,-5.021],.014,steel)
 }
}
function cabin(b,glass,eye=false){
 // A low open cockpit instead of a second roof under the parasol wing.
 // The coaming, seat and yoke references remain the rider rig's hard points.
 for(const s of sides){
  const rim=[[-.57,.495,1.317],[-.46,.724,1.168],[-.195,.789,.979],[.29,.824,.946],
   [.746,.822,.993],[1.058,.791,1.149],[1.236,.701,1.235]]
  let prior
  for(const [z,w,h] of rim){
   const row=[[w+.052,.314,red],[w+.025,h-.074,red],[w,h,oxide],[w-.068,h,0x733e24],[w-.123,.314,0x452d1d]]
    .map(([x,y,c])=>b.pt(s*x,y,z,c))
   if(prior)s>0?b.band(row,prior,false):b.band(prior,row,false)
   prior=row
  }
  cord(b,rim.map(([z,w,h])=>[s*(w-.028),h,z]),.038,0x523120)
  // Cap the forward return where the curved coaming meets the bow.
  const [z,w,h]=rim.at(-1)
  b.quad([s*(w+.052),.314,z],[s*(w+.025),h-.074,z],[s*(w-.068),h,z],[s*(w-.123),.314,z],red)
  b.box(.325*s,.652,.335,.514,.182,.666,0x583524)
  b.box(.325*s,.436,.308,.43,.267,.455,0x3a322c)
  b.box(.325*s,1.02,-.036,.514,.589,.178,0x542b1a)
  b.ell(.325*s,1.284,-.024,.229,.129,.12,0x7c4325,10,6)
  b.beam([s*.363,1.03,1.117],[s*.361,.841,.641],.031,gunmetal,7)
  b.beam([s*.23,.901,.646],[s*.47,.901,.646],.04,0x6e452c,8)
 }
 if(eye)return
 // Rolled bow shield follows the same lip and windscreen feet as shield97.
 const bow=[[1.165,.75,1.295,.683],[1.45,.767,1.342,.699],[1.89,.739,1.33,.715],
  [2.42,.709,1.264,.762],[3.09,.631,1.182,.81],[3.7,.491,1.03,.849],[4.19,.364,.932,.875]]
 const rail=(f,u)=>[f[1]*u,mix(f[2],f[3],u*u*.265+u**4*.735),f[0]]
 let prev
 for(const f of bow){
  const row=Array.from({length:17},(_,i)=>b.pt(...rail(f,(i-8)/8),Math.abs(i-8)<5?vermilion:red))
  if(prev)b.band(prev,row,false)
  else b.band(row,row.map((_,i)=>b.pt(f[1]*(i-8)/8,.694,f[0],0x42271e)),false)
  prev=row
 }
 for(const s of sides)cord(b,bow.map(f=>rail(f,s*.574)),.009,silk)
 b.box(-.277,1.187,1.102,.707,.371,.166,0x543622)
 for(let j=0;j<3;j++)b.beam([-.51+j*.224,1.257,1.009],[-.51+j*.224,1.257,.987],.091,gunmetal,12)
 let last,upper=[],lower=[]
 for(let j=-8;j<=8;j++){
  const a=j*.18,p=[.769*sin(a),1.057+.207*cos(a),.786+.485*cos(a)]
  const q=[.758*sin(a),1.502+.231*cos(a),.609+.453*cos(a)]
  if(last)glass.quad(last[0],p,q,last[1],0x87bcc3)
  if(Math.abs(j)===8)b.beam(p,q,.026,oxide,8)
  upper.push(q);lower.push(p);last=[p,q]
 }
 cord(b,upper,.021,bronze);cord(b,lower,.031,oxide)
}
// Narrow water-cooled nacelle, shallow cheeks over two banks of cylinders,
// copper coolant manifold and an open louvred radiator. The raised shaft
// clears both the foredeck and the entire leading edge of the mainplane.
const mount=[0,3.824,1.542],shaftY=mount[1]
function engine(b,d){
 const stations=[[-2.643,.062,.08,-.056,oxide],[-2.47,.195,.182,-.01,red],
  [-2.05,.341,.308,.023,red],[-1.826,.37,.366,.03,vermilion],[-1.773,.371,.369,.03,oxide],
  [-1.741,.379,.37,.031,red],[-.967,.438,.484,.041,red],[.272,.461,.501,.031,red],
  [.71,.48,.525,.023,red],[.754,.481,.529,.022,oxide],[.807,.49,.531,.022,vermilion],
  [1.024,.49,.532,.013,vermilion],[1.1,.471,.507,.005,red],[1.111,.421,.459,0,oxide],[1.092,.4,.442,0,gunmetal]]
 const form=(a,r)=>Math.sign(a)*Math.pow(Math.abs(a),.749)*r
 loft(b,stations.map(([z,w,h,offset,c])=>arc(24,a=>[[form(sin(a),w),shaftY+offset+form(cos(a),h),z],c,.88+.104*cos(a)])))
 for(let j=-5;j<=5;j++){
  const x=j*.067,h=.396-.15*(x/.34)**4
  d.box(x,shaftY,1.112,.023,2*h,.045,0x624325)
  d.box(x-.006,shaftY,1.135,.006,2*h,.005,0xe1b378)
 }
 for(const s of sides){
  for(const [a,c] of [[[.703,2.578,.066],[.286,3.496,.582]],[[.751,2.465,-1.748],[.23,3.557,-1.55]],
    [[.742,2.58,.062],[.269,3.569,-1.55]]]){
   fitting(b,[s*a[0],a[1],a[2]],[s*c[0],c[1],c[2]],.061,oxide)
  }
  // The inner cabane brackets clear the seated traveller. The outer
  // legs tie into the hull side at the bulkheads, ahead of the step.
  for(const [a,c,e] of [[[.969,.151,.991],[1.181,2.381,.183],[3.796,2.416,.069]],
    [[.779,.253,-1.536],[1.085,2.309,-1.738],[3.638,2.335,-1.611]]]){
   const flip=p=>[p[0]*s,p[1],p[2]]
   fitting(b,flip(a),flip(c),.072,red);fitting(b,flip(a),flip(e),.061,gunmetal)
   b.ell(...flip(a),.149,.201,.189,oxide,8,5)
   b.ell(...flip(e),.143,.076,.166,red,8,4)
  }
  fitting(b,[s*1.179,2.38,.19],[s*.817,.419,-1.246],.021,steel)
  b.ell(s*.362,shaftY+.272,-.155,.178,.21,1.045,red,14,6)
  d.beam([s*.564,shaftY-.076,.674],[s*.583,shaftY-.121,-1.785],.091,0x855032,10,.121)
  d.beam([s*.583,shaftY-.121,-1.784],[s*.583,shaftY-.121,-1.821],.098,ebony,10)
  for(let j=0;j<6;j++){
   const z=.572-j*.31
   d.beam([s*.427,shaftY+.161,z],[s*.569,shaftY-.08,z-.094],.069,steel,8)
   d.beam([s*.565,shaftY-.08,z-.12],[s*.565,shaftY-.08,z-.17],.109,bronze,9)
  }
  const edge=(z,t)=>{
   const i=z< -2.05?1:2, a=stations[i], c=stations[i+1],u=(z-a[0])/(c[0]-a[0])
   return [s*(mix(a[1],c[1],u)*Math.pow(1-Math.abs(t)**(2/.749),.749/2)+.006),
    shaftY+mix(a[3],c[3],u)+mix(a[2],c[2],u)*t,z]
  }
  for(let j=0;j<6;j++){
   const z=-1.845-.083*j
   d.beam(edge(z,-.41),edge(z-.045,0),.021,gunmetal,5)
   d.beam(edge(z-.045,0),edge(z-.09,.47),.021,gunmetal,5)
  }
 }
 b.beam([0,shaftY,1.074],[0,shaftY,1.232],.202,steel,16,.157)
 b.beam([0,shaftY,1.176],mount,.103,gunmetal,12)
}
function build100(b,glass,d,wood,blade,far=false){
 hull(b,wood,far);cabin(b,glass);empennage(b,blade,far);engine(b,d)
 for(const s of sides)foil(b,s,false,far)
 stabilisers(b,d)
}
// Keep the original batch-only exporter usable, including the rudder.
export function loftBay77(b,glass){
 build100(b,glass,b,b,b)
}
export function bayWing77(root,name){
 const b=batch(),glass=batch(),d=batch(),wood=batch(),blade=batch()
 build100(b,glass,d,wood,blade)
 const enamel=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x41322a,shininess:41})
 const plane=b.attach(root,enamel,name,true)
 const bottom=wood.attach(plane,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x322219,shininess:17}),'海岬・木質階梯艇底',true)
 const detail=d.attach(plane,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x675544,shininess:27}),'海岬・排氣與水冷器')
 const rudder=blade.attach(plane,enamel,'海岬・方向舵',true)
 rudder.position.z=post100
 const clear=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0xcfe1ed,
  emissive:0x071518,shininess:82,transparent:true,opacity:.29,depthWrite:false})
 clear.forceSinglePass=true
 const pane=glass.attach(plane,clear,'海岬・座艙風擋')
 // Keep the same outer stations, wing tips, struts and hinge at distance.
 // The distant boat drops fine fittings and bakes its keel into one draw.
 const coarse=batch()
 build100(coarse,batch(),batch(),coarse,coarse,true)
 const large=plane.geometry,small=coarse.geometry()
 let far=false
 plane.userData.trim100=(f,p)=>{
  const seat=!!plane.userData.eye100
  const distance=(plane.position.x+plane.parent.position.x-p.x)**2+(plane.position.z+plane.parent.position.z-p.z)**2
  far=!seat&&distance>(far?180:205)**2
  if(!seat)plane.geometry=far?small:large
  detail.visible=bottom.visible=rudder.visible=!seat&&!far
  rudder.rotation.y=f?Math.max(-.29,Math.min(.29,-.33*f.bank)):0
  pane.visible=!seat&&!far
 }
 return plane
}
export function bayScrew77(plane){
 const p=batch()
 for(const s of sides){
  const lengths=[[.117,.083,0],[.309,.105,.014],[.715,.152,.039],[1.064,.177,.069],[1.41,.164,.097],
   [1.551,.14,.108],[1.563,.14,.109],[1.656,.103,.115],[1.672,.095,.117],[1.728,.071,.117],[1.754,.032,.121],[1.767,.009,.123]]
  loft(p,lengths.map(([r,w,u])=>arc(12,(a,i)=>{
   const v=w*cos(a),angle=.927-.409*r,depth=w*.213*sin(a)
   return [[s*(u+v*cos(angle)-depth*sin(angle)),s*r,v*sin(angle)+depth*cos(angle)],
    r>1.66?oxide:r>1.56?silk:i===0||i===11?bronze:i%3===0?0x713918:0x9c5426]
  })))
 }
 p.beam([0,0,-.242],[0,0,.147],.215,bronze,18,.222)
 loft(p,[[.118,.249],[.169,.251],[.231,.213],[.327,.106],[.358,.009]].map(([z,r])=>arc(16,a=>[[sin(a)*r,cos(a)*r,z],silk])))
 const shaft=p.attach(plane,plane.material,'螺旋槳',false)
 shaft.position.set(...mount)
 return shaft
}
// Staggered bow sheets at the main chines and short outrigger wakes. Their trailing edges fade
// before the surface ripples. Phase comes from the moving shaft; still
// photos and a paused game therefore retain the same water geometry.
export function baySpray77(plane,scene){
 const wake=batch(),alpha=[],sideslip=[]
 for(const s of sides){
  for(let k=0;k<3;k++){
   let last
   for(let j=0;j<=32;j++){
    const t=j/32,d=12.7*t,off=t*t*.57,fade=(1-t**1.32)*(1-(1-t)**9)
    const froth=.58+.24*sin(j*.871+4*s+3.2*k)+.171*sin(j*2.71-.68*k+s)
    const z=(k===0?2.68:k===1?.18:-.23)-d*(k===2?.555:1)
    const x=k===2?floatX+.093*d:.907+.319*d+.19*k+off*(.42+.24*sin(j*.52+s))
    const width=(.082+(k===2?.26:k?.53:1.21)*Math.sqrt(t))*(.52+.46*froth)
    const row=[]
    for(const [u,l,v] of [[-1,-.034,0],[-.36,.07,.32],[.32,.159,.83],[.59,.084,.46],[1,-.028,0]]){
     const h=l*(.82+froth)*(1.22-.82*t)*(k?.66:1)
     const id=wake.pt(s*(x+u*width),-1.82+h,z-.296*u,u>.21?0xf6fffe:0xbbe7df)
     sideslip.push(u,t)
     alpha[id]=v*fade*(.54+froth)*(k===2?.39:k?.73:1)
     row.push(id)
    }
    if(last)wake.band(last,row,false)
    last=row
   }
  }
 }
 const geo=wake.geometry(),c=geo.attributes.color,colors=[]
 for(let j=0;j<c.count;j++)colors.push(c.getX(j),c.getY(j),c.getZ(j),alpha[j])
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 const {material:m,stamp}=wakeLace(T,geo,c.count)
 stamp.array.set(sideslip)
 // In gallery's surface pass the proxy shares the geometry and material
 // but has no parent transform. Transform each vertex exactly once in
 // both passes. Feed wakeLace the same world XZ as the displaced water.
 const origin=new T.Vector4(),current=new T.Vector2(),weave=m.onBeforeCompile
 m.customProgramCacheKey=()=>'cove77-planing-lace'
 m.onBeforeCompile=s=>{
  weave(s)
  s.uniforms.heading77={value:origin}
  s.uniforms.current77={value:current}
  s.vertexShader='uniform vec4 heading77;uniform vec2 current77;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float boil77=sin(2.7*position.z+.17*current77.x+position.x*5.);
   vec2 offset77=vec2(position.x+.063*sin(position.z*2.08+position.x*3.1+.126*current77.x),position.z*current77.y);
   vec2 world77=heading77.xy+mat2(heading77.w,-heading77.z,heading77.z,heading77.w)*offset77;
   vec3 flow77=vec3(world77.x,(position.y+1.82)*current77.y+.043*boil77,world77.y);
   seaLine52.xy=world77;
   vec4 mvPosition=viewMatrix*vec4(flow77,1.);
   gl_Position=projectionMatrix*mvPosition;
  `)
 }
 const q=new T.Mesh(geo,m)
 q.name='起飛尾浪';q.visible=false;q.renderOrder=7
 plane.add(q)
 let registry=null
 Object.defineProperty(q.userData,'seaLevel52',{get:()=>plane.visible&&plane.parent.visible})
 q.flow77=f=>{
  const active=scene.userData.seaWake52
  if(active&&active!==registry){
   registry=active
   if(!active.includes(q))active.push(q)
  }
  origin.set(f.x,f.z,sin(f.yaw),cos(f.yaw))
  current.set(f.prop,.39+.67*Math.min(1,f.v/15))
 }
 return q
}

// All coordinates below use the original boat axes, +Z forward. The
// station hull, mooring cleat, tail, seats and controls are the same parts
// used outside. The seated cutaway keeps the band above the eye clear of the
// near spar and the spinning propeller.
const bays97=new WeakMap()
const seat97={x:-.325,y:.746,z:.39,scale:.78}
const eye97=new T.Vector3(seat97.x,1.53,.26)
const signed97=v=>Math.max(-1,Math.min(1,v))
// The first-person cutaway retains the bow and its mooring cleat. A
// curved spray hood tapers into the deck behind the cleat. Its shoulders
// and the windscreen feet return to the same sill as the outside cabin.
function shield97(b,panel,coat){
 const frames=[
  [1.201,.737,1.264,.646],[1.249,.761,1.311,.658],[1.416,.768,1.336,.673],
  [1.619,.764,1.346,.687],[1.86,.739,1.333,.692],[2.12,.725,1.302,.705],
  [2.42,.707,1.268,.716],[2.752,.676,1.228,.725],[3.068,.64,1.184,.745],
  [3.39,.573,1.121,.767],[3.735,.487,1.025,.799],[4.08,.401,.901,.811],[4.269,.351,.84,.818]
 ]
 const point=([z,w,h,k],u,r=0)=>[w*u,h-(h-k)*(u*u*.265+u**4*.735)+r,z]
 let last
 for(const station of frames){
  const row=[]
  for(let j=-20;j<=20;j++){
   const u=j/20
   row.push(b.pt(...point(station,u),Math.abs(j)>16?oxide:Math.abs(j)>10?red:vermilion,1.13-.57*u*u))
  }
  if(last)b.band(last,row,false)
  else{
   // Turn the inward lip under the panel; no view through the bow when
   // the pilot turns to port or down towards the control column.
   const lower=row.map((_,j)=>b.pt((j/20-1)*station[1],.627,station[0],0x442923))
   b.band(lower,row,false)
  }
  last=row
 }
 const rail=(p,r,c,n=8)=>{
  for(let j=1;j<p.length;j++){
   b.beam(p[j-1],p[j],r,c,n,r,false)
   b.ell(...p[j],r,r,r,c,n,4)
  }
 }
 // Rolled lip, polished seam and the centre return that runs up the bow.
 const bead=(u,r)=>point(frames[0],u,r)
 const arc=Array.from({length:37},(_,j)=>j/18-1)
 rail(arc.map(u=>bead(u,.001)),.022,0x432820)
 rail(arc.map(u=>bead(u,.019)),.005,bronze)
 rail(frames.slice(3,-1).map(f=>point(f,0,.002)),.006,oxide)
 for(const s of sides){
  rail(frames.slice(2,-1).map(f=>point(f,s*.573,.003)),.005,silk,6)
  for(const i of [3,5,7,9]){
   const [x,y,z]=point(frames[i],s*.52,.002)
   b.ell(x,y,z,.009,.006,.012,bronze,8,4)
  }
 }
 // The eye sits to port. Use the nearer port jamb and the next starboard
 // jamb so the centre windscreen stays clear even when the plane banks.
 const panes=batch()
 for(const s of sides){
  const port=s<0
  const posts=port?
   [[-.784,.831,.751],[-.774,1.112,.757],[-.759,1.376,.761],[-.746,1.563,.729],
    [-.715,1.626,.676],[-.707,1.659,.594],[-.691,1.669,.34]]:
   [[.708,.829,1.539],[.676,1.102,1.497],[.652,1.348,1.442],[.628,1.526,1.372],
    [.641,1.588,1.292],[.669,1.631,1.161],[.699,1.67,.736]]
  const gasket=posts.map(([x,y,z])=>[x-s*.017,y,z+.012])
  rail(posts,.021,oxide,12)
  rail(posts.map(([x,y,z])=>[x+s*.004,y,z-.012]),.016,red,10)
  rail(gasket,.009,ebony,8)
  rail(posts.map(([x,y,z])=>[x-s*.013,y,z-.015]),.004,0xe3bb81,6)
  for(let i=1;i<posts.length;i++){
   const edge=([x,y,z])=>[x+s*.05,y-.006,z-.21]
   const a=gasket[i-1],d=gasket[i]
   panes.quad(a,d,edge(d),edge(a),0x9bd3d8)
  }
  const seat=port?[-.669,1.152,1.14]:[.568,1.203,1.203]
  const foot=posts[1]
  rail([foot,seat],.032,oxide,10)
  rail([foot,seat].map(([x,y,z])=>[x,y+.024,z]),.007,bronze)
  // Roll the cowl back into the sill. The exposed edge on the pilot's
  // side sweeps farther aft because that jamb sits closer to the eye.
  const wrap=port?
   [[-.529,1.254,1.226],[-.595,1.242,1.189],[-.663,1.245,1.101],
    [-.71,1.268,.991],[-.746,1.296,.872],[-.762,1.309,.76],[-.805,1.235,.599],[-.806,1.03,.473]]:
   [[.53,1.255,1.224],[.611,1.216,1.263],[.665,1.159,1.352],[.671,1.107,1.501],
    [.714,1.112,1.348],[.766,1.092,1.134],[.807,.991,.789]]
  let lip
  for(const [x,y,z] of wrap){
   const row=[[x,y,z,vermilion],[x+s*.021,y-.022,z,red],[x+s*.034,y-.103,z,oxide],[x+s*.038,.674,z,0x4b2922]]
    .map(([u,v,d,c])=>b.pt(u,v,d,c))
   if(lip)b.band(lip,row,false)
   lip=row
  }
  rail(wrap,.018,0x573427,10)
  rail(wrap.map(([x,y,z])=>[x,y+.014,z]),.004,0xc99760,6)
  for(const [x,y,z] of posts.slice(1,4))b.ell(x,y,z-.03,.008,.008,.006,bronze,10,5)
 }
 const glass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  opacity:.145,specular:0xb6cddd,shininess:62})
 glass.forceSinglePass=true
 panes.attach(panel,glass,'灣內・風擋玻璃側緣')
 b.attach(panel,coat,'灣內・紅漆弧形前甲板與風擋')
}
// Small stencil strokes in the plane of the enamel, with local +X to
// screen left. The enamel and pointers stay legible in the cliff shadow.
function print97(b,text,x,y,z,size,tone){
 const u=size/4,w=u*.336
 for(let j=0;j<text.length;j++){
  const X=x+u*(1+(text.length-1-2*j)*1.62)
  for(const stroke of letters97[text[j]]){
   for(let k=1;k<stroke.length;k++){
    const l=+stroke[k-1],h=+stroke[k],a=l%3,c=2*Math.floor(l/3),d=h%3,e=2*Math.floor(h/3)
    const r=w/Math.hypot(d-a,e-c)
    const corner=(p,q,s)=>[X-u*p+s*(e-c)*r,y+u*(2-q)-s*(d-a)*r,z]
    b.quad(corner(a,c,1),corner(d,e,1),corner(d,e,-1),corner(a,c,-1),tone)
   }
  }
 }
}
const letters97={
 '0':['02860'],'1':['317','68'],'2':['025368'],'3':['0286','35'],'4':['035','28'],
 '5':['203586'],'6':['206853'],'7':['027'],'8':['02860','35'],'9':['6853025'],
 K:['06','238'],M:['60428'],H:['06','28','35'],'/':['62'],S:['203586'],'-':['35']
}
function instruments97(panel,coat){
 const face=batch(),ink=batch(),brass=0xd7ac66,tone=0x261c1a
 const cx=-.299,cy=1.258,cz=1.111
 const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // Each machined step traces the shoulders of the paired outer dials.
 const half=[[0,.115],[.074,.108],[.116,.092],[.157,.096],[.198,.107],
  [.236,.105],[.268,.094],[.299,.074],[.323,.041],[.34,-.006],[.346,-.108],[.348,-.248]]
 const rim=half.slice(1).reverse().map(([x,y])=>[-x,y]).concat(half)
 let prev
 for(const [z,k,c] of [[.126,.965,0x562720],[.074,1,0x7c3424],[.054,1,0x3e1e16],
   [.044,.985,brass],[.04,.977,0x48241c],[.034,.964,0x63311f]]){
  const row=rim.map(([x,y])=>face.pt(cx+x*k,cy+y*k,cz+z,c))
  if(prev)face.band(row,prev)
  if(z===.034){
   const mid=face.pt(cx,cy-.067,cz+z,0x52261c)
   for(let j=0;j<row.length;j++)face.idx.push(row[j],row[(j+1)%row.length],mid)
  }
  prev=row
 }
 for(const side of sides){
  const x=cx+.316*side
  for(const y of [cy-.106,cy-.018]){
   face.beam([x,y,cz+.025],[x,y,cz+.036],.009,brass,12)
   face.box(x,y,cz+.024,.013,.002,.002,ebony)
  }
  face.beam([cx+.161*side,cy-.123,cz+.03],[x,cy-.123,cz+.03],.004,bronze,7)
 }
 const dial=(x,r,id,numbers,unit)=>{
  const pale=id===1,paint=pale?tone:0xf6e5bb
  const disk=(b,a,z,d,c)=>b.beam([x,cy,cz+z],[x,cy,cz+d],r*a,c,52)
  disk(face,1,.014,.038,0x271716)
  disk(face,.972,.007,.021,brass)
  disk(face,.908,.002,.008,0x483120)
  disk(ink,.858,0,.004,pale?0xe8d4a4:id===0?0x19252c:0x14343e)
  const at=(a,len)=>[x-r*len*sin(a),cy+r*len*cos(a),cz-.002]
  for(let j=0;j<=24;j++){
   const a=(j/12-1)*2.34,major=j%6===0
   const hue=id===0&&j>=21?0xff784c:id===2&&j<6?0x88cfe6:paint
   ink.beam(at(a,.811),at(a,major?.671:.744),major?.00195:.0011,hue,5)
   if(major){
    const [u,v]=at(a,.518)
    print97(ink,String(numbers[j/6]),u,v,cz-.002,r*.153,paint)
   }
  }
  print97(ink,unit,x,cy-r*.58,cz-.002,r*.144,paint)
  const needle=batch()
  needle.beam([0,-.188*r,0],[0,.728*r,0],.0044,pale?0xa12b19:0xff994d,8,.0013)
  needle.ell(0,0,-.002,.0076,.0076,.003,0xe8a44e,12,5)
  needle.ell(0,0,-.005,.004,.004,.002,tone,9,4)
  const arm=needle.attach(panel,enamel,['空速','高度','升降率'][id])
  arm.position.set(x,cy,cz-.009)
  return arm
 }
 const needles=[dial(cx+.208,.089,0,[0,60,120,180,240],'KM/H'),
  dial(cx,.095,1,[0,80,160,240,320],'M'),dial(cx-.208,.089,2,[-20,-10,0,10,20],'M/S')]
 face.attach(panel,coat,'灣內・紅木儀表座與黃銅錶圈')
 ink.attach(panel,enamel,'灣內・琺瑯刻度與單位')
 return needles
}
function cockpit97(plane,glass){
 const cut=batch()
 hull(cut);cabin(cut,batch(),true);empennage(cut,cut)
 const panel=new T.Group(),pilot=new T.Group(),legacy={visible:false}
 panel.name='灣內・飛行儀表';pilot.name='灣內・左駕座'
 plane.add(panel,pilot)
 const {x,y,z,scale}=seat97
 pilot.position.set(x,y-.49*scale,z)
 pilot.scale.setScalar(scale)
 // The real traveller's grip tracks the existing left-hand stick at
 // x=-.35, y=.901, z=.646. Reuse the normal flight pose and wrist IK.
 const limbs=sides.map(s=>{
  const hand=new T.Object3D()
  hand.position.set((-.35+s*.095-x)/scale,(.918-pilot.position.y)/scale,(.61-z)/scale)
  pilot.add(hand)
  return {s,hand}
 })
 const rider={parent:pilot,legacy,limbs,seat:true,flight:true,grip89:{},u:1}
 const coat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:34,specular:0x46382b})
 shield97(batch(),panel,coat)
 const needles=instruments97(panel,coat)
 const screw=plane.children.find(o=>o.name==='螺旋槳')
 return {plane,glass,screw,cabin:panel,pilot,rider,needles,outer:plane.geometry,inner:cut.geometry(),
  opacity:glass.material.opacity,attitude:new T.Euler(0,0,0,'YXZ'),orbit:new T.Euler(0,0,0,'YXZ'),rot:new T.Quaternion()}
}
// Called at the shot boundary, including camera previews and the first
// frame off the aeroplane. No state is saved on the flight controller.
export function bayCabin97(scene,camera,f,eye,yaw,pitch,fern,time){
 let q=bays97.get(scene)
 if(!q){
  if(!f)return false
  const glass=scene.getObjectByName('海岬・座艙風擋')
  if(!glass?.parent?.isMesh)return false
  q=cockpit97(glass.parent,glass);bays97.set(scene,q)
 }
 if(!f&&!q.active)return false
 const {plane,glass,cabin,pilot,screw,rider,needles}=q
 q.active=!!f
 const seated=!!f&&!!eye
 plane.userData.eye100=seated
 plane.geometry=seated?q.inner:q.outer
 glass.visible=!seated
 glass.material.opacity=f ? .34 : q.opacity
 if(screw)screw.visible=!seated
 pilot.visible=!!f;cabin.visible=seated
 if(!f)return false
 rider.time=time;rider.bank=f.bank;rider.speed=Math.min(1,f.v/50)
 rider.eye=seated;rider.tilt=.087+.067*rider.speed
 fern.vehicle(rider)
 if(!seated)return false
 // Positive dial angles turn clockwise when seen from the aft side.
 needles[0].rotation.z=2.34*signed97(f.v*3.6/120-1)
 needles[1].rotation.z=2.34*signed97(f.y/160-1)
 needles[2].rotation.z=2.34*signed97(f.vy/20)
 // encounters.mjs applies this exact transform during the subsequent
 // draw. Derive it here from the same state to avoid one frame of lag.
 q.rot.setFromEuler(q.attitude.set(-f.pitch,f.yaw,f.bank))
 camera.position.copy(eye97).applyQuaternion(q.rot)
 camera.position.x+=f.x;camera.position.y+=f.y;camera.position.z+=f.z
 camera.quaternion.setFromEuler(q.orbit.set(.348-pitch,Math.PI+yaw,0)).premultiply(q.rot)
 return true
}
