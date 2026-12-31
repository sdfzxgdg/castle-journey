// The paddy butterfly visits two actual safflower crowns. Read the two
// instance transforms once, then follow the same wind bend as the crop.
import * as T from '../vendor/three.module.min.js'
import {butterfly77} from './wild-site77-butterfly.mjs.js'
import {soft} from './anatomy.mjs.js'
const {cos,sin,min,abs,atan2,PI}=Math
const mm=.001145,vertical=new T.Vector3(0,1,0)
function floret(field,x,z){
 for(const group of field.children){
  if(group.name!=='紅花・刺葉與管狀花冠')continue
  const bounds=group.boundingSphere
  if(abs(bounds.center.x-x)>bounds.radius||abs(bounds.center.z-z)>bounds.radius)continue
  const data=group.instanceMatrix.array
  for(let k=0;k<group.count;k++){
   const j=16*k
   if(abs(data[j+12]-x)>.001||abs(data[j+14]-z)>.001)continue
   const basis=new T.Matrix4()
   group.getMatrixAt(k,basis)
   group.updateWorldMatrix(true,false)
   basis.premultiply(group.matrixWorld)
   const p=group.geometry.attributes.position
   let best=0
   for(let i=1;i<p.count;i++)if(p.getY(i)>p.getY(best))best=i
   // Each of the eleven tubular florets in safflower.plant contributes
   // 8 bract vertices followed by three 7-vertex petals. All six points
   // lie on edges of the actual adjacent petals, not a plane above them.
   const vertex=i=>new T.Vector3().fromBufferAttribute(p,i)
   const top=vertex(best),stride=8+3*7
   const left=best+stride,right=best-stride
   const toe=(i,amount,j=i+1)=>[vertex(i),vertex(j),amount]
   const edges=[toe(best,.237),toe(left,.033),toe(left-4,.047),
    toe(right,.063),toe(right,.057,right-1),toe(best-4,.019)]
   const span=vertex(right).sub(vertex(left)).transformDirection(basis)
   const heading=atan2(-span.z,span.x),end=new T.Vector3()
   const u=data[j+12],v=data[j+14]
   const cut=.731+.269*soft(.2,.88,.5+.5*sin(.387*v+.737*sin(.721*u)))
   function place(out,t,wind,trim,contacts){
    const gust=.794*sin(.466*u+.136*v+t*2.57)+.28*sin(1.133*v-t*3.17)
    const bend=min(1.61,.712+wind*.278)*.173*gust
    const side=.035*cos(t*2.71+v),low=1-.456*cut*trim
    function world(dest,raw){
     dest.copy(raw)
     dest.x+=bend*raw.y*raw.y;dest.z+=side*raw.y*raw.y
     dest.y*=low*(1-.54*trim*soft(.61,.764,raw.y))
     return dest.applyMatrix4(basis)
    }
    world(out,top)
    if(contacts)for(let i=0;i<edges.length;i++){
     const [a,b,k]=edges[i]
     world(contacts[i],a).lerp(world(end,b),k).sub(out)
      .applyAxisAngle(vertical,-heading).multiplyScalar(1/mm)
    }
   }
   return {place,heading}
  }
 }
 return null
}
export function crownVisit77(scene,root){
 const field=scene.getObjectByName('紅花農莊・引水埂與曬棚')
 if(!field)return null
 const buds=[floret(field,10.3566,-20.4067),floret(field,11.1611,-19.5598)]
 if(!buds.every(Boolean))return null
 const fly=new T.Group(),model=butterfly77(fly)
 fly.name='花冠上的田蝶';root.add(fly)
 let on=0
 const seat=new T.Vector3(),next=new T.Vector3()
 const contact=Array.from({length:6},()=>new T.Vector3())
 function draw(t,u,notice,look,wind,size,gust,trim){
  const from=buds[on],to=buds[1-on]
  from.place(seat,t,wind,trim,u<.16?contact:null)
  to.place(next,t,wind,trim,u>.838?contact:null)
  const arch=sin(PI*u),flight=soft(0,.16,u)*soft(1,.86,u)
  const arc=soft(0,1,u),dir=on?-1:1
  fly.position.lerpVectors(seat,next,arc)
  const bow=arch*(.259+.067*sin(PI*u*4))
  fly.position.x+=dir*bow
  fly.position.z-=dir*bow
  fly.position.y+=arch*(.327+.041*sin(PI*u*6)+.183*notice)
  fly.scale.setScalar(size*mm)
  const turn=to.heading-from.heading
  const yaw=from.heading+atan2(sin(turn),cos(turn))*arc+.31*arch*cos(t*4.72)
  fly.rotation.set(-.136*flight,yaw,dir*.322*flight*sin(t*4.216),'YXZ')
  model.pose(t,u,notice,contact)
 }
 return {draw,seat,eye:fly,duration:2.261,land(){on=1-on}}
}

