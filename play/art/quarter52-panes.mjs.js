// The lower panes of the quay shops are already solid. Project three
// interior planes through the glass rather than putting a second opaque
// sheet over the Blender window. All measurements in pane-local metres.
// The quay has bookbinders, cruets and short lidded stoneware.
export const glassRoom52=`
float shutter52(vec2 p,vec2 s,float blur){
 return 1.-smoothstep(-blur,blur,max(abs(p.x)-s.x,abs(p.y)-s.y));
}
float ink52(float a){return fract(sin(a*71.317+8.213)*813.77);}
vec3 inside52(vec2 st,vec2 slope,float key,float dusk,float blur){
 vec2 back=st-1.86*slope,casePos=st-.846*slope,nearPos=st-.328*slope;
 float kind52=fract(key*.3171),stock=step(.43,kind52);
 float jars52=step(.84,kind52);
 // The lit wall beyond the cabinet. The lattice and hanging cord
 // move faster than the bottles as the viewer walks past the window.
 vec2 farCell=vec2(fract(back.x*.267)-.5,back.y-1.48);
 float recess=shutter52(farCell,vec2(.297,1.16),blur);
 float mullion=shutter52(farCell,vec2(.014,1.4),blur)+shutter52(farCell,vec2(.33,.052),blur);
 vec3 room=mix(vec3(.087,.039,.018),vec3(.149,.143,.094),stock*.654);
 room*=.659+.201*cos(back.y*2.43)+.132*ink52(floor(back.x*9.));
 room=mix(room,vec3(.089,.177,.188),recess*(1.-min(1.,mullion))*.617);
 vec2 lamp=vec2(fract(.451*back.x)-.5,back.y-1.836);
 float hood=shutter52(lamp,vec2(.086-.18*lamp.y,.109),blur)+shutter52(lamp-vec2(0.,.44),vec2(.005,.353),.5*blur);
 room=mix(room,vec3(.072,.035,.021),min(1.,hood));
 float glow=1.-smoothstep(.018,.126,length(vec2(lamp.x*3.4,lamp.y+.134)));
 room+=vec3(.631,.347,.087)*glow*(.543+.681*dusk);
 // Built-in shelves, two depths of joinery and the sales stock itself.
 float cx=fract(casePos.x*.568),upright=min(cx,1.-cx);
 float shelf=casePos.y/.558;
 float level=floor(shelf),fy=fract(shelf)*.558;
 float visible=smoothstep(.174,.219,casePos.y)*(1.-smoothstep(1.649,1.789,casePos.y));
 float gap=smoothstep(.064,.081,upright);
 float stride=mix(.119,.222,stock)+.051*jars52;
 float slot=floor(casePos.x/stride);
 float tex=ink52(slot+key+level*167.277);
 float xx=(fract(casePos.x/stride)-.5)*stride;
 float h=mix(.252,.444,ink52(slot+level*3.+key))*(1.-.253*jars52);
 float f52=clamp((fy-.061)/h,0.,1.);
 float width;
 vec3 stockColour;
 if(stock>.5){
  // A rounded punt and shoulder, flared lip and cork. The shorter
  // ceramic jars beside the market have broader necks and cobalt bands.
  float belly52=.063+.017*tex+.025*jars52;
  float lip52=smoothstep(.849,.901,f52)*(1.-smoothstep(.93,.978,f52));
  float neck52=mix(.317,.725,jars52);
  width=belly52*(1.-(1.-neck52)*smoothstep(.471+.139*jars52,.742+.071*jars52,f52));
  width+=.008*lip52-.012*(1.-smoothstep(0.,.077,f52));
  float curve52=xx/width;
  vec3 body52=mix(vec3(.298,.086,.013),vec3(.018,.112,.061),step(.516,tex));
  body52=mix(body52,vec3(.331,.231,.133),jars52);
  float band52=1.-smoothstep(.046,.046+.75*blur,abs(fy-.061-.307*h));
  vec3 glaze52=mix(vec3(.599,.396,.174),vec3(.046,.107,.152),jars52);
  stockColour=mix(body52,glaze52,.84*band52);
  stockColour=mix(stockColour,vec3(.36,.161,.054),smoothstep(.899,.923,f52));
  stockColour*=.438+.731*sqrt(max(0.,1.-curve52*curve52));
  float gleam52=1.-smoothstep(.0015,.009+.63*blur,abs(xx+.541*width));
  stockColour+=vec3(.291,.205,.108)*(gleam52*(.52+.43*f52)+.44*lip52);
 }else{
  width=stride*(.381+.076*tex);
  // A gilded headband on the round spine, cloth at the foot.
  xx+=.038*h*(.5-f52)*(1.-step(.258,tex));
  stockColour=mix(vec3(.274,.083,.033),vec3(.031,.093,.112),step(.37,tex));
  stockColour=mix(stockColour,vec3(.399,.241,.087),step(.708,tex));
  float gilt52=1.-smoothstep(.003,.006+blur,abs(abs(fy-.061-h*.697)-.038));
  float paper52=shutter52(vec2(xx,fy-.061-h*.69),vec2(width*.756,.019),.59*blur);
  stockColour=mix(stockColour,vec3(.64,.411,.155),max(.63*gilt52,.76*paper52));
  stockColour*=1.086-.49*min(1.,abs(xx/width));
 }
 float outline=shutter52(vec2(xx,fy-.061-h*.5),vec2(width,h*.5),blur);
 room=mix(room,stockColour,visible*gap*outline*step(.099,tex));
 vec3 oak=mix(vec3(.044,.014,.008),vec3(.217,.094,.021),smoothstep(.003,.053,fy));
 room=mix(room,oak,visible*(1.-smoothstep(.051,.074,fy)));
 room=mix(room,vec3(.129,.057,.025),visible*(1.-smoothstep(.016,.031,upright)));
 // The window itself stays fixed. Forward sill, ledgers and curtain edge
 // use the near plane. The pivot of a hanging label belongs to its cord.
 float bench=1.-smoothstep(.198,.258,nearPos.y);
 room=mix(room,vec3(.146,.061,.022)*(.774+.168*ink52(floor(nearPos.x*6.))),bench);
 vec2 sign52=vec2(fract(nearPos.x*.38)*2.63158-1.3,nearPos.y-1.556);
 sign52.y+=.081*sign52.x;
 float cord=shutter52(sign52-vec2(0.,.583),vec2(.011,.512),blur);
 float board=shutter52(sign52,vec2(.317,.136),blur);
 float badge=shutter52(sign52,vec2(.282,.104),blur);
 room=mix(room,vec3(.121,.049,.018),max(board,cord));
 room=mix(room,vec3(.433,.269,.109),badge);
 room=mix(room,vec3(.106,.074,.032),badge*(1.-smoothstep(.009,.023+blur,abs(sign52.y+.032))));
 float drape=smoothstep(.843,.98,abs(sin(nearPos.x*.993+key+.118*nearPos.y)));
 room=mix(room,vec3(.315,.202,.107)*(.715+.28*cos(nearPos.x*28.1)),drape);
 float edge=.72+.28*smoothstep(-.1,.82,st.y);
 return room*edge*mix(vec3(.962,.981,.975),vec3(1.43,1.122,.862),dusk);
}
`

