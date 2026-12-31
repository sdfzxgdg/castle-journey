// Optional local exhibit in a recessed service area. Only the registered room
// transform is used; the renderer, lights, path, camera and controller stay owned by the world.
export function mountServiceProps(T,room,source,traffic){
  if(source == null)return null;
  if(typeof source!=='function')throw TypeError('expected a private service-prop factory');
  const socket=room.sockets?.carriers;
  if(!socket?.polyline?.[1]||!(socket.radius>0))throw Error('missing service lane');
  // The points describe the centre of a clearance volume, NOT the floor.
  // Use the central shelf: the endpoint is under the front of a workbench.
  const [x,,z]=socket.polyline[1],floor=room.ground(x,z);
  if(!Number.isFinite(floor))throw Error('invalid support');
  const root=new T.Group(),localPoint=new T.Vector3();
  root.name='Service lane · local props';
  const anchor=new T.Vector3(x,floor+.005,z);
  root.position.copy(anchor);
  if(traffic){root.position.x=0;root.position.z=0}
  else root.rotation.y=Math.PI/2;
  root.visible=false;room.group.add(root);
  const scale=socket.radius*.90;
  let model=null,line=null,disposed=false,started=0;
  const contacts=[];
  function setup(t){
    model=source(T);started=t;
    if(!model?.figure?.isObject3D || typeof model.pose!=='function')throw Error('isolated figure and pose(t) required');
    const base=model.group??model.figure;
    if(model.stage)model.stage.visible=false;
    const box=new T.Group();box.name='Service items';box.scale.setScalar(scale);box.add(base);
    root.add(box);
    model.figure.traverse(m=>{
      if(!m.isMesh)return;
      m.receiveShadow=true;
      for(const mat of (Array.isArray(m.material)?m.material:[m.material])){
        if(!mat.depthTest||(!mat.transparent&&!mat.depthWrite))throw Error('invalid opaque depth');
      }
    });
    // Contact shading follows each local footprint (no added lights / world shadow pass).
    const footprint=new T.RingGeometry(0,1,20,5),p=footprint.attributes.position;
    const c=new Float32Array(p.count*4);
    for(let i=0;i<p.count;i++){
      const r=Math.hypot(p.getX(i),p.getY(i));
      c.set([.008,.004,.002,.62*Math.max(0,1-r*r)**2],4*i);
    }
    footprint.setAttribute('color',new T.BufferAttribute(c,4));
    const shade=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,depthTest:true,toneMapped:false});
    for(const a of model.actors??[]){
      if(!a.g?.isObject3D)continue;
      const o=new T.Mesh(footprint,shade);o.name='Floor contact';o.rotation.x=-Math.PI/2;
      o.scale.set(scale,scale*.78,1);root.add(o);
      contacts.push([a.g,o]);
    }
    if(!contacts.length){footprint.dispose();shade.dispose()}
    if(traffic)line=traffic(T,model,root,scale)
  }
  function update(t,p){
    if(disposed)return;
    const f=p?.foot;
    if(!f){root.visible=false;return}
    localPoint.set(f.x,f.y,f.z);
    room.group.worldToLocal(localPoint);
    const near=localPoint.y-floor;
    root.visible=near>-.3 && near<1.1 && localPoint.distanceToSquared(anchor)<13*13;
    if(!root.visible)return;
    if(!model)setup(t);
    const age=Math.max(0,t-started)
    if(line)line.tick(age,localPoint)
    else model.pose(age);
    root.updateWorldMatrix(true,true);
    for(const [g,blob] of contacts){
      g.getWorldPosition(localPoint);
      root.worldToLocal(localPoint);
      blob.position.set(localPoint.x,localPoint.y+.00045,localPoint.z);
    }
  }
  // Factories provide a fresh private instance (never dispose shared scene assets).
  function release(){
    if(disposed)return;
    disposed=true;root.removeFromParent();
    const resources=new Set();
    root.traverse(o=>{
      if(!o.isMesh)return;
      resources.add(o.geometry);
      for(const m of (Array.isArray(o.material)?o.material:[o.material]))resources.add(m);
    });
    for(const q of resources)q.dispose();
    root.clear();contacts.length=0;model=null;line=null;
  }
  return {root,scale,update,release,read:()=>root.visible?line?.read():undefined};
}
