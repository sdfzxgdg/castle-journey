// Rebuilt from the household's uploaded front, side, back and expression sheet.
// Full radial fire volume. The face lives on that surface, with a gaze basis
// independent of the noisy tips, never on a camera-facing rectangle.
const {sin,cos,PI,atan2,min,max,pow,hypot,exp}=Math
function form(T){
 const xyz=[],uv=[],index=[],flow=[]
 function plume(around,rings,key,path){
  for(let j=0;j<=rings;j++){
   const v=j/rings
   for(let k=0;k<=around;k++){
    const a=k*2*PI/around,i=xyz.length/3
    xyz.push(...path(a,v))
    uv.push(k/around,v);flow.push(key)
    if(j&&k)index.push(i-around-2,i-1,i,i-around-2,i,i-around-1)
   }
  }
 }
 const sections=[[0,.074],[.016,.218],[.056,.305],[.13,.346],[.236,.365],[.31,.353],[.42,.31],[.52,.224],[.61,.144],[.676,.09],[.77,.05],[.86,.003]]
 plume(66,54,0,(a,t)=>{
  const y=t*.86
  let i=1;while(i<sections.length-1&&sections[i][0]<y)i++
  const [v,r]=sections[i-1],[w,s]=sections[i],u=(y-v)/(w-v)
  const taper=pow(max(0,(t-.277)/.723),2)
  const radius=(r+(s-r)*u)*(1+.022*sin(4*a+t*4)+.021*sin(8*a-t*9)+taper*.35*sin(3*a+t*6))
  return [radius*sin(a)+taper*(.05+.077*sin(t*19)),y,.85*radius*cos(a)-.13*taper]
 })
 // Hot wisps curl out of the main volume. The smallest tongues wick along
 // the hearth and the larger, cooler wisps are swept up behind the eyes.
 for(let j=0;j<16;j++){
  const a=PI*(.394+j/15*1.212),phase=j*2.519,flank=absSin(a)
  const y=.046+.118*(.5+.5*cos(phase))
  const h=(.315+.16*flank+.119*sin(phase*2.12))*(.91+.19*cos(a*3))
  plume(12,18,j+1,(b,t)=>{
   const centre=.235+.112*sin(t*3.31+.061)+.063*sin(phase+8*t)*t+.046*t
   const w=(.119+.046*sin(phase))*(1-t)**.91*(1+.225*sin(10*t))
   return [(centre+w*cos(b))*sin(a)+.087*t*t*sin(phase+t*8),y+h*t,.836*(centre+w*sin(b))*cos(a)+w*cos(b)*sin(a)*.67]
  })
 }
 for(const sign of [-1,1])plume(12,14,sign*21,(a,t)=>{
  const r=.062*pow(1-t,.88)
  return [sign*(.245+.194*t+.039*sin(t*8))+r*cos(a),.04+.144*t**2+.028*sin(5*t)+.65*r*sin(a),.065+r*sin(a)]
 })
 const g=new T.BufferGeometry()
 for(const [name,v,n] of [['position',xyz,3],['uv',uv,2],['wick',flow,1]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}
function absSin(a){return Math.abs(sin(a))}
const vert=`
uniform float t,power,nod;
attribute float wick;
varying vec3 raw;
varying float tip,wing;
void main(){
 raw=position;tip=uv.y;wing=abs(wick);
 vec3 p=position;
 float swirl=sin(p.x*13.+p.z*12.+t*3.3+wick*2.3-p.y*9.);
 float sway=sin(t*5.1-p.y*16.+p.z*9.+wick*.79);
 float fl=smoothstep(.19,.86,tip);
 float core=1.-step(.5,wing);
 float k=mix(tip*tip,fl,core);
 p.x+=k*(.054*swirl+.027*sway+.019*sin(t*7.+p.z*18.));
 p.z+=.032*k*sway;
 p.y*=1.+k*(.062*sway+.089*swirl+.166*power)+.035*sin(t*3.4)+nod*.139;
 p.xz*=1.+.043*power-.047*nod;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`
const frag=`
uniform float t,power,nod,grouch,blink,glance;
uniform vec3 gaze,across,upward;
varying vec3 raw;
varying float tip,wing;
float hash(vec3 p){
 p=fract(p*vec3(.1031,.103,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float cloud(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 o=vec4(0.,1.,0.,1.);
 return mix(
  mix(mix(hash(i),hash(i+o.yxx),f.x),mix(hash(i+o.xyx),hash(i+o.yyx),f.x),f.y),
  mix(mix(hash(i+o.xxy),hash(i+o.yxy),f.x),mix(hash(i+o.xyy),hash(i+o.yyy),f.x),f.y),f.z);
}
float fill(float d,float aa){return 1.-smoothstep(-aa,aa,d);}
void main(){
 vec3 p=raw;
 vec3 ray=normalize(vec3(p.x,p.y-.229,p.z*1.16));
 float x=.34*dot(ray,across);
 float y=.34*dot(ray,upward);
 float aa=clamp(.55*max(fwidth(x),fwidth(y)),.00071,.0039);
 vec3 q=p*vec3(13.,7.,13.)-t*vec3(.4,2.69,.3);
 q.x+=.62*sin(8.*p.y+3.*p.x-t*3.75);
 float streak=.57*cloud(q)+.28*cloud(q*2.21)+.15*cloud(q*5.73);
 float rim=length(p.xz*vec2(1.,1.22));
 float focus=smoothstep(.31,.961,dot(ray,gaze));
 float cool=1.09*p.y+.34*rim+.103-.186*focus+.077*sin(p.y*17.-t*4.7+.74*p.x)+.74*(streak-.49)-power*.051;
 cool+=step(.5,wing)*(.133+.156*tip);
 vec3 c=mix(vec3(1.91,1.09,.109),vec3(1.47,.324,.012),smoothstep(-.03,.437,cool));
 c=mix(c,vec3(1.13,.079,.007),smoothstep(.351,.617,cool));
 c=mix(c,vec3(.67,.021,.008),smoothstep(.575,.873,cool));
 c*=.87+.31*streak;
 if(wing<.5&&dot(ray,gaze)>.59){
  float front=smoothstep(.64,.92,dot(ray,gaze));
  c+=front*vec3(.047,.146,.011);
  vec3 outline=vec3(.076,.019,.004);
  float u=(abs(x)-.061)/.137;
  float curve=pow(max(0.,sin(3.141593*clamp(u,0.,1.))),.72);
  float line=-.008+(.063+.019*grouch-.014*nod)*u;
  float opening=(.041+.004*nod-.009*grouch)*curve*(1.-.987*blink);
  float eye=max(abs(u-.5)*.137-.0685,max(y-line,line-opening-y));
  c=mix(c,outline,fill(eye-.0031,aa));
  float pupil=length(vec2(x-sign(x)*.135-.023*glance,y-line+.008))-.0124;
  vec3 iris=mix(vec3(1.22,.742,.31),vec3(.059,.022,.009),fill(pupil,aa));
  c=mix(c,iris,fill(eye+.0004,aa));
  float v=(x+.147)/.306;
  float lip=pow(max(0.,sin(3.141593*clamp(v,0.,1.))),.835);
  float edge=mix(-.079+.035*v-.017*lip,-.091+.031*lip,grouch)+.009*nod;
  float dist=max(abs(v-.5)*.306-.153,max(y-edge,edge-(.039-.021*grouch+.017*nod)*lip-y));
  c=mix(c,outline,fill(dist-.0032,aa));
  vec3 mouth=mix(vec3(.726,.038,.007),vec3(.272,.013,.002),smoothstep(-.037,-.013,y-edge));
  c=mix(c,mouth,fill(dist,aa));
 }
 gl_FragColor=vec4(c,1.);
}
`
export function ember(T,room,X){
 const U={gaze:{value:new T.Vector3()},across:{value:new T.Vector3()},upward:{value:new T.Vector3()}}
 for(const n of ['t','power','nod','grouch','blink','glance'])U[n]={value:0}
 const fire=new T.Mesh(form(T),new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,uniforms:U}))
 fire.name='爐火・卡西法';fire.position.set(X,.34,-7.744);room.add(fire)
 const flakes=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xffbf53}),24)
 flakes.frustumCulled=false;room.add(flakes)
 const spark=new T.PointLight(0xff7624,4.3,4.94,1.67)
 spark.position.set(X,.77,-7.303);room.add(spark)
 const dust=new T.Object3D()
 let reaction=0,turn=0,tilt=.24,cross=0,heat=0
 return {
  feed(){if(reaction>.246)cross=1;heat=1;reaction=1},
  get heat(){return heat},get mood(){return cross>.2?'瞇眼':reaction>.18?'應聲':'斜笑'},
  move(t,dt,x,z,y=0){
   reaction=max(0,reaction-dt*1.049);heat=max(0,heat-.114*dt);cross=max(0,cross-dt*.44)
   const cheer=sin(PI*reaction),distance=hypot(x-X,z+7.744),close=max(0,1-distance/6)
   const target=atan2(x-X,max(.42,z+7.744))
   turn+=(min(1.21,max(-1.21,target*.88))-turn)*(1-exp(-5.4*dt))
   tilt+=(min(.91,atan2(max(.07,1.01+y),max(.26,distance))*.94)-tilt)*(1-exp(-6*dt))
   U.gaze.value.set(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt))
   U.across.value.set(cos(turn),0,-sin(turn));U.upward.value.crossVectors(U.gaze.value,U.across.value)
   U.t.value=t;U.power.value=heat;U.nod.value=cheer
   U.blink.value=pow(max(0,cos(t*1.76+.39*sin(.88*t))),176)
   U.glance.value=min(1,max(-1,2.43*(target-turn)+.711*sin(t*1.77)*(1.-close*.61)))
   U.grouch.value=min(1,cross*1.72+.37*max(0,sin(.54*t))**5)
   for(let i=0;i<flakes.count;i++){
    const u=(t*(.51+i*.013)+i*.62)%1
    dust.position.set(X+.42*sin(i*2.4)+.095*sin(t*3+i+u),.43+u*(.76+.395*heat),-7.67+.102*sin(i))
    dust.scale.setScalar((.001+.005*sin(PI*u))*(1+cheer));dust.scale.y*=1.85
    dust.updateMatrix();flakes.setMatrixAt(i,dust.matrix)
   }
   flakes.instanceMatrix.needsUpdate=true
   spark.intensity=max(0,1-.68*Math.abs(y))*(3.78+heat*3.35)*(1+.084*sin(t*8.1)+.057*sin(t*13.22))
  }}
}
