// Ground work uses the rendered heightfield itself. No coplanar overlays
// under rails, crops or melting snow. Keep each treatment local to its site.
export const workedGround=`
 vec4 tread114=vec4(0.);
 {
  vec2 site;
  site=p-vec2(1500.,6530.);
  if(max(abs(site.x),abs(site.y))<184.){
    float s=(1.-smoothstep(92.,166.,length(site)))*smoothstep(9.,17.,abs(site.x+.61*site.y+5.));
    float w=smoothstep(.43,.74,.6*d+.47*texture2D(grain,p*.0047).r+.098*sin(site.y*.244+sin(site.x*.076)));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.115,.224,.027),vec3(.631,.624,.154),w),s*.58);
  }
  site=p-vec2(4020.,6250.);
  if(abs(site.x)<108.&&abs(site.y)<120.){
    float a=abs(abs(site.x)-8.);
    float work=(1.-smoothstep(31.,69.,abs(site.x)))*(1.-smoothstep(52.,83.,abs(site.y-8.)));
    float rail=(1.-smoothstep(.34,1.55,a))+ .53*(1.-smoothstep(.06,.25,abs(a-.56)));
    float weather=texture2D(grain,p*.137).r;
    float salt=smoothstep(.17,.41,weather-.44*d);
    float rust=clamp(work*rail,0.,1.);
    vec2 slab=site*vec2(.61,1.13); slab.x+=.5*mod(floor(slab.y),2.);
    vec2 joint=abs(fract(slab)-.5);
    float seam=1.-smoothstep(.015,.033,min(.5-joint.x,.5-joint.y));
    float close=1.-smoothstep(.088,.52,fwidth(slab.x)+fwidth(slab.y));
    vec3 worn=mix(vec3(.116,.098,.081),vec3(.416,.409,.37),d+.17*salt);
    diffuseColor.rgb=mix(diffuseColor.rgb,worn*(.79+.43*weather-.275*seam*close),.88*work);
    diffuseColor.rgb*=1.-.56*rust;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.063,.04),.32*rust*weather);
  }
  site=p-vec2(5530.,3630.);
  if(max(abs(site.x),abs(site.y))<180.){
    float wheel=abs(length(site*vec2(1.,1.22))-71.+d*3.11);
    float kiln=length((site-vec2(-52.,0.))*vec2(1.,.39));
    float scorch=(1.-smoothstep(6.,27.,kiln+11.*(d-.5)));
    float tracks=1.-smoothstep(1.14,7.1,wheel);
    float bank=1.-smoothstep(72.,105.,length(site));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.53,.47),bank*(.47+.47*d));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.047,.036)*(.41+1.18*d),.87*scorch+.33*tracks);
  }
  site=p-vec2(2160.,4680.);
  if(max(abs(site.x),abs(site.y))<183.){
    float tidal=1.-smoothstep(.31,1.64,abs(earth.y-.51));
    float mud=tidal*smoothstep(.21,.81,d+.114*sin(site.x*.46+site.y*.172+.66*d));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.042,.063,.066)+vec3(.091,.068,.015)*d,mud*.84);
  }
  site=p-vec2(9580.,2810.);
  if(max(abs(site.x),abs(site.y))<223.){
    float path=abs(site.y-22.+site.x*.137-2.4*sin(site.x*.048)-d*.4);
    float stone=(1.-smoothstep(84.,190.,length(site)));
    float band=1.-smoothstep(1.,4.6,path);
    vec3 bluff=mix(vec3(.095,.127,.027),vec3(.513,.421,.084),smoothstep(.34,.73,d+.078*sin(.46*site.y+sin(.31*site.x))));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(bluff,vec3(.46,.347,.21),band),stone*.56);
  }
  site=p-vec2(6090.,5230.);
  if(max(abs(site.x),abs(site.y))<76.&&earth.y>1.3){
    float turning=abs(length((site-vec2(1.,-21.))*vec2(.94,1.18))-12.);
    float path=min(turning,abs(site.x-1.));
    float t=(1.-smoothstep(1.1,2.4,path+.53*d))*(1.-smoothstep(21.,33.,abs(site.y+19.)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.677,.52,.314)*(.6+.77*d),t);
  }
 }
`
// Applied after general snowfall. Melt and mineral form irregular islands
// in the lee, while compacted tracks continue through the white foreground.
export {snowGround52 as passGround} from './pass52-ground.mjs.js'
