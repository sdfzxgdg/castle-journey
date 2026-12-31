import {forecast} from './art/weather-cells87.mjs.js'
import {Vector3,Color} from './vendor/three.module.min.js'
// One local astronomical clock. Advancing, surveying the chart and resting
// are independent of wall time, audio callbacks and the host's timezone.
const {min,max,sin,cos,PI,hypot,floor}=Math
const smooth=(a,b,v)=>{const u=max(0,min(1,(v-a)/(b-a)));return u*u*(3-2*u)}
const pi2=PI*2
export const daylight={hour:10.3,day:0,sun:new Vector3(),heat:1,night:0,dusk:0,weather:'晴',rain:0,cloud:0,wind:1,season:.3,altitude:1}
const d=daylight
const temp=new Vector3()
const set=()=>{
 // Day 0 starts just before the long days of summer. The same sun arcs
 // above the south horizon across the continent. Blend through a short
 // period of skylight as the source changes to moonlight.
 const a=(d.hour-12)*PI/12,tilt=.16+.235*sin(pi2*(d.day/112+.067))
 d.season=.5+.5*sin(pi2*(d.day/112+.067))
 const y=cos(a)*.815+.232*tilt
 d.altitude=y
 d.heat=smooth(-.115,.408,y)
 d.night=1-smooth(-.16,.083,y)
 d.dusk=smooth(-.238,.027,y)*(1-smooth(.085,.53,y))
 const h=sin(a),f=cos(a)*.41-tilt*.68
 d.sun.set(-h,max(.139,y),f).normalize()
 temp.set(h,max(.153,-y),-f+.25).normalize()
 d.sun.lerp(temp,d.night).normalize()
}
set()
export function advanceTime(seconds){
 if(!(seconds>0&&Number.isFinite(seconds)))return
 const value=d.hour+seconds/120
 if(value>=24)d.day=(d.day+floor(value/24))%112
 d.hour=value%24;set()
}
export function restUntil(hour){
 if(!Number.isFinite(hour)||hour<0||hour>=24)return
 if(hour<=d.hour)d.day=(d.day+1)%112
 d.hour=hour;set()
}
export function almanacSave(){return {day:d.day,hour:+d.hour.toFixed(6)}}
export function loadTime(data){
 d.day=Number.isInteger(data?.day)&&data.day>=0&&data.day<112?data.day:0
 d.hour=Number.isFinite(data?.hour)&&data.hour>=0&&data.hour<24?data.hour:10.3
 d.rain=d.cloud=0;d.weather='晴';set()
}
export const dialTime=()=>[floor(d.hour),floor(d.hour*60+.00001)%60].map(v=>String(v).padStart(2,'0')).join(':')

