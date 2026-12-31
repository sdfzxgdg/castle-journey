// Plant along an actual edge, not around a camera. Short broken shelves are
// cut into the bank. Each section starts and ends below the observed ground.
import {random,batch,tau} from '../sculpt.mjs.js'
import {stepAt} from './folds.mjs.js'
import {channel,crossings} from './beni-plan.mjs.js'
import {turnOut52,canal52,bridgeDistance} from './paddy52-survey.mjs.js'
const {cos,sin,hypot,abs,max,min,floor}=Math
const white=0xfffdf2
const transverse=(x,z,c,s,u,v)=>[x+c*u-s*v,z+s*u+c*v]
const grassTones={
 0:[0xe5e9bc,0xf1e6aa,0xb4d3a4],1:[0xffecb4,0xe1deaa,0xffe996],
 3:[0xb9d89c,0xd5e9a8,0xc9e5bd],11:[0xcfdb92,0xffe19f,0xc6dca1],
 14:[0xd1e6ad,0xaad0ad,0xe9e5aa],15:[0xa1c1aa,0xa1be9b,0xd7d291],
 16:[0xebd689,0xe8df9d,0xcde391]
}
function foundation(d,b,edge,tint,top){
 const {H,distance,reserved}=d
 let prev
 for(const [x,z,nx,nz,w,h] of edge){
  const row=[],crust=.76+.19*sin(7.483*x-13.897*z)+.095*sin(26.13*z+42.7*x)
  for(const [q,s,m] of [[-1,-.022,.76],[-.6,.37*h,.88],[-.14,h,.96],[.47,.73*h,1],[1,-.026,.82]]){
   const erosion=.127*sin(31.88*z+17.91*x+q*5.5)
   const u=x+(q+erosion)*w*nx,v=z+(q+erosion)*w*nz
   if(reserved(u,v)||distance(u,v)<.93){row.length=0;break}
   const c=q<-.12+erosion?tint:top
   row.push([u,H(u,v)+s*(s>0?crust:1)+h*.71*erosion,v,c,m*(1+.118*sin(11*x+5.8*z+q*4))])
  }
  for(let i=0;i<row.length;i++)row[i]=b.pt(...row[i])
  if(row.length&&prev)b.band(prev,row,false)
  prev=row.length?row:null
 }
}
// Offset course segments with a shared distance axis so the soil rises
// continuously even over the turns of the two tracks.
function course(line){
 let n=0
 const parts=line.map(([x,z,c,s,len])=>{
  const t=n;n+=len
  return {x,z,c,s,t,len}
 })
 function read(t){
  let a=parts[0]
  for(const part of parts){if(part.t>t)break;a=part}
  return [a.x+(t-a.t)*a.c,a.z+(t-a.t)*a.s,a.c,a.s]
 }
 return {n,read}
}
export function bed77(d){
 const steps=bedStages77(d)
 let part
 do{part=steps.next()}while(!part.done)
 return part.value
}
export function* bedStages77(d){
 const {id,edge,H,distance,reserved,rock,grit,soil,turf}=d
 const soilwork=batch(),records=new Map(),r=random(59977+773*id),tones=grassTones[id]
 const high=id===15,shore=id===11||id===14,marsh=id===14,runway=id===1,paddy=id===3,field=id===16
 const pick=list=>list[floor(r()*list.length)]
 const green=()=>pick(tones)
 const pressed=(x,z)=>.219+.781*stepAt(5.8,9.64,hypot(x,z))*(paddy?stepAt(.67,1.98,hypot(x-1.9,z+25.9)):1)
 function place(kind,x,z,width,h,length,col,angle=gale(),value=.82+.27*r(),threshold=1.14){
  if(reserved(x,z)||distance(x,z)<threshold||h<.006)return
  if(kind!=='rock'&&kind!=='chip'){
   const cut=pressed(x,z)
   if(cut<.5&&kind!=='grass'&&kind!=='reed')return
   h*=cut
  }
  const y=H(x,z)
  if(abs(y-H(x+.12,z))>.077||abs(y-H(x,z+.13))>.084)return
  let list=records.get(kind)
  if(!list){list=[];records.set(kind,list)}
  // Stem and buried shoulder are anchored before wind is applied.
  list.push([x,y-.003,z,width,h,length,angle,col,value])
 }
 function gale(){return (id===11?-.41:-.13)+.23*sin(31*r())}
 function cover(x,z,n,h,w=.23,kind='grass'){
  for(let j=0;j<n;j++){
   const u=x+(r()-.5)*w*2.33,v=z+(r()-.5)*w*2.33
   const a=w*(.76+.39*r()),b=h*(.61+.576*r())
   place(kind,u,v,a,b,a*.92,green(),r()*tau,.8+.3*r(),runway?1.06:1.29)
  }
 }
 function stone(x,z,radius,angle,col=rock,flat=.34){
  const w=radius*(.81+r()*.34),h=min(.124,radius*flat)
  // Gravel and scree rest low in the sod. Blockers belong to the atlas.
  place('rock',x,z,w,h,radius*(.481+.402*r()),col,angle,.839+.31*r(),1.23+w)
 }
 function cluster(x,z,c,s,tone,k){
  // A larger parent sits over smaller, similarly bedded chips.
  const base=high?.354:shore?.26:paddy?.178:.216
  const a=Math.atan2(-s,c)+.123*sin(8*x+z)
  for(let i=0;i<(high?7:4);i++){
   const w=base*(.92+.46*r())/(1+i*.344)
   const [u,v]=transverse(x,z,c,s,(r()-.5)*.63,(r()-.5)*.41)
   stone(u,v,w,a+.31*(r()-.5),i===0?tone:rock,high?.38:.324)
   if(i<3)cover(u+.094,v+.081,3,.184,w*.73)
  }
  if(k%2===0)cover(x,z,3,.243,.24,high?'grass':'reed')
 }
 function colony(x,z,w,h,n,kind,tint){
  for(let j=0;j<n;j++){
   const a=j*2.39996,f=Math.sqrt(r())*w
   const u=x+f*cos(a),v=z+f*sin(a)*.687
   const k=h*(.73+.54*r())
   const side=(kind==='spike'?.77:kind==='daisy'?.88:.63)*k
   place(kind,u,v,side,k,side,tint,r()*tau,.883+r()*.182,runway?1.27:1.49)
   if(j%2===1)cover(u,v,1,h*.49,min(.287,h*.69))
  }
 }
 // Paired eroded lips, the cut edge of the aerodrome, and a raised crop
 // bed are different cross-sections. Never close off a service crossing.
 for(const [index,line] of d.paths.entries()){
  const {n,read}=course(line)
  for(const side of [-1,1]){
   const mainStrip=runway&&index===0
   for(let t=r()*.8;t<n;){
    const length=min(n-t,1.68+r()*(field?6.2:4.16)),steps=Math.ceil(length/.262)
    const bank=[]
    const width=(field?.271:high?.161:.164)*(.576+.547*r())
    const rise=(field?.069:high?.047:.037)*(.71+.251*r())
    for(let k=0;k<=steps;k++){
     const a=t+k*length/steps,[x,z,c,s]=read(a)
     const shift=(edge+.299+.12*sin(a*1.83+side)+.061*sin(x*3))*side
     const [u,v]=transverse(x,z,c,s,0,shift)
     const taper=stepAt(0,.76,min(a-t,t+length-a))
     bank.push([u,v,-s*side,c*side,width*(.49+.49*taper)*(.806+.366*r()),rise*taper*(.67+.328*r())])
    }
    if(!runway&&id!==0)foundation(d,soilwork,bank,soil,field?0x88704e:turf)
    t+=length+.186+r()*(field?.44:1.64)
   }
   yield
   let units=0
   for(let t=.08;t<n;t+=.078+.108*r()){
    if(++units%83===0)yield
    const [x,z,c,s]=read(t)
    const flock=.52+.247*sin(x*.667+z*.886+side)+.227*sin(2.37*t-.86*side)
    const shoulder=mainStrip?1.29:edge+.173*sin(t*1.25+side)+.116*cos(2.9*t)
    // Gravel is baked into the verge and tyre edge, never over stone steps.
    if(r()<.72){
     const a=(shoulder-.71+r()*.85)*side,[u,v]=transverse(x,z,c,s,0,a)
     const span=(high?.093:.062)*(.32+.82*r())
     place('chip',u,v,span,span*.277,span*(.61+.343*r()),r()<.34?rock:grit,r()*tau,.69+.443*r(),shore||high?.99:.43)
    }
    if(r()<.28&&!shore&&!high&&!runway){
     const a=(.381+r()*.56)*side,[u,v]=transverse(x,z,c,s,0,a)
     const span=.016+.03*r()
     place('chip',u,v,span,span*.335,span*.748,r()<.6?grit:soil,r()*tau,.81+.31*r(),.28)
    }
    
    const [u,v]=transverse(x,z,c,s,0,(shoulder+.15+.598*r())*side)
    const h=mainStrip?.115:runway?.153:high?.184:marsh?.314:paddy?.296:field?.217:.303
    if(r()<flock+.23)cover(u,v,2+floor(flock*2.3),h*(.49+.928*flock),.138+.136*r(),marsh?'reed':'grass')
    if(r()<.431)cover(u,v,1,.095,.191)
    const [a,b]=transverse(x,z,c,s,0,(shoulder+.871+r()*1.381)*side)
    if(r()<flock*.93)cover(a,b,2,h*1.37,.279,paddy?'reed':'grass')
    if(!runway&&r()<.079&&flock>.23)cluster(u,v,c,s,r()<.5?rock:grit,floor(t))
    if(r()<.028+flock*.045){
     const [j,k]=transverse(x,z,c,s,0,(shoulder+.44+r()*1.936)*side)
     const grain=marsh||paddy?'rush':'oat'
     colony(j,k,.67,mainStrip?.135:runway?.201:high?.244:h*2.07,6,grain,marsh?0xcac693:0xf5ebc4)
    }
    if(!field&&flock>.33&&r()<(runway?.017:.043)){
     const [j,k]=transverse(x,z,c,s,0,(shoulder+.432+r()*1.361)*side)
     if(r()<.37&&!runway)colony(j,k,.446,high?.273:shore?.361:.499,6,'spike',id===11?0xf1c6da:high?0xcbc9e3:0xf6ebe6)
     else colony(j,k,runway?.309:.58,runway?.162:high?.227:marsh?.419:.349,5,'daisy',r()>.36?white:0xffdc81)
    }
   }
  }
 }
 if(id===0){
  // Wind-combed grass and oxeye drifts pick out the two turns, leaving
  // open sight through the fence toward the moving castle.
  for(let t=0;t<17;t++){
   const z=-41+t*2.37,side=t%2?1:-1
   const x=.666667*z-3.1*sin(.099*z)+side*(3.52+2.61*r())
   colony(x,z,1.633,.738,15,'oat',0xffedbf)
   colony(x+.47,z+.3,.76,.493,6,t%3?'daisy':'spike',white)
  }
 }
 if(paddy){
  // Reeds follow the measured crest and both turn-outs, not the water.
  for(const s of [-1,1])for(let i=0;i<103;i++){
   const z=-30.1+i*.567
   if(bridgeDistance(z)<1.55||abs(z+19.42)<.87)continue
   const x=s*(canal52+turnOut52(s,z)-1.253)
   cover(x,z,3,.299+.15*r(),.286,'reed')
   if(i%7===0)colony(x,z,.43,.495,5,'rush',0xdbd894)
   if(i%15===2)colony(x,z,.412,.49,6,'spike',0xbdd3f0)
  }
 }
 if(id===11){
  // A broken belt of thrift and bent salt grass follows the exposed ridge.
  // The open seaward return and the rail crossing remain free of stems.
  for(let i=0;i<196;i++){
   if(i%43===0)yield
   const x=-86+142*r(),z=32+4.86*sin(.051*x)+(r()-.5)*14
   if(distance(x,z)<2.28)continue
   cover(x,z,7,.196+.189*r(),.397)
   colony(x,z,1.173,.287,6,i%4===0?'spike':i%3?'daisy':'oat',i%4===0?0xffbdc3:i%2?0xffe282:white)
  }
 }
 if(marsh){
  for(let i=0;i<32;i++){
   const x=-26.33+.62*i,z=22-(x+17)*.454+2.24*cos(7*i)
   cover(x,z,9,.34,.346,'reed')
   if(i%3===0)colony(x,z,.58,.596,6,'rush',0xe7cdb2)
  }
 }
 if(high){
  for(const [x,z,c,s] of [[-11.4,8,.9,-.33],[-13.8,3.23,.9,-.32],[-8,7.6,.84,-.54],[-8.5,-.97,.83,-.34],[-24.6,7.5,.98,-.235],[-20.4,14.7,.92,-.17]]){
   cluster(x,z,c,s,rock,0)
   colony(x+.04,z+.276,.913,.277,7,'spike',0xcac5ff)
   cover(x,z,11,.143,.374)
  }
 }
 if(field){
  // Young safflower strips flank the main cart road. The actual flume and
  // plank crossings determine row length. Harvest is shared with the farm.
  for(const s of [-1,1])for(let q=0;q<4;q++){
   yield
   for(let j=0;j<128;j++){
    const v=-23.56+j*.371+.087*r()+.067*q
    if(crossings.some(c=>abs(v-c)<1.63)||r()<.09)continue
    const u=s*(2.772+q*.691+.12*sin(.508*v+s)+.14*r())
    if(abs(u)>abs(channel(s,v))-1.55)continue
    const h=(.624+.175*r())*(.831+.079*q+.154*sin(v+q*.73))
    place('dye',u,v,.804*h,h,.783*h,0xffedd9,r()*tau,.938+.14*r(),1.74)
    if(r()<.67)cover(u,v,2,.197,.231)
    if(q===1&&j%3===0)stone(u-.33*s,v,.118,.36,soil,.437)
   }
  }
 }
 yield
 // Hand-planted communities mark changes of ground. They are separate
 // from the long road seed streams so adjoining habitat never moves.
 if(id===0){
  for(const [x,z] of [[-25.13,-32.26],[-24.74,-30.91],[-23.43,-29.56],[-16.87,-30.48],[-15.81,-28.19],[-17.99,-25.36],[-11.41,-19.31]]){
   colony(x,z,.623,.486,9,'daisy',white)
   colony(x+.32,z+.19,.427,.59,5,'spike',0xc4cfff)
   colony(x-.16,z-.07,.584,.746,8,'oat',0xffe6bf)
   cover(x,z,6,.341,.24)
  }
 }
 if(runway){
  // Clippings leeward of the white strip, low enough for wingtip clearance.
  for(let i=0;i<56;i++){
   const u=-36+.92*i,v=24.45+.89*sin(u*1.71)+1.08*r()
   const x=.5*u+.8660254*v,z=-.8660254*u+.5*v
   cover(x,z,6,.143,.173)
   if(i%4===0)colony(x,z,.551,.223,4,'daisy',0xffefc4)
  }
 }
 if(paddy){
  for(const [x,z] of [[2.56,-21.26],[2.84,-20.66],[3.36,-18.36],[-2.63,-20.82],[-3.1,-15.61],[-2.82,-12.06]]){
   cluster(x,z,0,1,rock,1)
   cover(x,z,14,.365,.295,'reed')
   colony(x+.21,z,.41,.551,6,'rush',0xe1db95)
   colony(x-.13,z+.12,.356,.437,6,'spike',0xbabcf2)
  }
 }
 if(high){
  // The bedding is parallel to the ledges on the north side of the tower.
  for(const [x,z] of [[-12.8,8.13],[-12.1,1.08],[-9.1,7.33],[-17.8,3.6],[-21.1,6.72],[-28.38,14.67]]){
   for(let i=0;i<8;i++){
    const u=x+.323*i-1.06,v=z-.096*i+.47*(r()-.5)
    place('rock',u,v,.331+.304*r(),.077+.047*r(),.214+.127*r(),i%3===0?0x888676:0x726f65,.113+.28*r(),.881+.18*r(),1.83)
    cover(u,v+.19,5,.236,.176)
   }
   colony(x,z-.25,.604,.391,9,'spike',0xd1beef)
   colony(x-.26,z+.25,.87,.267,6,'daisy',0xfef4c9)
  }
 }
 if(marsh||id===11){
  const pockets=marsh?[[-12.21,15.49],[-7.14,17.33],[-6.84,15.71],[-9.84,11.19],[-4.81,12.14]]:[[-37.45,33.46],[-34.02,37.37],[-31.26,36.74],[-34.47,30.61],[-30.19,26.27]]
  for(const [x,z] of pockets){
   cover(x,z,9,marsh?.407:.327,.31,marsh?'reed':'grass')
   colony(x,z,.79,marsh?.577:.426,7,marsh?'rush':'oat',0xf8deb2)
   colony(x-.297,z+.19,.439,marsh?.443:.296,6,marsh?'daisy':'spike',marsh?0xfaf1ff:0xf8bedd)
  }
 }
 return {soilwork,records}
}
