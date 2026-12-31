import * as T from '../vendor/three.module.min.js'
import {height,waterY,data} from '../atlas.mjs.js'
import {wells,shell} from '../dune/basin.mjs.js'
import {rainGrid120} from './rain-grid120.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {abs,max,min,exp,hypot}=Math
const smooth=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
const surface=(x,z)=>max(height(x,z),waterY(x,z))
function relief(){
 // Height in 1/32 m steps. The exterior of the rock above the underground
 // forest occludes sunlight except at the four skylights.
 const bytes=new Uint8Array(1401*976*4)
 for(let j=0;j<976;j++)for(let i=0;i<1401;i++){
  const x=i*8,z=j*8,k=j*1401+i
  let y=max(0,data[k]*.1)
  if(x>=8120&&x<=8400&&z>=4040&&z<=4320)y=max(0,height(x,z))
  if(x>=3824&&x<=4096&&abs(z-1176)<88&&!wells.some(([a,b,r])=>hypot(x-a,z-b)<r))y=shell(x,z)
  const h=min(65535,Math.round(y*32))
  bytes[4*k]=h>>8;bytes[4*k+1]=h&255
  bytes[4*k+2]=Math.round(255*(1-smooth(0,15,y)))
  bytes[4*k+3]=255
 }
 const map=new T.DataTexture(bytes,1401,976)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
// Estimate incident skylight and upward diffuse radiance. Survey ground
// around the player periodically rather than tracing from every fragment.
export function valleyLight(scene,sun,fill){
 const blue=new T.Color(0x5cdbed),leaf=new T.Color(0xa5c065),sand=new T.Color(0xffbf74)
 const ice=new T.Color(0xcddcfb),stone=new T.Color(0xc7855c),damp=new T.Color(0x6d9789)
 const mineral=new T.Color(0x8ddbdd),porcelain=new T.Color(0x86aeb3)
 const amber=new T.Color(0xffcd86),sky=new T.Color(0xb7d2ff),bounce=new T.Color()
 const field=new T.DataTexture(new Uint8Array(177*123),177,123,T.RedFormat)
 field.magFilter=field.minFilter=T.LinearFilter;field.unpackAlignment=1
 const ctx=scene.userData.valley87={field,relief:relief(),sun,gain:0,zone:new T.Vector4(),air:new T.Vector4(),tour:0}
 const advanceRain=rainGrid120(field)
 let x0=-100,z0=-100,ground=0,water=0,bowl=0
 return (eye,tour,wet)=>{
  const {x,y,z}=eye,h=daylight.day*24+daylight.hour
  const gain=ctx.gain=wet?0:1
  if(!gain)return
  advanceRain(h)
  ctx.tour=tour?.override||tour?.rain?+tour.rain:-1
  if(hypot(x0-x,z0-z)>1.3){
   ground=surface(x,z);x0=x;z0=z;bowl=0;water=0
   for(let i=0;i<16;i++){
    const d=i<8?13:51,a=i*2.39996,u=x+Math.sin(a)*d,v=z+Math.cos(a)*d,H=height(u,v),W=waterY(u,v)
    water+=1-smooth(-1,2,H-W)
    bowl+=smooth(.025,1.16,(H-ground)/d)
   }
   water/=16;bowl/=16
  }
  const alt=max(0,y-ground),air=1-smooth(48,350,alt)
  const wood=(1-smooth(443,932,hypot(x-6210,z-2820)))*(1-smooth(236,373,y))*(1-.94*smooth(24,104,alt))
  const arid=(1-smooth(1530,2180,z))*smooth(2460,3250,x)*(1-smooth(5000,5760,x))
  const spores=1-smooth(194,491,hypot(x-4400,z-1220))
  const snow=smooth(283,460,ground)*(1-smooth(1720,3800,z))
  const cave=(1-smooth(63,91,abs(z-1176)))*smooth(3810,3840,x)*(1-smooth(4074,4123,x))*(1-smooth(182,211,y))
  ctx.zone.set(wood,arid,spores,cave)
  ctx.air.set(water,bowl,snow,air)
  const day=daylight.heat,clear=day*(1-daylight.rain*.81),factor=gain*air
  bounce.copy(leaf).lerp(stone,min(1,bowl*2.6)).lerp(sand,arid).lerp(ice,snow).lerp(blue,water).lerp(damp,wood*.68+.25*cave)
  fill.groundColor.lerp(bounce,factor*day*(.42+.31*water))
  fill.color.lerp(sky,.21*factor*clear)
  fill.intensity*=1-factor*clear*(.135+.24*bowl+.07*wood)
  sun.color.lerp(amber,gain*clear*(.115+.28*(1-daylight.sun.y)))
  sun.intensity*=1+gain*clear*(.24+.12*wood+.11*water)
  if(cave>0){
   const shade=cave*smooth(25,70,hypot(x-3900,z-1176))
   fill.color.lerp(mineral,.31*cave)
   fill.groundColor.lerp(porcelain,.42*cave)
   fill.intensity+=cave*(.21+.26*(1-day))
   sun.intensity*=1-.57*shade
   scene.fog.density+=cave*(.0044+.0013*shade)
   scene.fog.color.lerp(porcelain,.86*cave).multiplyScalar(1-.56*(1-day)*cave)
  }
 }
}