// Apply only to the six lower shop windows bracketing the slope. These
// levels are the authored eaves minus their own storeys (town.py). The
// bakery window, belfry and upper-floor lamps retain their original glass.
export const marketGlass52=`
    if(vRest.z>36.0&&vRest.z<114.&&abs(vRest.x)>9.83&&abs(vRest.x)<29.81
       &&abs(vPlane.y)<.18&&length(vViewPosition)<52.){
     float sideZ=vRest.z<56.?43.:vRest.z<89.?69.:107.;
     float sillY=sideZ<56.?16.1375:sideZ<89.?11.125:3.3625;
     if(abs(vRest.z-sideZ)<6.94&&vRest.y<sillY+3.132&&vRest.y>sillY-1.235){
      vec2 st52=vec2(st.x,vRest.y-sillY+.25);
      vec2 shift=vec2(axisN.x>axisN.z?eye.z:eye.x,eye.y)/max(.324,n);
      float fade52=(1.-smoothstep(29.,52.,length(vViewPosition)))*smoothstep(.03,.475,n);
      float dusk52=porch52.x*(.263+.737*porch52.y);
      float blur52=clamp(.617*fwidth(st52.x)+.468*fwidth(st52.y),.006,.059);
      float seed52=vRest.x<0.?sideZ+.26:sideZ+1.837;
      vec3 stock52=inside52(st52,shift,seed52,dusk52,blur52);
      // Preserve the baked shade and the sky highlight at oblique angles.
      vec3 reflection=vec3(.033,.079,.11)*(.076+.761*tint);
      float sky52=.859+.141*sin(st52.y*4.76+eye.x*1.422);
      clay=mix(clay,stock52*.651+reflection*sky52,fade52);
      addLight=mix(addLight,stock52*(.219+.487*dusk52)+addLight*.188,fade52);
      rough=mix(rough,.227,fade52);
     }
    }
`
export const doorGlass52=`
   if(panel.z>6.5){
    vec2 uv52=panel.xy;
    float depth52=length(vViewPosition);
    vec3 display52=diffuseColor.rgb;
    if(depth52<48.){
     vec3 view52=normalize(cameraPosition-vec3(5140.,0.,4510.)-cityPos);
     vec2 horizontal52=vec2(cos(panel.w),sin(panel.w));
     float nv52=abs(dot(view52.xz,vec2(-horizontal52.y,horizontal52.x)));
     vec2 slope52=vec2(dot(horizontal52,view52.xz),view52.y)/max(nv52,.28);
     float filter52=clamp(.612*fwidth(uv52.x)+.431*fwidth(uv52.y),.005,.058);
     float fade52=(1.-smoothstep(23.,48.,depth52))*smoothstep(.03,.41,nv52);
     vec3 room52=inside52(uv52,slope52,panel.z,sky52.x,filter52);
     vec3 refl52=vec3(.057,.123,.169)*(.28+.31*(1.-nv52)+.257*smoothstep(.18,2.11,uv52.y));
     display52=mix(display52,room52*.72+refl52,fade52);
     totalEmissiveRadiance+=room52*(.278+.671*sky52.x)*fade52;
    }
    diffuseColor.rgb=display52;
   }else `

