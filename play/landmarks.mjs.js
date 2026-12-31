import {snowWalls52,strata52,mast52} from './art/pass52-ridges.mjs.js'
import {hangingStreet52} from './art/snow52-terrace.mjs.js'
import {summit52} from './art/snow52-relief.mjs.js'
import {cayOpen52} from './art/cay52-relief.mjs.js'
import {sandstone} from './art/drycut.mjs.js'
import {kilns} from './art/foundry.mjs.js'
import {snowLane} from './ore-topology.mjs.js'
import {surveyedFir,firContact} from './art/ore52-timber.mjs.js'
import {plantation,talus} from './art/canopy.mjs.js'
import * as T from './vendor/three.module.min.js'
import {batch,naturalMaterial,random,shade,PI,tau,sin,cos,hypot,abs,max,min} from './sculpt.mjs.js'
import {height,block,waterY,collision} from './atlas.mjs.js'
import {pins} from './routes.mjs.js'
// Direction from a safe mooring to the subject, independent of the approach bearing.
export const framing={0:[-112,-165,.135],1:[72,67,.092],2:[-18,72,.066],3:[-52,-70,.112],4:[16,68,.112],7:[-6,-53,.145,.49],9:[-363,-670,.08,1.08],10:[-31,-14,.139],11:[46,7,.034],13:[12,-45,-.01],14:[-94,-24,.061],15:[-51,19,-.063,1.3],16:[56,-57,.14],18:[39,8,.088],20:[-29,-58,.144],21:[-28,40,.28]}
const ivory=0xffe6ae,slate=0x354a52,black=0x263537,wood=0x764429,old=0x86624b,light=0xe5bb78,terra=0xb5552b
function local(b,X,Y,Z,a=0){
 const u=cos(a),v=sin(a)
 const at=([x,y,z])=>[X+x*u+z*v,Y+y,Z-x*v+z*u]
 return {at,box:(x,y,z,w,h,d,c,A=0)=>b.box(...at([x,y,z]),w,h,d,c,A+a),
 ell:(p,w,h,d,c,n=9,m=5,rough=.1)=>b.ell(...at(p),w,h,d,c,n,m,a,rough),
 rod:(p,q,h,c,t=h,n=7)=>b.beam(at(p),at(q),h,c,n,t),
 face:(A,B,C,D,c)=>b.quad(at(A),at(B),at(C),at(D),c)}
}
export function landmarks(scene,noise,soil,touch=false){
 const mat=naturalMaterial(noise,'town'),stone=naturalMaterial(noise,'stone'),leaves=naturalMaterial(noise,'leaf')
 const lamp=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),all=[]
 const pending=new Set([0,1,2,3,5,6,8,10,11,12,13,14,15,17,18,19,20,22])
 function build(id){
  const [name,X,Z,Y]=pins[id],g=new T.Group();scene.add(g);g.position.set(X,0,Z);g.name=name+'・沿途'
  const b=batch(),t=batch(),d=batch(),spark=batch(),R=random(377*id+3197),pick=a=>a[Math.floor(R()*a.length)]
  const H=(x,z)=>height(X+x,Z+z),mark=(x,z,w,h)=>soil.paint(X+x,Z+z,w,h,.59)
  function solid(x,z,w,h,end){block(X+x,Z+z,w,h,end)}
  const grove=[],crags=[]
  function pine(x,z,h,snow=false){
   const yaw=x*.74,relief=id===10&&surveyedFir(id,x,z)
   if(relief){
    if(relief.length<4)return
    x=relief[2];z=relief[3]
   }
   const y=H(x,z)
   if(id===10&&snowLane(x,z)<12.5+h*.245)return
   if(y<waterY(X+x,Z+z)||hypot(x,z)<31||collision(x+X,y,z+Z,1.2,h))return
   grove.push(['Fir2',x,y-.28,z,h*.243,h,h*.211,snow?0xacc7be:0x306241,yaw])
   if(relief)firContact(solid,x,y-.28,z,h*.243,h)
   else solid(x,z,.033*h,y-1,y+h)
   mark(x,z,h*.23,h*.19)
  }
  function flowers(x,z,sx,sz,k,palette,h=1){
   const a=R()*PI
   for(let j=0;j<k;j++){
    const A=j*2.39996,F=Math.sqrt(R()),u=x+F*sx*cos(A),v=z+F*sz*sin(A),y=H(u,v)
    if(y<waterY(u+X,v+Z)+.1||hypot(u,v)<11)continue
    const w=(.13+.13*R())*h,H0=h*(.24+.52*R()),U=u+w*cos(a),V=v+w*sin(a)
    const col=pick(palette)
    if(id===6&&(Math.abs(u)>18||v>17))continue
    if(id===12&&(y<1.96||cayOpen52(u,v,.52)))continue
    if(id===22&&Math.hypot(u+22,v+4)<60)continue
    const l=w*.53
    t.quad([u-w*.067,y-.084,v],[u+w*.071,y-.084,v],[U+.007,y+H0,V],[U-.007,y+H0,V],j%2?0x71802d:0x4d771f)
    const P=(f,d,k)=>[U+l*d*cos(f),y+H0+l*(k+.29*sin(f+a)),V+l*d*sin(f)]
    for(let k=0;k<5;k++){
     let q=a+k*tau*.2
     t.quad([U,y+H0,V],P(q-.5,.71,.29),P(q,1.11,.33),P(q+.5,.82,.17),col,.85+.21*sin(k))
    }
    t.quad(P(0,.39,.11),P(1.57,.39,.14),P(3.14,.39,.13),P(4.71,.39,.12),0xffcf68)
   }
  }
  function gable(x,y,z,w,h,l,a,roof,wall){
   const f=local(b,x,y,z,a)
   f.box(0,(h-4)/2,0,w,h+4,l,wall)
   const top=h+w*.32
   for(let s of [-1,1]){
    f.face([s*(w*.55),h,-l*.55],[0,top,-l*.55],[0,top,l*.55],[s*w*.55,h,l*.55],roof)
    f.face([-w*.5,h,l*.5*s],[w*.5,h,l*.5*s],[0,top,l*.5*s],[0,top,l*.5*s],wall)
    f.rod([0,top,l*.554*s],[s*w*.55,h,l*.554*s],.16,old)
    f.rod([0,top,l*.554*s],[-s*w*.55,h,l*.554*s],.16,old)
    for(let u=-.47;u<.49;u+=.23){
     const U=u*w
     f.box(U,h*.5,s*l*.507,.26,h,.29,wood)
     if(u>.39)continue
     for(let L=h-1.93;L>1.1;L-=3.24){
      f.box(U+w*.113,L,s*(l/2+.1),w*.127,1.74,.26,R()>.71?0xffc763:0x304450)
      f.box(U+w*.113,L,s*(l/2+.25),.081,1.88,.11,ivory)
      f.box(U+w*.113,L-.86,s*(l/2+.23),w*.17,.11,.55,light)
     }
    }
   }
   f.box(0,top,0,.36,.39,l*1.129,slate)
   mark(x,z,w*.8,l*.74);solid(x,z,max(w,l)*.51,y-4,y+top)
  }
  if(id===0){
   // The low cottages, reed bed, and sediment apron form one
   // continuous meadow habitat. No independent rim-shaped rocks.
  }
  if(id===1){
   // Caged lights and the end colours share this station's surveyed
   // spacing in airfield52-verge. Only the outer fallow patches live here.
   for(const [u,v] of [[-159,-34],[-75,-38],[26,-37],[121,-36],[-184,48],[109,52]]){
    flowers(.5*u+.8660254*v,.5*v-.8660254*u,10,5.2,78,[0xf5be46,ivory],.731)
   }
  }
  if(id===2||id===10)summit52(d,H,id)
  if(id===2)hangingStreet52({b,H,solid,mark,gable,R,pick})
  if(id===20){
   // Human scale on the high walls. Ore travels above the pedestrian shelf.
   for(let s of [-1,1]){
    for(let i=0;i<12;i++){
     const z=-104+i*18,x=s*(98+7*sin(i*.87+s)),y=H(x,z)
     if(y<Y-72||y>Y+176)continue
     if(id===20&&(x>0&&abs(z-.133333*x)<24||z< -17))continue
     if(id===2&&x>0&&abs(z-.875*x)<25)continue
     const rail=max(Y-21,y)+6.7
     b.box(x,rail-1.5,z,17,2,17,0x544a43)
     for(let p of [-1,1])for(let v of [-1,1]){
      const a=x+p*7,c=z+v*7,h=H(a,c)
      b.beam([a,h-2,c],[a,rail,c],.56,0x4c3830,7)
      b.beam([a,min(rail-3,h+1),c],[x-p*7,rail-1.7,c],.38,wood,5)
     }
     if(i%4!==1)gable(x,rail-.5,z,12,6+R()*7,11,-s*1.57,slate,pick([0xab6440,0xbb7d4e,0xdcad77]))
     else{
      b.beam([x,y-1,z],[x,rail+21,z],2.48,0x894739,12,1.6)
      for(let l=0;l<6;l++)b.beam([x,rail+3*l,z],[x,rail+3*l+.44,z],2.43-.1*l,black,11)
      solid(x,z,2.75,y-1,rail+21)
     }
     mark(x,z,11,11)
    }
    for(let i=0;i<38;i++){
     const x=s*(113+R()*35),z=R()*310-165,h=H(x,z)
     const w=8+R()*13
     if(h<Y-70)continue
     if(id===20&&(z< -17||x>0&&abs(z-.133333*x)<37))continue
     if(id===2&&x>0&&abs(z-.875*x)<51)continue
     for(let k=0;k<5;k++)crags.push(['Granite'+(13+k%3),x+k*s*1.32,h+7*k-11,z,1.25*w-k,10+R()*9,w*.69,pick([0x767577,0x696766,0x817f7a]),z,.13,.28])
     solid(x,z,w*.74,h-9,h+27)
    }
   }
  }
  if(id===10){
   for(let side of [-1,1])for(let j=0;j<37;j++){
    const x=side*(50+R()*84),z=R()*188-87
    pine(x,z,9+R()*18,true)
   }
   snowWalls52(d,H,solid,mark)
  }
  if(id===13)sandstone(d,b,H,solid,mark)
  if(id===10||id===2){
   // The same freight line leaves town, skirts a cut and rises to the pass.
   const steel=0x443d38,snow=id===10
   for(let s of [-1,1]){
    let before
    const line=snow?mast52[s>0?1:0]:null
    for(let i=0;i<(line?.length??6);i++){
     const [x,z,rise]=line?line[i]:[s*(62+i*26),-58-24*i,24+5*sin(i*.75)]
     const h=H(x,z),y=h+rise
     const footing=u=>snow?H(x+u*3.2,z)-1.36:h-4
     for(let u of [-1,1]){
      const base=[x+u*3.2,footing(u),z],pt=[x+u*.94,y,z]
      b.beam(base,pt,.55,steel,6,.26)
      for(let k=0;k<5;k++){
       const q=k*.2
       const a=snow?footing(u):h,c=snow?footing(-u):h
       b.beam([x+u*(3.2-q*2.26),a+(y-a)*q,z],[x-u*(2.75-q*2.26),c+(y-c)*(q+.2),z],.136,terra)
      }
     }
     b.box(x,y,z,9,.53,2,steel);solid(x,z,2.47,h-1,y+.47)
     if(snow)for(const side of [-1,1]){
      const px=x+side*3.2,m=footing(side)
      b.beam([px,m,z],[px,m+1.739,z],.938,slate,7,.713)
      solid(px,z,.83,m,y*.09+m*.91)
      b.beam([x+side*3,y,z-.56],[x+side*3,y,z+.56],.398,terra,9)
     }
     if(before){
      for(let dx of [-3,3]){
       let a=[before[0]+dx,before[1],before[2]]
       for(let j=1;j<=8;j++){
        const u=j/8,p=[before[0]+dx+(x-before[0])*u,before[1]+(y-before[1])*u-2*sin(u*PI),before[2]+(z-before[2])*u]
        b.beam(a,p,.1,black,4);a=p
        if(j===5&&dx*s===3&&i%2){
         b.beam(p,[p[0],p[1]-2,p[2]],.091,black,4)
         b.box(p[0],p[1]-2.81,p[2],2.01,1.75,2.13,snow?terra:wood)
         b.box(p[0],p[1]-1.97,p[2],2.25,.23,2.36,snow?ivory:slate)
        }
       }
      }
     }
     before=[x,y,z]
    }
   }
  }
  if(id===14){
   // The gate now follows the real wicket and the sloping boardwalk.
   for(let j=0;j<17;j++)flowers(-116+5.1*j,-43-5*sin(j*.29),5,4,45,[0xffedd0,0xc1aee0,0xa8abd5])
  }
  if(id===15){
   const x=-49,z=12,y=H(x,z)
   // The ribs now flank actual openings and a stair in west52-tower.
   for(let i=0;i<150;i++){
    const a=R()*tau,r=19+R()*63,u=x+r*sin(a),v=z+r*cos(a)
    if(hypot(u,v)<28||abs(v-12)<5&&u>x)continue
    const h=H(u,v)
    const width=1.8+R()*1.15
    if(h>waterY(X+u,Z+v)&&r>34&&i%3===1)grove.push(['Hedge',u,h-.19,v,width,.91,width*.84,0x425633,a])
   }
   for(let i=0;i<46;i++){
    let u=-113+R()*47,v=-74+R()*177
    if(hypot(u+49,v-12)<38)continue
    const tip=11+R()*27
    if(i%2===0)pine(u,v,tip)
   }
   for(let i=0;i<35;i++){const u=-60+R()*95,v=-26+R()*62;if(hypot(u+49,v-12)>23&&abs(v-12)>6)flowers(u,v,8,4,41,[ivory,0xa5b9fa,0xdfb950])}
  }
  if(id===18){
   // The curved lakeside palisade has two working road gates in valleys41.
   for(let i=0;i<4;i++){
    const [x,z]=kilns[i],h=H(x,z)
    b.beam([x,h-3,z],[x,h+6,z],7.2,0x4c4036,12,5.31)
    b.ell(x,h+5,z,5.4,3,5.39,0x342e27,12,6)
    b.box(x+5.91,h+2,z,1.73,4.5,4.4,0x1c1d21)
    // The opening is lit by the individual furnace bed and hot air below.
    solid(x,z,7.11,h-2,h+7)
   }
   for(let i=0;i<7;i++)gable(-94,H(-94,21*i-65),21*i-65,17,7+R()*6,12,PI/2,0x463e3d,0x985039)
  }
  if(id===11){
   // Break the seaward rail at the lookout, at the trail's return to
   // the castle and in front of the lens room. No bars across the path.
   const joins=[[-78,-52],[-26,-16],[18,44],[76,102]]
   for(const [start,end] of joins){
    let prev
    for(let x=start;x<=end;x+=2.16){
     const z=33+7*sin(x*.051),h=H(x,z)
     b.beam([x,h-.51,z],[x,h+1.16,z],.127,0x856243,7)
     if(prev)b.beam(prev,[x,h+.91,z],.069,ivory,5)
     prev=[x,h+.91,z]
    }
   }
   // The pasture now follows the slope and stays off the stone landing in meadow77.
  }
  if([3,5,6,8,12,17,19,22].includes(id)){
   const palette={3:[0xcccee9,ivory,0x7495dd],5:[0xe8847e,0xf8b162,ivory],6:[0xffce4a,ivory,0xff9377],8:[0xdfbc4a,0xf5edbc],12:[0xfad847,0xffe0bd],17:[ivory,0xcfad5a],19:[0xc65060,ivory],22:[0x8eade2,0xcce1ee]}[id]
   for(let i=0;i<67;i++){
    let a=i*2.4,x=(26+R()*74)*cos(a),z=(26+R()*69)*sin(a)
    if(id===0||id===6&&hypot(x,z)<54||id===5&&x<42||id===19&&abs(x)<33||id===3&&abs(x)<52||id===17&&z>0||id===22&&abs(z)<40||id===8&&z<23)continue
    if(collision(x+X,H(x,z),z+Z,2,.85))continue
    flowers(x,z,6.4,3.8,42,palette,.75)
   }
  }
  const rustle=plantation(g,grove)
  talus(g,crags,stone)
  const parts=[b.attach(g,mat,'建築木作',true),d.attach(g,id===2||id===10||id===13?strata52(noise,id!==13):stone,'岸石',true),t.attach(g,leaves,'植物',false),spark.attach(g,lamp,'燈')].filter(Boolean)
  all.push(p=>{const gap=hypot(p.x-X,p.z-Z);g.visible=gap<1280;if(g.visible)rustle(gap)
   if(g.visible)for(const mesh of parts)mesh.visible=mesh.name!=='植物'||gap<(id===0?480:740)})
 }
 if(!touch)for(const id of pending)build(id)
 return p=>{
  if(touch)for(const id of pending){
   const [,x,z]=pins[id]
   if(hypot(p.x-x,p.z-z)>1420)continue
   build(id);pending.delete(id);soil.tex.needsUpdate=true
  }
  for(const fn of all)fn(p)
 }
}
