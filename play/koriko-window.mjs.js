import {daylight} from './almanac.mjs.js'
import {height} from './atlas.mjs.js'
import {X,Z,seaSteps} from './koriko-house.mjs.js'
const {abs,min,max,sin,cos,PI,hypot}=Math

export function clockAndShutters(T,scene){
 const base=new T.Group(),pivot=new T.Object3D(),scratch=new T.Object3D(),color=new T.Color()
 base.position.set(X,0,Z);scene.add(base)
 const handPaint=new T.MeshStandardMaterial({roughness:.55,metalness:.12})
 const hands=new T.InstancedMesh(new T.BoxGeometry(),handPaint,20)
 hands.name='Port / running clock';hands.frustumCulled=false;base.add(hands)
 const y=height(X-20,Z+20)+28.33
 pivot.add(scratch)
 function dial(hour){
  let index=0
  for(const face of [0,PI/2,PI,-PI/2]){
   pivot.position.set(-20+5.057*sin(face),y,20+5.057*cos(face));pivot.rotation.y=face
   for(let j=0;j<2;j++){
    const a=hour*PI*(j===0?1/6:2),d=j===0?1.73:2.354,width=j===0?.213:.137
    for(let [offset,length,girth,z,tint] of [[(d-.389)/2,d+.389,width,.075*j,0x142325],[d-.223,.31,width*1.228,.075*j,0x1e3838]]){
     scratch.position.set(offset*sin(a),offset*cos(a),z)
     scratch.rotation.z=-a
     scratch.scale.set(girth,length,.056)
     scratch.updateWorldMatrix(true,false)
     hands.setMatrixAt(index,scratch.matrixWorld)
     hands.setColorAt(index++,color.setHex(tint))
    }
   }
   scratch.position.set(0,0,.153)
   scratch.scale.set(.323,.323,.139)
   scratch.rotation.z=PI*.25;scratch.updateWorldMatrix(true,false)
   hands.setMatrixAt(index,scratch.matrixWorld);hands.setColorAt(index++,color.setHex(0xd69239))
  }
  hands.instanceMatrix.needsUpdate=true;hands.instanceColor.needsUpdate=true
 }
 seaSteps.mesh(base,new T.MeshLambertMaterial({vertexColors:true}),'閣樓・海窗踏台')
 const shutters=new T.Group();shutters.name='Port / sea shutters';base.add(shutters)
 const paint=new T.MeshStandardMaterial({roughness:.68})
 const parts=[]
 for(const side of [-1,1]){
  const panel=new T.InstancedMesh(new T.BoxGeometry(),paint,22)
  shutters.add(panel);panel.position.set(14.137+side*2.036,23.397,18.604)
  panel.castShadow=panel.receiveShadow=true
  let index=0
  const slat=(x,y,z,w,h,d,col,angle=0)=>{
   scratch.rotation.set(angle,0,0);scratch.position.set(-side*x,y,z)
   scratch.scale.set(w,h,d);scratch.updateMatrix()
   panel.setMatrixAt(index,scratch.matrix);panel.setColorAt(index++,color.setHex(col))
  }
  for(const x of [0,1.065])slat(x,0,0,.092,1.958,.133,0x174238)
  for(const h of [-.916,0,.916])slat(.53,h,0,1.093,.124,.154,0x1f554f)
  for(let j=0;j<14;j++)slat(.528,(j-6.5)*.121,.017,.994,.097,.08,0x327965,.52)
  for(const a of [-.75,.75])slat(.148,a,-.074,.397,.071,.054,0x343638)
  slat(1.063,.159,-.139,.088,.167,.085,0xd79437)
  parts.push({side,panel})
 }
 const lace=new T.MeshLambertMaterial({color:0xffefd0,side:T.DoubleSide})
 const sails=[]
 for(const side of [-1,1]){
  const g=new T.PlaneGeometry(1,1,10,12),o=new T.Mesh(g,lace)
  o.position.set(14.141+side*2.082,23.422,18.078);o.frustumCulled=false;o.receiveShadow=true
  shutters.add(o);sails.push({side,g})
 }
 let hour=-1,fraction=0
 return {
  draw(t,p,opening){
   const d=hypot(p.x-X,p.z-Z);base.visible=d<1190
   if(!base.visible)return
   if(abs(hour-daylight.hour)>.00055){hour=daylight.hour;dial(hour)}
   shutters.visible=d<108
   if(!shutters.visible)return
   fraction=opening
   for(const {side,panel} of parts)panel.rotation.y=side*(.284+2.789*fraction)
   if(d>64)return
   for(const {side,g} of sails){
    const attr=g.attributes.position
    for(let i=0;i<attr.count;i++){
     const u=i%11/10,v=(i/11|0)/12,r=sin(u*PI*5.33+side*.46+.41*v)
     const a=sin(t*2.4+side*1.994+v*3+u*.64)*(.236+.712*daylight.wind)
     const breeze=v*(.076+.375*fraction)*(.52+.359*a)
     attr.setXYZ(i,side*((u-.5)*(.811-.467*sin(v*2.513))+.244*sin(v*2.592)+a*breeze*.37),
      1.336-v*2.382+.06*v*r+.496*breeze,-.087+.046*r-breeze)
    }
    attr.needsUpdate=true;g.computeVertexNormals()
   }
  },
  get hour(){return hour},
  get fraction(){return fraction}
 }
}
