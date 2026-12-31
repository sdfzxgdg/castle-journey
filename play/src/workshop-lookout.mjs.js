// A real open starboard scuttle through the existing workshop and keel.
// Coordinates in the canonical large castle's model frame, metres.
export const SCUTTLE=Object.freeze({x0:1.096,x1:2.62,y0:2.973,y1:3.447,z0:.367,z1:.995,eye:[.84,3.204,.681]});
// Clip only the outer plated keel. Preserve the original triangle winding
// and all baked attributes when a triangle straddles the reveal.
export function clipScuttleSkin(T,g){
 const {y0,y1,z0,z1}=SCUTTLE,planes=[[0,1.90,1],[1,y0,1],[1,y1,-1],[2,z0,1],[2,z1,-1]];
 const attrs=Object.entries(g.attributes),flat=attrs.map(([,a])=>Array.from(a.array)),points=g.attributes.position,index=g.index.array,out=[];
 const get=(i,d)=>points.array[i*3+d],sourceFaces=[];
 const subset=(p,s,sign,sourceFace)=>{
  const kept=[];
  for(let a=p.length-1,b=0;b<p.length;a=b++){
   const va=p[a],vb=p[b],da=s(va),db=s(vb),A=da*sign>=0,B=db*sign>=0;
   if(A!==B&&da!==0&&db!==0){
    const f=da/(da-db),id=flat[0].length/attrs[0][1].itemSize;
    // Include clipped-away vertices as well: the rigid partition owns all stock.
    sourceFaces.push(sourceFace);
    for(let j=0;j<attrs.length;j++){
     const buf=flat[j],n=attrs[j][1].itemSize;
     for(let k=0;k<n;k++)buf.push(buf[va*n+k]+(buf[vb*n+k]-buf[va*n+k])*f);
    }
    kept.push(id);
   }
   if(B)kept.push(vb);
  }
  return kept;
 };
 // Attribute order in BufferGeometry is not a geometry contract.
 const position=flat[attrs.findIndex(([name])=>name==='position')];
 function faces(ids){for(let i=2;i<ids.length;i++)if(ids[0]!==ids[i-1]&&ids[0]!==ids[i]&&ids[i-1]!==ids[i])out.push(ids[0],ids[i-1],ids[i]);}
 for(let i=0;i<index.length;i+=3){
  let inside=[index[i],index[i+1],index[i+2]];
  if(planes.some(([d,v,k])=>inside.every(q=>(get(q,d)-v)*k<=0))){out.push(...inside);continue;}
  for(const [d,v,k] of planes){
   const s=q=>(position[q*3+d]-v)*k;
   if(inside.some(q=>s(q)<0))faces(subset(inside,s,-1,i));
   inside=subset(inside,s,1,i);
   if(inside.length<3)break;
  }
 }
 for(let i=0;i<attrs.length;i++){
  const [name,a]=attrs[i];g.setAttribute(name,new T.BufferAttribute(new a.array.constructor(flat[i]),a.itemSize,a.normalized));
 }
 // The new vertices move with their whole source triangle when the castle
 // splits. Retain the original graph for the prow's native rigid islands.
 g.scuttleCut=Object.freeze({stockCount:points.count,stockIndex:index,sourceFaces:Uint32Array.from(sourceFaces)});
 g.setIndex(out);
 g.computeBoundingBox();g.computeBoundingSphere();
}

const clip=(x,m)=>Math.max(-m,Math.min(m,x));
export function makeWorkshopLookout(T,veil,reducedMotion){
 const eye=new T.Vector3(),target=new T.Vector3(),look=new T.Vector3();
 let wanted=false,inside=false,t=0,bearing=0,elevation=0,material=null,light=null,lens=null;
 function shade(opacity){
  if(!veil)return;
  veil.hidden=opacity<=0;veil.style.opacity=String(opacity);
 }
 function lightOff(){
  if(material){material.color.copy(light);material=null;light=null;}
 }
 function restoreView(){
  lightOff();
  if(lens){lens.camera.fov=lens.fov;lens.camera.updateProjectionMatrix();lens=null;}
 }
 function cancel(){wanted=inside=false;t=bearing=elevation=0;restoreView();shade(0);}
 function toggle(){
  wanted=!wanted;t=reducedMotion?.matches?0:.28;return wanted;
 }
 function turn(yaw,pitch){
  bearing=clip(bearing+yaw,.105);elevation=clip(elevation-pitch,.085);
 }
 function apply(camera,dt,allowed,rig){
  if(!allowed){if(wanted||inside||t>0)cancel();return false;}
  if(t>0){t=Math.max(0,t-dt);shade(1-Math.abs(t-.14)/.14);}
  if(t<=.14&&inside!==wanted){
   inside=wanted;
   if(!inside){restoreView();bearing=elevation=0;}
  }
  if(!inside)return false;
  if(!material&&rig.workshopInterior){
   material=rig.workshopInterior.material;light=material.color.clone();
  }
  // The real parked rig reapplies the closed bow material on each
  // physics tick. Restore the ordinary tint outside the view, but renew
  // window daylight AFTER physics so it remains present while looking.
  material?.color.setScalar(.84);
  if(!lens){
   lens={camera,fov:camera.fov};
   camera.fov=44;camera.updateProjectionMatrix();
  }
  eye.fromArray(SCUTTLE.eye);
  // Same axis signs as Sophie's first-person camera, rotated 90°
  // into the right-side window's local +X bearing.
  look.set(Math.cos(bearing),elevation,-Math.sin(bearing)).add(eye);
  target.copy(look);
  rig.model.localToWorld(eye);rig.model.localToWorld(target);
  camera.position.copy(eye);camera.lookAt(target);
  return true;
 }
 return {toggle,turn,apply,cancel,get active(){return inside;},get requested(){return wanted;}};
}
