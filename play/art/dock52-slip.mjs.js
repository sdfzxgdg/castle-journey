import {yard77} from './port77-yard.mjs.js'
import {sin,cos,shade,random,min,max} from '../sculpt.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {districtParts,hawser,sheave,bundle,abutment,oak,wax,iron,ore,steel,zinc,tar,pale,ochre} from './dock52-craft.mjs.js'
const navy=0x234858,clinker=0xa74d32,paint=0x357270
// The slip follows the same cross-sections as the castle's wheels. Each
// rail crosses a change of grade exactly at the survey's 8 m grid planes.
function slip(o,b,n){
 const y=o.y
 for(const sign of [-1,1]){
  const x=8*sign
  for(let z=-34;z<70;z+=2){
   const h=y(x,z)
   const k=(d,H,J)=>[x+d,y(x+d,H)+J,H]
   if(z<62){
    // Packed clinker beds flare below the ties. Keep the mortar below
    // the wood even where the underlying plane changes grade at z=...+6.
    for(const s of [-1,1]){
     const w=v=>s*(1.276+.086*sin(.43*v+x)+.048*cos(v*1.134))
     b.quad(k(0,z,.041),k(0,z+2,.041),k(w(z+2),z+2,.041),k(w(z),z,.041),0x564b41,.85+.14*sin(.52*z+x))
     b.quad(k(w(z),z,.041),k(w(z+2),z+2,.041),k(w(z+2)+s*.38,z+2,-.017),k(w(z)+s*.38,z,-.017),0x685249)
     if(z<45){
      // Small angular chips only in the open bays, never through a
      // sleeper, rail or screw. Two slants leave a readable dark side.
      for(let j=0;j<18;j++){
       const seed=13.47*j+z*16.68+s*4.21
       const d=s*(.247+.238*(j%5)+.102*sin(seed))
       const v=z+(j%2)+.493+.198*cos(seed*1.67)
       const L=.092+.049*sin(seed*.92),J=.038+.032*sin(seed*2.33)
       const A=k(d-L,v,.041),B=k(d+.023,v-.087,.041),C=k(d+L,v,.041),D=k(d-.025,v+.094,.041),E=k(d,v,J+.046)
       const co=[0x544736,0x7c7467,0x625e56,0x97765e,0x605950][j%5]
       const a=n.pt(...A,co,.71),q=n.pt(...B,co,.65),c=n.pt(...C,co,.88),e=n.pt(...D,co,.9),h=n.pt(...E,co,1.08)
       n.idx.push(a,h,q,q,h,c,c,h,e,e,h,a)
      }
     }
    }
    b.quad(k(-.148,z,.075),k(-.148,z+2,.075),k(.148,z+2,.075),k(.148,z,.075),ore)
    b.quad(k(-.062,z,.179),k(-.062,z+2,.179),k(.062,z+2,.179),k(.062,z,.179),zinc)
    for(const s of [-1,1]){
     b.quad(k(s*.026,z,.073),k(s*.026,z+2,.073),k(s*.061,z+2,.181),k(s*.061,z,.181),iron)
     if(z<46){
      n.box(x+s*.21,h+.096,z,.118,.099,.142,iron)
      n.box(x+s*.21,h+.156,z,.08,.036,.084,zinc)
     }
    }
   }
   // Embedded cross sleepers taper out below the tide mark.
   if(z<60)for(const a of [z,z+1]){
    const c=(d,v,j=.063)=>k(d,a+v,j),w=1.17+.084*sin(x+z*.91)
    b.quad(c(-w,-.16),c(-w,.16),c(w,.16),c(w,-.16),a%3?0x513c31:0x6c4931)
    for(const s of [-1,1]){
     b.quad(c(-w,s*.16),c(w,s*.16),c(w,s*.16,-.047),c(-w,s*.16,-.047),tar)
     b.quad(c(s*w,-.16),c(s*w,.16),c(s*w,.16,-.047),c(s*w,-.16,-.047),0x483430)
    }
   }
   if(z%4===0&&z<38){
    const d=sign*4.39
    for(const e of [-.079,.448]){
     b.quad(k(d+e-.064,z,.061),k(d+e-.064,z+4,.061),k(d+e+.064,z+4,.061),k(d+e+.064,z,.061),0x80725f)
    }
    b.quad(k(d,z,.029),k(d,z+4,.029),k(d+.37,z+4,.029),k(d+.37,z,.029),0x272723)
    for(let j=0;j<10;j++){
     let c=z+.36*j+.19
     n.quad(k(d,c,.038),k(d,c+.14,.038),k(d+.37,c+.14,.038),k(d+.37,c,.038),0x625a4c)
    }
   }
  }
 }
 // End stops land in the apron, not through the north workshop wall.
 for(const s of [-1,1]){
  const X=s*8,Z=-28.7,Y=y(X,Z)
  b.box(X,Y+.447,Z,1.41,.89,.41,ore)
  b.box(X,Y+.726,Z+.25,1.84,.45,.32,0x6a412c)
  for(const k of [-1,1])b.beam([X+k*.432,Y+.21,Z-1.25],[X+k*.432,Y+.79,Z],.125,iron,5)
  o.lot(X,Z-.482,1.64,1.211,Y-.2,Y+.874)
 }
 // Continue the twin rails through the open repair shop and into the
 // shallows. Curbs and paint are exactly flush on the walking route.
 for(const s of [-1,1]){
  const X=-74+s*2.91
  for(let z=27;z<=61;z++){
   const p=(a,d,h)=>[X+d,y(X+d,a)+h,a]
   b.quad(p(z,-.101,.118),p(z+1,-.101,.118),p(z+1,.101,.118),p(z,.101,.118),zinc)
   n.beam(p(z,0,.064),p(z+1,0,.064),.065,iron,4)
   if(z%2)n.quad(p(z,-.62,.047),p(z+.26,-.62,.047),p(z+.26,.62,.047),p(z,.62,.047),tar)
  }
 }
}
// A mould-loft section table. The keel is the reference for the ribs,
// caulking, level shoring blocks and screw jack heads, on sloping land.
function launch(o,b,n,x,z,k=1){
 const y=o.y,main=o.main,Y=max(y(x,z-9*k),y(x,z),y(x,z+9*k))+1.12*k
 const p=(s,v,u,d=0)=>{
  const R=(1-.025*v-.942*v*v+.055*cos(2.62*v))*(.972+.104*v)
  const beam=.14+3.57*max(.018,R)*sin(u*1.65)
  const rise=4.25*u**1.62+1.9*v*v+.69*v*u
  return [x+s*(beam+d)*k,Y+rise*k,z+k*(v*13.67+u*(.91*v+.72))]
 }
 const ribs=20
 for(let j=0;j<=ribs;j++){
  const v=2*j/ribs-1,U=z+13.67*v*k
  if(j<ribs){
   const w=v+2/ribs
   main.beam([x,p(1,v,0)[1]-.07*k,U],[x,p(1,w,0)[1]-.07*k,z+13.67*w*k],.288*k,tar,5)
  }
  for(const s of [-1,1]){
   // Oak frames splay from the backbone. Seaward strakes are missing
   // around the new sister ribs, exposing the floor timbers under repair.
   for(let i=0;i<7;i++){
    const u=i/7,c=(i+1)/7
    b.beam(p(s,v,u),p(s,v,c),.135*k,i===0?tar:j%4?oak:wax,5,.125*k,false)
   }
   if(j===ribs)continue
   const w=v+2/ribs
   for(let i=0;i<14;i++){
    if(i>2&&i<12&&s===1&&j>2&&j<17-(i%3))continue
    if(i>6&&i<11&&j>=12&&j<=16&&s===-1)continue
    const u=i/14,c=(i+.924)/14,d=.14
    const color=i===13?pale:i===12?navy:i<5?clinker:i%3?0x31585c:paint
    main.quad(p(s,v,u,d),p(s,w,u,d),p(s,w,c,d),p(s,v,c,d),color,.83+.178*cos(j*.52+i*.67))
   }
   main.beam(p(s,v,1),p(s,w,1),.149*k,tar,6)
   for(const u of [.27,.678])b.beam(p(s,v,u,-.15),p(s,w,u,-.15),.094*k,oak,5,.094*k,false)
   if(j%2===0)b.beam(p(s,v,.973,-.09),[x,p(s,v,.973,-.09)[1]+.13*k,p(s,v,.973,-.09)[2]],.128*k,oak,5)
  }
  if(j%3===1&&Math.abs(v)<.85){
   const q=p(1,v,0),B=q[1]-.272*k
   const t=(a,b)=>y(x+a*k,U+b*k)
   main.box(x,B-.221*k,U,8.8*k,.448*k,.516*k,tar)
   for(const side of [-1,1]){
    const u=x+side*3.79*k,l=t(side*3.79,0)-.164,h=B-.417*k
    main.box(u,(h+l)/2,U,.67*k,h-l,.77*k,0x786659)
    b.box(u,B-.061*k,U,.845*k,.16*k,.74*k,iron)
    const head=p(side,v,.491,.115)
    b.beam([u,B,U],head,.131*k,iron,6)
    b.beam([u,B,U],[head[0]*.477+u*.523,B*.523+head[1]*.477,U*.523+head[2]*.477],.209*k,steel,6)
    b.box(...head,.437*k,.283*k,.586*k,oak)
    n.beam([u-.461*k,B+.599*k,U],[u+.461*k,B+.599*k,U],.045*k,zinc,5)
   }
   const m=t(0,0)-.24
   b.box(x,(B+m)/2,U,.88*k,B-m,1.1*k,0x715a42)
   b.box(x,B-.21*k,U,1.27*k,.413*k,1.2*k,oak)
   o.mark(x,U,4.3*k,2.46*k,.68)
  }
 }
 // The seam closes into a heavy stem at either end.
 for(const side of [-1,1]){
  const a=v=>{const c=p(1,side,v);return [x,c[1],c[2]]}
  for(let j=0;j<6;j++)main.beam(a(j/6),a((j+1)/6),.281*k,tar,6)
 }
 for(const s of [-1,1])for(const v of [-9.4,9.4]){
  const X=x+s*4.03*k,Z=z+v*k
  b.beam([X,y(X,Z),Z],p(s,v/13.67,.82,.149),.162*k,oak,6)
 }
 o.lot(x,z+.41*k,8.76*k,21.45*k,Y-5*k,Y+5.5*k)
 for(const side of [-1,1])o.lot(x,z+side*12.04*k,3.77*k,5.8*k,Y-4*k,Y+7.55*k)
 // Worker-height access, grooved workbench and ladder, all on the
 // exposed side. The near rail remains more than a castle width away.
 const L=x+4.62*k,H=Y+1.38*k
 for(let j=0;j<6;j++){
  const Z=z+(j-2.5)*3.04*k,B=y(L,Z)
  for(const s of [-1,1])b.box(L+s*.592*k,(B+H)/2,Z,.14*k,H-B+.56*k,.161*k,iron)
  b.box(L,H-.15*k,Z,1.45*k,.19*k,.226*k,ore)
  if(j<5)b.beam([L+.593*k,B,Z],[L+.593*k,H-.149*k,Z+3.04*k],.074*k,steel,4)
 }
 for(let j=-2;j<=2;j++)b.box(L+j*.27*k,H,z,.262*k,.135*k,16.06*k,shade(0xbb8954,.83+.08*j))
 for(const sign of [-1,1])b.beam([L+sign*.47*k,y(L,z+10.14*k),z+10.14*k],[L+sign*.47*k,H,z+7.86*k],.083*k,oak,5)
 for(let i=0;i<=9;i++){
  const f=i/10,l=z+10.14*k
  n.box(L,y(L,l)*(1-f)+H*f,l-2.28*k*f,1.01*k,.117*k,.13*k,wax)
 }
 o.lot(L,z+k,1.52*k,18.32*k,Y-5*k,H+.19*k)
}


