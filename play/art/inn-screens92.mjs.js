import * as T from '../vendor/three.module.min.js'
import {random} from '../sculpt.mjs.js'
const {sin,cos,max,min,PI}=Math, TAU=2*PI
// Four continuous original folding paintings. Palette and layout run across
// hinges; clipping to the twenty-two real apertures is done only on the mesh.
const palettes=[
 ['#224353','#659595','#f8d296','#f6ebbf','#8f9982','#446b6a','#294448','#1f3133','#f1e1ae','#ffb860'],
 ['#813a3b','#df8050','#ffdda2','#ffe790','#c28e67','#78665a','#404f46','#35252a','#fbd0a5','#b02d23'],
 ['#805240','#d0a04d','#f7d898','#ffda81','#a89561','#7e744d','#395457','#312b2a','#e79242','#dd5637'],
 ['#285056','#649a80','#ffdb94','#fbe294','#9c9b70','#50766d','#264e49','#1d3335','#e9c774','#da774f']
]
const W=3072,H=408
function paint(g,k){
 const p=palettes[k],a=random(2721+k*131),pick=l=>l[Math.floor(a()*l.length)]
 const disk=(x,y,r,s,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,s,t,0,TAU);g.fill()}
 const line=(x,y,u,v,c,d)=>{g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const gradient=(y,v,colors)=>{
  const f=g.createLinearGradient(0,y,0,v)
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
 }
 const wash=(y,w,h,c)=>{g.fillStyle=gradient(y,y+h,c);g.fillRect(0,y,w,h)}
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
 g.lineCap='round'
 wash(0,W,H,[p[0],p[1],p[2],p[2]])
 const sx=[820,2201,399,1876][k],sy=[113,108,123,148][k]
 const corona=g.createRadialGradient(sx,sy,39,sx,sy,244)
 corona.addColorStop(0,'#ffe39076');corona.addColorStop(1,'#ffcf5a00')
 disk(sx,sy,244,244,corona);disk(sx,sy,55,55,p[3])
 if(k===0)disk(sx+18,sy-14,49,49,'#539093')
 // Ragged gold ribbons of cloud, torn a little by the wind.
 for(let i=0;i<27;i++){
  const x=a()*W,y=47+a()*142,d=45+168*a()
  g.globalAlpha=.13+.34*a()
  for(let j=0;j<4;j++)disk(x+(a()-.5)*d,y+j*4,d*(.45+.6*a()),1.3+a()*3.1,p[2])
  line(x-d,y+5,x+d*.84,y+5,'#efcd87',1)
 }
 g.globalAlpha=1
 const R=(x,layer)=>{
  const t=x*.006+layer*5.15+k*7.62
  return 179+layer*37+36*sin(t)+14*sin(3*t+.7)+16*sin(1.4*t+2)+6*sin(8*t)+2.9*sin(23*t+1.4)+1.8*cos(t*67)
 }
 for(let layer=0;layer<3;layer++){
  g.beginPath();g.moveTo(-3,284)
  for(let x=-3;x<=W+3;x+=3)g.lineTo(x,R(x,layer)+a()*3)
  g.lineTo(W+4,304);g.lineTo(-4,304);g.closePath()
  g.fillStyle=gradient(95,306,[p[4+layer],p[4+layer],p[2]]);g.fill()
  // Broken downward brush marks on one side of each mountain.
  for(let n=0;n<331;n++){
   const x=a()*W,y=R(x,layer)+4,d=16+46*a()
   g.globalAlpha=.065+.12*a()
   if(y<267&&R(x-20,layer)>y)line(x,y,x-d*.81,y+d,p[7],1+3*a())
  }
  g.globalAlpha=1
  if(layer===1)for(let i=0;i<15;i++){
   const x=a()*W,y=R(x,1)+38
   for(let j=0;j<26;j++){
    const u=x+a()*115,v=y+sin(j)*5
    if(v>254)continue
    const size=3+a()*9
    line(u,v,u+.1,v-size,p[6],1.16)
    for(let d=-1;d<=1;d+=2)line(u,v-size,u+d*size*.32,v-1,p[6],1.66)
   }
  }
 }
 wash(271,W,137,[p[2],p[5],p[6]])
 for(let i=0;i<986;i++){
  const x=W*a(),y=273+a()*130
  g.globalAlpha=.07+.45*a();disk(x,y,3+a()*41,.34+1.1*a(),Math.abs(x-sx)<60+74*a()?p[3]:pick([p[4],p[2],p[6]]))
 }
 g.globalAlpha=1
 // Small ferry and folded sails between reeds. The figure is a brush mark.
 for(let i=0;i<5;i++){
  const x=(i+.48+a()*.217)*W/5,y=282+a()*35,sz=.51+.57*a()
  g.save();g.translate(x,y);g.scale(sz,sz)
  for(const side of [-1,1]){
   g.beginPath();g.moveTo(0,-6);g.lineTo(side*33,-8);g.quadraticCurveTo(side*27,1,0,0);g.fillStyle=p[7];g.fill()
  }
  line(-6,-7,-6,-58,p[7],1.4)
  g.beginPath();g.moveTo(-4,-57);g.quadraticCurveTo(18,-42,17,-14);g.lineTo(-4,-11);g.closePath();g.fillStyle=p[2];g.fill()
  disk(-19,-13,2.41,2.66,p[7]);line(-19,-10,-20,-6,p[7],4.4)
  line(-11,-19,-36,4,p[7],1.27);line(-21,4,16,4,p[3],1.14)
  g.restore()
 }
 function twigs(x,y,t,len,w,depth){
  const q=t+(a()-.5)*.56,dx=cos(q)*len,dy=sin(q)*len,u=x+dx,v=y+dy
  if(x< -134||x>W+134||y< -84||y>H+95)return
  const m=x+dx*.6-13*sin(q),n=y+dy*.6+13*cos(q)
  g.beginPath();g.moveTo(x-w*sin(q),y+w*cos(q));g.quadraticCurveTo(m,n+w,u,v)
  g.quadraticCurveTo(m,n-w,x+w*sin(q),y-w*cos(q));g.fillStyle=p[7];g.fill()
  line(x,y,u,v,p[7],max(1.1,w*.53))
  if(depth>1)line(x,y-w*.23,x+dx*.69,y+dy*.69,'#fbb9597b',max(.56,w*.116))
  if(depth){
   twigs(u,v,q+(a()-.5)*.83,len*(.57+a()*.29),w*.65,depth-1)
   twigs(x+dx*.76,y+dy*.76,t+(a()<.5?-1:1)*(.52+a()*.85),len*.55,w*.59,depth-1)
   if(depth===3)twigs(m,n,t-.64,len*.34,w*.53,1)
  }else{
   for(let j=0;j<8;j++){
    const f=.18+a()*.94,px=x+dx*f+a()*12-6,py=y+dy*f+a()*15-7
    if(k===1||k===0){
     const s=2.1+a()*3,c=pick([p[8],p[9],p[9],'#ffdea4'])
     for(let i=0;i<5;i++){
      const b=i*TAU*.2+f
      disk(px+s*cos(b),py+s*sin(b),s,s*.76,c,b)
     }
     disk(px,py,s*.446,s*.49,p[3])
    }else{
     disk(px,py,6+a()*11,1.2+a()*2.4,pick([p[8],p[9],p[6]]),q+(a()-.5)*2)
    }
   }
  }
 }
 for(let j=0;j<4;j++){
  const dir=j%2===0?1:-1,x=(j>.1?j===1?934:j===2?1542:3056:14)+k*67
  twigs(x,H+9,dir===1?-.984:-2.16,131+37*a(),14+9*a(),5)
 }
 for(let q=0;q<8;q++){
  const x=110+a()*2765,y=43+109*a()
  for(let j=0;j<2+(q%3);j++){
   const u=x+j*28,v=y+12*j+9*cos(j),d=9+7*a()
   for(const s of [-1,1]){
    g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+s*d*.54,v-d*.81,u+s*d,v-d*.36)
    g.quadraticCurveTo(u+s*d*.64,v-d*.51,u,v+3);g.fillStyle=p[7];g.fill()
   }
  }
 }
 // Bleed at edges, flecks of leaf gold and a fine border on the wood side.
 for(let j=0;j<6;j++){
  const x=j*512
  const edge=g.createLinearGradient(x,0,x+512,0)
  for(const [t,c] of [[0,'#27191799'],[.09,'#6631200c'],[.73,'#63321a00'],[1,'#4924117e']])edge.addColorStop(t,c)
  g.fillStyle=edge;g.fillRect(x,0,512,H)
  g.strokeStyle='#efcc7daa';g.lineWidth=1.72;g.strokeRect(x+14,12,484,H-24)
 }
 for(let i=0;i<4096;i++){
  const x=a()*W,y=a()*H
  g.fillStyle=i%3?'#f7d79248':'#20131126';g.fillRect(x,y,.5+a()*3,.5+a()*2)
 }
 wash(0,W,67,['#341920a5','#381b1000']);wash(H-75,W,75,['#381b1000','#2f211cb0'])
 g.restore()
}
let artwork=null
export function panelArt92(group){
 const sheets=group.userData.screens92
 if(!sheets?.length||typeof document==='undefined')return
 if(!artwork){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  if(!g?.ellipse||!g.quadraticCurveTo||!g.createLinearGradient)return
  const scale=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?.625:1
  canvas.width=W*scale;canvas.height=H*4*scale;g.scale(scale,scale)
  for(let k=0;k<4;k++){paint(g,k);g.translate(0,H)}
  artwork=canvas
 }
 const pos=[],uv=[],index=[]
 for(const {row,j,corners} of sheets){
  const n=pos.length/3,x=j/6,v=1-(row+1)*.25,d=.004
  for(const p of corners)pos.push(...p)
  uv.push(x,v+d,x+1/6,v+d,x+1/6,v+.25-d,x,v+.25-d)
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geo=new T.BufferGeometry();geo.setIndex(index)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const map=new T.CanvasTexture(artwork);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,color:0xf6ddbe}))
 m.name='四季絹本・渡舟與飛燕';group.add(m)
}

