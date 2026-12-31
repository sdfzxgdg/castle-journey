// 燈梭魚 — a pearl seam, two trailing pennants and copper pectoral fins.
// +Z points forward in the same pilot frame as the pressure cell.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {surfaceAt,height,landscapeCollision} from '../atlas.mjs.js'

const {sin,cos,abs,max,min,PI}=Math
// Side, lead, depth offset, scale, phase. Stagger the two families in
// depth as well as in plan, keeping the centre open to the bow camera.
const school=[
 [-2.55,5.96,.52,1.09,0],[-4.13,4.92,.05,.91,1.32],
 [-2.48,3.74,-.35,.83,3.15],[-4.36,2.72,.24,.73,5.64],
 [3.34,5.14,.38,.98,2.57],[4.82,3.73,-.18,.84,4.51],
 [2.74,2.93,.09,.89,1.99]
]
function lantern(){
 const b=batch(),shine=[]
 // Cross sections from lips to caudal peduncle. The two bright ridges
 // turn upwards just behind the gill plate, then taper into the tail.
 let back
 for(const [z,w,h,lift] of [[.44,.017,.019,-.016],[.39,.072,.066,-.003],
  [.295,.111,.128,.008],[.17,.131,.161,.017],[.05,.134,.174,.028],
  [-.09,.105,.142,.033],[-.23,.066,.079,.018],[-.345,.027,.043,.007]]){
  const row=[]
  for(let i=0;i<16;i++){
   const a=i*PI/8,x=-sin(a),v=cos(a),seam=i===4||i===12
   const c=seam?0xd5ffea:v>.7?0x154058:v>0?0x18a9a8:v<-.7?0xffe2a5:0x5bc3bd
   const k=b.pt(w*x,lift+h*v,z,c)
   row.push(k)
   if(seam)shine[k]=z>.34?.12:z<-.23?.4:.88
  }
  if(back)b.band(back,row)
  else for(let k=1;k<15;k++)b.idx.push(row[0],row[k],row[k+1])
  back=row
 }
 for(let k=1;k<15;k++)b.idx.push(back[0],back[k+1],back[k])
 // Thin ruled, swept lobes with a dark web and a luminous terminal edge.
 function lobe(base,shoulder,edge){
  let last
  for(const [points,tint,glow] of [[base,0x155467,0],[shoulder,0xd88039,.06],[edge,0xffdc78,.73]]){
   const row=points.map(p=>{const v=b.pt(...p,tint);shine[v]=glow;return v})
   if(last)b.band(last,row,false)
   last=row
  }
 }
 for(const s of [-1,1]){
  lobe([[0,0,-.316],[0,.027*s,-.316],[0,.047*s,-.304]],
       [[0,0,-.439],[0,.058*s,-.456],[0,.112*s,-.456]],
       [[0,0,-.475],[0,.106*s,-.551],[0,s>0?.185:-.156,s>0?-.613:-.58]])
  lobe([[.098*s,-.029,.192],[.117*s,-.033,.108],[.094*s,-.041,-.012]],
       [[.194*s,-.048,.065],[.21*s,-.061,-.041],[.153*s,-.071,-.109]],
       [[.263*s,-.055,-.035],[.28*s,-.065,-.128],[.216*s,-.077,-.174]])
  b.ell(.101*s,.047,.284,.03,.043,.047,0xffbe53,9,5)
  b.ell(.118*s,.048,.291,.021,.033,.035,0x0c2134,9,5)
  b.ell(.135*s,.062,.3,.007,.009,.009,0xf5ffff,6,4)
 }
 lobe([[0,.157,.155],[0,.144,-.069],[0,.067,-.222]],
      [[0,.237,.031],[0,.196,-.104],[0,.107,-.232]],
      [[0,.267,-.031],[0,.224,-.157],[0,.123,-.282]])
 const g=b.geometry(),lights=new Float32Array(g.attributes.position.count)
 shine.forEach((k,i)=>lights[i]=k)
 g.setAttribute('seam100',new T.BufferAttribute(lights,1))
 g.setAttribute('lag100',new T.InstancedBufferAttribute(new Float32Array(school.length),1))
 return g
}

function scales(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const beat={value:0},motion={value:1},light={value:.2}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{beat100:beat,motion100:motion,light100:light})
  s.vertexShader='attribute float seam100, lag100; uniform float beat100, motion100; varying float lamp100;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float wave100 = beat100 * 5.4 + lag100 + position.z * 5.0;
    transformed.x += motion100 * 0.122 * smoothstep(0.04,0.62,-position.z) * sin(wave100);
    transformed.y += motion100 * 0.067 * smoothstep(0.14,0.28,abs(position.x)) * sin(wave100*0.5);
    lamp100 = seam100 * (0.87 + 0.13 * motion100 * sin(beat100*2.0+lag100+position.z*4.0));
  `)
  s.fragmentShader='uniform float light100; varying float lamp100;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb * (0.135 + light100 * lamp100);
  `)
 }
 m.customProgramCacheKey=()=>'lantern-shoal100'
 return {m,beat,motion,light}
}

