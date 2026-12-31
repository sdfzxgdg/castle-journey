// Sewn panels follow the body in local metres. Embossing, piping and
// straps are baked into the same garment batch, including the knot.
const {sin,cos,exp,abs,max,min,atan2}=Math
const linen=0xffedcf,bronze=0xd89c48,cord=0x493125
const fade=(h,y,w)=>exp(-((h-y)**2)/(w*w))
export function pleats(m,N,shirt=true){
 const g=m.geometry,{position:p,color:c}=g.attributes
 for(let i=0;i<N;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const a=atan2(x,z),v=shirt?fade(y,-.08,.119)+.54*fade(y,.119,.088):fade(y,-.122,.078)
  const f=shirt?sin(a*13+sin(7*a+.5)+sin(y*17)*.739):sin(y*89+1.72*sin(a*1.42))
  const r=shirt?1+.026*v*f:1+.047*v*f
  const d=shirt?.94+.095*v*f-.154*fade(y,.079,.033):.981+.093*v*f-.219*fade(y,-.181,.019)
  p.setXYZ(i,x*r,y+(shirt?.004:.002)*v*sin(a*6.4),z*r)
  c.setXYZ(i,c.getX(i)*d,c.getY(i)*d,c.getZ(i)*d)
 }
 g.computeVertexNormals();g.computeBoundingSphere()
}

