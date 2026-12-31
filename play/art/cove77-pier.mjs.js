// White Bay only. The cross planks run east-west, the piles stand vertical.
// Keep both on the existing wharf mesh, with the original shadow and LOD.
import {wharfs} from '../inlets.mjs.js'
const {cos,sin,hypot}=Math
function ferule(b,x,y,z,dir,slope){
 // A socket let into the timber. Axis follows the first chord of the sagging
 // line; the rolled lip is outside the pile, the heel is below its iron band.
 const dz=dir/hypot(1,slope),dy=slope/hypot(1,slope)
 let last
 for(const [d,r,c] of [[.139,.082,0x283640],[.224,.079,0x435258],[.265,.066,0x987653],[.265,.041,0x2e2925]]){
  const row=[]
  for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7,u=r*cos(a),v=r*sin(a)*dir
   row.push(b.pt(x+u,y+dy*d+dz*v,z+dz*d-dy*v,c,.93+1.51*v))
  }
  if(last)b.band(last,row)
  last=row
 }
}
function timber(base,a){
 const mat=base.clone()
 mat.name='白岩灣・潮浸樁與橫鋪木板'
 mat.customProgramCacheKey=()=>base.customProgramCacheKey()+'|bayplank77'
 mat.onBeforeCompile=(s,renderer)=>{
  base.onBeforeCompile(s,renderer)
  if(!s.uniforms.plate47?.value)return
  s.uniforms.jetty77={value:[a.X,a.Z,a.width*.5,a.length]}
  s.fragmentShader='uniform vec4 jetty77;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   vec2 deck77=(st47.xz-jetty77.xy)*vec2(1.,-1.);
   if(abs(deck77.x)<jetty77.z+.01&&deck77.y>-.01&&deck77.y<jetty77.w+.01&&vColor.r>.17&&vColor.g<vColor.r*.74){
    float board77=deck77.y/.72;
    float seed77=fract(floor(board77)*.618034);
    float side77=abs(deck77.x);
    vec2 offset77=vec2(side77-jetty77.z+.28,mod(deck77.y+1.1,4.2)-2.1);
    float pile77=length(offset77);
    bool post77=pile77<.274&&nn47.y<.7;
    float end77=1.-smoothstep(.036,.56,jetty77.z-side77);
    float joint77=min(fract(board77),1.-fract(board77))*.72;
    float bevel77=(1.-smoothstep(.001,.022,joint77))*(1.-smoothstep(8.,31.,length(vViewPosition)));
    vec2 grain77=post77?vec2(dot(offset77,vec2(1.3,.81))*.47,st47.y*.088)
     :vec2(deck77.y*.263+seed77,deck77.x*.073+seed77*.49);
    vec4 ring77=texture2D(plate47,grain77);
    vec4 annual77=texture2D(plate47,grain77*vec2(2.76,1.66)+.09);
    float cut77=1.+.72*(ring77.b-.513)+.41*(annual77.b-.513);
    float wet77=1.-smoothstep(.31,1.24,st47.y+.189*(ring77.a-.47));
    float salt77=smoothstep(.54,.93,ring77.a+.13*annual77.a);
    float damp77=post77?1.:smoothstep(.189,.457,pile77);
    vec3 patina77=mix(vec3(.72,.814,1.03),vec3(.81,1.04,1.47),.55*salt77+.31*end77);
    patina77*=mix(vec3(1.),vec3(.42,.54,.59),wet77);
    float edge77=post77?.85:((1.-.59*bevel77)*(.54+.46*damp77));
    diffuseColor.rgb=vColor.rgb*patina77*clamp(cut77,.53,1.46)*edge77;
    vec3 across77=post77?vec3(.82,0.,.51):vec3(0.,0.,-1.);
    vec3 n77=mat3(viewMatrix)*across77;
    float rake77=.69*(ring77.r-.5)+.42*(annual77.r-.5);
    if(!post77)rake77+=sign(fract(board77)-.5)*.23*bevel77;
    normal=normalize(normal+rake77*(n77-dot(n77,normal)*normal));
   }
   #include <emissivemap_fragment>`)
 }
 return mat
}
export function pier77(o){
 const a=wharfs.find(q=>q.id===o.id)
 if(!a?.at||!o.trim.idx.length||!o.near.idx.length)return
 const {u,v,width,at,dir,length}=a
 for(let t=1;t+4.2<=length;t+=4.2)for(const sign of [-1,1]){
  const x=u+sign*(width/2-.28),y=at(t)+.66,Y=at(t+4.2)+.66
  const dip=4*.248*(1-1/7)
  ferule(o.near,x,y,v+t*dir,dir,(Y-y-dip)/4.2)
  ferule(o.near,x,Y,v+(t+4.2)*dir,-dir,(y-Y-dip)/4.2)
 }
 return ()=>{
  const mesh=o.frame.children.find(q=>q.name===o.name+'・結構')
  if(mesh)mesh.material=timber(mesh.material,a)
 }
}