// A gabled charging shed spans the eastern pier. A smaller hull hangs
// on wide canvas slings beside the pier, never across the walking deck.
function loft(o,b,n){
 const m=o.main,X=44,Z=45,H=14.95,y=o.y
 for(const s of [-1,1]){
  const U=X+s*11.2
  m.quad([X,19.6,31],[U+s*.92,H,31],[U+s*.92,H,58],[X,19.6,58],s===1?0x3c6665:0x56797a)
  m.box(U,H-.27,Z,.61,.66,24,iron)
  b.box(U,H+.09,Z,.83,.15,24,ochre)
  for(let j=0;j<5;j++){
   const v=33+j*5.82
   const A=[U,H,v],B=[X,19.6,v]
   const Y=min(-1,y(U,v)-2.77)
   m.box(U,(Y+H)/2,v,.478,H-Y,.629,ore)
   m.box(U,y(U,v)-.78,v,.975,3.69,1.047,0x786857)
   b.box(U,y(U,v)+1.118,v,1.05,.189,1.16,oak)
   b.beam(A,B,.239,steel,6)
   o.solid(U,v,.44,Y,H+.47)
   if(j<4){
    b.beam([U,H-3.2,v],[U,H,v+5.82],.144,iron,5)
    b.beam([U,H,v],[U,H-3.2,v+5.82],.144,iron,5)
    for(let i=1;i<=2;i++)n.beam([U+s*.92,H,v+i*1.94],[X,19.6,v+i*1.94],.072,zinc,5)
   }
   b.beam([U,H-3.3,v],[U-s*3.62,H-.62,v],.208,ore,5)
   m.box(X+s*5.6,H-.5,v,11.42,.37,.42,iron)
   for(let i=1;i<=4;i++){
    const a=i/4,u=U-s*11.2*a,h=H+a*4.6
    b.beam([u,H-.5,v],[u,h,v],.11,ochre,5)
    b.beam([u+s*2.8,H-.5,v],[u,h,v],.118,steel,4)
   }
   b.box(U,H-.5,v,1.234,.58,.654,ore)
  }
 }
 m.box(X,19.61,Z,.68,.42,27.43,ore)
 o.lot(X,Z,24.12,26,H-1.02,19.81)
 const x=51.67
 for(const v of [40.1,49]){
  b.box(x,H-.84,v,5.47,.52,.63,ore)
  for(const s of [-1,1]){
   const u=x+s*1.892
   b.beam([u,H-.67,v],[u,8.51,v],.062,iron,5)
   b.quad([u,8.6,v-.211],[u,8.6,v+.211],[x,6.43,v+.211],[x,6.43,v-.211],wax)
  }
 }
 const p=(s,v,t)=>[x+s*(.128+1.5*sin(t*1.63))*(1-.965*v*v),6.54+1.91*t+.59*v*v,Z+9*v]
 for(const s of [-1,1])for(let j=0;j<16;j++){
  const a=j*.125-1,c=a+.125
  for(let i=0;i<5;i++){
   const f=i*.2
   b.quad(p(s,a,f),p(s,a,f+.2),p(s,c,f+.2),p(s,c,f),i===4?pale:i<2?ore:navy)
  }
  b.beam(p(s,a,1),p(s,c,1),.083,oak,5)
  n.beam(p(s,a,0),p(s,a,.82),.062,oak,5)
 }
 o.lot(x,Z,3.62,17.53,6.43,H)
}

