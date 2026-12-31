import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau} from '../sculpt.mjs.js'
const parts=new Map()
function shape(wader){
 if(parts.has(wader))return parts.get(wader)
 const hull=batch(),head=batch(),pair=batch(),soles=[batch(),batch()],wing=batch(),sail=batch()
 const ivory=wader?0xf5f2d9:0xfff8ed,ash=wader?0xd6d9ca:0xb2c1d0,tip=wader?0x63727e:0x34465a,foot=wader?0xa68532:0xdb9c46
 let last
 for(const [z,y,w,h] of [[-.39,.051,.002,.013],[-.31,.032,.047,.052],[-.162,.008,.089,.093],[.015,-.007,.12,.129],[.087,-.006,.119,.116],[.194,.026,.077,.087],[.256,.067,.048,.063],[.29,.079,.021,.028]]){
  const ring=[]
  for(let j=0;j<16;j++){
   const a=tau*j/16
   ring.push(hull.pt(w*cos(a),y+h*sin(a),z,sin(a)>.06&&z<.16?ash:ivory,.89+.13*sin(a)))
  }
  if(last)hull.band(ring,last)
  last=ring
 }
 for(let k=-4;k<=4;k++){
  const x=k*.031
  hull.quad([x*.49,.037,-.15],[x*.42+.039,.037,-.163],[x+.035,.063,-.39+.003*k*k],[x-.006,.066,-.39+.003*k*k],k%3?0xd7dde1:0xb8c7d4)
 }
 const neck=wader?.218:.114
 hull.beam([0,.026,.178],[0,neck,.21],.055,ivory,13,.051)
 head.ell(0,.014,.036,.086,.083,.108,ivory,18,12)
 head.beam([0,.009,.108],[0,.003,wader?.361:.244],.032,0xf0b050,8,wader?.002:.014)
 head.beam([0,-.008,.121],[0,-.01,wader?.352:.23],.017,0xd07839,6,.002)
 for(let s of [-1,1]){
  head.ell(.076*s,.033,.068,.014,.017,.017,0x282329,8,5)
  head.ell(.087*s,.037,.069,.003,.004,.005,0xfff9ed,6,4)
  const h=wader?.24:.092
  for(const legs of [pair,soles[s<0?0:1]]){
  legs.beam([s*.046,0,0],[s*.051,-h,-.051],.008,foot,6,.007)
  legs.beam([s*.051,-h,-.051],[s*.057,-h*1.92,-.012],.008,foot,6,.006)
  for(let j=-1;j<=1;j++)legs.beam([s*.057,-h*1.92,-.012],[s*.057+j*.032,-h*1.924,.051],.005,foot,4,.002)
  }
 }
 // Cambered wing. Separate primary feathers twist around the carpal joint.
 let row
 for(let j=0;j<=11;j++){
  const t=j/11,x=.362*t
  const section=[]
  for(let k=0;k<12;k++){
   const a=tau*k/12
   section.push(wing.pt(x,.026*sin(a)+.036*t+.027*sin(a)**2,.012+.048*t+cos(a)*(.159-.027*t),sin(a)>0?ash:ivory,1-.13*t))
  }
  if(row)wing.band(section,row)
  row=section
  const z=-.082-.042*(1-t)
  wing.quad([x,.031*t,z+.09],[x+.063,.031*t,z+.05],[x+.028,.004,z-.099],[x-.014,.007,z-.102],j%2?ivory:0xd8dddf)
 }
 for(let j=0;j<13;j++){
  const t=j/12,x=.479*(1-t*.81),z=.138-.242*t
  const C=j<6?tip:ash,Y=.031+.073*t
  sail.quad([-.009,.005,z],[.167-.071*t,-Y*.42,z-.034],[x,-Y,z-.226+.046*t],[x*.782,-Y*.84,z-.203],C)
  sail.quad([-.009,.005,z],[x*.782,-Y*.84,z-.203],[x-.053,-Y,z-.28+.048*t],[-.026,-.024,z-.068],j%2?C:ash)
  if(j<4)sail.quad([x-.021,-Y+.001,z-.21],[x,-Y+.001,z-.226],[x-.012,-Y+.002,z-.238],[x-.048,-Y+.003,z-.221],ivory)
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const pack={hull:hull.geometry(),head:head.geometry(),legs:pair.geometry(),left:soles[0].geometry(),right:soles[1].geometry(),wing:wing.geometry(),sail:sail.geometry(),mat,neck}
 parts.set(wader,pack);return pack
}
export function birdFlight(parent,wader=false,grounded=false){
 const o=new T.Group(),spec=shape(wader),wings=[]
 o.name=wader?'沿湖白鷺':'銀背鷗';parent.add(o)
 const part=(p,name,x=0,y=0,z=0)=>{
  const m=new T.Mesh(spec[name],spec.mat)
  p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
 }
 part(o,'hull')
 const head=part(o,'head',0,spec.neck,.21),legs=part(o,grounded?'left':'legs',0,-.079,-.045)
 const mate=grounded?part(o,'right',0,-.079,-.045):legs
 for(const s of [-1,1]){
  const wing=part(o,'wing',s*.064,.047,.021)
  wing.scale.x=s
  const tip=part(wing,'sail',.355,.035,.047)
  wings.push({wing,tip,s})
 }
 const pose=(a,fly,glide,turn=0)=>{
  const power=(1-.91*glide)*fly
  const cycle=sin(a)+.11*sin(2*a)
  for(const {wing,tip,s} of wings){
   wing.rotation.set(-.156*power*cos(a),s*(1-fly)*1.33,s*(fly*.182+.679*cycle*power+.11*turn*s),'YZX')
   tip.rotation.set(.121*power*sin(a-.51),.415*(1-fly),-.146-.423*power*sin(a-.84),'ZXY')
  }
  head.rotation.set(.105*cos(a*.43)+(1-fly)*.236,turn*.35+.081*sin(a*.17),-.063*turn)
  mate.rotation.x=legs.rotation.x=1.357*fly
 }
 return {o,pose,head,legs,mate}
}