export function skyAt(p,tour,delta,sub=false){
 const {x,y,z}=p,h=d.day*24+d.hour
 // A broad moving rain front meets the foothills. Dry lee of the northern
 // ridge, clear cloud tops and the local shelter of the old house.
 const damp=smooth(1702,2480,z)*(1-smooth(450,800,y))
 const low=.51+.26*sin(.892*h-.00063*x+.00021*z-2.8)+.135*sin(.38*h+.00129*z-1.2)+.12*cos(.71*h+.0013*x-.00089*z)
 const front=forecast(x,y,z,h,tour)
 const amount=1-Math.exp(-1.63*max(0,delta))
 d.rain=sub||y>810?0:d.rain+((front<.003?0:front)-d.rain)*amount
 if(d.rain<.0002)d.rain=0
 d.wind=.87+.24*sin(h*.74+z*.00092)+.68*d.rain
 d.cloud=min(1,max(d.rain,low*.745*damp))
 d.weather=sub?'水下':p.y>810?'雲上':d.rain>.54?'陣雨':d.rain>.086?'細雨':d.cloud>.45?'多雲':d.night>.71?'星夜':d.dusk>.39?d.hour<12?'晨曦':'晚霞':'晴'
 return d
}
const lightGold=new Color(0xffac67),moon=new Color(0xb9dcff),cold=new Color(0x7796cc),twilight=new Color(0xf39576)
const blue=new Color(0x233957),overcast=new Color(0x90a6b6),ground=new Color(0x6c7995)
export function illuminate(sun,fill,fog,under){
 const r=d.rain,n=d.night,g=d.dusk
 if(under){
  sun.intensity*=.36+.64*d.heat
  fill.intensity*=1-.254*n
  fog.color.multiplyScalar(1-.524*n)
  return
 }
 sun.color.lerp(lightGold,g*.71).lerp(moon,Math.max(n,.57*r))
 fill.color.lerp(moon,.37*d.heat).lerp(overcast,.27*r)
 fill.groundColor.lerp(ground,.5*r)
 fill.intensity*=1.114+.22*r+.182*g
 sun.intensity*=1.084-.124*d.cloud
 sun.intensity*=(.118+.882*d.heat+.147*g+.065*n)*(1-.768*r)
 fill.color.lerp(twilight,g*.22).lerp(cold,n*.696)
 fill.groundColor.lerp(ground,n*.926)
 fill.intensity*=(.952+.075*d.heat-.37*n-.118*g)*(1-.198*r)
 fog.color.lerp(twilight,.47*g).lerp(overcast,r*.76).lerp(blue,.962*n)
 fog.density+=.000118*g+.00158*r
}
export function bindSky(common){
 const U={cycle52:{value:new Vector3()},haze52:{value:0},sunAlt52:{value:1}}
 Object.assign(common,U)
 return ()=>{
  U.cycle52.value.set(d.heat,d.dusk,d.night)
  U.haze52.value=d.cloud;U.sunAlt52.value=d.altitude
 }
}
export const weatherGL=`
 uniform vec3 cycle52; uniform float haze52,sunAlt52;
 vec3 seaColour52(vec3 c,vec3 v,vec3 n){
  float l=clamp(dot(normalize(v+lightDir),n),0.,1.);
  float b=pow(l,98.);
  vec3 tint=mix(vec3(.93,.95,1.),vec3(1.),cycle52.x);
  c=mix(c*tint,vec3(.83,.456,.319)*dot(c,vec3(.27,.56,.17))+.16*b*vec3(1.,.71,.36),cycle52.y*.489);
  c=mix(c,c*vec3(.221,.306,.428)+vec3(.017,.044,.089)+b*vec3(.17,.25,.33),cycle52.z);
  return c;
 }
 vec3 atmosphere52(vec3 v,vec3 c,float f,float g,float h,float angle){
  vec3 wash=mix(vec3(.938,.538,.31),vec3(.143,.235,.437),pow(h,.422));
  wash+=exp(-4.1*h)*vec3(.253,.211,.22)*(.73-.22*angle);
  wash+=vec3(.32,.18,.06)*pow(angle,6.)+.69*vec3(1.,.95,.61)*pow(angle,169.);
  float dusk=cycle52.y;
  vec3 gold52=mix(vec3(.247,.198,.349),vec3(1.136,.681,.459),smoothstep(.52,1.15,dot(c,vec3(.28,.62,.1))));
  c=mix(c,mix(wash,gold52,g*.89),dusk);
  float light=dot(v,lightDir);
  c+=vec3(1.,.895,.62)*(.16*pow(angle,81.)+.79*smoothstep(.999829,.999905,light))*(1.-g)*(1.-cycle52.z);
  if(cycle52.z>.0001){
   vec3 night=mix(vec3(.141,.219,.336),vec3(.027,.051,.141),pow(h,.591));
   night+=vec3(.14,.18,.274)*pow(angle,27.);
   // Equal-area star field in view directions, free of screen-space drift.
   vec2 uv=v.xz/(1.+max(0.,v.y))*236.;
   vec2 id=floor(uv);
   float s=fract(sin(dot(id,vec2(47.171,9.137)))*24987.23);
   vec2 star=fract(vec2(s*173.86,s*53.712))*.82+.09;
   float grainStar=smoothstep(.955,.998,s)*(1.-smoothstep(.012,.185,length(fract(uv)-star)));
   float luminous=grainStar*(.851+.149*sin(tm*1.35+97.*s))*smoothstep(.023,.266,h);
   night+=vec3(.718,.827,1.)*(.24*pow(angle,221.)+.94*smoothstep(.999781,.999884,light)+luminous);
   night=mix(night,vec3(.169,.234,.315)*(.49+f*.53),clamp(g*.87+haze52*.09,0.,1.));
   c=mix(c,night,cycle52.z);
  }
  return mix(c,vec3(.319,.382,.468)*(.24+.46*cycle52.x)+.381*c,haze52*rain*.93);
 }
`

