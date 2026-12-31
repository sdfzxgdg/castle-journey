import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI}=Math
// The visible animal lands on the last amber print, which has already
// passed the boot support and clearance checks. Its thorax is the pivot.
export function swallowtail(scene,tip,s={}){
 // Land just beyond the last print. Choose the unoccupied shoulder once,
 // so the insect stays in the world as the player moves the camera.
 const e=s.camera?.matrixWorld?.elements
 const right=e?new T.Vector3(e[0],0,e[2]).normalize():new T.Vector3(1,0,0)
 const free=[1.07,-1.07,.81,-.81].map(k=>tip.clone().addScaledVector(right,k))
 const base=free.find(p=>[s.foot,s.mate].every(q=>!q||Math.hypot(p.x-q.x,p.z-q.z)>.91)
   &&!s.blocked?.(p.x,p.y+.62,p.z,.4,1.15))||tip.clone().add(new T.Vector3(0,.9,0))
 const root=new T.Group(),wings=[],items=new Set()
 root.name='溪岸・琥珀蝶'
 const shade=hex=>new T.MeshBasicMaterial({color:hex,side:T.DoubleSide})
 const ink=shade(0x2c253a),rim=shade(0xffb65e),lit=shade(0xfff3bb),blue=shade(0x6dd4c8)
 function mesh(parent,g,m){
  const obj=new T.Mesh(g,m);parent.add(obj);items.add(g);items.add(m)
  return obj
 }
 const bead=new T.SphereGeometry(1,8,6)
 const body=mesh(root,bead,ink);body.scale.set(.011,.012,.077)
 for(const side of [1,-1]){
  const wing=new T.Group();root.add(wing);wings.push(wing)
  function lobe(y,m,coords){
   const shape=new T.Shape()
   shape.moveTo(...coords[0])
   for(const p of coords.slice(1))shape.bezierCurveTo(...p)
   const obj=mesh(wing,new T.ShapeGeometry(shape,6),m)
   obj.rotation.x=PI*.5;obj.position.y=y
  }
  lobe(0,ink,[[0,.04],[.05,.104,.182,.14,.15,.069],[.137,.037,.124,.003,.089,-.013],[.142,-.066,.077,-.078,.08,-.132],[.052,-.11,.023,-.079,0,0]])
  lobe(.001,rim,[[.008,.031],[.046,.069,.131,.115,.131,.076],[.12,.023,.068,.018,.008,.031]])
  lobe(.001,rim,[[.009,.014],[.045,.021,.098,-.008,.098,-.03],[.081,-.071,.042,-.067,.009,.014]])
  for(let i=0;i<4;i++){
   const g=mesh(wing,bead,i===3?blue:lit)
   g.position.set(.137-.011*i,.003,.094-.024*i);g.scale.set(.007,.002,.009)
  }
  const ocellus=mesh(wing,bead,ink)
  ocellus.position.set(.07,.004,-.038);ocellus.scale.set(.017,.003,.016)
  const eye=mesh(wing,bead,blue);eye.position.copy(ocellus.position);eye.position.y+=.003;eye.scale.set(.01,.002,.01)
  wing.scale.x=side
 }
 scene.add(root)
 const step=(age,reply,still)=>{
  const u=Math.min(1,age/.8),v=Math.max(0,Math.min(1,reply/2.8)),a=age*3.4
  const r=still?0:(1-u)*.11+.135+v*.21
  root.position.set(base.x+r*cos(a),base.y+1.38+(still?0:-(1-u)*.56+.067*sin(2*a)+v*.9),base.z+r*sin(a))
  root.rotation.y=Math.atan2(-right.z,right.x)+(still?.2:.28*cos(a))
  root.rotation.x=still?.62:.62+.22*sin(2*a)
  root.scale.setScalar(1.45*(still?1:Math.max(.001,Math.min(1,u*4)*(1-v**4))))
  wings[0].rotation.z=-(wings[1].rotation.z=.54+(still?0:.85*sin(20*age)))
 }
 return {step,dispose(){root.removeFromParent();for(const i of items)i.dispose()}}
}
