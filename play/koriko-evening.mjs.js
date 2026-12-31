import {fronts77} from './art/port77-fronts.mjs.js'
import {daylight} from './almanac.mjs.js'
import {Vector2} from './vendor/three.module.min.js'
const {min,max,abs}=Math
const smooth=(a,b,x)=>{const q=max(0,min(1,(x-a)/(b-a)));return q*q*(3-2*q)}
const raw=new Vector2()
import {wetWay} from './sato-wetway.mjs.js'
import {glassRoom52,marketGlass52} from './art/quarter52-panes.mjs.js'
export {roadBeam52} from './sato-wetway.mjs.js'
export const porchUniform={get value(){
 const h=daylight.hour
 const dusk=1-smooth(.046,.293,daylight.altitude-.062*daylight.rain)
 const home=h<12?.176+.39*smooth(4.966,6.688,h):.176+.824*(1-smooth(20.7,23.967,h))
 return raw.set(dusk,home)
}}
// Project directly into the stone rather than adding overlapping disks
// across the ridge, kerb, granite steps or branch of a footpath.
export const porchLighting=wetWay+`
 if(porch52.x>.006&&abs(u.x)<20.&&u.y>12.&&u.y<134.){
  vec2 lanePos=vec2(abs(u.x)-6.35,u.y-27.-18.*clamp(floor((u.y-18.)/18.),0.,5.));
  float dampStation=1.+rain*(.27+1.53*d*d);
  vec2 ell=lanePos*vec2(.86,1.);
  float k=dot(ell,ell)*.138;
  float level=(1.-smoothstep(21.,54.,dot(ell,ell)))/((1.+k)*sqrt(1.+k));
  float shaft=smoothstep(.041,.44,abs(lanePos.y)+abs(lanePos.x-1.)*.12);
  float lit=level*(.86+.14*shaft)*.636;
  vec2 counter=(u-vec2(10.2,13.579))*vec2(.71,1.);
  lit+=.331*max(0.,1.-dot(counter,counter)*.061);
  vec2 yard=(u-vec2(14.156,21.53))*vec2(.81,1.);
  lit+=.426*max(0.,1.-dot(yard,yard)*.061);
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.35,.687,.183)*(.48+.74*d)*lit*porch52.x*dampStation;
 }
`

// Warehouses, flats, the clock face and the shop share one physical
// material. Other districts keep their own surface program and lighting.
export function quayFinish(T,mat,group,ground){
 const base=mat.onBeforeCompile,uniforms={porch52:porchUniform,quaySky:{value:new T.Vector4()}}
 const clock=ground(-20,20)+28.33
 mat.customProgramCacheKey=()=> 'koriko-evening52'
 mat.onBeforeCompile=s=>{
  base(s)
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform vec2 porch52;uniform vec4 quaySky;\n'+glassRoom52+s.fragmentShader
   .replace('rough=.11;metal=.26;relief=grain*.00026;',`
    rough=.11;metal=.26;relief=grain*.00026;
    if(porch52.x>.005){
     addLight*=1.-.813*porch52.x;
     if(abs(vPlane.y)<.17&&vRest.y>2.8){
      // A warm curtain is drawn behind the timber mullion. The dark
      // perimeter remains legible at oblique angles and after hours.
      float phase=.482+.286*sin(dot(vRest.xz,vec2(.243,.155))+vRest.y*.409)
                        +.207*cos(vRest.x*.126+.322*vRest.z-.517*vRest.y);
      float occupied=smoothstep(.756-porch52.y*.598,.994-porch52.y*.679,phase);
      float curtain=.692+.246*folded+.132*blinds;
      float glare=.48+.369*n+.116*grain;
      vec3 hearth=mix(vec3(.969,.46,.13),vec3(1.24,.846,.489),.15+.511*phase);
      addLight+=hearth*porch52.x*occupied*curtain*glare;
     }
    }
    ${marketGlass52}`)
   .replace('addLight=clay*vec3(2.1,1.46,1.05);','addLight=clay*vec3(2.1,1.46,1.05)*((abs(vRest.x)<8.&&vRest.z>23.)?.227+1.27*porch52.x:1.);')
   .replace('totalEmissiveRadiance+=addLight;',`
    if(kind==8.)addLight*=.097+.903*quaySky.x;
    if(kind==1.||kind==5.||kind==8.||kind==17.){
     float damp=quaySky.y*smoothstep(-.25,.49,vPlane.y+.1);
     rough=mix(rough,.244,damp*.627);diffuseColor.rgb*=1.-.176*damp;
    }
    if(porch52.x>.006){
     if(abs(vRest.y-quaySky.w)<2.832&&abs(vRest.x+20.)<5.43&&abs(vRest.z-20.)<5.43){
      vec2 r=abs(vRest.xz-vec2(-20.,20.));
      float radius=length(vec2(min(r.x,r.y),vRest.y-quaySky.w));
      float mask=1.-smoothstep(2.58,2.715,radius);
      if(max(r.x,r.y)>4.894) addLight+=clay*vec3(.97,.627,.322)*mask*porch52.x;
     }
     if(abs(vRest.x)<9.8&&vRest.z>22.&&vRest.z<121.4){
      vec2 lanePos=vec2(abs(vRest.x)-6.35,vRest.z-27.-18.*clamp(floor((vRest.z-18.)/18.),0.,5.));
      float pool=1./(1.+.233*dot(lanePos,lanePos));
      addLight+=clay*vec3(.53,.254,.063)*pool*porch52.x;
     }
    }
    totalEmissiveRadiance+=addLight;`)
   .replace('vec3(.615,.698,.814)+vec3(.49,.207,.079)*along','mix(vec3(.615,.698,.814),vec3(.038,.074,.154),quaySky.z)+vec3(.49,.207,.079)*along*quaySky.x')
   .replace('along*smoothstep(9.,38.,length(vViewPosition))','along*quaySky.x*smoothstep(9.,38.,length(vViewPosition))')
 }
 // One draw call for twelve pools of humid air at the measured gas lamps.
 // Centres are the glass of the Blender model rather than the iron posts.
 const v=[],rgba=new Uint8Array(48*48*4)
 for(let k=0;k<48*48;k++){
  const x=(k%48-23.5)/23.5,y=((k/48|0)-23.5)/23.5,r=x*x+y*y
  rgba.set([255,255,255,Math.round(255*max(0,1-r)**2*(.32+.68*Math.exp(-r*9)))],4*k)
 }
 const tex=new T.DataTexture(rgba,48,48);tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 for(let i=0;i<6;i++)for(const sign of [-1,1]){
  const z=27+18*i
  v.push(sign*6.35,ground(sign*7.35,z)+3.22,z)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const motes=new T.PointsMaterial({size:4.83,transparent:true,map:tex,color:0xffbd58,depthWrite:false,blending:T.AdditiveBlending})
 const glass=new T.Points(g,motes);glass.name='Port / lanterns';group.add(glass)
 let fronts
 return (x,y,z)=>{
  fronts??=fronts77(T,group,mat,ground)
  fronts(x,y,z,mat.userData.clock.value,daylight.wind)
  const {x:light}=porchUniform.value
  uniforms.quaySky.value.set(daylight.heat,daylight.rain,daylight.night,clock)
  glass.visible=light>.023&&Math.hypot(x,y,z-72)<260
  motes.opacity=(.398+.132*daylight.rain)*light
 }
}