function stock(o,b,n){
 const y=o.y,r=random(147821)
 // A low siding, workers' trestles and strapped replacement strakes.
 for(const [x,z,L,count] of [[21,2,14,4],[25,3,16,7],[34,-8,12,9],[38,-8,13,5],[-42,-12,14,4],[-32,-18,9,3]]){
  const Y=max(y(x,z-L*.5),y(x,z+L*.5))+.33
  for(const s of [-1,0,1]){
   const Z=z+s*L*.362,h=y(x,Z)
   b.box(x,(h+Y)/2-.199,Z,2.33,Y-h+.38,.62,tar)
   n.box(x,Y+count*.218*.5,Z,.112+.17*s*s,count*.218+.051,.181,iron)
   for(const t of [-1,1])n.box(x+t*.913,Y+count*.218*.5,Z,.064,count*.218,.11,iron)
   n.box(x,Y+count*.218,Z,1.861,.04,.118,steel)
  }
  for(let i=0;i<count;i++){
   const u=x+.13*r()-.042
   b.box(u,Y+.105+.218*i,z+.493*(r()-.5),1.76,.197,L-.33*r(),shade(0xbc854e,.81+.42*r()))
   for(const k of [-1,1])n.box(u+k*.286,Y+.203+.218*i,z,.029,.023,L-.61,tar)
  }
  o.lot(x,z,2.27,L+.36,Y-2.12,Y+count*.218)
  o.mark(x,z,2.71,L*.67,.69)
 }
 // Replacement shafts, cable drums and a small shipwright's vice.
 for(const [x,z,R] of [[19.3,14.74,1.18],[23.2,15.6,1.36],[29,12.7,1.02],[-21,-8,1.45],[-24,-11,.81],[-42.45,9.23,1.28]]){
  const B=y(x,z),Y=B+R+.108
  sheave(b,x,Y,z,R,1.77,0x40352b,oak,16)
  for(const sign of [-1,1]){
   b.box(x,B-.13,z+sign*.713*R,2.4,.93,.44,tar)
   n.beam([x+.901*sign,Y,z],[x+1.014*sign,Y,z],R*.59,0xab764b,15)
   for(let j=0;j<4;j++)n.box(x+1.04*sign,Y+R*(-.656+j*.437),z,.068,.046,R*(j===0||j===3?1.4:1.83),0x704324)
  }
  for(let j=0;j<6;j++)n.beam([x-.61+.227*j,Y,z],[x-.55+.227*j,Y,z],R*.798,0x887867,15)
  o.lot(x,z,2.14,1.98*R,B-.28,Y+R)
  o.mark(x,z,1.84,R*1.68,.55)
 }
 for(const [x,z] of [[59,28],[65,32],[72,27],[81,26]]){
  for(let j=0;j<4;j++){
   const Z=z-j*2.66,Y=y(x,Z)
   bundle(b,x,Y-.13,Z,2.42,1.41,2.4,j===2?0x8e593e:0x8b6f51)
   if(j===2)bundle(b,x,Y+1.33,Z,2.34,1.34,2.26,oak)
   o.lot(x,Z,2.48,2.56,Y-.59,Y+(j===2?2.72:1.37))
  }
 }
}
function dispatch(o,b,n){
 // The first genuine control is visible a few steps beyond the E stop.
 const U=-26,Z=32.21,H=o.y(U,Z)
 b.box(U,H+.46,Z,1.72,1.24,.838,paint)
 b.box(U,H+1.112,Z,1.99,.139,.984,oak)
 b.box(U,H+.67,Z-.435,1.27,.62,.066,iron)
 for(const k of [-1,1]){
  n.beam([U+k*.49,H+1.15,Z],[U+k*.49,H+1.638,Z+k*.27],.059,iron,5)
  n.ell(U+k*.49,H+1.637,Z+k*.27,.113,.123,.113,k<0?clinker:wax,8,5)
  n.beam([U+k*.21,H+.815,Z-.439],[U+k*.21,H+.815,Z-.49],.149,pale,12)
  n.beam([U+k*.21,H+.815,Z-.505],[U+k*.21+.088*k,H+.914,Z-.505],.015,ore,4)
 }
 const A=U+1.63
 b.beam([A,H-.6,Z],[A,H+3.91,Z],.12,iron,7,.079)
 b.beam([A,H+3.54,Z],[A-.6,H+3.54,Z],.063,steel,5)
 b.beam([A-.6,H+3.33,Z],[A-.6,H+3.55,Z],.317,paint,10,.094)
 o.lit.ell(A-.6,H+3.31,Z,.193,.192,.192,0xffd888,8,5)
 o.lot(U,Z,1.81,.891,H-.36,H+1.43)
 o.solid(A,Z,.151,H-.36,H+3.98)
 o.mark(U,Z,2.11,1.23)
}
export function slipyard(o){
 const [b,n,done]=districtParts(o,'船塢・下水滑道與修船架')
 slip(o,b,n)
 launch(o,b,n,-33.12,4.27)
 stock(o,b,n)
 loft(o,b,n)
 dispatch(o,b,n)
 yard77(o,b,n)
 for(const berth of wharfs)if(berth.id===17){
  abutment(o,berth,b,n)
  if(berth.sill17){
   // Planks sit on short tapered runners. Render from the new walking
   // support, including the cross-fall from the high side of the wharf.
   const {u,v,width:w,lead17:L,sill17}=berth
   const P=(D,t,h=.009)=>[u+D,sill17(u+o.X+D,t)+h,v+t]
   const ways=[-w*.5,-3,-1.62,0,1.62,3.17,w*.5]
   for(let j=0;j<12;j++){
    const a=-L+j*L/12,c=a+L/12-.006
    for(let k=1;k<ways.length;k++){
     const D=ways[k-1],E=ways[k]
     b.quad(P(D,a),P(D,c),P(E,c),P(E,a),j%3?0x886247:0x75523d)
     n.quad(P(D,c),P(E,c),P(E,c,-.066),P(D,c,-.066),tar)
    }
    for(const k of [-1,1]){
     const D=k*w*.5
     b.quad(P(D,a),P(D,c),P(D,c,-.89),P(D,a,-.89),0x604533)
     if(j%2===0)n.beam(P(D*.66,a,.017),P(D*.66,a,.027),.042,zinc,7)
    }
   }
   for(const D of [-4.28,-1.64,1.64,4.28]){
    for(let j=0;j<4;j++){
     const v=-L+j*L/4
     n.beam(P(D,v,-.143),P(D,v+L/4,-.143),.094,tar,5)
    }
   }
  }
  for(const d of [34,51,68]){
   const X=berth.u+berth.width*.35,Z=berth.v+d,Y=berth.at(d)
   b.beam([X,Y-.21,Z],[X,Y+.39,Z],.22,iron,9,.25)
   b.beam([X,Y+.39,Z],[X,Y+.489,Z],.357,steel,9)
   if(d===34)hawser(n,X-.855,Y+.015,Z+.472,.573)
   o.solid(X,Z,.225,Y-.18,Y+.51)
  }
 }
 done()
}

