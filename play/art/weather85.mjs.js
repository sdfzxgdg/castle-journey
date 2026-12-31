import {asset137} from '../asset137.js'
// All distances are in game metres. The common map is linear, periodic,
// and mipmapped. See qa/weather.py for synthesis and channel definitions.
export async function weatherAtlas85(T){
 const r=await asset137('assets/earth/weather85.bin')
 if(!r.ok)throw Error('無法讀取雲影與潮光資料')
 const data=new Uint8Array(await r.arrayBuffer())
 if(data.length!==768*768*4)throw Error('雲影資料長度錯誤')
 const t=new T.DataTexture(data,768,768,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.generateMipmaps=t.needsUpdate=true
 return t
}
export const air85=`
 uniform sampler2D weather85;
 // xy advected distance, z breeze, w ground film
 uniform vec4 front85;
 vec2 windUV85(vec2 xz){
   return (xz-front85.xy)*vec2(.00034,.000388);
 }
 float vapor85(vec2 uv){
   return textureLod(weather85,uv,1.).b+.077*(haze52-.31)+rain*.252;
 }
 float penumbra85(vec3 p){
   vec2 q=windUV85(p.xz+lightDir.xz*(704.-p.y)/max(.20,lightDir.y));
   float mass=textureLod(weather85,q,3.62).b+.113*(haze52-.31);
   return smoothstep(.454,.796,mass)*(1.-smoothstep(660.,774.,p.y))*
     (1.-rain*.86)*cycle52.x*smoothstep(.115,.44,lightDir.y);
 }
 // The same moving, eroded deck seen looking up or from a reflection.
 vec4 cumulus85(vec3 v,vec3 eye){
   float h=max(.04,v.y);
   float layer=704.-eye.y;
   float fade=smoothstep(.084,.32,v.y)*smoothstep(0.,124.,layer);
   if(fade<=.001)return vec4(0.);
   vec2 q=windUV85(eye.xz+v.xz*(layer/h));
   vec2 off=lightDir.xz*.026;
   float body=vapor85(q);
   float cap=vapor85(q+off-v.xz*.016);
   float edge=textureLod(weather85,q*3.93+vec2(.29,.47)+front85.xy*.00027,1.64).b;
   float thickness=.67*body+.33*cap+.12*(edge-.5);
   float cover=smoothstep(.546,.709,thickness);
   float aureole=pow(max(0.,dot(v,lightDir)),6.);
   float warm=clamp(.66+2.1*(body-cap)+.68*(.59-body)+.16*(edge-.5),.01,1.);
   vec3 base=mix(vec3(.385,.487,.669),vec3(1.054,1.012,.949),warm);
   base+=vec3(.23,.169,.09)*aureole*(1.-cover);
   base=mix(base,vec3(.31,.38,.482)*(.95+.4*warm),rain*.83);
   return vec4(base,fade*cover*.94);
 }
 // The same suspended silt and near-pass weight must act on both the
 // water sheet and the terrain seen through it. Distances in metres.
 float silt97(vec2 xz){
   return 1.-smoothstep(.85,1.8,length((xz-vec2(2068.,4709.))/vec2(84.,63.)));
 }
 float nearBed97(float eyeHeight,float forwardDepth){
   return (1.-smoothstep(36.,106.,eyeHeight))*(1.-smoothstep(51.,174.,forwardDepth));
 }
 float focus85(vec2 point){
   vec2 st=point*.028;
   vec2 wobble=texture2D(weather85,st*.63+tm*vec2(-.009,.004)).rg-.5;
   float a=texture2D(weather85,st+.012*wobble+vec2(.003,-.004)*tm).a;
   float b=texture2D(weather85,st.yx*1.19-.017*wobble+vec2(.004,.002)*tm).a;
   return max(.0,1.32*a*a+.87*b*b-.205);
 }
`
export const tide85=`
 if(sub<.5&&L<960.){
   float near85=1.-smoothstep(74.,361.,L);
   vec2 flow85=p.xz*vec2(.018,.031);
   vec2 s85=texture2D(weather85,flow85+tm*vec2(-.020,-.009)).rg-.5;
   vec2 detail85=texture2D(weather85,flow85.yx*2.12+tm*vec2(.008,-.016)).rg-.5;
   float storm85=clamp(rain+.44*(front85.z-.88),0.,1.);
   float shelter85=mix(1.-lee*.58,.29,lakePlane)*(1.-.72*marsh47);
   vec2 chop85=(s85+.5*detail85)*(.217*near85+.057)*(shelter85+.53*storm85);
   vec3 normal85=normalize(n+vec3(chop85.x,0.,chop85.y));
   vec3 ray85=reflect(-v,normal85);
   float fres85=pow(1.-clamp(dot(normal85,v),0.,1.),3.);
   float lit85=cycle52.x*(1.-.86*rain);
   float distance85=1.-smoothstep(310.,945.,L);
   float m85=max(0.,(deep-.4235294)*76.5);
   vec3 sky85=mix(vec3(.68,.837,.951),vec3(.149,.389,.676),clamp(ray85.y*1.32,0.,1.));
   vec4 w85=cumulus85(ray85,p);
   sky85=mix(sky85,w85.rgb,w85.a);
   sky85=mix(sky85,vec3(.411,.521,.612),.76*rain);
   float spec85=max(0.,dot(normal85,normalize(v+lightDir)));
   float ridge85=smoothstep(.51,.98,s85.y+detail85.x+.32);
   if(lakePlane<.5){
     float reef85=smoothstep(.49,3.6,m85)*(1.-smoothstep(7.,26.,m85))*(1.-marsh47);
     vec3 reefTint85=mix(vec3(.018,.438,.481),vec3(.132,.827,.706),
       clamp(.39+.94*w(p.xz*.00083)+.39*w(p.xz*.0026)+.27*(s85.x+s85.y),.0,1.));
     c=mix(c,reefTint85,.26*reef85*(1.-fres85)*near85);
     float coast85=(1.-smoothstep(7.,24.,m85))*near85;
     float bank85=smoothstep(.5,3.7,m85)*coast85*(1.-marsh47);
     vec3 pool85=mix(vec3(.053,.764,.686),vec3(.009,.328,.487),smoothstep(4.,22.,m85+4.*s85.y));
     c=mix(c,pool85*(.91+.36*s85.x+.19*detail85.y),.48*bank85*lit85*(1.-fres85));
     // At low altitude the projected light belongs to the visible bed.
     // Fade out its proxy at exactly the rate the bed pass fades in.
     float bed97=nearBed97(cameraPosition.y,-(viewMatrix*vec4(p,1.)).z);
     if(reef85>.001&&bed97<.999)
      c+=vec3(.46,.51,.288)*focus85(p.xz+vec2(a,b)*.106+chop85*.72)*reef85*lit85*near85*(1.-fres85)*(1.-bed97);
     float surf85=1.-smoothstep(.12,1.46,abs(m85-1.24-.68*sin(.93*tm+4.*a+1.9*b)));
     float lace85=smoothstep(.31,.61,texture2D(weather85,p.xz*.028+.06*chop85-tm*.008).a+.57*s85.x);
     c=mix(c,vec3(.954,.996,.968),surf85*lace85*near85*.78*(1.-marsh47));
     // This beach lies outside the six spray-map bays. Reuse the depth
     // and lace already sampled here. Fade the sheet over the sand before
     // the mesh cut, then break the next shoreward crest into short runs.
     if(abs(p.x-2950.)<115.&&abs(p.z-1110.)<440.&&m85<3.){
      float beach99=(1.-smoothstep(87.,115.,abs(p.x-2950.)))*(1.-smoothstep(372.,440.,abs(p.z-1110.)))*distance85;
      float toe99=beach99*(1.-smoothstep(.22,1.47,m85));
      opacity*=1.-.94*toe99;
      c=mix(c,vec3(.42,.57,.56)+.11*b,.68*toe99);
      float front99=sin(2.88*m85+.093*p.z+1.12*tm+3.2*a+1.55*b);
      float wash99=smoothstep(.18,.9,front99+.58*detail85.y)*(.21+.79*lace85);
      wash99*=smoothstep(.31,.95,m85)*(1.-smoothstep(1.47,3.,m85));
      c=mix(c,vec3(.923,.984,.942),.76*beach99*wash99*(1.-smoothstep(160.,466.,L)));
     }
   }
   float gloss85=pow(spec85,520.)*.38+pow(spec85,2480.)*1.28;
   float blend85=(.011+.269*fres85+.37*storm85)*distance85*(1.-.71*lakePlane);
   c=mix(c,sky85,blend85);
   c*=1.-.226*storm85*distance85;
   float break85=(1.-smoothstep(27.,139.,L))*(1.-.83*marsh47);
   if(lakePlane<.5&&break85>.0){
    float groove85=clamp(.52+1.26*s85.y+.56*detail85.x,.0,1.);
    c*=1.+break85*(groove85-.5)*.38;
    float whitecap97=smoothstep(.544,.854,s85.x+detail85.y)*break85*lit85;
    c+=vec3(.41,.527,.486)*whitecap97*(.36+.64*storm85);
   }
   c+=lit85*vec3(1.,.849,.604)*distance85*(gloss85+.118*ridge85*near85*(1.-.84*marsh47))*(1.-.32*lakePlane);
   c=mix(c,c*vec3(.698,.79,.884),distance85*penumbra85(p));
   if(rain>.025&&L<55.){
     // Rings grow out from stationary strike points in metres.
     vec2 cell85=p.xz*1.34;
     vec2 r85=textureLod(weather85,(floor(cell85)+.5)/768.,0.).rg;
     float age85=fract(tm*1.49+dot(r85,vec2(27.,83.)));
     float rim85=abs(length(fract(cell85)-.29-.42*r85)-.284*age85);
     float pulse85=(1.-smoothstep(.003,.026,rim85))*(1.-age85);
     c+=vec3(.23,.26,.28)*pulse85*rain*(1.-smoothstep(15.,54.,L));
   }
 }
`
