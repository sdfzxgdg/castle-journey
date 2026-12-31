// Wind-swept umbrella pines on the upper benches, dark cypress on the
// protected side and a small number of flowering runs over eroded lips.
// Positions are in local metres, with y taken from the actual rock mesh.
import {sin,cos,tau} from '../sculpt.mjs.js'

export function parasolPine(o,r,x,y,z,h,angle=0,narrow=false,ground=false){
 const b=o.leaf,S=sin(angle),C=cos(angle),d=narrow?.036:.21
 const p=(t,u=0,v=0)=>[x+h*((u+t*t*d)*C-S*v),y+t*h,z+h*((u+t*t*d)*S+C*v)]
 const bark=0x624b35
 b.beam(p(-.133),p(.3,-.019),h*.038,bark,6,h*.027,false)
 b.beam(p(.3,-.019),p(.49,.015),h*.028,0x614129,6,h*.024,false)
 if(ground)o.solid(x,z,.029*h,y-.37,y+.48*h)
 if(narrow){
  for(let j=0;j<5;j++){
   const w=h*(.099+.01*r()-.014*j)
   o.plants.push(['Hedge',...p(.34+.142*j),w,h*(.215-.017*j),w,j<2?0x183a2d:j<4?0x284831:0x445a2b,angle+j])
  }
  return
 }
 const top=p(.85,.01)
 b.beam(p(.49,.015),top,h*.024,0x67472e,6,h*.008,false)
 const cols=[0x293f29,0x364e2a,0x49662c,0x365c32,0x566730]
 for(let j=0;j<7;j++){
  const a=tau*j/7,A=cos(a)*(.23+.21*r()),B=sin(a)*(.21+.18*r())
  const w=h*(.176+.122*r()),t=.797+.109*r()-.06*sin(a*2.19)
  const elbow=p(.61+j*.018,A*.65,B*.71),arm=p(t,A,B)
  b.beam(p(.49,.015),elbow,h*.014,0x573622,5,h*.009,false)
  b.beam(elbow,arm,h*.009,0x674329,5,h*.003,false)
  o.plants.push(['Hedge',...arm,w*1.4,w*(.41+.19*r()),w*.97,cols[j%5],angle+a,-.061,.071])
 }
 o.plants.push(['Hedge',...p(.92),.407*h,.111*h,.342*h,0x455d29,angle])
}

export function trailing(o,r,x,y,z,u,v,size,blossom=false){
 const cap=size*(.91+.22*r()),turn=Math.atan2(v,u)
 const olive=[0x577328,0x365028,0x889437,0x59722d]
 const bloom=[0xc63766,0xf48991,0xdd4d79]
 const node=(i,d,w,c,type='Hedge')=>o.plants.push([type,x+u*d-v*i,y,z+v*d+u*i,w,w*.61,w*1.26,c,turn+i])
 for(let j=-1;j<=1;j++)node(cap*.74*j,cap*(.083+.2*r()),cap*(.64+.37*r()),olive[(4+j)%4])
 if(blossom){
  node(.7*size,-.22*size,.65*size,bloom[0],'Blossom')
  node(-.48*size,-.38*size,.82*size,bloom[2],'Blossom')
 }
 const len=1+Math.floor(3*r())
 for(let i=0;i<len;i++){
  const n=3+Math.floor(r()*6),D=cap*(.28+r()*.74),L=cap*(r()-.5)*2.7
  let q=[x-v*L,y,z+u*L]
  for(let j=1;j<=n;j++){
   const f=j/n,k=L+cap*.31*sin(j*.91+i),a=D*(.62+.21*sin(j*.61))
   const w=cap*(.61-.376*f)
   const p=[x-u*a-v*k,y-j*.411*cap,z-v*a+u*k]
   o.leaf.beam(q,p,.029*cap,0x53522d,4,.017*cap,false)
   const flower=blossom&&r()>.62&&j<n
   o.plants.push([flower?'Blossom':'Ivy',...p,w*.87,w*1.23,w,flower?bloom[(i+j)%3]:olive[(i+j)%4],j])
   q=p
  }
 }
}

