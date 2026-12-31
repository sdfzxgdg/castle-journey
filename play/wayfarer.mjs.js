// 52. Metres, local +Z forward. One indexed shell per moving piece.
// The same local geometry and hierarchy are used by the Blender work file.
import {clothes52,fit52} from './wayfarer-wear.mjs.js'
import {batch} from './sculpt.mjs.js'
import {homespun,cutters,sculptFace,brightEyes} from './art/tailoring.mjs.js'
const {PI,sin,cos,sign,abs,pow}=Math,tau=2*PI
const teal=0x196165,petrol=0x10424b,sea=0x40817b,edge=0xacc2a2
const flax=0xffe4ae,amber=0xe6a655,gold=0xf7ba53,brick=0xaa3b20,orange=0xdf5726
const leather=0x79432d,hide=0x9e5934,ox=0x492b25,tan=0xc28850,ink=0x2c2022
const skin=0xf3b883,shade=0xcb7658,lock=0x46251e,light=0x723820
const sp=(u,p)=>sign(u)*pow(abs(u),p)
export function craft(T,scene){
 const root=new T.Group();root.name='Wayfarer';scene.add(root)
 const mat=homespun(T)
 const parts={}
 function piece(name,parent,x,y,z,draw){
  const b=batch(),{beam,ell,box}=b
  // Rows [height,half width,half depth,forward shift,side shift].
  function shell(rows,col,p=1,fold=0,n=24,warp=null){
   let prev
   for(let j=0;j<rows.length;j++){
    const [h,w,d,v=0,u=0]=rows[j],row=[]
    for(let i=0;i<n;i++){
     const a=tau*i/n,c=cos(a),s=sin(a),f=1+fold*(sin(7*a+h*9)+.4*sin(12*a+h*18))
     let q=[u+w*sp(s,p)*f,h,v+d*sp(c,p)*f]
     if(warp)q=warp(q,a,j)
     row.push(b.pt(...q,col,.83+.145*j/(rows.length-1)+.15*(f-1)))
    }
    if(prev)b.band(row,prev)
    prev=row
   }
  }
  function cord(points,rad,col,n=6){
   for(let k=1;k<points.length;k++)beam(points[k-1],points[k],rad,col,n,rad,false)
  }
  function band(y,w,d,z,h,c,p=1,x=0){
   shell([[y,w*.97,d*.97,z,x],[y+.002,w,d,z,x],[y+h,w,d,z,x],[y+h+.002,.97*w,.97*d,z,x]],c,p)
  }
  function stud(x,y,z,r=.009){ell(x,y,z,r,r,r*.6,gold,9,5)}
  draw({...b,...cutters(b),shell,cord,band,stud,kit:b})
  const o=b.attach(parent,mat,name,true);o.position.set(x,y,z);parts[name]=o;return o
 }
 const pelvis=piece('pelvis',root,0,.89,0,({shell})=>{
  shell([[-.125,.038,.058],[-.082,.147,.096],[-.02,.174,.119],[.086,.147,.1],[.11,.01,.01]],0x574438,.94,.016)
 })
 const body=piece('jacket',pelvis,0,.026,0,({kit,shell,band,ell,cord,stud,box,topstitch})=>{
  shell([[.082,.158,.118],[.11,.152,.111],[.167,.151,.119],[.28,.179,.127],[.375,.193,.113],[.426,.168,.084],[.452,.092,.073],[.453,.008,.008]],teal,.89,.019,32)
  band(.083,.165,.127,0,.041,ox,.91)
  box(.015,.106,.131,.067,.044,.009,gold);box(.015,.106,.137,.049,.028,.005,leather)
  for(const s of [-1,1]){
   cord([[.108*s,.092,.11],[.134*s,.216,.096],[.131*s,.369,.096],[.138*s,.423,.04],[.139*s,.424,-.066],[.148*s,.232,-.115]],.021,leather,9)
   cord([[.11*s,.122,.129],[.134*s,.214,.116],[.13*s,.36,.116]],.0024,tan)
   box(.128*s,.21,.119,.044,.036,.013,gold);box(.128*s,.21,.128,.029,.021,.006,ox)
   cord([[s*.02,.23,.134],[s*.12,.389,.103],[s*.042,.433,.077]],.015,sea)
  }
  for(const s of [-1,1]){
   const edge=[[.04*s,.213,.135],[.112*s,.299,.122],[.123*s,.34,.114],[.081*s,.383,.126]]
   kit.quad([.014*s,.204,.132],edge[1],edge[2],edge[3],sea)
   kit.quad([.012*s,.211,.132],edge[1],[.087*s,.315,.128],edge[3],0x36746d)
   cord(edge,.0034,petrol)
   topstitch(edge,0x8bb59e,.014,.00123)
   topstitch([[.104*s,.124,.131],[.127*s,.199,.12],[.124*s,.364,.12]],tan,.011)
  }
  cord([[-.007,.139,.126],[-.007,.245,.133],[-.007,.343,.128]],.004,petrol)
  for(let i=0;i<4;i++)stud(.02,.154+i*.054,.132,.0076)
  ell(0,.462,.002,.069,.091,.068,skin)
  const scarfLip=([x,y,z],a,i)=>[x,y+.018*sin(a*2+.42)+x*(i<3?.113:.047),z]
  shell([[.359,.068,.09,.023],[.369,.131,.134,.014],[.392,.166,.15,.01],[.421,.171,.157,.007],[.45,.152,.137],[.476,.123,.112],[.484,.07,.07]],0xba3d20,1,.012,42,scarfLip)
  const wrap=([x,y,z],a)=>[x,y+.016*sin(a-.4)-.006*cos(a*2)+x*.042,z]
  shell([[.403,.154,.145,.01],[.411,.172,.162,.01],[.426,.176,.164,.01],[.452,.162,.152,.009],[.471,.149,.134,.003],[.489,.135,.114],[.498,.115,.105],[.489,.064,.062]],0xe15a2c,1,.013,42,wrap)
  cord(Array.from({length:41},(_,i)=>{const a=tau*i/40;return wrap([.177*sin(a),.421,.166*cos(a)+.01],a)}),.00235,0xeb8850)
  ell(-.159,.438,-.078,.059,.054,.06,orange)
  ell(.096,.421,.148,.019,.019,.009,ox,11,7,.5)
  stud(.096,.421,.153,.016)
  ell(.098,.421,.162,.008,.009,.004,0x32716a,10,6)
 })
 const bag=piece('rucksack',body,0,.226,-.135,({shell,ell,beam,cord,band,stud,box,topstitch})=>{
  shell([[-.184,.103,.048,-.061],[-.168,.152,.087,-.068],[-.134,.164,.093,-.074],[.081,.166,.088,-.074],[.134,.151,.073,-.068],[.147,.028,.038,-.056]],hide,.44,.012)
  band(-.165,.166,.097,-.075,.039,ox,.44)
  shell([[-.014,.148,.03,-.163],[.013,.168,.036,-.158],[.095,.171,.038,-.135],[.146,.152,.069,-.069],[.152,.12,.038,-.066]],tan,.52,.014)
  cord([[-.146,.008,-.186],[-.125,-.007,-.19],[0,-.012,-.197],[.125,-.007,-.19],[.146,.008,-.186]],.005,leather)
  topstitch([[-.144,.018,-.19],[-.123,.003,-.196],[0,-.002,-.199],[.123,.003,-.196],[.144,.018,-.19]],0xedbd85,.011,.00142)
  for(let s of [-1,1]){
   const x=s*.118
   topstitch([[x+s*.008,.17,-.166],[x+s*.008,.053,-.204],[x+s*.008,-.016,-.204],[x+s*.008,-.092,-.18],[x+s*.008,-.14,-.176]],tan,.012,.0013)
   cord([[.162*s,-.123,-.031],[.167*s,.003,-.024],[.166*s,.082,-.036],[.154*s,.132,-.052]],.005,ox)
   topstitch([[.164*s,-.122,-.042],[.169*s,.003,-.032],[.17*s,.083,-.045]],tan,.013,.00166)
  }
  // Waxed bedroll, two retaining straps, map tube and enamel compass.
  beam([-.206,.154,-.093],[.206,.154,-.093],.066,0x496653,24)
  for(let s of [-1,1]){
   for(let k=0;k<3;k++)ell(s*(.204+.003*k),.154,-.093,.007,.06-.017*k,.06-.017*k,k%2?0x40584d:0x8c9568,16,8)
   beam([.103*s,.154,-.093],[.135*s,.154,-.093],.069,ox,18)
   const x=.118*s
   cord([[x,.173,-.153],[x,.053,-.192],[x,-.016,-.192],[x,-.092,-.168],[x,-.145,-.164]],.014,leather)
   box(x,-.027,-.194,.04,.039,.013,gold);box(x,-.027,-.202,.026,.021,.005,ox);stud(x,-.085,-.18,.006)
  }
  shell([[-.15,.071,.018,-.169],[-.138,.096,.032,-.176],[-.059,.094,.034,-.177],[-.044,.074,.022,-.17]],leather,.51)
  shell([[-.093,.073,.009,-.206],[-.082,.094,.012,-.206],[-.048,.094,.012,-.204],[-.036,.071,.008,-.196]],0x915337,.6)
  topstitch([[-.079,-.079,-.218],[-.064,-.09,-.219],[0,-.092,-.218],[.064,-.09,-.219],[.079,-.079,-.218]],tan,.01,.00145)
  box(0,-.09,-.221,.023,.061,.008,ox)
  stud(0,-.106,-.227,.0067)
  for(let [z,r,c] of [[-.203,.044,ox],[-.21,.037,gold],[-.214,.03,petrol]])ell(0,.046,z,r,r,.008,c,18,8)
  for(let i=0;i<4;i++){const a=i*PI/2+.24;beam([0,.046,-.224],[.026*sin(a),.046+.026*cos(a),-.224],.006,i===0?orange:flax,5,.0006)}
  for(let i=0;i<3;i++){
   const y=.114+i*.014,z=-.101+i*.026
   beam([.178,-.065,z],[.217,y,z],.018,flax,14)
   beam([.216,y-.003,z],[.218,y+.0005,z],.012,0xb98f59,14)
   beam([.216,y-.002,z],[.218,y+.0014,z],.008,0x755436,14)
  }
  beam([.175,-.147,-.079],[.199,.018,-.079],.049,leather,15)
  beam([.198,.008,-.079],[.2,.019,-.079],.052,tan,15)
  ell(-.186,-.082,-.104,.049,.072,.062,petrol,16,10)
  band(-.099,.052,.066,-.104,.023,ox,1,-.186)
  beam([-.185,-.044,-.102],[-.185,.01,-.102],.031,gold)
 })
 const head=piece('head',body,0,.483,.008,({kit,shell,sweep,ell,cord})=>{
  sculptFace(T,kit,{freckles:true,earring:true})
  shell([[.03,.076,.044,-.065],[.07,.115,.086,-.051],[.14,.127,.112,-.03],[.212,.13,.121,-.012],[.255,.089,.099],[.273,.017,.021]],lock,1,.018,32)
  // Two irregular layers. Individual tresses turn under the edge of the
  // cloche and tuck behind the ear before curling out at the nape.
  for(let i=0;i<16;i++){
   const a=1.27+i*.247+.034*sin(i*3),h=.019+.016*cos(2.36*i)+.014*(i%2)
   const curve=(r,y,w,d,k,l)=>[r*sin(a+k),y,r*cos(a+k)-.009,w,d,a+k,l]
   sweep([curve(.113,h-.008,.0004,.001,-.19,.75),curve(.122,h,.008,.006,-.117,.81),
    curve(.132,h*.63+.031,.021,.013,-.058,.78),curve(.132,.094,.028,.017,.006,1),
    curve(.128,.146,.028,.015,.026,1.15),curve(.116,.199,.032,.014,-.029,.92),
    curve(.069,.248,.021,.013,-.095,.62)],
    [0x703825,0x49251e,0x55271a,0x603022,0x47251c][i%5],12,2,.92,.15)
  }
  for(const s of [-1,1]){
   let a=s*1.015
   sweep([[.093*s,.057,.068,.0003,.001,a,.9],[.103*s,.079,.061,.009,.006,a,1],
    [.106*s,.119,.062,.019,.011,a,1.15],[.096*s,.168,.075,.031,.014,a,1.05],
    [.075*s,.211,.068,.035,.026,a,.8]],s<0?0x663123:0x55291b,14,3,.92,.11)
  }
  const falls=[[-.087,-.05,.115],[-.064,-.028,.142],[-.034,-.018,.165],[.014,-.011,.149],[.049,.002,.158],[.078,.034,.134],[.098,.06,.113]]
  falls.forEach(([x,start,y],i)=>{
   const arc=(u,h,r,d,hue)=>[u,h,.128-3.55*u*u,r,d,u*6.7,hue]
   sweep([arc(x,y,.0007,.001,.8),arc(x*.88+.12*start,y+.007,.006,.005,.92),
    arc(x*.56+.44*start,(y+.205)/2,.019,.012,1.18),arc(start,.202,.029,.016,1),
    [start-.022,.246,.069,.022,.014,start*5,.75]],
    [0x552719,0x71351e,0x573023,0x642c1b,0x4a231b,0x69321f,0x4f2519][i],14,3,.91,.14)
  })
 })
 const eyes=piece('eyes',head,0,.107,.113,({kit})=>brightEyes(kit,{iris:0x88532d,tilt:.055}))
 const hat=piece('hat',head,0,.209,-.004,({shell,band,ell,cord,beam,stud,kit,topstitch})=>{
  const lift=([x,y,z],a)=>[x,y+.029*sin(a)**2+.013*cos(a*3)+.008*sin(2*a),z]
  shell([[-.009,.092,.101],[-.011,.24,.232],[-.006,.247,.236],[.003,.248,.236],[.007,.234,.224],[.005,.09,.09]],0xc48239,1,0,48,lift)
  shell([[.002,.235,.225],[.007,.235,.225],[.016,.138,.149]],0xeeb75d,1,.005,48,lift)
  shell([[0,.151,.152],[.037,.15,.153],[.092,.13,.131],[.108,.108,.118],[.107,.068,.082],[.088,.043,.059],[.085,0,0]],0xdba354,.92,.012,36)
  band(.025,.159,.162,0,.036,0x5b3322,.93)
  band(.051,.161,.164,0,.009,orange,.93)
  const loops=Array.from({length:53},(_,i)=>{
   const a=tau*i/52
   return lift([.238*sin(a),.006,.228*cos(a)],a)
  })
  topstitch(loops,0x744427,.016,.00155)
  for(let k=0;k<2;k++){
   const loop=Array.from({length:41},(_,i)=>{
    const a=tau*i/40
    return [.161*sp(sin(a),.93),.033+k*.019+.0015*cos(7*a),.165*sp(cos(a),.93)]
   })
   cord(loop,.002,k?0xf0a34d:0xc5844b)
  }
  const spine=t=>[-.147-.093*t+.006*sin(t*PI*2),.043+.136*t,.062-.145*t*t]
  const rachis=Array.from({length:15},(_,i)=>spine(i/14))
  cord(rachis,.002,0xffdf93)
  for(let s of [-1,1]){
   for(let j=0;j<20;j++){
    const t=.13+.042*j,u=t+.048
    const vane=(v,j)=>{
     const [x,y,z]=spine(v),r=s*(j===7||j===13?.56:1)*(.002+.021*sin(PI*v))
     return [x-.7*r,y+.34*r+.006,z+.71*r+.011]
    }
    kit.quad(spine(t),spine(u),vane(u,j+1),vane(t,j),j<7?0x28716f:s>0?0x3c9989:0x184c50,.85+j%3*.14)
   }
  }
  stud(-.149,.051,.056,.016)
 })
 const scarf=clothes52(T,body,parts)
 const limbs=[]
 for(const s of [-1,1]){
  const hip=piece('thigh'+s,pelvis,.089*s,0,0,({shell,band})=>{
   shell([[-.434,.052,.059],[-.395,.073,.075],[-.34,.082,.087],[-.311,.079,.082],[-.254,.093,.088],[-.128,.097,.114],[-.048,.091,.098],[.034,.053,.07]],0x664736,1,.035,18)
   band(-.371,.086,.093,0,.041,0x77533e)
  })
  const shin=piece('shin'+s,hip,0,-.414,0,({shell,band,cord,stud,topstitch})=>{
   // The stocking terminates inside the boot collar. There is no
   // second cream cylinder wider than the leather at the ankle.
   shell([[-.205,.053,.059,-.007],[-.17,.067,.079,-.009],[-.121,.065,.072,-.003],[-.068,.061,.069],[0,.068,.077],[.034,.051,.049]],0xede0b8,1,.012,18)
   band(-.162,.068,.08,-.008,.008,0xd1bd8f)
   shell([[-.431,.059,.072],[-.39,.064,.076],[-.371,.065,.076],[-.344,.061,.074],[-.312,.069,.076,-.004],[-.293,.063,.077,-.004],[-.265,.074,.082,-.007],[-.243,.071,.084,-.009],[-.193,.08,.095,-.009],[-.178,.081,.094,-.008],[-.172,.069,.084,-.008]],leather,1,.008,22)
   band(-.211,.085,.098,-.009,.042,ox)
   band(-.18,.086,.098,-.009,.005,0xaa6e44)
   cord([[.009,-.336,-.076],[.009,-.264,-.092],[.009,-.209,-.102]],.0028,ox)
   band(-.365,.069,.082,0,.026,ox)
   topstitch([[.02,-.347,-.074],[.021,-.285,-.078],[.023,-.224,-.093]],tan,.009,.00133)
   for(let j=0;j<4;j++){
    const y=-.31+j*.024
    cord([[-.026,y,.067],[.026,y+.02,.068]],.004,tan)
    cord([[.026,y,.067],[-.026,y+.02,.068]],.004,tan)
   }
   topstitch([[s*.043,-.339,.05],[s*.054,-.269,.05],[s*.058,-.215,.056]],tan,.011,.00138)
   stud(s*.067,-.192,.049)
  })
  const boot=piece('boot'+s,shin,0,-.414,0,({shell,band})=>{
   shell([[-.079,.062,.136,.05],[-.05,.073,.139,.049],[-.017,.072,.131,.05],[.004,.067,.097,.019],[.041,.061,.069,0]],0x653b29,.76)
   band(-.083,.074,.144,.048,.026,ink,.72)
   band(-.056,.074,.139,.047,.009,0xb2753d,.75)
  })
  const shoulder=piece('sleeve'+s,body,.185*s,.351,0,({shell,band,stud})=>{
   shell([[-.304,.058,.063],[-.227,.074,.071],[-.148,.071,.077],[-.065,.088,.092],[0,.083,.086],[.048,.057,.065],[.061,.024,.021]],teal,1,.033,18)
   band(-.124,.087,.089,0,.028,petrol)
   stud(s*.081,-.11,.028)
  })
  const elbow=piece('forearm'+s,shoulder,0,-.279,0,({shell,band})=>{
   shell([[-.241,.042,.048],[-.162,.055,.057],[-.098,.061,.067],[-.056,.069,.068],[.022,.058,.066],[.039,.039,.041]],0xecd1a0,1,.026,16)
   band(-.061,.07,.074,0,.066,sea)
   shell([[-.238,.044,.045],[-.235,.054,.056],[-.227,.056,.06],[-.201,.054,.06],[-.178,.056,.061],[-.171,.054,.06],[-.167,.043,.047]],leather,1,.006,20)
   band(-.178,.057,.062,0,.006,ox)
   band(-.215,.057,.063,0,.011,gold)
  })
  // Fingerless gloves. The same glove deforms for an open wave, a loose
  // walking fist and the closed grip on the ladder. No floating fingertips.
  const glove=(b,curl)=>{
   const {sweep,seam,topstitch}=cutters(b)
   sweep([[.002*s,-.086,0,.019,.038],[.002*s,-.076,0,.024,.046],
    [0,-.048,.006,.029,.046],[0,-.014,.002,.027,.036],[0,.014,0,.024,.032]],0x643927,18,2,.82,.018)
   sweep([[.002*s,-.086,0,.021,.041],[.002*s,-.081,0,.025,.046],[.002*s,-.075,0,.025,.047]],0xa46742,18,1,.82)
   topstitch([[.024*s,-.076,-.028],[.027*s,-.076,0],[.024*s,-.076,.03]],0xeabc7e,.008,.00128)
   for(let k=0;k<3;k++){
    const z=-.02+.021*k
    seam([[.025*s,-.026,z*.71],[.03*s,-.045,z],[.028*s,-.069,z*1.32]],.00175,0x8e5c3d)
   }
   // Curvature is integrated along each phalanx for identical topology at either extreme.
   for(let i=0;i<4;i++){
    const z=(i-1.5)*.0203,L=[.048,.062,.066,.059][i],w=[.0086,.0097,.0102,.0097][i]
    const joint=(u,r)=>{
     const a=(.085+curl*2.19)*u
     const k=L/(.085+curl*2.19)
     return [-s*(k*(1-cos(a))-.004),-.076-k*sin(a),z*(1+.19*u*(1-curl)),w*r,w*r*.93,0,1-.1*curl*u]
    }
    const d=[joint(1,.17),joint(.947,.7),joint(.84,.89),joint(.71,.93),joint(.57,1),joint(.45,.95),joint(.29,1.04),joint(.14,1.04),joint(0,.79)]
    // Rotate the section itself around Z to keep the full volume on bent joints.
    let prev
    for(let j=0;j<d.length;j++){
     const [x,y,v,r,depth]=d[j],u=[1,.947,.84,.71,.57,.45,.29,.14,0][j],a=(.085+curl*2.19)*u
     const row=[]
     for(let k=0;k<10;k++){
      const dx=r*sin(tau*k/10),dz=depth*cos(tau*k/10)
      row.push(b.pt(x+dx*cos(a),y-s*dx*sin(a),v+dz,j>6?0x864a34:j>4?0xf2ab79:skin,.89+.08*s*sin(tau*k/10)))
     }
     if(prev)b.band(row,prev);prev=row
    }
   }
   sweep([[(-.04-.012*curl)*s,-.088,.037-.019*curl,.002,.003],[(-.044-.01*curl)*s,-.08,.042-.013*curl,.011,.011],[-s*.039,-.063,.046-.009*curl,.014,.014],[-s*.026,-.046,.041,.016,.014],[-s*.011,-.035,.031,.011,.01]],skin,12,2)
   sweep([[-s*.032,-.06,.042,.017,.016],[-s*.025,-.045,.038,.019,.017],[-s*.008,-.026,.022,.02,.018]],0x804932,12,2)
  }
  const hand=piece('hand'+s,elbow,0,-.225,0,({kit})=>glove(kit,0))
  const grip=batch();glove(grip,1)
  const closed=grip.geometry(),geo=hand.geometry
  for(const key of ['position','normal'])geo.morphAttributes[key]=[closed.attributes[key]]
  hand.updateMorphTargets()
  hand.morphTargetInfluences[0]=.33
  limbs.push({s,hip,shin,boot,shoulder,elbow,hand})
 }
 const fit=fit52(T,body,scarf,limbs);fit()
 return {root,parts,pelvis,body,bag,head,hat,eyes,scarf,limbs,fit}
}
