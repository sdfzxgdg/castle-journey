// Cross bedding shared by the terrain and its eroded walls. The two
// stone faces are sampled separately. Interpolating the UVs themselves
// stretches a diagonal crag into a long dark comb. The existing packed
// soil's B channel is isotropic and gives broad stains without a grid.
export const aeolian52=`
 vec3 aeP=st47-vec3(7140.,260.,1130.);
 vec3 aeN=normalize(cross(dFdx(st47),dFdy(st47)));
 vec3 aeW=abs(aeN);aeW*=aeW;aeW/=max(.00001,aeW.x+aeW.y+aeW.z);
 vec2 aeMap=mat2(.912,.41,-.41,.912)*aeP.xz;
 vec4 aeStain=texture2D(plate47,(aeMap+vec2(.772,-.511)*aeP.y)*.001763);
 vec4 aeRill=texture2D(plate47,vec2(aeMap.y-.37*aeMap.x-.089*aeP.y,aeP.y+.83*aeMap.x)*vec2(.01137,.00379));
 vec2 aeWarp=vec2(aeStain.b-.524,aeRill.b-.526);
 float aeDip=aeP.y-.119*aeP.x+.084*aeP.z+3.76*sin(.0243*aeMap.x-.0151*aeMap.y)-.37;
 float aeH=aeDip+2.436*aeWarp.x+.736*aeWarp.y;
 vec2 aeFaceX=vec2(aeP.z+.136*aeP.y,aeH);
 vec2 aeFaceZ=vec2(aeP.x-.217*aeP.y,aeH);
 vec4 aeLime=texture2D(rock47,aeFaceX*vec2(.0187,.0343)+.042*aeWarp.xy)*aeW.x+
             texture2D(rock47,aeFaceZ*vec2(.0191,.0335)-.036*aeWarp.yx)*aeW.z+
             texture2D(rock47,(aeMap+.381*aeP.yy)*.0284+.018*aeWarp.xy)*aeW.y;
 vec4 aeLayer=texture2D(plate47,vec2(.00451*(aeMap.x+.496*aeMap.y),.0443*aeH)+.017*aeWarp.yx);
 vec4 aeFlake=texture2D(plate47,(aeMap+vec2(.618,.94)*aeP.y)*.164-.067*aeWarp.xy);
 // Coarse ochre lenses, an iron-rich middle bed and outcrops bleached
 // by moving grit cross each rib at different heights and inclinations.
 float aeLevel=aeH+.579*(aeLime.b-.54)+.252*(aeLayer.b-.522);
 float aeRim=abs(aeLevel-6.77-.126*aeMap.x);
 float aeOxide=(1.-smoothstep(3.2,8.47,abs(aeLevel-21.3)))*smoothstep(.297,.679,aeStain.b+.53*aeWarp.y);
 float aePale=(1.-smoothstep(.74,2.9,aeRim))*.39+
   (1.-smoothstep(1.73,4.63,abs(aeLevel-32.46+.044*aeMap.y)))*.57+
   (1.-smoothstep(5.4,8.57,abs(aeLevel-54.2)))*.37;
 float aeScar=smoothstep(.315,.65,aeRill.b-.63*aeWarp.x)*(1.-smoothstep(.082,.341,aeLime.b+.24*aeWarp.y));
 float aeShade=smoothstep(.26,.793,aeStain.b+.73*aeWarp.y+.543*(aeLayer.b-.525));
 vec3 aeBed=mix(vec3(.188,.064,.035),vec3(.505,.23,.094),aeShade);
 aeBed=mix(aeBed,vec3(.266,.069,.035),.595*aeOxide);
 aeBed=mix(aeBed,vec3(.624,.345,.173),aePale*(.436+.74*aeLayer.b));
 float aeFriable=smoothstep(.452,.671,aeLayer.b-.327*aeWarp.y);
 float aeJoint=1.-smoothstep(.12,.423,aeLayer.b-.486*aeWarp.x);
 float aeDust=smoothstep(.652,.946,aeN.y+.41*aeWarp.y+.379*(aeLime.b-.54));
 vec3 aeSand=mix(vec3(.324,.167,.096),vec3(.66,.394,.181),aeShade);
 vec3 aeColor=mix(aeBed,aeSand,aeDust*(.51+.335*aeRill.b));
 aeColor*=1.+.753*(aeLime.b-.526)+.919*(aeFlake.b-.524)+.736*(aeLayer.b-.526)+.104*aeFriable-.301*aeScar-.211*aeJoint;
 vec2 aeRelief=.638*(aeLime.rg-.5)+.443*(aeLayer.rg-.5)+.819*(aeFlake.rg-.5);
`