export function cedarLight92(material,mood,standing){
 material.customProgramCacheKey=()=>'wet-cedar92'
 const paint=`
 uniform float service92;
 uniform vec3 sole92;
 float bell92(vec2 d,vec2 span){
  vec2 q=d/span;float f=1.+dot(q,q);return 1./(f*f);
 }
 float timber92(vec2 p){
  float a=p.x*.83+.131*sin(p.y*5.7)+.21*sin(p.x*1.227-p.y*.38);
  float b=p.y*181.+2.*sin(a)+.51*sin(3.74*a)+.32*cos(p.y*28.+a);
  float smooth92=1.-smoothstep(.34,3.2,fwidth(b));
  return (.053*sin(b)+.036*sin(.414*b+3.21*sin(a)))*smooth92+.047*sin(a*2.9+p.y*17.);
 }
 vec3 receive92(vec3 pos,vec3 base){
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  vec3 v=normalize(cameraPosition-pos);
  vec2 p=pos.xz;float y=pos.y;
  float floor92=abs(n.y),glance=pow(max(0.,1.-abs(dot(v,n))),3.);
  float x=abs(pos.x-4.);
  vec2 pole=vec2(x-6.31,mod(pos.z+.9+2.225,4.45)-2.225);
  vec2 sun92=vec2(abs(x-3.7),min(abs(p.y-.65),min(abs(p.y-6.218),abs(p.y+6.73))));
  float fl=1.-smoothstep(.16,.38,y);
  float aisle=1.-smoothstep(3.,6.,x);
  float steam92=bell92(vec2(x-9.49,p.y+4.26),vec2(2.8,2.34));
  float booth=bell92(p-vec2(7.28,6.05),vec2(1.38,2.26));
  float well=bell92(p-vec2(-.84,5.75),vec2(2.4,2.6));
  float cove=bell92(sun92,vec2(2.78,3.3));
  float walk=bell92(p-sole92.xz,vec2(.37,.318))*(1.-smoothstep(.11,.81,abs(y-sole92.y)));
  float rim=bell92(pole,vec2(1.014))*step(-11.,p.y)*step(p.y,9.57);
  float brass=.32+.68*service92;
  vec3 color=base*(.884+.107*aisle+.093*floor92);
  float row=floor((10.8585-p.y)/.297)+floor((p.x+1.21)/2.664)*3.989;
  vec2 board=mix(vec2(y,n.x*n.x*p.y+n.z*n.z*p.x),p,floor92);
  float grain=timber92(board+fl*vec2(2.451*row,.336*row));
  color*=1.+grain;
  color*=vec3(.86,.814,.844)+.13*aisle+.095*cove;
  float ao=fl*(.49*rim+.27*well+.53*booth+.29*smoothstep(10.5,11.8,x));
  color*=1.-min(.66,ao+.34*walk);
  color+=vec3(1.,.49,.18)*(.059*cove+.066*well+.092*booth+.033*aisle)*brass*(1.-ao);
  color+=vec3(.061,.139,.118)*steam92;
  color+=vec3(.107,.043,.018)*glance*(.38+.42*brass);
  // Position-dependent highlights track the reflection of the closest lamps.
  vec2 exposed=p-v.xz/max(.19,abs(v.y))*min(2.15,max(.0,2.25-y));
  vec2 l=exposed-vec2(6.97,6.05);
  float streak=bell92(vec2(l.x,abs(l.y)-1.39),vec2(.473,.717))
   +.48*bell92(exposed-vec2(.64,5.754),vec2(.49,.859))
   +.45*bell92(vec2(abs(exposed.x-4.)-3.82,exposed.y+.92),vec2(.929,1.283));
  color+=vec3(1.,.579,.239)*streak*(.031+.152*glance+.252*grain)*fl*floor92*brass;
  color*=1.-.23*walk;
  return color;
 }`
 material.onBeforeCompile=s=>{
  s.uniforms.service92=mood;s.uniforms.sole92=standing
  s.vertexShader='varying vec3 plane92;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n plane92=position;')
  s.fragmentShader='varying vec3 plane92;\n'+paint+'\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=receive92(plane92,outgoingLight);\n#include <opaque_fragment>')
 }
}
