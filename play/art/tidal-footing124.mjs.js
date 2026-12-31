// East bank cottages. All stones are laid back into the surveyed retaining
// wall, and the grille and planted trays stay inside the existing sill depth.
import {shade,sin,cos} from '../sculpt.mjs.js'
export function tidalFooting(b,face,pad,w,ground){
 const R=w/2+.155
 const stone=[0x887967,0x756e62,0x8a826f,0x72685c,0x877465]
 const terrain=x=>{const [u,,v]=face(x,0,.22);return ground(u,v)}
 const foot=Math.min(...Array.from({length:Math.ceil(w)+1},(_,i)=>terrain(-R+2*R*i/Math.ceil(w))))-.35
 for(let row=0,top=.405;top>foot;row++,top-=.338){
  const bottom=top-.324
  let n=0
  for(let x=-R;x<R-.001;){
   const end=Math.min(R,x+(n===0&&row%2?.442:.814+.105*sin(n*12+row*21)))
   const j=n++*13+row*7,mid=(x+end)*.5,base=Math.min(terrain(x),terrain(mid),terrain(end))
   if(top>base-.03&&end-x>.058){
    const d=.225+.016*cos(j),rock=stone[j%stone.length]
    const rim=(a,l,t)=>[face(x+a,bottom+l,t),face(end-a,bottom+l,t),face(end-a,top-l,t),face(x+a,top-l,t)]
    const back=rim(.006,0,.173),lip=rim(.012,.002,d-.018),front=rim(.026,.017,d)
    b.quad(...front,rock,Math.min(1.02,.65+.45*(top-base))*(row===0?.78:1))
    for(let k=0;k<4;k++){
     const i=(k+1)%4
     b.quad(back[k],back[i],lip[i],lip[k],rock,.54)
     b.quad(lip[k],lip[i],front[i],front[k],rock,[.57,.91,1.26,.75][k])
    }
   }
   x=end
  }
 }
 pad(0,.406,.18,w+.34,.082,.164,0xa49a84)
}
export function saltBox(b,face,pad,x,y){
 // Sloped terracotta trough, two wrought hooks, stems and nodding heads.
 const p=(u,h,d)=>face(x+u,y-1.22+h,d)
 for(const s of [-1,1]){
  b.beam(p(s*.48,-.195,.13),p(s*.48,-.023,.373),.024,0x314439,5)
  b.beam(p(s*.48,-.023,.373),p(s*.48,.067,.387),.021,0x314439,5)
 }
 pad(x,y-1.29,.227,1.29,.184,.26,0x814635)
 pad(x,y-1.182,.236,1.36,.068,.31,0xb76d45)
 pad(x,y-1.139,.238,1.255,.027,.251,0x432d25)
 for(let i=0;i<10;i++){
  const u=(i-4.5)*.12,t=i*2.41+x,h=.166+.068*sin(t),d=.28+.064*cos(t)
  const tip=p(u,h,d)
  b.beam(p(u,.084,.27),tip,.013,0x545d2c,4,.009,false)
  for(const s of [-1,1]){
   const end=p(u+s*.126,h-.039+.074*cos(t*s+1),d+.142)
   b.quad(tip,p(u+s*.12,h+.024,d+.04),end,p(u+s*.02,h+.024,d+.114),s>0?0x61954d:0x49703b)
  }
  if(i%3===0)continue
  const flower=p(u,h+.07,d+.081)
  b.beam(tip,flower,.008,0x47703b,4,.007,false)
  b.ell(...flower,.067,.061,.058,i%2?0xffb796:0xffebe2,6,3,t,.17)
 }
}
export function seaBalcony(b,face,pad,u){
 for(const s of [-1,1]){
  const x=u+.716*s
  pad(x,-.052,.287,.182,.118,.38,0xb0a492)
  b.beam(face(x,-.44,.205),face(x,-.092,.419),.086,0x514939,5,.063)
  pad(x,-.335,.213,.161,.323,.097,0x595446)
  for(let i=0;i<3;i++)pad(u+s*(.223*(1+i)),.683,.478,.066,.067,.046,shade(0xb68b50,1+i*.1))
 }
 pad(u,1.048,.448,2.039,.041,.117,0xa67345)
}
