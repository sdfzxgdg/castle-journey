// Recover three features from the source paint, retaining asymmetric heads.
// Use distances on the surface instead of interpolating tiny dark triangles.
function marks(T,P,C,I){
 const n=P.length/3,parent=Array.from({length:n},(_,i)=>i)
 function root(i){return parent[i]===i?i:parent[i]=root(parent[i])}
 const dark=i=>C[i*3]<.55
 for(let j=0;j<I.length;j+=3)for(let k=0;k<3;k++){
  const a=I[j+k],b=I[j+(k+1)%3]
  if(dark(a)&&dark(b))parent[root(a)]=root(b)
 }
 const spots=new Map()
 for(let i=0;i<n;i++)if(dark(i)){
  const key=root(i)
  if(!spots.has(key))spots.set(key,[])
  spots.get(key).push(new T.Vector3().fromArray(P,i*3))
 }
 const areas=[...spots.values()].sort((a,b)=>b.length-a.length).slice(0,3).map(points=>{
  const center=new T.Box3().setFromPoints(points).getCenter(new T.Vector3())
  const radius=Math.max(...points.map(p=>p.distanceTo(center)))
  return new T.Vector4(center.x,center.y,center.z,Math.max(.035,radius*1.04))
 })
 if(areas.length!==3)throw Error('forest face layout')
 // A painted dot on a low-resolution mask sometimes covered an entire
 // triangle fan. Keep its centre and tilt, calibrate the aperture in metres
 // from the spacing of the two eyes on this particular head.
 const [mouth,A,B]=[...areas].sort((a,b)=>a.y-b.y)
 const sep=Math.hypot(A.x-B.x,A.y-B.y,A.z-B.z)
 const scale=Math.max(.207,Math.min(.316,sep))
 const wide=A.w>B.w?A:B
 for(const spot of areas){
  let nearest=Infinity
  for(let i=0;i<P.length;i+=3)nearest=Math.min(nearest,(P[i]-spot.x)**2+(P[i+1]-spot.y)**2+(P[i+2]-spot.z)**2)
  const aperture=scale*(spot===mouth?.139:spot===wide?.207:.171)
  spot.w=Math.sqrt(aperture*aperture+.737*nearest)
 }
 return areas
}
export function porcelain(T,g,head){
 const c=g.attributes.color,p=g.attributes.position
 const marks3=head?marks(T,p.array,c.array,g.index.array):null
 for(let i=0;i<c.count;i++){
  const y=p.getY(i),shade=.78+.18*y+.018*Math.sin(23*p.getX(i)+17*y)
  c.setXYZ(i,.989*shade,.95*shade,.792*shade)
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69})
 if(head)m.userData.face=marks3
 m.customProgramCacheKey=()=>head?'grove-head-108':'grove-body-108'
 m.onBeforeCompile=s=>{
  if(head)s.uniforms.inkSpots={value:marks3}
  s.vertexShader='attribute float folkFade; varying float folkAlpha; varying vec3 localSkin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localSkin=position; folkAlpha=folkFade;')
  s.fragmentShader='varying float folkAlpha; varying vec3 localSkin;\nuniform vec4 inkSpots[3];\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.a=folkAlpha;
    float ink=0.;
    ${head?`for(int i=0;i<3;i++){
      vec4 q=inkSpots[i];
      float r=length(localSkin-q.xyz)/q.w;
      float a=clamp(fwidth(r)*.49,.015,.35);
      ink=max(ink,1.-smoothstep(1.-a,1.+a,r));
    }`:''}
    float edge=pow(1.-abs(clamp(dot(normalize(vNormal),normalize(vViewPosition)),-1.,1.)),2.);
    float grain=sin(localSkin.x*142.+33.*localSkin.z)*cos(91.*localSkin.y+56.*localSkin.z);
    float milk=sin(39.*localSkin.y+21.*localSkin.x+24.*localSkin.z);
    diffuseColor.rgb*=.975+.042*grain+.029*milk;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.004,.003),ink);
    totalEmissiveRadiance+=(1.-ink)*vec3(.129,.132,.097)*(1.+edge*.77);
  `)
 }
 return m
}
export function mantle(T,g,P){
 const C=g.attributes.color
 // Preserve source brow and muzzle markings. Separate the red face from the
 // pale temples, and soften the salt-and-pepper contrast in the undercoat.
 for(let i=0;i<C.count;i++){
  const x=Math.abs(P[3*i])*7.1658,y=P[3*i+1]*7.1658,z=P[3*i+2]*7.1658
  let r=C.getX(i),v=C.getY(i),b=C.getZ(i)
  if(y>3.69&&y<4.52&&x<.47&&z>1.11&&r>v*1.55){
   r*=1.18;v*=.62;b*=.64
  }else if(y>4.45&&i>=10414&&i<19281){r*=1.18;v*=1.12;b*=1.14}
  else if(y<3.78&&y>.35){
   const w=z>.75&&y>1.24?.19:Math.min(.49,Math.max(0,(r-.43)*1.35))
   const front=z>.75&&y>1.24
   r+=w*((front?.84:.53)-r);v+=w*((front?.691:.29)-v);b+=w*((front?.48:.121)-b)
  }
  C.setXYZ(i,r,v,b)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78})
 g.setAttribute('coatRest',new T.BufferAttribute(P.slice(),3))
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 coatRest;varying vec3 furCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n furCoord=coatRest*7.1658;')
  s.fragmentShader='varying vec3 furCoord;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 q=furCoord;float brow=smoothstep(3.4,4.,q.y);
    float wisp=q.x+.23*q.z+.079*sin(3.1*q.y+1.7*q.z)+.009*sin(13.*q.z+6.*q.y);
    float flow=sin(154.*wisp+4.*q.z)*.61+sin(67.*wisp+6.*q.x)*.39;
    float tips=smoothstep(.98,2.2,q.y)*(1.-smoothstep(3.16,3.72,q.y))*smoothstep(.64,1.12,q.z);
    vec3 mane=mix(vec3(.27,.167,.098),vec3(.91,.753,.475),smoothstep(.04,1.1,diffuseColor.r+.19*flow));
    diffuseColor.rgb=mix(diffuseColor.rgb,mane,min(.92,tips*.93));
    float beard=smoothstep(.63,1.38,q.z)*smoothstep(1.1,2.88,q.y)*(1.-smoothstep(3.48,3.89,q.y));
    float stripe=smoothstep(.34,.72,abs(q.x)+.038*flow);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.16,.079)*(.88+.14*flow),.51*stripe*beard);
    diffuseColor.rgb*=.79+.21*smoothstep(1.21,3.43,q.y);
    float rim=pow(1.-abs(clamp(dot(normalize(vNormal),normalize(vViewPosition)),-1.,1.)),2.4);
    float leg=smoothstep(.12,1.64,q.y);
    diffuseColor.rgb*=mix(vec3(.53,.61,.65),vec3(1.),leg)*(1.+flow*.081*(1.-brow));
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.097,.111,.105)+rim*vec3(.55,.37,.19)+brow*.079);
  `)
 }
 return mat
}
