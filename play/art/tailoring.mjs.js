// Character-scale pieces in metres. Each moving part remains one indexed mesh.
// The arc of each row follows the skull, hairline, pattern cut or finger bend.
const {sin,cos,exp,pow,abs,PI,sqrt,max,min,sign,floor}=Math,tau=2*PI
const mix=(x,y,f)=>x+(y-x)*f
const sp=(x,p)=>sign(x)*pow(abs(x),p)
export function homespun(T){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.006,side:T.DoubleSide})
 m.customProgramCacheKey=()=>'spun-52b'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 weave52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweave52=position;')
  s.fragmentShader='varying vec3 weave52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 bolts=vec2(weave52.x+.63*weave52.z,weave52.y-.27*weave52.z);
  float thread=1.-smoothstep(.0011,.0032,max(length(dFdx(weave52)),length(dFdy(weave52))));
  vec2 fibre=bolts*vec2(1702.,1953.);
  float selvedge=sin(fibre.y)*.045+cos(fibre.x+.65*sin(fibre.y))*.038;
  float dye=.019*cos(bolts.x*196.+1.3*cos(bolts.y*54.))+.018*sin(bolts.y*326.+cos(bolts.x*62.));
  float clothWeight=1.-.77*smoothstep(.22,.56,diffuseColor.r)*smoothstep(.03,.13,diffuseColor.g);
  diffuseColor.rgb*=1.+clothWeight*(dye*(.33+.67*thread)+thread*selvedge);`)
 }
 return m
}
export function cutters(b){
 // Frame [x,y,z, width, depth, tangent yaw, brightness], from end to root.
 // Cubic interpolation through the stations avoids straight cones and beads.
 function sweep(rows,c,n=10,steps=2,p=1,grain=0){
  let prior
  for(let k=0,N=(rows.length-1)*steps;k<=N;k++){
   const i=min(rows.length-2,floor(k/steps)),u=k/steps-i
   const A=rows[max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[min(rows.length-1,i+2)]
   const cubic=(j,def=0)=>{
    const a=A[j]??def,b=B[j]??def,c=C[j]??def,d=D[j]??def
    return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))
   }
   const x=cubic(0),y=cubic(1),z=cubic(2),w=max(.00008,cubic(3)),d=max(.00008,cubic(4)),a=cubic(5),v=cubic(6,1)
   const row=[]
   for(let j=0;j<n;j++){
    const f=j*tau/n,across=sp(sin(f),p),depth=sp(cos(f),p)
    const q=grain*sin(f*4+.25*sin(y*31))
    row.push(b.pt(x+w*across*cos(a)+d*depth*sin(a)*(1+q*.29),y,z-w*across*sin(a)+d*depth*cos(a)*(1+q*.29),c,v*(1+q-.04*abs(across)+grain*.41*depth)))
   }
   if(prior)b.band(row,prior)
   prior=row
  }
 }
 function seam(points,r,c,n=5){
  for(let i=1;i<points.length;i++)b.beam(points[i-1],points[i],r,c,n,r,false)
 }
 function topstitch(points,c=0xffcf92,span=.013,r=.00098){
  for(let j=1;j<points.length;j++){
   const a=points[j-1],v=points[j].map((k,i)=>k-a[i]),N=max(1,Math.round(Math.hypot(...v)/span))
   const q=t=>v.map((k,i)=>a[i]+k*t/N)
   for(let k=0;k<N;k++)b.beam(q(k+.11),q(k+.69),r,c,3,r,false)
  }
 }
 return {sweep,seam,topstitch}
}
// Features modelled around a separate blink pivot. Coordinates describe an
// adult head at the existing travelling character's scale, relative to the neck.
export function sculptFace(T,b,p={}){
 const {sweep,seam}=cutters(b),{ell}=b
 const {skin=0xffc28d,blush=0xe47755,hair=0x49251c,width=1,jaw=.92,bridge=1,mouth=1,arch=0,age=0,freckles=false,earring=false}=p
 const skinC=new T.Color(skin),rose=new T.Color(blush),flush=skinC.clone().lerp(rose,.43),shadow=skinC.clone().multiplyScalar(.42)
 const station=[
  [-.013,.006,.018,.059],[-.008,.035*jaw,.043,.051],[.003,.062*jaw,.067,.037],[.023,.082*jaw,.086,.025],
  [.047,.09*jaw+.006,.097,.017],[.069,.108,.105,.013],[.082,.113,.107,.012],[.102,.116,.107,.011],
  [.123,.117,.11,.009],[.151,.119,.111,.006],[.185,.118,.108,.002],[.226,.09,.089,-.006],[.256,.046,.048,-.01],[.265,.001,.001,-.01]
 ]
 const G=(x,d)=>exp(-(x*x)/(d*d))
 let prev
 for(let i=0;i<=39;i++){
  const y=-.013+i*.278/39
  const j=max(1,station.findIndex(k=>y<=k[0]+1e-7))
  const A=station[j-1],B=station[j],at=k=>mix(A[k],B[k],(y-A[0])/(B[0]-A[0]))
  const w=at(1)*width,d=at(2),v=at(3),row=[]
  for(let k=0;k<48;k++){
   const a=tau*k/48,n=cos(a),x=w*sp(sin(a),.98),u=x/width,s=abs(u)
   const cheek=G(s-.064,.032)*G(y-.071,.021)*max(0,n)
   const nose=(.013*G(u,.009)*G(y-.076,.013)+.004*G(u,.014)*G(y-.097,.028))*bridge
   const chin=.003*G(s,.026)*G(y-.023,.023)
   const z=v+d*sp(n,.91)+max(0,n)*(nose+chin-.002*G(s-.043,.02)*G(y-.108,.016))+.0033*cheek
   const warm=skinC.clone().lerp(rose,.52*cheek+.14*G(y-.079,.014)*G(x,.018))
   row.push(b.pt(x,y,z,warm,.8+.19*min(1,max(0,(y+.01)*18))-.082*max(0,-n)))
  }
  if(prev)b.band(row,prev)
  prev=row
 }
 const lip=skinC.clone().lerp(new T.Color(0xb54c41),.44)
 for(let s of [-1,1]){
  const X=u=>s*u*width
  ell(X(.109),.086,-.007,.022,.031,.021,skin,12,9)
  ell(X(.116),.086,.008,.011,.019,.006,flush,9,7)
  seam([[X(.114),.076,.014],[X(.12),.088,.014],[X(.115),.096,.013]],.0025,skin)
  if(earring)ell(X(.118),.061,.01,.0053,.0055,.005,0xffca70,9,5)
  const brow=[[.021,.141+arch,.118,.0011],[.035,.147,.114,.0041],[.053,.147-arch,.109,.0035],[.07,.142-arch,.097,.0018],[.079,.137-arch,.091,.00022]]
  for(let j=1;j<brow.length;j++){
   const pt=k=>[X(brow[k][0]),brow[k][1],brow[k][2]]
   b.beam(pt(j-1),pt(j),brow[j-1][3]*(age?1.46:1),hair,6,brow[j][3]*(age?1.46:1),false)
  }
  ell(X(.005),.071,.119+.0079*bridge,.00245,.00123,.0015,shadow,7,4)
  if(freckles)for(let j=0;j<4;j++){
   const x=.056+.006*j,y=.077+.0046*sin(j*4+2*s)
   ell(X(x),y,.013+.106*pow(1-(x/.112)**2,.455)+.004,.0016,.0014,.0014,0xc37458,5,3)
  }
  if(age)for(let j=0;j<2;j++)seam([[X(.067),.09-.006*j,.102],[X(.075),.091-.006*j,.095],[X(.079),.095-.005*j,.091]],.00097,shadow,4)
 }
 const lips=[[-.022,.046+.002*(mouth-1),.1128],[-.014,.043,.1144],[.002,.041,.115],[.014,.043,.1143],[.021,.045+.003*mouth,.1131]]
 seam(lips.map(([x,y,z])=>[x*width,y,z]),.00172,0x873f37)
 ell(.002,.037,.1133,.011,.00273,.0018,lip,10,4)
}
export function brightEyes(b,p={}){
 const {width=1,iris=0x734527,lid=0x362021,eyeScale=1,tilt=0,old=false}=p
 for(let s of [-1,1]){
  const place=(u,v,l=0)=>[s*(.044*width+u),v+tilt*u,-.0021-.396*u/width-u*u*4-v*v*4+l]
  let prior
  const edge=[]
  for(let i=0;i<=14;i++){
   const f=i/14,u=(f-.5)*.0465*eyeScale,h=pow(max(.000001,sin(f*PI)),.68)
   const row=[]
   const lo=-(old?.007:.0118)*eyeScale*h,hi=(old?.011:.01416)*eyeScale*h
   for(let j=0;j<=6;j++){
    const v=mix(lo,hi,j/6),curve=.0043*sin(j/6*PI)*h
    row.push(b.pt(...place(u,v,.0009+curve),0xfff2db,.93-.225*pow(j/6,4)))
   }
   if(prior)b.band(s>0?prior:row,s>0?row:prior,false)
   prior=row
   edge.push([place(u,hi,.0023),(.00045+.00286*h)*(1+.16*s),place(u,lo,.0017)])
  }
  for(let j=1;j<edge.length;j++){
   b.beam(edge[j-1][0],edge[j][0],edge[j-1][1],lid,6,edge[j][1],false)
   if(j>8)b.beam(edge[j-1][2],edge[j][2],.00091,0x975540,4,.00093,false)
  }
  const eye=(x,h,a,w,y,d,c)=>b.ell(...place(x,h,a),w,y,d,c,16,9,s*.36)
  const r=eyeScale*(old?.8:.958)
  eye(-.001,.0018,.005,.012*r,.0139*r,.0036,lid)
  eye(-.001,.0001,.0065,.0108*r,.0118*r,.0032,iris)
  eye(-.001,.003,.008,.00845*r,.0101*r,.0029,0x26191c)
  eye(-.0039*s,.0085,.011,.00325*r,.00365*r,.0012,0xfffcf1)
  eye(.004*s,-.0043,.0106,.00136*r,.00134*r,.00085,0xfbc56b)
 }
}
