// Seaward ashlar, dressed coping, cast rail stanchions and planted bays.
// Build in metres along the real strand, then keep one pair of meshes per bay.
import {quays,edgeProfile,quayHeight} from './harbour-edge.mjs.js'
import {batch,shade,random} from '../sculpt.mjs.js'
import {block,parcel} from '../atlas.mjs.js'
import {plantation} from './canopy.mjs.js'
const {min,max,floor,cos,sin,hypot,atan2,PI}=Math
const X=5140,Z=4510,iron=0x344346,brass=0xbe8843,limestone=0xdfc7ac
const tau=2*PI
export function seafront(T,parent,{face,start},clock){
 const rows=[]
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const glass=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffad52})
 const rand=random(482227)
 for(const bank of quays){
  const pier=batch(),lantern=batch(),plants=[]
  const last=bank.length-1
  const point=(k,d=.31,h=0)=>{
   const i=max(0,min(last-1,floor(k))),s=min(1,max(0,k-i))
   const a=bank[i],b=bank[i+1],x=a.x+s,z=a.z+s*(b.z-a.z)-d
   const y=quayHeight(x+X,z+Z)
   return [x,(y??a.y[0])+h,z]
  }
  const at=(a,u,v,w)=>[a[0]+u,a[1]+v,a[2]+w]
  for(let i=0;i<last;i++){
   const a=bank[i],b=bank[i+1],len=b.length-a.length,angle=atan2(b.z-a.z,b.x-a.x)
   const c=cos(angle),s=sin(angle)
   start(a.x,a.z)
   const g=(row,k)=>[row.x,row.y[k],row.z-edgeProfile[k]]
   for(let j=0;j<edgeProfile.length-1;j++){
    face([g(a,j),g(b,j),g(b,j+1),g(a,j+1)],j===0||j===8?0xc7b7a6:0xbcb09a,5,1,edgeProfile[j+1]-edgeProfile[j],.089*bank.length)
   }
   face([[a.x,-2.42,a.z],[b.x,-2.42,b.z],g(b,0),g(a,0)],i%13?0x887869:0x9b8874,4,2.12,0,.14*i,-(2.42+a.y[0])*2.54)
   const y=.5*(a.y[0]+b.y[0])
   if(i<1||i>=last-1)continue
   const locate=(n,v,d)=>[a.x+n,v,a.z+n*(b.z-a.z)-d]
   const ring=(h,u,v,col)=>{
    const l=(t,p,q)=>locate(t,a.y[0]+(b.y[0]-a.y[0])*t+p,q)
    pier.quad(l(.004,h,u),l(.996,h,u),l(.996,h,v),l(.004,h,v),col)
    pier.quad(l(.004,h-.251,u),l(.996,h-.251,u),l(.996,h,u),l(.004,h,u),shade(col,.77))
    pier.quad(l(.996,h-.251,v),l(.004,h-.251,v),l(.004,h,v),l(.996,h,v),shade(col,.84))
   }
   ring(.127,-.096,.497,i%3?0xcdbdaa:limestone)
   if(i%5===1){
    const xx=a.x+.5,zz=a.z+.5*(b.z-a.z)
    pier.box(xx,y-.949,zz,.583,2.487,.514,0x766250,-angle)
    pier.box(xx,y-.325,zz,.763,.236,.74,0xa49983,-angle)
   }
   // One continuous handrail contact also closes the sea side to a
   // vehicle. The ends are level ramps, open to pedestrians on land.
   parcel(X+a.x+.5,Z+a.z+.5*(b.z-a.z)-.19,len+.08,.344,-2.45,y+1.04,angle)
   if(i<3||i>last-4)continue
   if(i%2)continue
   const post=point(i,.212)
   pier.beam(post,at(post,0,.998,0),.063,iron,7,.046)
   pier.beam(at(post,0,.094,0),at(post,0,.238,0),.108,iron,7,.086)
   pier.ell(post[0],post[1]+1.032,post[2],.088,.077,.088,0x968566,7,4)
   if(i<last-5)for(const rise of [.549,.921]){
    const bend=t=>point(i+2*t,.212,rise-(rise>.8?.011:.134)*sin(PI*t))
    for(let j=0;j<4;j++)pier.beam(bend(j/4),bend((j+1)/4),rise>.8?.035:.019,iron,5)
   }
   if(i%18===8){
    const base=point(i,.433)
    const step=(h,r,R,t,ch)=>pier.beam(at(base,0,h,0),at(base,0,t,0),r,ch,9,R)
    step(.015,.224,.176,.193,iron);step(.186,.158,.115,.844,0x3d4b47)
    step(.781,.098,.055,3.35,iron);step(2.79,.133,.076,2.91,brass)
    step(3.116,.126,.21,3.31,iron);step(3.778,.332,.033,4.028,iron)
    step(3.724,.29,.331,3.79,brass);step(4,.039,.041,4.151,iron)
    lantern.beam(at(base,0,3.294,0),at(base,0,3.759,0),.16,0xffe6bb,6,.253)
    for(let j=0;j<6;j++){
     const v=n=>at(base,n*cos(j*tau/6),n>.2?3.771:3.281,n*sin(j*tau/6))
     pier.beam(v(.179),v(.258),.018,iron,4)
    }
    block(X+base[0],Z+base[2],.205,base[1]-.125,base[1]+4.15)
   }
   if(i%12===6&&i>9&&i<last-9){
    const [x,Y,z]=point(i,.97),dir=-angle
    const offset=(u,y,v)=>[x+c*u-s*v,Y+y,z+s*u+c*v]
    if(i%24===6){
     for(let j=0;j<4;j++){
      pier.box(...offset(0,.461,.074*j-.11),1.97,.068,.066,j%2?0x9f5d34:0x874e2d,dir)
      if(j!==3)pier.box(...offset(0,.638+j*.124,.189),1.95,.104,.063,0xa96e48,dir)
     }
     for(const m of [-1,1]){
      pier.beam(offset(.76*m,.444,-.146),offset(.76*m,.426,.214),.041,iron,6)
      pier.beam(offset(.76*m,-.054,.054),offset(.76*m,.95,.212),.042,iron,6)
      pier.beam(offset(.76*m,-.059,-.146),offset(.76*m,.436,-.096),.041,iron,5)
     }
     parcel(X+x,Z+z,2.01,.486,Y-.34,Y+.956,angle)
    }else{
     pier.box(x,Y+.172,z,2.71,.545,.7,0x936e52,dir)
     pier.box(x,Y+.437,z,2.82,.101,.75,0xd69164,dir)
     pier.box(x,Y+.498,z,2.66,.028,.574,0x584638,dir)
     parcel(X+x,Z+z,2.86,.764,Y-.272,Y+.899,angle)
     for(let k=0;k<13;k++){
      const [u,h,v]=offset(-1.136+.19*k,.405,.244*(rand()-.5))
      const m=.361+.223*rand()
      plants.push([k%3?'Hedge':'Blossom',u,h,v,m*.875,m,m*.724,k%3===1?0x68823e:k%2?0xe57265:0xc85636,rand()*tau])
     }
    }
   }
  }
  const tree=plantation(parent,plants)
  const trim=pier.attach(parent,mat,'濱海長堤・護欄與望海座椅',true)
  const panes=lantern.attach(parent,glass,'濱海長堤・玻璃街燈')
  trim.layers.enable(5)
  const mid=bank[floor(bank.length/2)]
  rows.push({x:mid.x,z:mid.z,tree,trim,panes})
 }
 return (x,y,z,fine)=>{
  glass.emissiveIntensity=.057+1.793*clock.value.x
  for(const q of rows){
   const d=max(0,hypot(x-q.x,z-q.z,y-5)-78)
   q.trim.visible=d<(fine?884:474)
   q.trim.castShadow=d<(fine?112:71)
   q.panes.visible=d<(fine?941:636)
   q.tree(d,fine)
  }
 }
}
