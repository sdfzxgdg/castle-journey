// Adapt the supplied R43 pose at the twelve feet after its own kinematics.
// Placement is in the bus frame (yaw, then grade, then the small crossfall).
import {height} from './atlas.mjs.js'
import {smooth} from './animal.mjs.js'
import {batch} from './sculpt.mjs.js'
const {min,max,cos,sin,abs,hypot}=Math
const muzzle=/^(頭頰|耳廓|眼眶|光眼|瞳|眼角|眉|觸鬚|鬚點|額毛|頰毛|鼻頭|鼻樑|鼻孔|牙弧|唇|齒縫|下頜)$/
export function weightedStride(meshes,binding){
 const face=meshes.flatMap((m,i)=>muzzle.test(m.name)?[i]:[])
 const window=meshes.findIndex(m=>m.name==='穹頂與車身')
 const sill=[]
 if(window>=0){
  const pos=meshes[window].verts
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2]-.577
   if(x>-.886||y<1.204||y>3.617||abs(z)>.91)continue
   const broad=smooth(1.225,2.22,y)*(1-smooth(3.08,3.618,y))*smooth(.886,1.165,-x)
   const widen=Math.sign(z)*smooth(0,.194,abs(z))*(1-smooth(.32,.856,abs(z)))
   const low=smooth(1.239,2.177,y)*(1-smooth(2.217,2.719,y))*(1-smooth(.315,.617,abs(z)))
   sill.push([i,.198*broad*widen,.629*low,.098*broad])
  }
 }
 return (pose,mark,opening)=>{
  const {meshes:parts,anchors}=pose
  const roll=mark.roll||0,S=sin(mark.a),C=cos(mark.a),s=sin(mark.slope),c=cos(mark.slope),U=sin(roll),V=cos(roll)
  let lowest=9e5,highest=-9e5
  for(let [i,{j}] of binding.tracks.entries()){
   // Use the actual planted toe at this gait phase. Interpolate from the
   // contact surface to the articulated knee, leaving the shoulder intact.
   let low=9e5,x=0,z=0
   for(let k=1;k<=6;k++){
    const p=parts[j+k].verts
    for(let n=0;n<p.length;n+=3){
     if(p[n+1]>=low)continue
     low=p[n+1];x=p[n];z=p[n+2]
    }
   }
   const rx=x*V-U*low,ry=x*U+V*low,rz=s*ry+c*z
   const floor=height(mark.x+C*rx+S*rz,mark.z-S*rx+C*rz)
   const world=mark.y+c*ry-s*z
   let delta=(floor+low-world)/(V*c),clearance=world-floor
   if(anchors[i].on&&abs(roll)+abs(mark.slope)>.015){
    // At a crest, the downhill edge of another toe can lie below the
    // nominal fulcrum. Fit the deformed sole to the triangulated grid.
    for(let k=1;k<=6;k++){
     const p=parts[j+k].verts
     for(let n=0;n<p.length;n+=3){
      if(p[n+1]>low+.177)continue
      const u=p[n]*V-U*p[n+1],v=p[n]*U+V*p[n+1],w=s*v+c*p[n+2]
      const h=height(mark.x+C*u+S*w,mark.z-S*u+C*w)
      clearance=min(clearance,mark.y+c*v-s*p[n+2]-h)
     }
    }
    delta=(low-clearance)/(V*c)
   }
   if(abs(delta)>.00029){
    for(let k=0;k<=6;k++){
     const p=parts[j+k].verts
     for(let n=1;n<p.length;n+=3)p[n]+=delta*(k?1:1-smooth(low+.105,1.27,p[n]))
    }
   }
   if(anchors[i].on){
    const q=clearance+delta*V*c
    lowest=min(lowest,q);highest=max(highest,q)
   }
  }
  // At rest the front window becomes a padded door. Keep the original
  // closed geometry and mouth when the passenger is away or on the road.
  if(opening>.0001){
   const p=parts[window].verts
   for(const [i,d,h,w] of sill){
    p[i]-=w*opening;p[i+1]-=h*opening;p[i+2]+=d*opening
   }
   const a=-.172*opening,sa=sin(a),ca=cos(a)
   for(let i of face){
    const {verts:p,normal:n}=parts[i]
    for(let k=0;k<p.length;k+=3){
     const x=p[k],z=p[k+2]-2.09,u=n[k],q=n[k+2]
     p[k]=x*ca+z*sa;p[k+2]=2.09+z*ca-x*sa
     n[k]=u*ca+q*sa;n[k+2]=q*ca-u*sa
    }
   }
  }
  return {lowest,highest}
 }
}
export function rideCabin(T,scene){
 // Straps hang from the actual roof. Moving the camera changes their angle
 // and relative size. No flat panel is attached to the camera.
 const group=new T.Group();group.visible=false;group.name='車廂 / 隨車擺動的吊環';scene.add(group)
 group.rotation.order='YXZ'
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
 const rail=batch(),rests=[],ring=batch()
 for(let s of [-1,1]){
  const x=s*.606
  rail.beam([x,3.494,-2.27],[x,3.494,1.891],.022,0x905128,9)
  for(const z of [-1.85,-.818,.494,1.512]){
   rail.beam([x,3.494,z],[x,3.778,z],.019,0xa56f32)
   rail.beam([x,3.49,z],[x-s*.065,3.502,z],.027,0xdd983e)
   const o=new T.Group()
   o.position.set(x-s*.049,3.49,z);group.add(o);rests.push(o)
  }
 }
 ring.beam([0,0,0],[0,-.254,0],.012,0x94622b,7)
 for(let j=0;j<19;j++){
  const a=j*Math.PI*2/19,b=(j+1)*Math.PI*2/19
  ring.beam([.087*cos(a),-.333+.083*sin(a),0],[.087*cos(b),-.333+.083*sin(b),0],.013,0xe3ac55,6)
 }
 rail.attach(group,mat,'弧頂扶杆')
 const hanger=ring.geometry()
 for(let o of rests){const m=new T.Mesh(hanger,mat);o.add(m)}
 return {group,update(mark,t,inside){
  group.visible=inside
  if(!inside)return
  group.position.set(mark.x,mark.y+.006,mark.z);group.rotation.set(mark.slope,mark.a,mark.roll,'YXZ')
  for(let [i,g] of rests.entries()){
   g.rotation.x=.103*sin(t*2.245+.087*i)-mark.slope
   g.rotation.z=.09*cos(t*1.773+i*.123)-mark.roll
  }
 }}
}
