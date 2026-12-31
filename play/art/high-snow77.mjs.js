// Keep the same continuous chart across the snow line: multiplying a
// height by a changing region mask used to fold the UVs at its edge.
// Exposed rock gets its own projections below and in soil114.
// This material touches the terrain only. Tracks in the ski village and
// the timber railway use their existing stock and clearance masks.
export const snowUv77=`
    float range77=smoothstep(285.,362.,st47.y)*(1.-smoothstep(930.,1353.,length(st47.xz-vec2(3430.,2680.))));
    // Decouple adjacent soil repeats with the existing climate fields
    // (186, 11.5 and 3.26 m per texel). Keep the offsets in metres and
    // independent of the camera and of normals that change with LOD.
    vec2 uv47=st47.xz+vec2(.11,.17)*st47.y+vec2(4.7,7.3)*(clouds-.5)
             +vec2(1.28,-.79)*(stain-.5)+vec2(.135,.215)*(broad-.5);
`
export const snowClose77=`
{
 float howFar77=distance(cameraPosition,st47);
 float land77=range77*(1.-smoothstep(136.,309.,howFar77));
 float village77=smoothstep(101.,244.,length(st47.xz-vec2(3820.,3130.)));
 float mine77=smoothstep(109.,201.,length(st47.xz-vec2(3190.,2420.)));
 float mineWest77=smoothstep(91.,167.,length(st47.xz-vec2(2820.,2640.)));
 float fresh77=land77*village77*mine77*mineWest77;
 if(fresh77>.003){
   vec3 bank77=abs(normalize(planeN52));
   vec3 axis77=bank77*bank77;axis77*=axis77;
   axis77/=max(.0001,dot(axis77,vec3(1.)));
   vec3 f77=st47-vec3(3350.,390.,2670.);
   vec2 b77=mat2(.814,-.581,.581,.814)*f77.xz;
   vec2 top77=f77.xz*vec2(.062,.097);
   vec2 e77=vec2(f77.z,.791*f77.y+.089*f77.z)*vec2(.109,.172);
   vec2 n77=vec2(f77.x,.684*f77.y-.185*f77.x)*vec2(.109,.172);
   vec4 rocks77=texture2D(rock47,e77)*axis77.x+texture2D(rock47,top77)*axis77.y+texture2D(rock47,n77)*axis77.z;
   vec4 bed77=texture2D(rock47,e77*.247)*axis77.x+texture2D(rock47,top77*.288)*axis77.y+texture2D(rock47,n77*.247)*axis77.z;
   vec4 wind77=texture2D(plate47,b77*vec2(.016,.047)+.047*bed77.ba);
   float near77=1.-smoothstep(17.,93.,howFar77);
   float face77=bank77.y+.158*(wind77.b-.53)+.286*(bed77.b-.49)+.139*(rocks77.a-.53);
   float snowline77=.786-.084*smoothstep(370.,500.,st47.y);
   float snow77=smoothstep(snowline77-.076,snowline77+.062,face77);
   float rib77=.663*b77.y-.079*b77.x+.553*sin(.423*b77.x+.169*b77.y)+.609*bed77.b;
   float tooth77=.244*sin(rib77*3.)+.071*sin(rib77*9.1+bed77.b);
   float skin77=.739*wind77.b+.261*bed77.b+.57*tooth77;
   float depth77=1.-smoothstep(.14,.574,skin77);
   float cut77=clamp(.434+.681*(rocks77.b-.48)+.553*(bed77.a-.5)+.149*tooth77,0.,1.);
   vec3 shale77=mix(vec3(.066,.058,.070),vec3(.405,.355,.289),cut77);
   shale77*=.656+.786*rocks77.b+.475*(bed77.b-.54)+.286*(a47.b-.52);
   vec3 frost77=mix(vec3(.957,.962,.982),vec3(.451,.578,.792),depth77*.847);
   frost77*=.943+.524*(wind77.b-.477)+(.17*(micro47.b-.54)+.126*(a47.a-.433))*near77;
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(shale77,frost77,snow77),fresh77*.906);
   vec2 exposed77=(rocks77.rg-.5)*.93+(bed77.rg-.5)*.56;
   vec2 frozen77=mat2(.814,.581,-.581,.814)*(wind77.rg-.5)*.588+.172*(micro47.rg-.5);
   relief47=mix(relief47,mix(exposed77,frozen77,snow77),.883*fresh77);
 }
}
`
