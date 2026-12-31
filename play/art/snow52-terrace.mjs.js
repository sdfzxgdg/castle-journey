// Survey the uphill edge, both front shoes and both end corners before
// setting a house on a bench. The original centre sample left some
// houses buried by a full storey on the plunging sides of the gorge.
import {mine} from '../ore-topology.mjs.js'
import {parcel} from '../atlas.mjs.js'
const {sin,cos,max,min,abs,atan2,hypot,ceil,PI}=Math
const iron=0x393b3b,brass=0xc38b4d,cedar=0x785038,steel=0x54585b,soot=0x393939
const snow=0xc8d0d4,oxide=0x973f2f
function stitch(b,A,B,sign){
 // An inclined ash chute for the steeper stretches; railings and ramps
 // on the near-level portions. These service bays have no player stop.
 const [x,y,z]=A,[X,Y,Z]=B
 const L=hypot(X-x,Z-z),angle=atan2(Z-z,X-x)
 const p=(t,d=0,h=0)=>[x+(X-x)*t-d*sin(angle),y+(Y-y)*t+h,z+(Z-z)*t+d*cos(angle)]
 const steep=abs(Y-y)>.323*L,wide=steep?.889:1.167
 b.quad(p(0,-wide),p(0,wide),p(1,wide),p(1,-wide),steep?steel:cedar)
 for(let k of [-wide,wide]){
  b.beam(p(0,k,-.24),p(1,k,-.24),.207,iron,4)
  b.beam(p(0,k,.938),p(1,k,.938),steep?.134:.074,steep?oxide:brass,4)
  if(steep)b.quad(p(0,k),p(1,k),p(1,k,.931),p(0,k,.931),steel)
 }
 for(let i=0;i<=8;i++){
  const t=i/8
  if(!steep||i%2===0)for(const k of [-wide,wide])b.beam(p(t,k),p(t,k,.99),.074,iron,5)
  if(i===8)continue
  const [u,h,v]=p(t+.0625)
  const dy=abs(Y-y)/16
  parcel(mine.x+u,mine.z+v,L/8+.09,2*wide+.17,h-dy-.37,h+dy+1.02,angle)
  if(steep&&!(i%2))b.beam(p(t,-wide,.89),p(t,wide,.89),.082,iron,4)
 }
}
function footings(b,H,x,z,sign,y,solid){
 const edge=x-sign*7.81,deep=x+sign*6.5
 const L=abs(edge-deep)
 b.box((deep+edge)*.5,y-.54,z,L,.907,16.9,0x635543)
 parcel(mine.x+(deep+edge)*.5,mine.z+z,L,16.9,y-.998,y+.127)
 // Aligned stone abutments stepped at each face, not a suspended pad.
 const U=[edge+sign*.78,x+sign*1.39,deep-sign*.14]
 for(let j=0;j<3;j++){
  const u=U[j],span=3.908
  const base=Array.from({length:5},(_,k)=>H(u,z+(k-2)*span))
  for(let k=0;k<=4;k++){
   const v=z+(k-2)*span,bed=base[k]-1.484
   if(bed>y-.98)continue
   const mid=.5*(bed+y-1)
   b.box(u,mid,v,.799,y-1-bed,1.016,j?0x61574d:steel)
   b.box(u,bed+.973,v,1.461,2.194,1.512,0x4e4c46)
   solid(u,v,.53,bed,y-.837)
   if(k!==4){
    const f=max(base[k],base[k+1])
    if(j>0){
     const h=H(u,v+span*.5)
     const low=min(base[k],base[k+1],h)-1.671
     if(y>low+.88){
      b.box(u,(y-.81+low)*.5,v+span*.5,.824,y-.81-low,span+.021,0x72695a)
      parcel(mine.x+u,mine.z+v+span*.5,.793,span,low,y-.776)
     }
    }else if(f<y-3.416){
     const n=min(5,ceil((y-1-f)/5.529))
     for(let i=0;i<n;i++){
      const h0=f+i*(y-1-f)/n,h1=f+(i+1)*(y-1-f)/n
      b.beam([u,h0,v],[u,h1,v+span],.166,oxide,4)
      b.beam([u,h1,v],[u,h0,v+span],.147,iron,4)
      b.beam([u,h1,v],[u,h1,v+span],.172,iron,4)
     }
    }
   }
   if(j===0&&bed<y-4.214){
    const q=U[1]
    b.beam([u,max(bed+1,y-8.1),v],[q,y-.88,v],.247,iron,5)
   }
  }
 }
 const line=edge-sign*.066
 b.beam([line,y-.25,z-8.467],[line,y-.25,z+8.467],.329,oxide,5)
 for(let i=-3;i<=3;i++)b.beam([line,y-.078,z+i*2.06],[line,y+1.351,z+i*2.06],.078,iron,5)
 b.beam([line,y+1.267,z-6.574],[line,y+1.267,z+6.574],.137,iron,5)
 return line+sign*1.241
}
export function hangingStreet52({b,H,solid,mark,gable,R,pick}){
 for(const side of [-1,1]){
  let previous
  for(let i=0;i<12;i++){
   const z=-104+i*18
   // Cut a notch into the bench at the two existing firs. Keep the
   // mature stems, including the high tree on the lip above the adit.
   const bias=side===1?0:z===22?-2.43:z===76?6.584:z===94?4.44:0
   const x=side*(98+7*sin(i*.87+side))+bias,g=H(x,z)
   if(g<mine.y-72||g>mine.y+176||x>0&&abs(z-.875*x)<25)continue
   // Allow the overhanging upper eaves as well as the wall corners.
   let floor=g+4.127
   for(const d of [-5.71,0,5.71])for(const u of [-6.13,0,6.13])floor=max(floor,H(x+side*d,z+u)+.814)
   // The adit now continues beneath this house. Span both portal walls
   // with a masonry vault; the original trestle would pierce the coach.
   const bridge=side<0&&z===76
   if(bridge){
    const crown=mine.rail+9.02
    floor=max(floor,crown+1.27)
    for(const u of [-104,-98,-92]){
     b.box(u,crown-.435,76,6,.87,17,0x65594f)
     parcel(mine.x+u,mine.z+76,6,17,crown-.87,crown)
     for(const v of [67.75,84.25]){
      const y0=H(u,v)-.88
      if(y0<crown-.87){
       b.box(u,(y0+crown-.87)*.5,v,6,crown-.87-y0,.51,0x4f4944)
       parcel(mine.x+u,mine.z+v,6,.51,y0,crown-.87)
      }
     }
    }
   }
   const line=footings(b,bridge?((u,v)=>max(H(u,v),mine.rail+9.02)):H,x,z,side,floor,solid)
   if(previous&&z-previous[2]<19.3)stitch(b,previous,[line,floor,z-6.55],side)
   previous=[line,floor,z+6.55]
   if(i%4!==1){
    const h=6+R()*7
    gable(x,floor,z,12,h,11,-side*PI/2,0x364950,pick([0x9d543c,0xa96e49,0xc79b6d]))
    // Narrow drifts follow the two gable pitches and taper below the flue.
    for(const k of [-1,1]){
     const Q=(a,l,r)=>[x+side*a*5.83,floor+h+3.84*(1-l)+r,z+k*l*6.59]
     for(let j=0;j<7;j++){
      const a=j*2/7-1,e=a+2/7
      const f=.67+.214*cos(a*5+z),t=.67+.214*cos(e*5+z)
      b.quad(Q(a,.151,.073),Q(e,.151,.107),Q(e,t,.193),Q(a,f,.193),snow)
     }
    }
    const U=x+.3,V=z-3.65
    b.box(U,floor+h+2.725,V,1.162,3.608,1.189,0x843f37)
    b.box(U,floor+h+4.571,V,1.471,.344,1.456,soot)
   }else{
    b.beam([x,g-1,z],[x,floor+21,z],2.48,0x894739,12,1.6)
    for(let j=0;j<6;j++)b.beam([x,floor+3*j,z],[x,floor+3*j+.44,z],2.43-.1*j,soot,11)
    solid(x,z,2.75,g-1,floor+21)
   }
   mark(x,z,12,12)
  }
 }
}
