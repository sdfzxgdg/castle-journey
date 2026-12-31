// Adult only. Warp each joint and its corresponding skin in bind space,
// leaving the heel plane and the ankle offset used by terrain IK invariant.
const {abs,min,max,exp,sign,cos,sin,PI}=Math
const ease=(a,b,y)=>{let t=min(1,max(0,(y-a)/(b-a)));return t*t*(3-2*t)}
const bell=(v,a,w)=>exp(-(((v-a)/w)**2))
function fit(x,y,z,skin=false,train=0){
 const up=ease(.172,1.424,y),foot=1-ease(.124,.29,y),leg=1-ease(.58,1.26,y)
 const s=sign(x),front=z>0,axis=s*(front?.28:.254)
 let dy=.156*up,dx=0,dz=0
 if(train){
  const w=ease(-.89,-2.26,z)
  dy+=w*(train>0?.323:-.053)+.115*bell(z,-1.377,.529)
  dz-=.065*w;dx=(train*.396-x)*.19*w
 }else{
  dx=.025*s*leg
  dz=((front?.035:-.144)+s*(front?-.029:.068))*leg
  if(skin){
   const wrist=bell(y,front?.398:.52,.118)*leg
   const padZ=front?.709:-.806
   const toe=foot*ease(.034,.216,z-padZ)
   // Bring the outer toes behind the central pair. Main skin stops
   // inside the individual toe caps so no old nails protrude.
   dz-=toe*(.072+.028*min(1,abs(x-axis)/.133))
   dx-=(x-axis)*(.093*wrist+.057*foot)
   dz-=(z-(front?.704:-.937))*.157*wrist
   dy-=.038*bell(y,.164,.087)*ease(.012,.094,y)
   const shoulder=bell(z,.58,.63)*bell(y,1.45,.57)
   dx+=x*(.136*shoulder+.074*bell(z,.978,.52)*ease(1.15,1.69,y))
   dy+=.112*bell(z,-.294,.76)*bell(y,1.935,.38)+.068*bell(z,-.76,.48)*ease(.92,1.71,y)
   dy+=.083*bell(y,1.135,.32)*bell(z,-.12,.72)+.09*bell(y,.965,.253)*bell(z,.678,.485)*(1-ease(.095,.26,abs(x)))
  }
 }
 return [x+dx,y+dy,z+dz]
}
export function refit81(T,{obj,bind}){
 const rig=bind.map(([n,p,q,k],i)=>[n,fit(...p,false,i<19?0:i<22?-1:1),fit(...q,false,i<19?0:i<22?-1:1),k])
 const parts=obj.filter(o=>!o.name.startsWith('02')).map(({name,g})=>{
  const out=g.clone()
  drape81(out,name.startsWith('03')?(name.endsWith('0')?-1:1):0)
  return {name,g:out}
 })
 return {obj:parts,bind:rig}
}
export function drape81(g,train=0){
 const p=g.attributes.position,n=g.attributes.normal.clone()
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fit(p.getX(i),p.getY(i),p.getZ(i),true,train))
 g.computeVertexNormals()
 const a=g.attributes.normal
 for(let i=0;i<p.count;i++)if(!a.getX(i)&&!a.getY(i)&&!a.getZ(i))a.setXYZ(i,n.getX(i),n.getY(i),n.getZ(i))
 g.computeBoundingSphere()
}
export function digits81(T,root,rig){
 const pos=[],colors=[],indices=[],bones=[],wt=[]
 // One draw for four feet. Rounded phalanges meet a flattened sole and
 // each nail curves out of its own toe instead of stretching with the shin.
 for(const k of [6,10,14,18]){
  const foot=rig.bones[k].position
  for(const side of [-1.5,-.5,.5,1.5]){
   const outer=abs(side)>1,w=outer?.045:.048,h=outer?.109:.128
   const z=foot.z+(outer?.138:.174),x=foot.x+side*.077
   for(let nail=0;nail<=1;nail++){
    const n=12,m=10,base=pos.length/3
    for(let j=0;j<=m;j++){
     const u=j/m,d=nail?.071*u+.071:-.101*cos(u*PI),r=nail?.015*(1-u*u):w*Math.pow(sin(u*PI),.68)
     for(let i=0;i<n;i++){
      const a=i*2*PI/n,v=cos(a),q=sin(a)
      const y=nail?.064-.048*u**2+v*r:.011+h*(.43+(.53*v-.006)*r/w)
      pos.push(x+q*r+side*.059*d,max(.004,y),z+d)
      const tint=(nail?.063:.53+.21*v)*(.92+.08*cos(a*3))*(outer?.931:1)
      colors.push(tint,tint*.986,tint*.955)
      bones.push(k,0,0,0);wt.push(1,0,0,0)
      if(j){const A=base+n*j+i,B=base+n*j+(i+1)%n;indices.push(A-n,A,B,B,B-n,A-n)}
     }
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [n,a,c] of [['position',pos,3],['color',colors,3],['skinWeight',wt,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,c))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));g.setIndex(indices);g.computeVertexNormals()
 const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.89,vertexColors:true}))
 m.name='莫納・分趾與爪';m.bind(rig,new T.Matrix4());m.layers.enable(7);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m)
}
export function bib81(T,root,rig){
 // Follow the neck from occiput to sternum with curved, overlapping locks.
 // The tips turn away from the chin, the outer ones sweep over the scapula.
 const points=[],cols=[],indices=[],white=new T.Color()
 let seed=1923
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let j=0;j<385;j++){
  const ang=(rand()-.5)*3.65,h=rand(),ca=cos(ang),sa=sin(ang)
  const w=.018+.025*rand(),l=.292+.22*rand()+.075*(1-h)
  const base=points.length/3,depth=.012+.022*rand()
  const tone=.761+rand()*.205,lean=(rand()-.5)*.12
  const rad=.409+.054*sin(h*Math.PI)
  white.setHex(j%3===0?0xe8e5dc:0xf5f1e7)
  for(let n=0;n<=6;n++){
   const t=n/6,round=sin(Math.PI*t), width=(1-t**1.65)*(.62+.48*round)+.003
   const x=sa*(rad+.084*round-.035*t)+lean*t
   const y=1.71+h*.652-l*t-.109*t*ca+.036*sin(ang*7)*t
   const z=.694+.235*h+ca*(rad*.91+.087*round-.061*t)-(.325+.174*h)*t*sa*sa
   for(let k=-1;k<=1;k++){
    const r=k===0?depth*width:0
    points.push(x+ca*w*width*k+sa*r,y+.016*k*lean,z-sa*w*width*k+ca*r)
    const shade=tone*(.78+.22*ease(0,.52,t))*(k===0?1.02:.97)
    cols.push(white.r*shade,white.g*shade,white.b*shade)
    if(n&&k>-1){const i=base+n*3+k+1;indices.push(i-4,i-1,i,i-4,i,i-3)}
   }
  }
 }

 // Blend in the lower anchor before rotating into bind space, so roots
 // follow the throat while the long tips brush against the moving chest.
 const I=[],W=[]
 for(let i=0;i<points.length;i+=3){
  const y=points[i+1],z=points[i+2]
  const w=ease(1.29,2.145,y)
  const c=1+w*(cos(.306)-1),s=w*sin(.306),d=c*c+s*s
  const u=y-1.7062,v=z-.60203
  points[i+1]=1.864+(u*c-v*s)/d
  points[i+2]=.60203+(v*c+u*s)/d
  I.push(0,1,0,0);W.push(1-w,w,0,0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4))
 for(const [k,a] of [['position',points],['color',cols]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
 g.setIndex(indices);g.computeVertexNormals()
 const mane=new T.SkinnedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1,vertexColors:true}))
 mane.name='頸側與前胸披毛';mane.bind(rig,new T.Matrix4());mane.layers.enable(7);mane.castShadow=mane.receiveShadow=true;mane.frustumCulled=false;root.add(mane)
}