// Each station includes a transverse width vector so that webbing can
// pass over a shoulder, round the coat and tuck into the bag at the hip.
function strap(b,line,color){
 const edges=[[],[]]
 let last
 for(const [x,y,z,dx,dy=0,dz=0] of line){
  const row=[]
  for(let i=0;i<5;i++){
   const u=i*.5-1,h=.003*(1-u*u)*Math.sign(z)
   const q=[x+dx*u,y+dy*u,z+dz*u+h]
   if(i===0||i===4)edges[i/4].push(q)
   row.push(b.pt(...q,color,i===0||i===4?.69:i===1?1.114:.979))
  }
  if(last)b.band(last,row,false)
  last=row
 }
 return edges
}
export function collar(b,{seam},role,trim){
 const post=role===1
 for(const s of [-1,1]){
  const a=[.064*s,.412,.081],b0=[.135*s,.376,.088],c=[s*.078,.317,.153]
  const d=[.108*s,.324,.137],e=[s*.004,.274,.157]
  const f=[.088*s,.358,.124],g=[.021*s,.302,.152]
  b.quad(a,b0,d,f,trim,.89)
  b.quad(f,d,c,g,trim,.784)
  b.quad(a,f,c,e,trim,1.09)
  seam([a,g,e],.0029,post?bronze:linen)
  if(post)seam([b0,d,c],.0023,0xbf9a61)
 }
}
export function apron52(b,{seam,topstitch,sweep},role,hem,waist){
 const bake=role===0,iron=role===4
 const cloth=bake?0xedd8b2:iron?0x70402c:0x2c4147
 const pocket=bake?0xdcbf91:iron?0x814b30:0x43586b,thread=iron?0xbd9564:linen
 // A catenary bib, narrower at the waist, wraps under the ties.
 const rows=[[-.299,hem-.017,.205,.092],[-.285,hem-.006,.205,.092],[-.242,hem-.008,.204,.088],
  [-.187,hem-.014,.192,.085],[-.141,hem-.025,.186,.087],[-.088,waist+.034,.173,.085],
  [-.025,waist+.018,.163,.085],[.041,waist+.016,.15,.094],[.073,waist+.014,.147,.09],
  [.111,.133,.152,.053],[.168,.127,.161,.044],[.248,.124,.17,.036],
  [.289,.119,.166,.038],[.306,.113,.167,.034]]
 function drape(i,u){
  const [y,w,z,d]=rows[i],t=sin((u+.041)*13.63+sin(y*12.19))*.65+.53*cos(u*9.25+y*2.53)
  const l=fade(y,-.225,.179)+.17
  // Ease over the actual thigh envelope: the smith has a broader
  // stance, the kneading apron needs more room lower down. Keep the
  // bib, ties and shoulder tapes fixed as the hem wraps the legs.
  const eased=fade(y,-.207,.157)*max(0,min(1,(.035-y)/.121))
  const give=iron?.008+.047*u*u:bake?.014+.023*u*u:.038+.038*u*u
  return [u*w,y-.011*(1-u*u)+.0052*l*t,z-d*u*u+.008*l*t+eased*give]
 }
 let prev
 for(let j=0;j<rows.length;j++){
  const row=[]
  for(let i=0;i<=20;i++){
   const u=i/10-1,[x,y,z]=drape(j,u)
   const f=.96+.084*sin(u*13.63+sin(y*12.19))-.164*fade(y,.079,.022)
   row.push(b.pt(x,y,z,cloth,j===0||j===13||i===0||i===20?.789:f))
  }
  if(prev)b.band(prev,row,false)
  prev=row
 }
 const line=(i,r)=>Array.from({length:17},(_,j)=>{
  const [x,y,z]=drape(i,(j/8-1)*r)
  return [x,y,z+.002]
 })
 seam(line(13,1),.0037,pocket)
 topstitch(line(1,.956),thread,.014,.00134)
 for(let s of [-1,1]){
  // The tape disappears under the bib rather than meeting it at a point.
  const path=[[.091,.269,.156],[.101,.307,.156],[.111,.359,.119],[.106,.418,.073],
   [.101,.438,.034],[.094,.432,-.042],[.084,.392,-.094],[.078,.313,-.134],[.093,.103,-.135],[.094,.047,-.137]]
  const belt=path.map(([x,y,z])=>[s*x,y,z,.018])
  strap(b,belt,cloth)
  b.ell(s*.099,.281,.157,.0072,.0078,.0046,bronze,9,5)
  const edge=rows.map((_,j)=>drape(j,s))
  seam(edge,.0037,pocket)
  const sash=[[0,.049,.156],[.09,.051,.139],[waist-.018,.052,.109],[waist+.012,.052,.054],[waist+.014,.05,-.028],[waist*.78,.055,-.102],[.063,.057,-.139],[0,.058,-.15]]
  strap(b,sash.map(([x,y,z])=>[s*x,y,z,0,.016]),pocket)
  if(!iron){
   const x=.047*s
   b.ell(x,.059,-.168,.045,.021,.018,pocket,9,5,.137*s)
   sweep([[x*1.41,-.089+.023*s,-.182,.012,.004],[x,-.041,-.16,.018,.004],[.021*s,.044,-.167,.019,.006],[0,.057,-.164,.009,.004]],cloth,7,2,.66,.029)
  }
 }
 b.ell(0,.057,-.17,.022,.019,.017,pocket,9,5)
 let upper
 const welt=[]
 for(const [j,k] of [4,5,6].entries()){
  const row=[]
  for(let i=0;i<=10;i++){
   const u=i/5-1,p=drape(k,u*.489);p[2]+=(j? .018:.009)-.005*u*u
   row.push(b.pt(...p,pocket,j===2?1.13:.93))
   if(j===2)welt.push([p[0],p[1],p[2]+.0029])
  }
  if(upper)b.band(upper,row,false)
  upper=row
 }
 seam(welt,.0042,cloth)
 topstitch(welt.map(([x,y,z])=>[x,y-.011,z]),thread,.011,.00147)
 if(iron)for(let j=0;j<3;j++)b.beam([-.06+j*.032,-.048,.172],[-.073+j*.033,.018+.009*j,.165],.008,0x544e48,6,.005)
}
export function mailstrap52(b,{seam,topstitch}){
 const leather=0x934d27
 const line=[[-.13,.393,.073,.026],[-.119,.377,.116,.022,.012],[-.079,.341,.151,.016,.016],
  [-.033,.293,.174,.017,.016],[.002,.259,.172,.017,.016],[.064,.198,.158,.017,.016],
  [.129,.138,.132,.014,.018],[.169,.107,.104,.012,.019],[.196,.084,.081,.008,.022,-.005],[.223,.063,.051,0,.023,-.003]]
 const reverse=[line[0],[-.136,.42,.024,.025],[-.13,.414,-.062,.025],
  [-.087,.365,-.123,.018,.018],[-.041,.312,-.143,.018,.019],[.046,.215,-.148,.018,.018],
  [.136,.137,-.127,.018,.018],[.202,.065,-.131,.011,.02]]
 for(const [n,strip] of [line,reverse].entries()){
  const edges=strap(b,strip,leather)
  for(const edge of edges)seam(edge,.0031,cord)
  if(!n)topstitch(edges[1].map(([x,y,z])=>[x-.004,y-.005,z+.002]),0xd39150,.017,.00131)
 }
 // Flat keeper over the breast and a raised fastening on the bag.
 const a=[-.044,.246,.178],d=[-.066,.272,.178],c=[-.024,.314,.178],e=[.001,.29,.178]
 seam([a,d,c,e,a],.0044,bronze,6);seam([[-.058,.261,.178],[-.012,.302,.178]],.0035,bronze)
 b.ell(.086,.176,.16,.0045,.0047,.0045,bronze,8,5)
 b.ell(.104,.158,.153,.0045,.0047,.0045,bronze,8,5)
}

