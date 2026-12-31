// An exposed hydrothermal vein behind the handrail. The groups occupy
// the original four timber bays. No new lamps, event or walk blockers.
import * as T from '../vendor/three.module.min.js'
import {random,tau} from '../sculpt.mjs.js'
import {charts47} from './weathering.mjs.js'
const {min,max,sin,cos,abs,hypot}=Math
const wall=64.314
const bays=[
 [[-54.13,.932],[-55.43,1.37,.75,4],[-56.82,1.895,.67,3],[-57.527,1.964]],
 [[-58.36,.926],[-58.965,1.1,.573,3],[-60.73,1.407,.887,5],[-61.805,2.203,.463,3],[-62.197,2.586]],
 [[-63.003,2.157],[-63.48,1.706,.667,4],[-64.65,1.15,.618,4],[-65.798,1.404,.821,6],[-66.438,1.806,.694,5],[-66.751,2.197]],
 [[-67.604,1.167],[-68.168,1.482,1.046,9],[-69.51,1.744,.743,6],[-71.018,2.149]]
]
const C=c=>new T.Color(c)
const V=(...a)=>new T.Vector3(...a)
const hue=(a,b,f)=>C(a).lerp(C(b),f)
function paint(){
 const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x477070,shininess:48})
 m.customProgramCacheKey=()=>'mine-lode52'
 m.onBeforeCompile=s=>{
  s.uniforms.chipTex52={value:charts47().lime}
  s.vertexShader='attribute vec2 growth52; varying vec2 glow52,wallUV52;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n glow52=growth52; wallUV52=position.xy+position.zz*vec2(.47,.873);')
  s.fragmentShader='varying vec2 glow52,wallUV52; uniform sampler2D chipTex52;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float stone52=texture2D(chipTex52,wallUV52*.357).b;
    float bright52=glow52.x*(.819+.333*stone52);
    float rim52=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    diffuseColor.rgb*=mix(.453+.963*stone52,1.,glow52.y);
    specularStrength*=.039+.749*glow52.y;
    totalEmissiveRadiance+=bright52*(diffuseColor.rgb*.445+vec3(.011,.138,.131));
    totalEmissiveRadiance+=glow52.y*rim52*rim52*vec3(.073,.21,.187);
   `)
 }
 return m
}
export function mineLode52(root,top){
 const r=random(2934),positions=[],colors=[],growth=[],idx=[]
 function face(points,c,levels,spec=0){
  const first=positions.length/3
  for(let j=0;j<points.length;j++){
   const p=points[j]
   positions.push(p.x,top+p.y,p.z)
   const k=levels[j]
   colors.push(c.r*(.642+.358*k),c.g*(.544+.476*k),c.b*(.61+.39*k))
   growth.push(k,spec)
   if(j>1)idx.push(first,first+j-1,first+j)
  }
 }
 // A narrow iron-rich selvage turns back through the lining at both
 // sides. The central chalcedony vein is thinner than its crumbled bed.
 function seam(nodes,scale=.77){
  let prev
  for(let i=1;i<nodes.length;i++){
   const [x,y,a=.089]=nodes[i-1],[u,v,d=.083]=nodes[i]
   const n=Math.ceil(hypot(x-u,y-v)*10)
   for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,w=scale*(a+(d-a)*t)*(.37+.26*r())
    const px=x+(u-x)*t,py=y+(v-y)*t+.073*sin(t*5.713)*sin(Math.PI*t)+.047*(r()-.5)
    const fw=sin(Math.PI*t),az=.142+.076*sin(8.6*px)+.067*r()
    const row=[[-1.39,-.092],[-.787,.046],[-.417,.077],[-.069,.152],[.122,.134],[.258,.082],[.656,.048],[1.064,-.128]]
       .map(([b,z],k)=>V(px+w*.264*b,py+w*b*(.926+.147*r()),wall+z*(.81+.299*r())+.034*fw*(k%2)+.01*az))
    if(prev)for(let k=1;k<row.length;k++){
     const p=[prev[k-1],row[k-1],row[k],prev[k]]
     const tone=k===4?hue(0x398c89,0x94c3b4,r()):k===5?hue(0x29585b,0x426963,r()):hue(0x222528,0x705739,r())
     const lum=k===4?.327+.177*r():k===5?.172:.043
     face(p,tone,[lum*.46,lum*.89,lum,lum*.65],k===4?.43:.061)
    }
    prev=row
   }
  }
 }
 function cluster(x,y,s,count){
  // An irregular socket, a shallow vug lined with smaller facets and
  // one long prism. Every shard starts inside the actual rock wall.
  const mouth=[],back=[],inner=[],n=count+6
  for(let i=0;i<n;i++){
   const angle=tau*(i+r()*.33)/n,dx=s*cos(angle)*(.27+.184*r()),dy=s*sin(angle)*(.216+.13*r())-.078*s
   back.push(V(x+dx*1.06,y+dy*1.21,wall-.067))
   mouth.push(V(x+dx,y+dy,wall+.058+.138*r()))
   inner.push(V(x+dx*.677,y+dy*.618,wall+.12+.016*r()))
  }
  const center=V(x,y,wall+.176)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([back[i],back[j],mouth[j],mouth[i]],hue(0x564739,0x8c745c,r()),[0,0,.059,.052])
   face([mouth[i],mouth[j],inner[j],inner[i]],hue(0x233d40,0x604537,r()),[.013,.022,.164,.133],.115)
   face([inner[i],inner[j],center],hue(0x113b3a,0x3a8576,r()),[.126,.083,.319],.255)
  }
  for(let k=0;k<count;k++){
   const a=k*2.39996+.18*r()+.127*x
   const f=k?(.63+.324*r()):0,scale=k?(.375+.414*r()):1.
   const radius=s*scale*(.104+.053*r()),x0=x+cos(a)*.254*s*f,y0=y+sin(a)*.23*s*f-.059*s
   const origin=V(x0,y0,wall-.111)
   const delta=V(s*(cos(a)*.266*f-.043),s*(.526*scale+.201*f*sin(a)),.248+s*scale*(.199+.133*r()))
   const axis=delta.clone().normalize(),u=axis.clone().cross(V(0,1,0)).normalize(),v=axis.clone().cross(u).normalize()
   const rim=[],phi=tau*r(),glow=.355+.536*r()
   const base=hue(0x113837,0x185957,r()),band=hue(0x207d75,0x529e94,r()),ice=hue(0xb3e0cc,0x90b4bd,r())
   const broken=k&&r()<.29
   for(let j=0;j<6;j++){
    const θ=phi+tau*j/6
    const radial=u.clone().multiplyScalar(cos(θ)).addScaledVector(v,sin(θ)).multiplyScalar(radius*(.886+.144*r()))
    const p=(l,w)=>origin.clone().addScaledVector(delta,l).addScaledVector(radial,w)
    const knee=.423+.061*cos(θ-.73),end=broken?.845+.104*cos(θ):.773+.079*sin(θ)
    rim.push([p(0,.873),p(knee,1.147),p(end-.036,1.),p(end,.967),p(1.,broken?.646:.057+.073*r())])
   }
   for(let j=0;j<6;j++){
    const a=rim[j],b=rim[(j+1)%6],shade=.697+.363*r()
    const ring=(i,c,g,h,spec)=>face([a[i],b[i],b[i+1],a[i+1]],c.clone().multiplyScalar(shade),[g,g,h,h],spec)
    ring(0,base,0,.298*glow,.173)
    ring(1,band,.316*glow,.793*glow,.811)
    ring(2,ice,.843*glow,.939*glow,.972)
    ring(3,band.clone().lerp(ice,.247+.537*r()),glow,.692*glow,.899)
   }
   face(rim.map(a=>a[4]),ice,Array(6).fill(glow*.65),.742)
  }
 }
 for(const line of bays){
  seam(line)
  for(const node of line)if(node.length>2)cluster(...node)
 }
 // Hairline offshoots follow the same seams up the four rock faces.
 // Draw these last so the sockets keep the seed of the original mine.
 for(const fracture of [
  [[-55.43,1.37,.238],[-55.76,.971,.16],[-56.47,.718,.083],[-56.63,.467,.016]],
  [[-56.82,1.895,.201],[-56.38,2.287,.157],[-56.36,2.57,.089],[-55.91,2.759,.031]],
  [[-60.73,1.407,.218],[-60.91,1.945,.173],[-61.382,2.126,.133],[-61.73,2.678,.064],[-62.16,2.784,.022]],
  [[-60.73,1.407,.222],[-61.174,1.134,.148],[-61.17,.837,.112],[-61.796,.596,.035]],
  [[-64.65,1.15,.256],[-64.282,1.849,.177],[-64.35,2.262,.109],[-63.928,2.554,.027]],
  [[-66.438,1.806,.213],[-66.369,1.367,.168],[-66.844,1.024,.077],[-66.894,.682,.023]],
  [[-68.168,1.482,.314],[-68.523,2.02,.182],[-68.486,2.431,.131],[-69.134,2.696,.051],[-69.184,2.885,.026]],
  [[-69.51,1.744,.259],[-70.092,1.297,.14],[-70.23,.875,.112],[-70.977,.698,.022]]
 ])seam(fracture,1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('growth52',new T.Float32BufferAttribute(growth,2))
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingBox()
 const m=new T.Mesh(geo,paint())
 m.name='西坑・石英晶脈';m.receiveShadow=true;root.add(m)
 return m
}

