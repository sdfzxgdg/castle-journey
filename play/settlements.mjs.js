// First-pass town fabric, aligned to each surveyed district. Houses are
// solid perimeter volumes. Decorative ledges are not presented as stairs.
import * as T from './vendor/three.module.min.js'
import {tidalFooting,saltBox,seaBalcony} from './art/tidal-footing124.mjs.js'
import {casement120,stormLeaves120} from './art/casement120.mjs.js'
import {fishingHamlet52} from './art/bluffs52-village.mjs.js'
import {lakeArcade52} from './art/west52-arcade.mjs.js'
import {holdTrail} from './art/homestead.mjs.js'
import {height,waterY,parcel,collision,block} from './atlas.mjs.js'
import {batch,district,naturalMaterial,shade,tau,PI,sin,cos,max,min,hypot,abs} from './sculpt.mjs.js'
import {visits} from './outings.mjs.js'
import {forgeLane,snowLane} from './ore-topology.mjs.js'
import {plantSurveyedFir} from './art/ore52-timber.mjs.js'
const spruce=0x285345,white=0xf2e5c3,iron=0x313e41,glass=0x315665,blue=0x316474,gold=0xe3932c,red=0xa23c27,wood=0x794931,slate=0x495059,sand=0xd1a569,snow=0xe3edf0
// The west ridge runs through the middle of the house. A single deep
// slab leaves a whole blank storey downhill. Keep the original parcel
// closed, with separate footings beneath each bearing and retaining bay.
function ridgeBase(w,h,ground,box){
 const span=a=>{
  const n=Math.ceil((a-1.08)/4.3)
  return Array.from({length:n+1},(_,i)=>(i/n-.5)*(a-1.08))
 }
 const U=span(w),V=span(h)
 // Sample across each seat as well as the corners. The atlas triangles
 // are 8 m across and the cut can run diagonally under the sill.
 function toe(u,v,b,d){
  let level=0
  for(const x of [-.5,0,.5])for(const z of [-.5,0,.5])
   level=min(level,ground(u+b*x,v+d*z))
  return Math.floor((level-.41)*2)/2
 }
 // Cap slab, transverse girders, then stone piers all the way to rock.
 // Adjacent stones share horizontal bearing planes and different reveals.
 box(0,.42,0,w,.96,h,0x756757)
 for(const u of U){
  box(u,-.22,0,.66,.34,h-.13,0x493528)
  for(const v of V){
   const low=toe(u,v,1.08,1.08)
   if(low>=-.5)continue
   box(u,-.57,v,.97,.36,.97,0x9d896a)
   const rise=min(.86,(-.75-low)*.55),foot=low+rise
   box(u,low+.5*rise,v,1.08,rise,1.08,0x544c45)
   const count=Math.ceil((-.75-foot)/1.64)
   for(let j=0;j<count;j++){
    const t=(-.75-foot)/count,a=.926-.14*j/count
    box(u,foot+(j+.5)*t,v,a,t,a,j%2?0x796958:0x857563)
   }
  }
 }
 // Close the downhill side with individually stepped, recessed rubble
 // bays. Leave no fake walk-through under a solid house collider.
 function run(points,side,turn){
  const lay=(p,q,width,deep,b,t,col)=>turn?box(q,(b+t)*.5,p,deep,t-b,width,col):box(p,(b+t)*.5,q,width,t-b,deep,col)
  const at=(p,q,b,d)=>turn?toe(q,p,d,b):toe(p,q,b,d)
  if(!turn)lay(0,side,w-.15,.60,-.39,-.05,0x594133)
  for(let i=1;i<points.length;i++){
   const l=points[i-1],r=points[i],x=(l+r)/2,width=r-l-.68
   const low=at(x,side,width,.63)
   if(low>=-.5)continue
   const courses=Math.ceil((-.39-low)/.81),t=(-.39-low)/courses
   for(let j=0;j<courses;j++){
    const joint=x+(j%2?.17:-.17)*width,b=low+j*t
    for(const s of [-1,1]){
     const end=s<0?l+.34:r-.34
     const depth=(i+j+s+2)%3
     lay((joint+end)*.5,side,abs(joint-end),.54+.036*depth,b,b+t,
      [0x675c50,0x594f47,0x736658][depth])
    }
   }
  }
 }
 for(const s of [-1,1]){
  run(U,s*(h/2-.54),false)
  run(V,s*(w/2-.54),true)
 }
}
export function settlements(scene,grain,soil,grow){
 const material=naturalMaterial(grain,'town'),local=[]
 for(const id of [0,1,2,6,10,13,14,15,18,20,23]){
  const q=district(id,soil,421),{X,Z,draw:d,rng:r,ground:y,mark,solid}=q
  const trim=batch(),frame=new T.Group()
  scene.add(frame);frame.position.set(X,0,Z)
  const pick=a=>a[Math.floor(r()*a.length)]
  const point=visits.find(pt=>pt.id===id)
  const alpine=[10,2,20].includes(id)
  const origin=y(0,0)
  const H=(x,z)=>height(X+x,Z+z)
  function farm(x,z,w,h,a=0,roof=red,wall=white,levels=2,force=false){
   const g=y(x,z),c=cos(a),s=sin(a),rise=levels*3.46+.98,peak=h*(alpine?.58:.34),blend=max(w,h)
   if(id===10&&snowLane(x,z)<12.5+hypot(w*.5,h*.5))return
   if(!force&&(g<q.wet(x,z)+1||hypot(x,z)<blend*.61+18||collision(X+x,g-.85,Z+z,blend*.56,rise+peak)))return
   const P=(u,v,k)=>[x+c*u+s*k,g+v,z-s*u+c*k]
   const box=(u,v,k,l,m,n,color,facade=false)=>(facade?trim:d).box(...P(u,v,k),l,m,n,color,a)
   let base=g
   for(let i of [-1,1])for(let j of [-1,1]){
    const [u,b,v]=P(i*w/2,0,j*h/2)
    base=min(base,H(u,v))
    if(H(u,v)>g+rise*.82&&!force)return
   }
   const low=g-base+2,westCut=id===20&&g-base>2.6
   if(westCut)ridgeBase(w+.31,h+.36,(u,v)=>{
    const [a,,b]=P(u,0,v)
    return H(a,b)-g
   },box)
   else box(0,-low/2+.4,0,w+.31,low+1,h+.36,0x685e52)
   box(0,rise*.5+.22,0,w,rise,h,wall)
   for(let k of [-1,1]){
    const A=P(k*(w/2+.86),rise,h*.55),B=P(k*(w/2+.86),rise,-h*.55)
    const M=P(k*(w/2+.86),rise+peak,0)
    d.quad(A,B,M,M,shade(wall,.89))
    // The ridge, gable truss and downpipe are joined to this house's
    // actual pitch, including the tall snow roofs and both end walls.
    const end=k*(w*.5+.904)
    trim.beam(P(end,rise-.19,0),P(end,rise+peak,0),.126,wood,6)
    box(end,rise-.04,0,.142,.24,h*1.03,wood,true)
    for(let side of [-1,1]){
     trim.beam(P(end,rise+.17,side*h*.327),P(end,rise+peak*.71,0),.098,0x5d4030,5)
     box(k*(w*.5+.368),rise*.66,side*h*.123,.067,2.11,.077,white,true)
     const pipe=k*(w*.5-.39)
     trim.beam(P(pipe,.18,side*(h*.5+.22)),P(pipe,rise-.53,side*(h*.5+.22)),.09,iron,6)
     trim.beam(P(pipe,rise-.54,side*(h*.5+.22)),P(pipe,rise-.4,side*(h*.5+.74)),.115,iron,6)
    }
    if(k===1)trim.beam(P(-w*.5-.99,rise+peak+.035,0),P(w*.5+.99,rise+peak+.035,0),.23,shade(roof,.73),7)
    for(let u=-w/2-.66;u<w/2+.51;u+=1.68){
     trim.beam(P(u,rise-.22,k*(h*.5+.82)),P(u,rise+peak+.023,0),.046,shade(roof,alpine?.82:1.23),4)
     box(u,rise-.51,k*(h*.5+.18),.17,.34,1.12,wood,true)
    }
    const level=rise-.24
    // Shingled eaves cast a lip over the fascia. Roof seams follow the
    // actual pitch so snow, slate and tidal roofs meet the same gutter.
    const verge=(u,t,dy)=>P(u,level+(peak+.24)*t+dy,k*(h*.5+.85)*(1-t))
    const V=w*.5+.94
    d.quad(verge(-V,0,0),verge(V,0,0),verge(V,0,-.109),verge(-V,0,-.109),shade(roof,.63))
    if(id!==10){
     const rows=Math.ceil(hypot(h*.5+.85,peak+.24)/.82)
     for(let row=0;row<rows;row++){
      const t=row/rows,a=(row+1)/rows
      d.quad(verge(-V,t,.047),verge(V,t,.047),verge(V,a,0),verge(-V,a,0),roof,row%3===0?.91:1)
      d.quad(verge(-V,t,0),verge(V,t,0),verge(V,t,.047),verge(-V,t,.047),roof,.59)
     }
    }
    else d.quad(P(-w/2-.94,level,k*(h/2+.85)),P(w/2+.94,level,k*(h/2+.85)),P(w/2+.94,rise+peak,0),P(-w/2-.94,rise+peak,0),roof)
    box(0,rise-.32,k*(h/2+.66),w+1.94,.46,.48,wood)
    for(let l of [-1,1])d.beam(P((w/2+.92)*l,level,k*(h/2+.85)),P((w/2+.92)*l,rise+peak,0),.21,wood,5)
    const face=(u,v,z)=>P(u,v,k*(h/2+z))
    const pad=(u,v,z,l,m,n,c)=>box(u,v,k*(h/2+z),l,m,n,c,true)
    const front=(mesh,u,b,t,f,z,c)=>mesh.quad(face(u-f,b,z),face(u+f,b,z),face(u+f,t,z),face(u-f,t,z),c)
    const tide=id===14,forge=id===18,joinery=tide?0xe1cea1:forge?0x593827:id===10?0x923d2b:0x573927
    // The existing downpipes now meet a continuous metal trough. The
    // lighter outside roll reads against the dark soffit from below.
    pad(0,rise-.419,.814,w+1.87,.184,.29,iron)
    pad(0,rise-.323,.953,w+1.92,.061,.076,0x7b8480)
    if(tide)tidalFooting(trim,face,pad,w,(u,v)=>H(u,v)-g)
    for(let j=0;j<levels;j++){
     const belt=3.46*j+.57
     pad(0,belt,.017,w+.07,.28,.35,wood)
     if(j)pad(0,belt+.139,.141,w+.076,.075,.196,tide?white:0x986e49)
     const n=Math.floor(w/3.17)
     for(let b=0;b<n;b++){
      const u=(b+.5-n*.5)*w/n,door=j===0&&b===Math.floor(n/2)
      const v=3.45*j+(door?1.54:2.28)
      // Preserve each aperture at distance when the trim batch fades.
      front(d,u,v-(door?1.47:.919),v+(door?1.47:.919),door?.9:.79,.035,0x382925)
      if(door){
       front(trim,u,v-1.34,v+1.34,.75,.208,0x68412b)
       casement120(trim,face,u,v-1.34,v+1.34,.75,.208,.347,joinery,.15,null)
       for(let m=-2;m<=2;m++)front(trim,u+m*.26,v-1.21,v+.25,.118,.215,m%2?0x8a5b3a:0x784932)
       pad(u,v+.77,.231,1.17,.63,.039,glass)
       pad(u,v+.77,.265,.054,.66,.041,joinery)
       for(const h of [-1.13,.276,1.17])pad(u,v+h,.254,1.46,.112,.073,wood)
       pad(u+.52,v-.12,.278,.083,.264,.117,gold)
       // On the downhill side this leaf opens onto a shallow guard balcony.
       // The retaining wall remains continuous; no false stair onto the path.
       const [tx,,tz]=face(u,0,.43),drop=g-H(tx,tz)
       pad(u,.087,.234,1.99,.177,.465,0xa49a84)
       if(drop>.46){
        if(tide)seaBalcony(trim,face,pad,u)
        const rail=forge?iron:wood
        pad(u,.996,.449,1.98,.097,.093,rail)
        pad(u,.308,.449,1.89,.077,.082,rail)
        for(let j=-4;j<=4;j++)pad(u+j*.223,.596,.448,.047+(Math.abs(j)===4?.045:0),.854,.056,rail)
        for(const sign of [-1,1])pad(u+sign*.894,.984,.255,.098,.11,.44,rail)
       }
       // Cantilever braces seat on the two jambs, above head clearance.
       for(const side of [-1,1]){
        const p=u+side*.83
        trim.beam(face(p,2.39,.28),face(p,2.96,.959),.084,wood,5)
        pad(p,2.973,.51,.152,.138,1.029,wood)
       }
       const shed=(p,z)=>face(u+p,3.346-.241*z,z)
       trim.quad(shed(-1.23,0),shed(1.23,0),shed(1.23,1.075),shed(-1.23,1.075),roof)
       pad(u,3.031,1.036,2.47,.134,.109,shade(roof,.69))
       for(const p of [-1.19,1.19])trim.beam(shed(p,0),shed(p,1.067),.065,wood,5)
       continue
      }
      // The seeded warm-room decision is the only draw for a window.
      const lit=r()>.83
      front(trim,u,v-.807,v+.252,.621,.096,lit?0xc57936:0x284452)
      front(trim,u,v+.252,v+.807,.621,.096,lit?0xedb860:0x71969c)
      casement120(trim,face,u,v-.807,v+.807,.621,.096,.248,joinery,.163,tide?0xb4a387:forge?wood:white)
      pad(u,v,.148,.083,1.614,.107,tide?0x695541:white)
      pad(u,v+.25,.155,1.242,.083,.112,tide?0x695541:white)
      if(tide&&!j&&Math.abs(b-Math.floor(n/2))===1)saltBox(trim,face,pad,u,v)
      if(tide)stormLeaves120(trim,face,u,v,(x>20?0x356976:0x336756))
      if(forge||id===2){
       for(let s of [-1,1])front(trim,u+s*.333,v-.807,v+.25,.024,.129,iron)
      }
     }
    }
    for(let j of [-1,1])box((w/2-.23)*j,rise*.5,k*h/2,.38,rise,.31,wood)
    box(k*(w/2+.08),rise*.66,0,.34,2.42,h*.51,wood,true)
    box(k*(w/2+.24),rise*.66,0,.21,2.13,h*.445,glass,true)
    if(id===2||id===10||westCut){
     // The end faces meet the arrival road. Divide the old single sheet
     // into bays inside the existing frame, with a recessed attic vent.
     const coal=id!==10,u=w*.5,mid=rise*.66,l=h*.2225
     const clay=coal?0x77523e:0x7e3928,rib=coal?0x422f29:0xc9b385
     const pad=(y,z,x,m,n,t,c)=>box(k*(u+x),y,z,t,m,n,c,true)
     const panel=(a,b,c,d,X,t)=>{
      const p=(v,z)=>P(k*(u+X),v,z)
      trim.quad(p(a,c),p(a,d),p(b,d),p(b,c),t)
     }
     const bays=coal?5:4,dw=2*l/bays
     for(let j=0;j<bays;j++){
      const a=dw*j-l,b=a+dw,warm=(Math.floor(x*13+z*3)+j)%4===0
      panel(mid-.98,mid+.91,a,b,.35,warm?0xb07743:0x263f46)
      panel(mid+.33,mid+.91,a,b,.363,warm?0xeab66d:0x61828c)
      if(j)pad(mid,a,.425,2.11,.104,.122,rib)
     }
     for(const v of [-1,1])pad(mid,v*l,.424,2.262,.173,.197,clay)
     pad(mid+.29,0,.416,.089,l*2,.111,rib)
     pad(mid-1.08,0,.456,.136,2*l+.474,.761,coal?wood:snow)
     pad(mid+1.098,0,.452,.164,2*l+.527,.792,clay)
     const attic=rise+.817
     panel(attic,attic+1.329,-1.322,1.322,.869,0x322925)
     for(const v of [-1,1])panel(attic+.105,attic+1.211,v*.117,v*1.176,.887,coal?0x415256:0x73919d)
     pad(attic-.019,0,.901,.134,3.157,.191,coal?wood:snow)
     for(let side of [-1,1])trim.beam(P(k*(u+.37),.117,side*(h*.5-.391)),
       P(k*(u+.37),rise-.31,side*(h*.5-.391)),.138,clay,4,.135,false)
     if(levels>1)pad(3.574,0,.352,.222,h-.478,.169,0x553824)
    }
   }
   if(id===6){
    // Turn the village towards the harbour. Terrace courses and shaded
    // galleries follow each house's foundation, not a single flat datum.
    for(let v=.42;v<g-base+.47;v+=.76){
     box(-w*.5-.26,-v,0,.49,.69,h+.5,v>2?0x726451:0x9e9073,true)
    }
    const shadeY=levels>1?rise-3.43:1
    box(-w*.5-.5,shadeY,0,1.3,.25,h*.86,wood)
    if(levels>1){
     box(-w*.5-.82,shadeY+2.58,0,1.74,.22,h*.93,roof)
     box(-w*.5-1.03,shadeY+.92,0,.13,.13,h*.85,white,true)
     for(let j=-5;j<=5;j++)box(-w*.5-1.04,shadeY+.51,j*h*.08,.075,.91,.07,white,true)
    }
    for(const s of [-1,1]){
     box(-w*.5-.31,1.65,s*h*.272,.23,1.77,h*.18,white,true)
     box(-w*.5-.45,1.65,s*h*.272,.08,1.4,h*.15,glass,true)
     box(-w*.5-.62,2.71,s*h*.272,1.12,.22,h*.25,(x|0)%2?0x285348:0x953d27,true)
    }
   }
   box(0,rise+peak,0,w+2.14,.33,.5,shade(roof,.68))
   box(.31*w,rise+peak-1.25,-.21*h,1.31,4.9,1.48,0x984e38)
   // Stepped corbel and two clay pots above the flue. The crowns and
   // dark mouth are seated on the coping, including on steep snow roofs.
   box(.31*w,rise+peak+1.071,-.21*h,1.46,.203,1.64,0xb97351,true)
   box(.31*w,rise+peak+1.263,-.21*h,1.62,.207,1.85,iron)
   for(const sign of [-1,1]){
    const pipe=y=>P(.31*w,rise+peak+y,-.21*h+sign*.39)
    d.beam(pipe(1.362),pipe(1.855),.29,0xa56248,8,.239,false)
    trim.beam(pipe(1.797),pipe(1.913),.287,0xc68d62,8)
    trim.beam(pipe(1.91),pipe(1.924),.193,0x292624,8)
   }
   mark(x,z,w*.95,h*1.15,.78)
   // P and batch.box both turn +X towards -Z. The footprint stores
   // its street bearing towards +Z instead.
   parcel(X+x,Z+z,w+.33,h+.42,base-1,g+rise+peak+.27,-a)
  }
  function stand(x,z,w=4,h=10,pine=false){
   const g=y(x,z)
   if(id===6&&x<126&&z<134&&z>-22)return
   if(g<q.wet(x,z)+.38||hypot(x,z)<21||collision(X+x,g-.15,Z+z,w*.83,h)||point&&hypot(point.u-x,point.v-z)<8)return
   const variety=r()
   if(id===10&&snowLane(x,z)<12.4+w)return
   if(id===10&&pine&&plantSurveyedFir(q,x,z,w,h,variety,grow))return
   if(id===0&&holdTrail(X+x,Z+z,1.85))return
   if(id===1&&abs(x*.5-z*.8660254)<241&&abs(x*.8660254+z*.5)<31+w)return
   grow(X+x,g,Z+z,w,h,pine,variety)
   solid(x,z,h*.047,g-.3,g+h*.54)
  }
  function pier(x,z,l,W,heading=0){
   const s=sin(heading),c=cos(heading),B=1.58
   function P(w,h,k){return [x+w*c+k*s,h,z-w*s+k*c]}
   for(let i=0;i<l;i+=.79){
    d.box(...P(0,B,i),W+.16*r(),.29,.766,pick([0x92643a,0x896043,0xab7447,0x936d53]),heading)
   }
   for(let k=0;k<l;k+=4.74){
    const [u,b,v]=P(0,B,k)
    if(y(u,v)<B)solid(u,v,W*.56,B-.5,B+.15)
    for(let j of [-1,1]){
     const w=j*W*.48,pt=P(w,B,k),base=max(-26,y(pt[0],pt[2]))-.84
     d.beam([pt[0],base,pt[2]],P(w,B+.89,k),.29,wood)
     d.beam(P(w,B+.53,k),P(w,B+.79,k),.34,white)
     solid(pt[0],pt[2],.3,base,B+.89)
     if(k>0&&k<l-5)d.beam(P(w,B-1.84,k),P(-w,B,k),.15,wood)
    }
   }
  }
  function cloth(x,z,w,h,a,color,posts=true){
   const c=cos(a),s=sin(a),g=y(x,z)
   const p=(u,v,k)=>[x+c*u+s*k,g+v,z-s*u+c*k]
   for(let i of [-1,1]){
    const L=h+.16*i
    d.quad(p(i*w*.61,L,-w*.34),p(i*w*.61,L,w*.34),p(0,h+2.27,w*.34),p(0,h+2.27,-w*.34),color)
    for(let j of [-1,1])if(posts){
     let pt=p(i*w*.53,L,j*w*.31)
     d.beam([pt[0],H(pt[0],pt[2])-.52,pt[2]],pt,.12,wood)
     solid(pt[0],pt[2],.165,g-2,g+h)
    }
   }
   mark(x,z,w*.97,w,.6)
  }
  function span(x,z,endX,endZ,top,width,depth,color){
   let L=hypot(endX-x,endZ-z),C=(endX-x)/L,S=(endZ-z)/L
   function P(dx,dy,dz){return [x+dx*C-dz*S,top+dy,z+dx*S+dz*C]}
   const R=L*.435
   for(let k=0;k<22;k++){
    let i=k/22*PI,j=(k+1)/22*PI
    let Q=(a,f,v)=>P(L/2+cos(a)*(R+f),sin(a)*(R+f)*.87-R*.87-width,v*depth/2)
    for(let v of [-1,1]){
     const c=k%3?color:shade(color,.89)
     d.quad(Q(i,0,v),Q(j,0,v),Q(j,width,v),Q(i,width,v),c)
     d.quad(Q(i,v>0?0:width,1),Q(i,v>0?0:width,-1),Q(j,v>0?0:width,-1),Q(j,v>0?0:width,1),c)
     const A=Q(i,width,v),B=Q(j,width,v)
     d.quad(A,B,[B[0],top,B[2]],[A[0],top,A[2]],shade(c,.9))
    }
    const [u,Y,v]=Q(i,0,0);solid(u,v,depth*.53,Y,top+.75)
   }
   for(let t of [0,L]){
    const [u,Y,v]=P(t,0,0),b=H(u,v)
    if(b<top){
     d.box(u,(b+top)/2-1,v,width*2.1,top-b+2,depth+1,color,-Math.atan2(S,C))
     solid(u,v,width*1.22,b-1,top+1)
     d.box(u,top-2.96,v,width*2.48,1.4,depth+2,shade(color,.67),-Math.atan2(S,C))
    }
   }
   d.beam(P(0,.33,0),P(L,.33,0),.67,shade(color,1.11))
  }

  function meadow(x,z,w,h,flowers){
   // The furrows follow the slope, the irregular edges stay a little inside the verge.
   const species=flowers?[0xd74219,0xf2902a,0xb5311b,0xffb130,0xf24014]:[0xa49a3f,0xd5a64c,0xc3a953,0xc6b363]
   const delta=flowers?2.2:3.7,n=Math.floor(w/delta)
   for(let i=0;i<n;i++){
    const tint=pick(species)
    const p=(k,f,up)=>{
     const u=x+delta*(i-n*.5+f)+3.8*sin(k*.071+x),v=z+k
     return [u,y(u,v)+up,v]
    }
    const end=h*(.38+.12*r())
    for(let k=-h*(.41+.11*r());k<end;k+=3.5){
     let border=.13*r()+.79
     d.quad(p(k,0,.08),p(k+3.5,0,.08),p(k+3.5,border,.08),p(k,border,.08),flowers?0x6d7f38:tint,.61+.41*r())
     for(let j=0;j<6;j++){
      let u=k+r()*3,f=r()*.85
      trim.quad(p(u,f,.07),p(u+.62,f,.71*r()+.49),p(u+.47,f+.3,.68),p(u-.14,f+.25,.09),r()>.41?tint:0x788636)
     }
    }
   }
  }
  function palm(x,z,h,radius){
   const Y=y(x,z),a=r()*tau
   if(Y<.29||hypot(x,z)<23||collision(X+x,Y,Z+z,.96,h))return
   const tip=[x+cos(a)*h*.12,Y+h,z+sin(a)*h*.12]
   d.beam([x,Y-1,z],tip,h*.034,0x875536,7,h*.017)
   solid(x,z,.4,Y-.2,Y+h)
   for(let i=0;i<16;i++){
    const angle=tau*i/16+a,w=radius*(.69+r()*.43)
    const p=(j,k)=>[tip[0]+w*(j*cos(angle)-k*sin(angle)),tip[1]+w*(j*(1.23+.21*cos(i*3))-j*j*1.44-abs(k)*.56),tip[2]+w*(j*sin(angle)+k*cos(angle))]
    for(let j=0;j<6;j++){
     const h=j/6,b=h+.15,pal=i%2?0x53792c:0x235c3d
     for(let s of [-1,1]){
      const f=sin((h+.11)*PI)*.118*s
      d.quad(p(h,0),p(b,0),p(b+.09,f*.82),p(h+.09,f),pal,1.42-h*.62)
     }
    }
   }
   mark(x,z,radius,radius,.5)
  }
  if(id===0||id===1){
   if(id===0){
    meadow(-117,66,97,105,false)
    // Farmhouses are aligned to the path and sheltered from the lake wind.
    for(let k=0;k<60;k++)stand(-143+282*r(),-76-60*r(),4+r()*3,10+r()*7)
    for(let k=0;k<17;k++){
     const x=-23+k*3.6,z=-54+sin(k*.28)*4
     if(holdTrail(X+x,Z+z,2.2))continue
     d.box(x,y(x,z)+1,z,.22,2.28,.24,wood)
     if(k>0)for(let h of [1,1.72])d.beam([x-3.6,y(x-3.6,z)+h,-54+sin((k-1)*.28)*4],[x,y(x,z)+h,z],.083,0xb0854e)
    }
   }else if(id===1){
    // One surveyed footprint for the hangars, staging and aircraft.
    // Windbreaks remain outside the taxi line.
    for(let i=0;i<60;i++)stand(-168+320*r(),-111-76*r(),4+r()*5,7+8*r())
   }
  }
  function rustic(i){return i%3===0?red:blue}
  if(id===2){
   for(let k of [-1,1])for(let i=0;i<9;i++){
    const j=i%5,a=i<5?1:0
    farm(k*(65+16*a+3*r()),j*19-53,16,11,-k*PI*.5+r()*.12,pick([slate,0x633932,0x475657]),pick([0x92533b,0xdfbc86,0xbcbcbc]),2+Math.floor(r()*2))
   }
   for(let i=-4;i<=4;i++)farm(i*18,-74+8*sin(i),14,12,r()*.4-.2,slate,0xb06d50,3)
   farm(-38,43,20,13,.54,0x564639,0x97523e,2)
   farm(43,97,19,14,-.29,0x3b5151,0xc79971,3) // behind the new road bore
  }
  if(id===10||id===20){
   const peak=id===10
   for(let side of [-1,1])for(let i=0;i<13;i++){
    const x=side*(40+46*r()),z=-84+159*r()
    if(!peak&&(z<0||x>0&&abs(z-.1333333*x)<22))continue
    farm(x,z,10+r()*9,9+3*r(),r()*.74-.4,peak?snow:slate,pick([wood,0x95483a,0xaa7c51]),r()<.61?2:1)
   }
   if(peak){
    for(let side of [-1,1]){
     farm(side*35,-40,14,10,.12,snow,0xb04827,1)
     for(let i=0;i<25;i++)stand(side*(47+r()*47),30+r()*48,3+r(),11+11*r(),true)
    }
    // The former seven free-standing snow balls used the elevation
    // of another sample. Preserve the seeded farm sequence only.
    for(let k=0;k<9;k++)r()
   }
  }
  // A single plan in dune/orchard owns both the grain stores and homes.
  // At the dry pass the arch is sandstone, and the weather station
  // sits on the lee bank. Their ground support is owned by drycut.
  if(id===23){
   // The real posts and roof are registered by dune/apron52-way.
   mark(-36.3,54.8,11.21,7.612,.369)
  }

  if(id===6){
   const lot=(x,z,w,d,b,t,a)=>parcel(X+x,Z+z,w,d,b,t,a)
   fishingHamlet52(q,trim,lot,solid,stand)
  }
  // The cape dwellings and seaward dyke are surveyed together in east-shelf.
  if(id===14){
   // The old rows stood across the drive. Fruit trees now follow the
   // surveyed side ditches behind the western salt hedge.
   farm(7,-60,24,14,.12,0x304e5e,0xece0ba,2)
   farm(49,-41,19,14,-.4,0x304e5e,0xece0ba,1)
  }
  if(id===15){
   lakeArcade52({d,trim,H,origin,mark,span,lot:(x,z,w,h,b,t,a)=>parcel(X+x,Z+z,w,h,b,t,-a)})
  }
  if(id===18){
   for(let j=0;j<26;j++){
    const a=j*2.4,x=96*cos(a),z=90*sin(a),w=13+r()*5,tone=pick([wood,0xb98449,0x774837])
    if(forgeLane(x,z)<22||x>61&&abs(z)<26)continue
    farm(x,z,w,9,a+.2,slate,tone,1)
   }
   for(let i=0;i<78;i++){
    const x=-121+61*r(),z=-85+177*r(),w=3+r()*5,h=9+8*r()
    if(forgeLane(x,z)>17&&H(x,z)>87.8)stand(x,z,w,h)
   }
  }
  // Low-pass roof silhouettes persist beyond the separately culled fretwork.
  const roof=d.attach(frame,material,'聚落 '+id,true)
  const parts=trim.attach(frame,material,'近景 '+id,true)
  local.push((p,q)=>{
    const reach=(X-p.x)**2+(Z-p.z)**2
    frame.visible=reach<(q?3150:2060)**2
    if(parts)parts.visible=reach<(q?443:233)**2
  })
 }
 return (p,q)=>local.forEach(fn=>fn(p,q))
}
