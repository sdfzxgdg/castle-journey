// Red bridge study. Form exported from the private, editable Blender model.
// The reference stays in the art workspace. Neither a backdrop nor a billboard.
import * as T from '../vendor/three.module.min.js'
import {shape115} from './form115.mjs.js'

function surface(part){
 const [pts,faces]=shape115[part].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(pts),v=>v*.0001),3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(faces),1))
 g.computeVertexNormals()
 return g
}
function ceramic(night){
 const m=new T.MeshLambertMaterial({color:0xfff4dc})
 m.customProgramCacheKey=()=>'wash115'
 m.onBeforeCompile=s=>{
  s.uniforms.dusk115=night
  s.vertexShader='varying vec3 plate115;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   plate115=position;`)
  s.fragmentShader=`
   varying vec3 plate115;uniform float dusk115;
   float daub115(vec2 p,vec2 size){
    float d=length(p/size);
    float a=max(.032,.6*fwidth(d));
    return 1.-smoothstep(1.-a,1.+a,d);
   }
   `+s.fragmentShader.replace('#include <opaque_fragment>',`
    float x=plate115.x,y=plate115.y;
    float a=abs(x);
    float bell=smoothstep(2.265,2.348,y);
    float cheek=smoothstep(2.043,2.157,y);
    float purple=daub115(vec2(a-.083+.011*bell,y-2.301),vec2(.021-.012*bell,.034))
                +daub115(vec2(a-.113+.008*cheek,y-2.103),vec2(.008+.014*cheek,.059));
    float grey=daub115(vec2(a-.103,y-2.173),vec2(.021,.008))
             +daub115(vec2(x,y-1.882),vec2(.033,.008));
    float depth=smoothstep(.123,.203,plate115.z);
    float plane=1.-smoothstep(.038,.065,x+.19*(y-2.22)+.009*sin(18.*y));
    float glow=clamp(dot(outgoingLight,vec3(.28,.61,.11)),.04,1.18);
    vec3 milk=mix(vec3(1.,.946,.786),vec3(.86,.76,.67),dusk115);
    vec3 wash=mix(milk*vec3(.62,.585,.601),milk,plane);
    wash=mix(wash,vec3(.238,.174,.256),clamp(purple,0.,1.));
    wash=mix(wash,vec3(.13,.099,.129),clamp(grey,0.,1.));
    outgoingLight=wash*(.47+.61*glow)*(.58+.42*depth);
    // The inner cut is unglazed. Its bore stays dark from a child's low eye.
    vec3 cut115=cross(dFdx(plate115),dFdy(plate115));
    float bore=1.-smoothstep(.015,.11,abs(cut115.z)/max(1.e-13,length(cut115)));
    float apertures=max(daub115(vec2(a-.104,y-2.209),vec2(.06,.032)),
                            daub115(vec2(x,y-1.932),vec2(.116,.034)));
    outgoingLight=mix(outgoingLight,vec3(.006,.0045,.006),bore*apertures);
    #include <opaque_fragment>`)
 }
 return m
}
function ink(clock,bend){
 const m=new T.MeshLambertMaterial({color:0x15151c,transparent:true,depthWrite:false})
 m.customProgramCacheKey=()=>'ink115'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{phase115:clock,lean115:bend})
  s.vertexShader='varying vec3 robe115; uniform float phase115,lean115;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   robe115=position;
   float weight=1.-smoothstep(.04,1.84,position.y);
   float phase=phase115*1.067-1.61*position.y;
   transformed.x+=weight*(.022*sin(phase)-.074*lean115);
   transformed.z+=weight*.018*cos(phase*.77);
   `)
  s.fragmentShader='varying vec3 robe115;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float h=robe115.y;
   float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
   float edge=smoothstep(1.58,2.39,h);
   float veil=.27+.724*smoothstep(.0,1.56,h);
   diffuseColor.a=mix(veil,1.,edge)*smoothstep(.005,.22,h);
   vec3 lamp=vec3(.036,.015,.009)*smoothstep(.1,.29,-robe115.x);
   outgoingLight=outgoingLight*.41+vec3(.0025,.0022,.0026)
     +rim*(mix(vec3(.014,.011,.013),vec3(.009,.011,.012),edge)+lamp);
   #include <opaque_fragment>`)
 }
 return m
}
export function waiting115(scene,ground,night){
 const x=1.36,z=52.38,top=ground(x,z)
 const visitor=new T.Group(),turn=new T.Group()
 visitor.name='紅橋・候客';visitor.position.set(x,top,z)
 const clock={value:0},lean={value:0}
 const body=new T.Mesh(surface('Dusk'),ink(clock,lean))
 const face=new T.Mesh(surface('Porcelain'),ceramic(night))
 face.name='無臉男・面具';body.name='無臉男・墨影'
 face.userData.subject104='無臉男'
 // Only the solid plate counts at the shutter. The faded hem must not mask
 // another subject or record a discovery if only the railing is in frame.
 face.receiveShadow=true
 turn.add(body,face);visitor.add(turn);scene.add(visitor)
 const soft=new T.MeshBasicMaterial({color:0x200d16,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 soft.customProgramCacheKey=()=>'foot115'
 soft.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 land115;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nland115=uv;')
  s.fragmentShader='varying vec2 land115;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 uv115=land115*2.-1.;
   diffuseColor.a=.23*(1.-smoothstep(.04,.96,dot(uv115,uv115)));
   #include <opaque_fragment>`)
 }
 const stain=new T.Mesh(new T.PlaneGeometry(1.23,.86),soft)
 stain.rotation.x=-Math.PI/2+Math.atan((ground(x,z+.2)-ground(x,z-.2))/.4)
 stain.position.y=.012;stain.renderOrder=-1;visitor.add(stain)
 let attention=0
 return (dt,p)=>{
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
  visitor.visible=d<96
  if(!visitor.visible)return
  clock.value+=dt
  const calm=1.-T.MathUtils.smoothstep(d,2.9,8.8)
  const target=calm*T.MathUtils.clamp(Math.atan2(dz,Math.max(.78,dx)),-.69,.69)
  attention+=(target-attention)*(1.-Math.exp(-dt*1.97))
  lean.value=attention
  visitor.rotation.y=Math.PI/2-.19-attention*.78
  // The mask stays rigid. A slight inclination is carried by the whole neck.
  turn.rotation.z=.008*Math.sin(clock.value*.84)+.014*attention
  turn.rotation.x=.065*calm+.004*Math.sin(clock.value*1.37)
  turn.position.y=.006*Math.sin(clock.value*1.37)
 }
}
