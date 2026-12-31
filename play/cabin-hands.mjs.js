// A seated action supplies contact frames, never a second set of hands.
// Coordinates are in the moving cabin. The traveller draws the same arm
// and lining as on foot, even though the walking camera is suspended.
export function seatFrame89(T,room,group){
 const axis=new T.Vector3(),back=axis.clone(),normal=axis.clone(),m=new T.Matrix4()
 const frame=room.userData.seatFrame89={group,wrist:axis.clone(),rotation:new T.Quaternion(),toward:axis.clone()}
 // In wrist coordinates the wooden handle runs along -Z. The right
 // palm mirrors X. Share the same taper with its contact skin.
 const slope=Math.atan2(.047,.132),s=Math.sin(slope),c=Math.cos(slope)
 const grip={x:-.015,y:-.035,r:.0048+.061*.0015/.132,taper:-c*.0015/.132}
 return (target,bed,pressure)=>{
  frame.kind=bed?'quilt':'fork'
  frame.grip=bed?null:grip
  frame.pressure=pressure
  // In the right wrist's (unreflected) bind frame X is the inward
  // normal, Y points up the forearm, and -Z follows the little finger.
  if(bed){
   normal.set(0,-1,0);back.set(1,0,0)
   frame.wrist.set(.086,.024,.001)
  }else{
   axis.set(c,s,0)
   back.set(s*.224,-c*.224,-.975).normalize()
   normal.crossVectors(axis,back)
   // Centre of the grip, in metres from the fork tips. The shaft
   // lies across the proximal folds, behind the thumb.
   frame.wrist.set(.16,.018+.061*.047/.132,0).addScaledVector(back,-grip.y).addScaledVector(normal,grip.x)
  }
  axis.crossVectors(normal,back)
  frame.rotation.setFromRotationMatrix(m.makeBasis(normal,back,axis)).premultiply(target.quaternion)
  frame.wrist.applyQuaternion(target.quaternion).add(target.position)
  frame.toward.copy(back).applyQuaternion(target.quaternion)
  // Let the wrist bend. Keep the elbow on the seated side of the plate.
  // Lift the elbow above the tabletop, outside the brass end cap.
  // The utensil and wrist still follow the original two-bite curve.
  if(!bed)frame.toward.lerp(axis.set(.57,.87,-.4),.47).normalize()
  else frame.toward.lerp(axis.set(.82,.41,-.4),.55).normalize()
 }
}

// A prop may change apparent scale as the lens moves in. Its contact
// point follows that scale, but the actor stays at normal world size.
export function toolFrame89(T,room,kind){
 const group=new T.Group()
 group.name='旅行者・'+(kind==='scope'?'扶鏡':'添柴')
 group.visible=false;room.add(group)
 const axis=new T.Vector3(),back=axis.clone(),normal=axis.clone(),m=new T.Matrix4()
 const frame=room.userData[kind+'89']={group,kind,wrist:axis.clone(),rotation:new T.Quaternion(),toward:axis.clone(),pressure:1}
 return (target,active)=>{
  group.visible=!!active
  if(!active)return
  const scale=target.scale.x
  if(kind==='scope'){
   axis.set(0,0,1);back.set(.83,-.56,0).normalize()
   normal.crossVectors(axis,back)
   frame.wrist.set(0,0,-.236*scale).addScaledVector(normal,-.058*scale-.016).addScaledVector(back,.033)
  }else{
   axis.set(.292,-.031,.511).normalize()
   back.set(1,-.41,0);back.addScaledVector(axis,-back.dot(axis)).normalize()
   normal.crossVectors(axis,back)
   frame.wrist.set(.165,-.0366,.104).multiplyScalar(scale).addScaledVector(normal,-.013).addScaledVector(back,.038)
  }
  axis.crossVectors(normal,back)
  frame.rotation.setFromRotationMatrix(m.makeBasis(normal,back,axis)).premultiply(target.quaternion)
  frame.wrist.applyQuaternion(target.quaternion).add(target.position)
  frame.toward.set(.42,-.54,.73).normalize().applyQuaternion(target.quaternion)
 }
}
