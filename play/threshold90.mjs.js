// The unlit end lies beyond the crossing. Front faces only: a player
// retracing the route can always see daylight on the meadow side.
export function threshold(T,scene,height,node){
 const end=new T.Group(),plane=new T.PlaneGeometry(4.28,3.3)
 for(let i=0;i<12;i++){
  const z=5614-i*4.56
  const m=new T.MeshBasicMaterial({color:0x060912,fog:false,transparent:i<11,depthWrite:i===11,opacity:i===11?1:.085+i*.023})
  const pane=new T.Mesh(plane,m)
  pane.position.set(2980,height(2980,z)+1.37,z)
  end.add(pane)
 }
 end.name='林徑・暗部';scene.add(end)
 let wake=-1,opacity=-1,aperture=-1,returning=null
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 function update(z,here,bath,dt,still){
  end.visible=here
  if(!bath)wake=-1
  let alpha=0,eye=1
  if(here)alpha=.94*smooth((5624-z)/59)+.06*smooth((5577-z)/10)
  // Recover facing daylight even if the player takes over mid-step.
  if(returning&&(!here||bath||z>=5629))returning=null
  if(returning){
   returning.peak=Math.max(returning.peak,z)
   returning.age+=dt
   const turn=smooth((returning.peak-z-.25)/3)
   alpha=Math.max(alpha*turn,1-smooth(returning.age/(still?.24:.56)))
   if(turn===1)returning=null
  }
  if(wake>=0){
   wake+=dt
   const u=smooth((wake-.19)/(still?.49:1.12))
   if(still)alpha=1-u
   else {eye=u;alpha=1-smooth((wake-.2)/.77)}
   if(u===1&&wake>1.62)wake=-1
  }
  if(alpha<.001&&eye>.999){node.hidden=true;return}
  node.hidden=false
  const a=Math.round(alpha*160),b=Math.round(eye*140)
  if(a!==opacity||b!==aperture){
   opacity=a;aperture=b
   node.style.background=b===140?'rgba(3,5,10,'+(a/160)+')':
    'radial-gradient(ellipse 82% '+(1+eye*94)+'% at 50% 50%,rgba(3,5,10,'+alpha+') 54%,#03050a 98%)'
  }
 }
 return {update,
  get outward(){return !!returning},
  leave(z){wake=-1;returning={peak:z,age:0};opacity=aperture=-1},
  reset(){returning=null;wake=-1},
  enter(){returning=null;wake=0;node.hidden=false;node.style.background='#03050a';opacity=aperture=-1},
  get waking(){return wake>=0},get blink(){return wake}}
}
