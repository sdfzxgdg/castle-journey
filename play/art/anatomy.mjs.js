// All strokes are curved, closed three-dimensional forms in bind space.
// Front faces +Z, Y is vertical. A transported frame keeps folds stable
// when a tine, eyelid or lip crosses the vertical axis.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,sin,cos,random,shade} from '../sculpt.mjs.js'
const {abs,min,max,floor,hypot}=Math
export const soft=(a,b,x)=>{let k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
const V=(...p)=>new T.Vector3(...p)
export function sweep(b,path,radii,color,n=9,steps=0,aspect=1,ref=[0,0,1],groove=0){
 const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)))
 const count=steps||max(3,2*(path.length-1)),side=V(...ref).normalize(),tmp=V()
 const f=t=>{
  if(typeof radii==='function')return radii(t)
  const i=t*(radii.length-1),j=min(floor(i),radii.length-2)
  return radii[j]+(i-j)*(radii[j+1]-radii[j])
 }
 let last
 for(let j=0;j<=count;j++){
  const u=j/count,o=curve.getPoint(u),dir=curve.getTangent(u)
  if(abs(dir.dot(side))>.999)side.set(0,.33,1).normalize()
  if(abs(dir.dot(side))>.999)side.set(1,0,0)
  side.addScaledVector(dir,-dir.dot(side)).normalize()
  const cross=V().crossVectors(side,dir)
  const row=[],r=f(u),c=typeof color==='function'?color(u):color
  for(let i=0;i<n;i++){
   const a=tau*i/n+.16*u,scale=1+groove*(.64*sin(6*a+5*u)+.36*cos(3*a+u))
   tmp.copy(o).addScaledVector(side,cos(a)*r*scale*aspect).addScaledVector(cross,sin(a)*r*scale)
   row.push(b.pt(tmp.x,tmp.y,tmp.z,c,.92+.12*u+groove*sin(6*a+u)))
  }
  if(last)b.band(last,row)
  if(!j||j===count){
   const p=b.pt(o.x,o.y,o.z,c)
   for(let i=0;i<n;i++)b.idx.push(p,row[j?(i+1)%n:i],row[j?i:(i+1)%n])
  }
  last=row
 }
}
// Horizontal rings [height, half width, half depth, centre Z, centre X].
export function profile(b,rows,c,n=30){
 let lower
 for(const [y,w,d,z,x=0] of rows){
  const ring=[]
  for(let j=0;j<n;j++){
   const a=tau*j/n,dx=w*cos(a),dz=d*sin(a)
   const col=typeof c==='function'?c(x+dx,y,z+dz,a):c
   ring.push(b.pt(x+dx,y,z+dz,col,.93+.07*sin(a)))
  }
  if(lower)b.band(lower,ring)
  lower=ring
 }
}
export const animatePart=(T,owner,name,cast=true)=>{
 const group=new T.Group();group.name=name;owner.add(group);group.matrixAutoUpdate=false
 return {group,move(matrix){group.matrix.copy(matrix);group.matrixWorldNeedsUpdate=true}}
}
// Overlapping tapered locks with directional strand coordinates. The
// silhouette comes from triangular sections, the fine strands from a
// band-limited material. No transparent sheets or per-fibre draw calls.
export function groom(seed=715,comb=false,rimLight=9.43){
 const b=batch(),r=random(seed),uv=[]
 const edge=V(),along=V(),side=V(),out=V(),center=V()
 function tuft(start,end,normal,w,d,col,k=5,bow=.09,flutter=0){
  const s=V(...start),e=V(...end)
  along.copy(e).sub(s).normalize()
  out.set(...normal);out.addScaledVector(along,-out.dot(along))
  if(out.lengthSq()<.00001)out.set(.1,0,1)
  out.normalize();side.crossVectors(out,along).normalize()
  const curl=(r()-.5)*w,shadeShift=.87+.17*r(),phase=r()*18
  let prev
  for(let i=0;i<=k;i++){
   const t=i/k,step=sin(t*3.14159)
   const taper=comb?(.48+.633*step)*(1-t**1.92)+.003:(.76+.37*step)*(1-t**2.09)+.004
   center.lerpVectors(s,e,t).addScaledVector(out,bow*step).addScaledVector(side,curl*step+flutter*t*t)
   if(comb)center.addScaledVector(side,w*(.13*sin(5.6*t+phase)*step+flutter*step))
   const row=[]
   for(let j=0;j<7;j++){
    const a=tau*j/7,dx=cos(a),h=sin(a)
    edge.copy(center).addScaledVector(side,w*taper*dx).addScaledVector(out,d*taper*h)
    const light=shadeShift*(.73+.32*h+.21*t-.09*cos(t*6.28))
    row.push(b.pt(edge.x,edge.y,edge.z,col,light))
    uv.push(phase+dx*.5+.12*t, t)
   }
   if(prev)b.band(row,prev)
   prev=row
  }
 }
 function model(parent,title,material=null,skin=null,clock=null){
  const g=b.geometry();g.setAttribute('flowUV',new T.Float32BufferAttribute(uv,2))
  const mat=material||new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:comb?.751:.847})
  if(!material){
   mat.customProgramCacheKey=()=>comb?'combed-pelt-52-'+rimLight+'-'+!!clock:'woven-guard-hair-52'
   mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 flowUV;varying vec2 lockUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlockUV=flowUV;')
    s.fragmentShader='varying vec2 lockUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float u=lockUV.x+.092*sin(2.7*lockUV.y+lockUV.x);
     float atten=1.-smoothstep(.018,.147,fwidth(u));
     float fibres=.38*sin(u*39.)+.36*cos(84.*u+2.*lockUV.y)+.26*sin(144.*u-7.*lockUV.y);
     diffuseColor.rgb*=1.+.126*fibres*atten+.11*lockUV.y;
     float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.092,.075,.055)*(1.+2.4*rim*rim);
    `)
    if(comb){
     if(clock){
      s.uniforms.peltTime52=clock
      // Only the tips follow the small gust. A skinned root stays bound
      // to its original shoulder, throat or cheek, indoors and in mirrors.
      s.vertexShader='uniform float peltTime52;\n'+s.vertexShader.replace('lockUV=flowUV;',`
       lockUV=flowUV;
       float root52=flowUV.y*flowUV.y;
       float nape52=sin(.82*peltTime52+position.z*1.61+3.72*position.x);
       float air52=cos(1.82*peltTime52+.58*position.y+1.17*position.z);
       float wisp52=sin(4.22*peltTime52+.46*flowUV.x);
       float puff52=.0142*nape52+.0083*air52+.0042*wisp52;
       transformed+=root52*vec3(puff52,.0061*air52,.0093*nape52+.0078*wisp52);
      `)
     }
     s.fragmentShader=s.fragmentShader.replace('float u=lockUV.x+.092*sin(2.7*lockUV.y+lockUV.x);',
      'float u=lockUV.x+.063*sin(4.7*lockUV.y+lockUV.x)+.03*cos(lockUV.y*8.2-2.*lockUV.x);')
     .replace('1.+.126*fibres*atten+.11*lockUV.y','(.813+.31*fibres*atten+.349*lockUV.y)*(1.+.109*sin(17.*u+1.3*lockUV.y))')
     .replace('vec3(.092,.075,.055)*(1.+2.4*rim*rim)','vec3(.07,.058,.046)*(1.+'+rimLight.toFixed(2)+'*rim*rim)')
    }
   }
  }
  const o=skin?skin(g,mat):new T.Mesh(g,mat)
  parent.add(o);o.name=title;o.castShadow=o.receiveShadow=true
  return o
 }
 return {tuft,model}
}
export function finishForm(b,group,name,rough=.74){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:rough})
 const o=b.attach(group,mat,name,true)
 return o
}

