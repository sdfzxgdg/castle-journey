// The 8 m coastal terrain is the single support surface. These surveyed
// shelf sections use the same data for view, sounding and vessel contact.
const {min,max,sin,cos,abs,hypot,round}=Math
const edge=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
export function eastShelf(field){
 for(let j=547;j<=605;j++)for(let i=989;i<=1023;i++){
  const x=i*8-8040,z=j*8-4480,id=j*1401+i
  const old=field[id]/10
  if(old> -11)continue
  const roll=sin(.053*x+.028*z)+.62*cos(.16*z-.053*x)+.27*sin(x*.29+.22*z)
  const fault=.066*z-.143*x
  const side=abs(x-3.2*sin(z*.06))
  // An apron 22–29 m below the mooring falls into a 78 m gorge.
  // Preserve the open axis and enough draft for all departure angles.
  const north=edge(-99,-23,z)*edge(161,110,z)*edge(118,78,abs(x))
  const groove=edge(17,37,side)
  const axis=23.4+46.6*edge(3,137,z+4*roll)+5.4*edge(48,123,z)
  const bench=groove*(7.6+1.8*cos(fault)+3.6*roll)
  const shoal=4.8*edge(70,12,hypot(x+40,z-13))
  const floor=-max(11.4,axis-bench-shoal+(1.01+groove)*roll)
  let y=old+(max(old,floor)-old)*north
  // Low stepped fore-reefs and a sandy saddle beyond the sea arch.
  // Keep the gallery posts keyed into their original foundations.
  const annulus=edge(4,32,side)*edge(99,67,side)
  const lip=edge(63,132,z)*edge(267,178,z)*annulus
  const lamp=edge(135,189,z)*edge(336,266,z)*edge(99,66,side)
  const ledge=4.1+3.1*roll+6.2*edge(.07,.8,sin(fault*.63+roll*.33))
  const tide=2.85+1.6*sin(.115*x+z*.037)+1.1*roll
  y+=lip*max(.37,ledge)+lamp*max(.35,tide)
  // No above-water coastline changes. The fore-reef must stay beneath
  // the old seabed margins at the edges and the marked navigation lane.
  field[id]=round(10*min(max(old,-11.4),y))
 }
 // Outer shelf. Erode an arc between two stepped banks. Preserve land,
 // the original port and a deep central passage beneath the divers.
 for(let j=564;j<=594;j++)for(let i=1027;i<=1047;i++){
  const x=i*8,z=j*8,id=j*1401+i,old=field[id]/10
  if(old> -32)continue
  const fade=edge(8216,8240,x)*edge(8376,8320,x)*edge(4512,4540,z)*edge(4752,4680,z)
  const wash=2.7*sin(z*.21+x*.09)+1.5*cos(x*.27-z*.11)
  const r=abs(hypot(x-8164,z-4600)-98+wash)
  const shelf=-68+18*edge(9,23,r)+12*edge(26,38,r)+wash
  field[id]=round(10*(old+fade*(shelf-old)))
 }
}

// Ground shader injection, in metres. The sun bands use the same phase and
// orientation as the living reef, so they cross the actual terrain and rock
// faces. No horizontal disc, underwater decal or second transparent pass.
export const eastSand52=`
 {
  vec3 shelf52=earth-vec3(8040.,0.,4690.);
  if(earth.y<-.18&&abs(shelf52.x-94.)<327.&&abs(shelf52.z+172.)<397.){
   float shoal52=1.-smoothstep(2.,47.,-earth.y);
   float reef52=(1.-smoothstep(226.,327.,abs(shelf52.x-94.)))*(1.-smoothstep(304.,397.,abs(shelf52.z+172.)));
   float dist52=distance(cameraPosition,earth);
   float crisp52=1.-smoothstep(20.,99.,dist52);
   vec2 u52=vec2(.89*shelf52.x+.48*shelf52.y,shelf52.z+shelf52.y*.47);
   float bed52=texture2D(grain,u52*.0045).r;
   float sand52=u52.x*5.82+u52.y*4.13+2.57*sin(.66*u52.y-.19*u52.x)+bed52*9.;
   float fine52=.071*cos(sand52)+.063*sin(sand52*2.28+.27);
   float stone52=smoothstep(.52,.79,.42*d+.58*bed52);
   vec3 ochre52=mix(vec3(.118,.314,.347),vec3(.66,.606,.39),shoal52);
   vec3 cold52=mix(vec3(.047,.159,.172),vec3(.119,.267,.236),shoal52);
   vec3 colour52=mix(ochre52,cold52,stone52)*(.61+.42*d+.36*bed52+crisp52*fine52);
   vec2 light52=u52*1.16;
   light52+=vec2(.89,.69)*sin(light52.yx*1.49+eastClock*.37)+.26*cos(light52.yx*2.14+eastClock*.52);
   float bands52=sin(light52.x)+cos(light52.y)+.58*cos(.64*light52.x+1.19*light52.y+eastClock*.51);
   // At the east slip caustics belong to the sand, not to a second
   // translucent ceiling. Attenuate with depth, cloud and pixel footprint.
   float print52=clamp(.27*fwidth(bands52),.021,.53);
   float rays52=(1.-smoothstep(.017,.189+print52,abs(bands52)))*(.185/(.164+print52));
   float caul52=(1.-.841*smoothstep(.03,.79,rain))*(1.-smoothstep(2.8,34.,-earth.y));
   float pool52=(rays52-.115)*caul52*(.082+.918*crisp52);
   colour52*=1.+vec3(.323,.421,.292)*pool52;
   diffuseColor.rgb=mix(diffuseColor.rgb,colour52,reef52*smoothstep(.18,2.7,-earth.y));
  }
 }
`

// The East Cape ridge separates the clear lee from the turbulent shelf.
// Fits in the existing ocean pass and keeps its depth, reflection and alpha.
export const eastWindSea52=`
 {
  vec2 cape52=p.xz-vec2(9580.,2810.);
  if(lakePlane<.5&&abs(cape52.x)<660.&&cape52.y>34.&&cape52.y<674.){
   float wake52=1.-smoothstep(.52,1.,length((cape52-vec2(18.,118.))/vec2(631.,546.)));
   float lee52=smoothstep(-121.,132.,cape52.x-38.+.093*cape52.y+21.*a+38.*b);
   vec2 cross52=vec2(cape52.y+.24*cape52.x,cape52.x-.24*cape52.y);
   cross52.x+=mix(.47,1.31,lee52)*tm;
   float chop52=w(cross52*vec2(.27,.027))+w(cross52*vec2(.112,.019)+b*.032);
   vec3 sea52=mix(vec3(.025,.353,.307),vec3(.023,.161,.261),lee52);
   float strength52=wake52*(1.-.86*f)*smoothstep(.38,.54,deep);
   c=mix(c,sea52+c*.29,strength52*.655);
   c+=(.009+.032*lee52)*chop52*strength52;
   c+=vec3(.46,.575,.555)*smoothstep(.61,.93,chop52)*wake52*lee52;
  }
 }
`
