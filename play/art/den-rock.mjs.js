// The wet foot of the bedding faces the stream. Its inner chamber is a
// walkable pocket cut out of ordinary terrain. The south ledge stays north
// of the ridge walk and the outer sill stays west of the pack turn.
import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,tau} from '../sculpt.mjs.js'
import {height,parcel} from '../atlas.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {limb} from './sylvan.mjs.js'
import {beginGirth,endGirth,ancientGrain} from './ancient-grain.mjs.js'

const {max,min,abs}=Math
const X=6420,Z=2913
const face=(x,z)=>187.13-.115*x+.181*z
const foot=(x,z)=>height(x+X,z+Z)
const stone=[0x626253,0x4a5252,0x68685a,0x596159,0x616156,0x515349]
const greens=[0x547630,0x758d39,0x78963e,0x556e2e,0x869f40,0x4b682f]
function dampSchist(){
 const m=finishSurface(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.888}),'rock')
 const first=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'shelter-slate-52'
 m.onBeforeCompile=s=>{
  first.call(m,s)
  s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',`
   vec3 denPos=st47-vec3(6420.,187.13,2913.);
   float bedding=denPos.y+.115*denPos.x-.181*denPos.z;
   vec2 slant=vec2(dot(denPos.xz,vec2(.767,.616)),bedding);
   vec4 chip=texture2D(plate47,slant*vec2(.419,1.246)+a47.rg*.143);
   vec4 grit=texture2D(plate47,slant*vec2(1.83,3.374)+chip.rg*.113);
   float fracture=chip.b-.47+.54*(grit.b-.49);
   float crust=smoothstep(.616,.78,.67*chip.a+.49*grit.b);
   float lamina=bedding+.173*a47.a+.08*(chip.a-.43)+.031*grit.a+.017*denPos.z;
   float vein=sin(lamina*6.77+3.*b47.a);
   float leaf=smoothstep(.18,.76,nn47.y+fracture*.83);
   float ledge=pow(max(0.,vein),13.)*smoothstep(.163,.69,chip.b);
   vec3 meal=mix(vec3(.033,.053,.036),vec3(.234,.248,.065),clamp(.55*grit.a+.47*b47.b,0.,1.));
   float sky=smoothstep(-3.5,5.,denPos.x+.53*fracture+.24*bedding);
   diffuseColor.rgb*=.71+.31*sky+.39*fracture+.031*vein+.26*ledge;
   diffuseColor.rgb=mix(diffuseColor.rgb,meal*(.54+.46*sky),(.57*leaf+.21*crust)*smoothstep(.575,.805,.43*chip.a+.58*grit.a+.33*a47.a));
   diffuseColor.rgb+=vec3(.041,.045,.036)*smoothstep(.86,.93,chip.a+.287*grit.b)*(.26+.74*sky);
   roughnessFactor*=.697+.249*sky+.11*grit.a;
   #include <lights_physical_fragment>`)
 }
 return m
}
export function denRock(scene,soil,plan){
 const rand=random(720104),rock=batch(),trees=beginGirth(batch()),herb=batch()
 const pick=arr=>arr[Math.floor(arr.length*rand())]
 const ridge=[[1,.33],[.84,.75],[.29,1],[-.25,.97],[-.86,.86],[-1,.44],[-1,-.36],[-.83,-.72],[-.38,-1],[.38,-.95],[.79,-.8],[.98,-.35]]
 // Stacked broken beds, offset fissures and an undercut lower lip.
 // Heights are all referenced to one slanting fault, independent of
 // the level of the forest floor on either bank.
 function bed(x,z,w,d,lo,hi,n,lean,solid=true,moss=true){
  const cx=x+X,cz=z+Z,k=rand()*tau,u=rand()*.19
  const ring=ridge.map(([a,b],i)=>[a*(.934+.103*rand()),b*(.93+.11*rand()),.139*sin(3.93*i+k)+.052*rand()])
  let last,base
  for(let j=0;j<n;j++){
   const c=pick(stone),weather=rand()*.29+.787
   for(const [t,width,light] of [[.0,.916,.59],[.126,.982,.87],[.741,1,1],[.92,.99,.875],[1,.931,.73]]){
    const row=[],r=(j+t)/n
    const cut=width*(1-r*.079+.047*sin(j*1.7+k))
    for(const [i,[a,b,f]] of ring.entries()){
     const U=x+a*w*cut+lean*r+.101*sin(7.5*r+3*i+k)
     const V=z+b*d*cut+.091*cos(j*.83+2.11*i+k)
     const y=face(U,V)+lo+(hi-lo)*r+f*(1+.61*cos(r*3.32+i*.6))+u*sin(r*5+k+i)
     const c2=j===n-1&&moss&&t>.77?pick(greens):c
     const dim=.32+.61*min(1,max(.0,(U+5.97)/9.54))+.112*r
     row.push(rock.pt(X+U,y,Z+V,c2,dim*weather*light*(.97+.17*rand())))
    }
    if(last)rock.band(last,row)
    else base=row
    last=row
   }
  }
  const roof=rock.pt(cx+lean,face(x+lean,z)+hi+.198,cz,moss?0x677d33:0x655f54)
  const low=rock.pt(cx,face(x,z)+lo-.096,cz,0x333d38,.53)
  for(let i=0;i<last.length;i++){
   const j=(i+1)%last.length
   rock.idx.push(last[j],last[i],roof,base[i],base[j],low)
  }
  if(solid){
   const y=face(x,z)
   parcel(cx+.22*lean,cz,w*1.94,d*1.94,y+lo-.27,y+hi+.27)
   soil.paint(cx,cz,w*1.66,d*1.55,.87)
  }
  plan.shade(cx,cz,max(w,d))
 }
 // Bedrock and back of the shelter. Walk x = 6427 .. 6417.3,
 // z = 2913.4. Outer pass stays open on z = 2918.45.
 bed(-6.84,-2.35,3.03,4.42,-3.1,7.54,6,-.81)
 bed(-5.42,.61,2.09,2.96,-2.7,4.4,4,-.42)
 bed(-1.6,-4.48,4.65,2.72,-2.91,5.46,5,-.37)
 bed(2.48,-4.07,2.21,2.05,-3.09,5.01,4,-.43)
 bed(-2.11,2.876,2.63,.904,-2.92,4.48,5,-.46)
 bed(1.293,2.95,2.014,.9,-3.093,3.47,4,.064)
 bed(3.33,2.84,1.347,.97,-3.03,2.92,4,-.132)
 bed(4.73,2.98,.837,.756,-3.03,.083,2,-.023)
 // Long cantilever, tilted cap and cleaved outer tooth. Register the
 // actual underside so a high trailing camera cannot see through it.
 bed(-.94,-1.001,5.56,4.98,2.113,4.215,3,-.242,false,false)
 parcel(X-.951,Z-1.02,11.16,9.678,188.62,192.4)
 bed(.69,1.04,4.35,2.49,2.789,4.642,2,-.639,false)
 bed(-2.679,-1.632,6.088,5.237,3.769,7.258,4,-1.503,false)
 bed(1.128,-2.126,3.572,3.142,3.83,5.85,2,-.839,false)
 bed(-1.008,-2.78,4.23,3.761,5.368,8.263,3,-1.742,false)
 parcel(X-2.1,Z-1.08,11.93,8.212,190.5,195.94)
 // Silt under the shelf, with a shallow radial falloff rather than
 // a black floor plane. The terrain and its foot contacts stay in place.
 for(let q=-4;q<3;q++)soil.paint(X+q,Z,4,3.41,.53)
 function frond(x,y,z,s,turn,shade){
  const C=cos(turn),S=sin(turn),dx=s*C,dz=s*S
  const col=pick(greens),peak=.36+rand()*.44
  for(let i=0;i<7;i++){
   const t=i/7,tt=t+.139,w=s*(.026+.093*sin(3.02*t))*(1.-t*.22)
   const U=x+t*dx,V=z+t*dz
   const h=y+s*(peak*sin(2.73*t)-t*.268)
   const next=y+s*(peak*sin(2.73*tt)-tt*.268)
   const a=herb.pt(U,h,V,col,shade*(.73+.21*t))
   const c=herb.pt(x+tt*dx,next,z+tt*dz,col,shade)
   for(const j of [-1,1]){
    const k=herb.pt(U-j*S*w+dx*.081,h+s*.019,V+j*C*w+dz*.081,col,shade*(1.11+.17*t))
    const l=herb.pt(U-j*S*w*1.58+dx*.21,next-s*.029,V+j*C*w*1.58+dz*.21,col,shade*(1.19+.17*t))
    if(j>0)herb.idx.push(a,k,c,c,k,l)
    else herb.idx.push(a,c,k,c,l,k)
   }
  }
 }
 function fern(x,y,z,w,light){
  const a=tau*rand()
  for(let k=0;k<7;k++)frond(x+X,y,z+Z,w*(.48+.622*rand()),a+k*2.386,light)
 }
 // Root stock issues directly from the large standing cedar to the west.
 for(const j of [-1,1]){
  const track=[[-9,12.2,-7],[-6.5,9.49,-5.37],[-2.26,8.04,-2.713+j*1.43],
   [1.33,6.83,-.263+j*2.29],[3.902,4.552,.3+j*2.73],[4.26,2.41,.27+j*2.726],
   [3.98,.137,.111+j*2.736],[4.993,-2.65,j*2.893]]
  const path=track.map(([x,y,z])=>[x+X,face(x,z)+y,z+Z])
  limb(trees,path,t=>.111+.59*(1-t)**1.32,28,15,2.71*j,0x53422f)
  for(let k=0;k<6;k++){
   const [[a,b,c],[d,e,f]]=path.slice(2+k%4),u=k*.28
   limb(trees,[[a,b-.048,c],[.36*a+.64*d+sin(u)*.761,.31*b+.69*e,c+j*.36],[d+.312,e+.12,f],[d+.07,e-1.51,f+j*.23]],t=>.018+.114*(1-t),9,7,u,0x645033)
  }
 }
 // Moss drapes, moss-bearing fissures and hanging ferns on the roof.
 // Roots sit inside the last slate, not above an unrelated flat terrain.
 for(let i=0;i<41;i++){
  const z=-3.13+rand()*5.78,x=3.942+.09*cos(z*4)-.147*abs(z-1.04),y=face(x,z)+4.449+.096*cos(z*1.7)
  if(z< -1.16)continue
  rock.ell(X+x,y,Z+z,.419,.253,.442,pick(greens),8,4,z,.16)
  if(i%3===0)fern(x,y+.065,z,.51+.31*rand(),1.09)
  const L=.49+1.64*rand()**1.72
  for(let k=0;k<2;k++){
   const d=.518+.19*rand(),hang=[]
   for(let j=0;j<=6;j++){
    const t=j/6,u=x+d*sin(t*2.39)+.186+sin(t*6+i)*.056
    hang.push([u+X,y-t*L,Z+z+.079*cos(t*7+k+z)])
   }
   limb(trees,hang,t=>.007+.024*(1-t),6,5,i*.67,0x474831)
   for(let j=1;j<7;j++){
    const [a,b,c]=hang[j],w=.043+.068*rand()
    herb.ell(a,b,c,w,w*1.33,w*.56,pick(greens),5,3,i,.12)
   }
  }
 }
 // Cleavage at the inner corners, where one wet slab has detached.
 for(const [x,z,w,d,lo,hi] of [[-2.953,-2.386,1.03,1.433,-2.22,2.33],[-2.92,2.486,.956,.658,-1.95,1.63],[1.17,-2.339,2.194,.67,-2.831,-.026],[-.15,2.628,1.41,.722,-2.68,.15],[2.531,2.159,1.126,.673,1.52,2.657],[2.62,-1.72,1.473,1.375,1.796,3.132],[4.091,1.96,.734,1.022,1.751,3.576]]){
  bed(x,z,w,d,lo,hi,hi<1.64?3:2,-.371,lo<1,lo<0)
 }
 // Eroded margins and shed leaves give the recess a scale at boot height.
 for(let k=0;k<131;k++){
  const x=rand()*11.2-3.16,z=(k%2?1:-1)*(1.34+rand()*.743),y=foot(x,z)
  const size=.031+rand()**2*.198
  rock.ell(X+x,y+.019,Z+z,size,.404*size,size*.75,pick(stone),7,4,k,.14)
  if(k%6===0)fern(x,y-.012,z,.34+.447*rand(),x<1?.56:.97)
 }
 const wood=trees.attach(scene,ancientGrain(),'石窟・攀壁的杉根',true)
 endGirth(trees,wood)
 const cliffs=rock.attach(scene,dampSchist(),'林間石窟・傾斜的岩棚',true)
 const ferns=herb.attach(scene,finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'leaf'),'林間石窟・垂蕨',false)
 for(const a of [cliffs,wood,ferns])a.layers.enable(7)
 return p=>{
  const r2=(p.x-X)**2+(p.z-Z)**2
  cliffs.visible=r2<728*728
  wood.visible=r2<290*290
  ferns.visible=r2<132*132
 }
}
