// The review sculpt was authored in display space. Undo that single pose
// once, then the live skull drives every feature, including corneas.
export function muzzle81(T,bone){
 const head=new T.Group();head.name='莫納・額骨至吻端';bone.add(head)
 head.rotation.x=-.36
 head.position.set(0,-2.2372917623,-1.1212368086).applyQuaternion(head.quaternion)
 const gaze={value:new T.Vector2()},lenses=[],lids=[]
 const {abs,cos,sin,sqrt,exp,PI,min,max,pow}=Math
 const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x)
 const mix=(a,b,t)=>a+(b-a)*t, sat=x=>max(0,min(1,x)), smooth=(a,b,t)=>{t=sat((t-a)/(b-a));return t*t*(3-2*t)}
 const G=(a,w)=>exp(-(a*a)/(w*w))
 let seed=8074
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),jitter=w=>w*(rand()-.5)
 const xyz=[],rgb=[],tri=[]
 function point(p,c,k=1,u=0,v=0){
  xyz.push(p.x,p.y,p.z);rgb.push(c.r*k,c.g*k,c.b*k)
 }
 function band(first,n,closed=false){
  for(let j=0;j<(closed?n:n-1);j++){
   let a=first+j,b=first+(j+1)%n
   tri.push(a-n,b-n,b,a-n,b,a)
  }
 }
 function patch(n,m,f,closed=false){
  const w=n+(closed?0:1)
  for(let j=0;j<=m;j++){
   const a=xyz.length/3
   for(let i=0;i<w;i++)f(i/n,j/m)
   if(j)band(a,w,closed)
  }
 }
 function tube(fn,r,mat,count=22,bands=8,normal=V(0,0,1)){
  let p,q
  patch(bands,count,(u,t)=>{
   if(u===0){
    p=fn(t)
    const tangent=fn(min(1,t+.001)).sub(fn(max(0,t-.001))).normalize()
    normal=normal.clone().projectOnPlane(tangent).normalize()
    q=tangent.clone().cross(normal)
   }
   const a=u*2*PI,w=typeof r==='number'?r:r(t)
   point(p.clone().addScaledVector(normal,w*cos(a)).addScaledVector(q,w*sin(a)),typeof mat==='function'?mat(t):mat)
  },true)
 }
 function curve(rows,x){
  let i=1
  while(i<rows.length-1&&x>rows[i][0])i++
  const a=rows[i-1],b=rows[i],l=rows[max(0,i-2)],r=rows[min(rows.length-1,i+1)]
  const h=b[0]-a[0],t=sat((x-a[0])/h)
  return a.slice(1).map((_,n)=>{
   const k=n+1
   return mix(a[k],b[k],t*t*(3-2*t))+h*t*(1-t)*((1-t)*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0]))
  })
 }
 // Cross-sections in metres on the original head axis (z, half-width,
 // crown, broadest plane, jaw). Preserve a stop above the shallow bridge.
 const skull=[
  [.78,.041,2.492,2.389,2.29],[.94,.276,2.691,2.40,2.13],
  [1.125,.354,2.738,2.396,2.081],[1.248,.355,2.722,2.398,2.071],
  [1.371,.322,2.682,2.392,2.09],[1.449,.269,2.64,2.361,2.101],
  [1.524,.214,2.579,2.329,2.115],[1.58,.173,2.513,2.302,2.117],
  [1.626,.141,2.431,2.275,2.119],[1.684,.121,2.379,2.233,2.102],
  [1.792,.108,2.315,2.19,2.067],[1.881,.099,2.256,2.159,2.043],
  [1.938,.086,2.217,2.151,2.067],[1.974,.061,2.198,2.153,2.093],
  [1.985,.002,2.169,2.153,2.141]]
 const pupilY=x=>2.452+.362*(abs(x)-.136)
 function relief(y,z){
  const eye=G(y-2.46,.057)*G(z-1.566,.073)
  const malar=G(y-2.344,.07)*G(z-1.526,.115)
  return .018*malar-.016*eye+.023*G(y-2.527,.053)*G(z-1.526,.113)
 }
 function span(y,z){
  const [w,h,m,b]=curve(skull,z)
  const f=(y-m)/(y>m?h-m:m-b)
  return (w+relief(y,z))*sqrt(max(0,1-f*f))
 }
 function skin(x,y){
  let a=1.248,b=1.985
  for(let j=0;j<19;j++){
   const z=(a+b)/2
   if(span(y,z)>abs(x))a=z;else b=z
  }
  return a
 }
 const white=C(0xf1f0ec),smoke=C(0x8f8580),ink=C(0x272021)
 function furColor(x,y,z){
  const a=abs(x),mask=G(y-pupilY(x),.079)*G(a-.15,.10)*G(z-1.553,.114)
  const brow=G(a-.099-.51*(y-2.45),.046)*G(y-2.515,.165)*G(z-1.522,.21)
  const stop=G(a-.059,.03)*G(y-2.391,.124)*G(z-1.658,.136)
  const nostril=G(z-1.962,.076)*G(y-2.144,.073)
  const lip=G(y-2.095,.042)*G(z-1.87,.212)
  const crease=G(a-.176-.38*(2.44-y),.036)*G(y-2.36,.087)*G(z-1.534,.076)
  return white.clone().lerp(smoke,sat(.099+.96*mask+.47*brow+.32*stop+.466*nostril+.418*lip+.291*crease))
 }
 patch(96,114,(u,t)=>{
  const z=mix(.78,1.985,t),[w,h,m,b]=curve(skull,z),a=2*PI*u
  const y=m+cos(a)*(cos(a)>0?h-m:m-b)
  const x=sin(a)*(w+relief(y,z))
  point(V(x,y,z),furColor(x,y,z),.988+.01*sin(71*a+2*z))
 },true)
 // One eyelid aperture per eye. Map the iris onto its bulging cornea in
 // physical eye units, so it sits between the dark rims in every view.

 for(const s of [-1,1]){
  const eye=(u,v)=>{
   const x=.087+.099*u,k=pow(max(0,sin(PI*u)),.969)
   const y=pupilY(x)+.006*(u-.5)+k*mix(-.022,.022,v)
   const z=skin(x,y)+.004+.013*k*(1-(2*v-1)**2)
   return V(s*x,y,z)
  }
  const e=[],f=[],a=[],closed=[]
  for(let j=0;j<=18;j++)for(let i=0;i<=42;i++){
   const p=eye(i/42,j/18),k=e.length/3
   const shut=eye(i/42,.42);shut.z-=.014*sin(PI*i/42)
   closed.push(...shut.sub(p).toArray())
   e.push(...p.toArray());a.push((abs(p.x)-.134)*1.19,p.y-2.452)
   if(i*j)f.push(k-44,k-43,k,k-44,k,k-1)
  }
  const g=new T.BufferGeometry();g.setIndex(f);g.setAttribute('position',new T.Float32BufferAttribute(e,3));g.setAttribute('uv',new T.Float32BufferAttribute(a,2));g.computeVertexNormals()
  g.morphTargetsRelative=true;g.morphAttributes.position=[new T.Float32BufferAttribute(closed,3)]
  const shader=new T.ShaderMaterial({uniforms:{gaze},side:T.DoubleSide,vertexShader:`
   varying vec2 iris;
   #include <morphtarget_pars_vertex>
   void main(){
    #include <morphinstance_vertex>
    #include <begin_vertex>
    #include <morphtarget_vertex>
    iris=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
   }
   `,fragmentShader:`
   uniform vec2 gaze;
   varying vec2 iris;
   void main(){
    vec2 q=iris/.031-vec2(${s>0?'1.':'-1.'}*gaze.x,gaze.y);
    float r=length(q);
    vec3 amber=mix(vec3(.76,.404,.079),vec3(.077,.034,.008),smoothstep(-.67,.54,q.y));
    amber*=.94+.06*cos(23.*atan(q.y,q.x)+sin(r*12.));
    vec3 c=mix(amber,vec3(.025,.016,.010),smoothstep(.779,1.,r));
    c=mix(vec3(.009,.006,.004),c,smoothstep(.467,.553,r));
    c=mix(c,vec3(.96,.91,.78),1.-smoothstep(.078,.148,length(q-vec2(${s>0?'.224':'-.224'},.16))));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
  const lens=new T.Mesh(g,shader);lens.name='琥珀眼 '+s;head.add(lens);lenses.push(lens)
  for(const v of [0,1]){
   const from=xyz.length
   tube(t=>eye(t,v),t=>.00067+(v?.0058:.0034)*pow(sin(PI*t),.55),ink,38,8)
   for(let i=0;i<=38;i++){
    const delta=eye(i/38,.42).sub(eye(i/38,v));delta.z-=.011*sin(PI*i/38)
    for(let j=0;j<8;j++)lids.push([from+3*(i*8+j),delta])
   }
  }
  tube(t=>{
   const x=.181+.027*t,y=2.469+.013*t
   return V(s*x,y,skin(x,y)+.003)
  },t=>.0032*(1-t),ink)
 }
 // Triangular nasal pad with a centre cleft, inset nostrils and lower lip.
 const pad=[[2.110,.004,.002,1.96],[2.118,.032,.021,1.968],[2.146,.059,.039,1.967],[2.171,.069,.047,1.964],[2.19,.068,.041,1.961],[2.209,.052,.029,1.957],[2.22,.018,.013,1.954],[2.221,.002,.002,1.954]]
 patch(58,32,(u,t)=>{
  const y=mix(2.11,2.221,t),[w,d,z]=curve(pad,y),a=2*PI*u,x=w*sin(a)
  const depth=G(abs(x)-.041,.014)*G(y-2.164-.16*(abs(x)-.041),.009)
  const cleft=G(x,.0038)*(1-smooth(2.121,2.16,y))
  const dark=smooth(0,.42,cos(a))*(.018*depth+.005*cleft)
  point(V(x,y,z+d*cos(a)-dark+.0065*G(y-2.183,.028)*max(0,cos(a))),C(0x49464a).lerp(C(0x0d0a09),sat(depth*2+cleft)),.78+.31*t)
 },true)
 for(const s of [-1,1]){
  // The dark edge follows the cheek surface instead of cutting across it.
  const lip=t=>{
   const a=t*PI/2,z=1.955-.204*(1-cos(a)),y=2.104+.042*t*t-.005*sin(t*PI)
   return V(s*(span(y,z)+.0012),y,z)
  }
  tube(lip,t=>.0018+.0041*sin(t*PI)+.0018*t-.0034*smooth(.77,1,t),C(0x3c302b),51,10,V(0,1,0))
  const near=lip(0)
  tube(t=>V(near.x*t,near.y-.004*(1-t),1.955+.023*(1-t*t)),.0033,ink,14,7,V(0,1,0))
  for(const loc of [.338,.482]){
   const fang=lip(loc)
   tube(t=>fang.clone().add(V(s*.004,-.019*t,-.005*t*t)),t=>.0068*(1-t**1.91),C(0xffedce),10,10,V(1,0,0))
  }
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   const z=1.832+.029*i+.011*j,y=2.128+.017*j-.006*i
   tube(t=>V(s*(span(y,z)+.001),y+.003*t,z-.005*t),t=>.0029*sin(PI*t),C(0x766352),5,5,V(1,0,0))
  }
 }
 // Short tapered guards and long cover hairs flow from the central blaze
 // to the temples, then down behind the cheek. Slightly cupped sections.
 function lock(a,b,c,out,w,col,detail=6){
  let centre,axis,n
  patch(3,detail,(v,t)=>{
   if(v===0){
    centre=a.clone().lerp(b,t).lerp(b.clone().lerp(c,t),t)
    const dir=b.clone().sub(a).lerp(c.clone().sub(b),t).normalize()
    n=out.clone().projectOnPlane(dir).normalize()
    axis=n.clone().cross(dir).normalize()
   }
   const edge=v*2-1,k=(1-t**1.13)*(.46+.724*sin(PI*t))
   const p=centre.clone().addScaledVector(axis,edge*k*w).addScaledVector(n,(1-edge*edge)*w*.235*k)
   point(p,col,(.816+.19*smooth(.02,.68,t))*(1-.087*edge*edge))
  })
 }
 for(const s of [-1,1]){
  // Fold the pinna towards the face. The lip rolls over into a continuous
  // dark hollow which is widest in the lower third and closes at the point.
  const ear=(t,u,front=true)=>{
   const width=.128*(.895+.172*sin(PI*t)-.886*t**1.54)
   const x=s*(.215+.055*t+.019*sin(PI*t)+width*u)
   const y=2.543+.438*t-.064*u*pow(1-t,.73)-.005*u*u
   const rim=sqrt(max(0,1-u*u)),bowl=G(u,.59)*G(t-.4,.45)
   const z=1.205+.115*t+.039*sin(PI*t)-.103*u*(1-t)+s*.027*t
    +(front?.135*rim-.092*bowl*rim:-.141*rim)*(1-t**1.3)
   return V(x,y,z)
  }
  patch(40,30,(u,t)=>{
   const a=2*PI*u,x=sin(a),f=cos(a)>0
   const k=f?sat(.86*G(x,.618)*G(t-.43,.51)+.48*smooth(.72,1,t)):.104+.41*t
   point(ear(t,x,f),white.clone().lerp(C(0x493931),k),1-.52*k)
  },true)
  for(let i=0;i<86;i++){
   const t=rand()*.839,u=(rand()<.44?-1:1)*(.55+.443*rand())
   const p=ear(t,u),q=ear(min(.995,t+.067+.131*rand()),u*(.5+.431*rand()))
   lock(p,p.clone().lerp(q,.47).add(V(.011*s,.003,.022)),q.add(V(-s*.016,.012,.025)),V(0,0,1),.003+.009*rand(),C(0xe9e1cf).multiplyScalar(.55+rand()*.468),4)
  }
  for(let i=0;i<140;i++){
   const t=rand(),u=rand(),x=.001+.15*t,y=2.467+.198*u+.039*t+jitter(.042)
   const p=V(s*x,y,skin(x,y)-.023)
   const end=p.clone().add(V(s*(.009+.036*t+jitter(.046)),.061+.043*u+jitter(.048),-.091-.057*t))
   const mid=p.clone().lerp(end,.55).add(V(0,.014,.049))
   lock(p,mid,end,V(s*.173,.31,1),.0035+rand()*.012,C(0xf2efe7).multiplyScalar(.78+rand()*.257),5)
  }
  // A continuous downy bed over the cheekbone. Bend each small family
  // around the mass, shortening the leading hairs near the eye.
  function cheek(t,u){
   const x=.136+.108*t,y=2.204+.318*t,z=skin(x,y)
   const reach=.244+.044*t+.013*sin(10*t)
   return V(s*(x+reach*(1-(1-u)**2)-.047*u*u+.01*sin(16*t)*u),
    y+(.063*t-.115)*u-(.167-.091*t)*u*u,
    z-.073-(.421+.086*t)*u+.079*sin(PI*u))
  }
  patch(30,24,(t,u)=>{
   const p=cheek(t,u)
   p.x-=s*(.177*u**4+.099*(2*t-1)**4+.019)
   point(p,white,.78+.09*t+.026*sin(t*43+u))
  })
  for(let i=0;i<86;i++){
   const t=rand(),u=rand()*.36,len=.44+.53*rand()
   const a=cheek(t,u),end=cheek(t,Math.min(1,u+len))
   a.x-=s*.054
   end.add(V(s*jitter(.052),jitter(.084),jitter(.114)))
   const mid=cheek(t,(u+Math.min(1,u+len))*.5).add(V(s*.032,.034,.028))
   const n=V(s*.82,.12,.56),tone=.74+.18*t+.077*rand()
   lock(a,mid,end,n,.012+.016*rand(),white.clone().multiplyScalar(tone))
   for(let j=0;j<3;j++){
    const off=jitter(.043)
    lock(a,mid.clone().add(V(.012*s,off,.013)),
     end.clone().add(V(s*jitter(.044),off-.038*rand(),jitter(.065))),n,.004+.009*rand(),
     white.clone().multiplyScalar(tone+.13*rand()),5)
   }
  }
  for(let i=0;i<106;i++){
   const t=rand(),u=rand()
   const a=V(s*(.105+.082*t),2.129+.153*t,1.545-.061*u+jitter(.04))
   const end=V(s*(.248+.146*t+jitter(.09)),1.947+.096*t-.138*u+jitter(.08),1.123-.167*u)
   const mid=a.clone().lerp(end,.49).add(V(.092*s,.062,.068))
   lock(a,mid,end,V(.55*s,.136,1),.009+.021*rand(),C(0xefece5).multiplyScalar(.762+.23*rand()))
  }
  // Fine hairs begin inside the cheekbone, crossing the root line
  // of the thicker tufts rather than exposing the ends of the strips.
  for(let i=0;i<257;i++){
   const t=rand(),x=.088+.101*t+rand()*.038
   const y=2.217+.298*t+jitter(.064)
   if(abs(y-pupilY(x))<.046&&x<.202)continue
   const z=skin(x,y),a=V(s*x,y,z-.014)
   const end=cheek(t,.39+.38*rand()).add(V(s*.009,jitter(.078),.017))
   const mid=a.clone().lerp(end,.45).add(V(s*.034,.017,.065))
   lock(a,mid,end,V(.73*s,.06,.71),.003+.009*rand(),furColor(x,y,z).multiplyScalar(.865+.158*rand()),5)
  }
  // Orbital rim below the brow and the thin dark tear line.
  for(let i=0;i<60;i++){
   const t=rand(),x=.057+.135*t,y=2.477+.058*t+jitter(.02)
   const p=V(s*x,y,skin(x,y)-.007)
   const X=x+.086+.072*rand(),Y=y+.037+jitter(.061)
   const q=V(s*X,Y,skin(X,Y)+.009)
   const col=white.clone().lerp(smoke,.59*(1-t)+.214*rand())
   lock(p,p.clone().lerp(q,.5).add(V(.018*s,.028,.032)),q,V(s*.4,.36,.9),.002+.008*rand(),col,5)
  }
  for(let i=0;i<68;i++){
   const t=rand(),x=.071+.113*t,y=2.411+.039*t+jitter(.037)
   const a=V(x*s,y,skin(x,y)-.006)
   const X=x+.036+.046*rand(),Y=y-.085+jitter(.036)
   const end=V(X*s,Y,skin(X,Y)+.003)
   lock(a,a.clone().lerp(end,.518).add(V(.007*s,0,.021)),end,V(s*.5,.1,1),.002+.004*rand(),white.clone().lerp(smoke,.219+rand()*.39),4)
  }
  // Short underfur forms a continuous transition from nose to zygoma.
  // The central blaze narrows at the stop. Grow guard hairs into the
  // outside of the orbital rim without crossing the eyelid aperture.
  for(let i=0;i<655;i++){
   const t=rand(),u=rand(),y=2.154+.539*t,x=.002+u*mix(.104,.293,smooth(2.15,2.425,y))
   if(y>2.54&&x>.182)continue
   const z=skin(x,y)
   if(z<1.314||abs(y-pupilY(x))<.036&&x>.073&&x<.221)continue
   const f=smooth(.034,.189,x),brow=smooth(2.363,2.519,y)
   const X=x+.007+(.022+.054*f)*rand(),Y=y+(.044+.066*rand())*mix(1,-.69,f*(1-brow))+.012*jitter(1)
   if((Y-pupilY(X))*(y-pupilY(x))<.0011 && X>.075&&x<.22)continue
   const Z=skin(X,Y)
   if(Z<1.299||abs(Z-z)>.152)continue
   const a=V(x*s,y,z-.007),b=V(s*(X+x)*.5,(Y+y)*.5,skin((X+x)/2,(Y+y)/2)+.009)
   const c=V(X*s,Y,Z+.0015+.009*rand())
   lock(a,b,c,V(f*.61*s,.25,1),.0012+.0041*rand(),furColor(x,y,z).multiplyScalar(.904+.221*rand()),3)
  }
  // Bridge the cheek line into the chin and veil the old neck seam.
  for(let i=0;i<86;i++){
   const t=rand(),y=2.154+.15*rand(),z=1.444+.191*t,w=span(y,z)
   const a=V(s*(w-.009),y,z),b=V(s*(w+.056),y-.026,z-.071)
   const c=V(s*(w+.089),y-.09-.087*rand(),z-.169-.095*rand())
   lock(a,b,c,V(s,.1,.5),.0025+.008*rand(),white.clone().multiplyScalar(.796+.169*rand()),4)
  }
  for(let i=0;i<56;i++){
   const u=rand(),t=rand(),x=.064+.123*t,y=2.531+.071*u,z=1.368-.112*t
   lock(V(x*s,y,z),V((x+.098)*s,y+.114,z-.117),V((x+.173)*s,y+.076*t-.094*u,z-.218-.133*u),V(s,.7,.4),.008+.014*rand(),C(0xe2dfd8).multiplyScalar(.725+.292*rand()),5)
  }
  // Fold the helix under a pale contour and give the brow a shadowed
  // inner corner. The guard hairs sweep outward from the ear base.
  for(let j=0;j<90;j++){
   const t=rand(),u=rand(),p=ear(t*.945,u<.5?-.927:.939)
   const q=ear(min(.979,t*.945+.102),u<.5?-.751:.754)
   lock(p,p.clone().lerp(q,.57).add(V(.003*s,.016,.033)),q.add(V(0,.01,.011)),V(s*.3,.1,1),.005+rand()*.008,C(0xe5dfd6).multiplyScalar(.72+.213*rand()),4)
  }
  for(let i=0;i<92;i++){
   const u=rand(),t=rand(),x=.151+.164*u,y=2.49+.119*t
   const a=V(s*x,y,1.374-.113*u)
   const b=V(s*(.308+.094*u),y+.087,1.241-.097*u)
   const c=V(s*(.347+.073*u+jitter(.06)),y-.117+.109*t,1.127-.224*u)
   lock(a,b,c,V(s,.4,.65),.006+.015*rand(),C(0xece7e0).multiplyScalar(.707+.311*rand()))
  }
  for(let j=0;j<62;j++){
   const u=rand(),x=.081+.03*u,y=2.437+.015*u
   const X=x+.016+rand()*.021,Y=y-.054-.054*rand()
   const a=V(s*x,y,skin(x,y)-.004)
   const b=V(s*(x+X)*.5,(y+Y)/2,skin((x+X)/2,(y+Y)/2)+.013)
   const c=V(s*X,Y,skin(X,Y)+.001)
   lock(a,b,c,V(.5*s,.04,1),.002+rand()*.003,C(0x867666).multiplyScalar(.64+.83*rand()),5)
  }
  // Crest fine hairs break the arc between the ears.
  for(let i=0;i<51;i++){
   const t=rand(),z=1.05+.346*t,x=.131*rand(),y=curve(skull,z)[1]-.027-.036*x/.131
   const a=V(s*x,y,z),c=V(s*(x+.059*rand()),y+.03+.037*rand(),z-.044-.088*rand())
   lock(a,a.clone().lerp(c,.57).add(V(0,.026,.015)),c,V(.11*s,1,.4),.004+rand()*.013,white.clone().multiplyScalar(.786+.237*rand()),4)
  }
 }
 // Apply the same correction to the pad, jaw, lip line and whisker roots.
 for(let i=0;i<xyz.length;i+=3){
  const z=xyz[i+2],f=smooth(1.641,1.909,z)
  xyz[i]*=1+.126*f
  xyz[i+1]+=.041*f
  xyz[i+2]-=.236*max(0,z-1.636)
 }
 const g=new T.BufferGeometry()
 const closure=new Float32Array(xyz.length),flick=[new Float32Array(xyz.length),new Float32Array(xyz.length)]
 for(const [i,d] of lids)d.toArray(closure,i)
 for(let i=0;i<xyz.length;i+=3){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2],strength=smooth(2.649,2.989,y)*smooth(.086,.207,abs(x))*(1-smooth(1.38,1.52,z))
  const a=flick[x<0?0:1]
  a[i]=Math.sign(x)*strength*.076;a[i+1]=-.048*strength;a[i+2]=-.092*strength
 }
 g.morphTargetsRelative=true;g.morphAttributes.position=[closure,...flick].map(a=>new T.BufferAttribute(a,3))
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(tri);g.computeVertexNormals()
 const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.915,side:T.DoubleSide})
 const m=new T.Mesh(g,fur);m.name='眉弓、頰毛、耳廓與鼻吻';head.add(m)
 head.traverse(n=>{n.layers.enable(7);if(n.isMesh){n.frustumCulled=false;n.castShadow=n.receiveShadow=n===m}})
 return (closed,left,right,look,watch,t)=>{
  const a=m.morphTargetInfluences
  a[0]=closed;a[1]=left;a[2]=right
  for(const lens of lenses)lens.morphTargetInfluences[0]=closed
  gaze.value.set(.30*Math.tanh(look*2)+.045*sin(1.7*t)*(1-watch),-.103*watch+.033*sin(2.86*t))
 }
}
