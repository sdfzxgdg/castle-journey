// Metres in the same plan as basin.mjs. Adjacent quadrants share exactly
// the same subdivisions (4 m in x, 2 m in the old unwrapped z domain).
// The old four radial fans used a fixed count regardless of edge length.
import {wellSpan,westernFace,step,shell,ceiling} from './basin.mjs.js'
import {height} from '../atlas.mjs.js'
const {abs,sin,cos,atan2,min,max}=Math
// A weak ochre layer breaks back under the calcified rim. The lower
// courses in the shade retain the blue-grey of the underground chamber.
const bedding=[
 [0,0x314951,.69],[.63,0x465862,.78],[.34,0x626764,.99],
 [.89,0x715b4a,.72],[.48,0x9b7354,1.04],[.36,0xb48a60,.98],
 [1,0x8d5842,.72],[.14,0xd6a577,1.12],[0,0xd8af77,1]
]
const warms=[0x996748,0xb5805b,0xc9996a,0xd8ab74,0xedc589]
const maps=[[3824,3960,1088,1264],[3960,4028,1088,1176],[3960,4096,1176,1264],[4028,4096,1088,1176]]
function bank(x,b){
 const side=b<1176?-1:1
 return 1176+(b-1176)*wellSpan(x,side)/88
}
function border(x0,x1,z0,z1){
 const rows=[]
 for(let z=z0;z<z1;z+=2)rows.push([x0,z])
 for(let x=x0;x<x1;x+=4)rows.push([x,z1])
 for(let z=z1;z>z0;z-=2)rows.push([x1,z])
 for(let x=x1;x>x0;x-=4)rows.push([x,z0])
 return rows
}
// Widen only the far courses. Keep each bore centre and daylight radius
// fixed, including the four real takeoff/landing clearance tests.
export function roof111(rock,index,[cx,cz,R],n=24){
 const rim=border(...maps[index]).map(([X,b])=>{
  const Z=bank(X,b),A=atan2(b-cz,X-cx)
  const radius=R*(1+.007*sin(10*A))
  const dip=.59*sin(A*3+.57*index)+.41*cos(5*A+.8*index)
  const channel=max(0,cos(A*(index?7:17)+dip*1.3))**4
  return [X,Z,cx+radius*cos(A),cz+radius*sin(A),A,dip,channel]
 })
 let prev
 for(let j=0;j<=2*n+8;j++){
  const h=step(n,n+8,j),t=max(0,abs(j-n-4)-4)/n
  const layer=bedding[j-n],radius=min(.095*R,3.65),deep=sin(h*Math.PI)
  const row=rim.map(([X,Z,x,z,A,dip,channel])=>{
   // Recesses only. The throat, the takeoff envelope and all shared
   // boundary vertices stay fixed. Fluting continues across beds.
   const scar=layer?radius*(layer[0]*(.73+.24*dip)+
     deep*(.27*channel+.11*(1+cos(A*11)))):0
   const a=x+(X-x)*t+scar*cos(A)
   // Expand the old domain as a continuous deformation. Fixed throat
   // rings and shared boundaries prevent a T-junction at the skylights.
   const b=z+(Z-z)*t+scar*sin(A)
   const high=shell(a,b),low=ceiling(a,b)
   const tone=(.91+.057*cos(a*.15+b*.021)+.048*cos(b*.25))*(j<n?.62:1)
   if(layer){
    const y=low+(high-low)*h+deep*(2.1*dip-.55*channel)
    return rock.pt(a,y,b,layer[1],tone*layer[2]*(1-.235*channel))
   }
   return rock.pt(a,low+(high-low)*h,b,j<n?0x3f6063:0xd8af77,tone)
  })
  if(prev)rock.band(prev,row)
  prev=row
 }
}

// The sunward scarp follows dipping beds instead of a row of cylinders.
// Its exterior steps rise out of the western terrain. In the new galleries,
// alternating undercuts and benches run to both banks beneath the cap.
export function walls111(rock){
 function course(path,kind,side=0){
  const west=kind==='west',outer=kind==='edge'||west
  const levels=outer?[0,1,4,7.5,9,10.8,14,17.6,21,27,32,40,56,94,162,209]:
    [0,.06,.16,.21,.24,.32,.41,.51,.55,.62,.67,.73,.80,.84,.89,.93,.97,1]
  let prev
  for(let j=0;j<levels.length;j++){
   const u=levels[j]
   const row=path.map(([x,z],i)=>{
    const k=x*.084+z*.057
    const f=sin(k)+.58*cos(x*.16-z*.148)+.35*sin(z*.26+x*.17)
    const layer=cos(k*.26+u*.049)+.6*sin(k*.73+.15*j)
    const top=shell(x,z)
    if(outer){
     const y=top-u+min(1,u*.11)*layer
     const X=west?westernFace(z,y):x
     const tone=.94+.091*f-.15*(j===4||j===7)+.05*layer
     return rock.pt(X,y,z,warms[max(0,4-Math.floor(u/14))],tone)
    }
    const foot=height(x,z)-8
    const y=foot+(ceiling(x,z)+3-foot)*u+sin(u*Math.PI)*layer*2.2
    const a=sin(u*Math.PI)*(1.2*f+1.38*layer+.97*cos(j*1.68))
    const bend=a*step(0,5,min(i,path.length-1-i))
    const tone=.71+.108*f+.059*layer+(j%3===0?.11:0)
    const color=j<2?0x64716a:j<7?0x476163:j<14?0x395961:0x3e5956
    return rock.pt(x+(kind==='end'?bend:0),y,z+(kind==='side'?bend*side:0),color,tone)
   })
   if(prev)rock.band(prev,row,false)
   prev=row
  }
 }
 const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 course(series(88,t=>[3824,bank(3824,1088+176*t)]),'west')
 const width=(x,s)=>1176+s*(wellSpan(x,s)-20)
 course(series(85,t=>[3840,width(3840,-1)*(1-t)+width(3840,1)*t]),'end')
 for(const s of [-1,1]){
  course(series(68,t=>{const x=3824+272*t;return [x,bank(x,1176+s*88)]}),'edge')
  course(series(96,t=>{const x=3840+240*t;return [x,width(x,s)]}),'side',s)
  course(series(47,t=>[4080,width(4080,s)*(1-t)+(1176+s*22)*t]),'end')
  course(series(12,t=>[4080+16*t,1176+s*22]),'side',s)
  // East face leaves a clear 44 m spring mouth. Follow the top edge's
  // exact knot sequence; the exposed end below the vault is cut to floor.
  const rim=series(44,t=>[4096,bank(4096,1176+s*88*t)])
  course([[4096,1176+s*22],...rim.filter(([,z])=>abs(z-1176)>22)],'edge')
  // Solid rock over the entrance, behind the projecting arched lip.
  const top=[],soffit=[]
  for(const [x,z] of rim){
   const d=abs(z-1176)
   top.push(rock.pt(x,shell(x,z),z,warms[4]))
   soffit.push(rock.pt(x,ceiling(x,z),z,warms[0],.77))
   if(d>=22)break
  }
  rock.band(top,soffit,false)
 }
}