// The east sea floor is piecewise planar on an 8 m grid. A square less
// than 2 m wide can touch a grid line and its diagonal. Include those
// intersections so a steep ridge cannot cut through an outstretched tail.
function bed(x,z,r){
 const a=x-r,b=x+r,c=z-r,d=z+r,u=Math.round(x/8)*8,v=Math.round(z/8)*8
 let y=max(height(a,c),height(a,d),height(b,c),height(b,d))
 if(u>a&&u<b)y=max(y,height(u,c),height(u,d))
 if(v>c&&v<d)y=max(y,height(a,v),height(b,v))
 if(u>a&&u<b&&v>c&&v<d)y=max(y,height(u,v))
 const line=Math.round((x+z)/8)*8
 if(line>a+c&&line<b+d){
  const l=max(a,line-d),h=min(b,line-c)
  y=max(y,height(l,line-l),height(h,line-h))
 }
 return y
}

export function shoal(scene){
 const g=lantern(),{m,beat,motion,light}=scales(),fish=new T.InstancedMesh(g,m,school.length)
 fish.name='潮庭 · 燈梭魚';fish.frustumCulled=false;fish.visible=false
 fish.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(fish)
 const frame=new T.Object3D(),lag=g.attributes.lag100
 let prevX,prevZ,heading,turn=0,age=0,lead=0,rise=0,unknown=1,disposed=false
 function step(dt,timeSeconds,p,still,stage,yaw){
  if(disposed)return
  if(!p||!(stage>=1)){fish.visible=false;return}
  const delta=min(.15,max(0,dt)),dx=p.x-prevX,dz=p.z-prevZ
  prevX=p.x;prevZ=p.z
  if(!Number.isFinite(yaw))yaw=dx*dx+dz*dz>1e-8?Math.atan2(dx,dz):heading
  const steer=Number.isFinite(yaw)&&heading!=null?yaw-heading:0
  if(Number.isFinite(yaw))heading=yaw
  const ease=-Math.expm1(-delta*2.1),angle=heading??0
  turn+=(min(1,max(-1,Math.atan2(sin(steer),cos(steer))/max(.001,delta)*.53))-turn)*(-Math.expm1(-delta*6))
  lead+=((stage>=2?1:0)-lead)*ease
  rise+=((stage>=3?1:0)-rise)*ease
  // With no compass or displacement yet, stay outside the entire stern arc.
  if(heading!=null)unknown=age===0?0:unknown*(1-ease)
  age+=delta
  const t=timeSeconds,s=sin(angle),c=cos(angle),amp=still?.16:1
  beat.value=t;motion.value=amp;light.value=.38+.24*lead+1.32*rise
  let n=0,changed=false
  for(const [side,front,lift,size,phase] of school){
   const sign=Math.sign(side),wave=t*.97+phase
   const approach=still?0:Math.exp(-max(0,age-phase*.13)*1.26)
   const across=side+sign*(2.53*approach+.23*rise)+amp*.23*sin(wave)-turn*.39
   const along=front+4.9*unknown+1.05*lead-.73*rise+amp*.18*sin(.74*wave)
   const x=p.x+c*across+s*along,z=p.z-s*across+c*along
   const top=surfaceAt(x,z)?.water,r=.67*size
   if(top==null)continue
   const lo=bed(x,z,r)+.09+r,hi=top-r-.14
   if(lo>hi)continue
   const target=p.y+.28+lift+1.13*lead-.96*approach
   const skim=min(hi-.34+lift*.42,p.y+1.5+lift)
   const y=max(lo,min(hi,(1-rise)*target+rise*skim+amp*.155*sin(wave*1.48)))
   if(landscapeCollision(x,y-r,z,r,2*r))continue
   const facing=angle-sign*(.29+approach*.73+.19*rise)+amp*.21*cos(wave)+turn*.69
   const incline=min(1,(hi-y)*1.65)*(.13+.36*(lead-rise)+.25*approach)+amp*.065*cos(wave*1.48)
   frame.position.set(x,y,z)
   frame.rotation.set(-incline,facing,-.27*turn+.12*amp*sin(wave),'YXZ')
   frame.scale.setScalar(size);frame.updateMatrix();fish.setMatrixAt(n,frame.matrix)
   if(lag.getX(n)!==Math.fround(phase)){lag.setX(n,phase);changed=true}
   n++
  }
  if(changed)lag.needsUpdate=true
  fish.instanceMatrix.needsUpdate=true;fish.visible=n>0;fish.count=n
 }
 function dispose(){
  if(disposed)return
  disposed=true;fish.removeFromParent();fish.dispose();g.dispose();m.dispose()
 }
 return {step,dispose}
}
