// A living bracket, its curled fruiting cups and their bleached fossil form.
// Coordinates are local to the existing stem, not to an arbitrary ground grid.
import * as T from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
import {tau} from '../sculpt.mjs.js'
const {sin,cos,hypot}=Math

// The green leaf material used for the orchard also turned old fungi yellow.
// Work in metres. Broad blooms survive at altitude; close growth lines
// follow the side of the stem, then disappear below a pixel.
export function cuticle100(noise){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>'wind-cuticle-100'
 m.onBeforeCompile=s=>{
  s.uniforms.sporeGrain={value:noise}
  s.vertexShader='varying vec3 fruitPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfruitPos=position;')
  s.fragmentShader='uniform sampler2D sporeGrain; varying vec3 fruitPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 cuticle=fruitPos.xz+fruitPos.y*vec2(.28,.57);
   float mottled=texture2D(sporeGrain,cuticle*.0063).r;
   float stria=dot(fruitPos.xz,vec2(.63,.76))+.37*fruitPos.y;
   float fluting=texture2D(sporeGrain,vec2(stria*.037,fruitPos.y*.0041)+mottled*.049).r;
   float freckles=texture2D(sporeGrain,cuticle*.127).r;
   float peel=sin(fruitPos.y*5.7+5.6*fluting+mottled*4.7+freckles*.94);
   float ridge=smoothstep(.76,.98,peel)*(1.-smoothstep(.028,.30,fwidth(fruitPos.y)));
   diffuseColor.rgb*=.59+.39*mottled+.34*fluting+.14*freckles+.14*ridge;
   diffuseColor.rgb+=vec3(.059,.089,.068)*smoothstep(.67,.86,.57*fluting+.43*freckles);
  `)
 }
 return m
}

// Consecutive rings double back under the lip. A taper into the parent
// branch both anchors each fan and separates the tiers in silhouette.
export function bracket100(b,p,angle,W,age=0){
 const n=age<.35?9:12,c=cos(angle),s=sin(angle),warm=age<.35
 const lip=warm?0xd1b779:0xc7ddbd,skin=warm?0x357272:age<.8?0x498887:0x80a99d
 const gill=warm?0x5c535e:0x3c6868
 let prev,first
 for(const [len,w,h,col,tint] of [[0,.113,-.13,gill,.52],[.39,.296,-.151,gill,.67],
 [.887,.518,-.078,skin,.98],[1,.549,.033,lip,1],[.941,.529,.083,skin,1.12],
 [.66,.494,.026,skin,.91],[.45,.39,.16,lip,.86],[.01,.049,.07,gill,.6]]){
  const arr=[]
  for(let k=0;k<=n;k++){
   const u=2*k/n-1,a=angle+2.9*u
   const groove=sin(4.7*a+.37*p[0])*.051+cos(2.7*a)*.031
   const v=len*(1-.453*u*u+groove),r=w*u*(1+.11*sin(a))
   arr.push(b.pt(p[0]+W*(v*c-r*s),p[1]+W*(h+(groove+.113*u+.11*u*u)*len),p[2]+W*(v*s+r*c),col,tint*(k%2?.87:1.08)))
  }
  if(prev)b.band(arr,prev,false)
  if(!prev)first=arr
  else if(prev!==first)for(const k of [0,n])b.idx.push(arr[k],prev[k],first[k])
  prev=arr
 }
}

// Soft upright fruit, rolled rim, fluted inner lining and a pollen boss.
// Lower two rings have solid overlap with the terrain even on a sloping bank.
export function cup100(b,x,z,h,a,phase=0,near=false){
 const y=height(x,z),n=near?24:7
 const u=x+.17*h*cos(a),v=z+.17*h*sin(a)
 const living=phase===0,lip=living?0xf1bc72:phase===1?0xf5d69a:0xcceddc
 const body=living?0x236775:phase===1?0x397b85:0x5e9e98
 // Keep the rim and underside of each mature cup on the same folds.
 // Lamellae terminate at the stem and darken inside the overhang.
 const point=(A,t,w)=>{
  const fold=.081*sin(4*A+a)+.043*cos(7*A),R=w*h*(1+fold)
  const X=x+(u-x)*t+R*cos(A),Z=z+(v-z)*t+R*sin(A)*.87
  const Y=t<0?height(X,Z)-.06*h:y+h*(t+(.138*sin(A+a)+fold)*w*1.57)
  return [X,Y,Z]
 }
 let prev
 for(const [t,w,c,f] of [[-.15,.203,0x254447,.49],[.3,.09,body,.7],[.56,.13,body,.82],[.77,.341,body,1],
 [.891,.383,lip,1],[.925,.322,lip,1.08],[.78,.237,0x785159,.93],[.699,.046,0x643b48,.62]]){
  const ring=[]
  for(let k=0;k<n;k++){
   const A=tau*k/n
   ring.push(b.pt(...point(A,t,w),c,f*(.92+.136*cos(3*A+a)+(k%2?.046:-.05))))
  }
  if(prev)b.band(prev,ring)
  prev=ring
 }
 if(near)for(let j=0;j<n;j++){
  const A=tau*j/n
  const rib=[point(A,.48,.103),point(A,.636,.212),point(A,.782,.332)]
  const lip=[point(A,.474,.119),point(A,.602,.237),point(A,.763,.341)]
  for(let k=0;k<2;k++)b.quad(rib[k],lip[k],lip[k+1],rib[k+1],j%2?0x6daaad:0x88bbb3,k?.91:.64)
  const lower=point(A,.77,.341),upper=point(A,.891,.383)
  b.beam(lower,upper,.005*h,phase===2?0xc2f4df:0xc89c60,4,.009*h,false)
 }
 b.ell(u,y+h*.864,v,h*.096,h*.178,h*.093,phase===2?0xffd481:0xf8ae52,near?9:6,near?6:3,a,.039)
 if(near)for(let j=0;j<6;j++){
  const A=a+j*tau/6,c=cos(A),s=sin(A),H=h*(.896+.04*cos(A*3))
  const tip=[u+.175*h*c,y+H,v+.141*h*s]
  b.beam([u+.12*h*c,y+.697*h,v+.106*h*s],tip,.011*h,0xbba385,4,.007*h,false)
  b.ell(...tip,.027*h,.051*h,.029*h,0xf4d89e,6,3,A)
 }
 return [u,y+1.041*h,v]
}

// Replace identical round caps on straight poles. One ripe cup with
// younger curved shoots, leaving the underlying distribution intact.
export function flush100(roots,light,x,y,z,u,v,h,j,col){
 const a=Math.atan2(v-z,u-x),q=hypot(u-x,v-z)
 if(j===0){
  cup100(roots,x,z,h*.84,a,2)
  return
 }
 const high=h*(.42+j*.186),up=[u,y+high,v]
 const knot=[x+.29*q*cos(a-.26),y+high*.62,z+.29*q*sin(a-.26)]
 const radial=h*.054
 roots.beam([x,y-.16,z],knot,radial*1.52,0x315d5d,5,radial,false)
 roots.beam(knot,up,radial,0x679c8f,5,radial*.67,false)
 const n=5
 let last
 for(const [R,H,C] of [[.015,-.126,0x38675d],[.105,-.035,0x4c9892],[.083,.036,0x92bba1],[.019,.093,0xe4dcb2]]){
  const ring=[]
  for(let k=0;k<n;k++){
   const A=tau*k/n
   ring.push(roots.pt(u+h*(R*cos(A)+H*cos(a)*.32),up[1]+h*H,v+h*(R*sin(A)+H*sin(a)*.32),C,k%2?.76:1))
  }
  if(last)roots.band(last,ring)
  last=ring
 }
 light.ell(u+h*.028*cos(a),up[1]+h*.093,v+h*.028*sin(a),h*.035,h*.056,h*.033,col,5,2,a)
}
