import {batch,random,tau} from '../sculpt.mjs.js'
const {sin,cos,abs,hypot,min,max,atan2}=Math
// Visually split the continuous structural ring with overgrown collapsed bays,
// hollow buttresses, waterfalls and much smaller terminal leaf clusters.
export function cascades(T,root,tiers,stone,wood,leaf,stop,infills){
 const r=random(31415),moss=[0x284a32,0x3d6a34,0x6d8d3d,0x57772e]
 const at=(a,d,y)=>[d*sin(a),y,d*cos(a)],fall=batch(),spark=batch()
 for(let j=0;j<31;j++){
  const a=j*2.4,k=j%(tiers.length-1)+1,[R,y]=tiers[k],low=tiers[k-1][1]
  if(cos(a-.497)>.96&&k<3)continue
  const bank=.047+r()*.08
  for(let n=0;n<10;n++){
   const v=(n-5)/5,A=a+v*bank,d=R+2+r()*4
   const L=(y-low)*(.21+.59*(1-v*v))*(.37+.63*r())
   let p=at(A,d-6,y+4)
   for(let i=0;i<5;i++){
    const q=at(A+sin(i+j)*.005,d+3*sin(i*.6),y+2-L*(i+1)/5)
    wood.beam(p,q,3.98-.76*i,0x5f5135,6,3.3-.75*i)
    leaf.ell(...q,6.7-i,6+4*r(),5.7-i*.65,moss[(i+j+n)%4],7,4,A,.26)
    p=q
   }
  }
  if(j%4)continue
  let p=at(a,R+3,y-1),w=8
  for(let i=1;i<=15;i++){
   const u=i/15,d=R+4+30*Math.sqrt(u)
   let q=at(a,d,y-1-(y-low)*u)
   fall.beam(p,q,w,0xb7e4dc,9,w*.93)
   for(let l=0;l<3;l++)spark.ell(...at(a+(r()-.5)*.053,d+4*r(),q[1]+r()*5),.52,1+3*r(),.51,0xfafff1,5,3)
   w*=.93;p=q
  }
  for(let i=0;i<14;i++)fall.ell(p[0]+17*(r()-.5),low+.3,p[2]+16*(r()-.5),4+5*r(),2+r()*5,6,0xe0ffff,7,5)
 }
 // Split the top silhouette into uneven sprays instead of a row of identical crowns.
 for(let j=0;j<55;j++){
  const a=tau*r(),W=228+97*r(),y=1494+42*sin(a*3)+32*r()
  const anchor=at(a,W*.73,y-19),tip=at(a,W,y+22)
  wood.beam(anchor,tip,10,0x59452b,7,4)
  for(let i=0;i<9;i++){
   const d=r()*42,A=i*2.4,x=tip[0]+sin(A)*d,z=tip[2]+cos(A)*d,h=tip[1]+r()*33-.37*d
   infills.push([x,h,z,18+17*r(),14+10*r(),22+18*r(),moss[(i+j)%4],A])
  }
  stop(tip[0],tip[2],42,y-5,y+59)
 }
 for(let j=0;j<19;j++){
  const a=.73+j*2.4,[R,y]=tiers[j%(tiers.length-2)+2],x=R*sin(a),z=R*cos(a)
  for(let i=-4;i<=4;i++){
   const A=a+i*.027
   stone.box(...at(A,R+2,y-7),6,3.9,8.2,i%2?0xdbca9a:0xbeb088,A)
  }
 }
 const mist=fall.attach(root,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.58,depthWrite:false}),'石渠飛泉')
 const spray=spark.attach(root,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.73,depthWrite:false}),'水霧')
 return t=>{spray.position.y=-((t*6)%4);mist.material.opacity=.57+.04*sin(t*1.8)}
}

export function hangingGarden(T,city,walker,steps){
 const r=random(5812),b=batch(),blooms=batch(),rock=batch(),foliage=[0x37603a,0x647f32,0x889c44,0x477640]
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 let last=-9,prev=steps[0]
 for(let n=1;n<steps.length;n++){
  const p=steps[n],dx=p[0]-prev[0],dz=p[2]-prev[2],len=hypot(dx,dz)
  if(len<1.13)continue
  prev=p
  if(len>6)continue
  for(const side of [-1,1]){
   const X=p[0]+side*dz/len*2.31,Z=p[2]-side*dx/len*2.31
   const Y=walker.floor(X,Z,p[1])
   if(!Number.isFinite(Y)||abs(Y-p[1])>.62)continue
   for(let i=0;i<16;i++){
    const x=X+(r()-.5)*1.56,z=Z+(r()-.5)*1.52,y=walker.floor(x,z,Y)
    if(!Number.isFinite(y)||abs(y-Y)>.3)continue
    const k=.13+r()*.46,a=r()*tau,u=sin(a),v=cos(a)
    for(let j=0;j<3;j++){
     let A=a+2.1*j,U=sin(A),V=cos(A)
     b.quad([x-.045*V,y-.046,z+.045*U],[x+.045*V,y-.046,z-.045*U],[x+U*k*.45+.014,y+k*.8,z+V*k*.45],[x+U*k*.45,y+k,z+V*k*.45],foliage[(i+j)%4])
    }
    if(i%4===0){
     const e=[x+.14*u,y+k,z+.14*v]
     b.beam([x,y,z],e,.013,0x537835,4)
     for(let j=0;j<5;j++)blooms.ell(e[0]+.062*sin(j*1.257),e[1],e[2]+.062*cos(j*1.257),.061,.029,.053,n%5?0xfff4c8:0x99c6ef,5,3)
     blooms.ell(...e,.047,.051,.047,0xf3bc38,5,3)
    }
   }
   if(n-last>5){
    rock.ell(X,Y-.07,Z,.67,.38,.48,0x8e8b6b,7,4,n,.25)
    b.ell(X,Y+.14,Z,.61,.23,.47,0x687b39,7,4,n,.24);last=n
   }
  }
 }
 b.attach(city.group,material,'花園草甸').userData.flowerWidth52=.267
 blooms.attach(city.group,material,'藍白野花').userData.flowerWidth52=.126
 rock.attach(city.group,material,'石徑邊緣',true)
 const motes=new T.BufferGeometry(),v=new Float32Array(190*3)
 for(let i=0;i<v.length;i+=3){v[i]=36*r()-18;v[i+1]=r()*10;v[i+2]=36*r()-18}
 motes.setAttribute('position',new T.BufferAttribute(v,3))
 const drift=new T.Points(motes,new T.PointsMaterial({color:0xfff3c5,size:.061,opacity:.64,transparent:true,depthWrite:false}))
 drift.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=1.0-smoothstep(.09,.5,length(gl_PointCoord-.5));')}
 city.group.add(drift)
 return (t,p)=>{drift.position.set(p[0]+.92*sin(t*.42),p[1]-1+.5*cos(t*.56),p[2]);drift.rotation.y=t*.026}
}
