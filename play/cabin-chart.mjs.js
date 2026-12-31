import {atlasHeight,data} from './atlas.mjs.js'
// Draw from the installed height field, without labels, guessed destinations
// or imported imagery. North remains at the top of the sheet. The amber vane
// rides over the same coordinates as the moving hull and its compass.
let chartSource,chartTexture
const {sin,cos,PI,abs,max,min,floor}=Math
function palette(T){
 if(chartSource===data&&chartTexture)return chartTexture
 const w=384,h=268,n=w*h,relief=new Float32Array(n),bytes=new Uint8Array(n*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w*11200,z=(1-(j+.5)/h)*7800
  relief[j*w+i]=data?atlasHeight(x,z):-2
 }
 let seed=581
 const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const ix=j*w+i,v=relief[ix]
  const dx=relief[j*w+max(i-1,0)]-relief[j*w+min(i+1,w-1)]
  const dz=relief[max(0,j-1)*w+i]-relief[min(h-1,j+1)*w+i]
  const grad=min(36,max(-41,(dx+.56*dz)*1.2))
  const line=abs(((v+2400)/52)-Math.round((v+2400)/52))
  const stain=11*(rnd()-.5)+4*sin(.2*i)*sin(.1*j)+3*cos(i*.16+j*.048)
  const grid=i%48===0||j%44===0?13:0
  const edge=min(i,w-1-i,j,h-1-j)
  const coast=v<=0&&(relief[ix-1]>0||relief[ix+1]>0||relief[ix-w]>0||relief[ix+w]>0)
  const base=edge<2||coast?[85,75,52]:v<=0?[142,169,151]:v<80?[218,191,132]:v<160?[167,168,104]:v<270?[163,143,87]:[153,119,75]
  for(let q=0;q<3;q++)bytes[ix*4+q]=min(255,max(1,base[q]+stain-grid+(v>0?grad-(line<.034?23:0):.16*grad)))
  bytes[4*ix+3]=255
 }
 const tex=new T.DataTexture(bytes,w,h);tex.colorSpace=T.SRGBColorSpace
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
 chartSource=data;chartTexture=tex;return tex
}
export function chart(T,g,x,y,z,w,d){
 const map=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:palette(T),roughness:.97,side:T.DoubleSide}))
 map.position.set(x,y,z);map.rotation.set(PI/2,PI,0);g.add(map)
 const pin=new T.Group();pin.name='航圖・航向';g.add(pin)
 const trim=new T.Mesh(new T.CylinderGeometry(.026,.026,.004,22),new T.MeshStandardMaterial({color:0x542e21,roughness:.67}))
 pin.add(trim)
 const disk=new T.Mesh(new T.CylinderGeometry(.019,.021,.012,20),new T.MeshStandardMaterial({color:0xf49e37,emissive:0x9e4918,emissiveIntensity:.26}))
 pin.add(disk)
 const arrow=new T.Mesh(new T.ConeGeometry(.012,.038,5),new T.MeshStandardMaterial({color:0x802b1e}))
 arrow.position.set(0,.004,-.026);arrow.rotation.x=-PI/2;pin.add(arrow)
 pin.scale.setScalar(min(1,w))
 return s=>{
  pin.visible=Number.isFinite(s.x+s.z+s.yaw)&&s.x>=0&&s.x<=11200&&s.z>=0&&s.z<=7800
  pin.position.set(x+w*(.5-s.x/11200),y+.004,z+d*(.5-s.z/7800));pin.rotation.y=s.yaw
 }
}