// Fractures through a leaning slab. Five to eight sides and a chipped
// top, without the radial silhouette of a scaled rock or a pile of balls.
export function splitSlab(b,r,x,y,z,w,h,d,angle,c=0xe5d1b0,bed=y){
 const U=cos(angle),V=sin(angle),lean=.59*(r()-.5),tilt=.37*(r()-.5)
 const ring=[[-1,-.47],[-.57,-1],[.63,-.83],[1,-.39],[.79,.65],[.11,.93],[-.88,.77]]
 const lower=[],upper=[],top=[]
 const pt=(u,t,v,k)=>b.pt(x+U*u*w-V*v*d,y+t*h,z+V*u*w+U*v*d,c,k)
 for(let [u,v] of ring){
  const E=.87+.21*r(),T=.55+.31*r(),Y=.79+.17*r()+lean*u+tilt*v
  lower.push(pt(u*1.09,Math.min(-.58,(bed-y)/h),v,.37+.16*r()))
  upper.push(pt(u*E,.51*Y,v*E,.68+.25*r()))
  top.push(pt(u*T+.16,Y,v*T,.94+.16*r()))
 }
 b.band(upper,lower);b.band(top,upper)
 for(let j=2;j<top.length;j++)b.idx.push(top[0],top[j-1],top[j])
}

export function tideGarden(o){
 const {near,stone,y}=o
 const r=o.r
 // Four separate banks. The living ground reaches over the rock ribs
 // without burying the tarpaulin or the workshop's footpath.
 for(const [x,z,H,a,n] of [[-86,-9,18,1.3],[-94,-6,21,.58],[-79,-4,14,1.1],
    [-119,-25,10,2.4,1],[-114,-24,13,1.81,1],[-102,-27,16,.1],
    [105,-12,17,2.64],[115,-15,12,3.34,1],[111,-9,22,2.8,1],[122,-29,14,2.98],
    [67,1,13,3.49],[62,4,11,2.91,1]]){
  parasolPine(o,r,x,y(x,z),z,H,a,n,true)
  o.mark(x,z,H*.39,H*.33,.55)
 }
 const gravel=[0x99826a,0x706154,0xe9cfac,0xa29982,0xdabc95,0x88684f]
 // Warm shelly grit in broken swash lines and fine shingle washed
 // together with reddish wrack. Kept out of the clear slip between rails.
 for(let i=0;i<47;i++){
  const X=-133+r()*254
  if(X>61&&X<91)continue
  let Z=-75
  while(Z<0&&y(X,Z)<1.11)Z+=.75
  if(Z>=0||y(X,Z)>2.8)continue
  const w=1.65+r()*5.9
  for(let j=0;j<12;j++){
   const x=X+w*(r()-.5),z=Z+(r()-.5)*1.63,h=y(x,z),a=(r()-.5)*1.1
   if(h<.17||h>2.6)continue
   const k=.019+.132*r()**2
   if(j%4===0){
    let p=[x,h+.031,z]
    for(let l=1;l<=4;l++){
     const u=x+k*l,v=z+.49*k*sin(l*2)+k*l*a,q=[u,y(u,v)+.036,v]
     near.beam(p,q,k*.25,l%3?0x65522a:0x524121,4,k*.19,false)
     p=q
    }
   }else if(j%3===0){
    splitSlab(near,r,x,h-.023,z,k*1.44,k+.009,k,a,gravel[j%6])
   }else near.ell(x,h+.018,z,k*1.83,k*.61,k,gravel[(i+j)%6],5,3,a,.17)
  }
 }
 for(const [X,Z,W,t] of [[-134,-47,22,.23],[-109,-9,21,.55],[-84,-5,15,.68],
    [-63,8,18,-.23],[-42,18,16,-.32],[-15,21,8,-.02],[41,20,14,.13],
    [73,9,14,.34],[106,-4,14,-.31],[119,-22,11,-.73],[135,-35,16,-.73]]){
  for(let j=0;j<27;j++){
   const a=r()-.5,x=X+W*2*a,z=Z+W*(.72*t*a+.58*(r()-.5)),h=y(x,z)
   if(h>14||h< -1.7||(x>72&&x<96&&z<0)||(x> -69&&x< -45&&z<1))continue
   const w=.22+2.56*r()**3
   const c=gravel[Math.floor(r()*gravel.length)],k=w*(.38+.47*r())
   const turn=t+.82*(r()-.5)
   splitSlab(stone,r,x,h-.081*w,z,w*1.28,k,w*.79,turn,c)
   if(w>.68){
    o.solid(x,z,w*.71,h-.4,h+.87*k)
    o.lot(x,z,w*2.23,w*1.04,h-.36,h+.62*k,turn)
   }
   if(h<1.45||j%4)continue
   const s=.68+1.67*r()
   o.plants.push(['Hedge',x,h,z,1.67*s,.68*s,s,j%8?0x637631:0x59713e,t])
   if(j%8===0)o.plants.push(['Blossom',x-.45*s,h+.28*s,z-.46*s,s,s*.72,s,iColor(j),-t])
  }
 }
 function iColor(j){return j%3?0xe17988:0xa07bad}
}