// The picker bends after the shared walk cycle has been applied. Evaluate
// only this coat at matrix update, before culling and the shadow pass. The
// waist stays sewn to the chest, while the lower panel hangs in hip space.
// The advancing knee lifts its own side of the pocket and stitched hem.
export function pickerSkirt(T,coat,legs){
 const chest=coat.parent,g=coat.geometry,{position:P,normal:N}=g.attributes
 const axis=new T.Vector3(1,0,0),inverse=new T.Quaternion(),rot=new T.Quaternion()
 const L=rot.clone(),R=rot.clone(),q=rot.clone(),p=axis.clone(),n=axis.clone()
 P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage)
 const rows=[]
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i)
  if(y>=.031)continue
  const t=min(1,(.031-y)/.132),u=min(1,max(0,.5+x/.254))
  rows.push([i,x,y-.024,z,N.getX(i),N.getY(i),N.getZ(i),t*t*(3-2*t),.19+.62*u,min(1,max(0,(z+.009)/.089))])
 }
 g.boundingSphere.radius+=.19
 const update=coat.updateMatrix
 let lastA,lastB
 coat.updateMatrix=function(){
  update.call(this)
  if(!chest.parent.visible)return
  const a=max(0,-legs[0].leg.rotation.x-.109)*.871,b=max(0,-legs[1].leg.rotation.x-.109)*.871
  if(a===lastA&&b===lastB&&rot.equals(chest.quaternion))return
  lastA=a;lastB=b;rot.copy(chest.quaternion)
  inverse.copy(rot).invert()
  L.setFromAxisAngle(axis,-a);R.setFromAxisAngle(axis,-b)
  for(const [i,x,y,z,nx,ny,nz,t,u,f] of rows){
   // Both knees hinge on X. Blend the two thigh rotations in this
   // plane, then ease out the counter-rotation at the waistband.
   q.set((L.x+(R.x-L.x)*u)*f,0,0,1+(L.w-1+(R.w-L.w)*u)*f).premultiply(inverse)
   q.set(q.x*t,q.y*t,q.z*t,1+(q.w-1)*t).normalize()
   p.set(x,y,z).applyQuaternion(q)
   n.set(nx,ny,nz).applyQuaternion(q)
   P.setXYZ(i,p.x,p.y+.024,p.z)
   N.setXYZ(i,n.x,n.y,n.z)
  }
  P.needsUpdate=N.needsUpdate=true
 }
}
