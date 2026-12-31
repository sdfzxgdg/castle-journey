import {clearSill,worktop,stove} from './cabin-sills109.mjs.js'
import {stair} from './cabin-plan.mjs.js'
// The room is drawn after the exterior depth pass. Trace a ray through its
// own apertures in castle coordinates instead of installing another shadow map.
const prelude=`
varying vec3 cabP;
varying vec3 cabN;
uniform vec3 cabDir;
uniform vec3 cabLight;
uniform float cabShade;
float gap(float t, float l, float r){
 return smoothstep(l-.032,l+.032,t)*(1.-smoothstep(r-.032,r+.032,t));
}
float crossbar(float x,float period){
 float d=abs(fract(x/period+.5)-.5)*period;
 return .13+.87*smoothstep(.006,.058,d);
}
const float sillY=${clearSill};
const float counterY=${worktop};
float opening(vec3 p){
 vec3 d=cabDir; float lit=0.;
 if(abs(d.x)>.008){
  #ifdef CAB_UPPER
   float a=(d.x<0.?-3.42:2.626);
   vec3 q=p+d*((a-p.x)/d.x);
   if(d.x>0.){
    lit=gap(p.z,-5.08,-1.93)*gap(q.z,-4.53,-2.47)*gap(q.y,sillY,2.09)*crossbar(q.z+4.53,.515);
   }else{
    lit=gap(p.z,-1.84,2.94)*gap(q.z,-1.22,1.66)*gap(q.y,sillY,2.07)*crossbar(q.z+1.22,.72);
    lit=max(lit,gap(p.z,-5.08,-1.93)*gap(-p.x,.72,3.43)*gap(q.z,-5.13,-1.88)*gap(q.y,sillY,2.214)*crossbar(q.z+5.131,.65));
   }
  #else
   float a=p.z<-2.16?3.54:2.62;
   vec3 q=p+d*((sign(d.x)*a-p.x)/d.x);
   if(p.z<-2.16){
    float wallX=d.x>0.?-5.18:-3.493;
    float pitch=d.x>0.?3.62/6.:5.306/7.;
    lit=gap(q.z,-8.60,wallX)*gap(q.y,sillY,2.55)*crossbar(q.z+8.799,pitch);
    lit*=(1.-gap(q.y,1.499,1.541))*(1.-gap(q.y,2.109,2.151))*(1.-gap(q.z,-7.247,-7.073))*(1.-gap(q.z,-5.297,-5.123));
    if(d.x>0.&&q.z>-5.19)lit=gap(q.z,-5.12,-3.57)*gap(q.y,.05,2.69);
   }else if(d.x<0.){
    lit=gap(q.z,-1.98,2.0)*gap(q.y,1.01,2.53)*crossbar(q.z+.95,1.9);
   }
  #endif
 }
 if(abs(d.z)>.008){
  #ifdef CAB_UPPER
   vec3 q=p+d*(((d.z<0.?-8.665:3.01)-p.z)/d.z);
   if(d.z>0.&&p.z>-1.82)lit=max(lit,gap(q.y,sillY,2.218)*gap(q.x,-2.67,1.47)*crossbar(q.x+2.67,.828));
   else if(d.z<0.&&p.z<-5.18){
    // Project through the real gathering linen panels, in front of the glass.
    vec3 h=p+d*((-8.423-p.z)/d.z);
    float bow=sin(clamp((h.y-.641)/1.642,0.,1.)*3.14159);
    float gapWidth=mix(1.363+.291*bow,-.032,cabShade);
    float linen=.073+.927*(1.-smoothstep(gapWidth-.031,gapWidth+.031,abs(h.x+.81)));
    lit=max(lit,linen*gap(q.y,sillY,2.138)*gap(q.x,-2.79,1.17)*crossbar(q.x+2.79,.66));
   }
  #else
   if(d.z>0.&&p.z>-2.115){
    vec3 q=p+d*((2.17-p.z)/d.z);
    float pane=gap(q.y,1.02,2.53)*gap(q.x,-2.46,2.46)*(1.-gap(abs(q.x),1.36,1.48));
    pane*=(1.-.91*gap(q.y,2.461,2.501))*(1.-.86*gap(abs(q.x),1.957,1.994));
    pane*=1.-.86*gap(q.y,1.829,1.874)*smoothstep(1.405,1.444,abs(q.x));
    lit=max(lit,pane*(1.-.82*step(2.481,q.y)*gap(q.x,-.024,.024)));
   }
  #endif
 }
 #ifndef CAB_UPPER
 if(d.y>.025&&p.y<.877){
  vec3 q=p+d*((.88-p.y)/d.y);
  lit*=1.-.96*gap(q.x,-2.75,-1.42)*gap(q.z,-5.67,-3.77);
  if(p.y<counterY-.003){
   q=p+d*((counterY-p.y)/d.y);
   lit*=1.-.96*gap(q.x,2.582,3.456)*gap(q.z,-8.468,-5.478);
  }
 }
 #endif
 return lit;
}
`
export function cabinLight(T,room,env){
 const local=new T.Vector3(),inv=new T.Quaternion(),beam=new T.Color()
 const dir={value:local},radiance={value:beam},shade={value:0}
 const fill=new T.HemisphereLight(0xe5eeff,0xf6aa70,1.04)
 const sky=new T.DirectionalLight(0xffedc7,.42)
 room.add(fill,sky,sky.target)
 const lamps=Array.from({length:3},()=>{const p=new T.PointLight(0xffca85,2,5.5,1.8);room.add(p);return p})
 function lit(name){
  const loft=name==='loft'
  return {bind(mat){
   mat.customProgramCacheKey=()=>loft?'attic52':'salon52'
   mat.onBeforeCompile=shader=>{
    shader.uniforms.cabDir=dir;shader.uniforms.cabLight=radiance;shader.uniforms.cabShade=shade
    shader.vertexShader='varying vec3 cabP; varying vec3 cabN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cabP=position;cabN=normal;')
    shader.fragmentShader=(loft?'#define CAB_UPPER\n':'')+prelude+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 faceN=cabN*(gl_FrontFacing?1.:-1.);
     float a0=max(0.,dot(cabDir,faceN));
     if(a0>.015)outgoingLight+=cabLight*(a0*opening(cabP))*diffuseColor.rgb;
     // Local occlusion at solid returns. Only tangent surfaces respond to
     // each wall, so the wall itself is not shaded as though it were a gap.
     #ifdef CAB_UPPER
      outgoingLight*=1.-.41*cabShade*(1.-smoothstep(-5.84,-5.15,cabP.z));
      float wx=min(abs(cabP.x+3.354),abs(cabP.x-2.542));
      float wz=min(min(abs(cabP.z+8.587),abs(cabP.z-2.932)),min(abs(cabP.z+5.15),abs(cabP.z+1.88)));
      float cap=2.645;
     #else
      float wx=abs(abs(cabP.x)-(cabP.z< -2.11?3.466:2.54));
      float wz=min(abs(cabP.z+8.642),abs(cabP.z-2.091));
      float cap=cabP.z< -2.11?3.04:2.961;
     #endif
     float wf=min(abs(cabP.y-.062),abs(cabP.y-cap));
     float corner=(1.-abs(faceN.x))*(1.-smoothstep(0.,.356,wx))+
        (1.-abs(faceN.y))*(1.-smoothstep(0.,.473,wf))+
        (1.-abs(faceN.z))*(1.-smoothstep(0.,.467,wz));
     outgoingLight*=1.-min(.48,.275*corner);
     #ifndef CAB_UPPER
      if(cabP.x>2.42&&cabP.z< -5.38&&cabP.y<1.5){
       // Short-range contact around the kettle, crockery, stove, board
       // and the cabinet return. Same deck coordinates as the solids.
       vec2 q=cabP.xz;
       float rad=min(length(q-vec2(3.,-6.23))-.13,length(q-vec2(3.03,-7.15))-.119);
       vec2 plate=abs(q-vec2(${stove.x},${stove.z}))-vec2(.288,.3065);
       vec2 board=abs(q-vec2(2.916,-5.751))-vec2(.2455,.1625);
       float shadow=min(rad,min(max(plate.x,plate.y),max(board.x,board.y)));
       float penumbra=1.-smoothstep(.001,.135,shadow);
       float base=1.-smoothstep(.001,.042,abs(cabP.y-counterY));
       float ledge=1.-smoothstep(.0,.17,abs(cabP.y-counterY+.092));
       outgoingLight*=1.-.42*penumbra*base-.31*ledge*(1.-abs(faceN.y));
      }
      if(cabP.z< -7.44&&cabP.y<2.996){
       float soot=(1.-smoothstep(.13,1.30,abs(cabP.x-.19)))*smoothstep(.59,1.61,cabP.y);
       outgoingLight*=1.-soot*(.22+.37*smoothstep(1.45,1.97,cabP.y));
      }
     #endif
     #include <opaque_fragment>`)
   }
  }}
 }
 const main=[[-2.08,1.934,-4.72,4.1,0xffdb9b],[1.42,2.20,-5.43,2.66,0xffcc89],[1.73,2.20,.25,2.39,0xffc78d]]
 const loft=[[-1.868,1.029,2.381,3.18,0xffd08a],[-2.54,1.281,-7.89,3.34,0xffbf70],[.56,2.04,-3.53,3.23,0xffcd91]]
 const cellar=[[0,1.72,-1.265,5.3,0xff8639],[-1.86,1.92,1.93,2.72,0xffd99e],[1.79,1.76,1.88,1.61,0xffd99e]]
 function setSun(p,state){
  shade.value=state.drawn*state.drawn*(3.-2.*state.drawn)
  const h=env.hour?.()??12,phase=(h-6)*Math.PI/12
  const v=env.sun?.()
  const day=Math.max(0,Math.min(1,env.heat?.()??Math.max(0,Math.sin(phase))))
  if(v&&Number.isFinite(v.x+v.y+v.z))local.copy(v)
  else local.set(Math.cos(phase),Math.max(.12,Math.sin(phase)),-.36)
  local.normalize().applyQuaternion(inv.copy(room.quaternion).invert())
  sky.position.copy(local).multiplyScalar(7)
  const damp=/雨|霧/.test(env.weather?.()??'')?.34:1
  const down=p.y< -1.24,up=p.y>1.53
  sky.intensity=down?.035:.044+day*.374*damp
  fill.intensity=down?.351:.233+.884*day
  sky.color.set(day>.32?0xffdec0:0xbbd2f2)
  fill.color.set(day>.32?0xe4eefd:0x789ccc)
  beam.set(day>.32?0xffdfae:0x92adf4).multiplyScalar((.163+day*1.226)*damp)
  const crossing=1.-.776*Math.max(0,1.-Math.min(Math.abs(p.y-1.53),Math.abs(p.y+1.24))/.58)
  const list=down?cellar:up?loft:main,Y=down?-stair.lower:up?stair.upper:0
  for(let i=0;i<3;i++){
   const [x,y,z,f,c]=list[i],l=lamps[i]
   l.position.set(x,y+Y,z);l.color.set(c)
   l.intensity=f*crossing*(down?.98:.557+day*.36)*(up&&i===0&&!state.lamp?.037:1)*(up&&i===1?1+.54*shade.value:1)
  }
  return day
 }
 return {salon:lit('main'),loft:lit('loft'),setSun}
}
