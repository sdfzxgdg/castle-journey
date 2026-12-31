import {velvetNormals} from './collar77.mjs.js'
// One little hand, from the lining to the tips. All dimensions in the
// neutral fitting pattern are thousandths of a companion's bind unit.
// The driver supplies the five paths, from forefinger to little, then thumb.
// Only the outer surface is shown. Shared edge loops form the four webs.
export const palm77=(()=>{
 const {sin,cos,hypot,sqrt,min,max,abs,PI,exp}=Math
 const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
 const blend=(a,b,k)=>a+(b-a)*k
 // The broad distal arch slopes down to the fifth metacarpal. A flat
 // cylinder gives a straight line where all four fingers used to meet.
 const rows=[[201,84,78],[158,80,74],[112,75,69],[77,68,61],[42,62,53],[22,62,51],
  [5,64,49],[-15,72,46],[-36,80,42],[-60,87,39],[-75,90,37],[-88,87,32],[-103,80,23]]
 const edge=[-.935,-.748,-.507,-.25,0,.25,.507,.75,.938]
 const arc=[.435,.812,.963,1.01,1.021,1.012,.979,.825,.448]
 const shape=(k,n=k<9?k:18-k)=>k===9?[1,0]:k===19?[-1,0]:[edge[n],arc[n]*(k<9?-1:1)]
 const sides=Array.from({length:20},(_,k)=>shape(k))
 const crease=(x,z)=>max(0,1-x*x-z*z)
 const top=rows.length-1
 const outer=[0,0,0,0,0,0,64,70,74,77.4,78.3,78.1,76.9]
 // Compile subdivision rules once. The five separate tips are poles of
 // one closed surface; the thumb exits on the palm side of the first ray.
 function topology(){
  const faces=[],pads=[],fields=[]
  const v=(light=1,pink=0,blend=0)=>{
   pads.push(light*(1+pink*.079+.014*blend),light*(1-.139*pink+.032*blend),light*(1-.108*pink+.057*blend))
   return pads.length/3-1
  }
  const bridge=(a,b,cut=false)=>{
   for(let i=0;i<a.length;i++){
    if(cut&&i>=16&&i<19)continue
    const j=(i+1)%a.length
    faces.push([a[i],a[j],b[j],b[i]])
   }
  }
  const cap=(a,reverse=false)=>{
   const peak=v(reverse?.78:1,reverse?0:.41)
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    faces.push(reverse?[peak,a[j],a[i]]:[peak,a[i],a[j]])
   }
   return peak
  }
  const body=rows.map(([y],j)=>sides.map(([x,z],k)=>{
   if(j>6&&j<9&&k>16&&k<19)return -1
   const thenar=crease((x+.56)/.52,(y+43+14*x)/62)
   const pad=crease((x-.54)/.49,(y+54)/54)
   const inner=max(0,z),creaseA=.97*crease((x+.075)/.7,(y+74+21*x)/13)
   const cover=.163*smooth((y-49)/141)
   const blush=inner*(.105+.59*thenar+.44*pad+.21*smooth((-y-46)/58)+.127*creaseA)
   return v(1-cover-inner*(.048*creaseA+.049*crease(x/.42,(y+47)/45)),blush)
  }))
  const wrist=cap(body[0],true)
  for(let i=0;i<top;i++)bridge(body[i],body[i+1],i>=6&&i<9)
  const l=body[top],web=[l[19],v(.88,.73),v(.90,.7),v(.91,.69),l[9]]
  for(let i=0;i<5;i++){
   const big=i===4,n=big?12:8
   const origin=big?[...body[6].slice(16),body[7][19],body[8][19],...body[9].slice(16).reverse(),body[8][16],body[7][16]]:
    [l[2*i],l[2*i+1],l[2*i+2],web[i+1],l[16-2*i],l[17-2*i],l[18-2*i],web[i]]
   const cs=[],sn=[],rings=[]
   for(let k=0;k<n;k++){
    const t=2*PI*k/n-(big?0:3*PI/4)
    cs.push(cos(t));sn.push(sin(t))
   }
   let last=origin
   for(let m=0;m<12;m++){
    const row=sn.map((z,k)=>{
     const blush=m>=7?.38+.38*max(0,z):m<2?.42:.12
     const nail=!big&&m>=7&&m<11&&z<-.67
     const fold=(m===2||m===5)?max(0,z)*.117:0
     return v((m===0?.924:.992)-fold+(nail?.117:0),blush+fold*1.6,nail?1:0)
    })
    bridge(last,row);last=row;rings.push(row)
   }
   fields.push({origin,rings,cs,sn,peak:cap(last)})
  }
  const N=pads.length/3,list=Array.from({length:N},()=>[]),pairs=new Map()
  const rules=[],ix=[]
  const face=faces.map((loop,j)=>{
   const q=N+j
   rules.push([q,...loop.flatMap(a=>[a,1/loop.length])])
   return loop.map((a,k)=>{
    const b=loop[(k+1)%loop.length]
    const key=min(a,b)*N+max(a,b)
    let e=pairs.get(key)
    if(!e)pairs.set(key,e={a,b,id:N+faces.length+pairs.size,j:q})
    else{
     if(e.b!==a||e.k)throw Error('Palm pattern has a reversed seam')
     e.k=q
    }
    list[a].push(b,q)
    return e.id
   })
  })
  for(const {a,b,id,j,k} of pairs.values()){
   if(k===undefined)throw Error('Palm pattern has a split seam')
   rules.push([id,a,.25,b,.25,j,.25,k,.25])
  }
  for(let i=0;i<N;i++){
   const links=list[i],n=links.length/2
   if(n<3)throw Error('Palm pattern has an unused vertex')
   rules.push([i,i,(n-2)/n,...links.flatMap(j=>[j,1/(n*n)])])
  }
  faces.forEach((loop,j)=>{
   const e=face[j]
   loop.forEach((k,i)=>ix.push(k,e[i],N+j,k,N+j,e[(i+loop.length-1)%loop.length]))
  })
  const count=N+faces.length+pairs.size
  const ops=new Uint16Array(rules.flatMap(([i,...x])=>[3*i,x.length/2,...x.filter((_,k)=>k%2===0).map(a=>3*a)]))
  const ws=new Float32Array(rules.flatMap(([_,...x])=>x.filter((a,k)=>k%2)))
  function smoothSkin(work){
   for(let p=0,k=0;p<ops.length;){
    const i=ops[p++],end=p+1+ops[p++]
    let x=0,y=0,z=0
    while(p<end){
     const j=ops[p++],w=ws[k++]
     x+=work[j]*w;y+=work[j+1]*w;z+=work[j+2]*w
    }
    work[i]=x;work[i+1]=y;work[i+2]=z
   }
  }
  const tint=new Float32Array(count*3)
  tint.set(pads);smoothSkin(tint)
  const form=new Float32Array(count*3),area=new Float32Array(count*3)
  const map=(n,x,y,z,r=0)=>{
   if(n<0)return
   form[n*3]=x;form[n*3+1]=y;form[n*3+2]=z;area[n*3]=r
  }
  for(let j=0;j<rows.length;j++)for(let k=0;k<20;k++)map(body[j][k],sides[k][0],-rows[j][0]/107,sides[k][1])
  map(wrist,0,-2,0)
  for(let i=1;i<=3;i++)map(web[i],i/2-1,1,0)
  for(let f=0;f<5;f++){
   const {rings,cs,sn,peak}=fields[f]
   for(let j=0;j<12;j++)for(let i=0;i<cs.length;i++){
    map(rings[j][i],cs[i],j/12,sn[i],f===4?.54:1)
   }
   map(peak,0,1,0,1)
  }
  smoothSkin(form);smoothSkin(area)
  const uv=new Float32Array(count*4)
  for(let i=0;i<count;i++){
   uv[i*4]=form[i*3];uv[i*4+1]=form[i*3+1];uv[i*4+2]=form[i*3+2];uv[i*4+3]=area[i*3]
  }
  return {N,count,ix,tint,body,wrist,web,fields,smoothSkin,uv}
 }
 let cache

 // The creases are fixed to the skin pattern in the neutral hand, so the
 // hand can turn over or close without sliding a screen-space decal.
 const ink=`
 varying vec4 palmSite77;
 float softLine77(float distance77,float size77){
  float aa=max(.0025,fwidth(distance77)*.68);
  return (1.-smoothstep(.0,size77+aa,abs(distance77)))*size77/(size77+aa*.62);
 }
 vec3 shadePalm77(){
  vec3 p=palmSite77.xyz;
  float digit=smoothstep(.6,.97,palmSite77.w);
  float front=smoothstep(.14,.83,p.z);
  float back=smoothstep(.23,.87,-p.z);
  float x=p.x,t=p.y;
  float palm=front*(1.-smoothstep(.0,.26,palmSite77.w));
  float rise=smoothstep(.013,.16,t);
  float fall=1.-smoothstep(.94,1.09,t);
  float soften=rise*fall;
  float curve=softLine77(x+.474+.235*cos(5.4*t+.72),.044);
  curve*=smoothstep(.13,.28,t)*(1.-smoothstep(.64,.821,t));
  float fold=softLine77(t-.733+.047*x+.142*x*x,.024);
  fold*=smoothstep(-.41,-.12,x)*(1.-smoothstep(.594,.835,x));
  float hollow=1.-smoothstep(.07,.57,length(vec2(x-.119,1.84*(t-.45))));
  float j=abs(x);
  float joint=softLine77(t-.251-.02*j,.036)+.66*softLine77(t-.507-.018*j,.032);
  float lines=palm*soften*(.223*curve+.204*fold)+digit*front*joint*.209;
  float pink=palm*(.33+.41*smoothstep(.59,.86,t))+.65*digit*front*smoothstep(.49,.81,t);
  vec3 wash=vec3(1.+.044*pink,1.-.171*pink,1.-.079*pink)*(1.-.135*palm*hollow);
  wash*=1.-lines*vec3(.64,.97,.94);
  vec2 nail=vec2(x/.61,(t-.782+.018*x*x)/.146);
  float edge=length(nail);
  float bed=back*digit*(1.-smoothstep(.832,1.09,edge));
  vec3 nacre=mix(vec3(1.139,.931,1.084),vec3(1.18,1.103,1.15),smoothstep(.795,.913,t));
  wash=mix(wash,nacre,bed);
  wash*=1.-back*digit*softLine77(edge-1.,.104)*.23;
  wash+=bed*.082*(1.-smoothstep(.0,.616,length(nail-vec2(-.19,.22))));
  return wash;
 }`
 function tinted(material){
  const hero=material.isShaderMaterial
  const m=hero?material:material.clone()
  m.customProgramCacheKey=()=>hero?'coat-palm77':'companion-palm77'
  m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec4 skin77; varying vec4 palmSite77;\n'+s.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){palmSite77=skin77;')
   s.fragmentShader=ink+'\n'+(hero?s.fragmentShader.replace('c*dye,1.','c*dye*shadePalm77(),1.'):
    s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=shadePalm77();'))
  }
  return m
 }
 function create(T,material,label){
  const {N,count,ix,tint,body,wrist,web,fields,smoothSkin,uv}=cache??=topology()
  const V=()=>new T.Vector3()
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(tint,3));g.setIndex(ix)
  g.boundingSphere=new T.Sphere(V(),.37)
  g.setAttribute('skin77',new T.BufferAttribute(uv,4))
  const mesh=new T.Mesh(g,tinted(material));mesh.name=label;mesh.receiveShadow=true
  const paths=fields.map(()=>Array.from({length:13},()=>Object.assign(V(),{w:0,d:0})))
  const arm=V(),ax=V(),az=V(),base=V(),v=V(),u=V(),tangent=V(),q=new T.Quaternion()
  const up=V().set(0,1,0),rot=new T.Quaternion(),heelCenter=V(),delta=V(),control=V()
  const rest=new Float32Array(N*3),out=pos.array
  const set=(id,x,y,z)=>{rest[3*id]=x;rest[3*id+1]=y;rest[3*id+2]=z}
  const get=(vec,id)=>vec.fromArray(rest,3*id)
  // Bend the wrist down into the dominant flexion axis, taper the heel
  // and add a thenar and hypothenar eminence around a shallow central cup.
  function surface(bulk,armScale,baseX=0,baseZ=0,overhand=false){
   q.setFromUnitVectors(up,arm.normalize())
   const over=smooth((paths[0][0].x-paths[0][3].x-8)/24)
   heelCenter.set(0,-60,0)
   let lastY=-60
   for(let j=top;j>=0;j--){
    const [y,w,h]=rows[j],s=smooth((y+43)/182),wristY=y>0?y*armScale:y
    const across=smooth((-y-14)/92),reach=smooth((-y-43)/66)
    if(y>=-60){
     rot.identity().slerp(q,smooth((.5*(y+lastY)+43)/182))
     heelCenter.addScaledVector(delta.copy(up).applyQuaternion(rot),wristY-lastY)
     lastY=wristY
    }else heelCenter.set(0,-60,0)
    rot.identity().slerp(q,s)
    for(let k=0;k<20;k++){
     const id=body[j][k]
     if(id<0)continue
     const [x,z]=sides[k]
     const thenar=crease((x+.62+.0021*y)/.603,(y+38+11*x)/63)
     const heel=crease((x-.603)/.5,(y+51)/56)
     const arch=crease(x/.62,(y+59)/44)
     const oblique=crease((x+.131)/.787,(y+76+16*x)/14)
     const pads=.5+.5*cos((x+.25)*4*PI)
     const ridge=reach*pads
     let X=x*w*bulk+across*(.82-1.9*x*x)+baseX*across
     let Y=wristY+reach*(2.8*x+2.2*max(0,x)+2.2*x*x-3.1*ridge)
     let Z=z*(h+3.3*ridge)+8.9*across*x*x+baseZ*across
     if(z>0)Z+=z*(16.4*thenar+9.8*heel-8.3*arch-4.9*oblique+7.8*ridge)
     else Z-=reach*2.28*pads
     // Carry the knuckle arc toward the current proximal phalanges.
     if(j>=9){
      const zone=k===9?8:k===19?0:k<9?k:18-k
      const i=min(3,zone>>1),a=paths[max(0,((zone-1)>>1))][0],b=paths[i][0]
      const dx=(a.x+b.x)*.5-(max(.5,min(3.5,zone/2))-2)*39.5
      const dy=(a.y+b.y)*.5+116,dz=(a.z+b.z)*.5-7
      const bend=reach*(j===top?.774:.42)
      if(k===9||k===10||k===8)X-=reach*(k===9?5:2.7)
      
      X+=dx*bend;Y+=dy*bend;Z+=dz*bend
      if(x<-.45){
       const open=over*smooth((-x-.48)/.417)*smooth((-y-41)/62)
       Y+=open*14;X+=open*4.3
      }
     }
     if(overhand&&j>=10){
      // Round the knuckle arch over the handle. The webs move with the
      // metacarpals, so the back of the palm carries the weight as a fist.
      const edge=abs(x),tip=j===top,weight=j===10?.54:j===11?.91:1
      const a=(tip?.692:j===11?.245:-.17)-.113*x*x
      const radius=(tip?42:j===11?48:58)-z*(tip?21:j===11?26:34)
      Y=blend(Y,-93-sin(a)*radius,weight)
      Z=blend(Z,72-cos(a)*radius-4.9*edge*edge,weight)
      X=blend(X,78*x,weight*.67)
     }
     if(material.isShaderMaterial&&j>=6&&x>.33){
      const angle=paths[3][0].x-58
      X=blend(X,x*outer[j]+angle*.51*reach,smooth((x-.33)/.53))
     }
     v.set(X,Y-(y>=-60?wristY:-60),Z).applyQuaternion(rot).add(heelCenter)
     set(id,v.x,v.y,v.z)
    }
   }
   v.copy(heelCenter).addScaledVector(arm,9)
   set(wrist,v.x,v.y,v.z)
   for(let k=1;k<4;k++){
    const a=paths[k-1][0],b=paths[k][0]
    const r=body[top]
    get(v,r[k*2]).add(get(u,r[18-2*k])).multiplyScalar(.5)
    set(web[k],blend(v.x,(a.x+b.x)/2,.66),v.y-(overhand?3.7:1),v.z*.52+(a.z+b.z)*.24)
   }
   for(let i=0;i<5;i++){
    const {origin,rings,cs,sn,peak}=fields[i],big=i===4,path=paths[i]
    base.set(0,0,0)
    for(let k=0;k<origin.length;k++)base.add(get(v,origin[k]))
    base.multiplyScalar(1/origin.length)
    get(ax,origin[big?0:3]).sub(get(v,origin[big?6:7])).normalize()
    const end=path[12]
    set(peak,end.x,end.y,end.z)
    for(let m=0;m<12;m++){
     const r=path[m]
     if(big&&m<6)continue
     tangent.subVectors(path[m+1],m?path[m-1]:path[0]).normalize()
     if(abs(ax.dot(tangent))>.973)ax.set(0,1,0)
     az.crossVectors(tangent,ax).normalize();ax.crossVectors(az,tangent).normalize()
     let width=r.w,thick=r.d
     if(!big){
      if(i)width=min(width,.517*max(18,r.x-paths[i-1][m].x))
      if(i<3)width=min(width,.517*max(18,paths[i+1][m].x-r.x))
     }
     for(let k=0;k<cs.length;k++){
      const p=cs[k],t=sn[k]
      const nail=(!big&&t<-.69&&m>6&&m<11?1.06:1)
      const X=p*width,Y=t*thick*nail
      set(rings[m][k],r.x+ax.x*X+az.x*Y,r.y+ax.y*X+az.y*Y,r.z+ax.z*X+az.z*Y)
     }
    }
    if(big){
     // Skin spans the buried metacarpal. Join the visible thumb only
     // once it clears the palm, through an oval web with no inner stump.
     tangent.subVectors(path[7],path[5]).normalize()
     for(let k=0;k<12;k++){
      get(u,origin[k]);get(v,rings[6][k])
      const distance=v.distanceTo(u)
      control.copy(v).addScaledVector(tangent,-distance*.43)
      for(let m=0;m<6;m++){
       const t=(m+1)/7
       delta.copy(u).multiplyScalar((1-t)*(1-t)).addScaledVector(control,2*t*(1-t)).addScaledVector(v,t*t)
       const fullness=sin(t*PI)
       set(rings[m][k],delta.x-fullness*3.3,delta.y,delta.z+fullness*(3+smooth((path[6].x+42)/13)*5))
      }
     }
    }
   }
   out.set(rest);smoothSkin(out)
  }
  function present(sx,sy,sz,hero=false){
   const reverse=(hero?-1:1)*sx*sy*sz<0
   for(let i=0;i<out.length;i+=3){
    const x=out[i],z=out[i+2]
    out[i]=(hero?z:x)*sx;out[i+1]*=sy;out[i+2]=(hero?x:z)*sz
   }
   if(!!mesh.userData.reverse!==reverse){
    const a=g.index.array
    for(let j=0;j<a.length;j+=3){const i=a[j];a[j]=a[j+1];a[j+1]=i}
    mesh.userData.reverse=reverse;g.index.needsUpdate=true
   }
   pos.needsUpdate=true
   if(hero)velvetNormals(g);else g.computeVertexNormals()
  }
  return {mesh,arm,paths,surface,present,out,fields}
 }
 return {create}
})()

