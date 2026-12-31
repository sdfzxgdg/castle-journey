// One shallow combustion volume behind the authored D8 iron grate. Integrate
// through the actual thickness of the firebox, even from a side angle.
import * as T from '../vendor/three.module.min.js'
import {random} from '../sculpt.mjs.js'
export function kilnGlow(group,clock,heat){
 const side=96,r=random(5173),texels=new Uint8Array(side*side*4)
 for(let i=0;i<texels.length;i++)texels[i]=r()*256
 const fuel=new T.DataTexture(texels,side,side,T.RGBAFormat)
 fuel.magFilter=fuel.minFilter=T.LinearFilter;fuel.wrapS=fuel.wrapT=T.RepeatWrapping
 fuel.needsUpdate=true
 const half=new T.Vector3(.156,.858,1.091)
 const uniforms={age:clock,draft:heat,boxHalf:{value:half},cells:{value:fuel}}
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:`varying vec3 entry,localEye;
   void main(){
    entry=position;
    vec3 eye=cameraPosition-modelMatrix[3].xyz;
    localEye=vec3(dot(eye,modelMatrix[0].xyz),dot(eye,modelMatrix[1].xyz),dot(eye,modelMatrix[2].xyz));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`uniform float age,draft;
   uniform vec3 boxHalf;
   uniform sampler2D cells;
   varying vec3 entry,localEye;
   void main(){
    vec3 ray=normalize(entry-localEye);
    vec3 distanceToWall=(boxHalf-sign(ray)*entry)/max(abs(ray),vec3(.00001));
    float span=min(distanceToWall.x,min(distanceToWall.z,distanceToWall.y));
    float stride=span/10.;
    vec3 sampleAt=entry+ray*(stride*.5);
    float time=age*.983+.107*draft;
    vec4 sum=vec4(0.);
    for(int k=0;k<10;k++){
     float h=sampleAt.y+boxHalf.y;
     float d=sampleAt.x/boxHalf.x;
     float x=sampleAt.z;
     vec2 uv=vec2(x*.032+.009*d,h*.021-.032*time);
     vec4 roll=texture2D(cells,uv);
     float bend=h*(.076*sin(4.*h+time*2.43+4.*x)+.157*(roll.x-.5));
     vec4 billow=texture2D(cells,vec2(.082*(x+bend)+.017*d,.047*h-time*.079)+.013*roll.zw);
     float slow=.5+.5*sin(11.8*(x+bend)+4.*roll.y+4.*h-.55*time);
     float flute=roll.r*.44+billow.g*.23+.33*slow;
     float supply=1.-smoothstep(.26,1.089,abs(x));
     float height=(.383+.811*flute+.452*supply-.254*d)*( .737+.265*draft);
     float plume=(height-h)+.323*(billow.b-.52)+.092*sin(31.*(x+bend)+2.*h);
     float edge=(1.-smoothstep(.84,1.,abs(d)))*(1.-smoothstep(.879,1.065,abs(x)));
     float soot=smoothstep(.249,.763,h)*(1.-smoothstep(.964,1.678,h));
     float weight=(smoothstep(-.056,.166,plume)*9.91+.32*soot)*edge;
     float alpha=1.-exp(-weight*stride);
     float core=smoothstep(.046,1.1,plume+.216*roll.g-.137*billow.x);
     vec3 flame=mix(vec3(.398,.032,.008),vec3(1.39,.211,.014),smoothstep(-.059,.304,plume));
     flame=mix(flame,vec3(1.684,.837,.111),core);
     flame=mix(flame,vec3(1.722,1.187,.583),smoothstep(.729,.984,core)*(.482+.518*billow.r));
     flame*=.738+.368*draft;
     float gain=alpha*(1.-sum.a);
     sum+=gain*vec4(flame,1.);
     sampleAt+=ray*stride;
    }
    gl_FragColor=vec4(sum.rgb/max(sum.a,.0001),sum.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const volume=new T.Mesh(new T.BoxGeometry(half.x*2,half.y*2,half.z*2),mat)
 volume.position.set(-3.833,-6.48+.451+half.y,1.85)
 volume.name='爐膛內的熱流';group.add(volume)
 const attr=new Float32Array(3*49)
 for(let j=0;j<attr.length;j++)attr[j]=r()
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(attr,3))
 const ember=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{age:clock,draft:heat},
  vertexShader:`uniform float age,draft;
   varying float brightness;
   void main(){
    float f=fract(position.y+age*(.523+.37*position.z));
    vec3 p=vec3(-.082+.151*position.z+.035*f,-.812+f*(1.316+.335*draft),
     (position.x-.5)*1.786+.065*sin(f*12.+age*.73));
    vec4 point=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*point;
    brightness=sin(f*3.14159)*(.35+.51*draft);
    gl_PointSize=clamp((5.+10.*position.z)/max(1.,-point.z),1.,7.);
   }`,
  fragmentShader:`varying float brightness;
   void main(){
    float r=length((gl_PointCoord-.5)*vec2(2.6,1.72));
    gl_FragColor=vec4(1.,.647,.157,brightness*(1.-smoothstep(.15,.94,r)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 ember.name='灰燼與火星';ember.position.copy(volume.position)
 g.boundingSphere=new T.Sphere(new T.Vector3(),1.672)
 ember.renderOrder=2;group.add(ember)
 return volume
}
