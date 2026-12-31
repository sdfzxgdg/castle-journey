import {asset137} from '../asset137.js'
// Cumulus mass & three directional transfer functions in one RGBA texture.
// Header is little-endian. The clear runs contain no bytes. Source:
// studio/daylight.cpp. No colour profile, exposure or sun baked into the data.
export function unpackSky(T,raw){
 const fail=()=>{throw Error('無法讀取雲層，請檢查天空資料是否完整。')}
 if(!(raw instanceof ArrayBuffer)||raw.byteLength<10||raw.byteLength>12600000)fail()
 const a=new Uint8Array(raw),view=new DataView(raw),word=i=>view.getUint16(i,true)
 if(a[0]!==83||a[1]!==75||a[2]!==89||a[3]!==50||word(4)!==4096||word(6)!==512)fail()
 const data=new Uint8Array(4096*512*4)
 let pos=0,i=8
 while(i<a.length){
  if(i+2>a.length)fail()
  const tag=word(i),n=(tag&32767)*4;i+=2
  if(n===0||pos+n>data.length)fail()
  if(tag&32768){
   if(i+n>a.length)fail()
   data.set(a.subarray(i,i+n),pos);i+=n
  }
  pos+=n
 }
 if(pos!==data.length)fail()
 const m=new T.DataTexture(data,4096,512,T.RGBAFormat)
 m.wrapS=T.RepeatWrapping;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
 m.generateMipmaps=true;m.needsUpdate=true
 return m
}
import {weatherAtlas85} from './weather85.mjs.js'
export async function prepareSky(T){
 const response=await asset137('assets/earth/sky52.bin')
 if(!response.ok)throw Error('無法載入天空雲層')
 const [raw,weather]=await Promise.all([response.arrayBuffer(),weatherAtlas85(T)])
 const sky=unpackSky(T,raw);sky.userData.weather85=weather
 return sky
}
export const sunlightSky=`
uniform sampler2D dome;
uniform float evening;
// Draw the sky and reflect it from lake and sea with the same ray function.
// This is the horizon bank. High cirrus occupies its own wind layer.
vec4 weatherBank52(vec3 v){
 float h=clamp(v.y,0.,.999999);
 float theta=atan(v.x,v.z);
 float lift=asin(h)+max(0.,cameraPosition.y-80.)*.000072;
 vec2 wind=vec2(tm*.000016,0.);
 vec2 uv=vec2(.5+theta*.159154943,lift*1.27323954)+wind;
 // atan wraps at the north meridian. Use the short periodic step
 // across that seam rather than a whole sky's width for the mip level.
 vec2 dx52=dFdx(uv),dy52=dFdy(uv);
 dx52.x-=floor(dx52.x+.5);dy52.x-=floor(dy52.x+.5);
 vec4 transfer=textureGrad(dome,uv,dx52,dy52);
 float side=clamp(dot(lightDir.xz,vec2(v.z,-v.x))*1.31,-1.,1.);
 float t=transfer.r;
 float direct=mix(transfer.b,mix(transfer.g,transfer.a,step(0.,side)),abs(side))/max(.01,t);
 float glow=pow(max(0.,dot(v,lightDir)),7.);
 float density=clamp(direct*.91+.13*glow+.06*(1.-t),0.,1.);
 vec3 low=vec3(.337,.437,.622);
 vec3 cold=mix(low,vec3(.749,.756,.815),smoothstep(.145,.629,density));
 vec3 sunlit=mix(vec3(1.03,.878,.744),vec3(1.126,1.065,.966),smoothstep(.627,.991,density));
 vec3 colour=mix(cold,sunlit,smoothstep(.365,.872,density));
 colour+=vec3(.164,.145,.088)*glow*smoothstep(.2,.99,density);
 float horizon=1.-smoothstep(.017,.213,h);
 colour=mix(colour,vec3(.929,.902,.871),horizon*.37);
 return vec4(colour,t*smoothstep(.002,.043,v.y+.00005*cameraPosition.y));
}
vec3 openSky52(vec3 v){
 float h=max(v.y,0.);
 vec3 blue=mix(vec3(.887,.913,.932),vec3(.172,.496,.792),smoothstep(0.,.709,pow(h,.69)));
 blue=mix(blue,vec3(.108,.306,.595),.71*pow(h,1.22));
 return blue+vec3(.49,.365,.231)*pow(max(0.,dot(v,lightDir)),11.);
}
vec3 lightSky(vec3 v){
 vec4 bank=weatherBank52(v);
 return mix(openSky52(v),bank.rgb,bank.a);
}
`

export const solarView=`
 float field(vec2 p){return texture2D(grain,p/256.).r;}
 vec3 celestial52(vec3 ray){
 vec3 v=normalize(ray);float h=max(v.y,0.),a=max(0.,dot(v,lightDir));
 vec3 c=openSky52(v);
 vec2 p=v.xz/(h+.049)*vec2(1.86,5.156)+(cameraPosition.xz+tm*vec2(2.5,1.))*.0013;
 float f=.5*field(p)+.24*field(p*2.5)+.14*field(p*5.4)+.08*field(p*13.)+.04*field(p*28.);
 float g=smoothstep(.47,.731,f)*smoothstep(.12,.46,h);
 vec3 cloud=mix(vec3(.815,.858,.936),vec3(1.,.99,.95),smoothstep(.48,.66,f+.08*field(p+.11)));
 c=mix(c,cloud,g*.31);
 vec4 deck85=cumulus85(v,cameraPosition);
 c=mix(c,deck85.rgb,deck85.a);
 g=max(g*.4,deck85.a);
 vec4 bank52=weatherBank52(v);
 g=max(g,bank52.a);
 vec3 lining85=bank52.rgb*vec3(1.,.908,.868)+vec3(.109,.017,.041)*a;
 c=mix(c,mix(bank52.rgb,lining85,cycle52.y),bank52.a*(1.-.74*rain)*(1.-.69*deck85.a));
 c=mix(vec3(.794,.875,.937),c,smoothstep(-.016,.08,v.y));
 c=atmosphere52(v,c,f,g,h,a);
 return c;
 }
`
