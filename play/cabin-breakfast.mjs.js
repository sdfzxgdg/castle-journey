// Countertop scale. Relief on the scored crust and the edge of each egg
// changes the outline as the seated player looks down or eats a serving.
import {table} from './cabin-plan.mjs.js'
import {craft} from './cabin-craft.mjs.js'
const {sin,cos,hypot,max,min,sqrt,abs,PI}=Math
export const place52={x:table.x+.397,y:.9145,z:table.z-.322,scale:.922,base:-.0261}
const sat=x=>max(0,min(1,x)),pow=(x,n)=>Math.sign(x)*Math.pow(abs(x),n)
function surface(T,parent,name,around,along,profile,material,flip=false){
 const g=new T.BufferGeometry(),pos=[],uv=[],rgb=[],idx=[]
 for(let j=0;j<=along;j++)for(let i=0;i<around;i++){
  const [x,y,z,c]=profile(i*2*PI/around,j/along)
  pos.push(x,y,z);uv.push(i/around,j/along);rgb.push(c.r,c.g,c.b)
  if(j===along)continue
  const k=j*around+i,b=j*around+(i+1)%around
  if(flip)idx.push(k,k+around,b,k+around,b+around,b)
  else idx.push(k,b,k+around,k+around,b,b+around)
 }
 for(const [key,size,data] of [['position',3,pos],['color',3,rgb],['uv',2,uv]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,material);mesh.name=name;parent.add(mesh)
 return mesh
}
export function loaf52(T,room,light,m){
 const X=table.x-.119,Z=table.z-.095,base=.945
 let seed=783177
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Rounded cherry cutting board, with the handle on the far side of the loaf.
 m.box(X,.924,Z,.384,.041,.641,0x844422)
 m.box(X,.917,Z+.337,.116,.03,.106,0x66351c)
 m.box(X,.926,Z+.339,.104,.031,.104,0x96552b)
 m.ring(X,.944,Z+.369,.014,.0038,0xa1753e,PI/2)
 for(let j=0;j<8;j++){
  const z=Z+.213-.051*j
  m.rod([X-.141,.945,z-.021],[X+.171,.945,z],.00079,0x602d1c,'oak')
 }
 const dark=new T.Color(0x75351d),gold=new T.Color(0xd88e4a),flour=new T.Color(0xffdfaf)
 function crust(a,v){
  a-=.509*sin(a)
  const u=v*2-1,k=sqrt(max(.0001,1-u**4))
  const fleck=.628*sin(6*a+19*u)+.263*sin(11*a-15*u)+.172*cos(17*a+14*u)
  const dx=.146*k*pow(sin(a),.944)+.0023*fleck*k+.008*sin(5*u)
  const dz=.267*u+.0017*cos(a*4+u*8)*k
  const top=sat((cos(a)-.071)*2.54)
  const crown=.084+.015*k+.102*k*pow(cos(a),.679)+.0027*fleck
  let slash=0,rim=0
  for(const z of [-.161,-.051,.061,.159]){
   const d=dz-z-.334*dx-.031*(dx/.142)**2-.0017*fleck
   const width=.027*max(.32,1-(dx/.15)**2)
   slash=max(slash,sat(1-abs(d)/width)*top)
   rim=max(rim,sat(1-abs(d-width)/.019)*top)
  }
  const dy=max(.0,crown-.015*slash*slash*(3-2*slash)+.0047*rim*rim*(3-2*rim))
  const c=dark.clone().lerp(gold,sat(.36+.225*top+.081*fleck+.037*cos(2*a)-.31*rim))
  c.lerp(flour,.803*sqrt(slash)).multiplyScalar(.917+.148*random())
  return [X+dx,base+dy,Z+dz,c]
 }
 const N=128,noise=new Uint8Array(N*N*4)
 for(let i=0;i<N*N;i++){
  const grain=random()<.034?105:202+random()*53
  noise.set([grain,grain,grain,255],4*i)
 }
 const tex=new T.DataTexture(noise,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,2)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.931,map:tex,bumpMap:tex,bumpScale:.007})
 light?.salon?.bind(mat)
 surface(T,room,'窗邊・割紋酸種麵包',52,86,crust,mat,true)
 for(let i=0;i<17;i++){
  const a=random()*1.91-.95,v=.084+.832*random()
  const [x,y,z]=crust(a,v)
  m.oval(x,y+.001,z,.0034,.002,.0052,i%2?0xc4924f:0xf8ce8a,'linen',0,random()-.5,-a*.57)
 }
 for(let i=0;i<18;i++){
  const x=X+.13+random()*.051,z=Z+(random()-.5)*.522
  m.oval(x,.947,z,.004,.002,.003,i%3?0xd89445:0xdcc381,'linen',.21,i,0)
 }
}
export function skillet52(T,plate,a){
 const egg=new T.Group()
 egg.name=a>0?'右邊煎蛋':'左邊煎蛋'
 egg.position.set(a*.079,0,a*.027);plate.add(egg)
 const m=craft(T,egg,{bevel:false})
 const white=new T.Color(0xfff2cf),edge=new T.Color(0xb04c1e)
 function edgeAt(t,r){
  // The two whites meet in the middle. A rolled lacy edge curls back
  // toward the griddle where the oil runs up the side of the pan.
  const b=.061*sin(5*t+a)+.034*sin(9*t-a)+.022*cos(17*t+3*a)+.012*sin(23*t)
  const dx=(.09+.014*a*cos(t))*(1+b)*cos(t)*r
  const dz=.121*(1+b)*sin(t)*r
  const rise=max(0,hypot(dx+.079*a,dz+.027*a)-.151)*.346
  return [dx,rise,dz,b]
 }
 const rows=[[.001,.009,0],[.37,.011,0],[.58,.013,0],[.77,.011,.046],[.897,.011,.094],
  [.944,.011,.295],[.973,.008,.69],[1,.006,.86],[.996,.002,.676],[.915,0,.321],[.002,0,.082]]
 const shape=(t,u)=>{
  const [r,h,brown]=rows[Math.round(u*(rows.length-1))]
  const [x,rise,z,b]=edgeAt(t,r)
  const fry=sin(17*t+3*a)+.62*cos(23*t+2*a)
  const c=white.clone().lerp(edge,sat(brown*(.953+.226*fry)))
  const y=h+rise+(.042*b+.003*fry)*r*r*sin(PI*u)
  return [x,y,z,c]
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.538,side:T.DoubleSide})
 surface(T,egg,'煎蛋白・焦脆波邊',59,rows.length-1,shape,material)
 m.pot(0,.01,0,.048,.04,0xff9b19,[[0,0],[.82,.02],[.957,.152],[1,.267],[.954,.546],[.822,.755],[.59,.91],[.313,.982],[0,1]])
 for(let j=0;j<16;j++){
  const t=2.395*j+1.81*a,[x,r,z]=edgeAt(t,.744+.132*sin(j*1.82))
  m.oval(x,.012+r,z,.0018,.0017,j%3?.003:.005,j%3?0x3d3322:0x55712d,'linen',0,t)
 }
 for(let k=0;k<2;k++){
  const t=2.755+.263*k+(a<0?.552:0),x=.145*sin(t)-.079*a,z=.175*cos(t)-.027*a
  m.oval(x,.027,z,.017,.022,.021,k?0xbf371a:0xe85122,'clay',0,t)
  for(let j=0;j<3;j++)m.oval(x+.005*cos(t+j*2),.048,z+.005*sin(t+j*2),.007,.0025,.0028,0x53602a,'linen',0,-t-2*j)
 }
 m.bake()
 return egg
}
export function serving52(piece,side,s){
 const progress=s.dish?sat((s.inSeat-.477-(side>0?1.73:0))/.206):0
 // Each serving folds up at the tines; remove it only under the moving fork.
 const v=progress*progress*(3-2*progress)
 piece.visible=v<1
 piece.scale.set(1-.83*v,1-.648*v,1-.826*v)
 piece.position.y=.038*v
}
