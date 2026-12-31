// Residents share a cut and a set of joints, not the same face. These are
// un-named, original workers. Stations follow the local height axis.
import {cutters,homespun} from './tailoring.mjs.js'
import {focusEyes,portrait,fitProfile,coiffure,linenCap} from './wardrobe-portraits.mjs.js'
import {batch} from '../sculpt.mjs.js'
import {workPalm} from './wardrobe-hands.mjs.js'
import {pleats,collar,apron52,mailstrap52,pickerSkirt} from './wardrobe-cloth.mjs.js'
const {sin,cos,PI,abs}=Math,tau=2*PI
const linen=0xffedcf,stitched=0xb1834b,metal=0x49575c,brass=0xe2ad59,cord=0x533326,leather=0x8b4f2e,indigo=0x354768,coal=0x282726
export const dresses=[
 // shirt, trim, trousers, hair, skin, jaw, cheek width, shoulders, iris, brow angle, eye scale
 [0x5b7c8b,0xe8d4b5,0x89714c,0x5f2e20,0xf9bc92,1.08,1.05,1.06,0x82502c,.005,1.061], // bread
 [0x384e6d,0x243553,0x344452,0x50261c,0xf0b484,.91,.94,.91,0x33636a,-.001,.943], // post
 [0xb34a35,0xffefd2,0x425260,0x54483b,0xd58a62,1.18,1.11,1.16,0x452c24,-.006,.96], // harbour
 [0x627060,0x3d4c43,0x47554f,0x653a20,0xd69366,.98,.95,.99,0x6c482b,-.001,.99], // airfield
 [0x754440,0xc89862,0x3f3c38,0x43332d,0xbc795b,1.17,1.07,1.07,0x46352a,-.004,.92], // iron
 [0x59778a,0xd9ba85,0x463d3b,0x49342e,0xdf9f6e,.99,.982,.98,0x442b21,.002,.94], // paddy
 [0x263d5d,0x859c9e,0x384758,0x28252a,0xd4956b,1.065,1.04,1.01,0x604232,-.005,.92], // old house
 [0x8d4939,0xe9d1a6,0x404e5b,0x41312b,0xe3a278,.98,1.07,1.03,0x513b28,.004,.93] // flowers
]
export function wardrobe(T,role){
 const [shirt,trim,pants,hair,skin,jaw,width,build,iris,arch,eyeScale]=dresses[role]
 const bread=role===0,letter=role===1,haul=role===2,engine=role===3,smith=role===4,field=role===5,clogs=role===6,petal=role===7
 const work=smith||engine
 const material=homespun(T)
 function sew(group,id,f){
  const b=batch()
  f(b,cutters(b))
  return b.attach(group,material,'local '+role+' '+id,true)
 }
 const q={skin,hair,jaw,width,iris,arch,eyeScale,tilt:bread?.139:letter?-.033:haul?-.09:0,bridge:haul?1.43:engine?1.26:clogs?.84:1,
  mouth:letter?.94:bread?1.81:work?.28:.96,freckles:bread||engine,earring:bread||field,age:haul||smith||clogs||petal,old:haul||clogs||smith}
 function face(head){
  let count
  const eyes=sew(head,'regard',b=>focusEyes(b,q));eyes.position.set(0,.107,.113)
  eyes.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.269,side:T.DoubleSide})
  const fitted=sew(head,'visage',(b,{seam,sweep,topstitch})=>{
   count=portrait(T,b,q,role)
   coiffure(b,{sweep,seam},role,width,hair)
   if(haul||smith){
    for(let s of [-1,1]){
     const beard=haul?0x635247:hair
     sweep([[.028*s,-.024,.091,.017,.016],[.05*s,-.002,.099,.039,.02],[.073*s,.028,.083,.032,.018,.54*s],[.102*s,.055,.052,.021,.014,.61*s],[.118*s,.099,.036,.008,.008]],beard,12,2,.96,.12)
     sweep([[s*.044,.033,.114,.003,.002],[s*.032,.049,.119,.021,.01],[s*.015,.056,.12,.019,.008],[s*.009,.063,.119,.007,.006]],beard,12,2,.9,.12)
    }
    sweep([[0,-.033,.073,.014,.013],[0,-.013,.09,.047,.024],[0,.015,.102,.069,.018],[0,.026,.107,.044,.009]],hair,18,2,.8,.09)
   }
   const circle=(x,y,z,r,co,at=0)=>seam(Array.from({length:23},(_,i)=>{
    const a=i*tau/22
    return [x+r*sin(a),y+r*cos(a),z-at*r*sin(a)]
   }),.0027,co)
   if(clogs||letter){
    for(let s of [-1,1]){
     circle(s*.05,.108,.134,.038,letter?0x916534:0x302629,s*.36)
     seam([[s*.087,.114,.119],[s*.109,.126,.068],[s*.128,.108,-.008]],.0024,metal)
    }
    seam([[-.014,.111,.141],[0,.115,.144],[.014,.111,.141]],.0026,metal)
   }
   if(field||petal){
    const flax=0xd0a766
    sweep([[0,.164,-.011,.293,.289],[0,.172,-.011,.295,.292],[0,.193,-.01,.271,.265],[0,.294,-.017,.104,.108],[0,.329,-.018,.015,.015]],flax,36,1,1,.025)
    for(let j=0;j<20;j++){
     const a=tau*j/20
     seam([[.293*sin(a),.173,.29*cos(a)-.01],[.106*sin(a),.294,.11*cos(a)-.017],[.012*sin(a),.329,.016*cos(a)-.018]],.0023,stitched)
    }
    b.ell(0,.327,-.018,.039,.009,.041,stitched,13,5)
    for(let s of [-1,1])seam([[s*.163,.181,.032],[s*.112,.046,.035],[s*.024,-.036,.07],[0,-.044,.071]],.0027,cord)
   }else if(bread){
    linenCap(b,{sweep,topstitch},linen,stitched)
   }else if(letter||haul||engine){
    const navy=letter?0x253652:haul?0xe9dec3:0x694637
    sweep([[0,.159,0,.15*width,.153],[0,.17,0,.149*width,.157],[0,.191,-.004,.146*width,.149],[0,.208,-.003,.164*width,.156],[0,.247,.008,.16*width,.168],[0,.275,.004,.116,.135],[0,.288,0,.006,.006]],navy,28,2,.96,.022)
    sweep([[0,.17,0,.15*width,.16],[0,.197,0,.151*width,.161]],haul?indigo:cord,28,1)
    b.ell(0,.169,.143,.15,.011,.092,coal,20,7)
    if(engine){
     for(let s of [-1,1]){
      b.ell(s*.06,.221,.151,.052,.042,.019,stitched,16,9,s*.37)
      b.ell(s*.06,.221,.166,.042,.034,.014,0x254650,16,9,s*.37)
      b.ell(s*.058-.013,.234,.18,.018,.004,.004,0x80a5a6)
     }
     b.box(0,.219,.176,.057,.007,.015,brass)
    }else{
     b.ell(0,.214,.16,.031,.025,.01,brass,13,7)
     if(letter){
      b.box(0,.214,.17,.034,.017,.004,linen)
      seam([[-.016,.221,.173],[0,.212,.173],[.016,.221,.173]],.00155,stitched)
      const band=Array.from({length:17},(_,k)=>[.147*sin((k/16-.5)*3.1),.182+.006*(1-cos(k*.39)),.165*cos((k/16-.5)*3.1)])
      seam(band,.0031,brass)
      for(const s of [-1,1])b.ell(.142*s,.182,.043,.005,.01,.011,brass,9,5)
     }else b.ell(0,.214,.169,.018,.015,.008,indigo)
    }
   }else{
    sweep([[0,.154,-.005,.153*width,.141],[0,.167,-.006,.159*width,.153],[0,.179,-.008,.156*width,.163],[0,.189,-.008,.154*width,.161],[0,.202,-.005,.148*width,.151],[0,.206,-.005,.126*width,.134]],smith?0xa94730:0x95846a,24,2,1,.049)
    const crown=clogs?0x363136:0x46332d
    for(let k=0;k<10;k++){
     const a=tau*k/10
     sweep([[.119*width*sin(a),.198,.114*cos(a),.031,.018,a,.77],[.117*width*sin(a),.222,.111*cos(a),.047,.024,a,.99],[.081*width*sin(a-.15),.254,.076*cos(a-.15),.047,.022,a,1],[.024*sin(a-.32),.269,.022*cos(a-.32),.025,.017,a,.86],[0,.27,0,.003,.004,a]],crown,10,2,.9,.117)
    }
    for(let i=0;i<2;i++)sweep([[.093+i*.041,.04,-.116,.004,.003],[.106+i*.023,.102,-.119,.015,.009],[.099,.168,-.1,.018,.012]],smith?0x8d351c:0xb3a27c)
   }
  })
  fitProfile(fitted,count,role)
  return eyes
 }
 function body(chest,legs){
  let firstPanel
  const cut=sew(chest,'coat',(b,{sweep,seam,topstitch})=>{
   const waist=build*.161,hem=bread?.245:waist+.035
   sweep([[0,-.19,0,hem-.014,.137],[0,-.178,0,hem,.151],[0,-.136,0,hem-.007,.153],[0,-.048,0,waist+.021,.14],[0,.044,0,waist,.121],[0,.102,0,waist-.004,.123],[0,.258,.008,.175*build,.13],[0,.346,0,.188*build,.12],[0,.4,0,.169*build,.093],[0,.433,0,.085,.074],[0,.44,0,.012,.012]],shirt,24,2,.92,.055)
   firstPanel=b.idx.reduce((n,i)=>Math.max(n,i+1),0)
   sweep([[0,.391,0,.071,.073],[0,.425,0,.074,.071],[0,.497,.008,.062,.058],[0,.543,.019,.039,.044]],skin,16,2)
   sweep([[0,.027,0,waist+.012,.135],[0,.075,0,waist+.012,.136]],letter?cord:work?leather:clogs?trim:0x74382b,24,1,.91)
   collar(b,{seam},role,trim)
   if(field||clogs||petal)for(const s of [-1,1])seam([[s*.068,.414,.065],[s*.032,.327,.129],[-s*.089,.169,.119]],.011,trim,7)
   if(bread||smith||petal){
    apron52(b,{sweep,seam,topstitch},role,hem,waist)
   }else if(letter){
    mailstrap52(b,{seam,topstitch})
    sweep([[.19,-.126,-.049,.049,.116],[.192,-.107,-.053,.068,.141],[.195,.065,-.052,.074,.141],[.183,.102,-.051,.063,.128]],leather,18,2,.48,.012)
    sweep([[.236,.014,-.053,.043,.128],[.223,.033,-.054,.056,.146],[.201,.114,-.052,.069,.123],[.199,.119,-.049,.055,.118]],0xa76239,18,2,.48)
    for(let s of [-1,1]){
     b.box(.273,.005,-.047+s*.081,.015,.113,.026,cord)
     b.box(.282,.022,-.047+s*.081,.012,.026,.036,brass)
    }
    for(let i=0;i<3;i++)b.ell(-.012,.106+.052*i,.139,.008,.008,.004,brass)
   }else if(haul){
    for(let i=0;i<4;i++)sweep([[0,.106+i*.052,.007,waist+.006+i*.004,.138],[0,.129+i*.052,.007,waist+.006+i*.004,.138]],0xe3cca6,24,1)
    sweep([[0,.328,.018,.159,.121],[0,.375,0,.171,.148],[0,.413,0,.145,.116],[0,.429,0,.091,.08]],indigo,20,2,.96,.081)
    seam([[-.055,.389,.123],[0,.324,.164],[.035,.203,.155]],.018,indigo)
   }else if(engine){
    seam([[0,.073,.137],[0,.251,.15],[0,.331,.14]],.004,cord)
    b.box(.092,.231,.129,.104,.08,.016,trim)
    topstitch([[.048,.256,.14],[.058,.199,.14],[.139,.199,.14],[.139,.257,.14]],linen)
    b.box(.115,.282,.137,.013,.105,.013,brass)
    for(let i=0;i<3;i++)b.ell(.027,.1+.056*i,.137,.007,.007,.006,metal)
    b.box(-.13,.039,.088,.096,.138,.069,leather,-.57)
   }
  })
  pleats(cut,firstPanel)
  if(petal)pickerSkirt(T,cut,legs)
 }
 function limbs(leg,knee,shoe,arm,elbow,s){
  const fit=field||clogs||petal
  sew(leg,'thigh',(b,{sweep})=>sweep([[0,-.399,0,.054,.059],[0,-.356,0,.076,.08],[0,-.31,0,.087,.09],[0,-.244,.011,fit?.103:.089,.099],[0,-.111,.002,.099,.111],[0,.03,0,.078,.083]],pants,14,2,.92,.075))
  sew(knee,'shin',(b,{sweep})=>{
   sweep([[0,-.378,0,.048,.06],[0,-.265,0,.063,.069],[0,-.183,-.014,.077,.081],[0,-.105,-.013,.081,.082],[0,-.021,.003,.069,.071],[0,.023,0,.057,.051]],fit?0x988565:pants,14,2,.92,.049)
   if(fit){
    for(let j=0;j<4;j++)sweep([[0,-.258+.044*j,-.004*j,.073,.076],[0,-.247+.044*j,-.004*j,.073,.076]],trim,14,1)
   }else sweep([[0,-.38,.002,.06,.069],[0,-.297,.003,.065,.075],[0,-.164,-.011,.083,.088],[0,-.155,-.011,.079,.085]],cord,14,2,.9)
  })
  sew(shoe,'shoe',(b,{sweep,seam})=>{
   sweep([[0,-.081,.045,.068,.127],[0,-.05,.045,.082,.139],[0,-.024,.051,.078,.126],[0,-.013,.046,.075,.11],[0,.024,.003,.057,.071],[0,.041,0,.036,.048]],clogs?0xded7c2:fit?indigo:0x6b3d27,16,2,.78)
   sweep([[0,clogs?-.069:-.092,.049,.079,.139],[0,-.052,.049,.08,.14]],clogs?0xc48045:coal,16,1,.63)
   if(clogs){
    for(let z of [-.027,.113])b.box(0,-.08,z,.136,.027,.029,0x8d542e)
    for(let u of [-1,1])seam([[u*.068,-.029,.043],[0,-.008,.113],[0,-.05,.145]],.006,indigo)
   }else for(let j=0;j<3;j++)seam([[-.041,.013-j*.008,.046+j*.02],[0,.024-j*.01,.057+j*.02],[.041,.011-j*.007,.068+j*.02]],.0033,stitched)
  })
  let firstPanel
  const sleeve=sew(arm,'arm',(b,{sweep})=>{
   sweep([[0,-.269,0,.065,.067],[0,-.231,0,.076,.075],[0,-.184,.008,.086,.088],[0,-.109,0,.082,.091],[0,-.033,0,.089,.092],[0,.014,0,.081,.076],[0,.057,0,.044,.045],[0,.061,0,.001,.001]],shirt,16,2,.98,.035)
   firstPanel=b.idx.reduce((n,i)=>Math.max(n,i+1),0)
   if(!letter){
    sweep([[0,-.248,0,.083,.084],[0,-.236,.001,.086,.086],[0,-.213,.004,.09,.094],[0,-.198,.005,.089,.095],[0,-.192,.005,.086,.091]],trim,16,1)
    sweep([[0,-.231,.003,.088,.09],[0,-.226,.003,.089,.091]],bread?linen:shirt,16,1)
   }
  })
  pleats(sleeve,firstPanel,false)
  return workPalm(T,elbow,s,{shirt,trim,skin,role},material)
 }
 return {sew,face,body,limbs,build}
}
