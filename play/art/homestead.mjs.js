// The same alignments set the stone path width, control its vegetation,
// and guide a visitor. E is optional. Both doors are always open.
const {abs,hypot,max,min,cos,sin}=Math
export const refuge={x:1462,z:6428,y:79.7,w:13.6,d:10.2}
export const cots=[
 // centre, bearing, width/depth, eaves, plaster, roof and shutter
 [1426,6483,.952,14.2,9.8,6.31,0xe2c294,0x535765,0x5c7560],
 [1404,6472,.403,12.9,8.7,3.77,0xd6a575,0x8a4e36,0x41767b],
 [1577,6589,2.861,16.5,9.35,4.23,0xe1bd86,0xa84b2d,0x476464],
 [1422,6402,.317,11.3,8.83,4.19,0xf1d399,0x9d4833,0x716141],
 [1385,6433,-.173,14.13,9.35,5.97,0xe2cf9c,0x7c4b3d,0x65503f],
 [1360,6455,.983,11.13,7.6,4.198,0xbf926c,0x505557,0x41392f],
 [1462,6428,0,13.6,10.2,3.91,0xc7a470,0x8b4d39,0x4c6b65]
]
export const heaths=[
 [[1476,6494],[1472.4,6483.6],[1469,6475],[1468.5,6466],[1465,6456],[1461.5,6449],[1462,6433.4],[1462,6423.1],[1461.4,6418.3],[1458,6407.5],[1454.9,6397.6],[1449.85,6390.9],[1446.6,6383.6],[1444.5,6379.65]],
 [[1469,6475],[1459,6479],[1450.9,6483.6],[1444,6488],[1438,6490],[1430.85,6486.5]],
 [[1461.4,6418.3],[1446,6416],[1436,6411.9],[1425.1,6408.17]],
 [[1575,6512],[1578,6526],[1579.2,6545.8],[1582.6,6559.8],[1582.3,6570.1],[1578.8,6583.68]],
 [[1582.3,6570.1],[1596.6,6578],[1601.9,6581.7]]
]
const segments=heaths.flatMap(path=>path.slice(1).map(([x,z],i)=>{
 const [a,b]=path[i],u=x-a,v=z-b
 return [a,b,u,v,1/(u*u+v*v)]
}))
export function lane(p,q){
 if(p<1412||p>1613||q<6368||q>6595)return 9999
 let m=1e6
 for(const [x,z,u,v,k]of segments){
  const a=p-x,b=q-z
  if(abs(a)>25||abs(b)>25)continue
  const t=max(0,min(1,(a*u+b*v)*k))
  m=min(m,(a-t*u)**2+(b-t*v)**2)
 }
 return Math.sqrt(m)
}
const bases=cots.map(([x,z,a,w,d])=>[x,z,cos(a),sin(a),w*.5,d*.5])
export function atCot(x,z,margin=0){
 if(x<1330-margin||x>1600+margin||z<6383-margin||z>6607+margin)return false
 for(const [X,Z,c,s,w,d]of bases){
  const u=x-X,v=z-Z
  if(abs(u*c-v*s)<w+margin&&abs(u*s+v*c)<d+margin)return true
 }
 return false
}
export const holdTrail=(x,z,m)=>atCot(x,z,m+1.3)||lane(x,z)<m+1.77
export const refugeIn=p=>abs(p.x-1462)<7.23&&abs(p.z-6428)<6.25&&p.y<84
export function cottageGrade(field){
 for(const [x,z,h,w,d]of [[1462,6428,79.7,12,11],[1426,6483,78.9,11,10],[1577,6589,79.8,10,8],[1422,6402,72.64,9,7]]){
  for(let i=Math.floor(x/8)-4;i<=Math.floor(x/8)+4;i++)for(let j=Math.floor(z/8)-4;j<=Math.floor(z/8)+4;j++){
   const t=min(1,hypot(max(0,abs(8*i-x)-w),max(0,abs(8*j-z)-d))/13.6)
   const a=t*t*(3-2*t),k=1401*j+i
   if(t<1&&field[k]>679)field[k]=Math.round(field[k]*a+10*h*(1-a))
  }
 }
}
export const woolTable={x:1459.17,z:6428.7,y:79.7,label:'牧人小屋・紡線架',look:-1.85,pitch:.132,lea:true}
const water={x:1444.5,z:6379.65,y:66.73,label:'花田湖岸',look:-2.65,pitch:.065,lea:true}
export const winding=(p,elapsed,turned=1e5)=>{
 if(p.x<1408||p.x>1504||p.z<6363||p.z>6516||p.y>98)return null
 if(p.z<=6421.8||turned<1e5)return water
 if(p.z<6449||elapsed>2.24&&elapsed<99999)return woolTable
 return null
}
export const nearWool=p=>refugeIn(p)&&hypot(p.x-1458.143,p.z-6428.36)<2.581
const N=n=>n.toFixed(3)
// Emit a short fixed path only where the field lies. Segment data are
// shared with CPU sampling. U and V stay well-conditioned at grazing angles.
export const chalkLane=`
  if(p.x>1418.&&p.x<1609.&&p.y>6375.&&p.y<6591.){
    float laneCot52=22.;vec2 toPt52,axisCot52;
    ${segments.map(([x,z,u,v])=>`
     toPt52=p-vec2(${N(x)},${N(z)});axisCot52=vec2(${N(u)},${N(v)});
     toPt52-=axisCot52*clamp(dot(toPt52,axisCot52)/dot(axisCot52,axisCot52),0.,1.);
     laneCot52=min(laneCot52,dot(toPt52,toPt52));`).join('')}
    float indent52=.272*(d-.46)+.51*(veinG-.51)+.119*(gravelG-.5);
    float tread52=1.-smoothstep(.548+indent52,1.242+indent52,sqrt(laneCot52));
    vec3 gravel52=mix(vec3(.219,.148,.077),vec3(.62,.482,.322),.59*veinG+.382*d);
    // The cottages have a single foot-worn channel at the gate.
    float drift114=sqrt(laneCot52)-indent52;
    vec4 foot114=vec4(1.,1.-smoothstep(.17,.57,drift114),smoothstep(.49,1.,drift114),0.);
    tread114=mix(tread114,foot114,1.-smoothstep(.54,1.28,drift114));
    diffuseColor.rgb=mix(diffuseColor.rgb,gravel52*(.71+.559*gravelG),tread52*(.96-.153*rain));
  }
`

