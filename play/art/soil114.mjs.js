// Relief belongs to the shared terrain, not to each boulder or to a second
// draw over the road. All positions and the slope break below are in metres.
export const strata114=`
    // A single oblique xz projection contracts to a line on one side of
    // the valley. Carry one bed elevation around both return faces instead.
    vec3 bank114=abs(normalize(planeN52));
    // Loose stone breaks through the soil in patches on the shoulder.
    // Keep fully exposed faces and the bottom of a flat path continuous.
    float edge114=smoothstep(.058,.279,1.-bank114.y+.102*(m47.a-.465)+.061*(a47.b-.527));
    float face114=edge114*smoothstep(.9,6.,st47.y)*(1.-range77);
    vec3 bite114=vec3(0.);
    // Compute derivatives before branching. Both faces share one warped
    // datum, including its screen footprint when approaching at an angle.
    vec3 tilt114=vec3(.067,1.,-.096);
    float level114=dot(st47,tilt114)+2.13*(stain-.5)+6.8*(clouds-.5);
    float dx114=dFdx(level114),dy114=dFdy(level114);
    if(face114>.002){
     vec2 aspect114=bank114.xz*bank114.xz;
     float east114=aspect114.x/max(.0001,aspect114.x+aspect114.y);
     vec2 bedScale114=vec2(.0137,.026);
     vec4 eastBed114=textureGrad(rock47,vec2(st47.z,level114)*bedScale114,
       vec2(wx47.z,dx114)*bedScale114,vec2(wy47.z,dy114)*bedScale114);
     vec4 northBed114=textureGrad(rock47,vec2(st47.x,level114)*bedScale114,
       vec2(wx47.x,dx114)*bedScale114,vec2(wy47.x,dy114)*bedScale114);
     vec4 seam114=mix(northBed114,eastBed114,east114);
     // Thin scarp edges and wide shelves break up the large stone faces.
     // Use the pixel footprint to melt the undercut into the distant slope.
     float lift114=level114*.213+.17*sin(.432*level114)+.185*(seam114.a-.465)+.076*(seam114.b-.536);
     float footprint114=abs(dx114)+abs(dy114);
     float resolved114=1.-smoothstep(.19,1.16,footprint114);
     float band114=fract(lift114)-.48;
     float crack114=(1.-smoothstep(.014,.077+.074*min(1.,footprint114),abs(band114)))*resolved114;
     float ridge114=(1.-smoothstep(.031,.16,abs(band114-.113)))*resolved114;
     float joint114=smoothstep(.22,.68,seam114.a+.41*(broad-.5))*face114;
     diffuseColor.rgb*=1.+joint114*(.114*ridge114-.258*crack114);
     // Slightly cool exposed slate, iron oxide at weathered seam bases.
     vec3 slate114=mix(vec3(.87,.95,1.07),vec3(1.08,.96,.86),arid);
     diffuseColor.rgb*=mix(vec3(1.),slate114,face114*(.78-.41*seam114.a));
     // Fines collect in recessed beds. The projecting lip stays drier.
     float oxide120=joint114*crack114*(.47+.53*arid);
     diffuseColor.rgb*=1.-oxide120*vec3(.029,.104,.171)-rainFilm85*joint114*crack114*.14;
     // Soil grain projected from above must not streak down sheer walls.
     float upright120=face114*smoothstep(.37,.73,1.-bank114.y);
     a47.b=mix(a47.b,.527,upright120);
     b47.b=mix(b47.b,.527,upright120);
     micro47.b=mix(micro47.b,.527,upright120);
     m47=mix(m47,seam114,face114);
     float lip120=.125*(ridge114-crack114)*joint114;
     bite114=vec3((northBed114.r-.5)*(1.-east114),0.,(eastBed114.r-.5)*east114)
             +tilt114*(seam114.g-.5+lip120);
    }
`
export const ground114=`
    // Project the two face gradients into the tangent plane. A ground
    // tangent from xz alone collapses on vertical cuts.
    if(face114>.002){
     vec3 delta114=mat3(viewMatrix)*bite114;
     normal=normalize(normal+face114*.84*(delta114-normal*dot(normal,delta114)));
     relief47*=1.-.83*face114;
    }
    // Surveyed tread: cover, pressure, disturbed shoulder, grass crown.
    // Packed soil and the dry shoulder are read from the very same maps as
    // the plot surface. No new sampler, geometry or terrain depth offset.
    float roadRange120=distance(st47,cameraPosition);
    float traffic114=tread114.x*(1.-smoothstep(94.,158.,roadRange120));
    // Ruts sink 21 mm, the crown stands 12 mm proud. Differentiate the
    // surveyed profile, not the grain, keeping loose grit out of the rut.
    float profile120=tread114.x*dot(tread114.yzw,vec3(-.021,.006,.012));
    float rutX120=dFdx(profile120),rutY120=dFdy(profile120);
    if(traffic114>.001){
     vec3 trackN120=normalize(cross(wx47+vec3(0.,rutX120,0.),wy47+vec3(0.,rutY120,0.)));
     vec3 turn120=trackN120-hillside;
     float nearby120=traffic114*(1.-smoothstep(13.,44.,roadRange120));
     float limit120=inversesqrt(1.+49.*dot(turn120,turn120));
     normal=normalize(normal+mat3(viewMatrix)*turn120*(nearby120*limit120));
     float crushed114=smoothstep(.19,.82,tread114.y+.56*(b47.b-.52));
     float shingle114=smoothstep(.27,.73,tread114.z+.61*(a47.b-.52));
     float tuft114=tread114.w*smoothstep(.34,.69,.54*a47.b+.46*b47.b);
     float pocket120=smoothstep(.28,.72,.57*broad+.43*a47.b);
     float grit114=smoothstep(.575,.726,micro47.b+.33*(b47.b-.527)+.14*(pocket120-.5));
     float trough114=(.161+(.13+.14*pocket120)*rainFilm85+.16*(.55-a47.b))*crushed114;
     vec3 soil114=diffuseColor.rgb*(1.-trough114+.17*shingle114+.48*(b47.b-.525));
     soil114=mix(soil114,vec3(.12,.153,.043)*(.43+1.02*a47.b),.57*tuft114);
     vec3 chip114=mix(vec3(.169,.119,.076),vec3(.588,.482,.333),a47.b);
     soil114=mix(soil114,chip114,grit114*(.13+.54*shingle114)*(1.-crushed114)*(1.-tuft114));
     diffuseColor.rgb=mix(diffuseColor.rgb,soil114,traffic114);
     relief47*=1.+traffic114*(shingle114*.64-.65*crushed114);
    }
`
