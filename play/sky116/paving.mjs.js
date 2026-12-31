import * as T from '../vendor/three.module.min.js'
import {batch,shade,random,tau} from '../sculpt.mjs.js'
import {ashlar} from '../art/sky-ashlar.mjs.js'
import {links,dist} from './routes.mjs.js'
const {cos,sin,atan2,ceil}=Math
export function paving({group,nodes,edges,level,focus}){
 const b=batch(),glass=batch(),moss=batch(),r=random(665+level)
 const gold=0xcf9f57,bronze=0x3e675e
 const stone=[0,0x72838e,0x6e7574,0x899995,0xb88b66,0xbcaa88,0xb9ab90,0xb3ac8e,0x99978a,0xcebd9b][level]
 for(const [i,[a,j]] of edges.entries()){
  const [x,z]=nodes[a],[u,v]=nodes[j],theta=atan2(u-x,v-z),c=cos(theta),s=sin(theta)
  const L=dist(nodes[a],nodes[j]),count=ceil((L-3.1)/.94),d=(L-3.1)/count
  const pt=(t,w,h)=>[x+s*t+c*w,h,z+c*t-s*w]
  b.box(...pt(L*.5,0,-.265),3.36,.3,L-3,shade(stone,.42),theta)
  for(let k=0;k<count;k++){
   const t=1.55+d*(k+.5)
   const off=(k%2?.25:-.25)
   for(const [w,width] of [[-1+off/2,.93+off],[off,1.05],[1+off/2,.93-off]]){
    b.box(...pt(t,w,-.068+i*.00051),width-.009,.126,d-.009,shade(stone,.75+r()*.23),theta)
   }
   for(const sign of [-1,1]){
    b.box(...pt(t,1.586*sign,-.027),.232,.163,d-.011,shade(stone,.84+r()*.24),theta)
    if(level===2||level===8)b.box(...pt(t,1.411*sign,.003),.036,.012,d-.02,gold,theta)
    else if(r()<.46)for(let l=0;l<7;l++){
     const p=pt(t+r()*.6-.3,sign*(1.43+r()*.21),.033)
     moss.ell(...p,.14,.037+r()*.055,.079,r()<.32?0x7a9a47:0x607241,6,3,r()*tau,.18)
    }
   }
  }
  if(L>7){
   for(const sign of [-1,1]){
    const m=ceil((L-4)/3.1)
    for(let k=0;k<=m;k++){
     const t=2+k*(L-4)/m
     if(level!==2&&level!==9&&k!==0&&k!==m)continue
     b.box(...pt(t,1.6*sign,.22),.225,.52,.265,shade(stone,.77),theta)
     b.box(...pt(t,1.6*sign,.51),.26,.068,.29,bronze,theta)
     if(level===2||level===9){
      b.beam(pt(t,1.6*sign,.5),pt(t,1.6*sign,.79),.054,bronze)
      if(k<m)b.beam(pt(t,1.6*sign,.79),pt(t+(L-4)/m,1.6*sign,.79),.046,bronze)
     }
    }
   }
  }
 }
 for(const [k,[x,z]] of Object.entries(nodes)){
  const gate=links[level+k],special=k===focus
  const ring=(lo,hi,R,col,top=R)=>b.beam([x,lo,z],[x,hi,z],R,col,36,top)
  ring(-.71,-.21,2.04,shade(stone,.62),2.48)
  ring(-.21,.002,2.44,stone)
  if(!special&&!gate)continue
  ring(.002,.008,1.61,bronze)
  ring(.008,.011,1.55,shade(stone,.92))
  const mark=gate?gate.to?0x85ebd5:0xffc17b:0xffdf79
  for(let i=0;i<16;i++){
   const a=tau*i/16
   const point=(t,R)=>[x+sin(t)*R,.019,z+cos(t)*R]
   b.beam(point(a,1.21),point(a+tau/16,1.21),.017,gold)
   if(i%2===0)glass.beam(point(a,.93),point(a,1.33),.011,mark,5,.037)
  }
  if(!gate)continue
  const az=edges.filter(e=>e.includes(k)).map(e=>nodes[e.find(o=>o!==k)]).map(([u,v])=>atan2(u-x,v-z)).sort((a,b)=>a-b)
  let gap=0,yaw=0
  for(let i=0;i<az.length;i++){
   const d=(az[i+1]??az[0]+tau)-az[i]
   if(d>gap){gap=d;yaw=az[i]+d*.5}
  }
  const X=x+sin(yaw)*2.31,Z=z+cos(yaw)*2.31
  const post=(h,l,R,c,top=R)=>b.beam([X,h,Z],[X,l,Z],R,c,8,top)
  post(.01,.25,.24,stone,.2);post(.25,1.13,.117,bronze,.067)
  post(1.13,1.19,.18,gold);post(1.56,1.76,.207,bronze,.03)
  glass.ell(X,1.388,Z,.108,.215,.108,mark)
  for(let i=0;i<4;i++){
   const u=X+.133*cos(i*tau/4),v=Z+.133*sin(i*tau/4)
   b.beam([u,1.14,v],[u,1.58,v],.017,gold)
  }
 }
 const mat=ashlar('flags')
 b.attach(group,mat,'銅嵌環道與石橋')
 moss.attach(group,mat,'石縫苔衣')
 glass.attach(group,new T.MeshBasicMaterial({vertexColors:true}),'升降燈標')
}
