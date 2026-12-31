// Grain is 256 independent samples per unit. Use metre-wide pockets at
// middle distance and keep millimetre detail for the real texture atlas.
// All sand, swash and wheel paths stay on the same solid height triangles.
export const coveGround52=`
if(earth.y > -9. && earth.y < 17. && abs(p.x-6900.)<192. && abs(p.y-5750.)<126.){
 vec2 q=p-vec2(6900.,5770.);
 float cove=(1.-smoothstep(.78,1.,max(abs(q.x)/192.,abs(q.y+20.)/126.)))*smoothstep(-8.5,-2.6,earth.y)*(1.-smoothstep(6.4,14.1,earth.y));
 float nearSand=1.-smoothstep(34.,116.,distance(cameraPosition,earth));
 float scour=texture2D(grain,q*vec2(.00029,.00047)).r-.5;
 float basin=texture2D(grain,vec2(q.x*.00063+q.y*.00021,q.y*.0019-q.x*.00039)+.0023*scour).r-.5;
 vec2 eddy=mat2(.966,.258,-.258,.966)*q+vec2(3.*scour,1.7*basin);
 float sand=texture2D(grain,eddy*vec2(.0023,.0063)).r-.5;
 float tooth=texture2D(grain,eddy*vec2(.022,.037)+.0035*sand).r-.5;
 float fleck=texture2D(grain,q*.081).r-.5;
 float pocket=.42*scour+.61*basin+.53*sand+.29*tooth+.17*(d-.5);
 float mark=earth.y+.47*basin+.18*sand+.16*tooth+.087*sin(q.x*.61);
 float swash=1.-smoothstep(.47,1.89,mark);
 float ebb=1.-smoothstep(.021,.23,abs(mark-1.39-.55*scour));
 float salt=1.-smoothstep(.03,.18,abs(mark-.66));
 float rim=smoothstep(.014,.38,pocket+.19*tooth);
 float wash=smoothstep(-.76,.41,earth.y)*(1.-smoothstep(2.7,4.13,earth.y));
 float ripple=sin(13.2*(mark+.067*q.y-.027*q.x+.17*basin+.061*tooth));
 float toe=q.y+.00368*q.x*q.x+3.44*scour+2.3*basin+.89*sand;
 float shelter=smoothstep(4.,28.,toe);
 float shingle=smoothstep(-16.,2.,toe+7.4*pocket)*(1.-smoothstep(17.,30.,toe));
 float ledge=1.-smoothstep(.24,1.,length((q-vec2(49.,2.))/vec2(32.,15.)));
 float scrub=max(ledge,1.-smoothstep(.09,1.,length((q-vec2(-78.,-7.))/vec2(46.,19.))));
 float moss=smoothstep(.14,.69,pocket+.31*scrub+.21*shingle)*smoothstep(-2.,6.,earth.y);
 float gravel=smoothstep(.09,.42,pocket+.19*scrub+.12*shingle+.16*fleck);
 // Twin trolley grooves follow the existing 4.42 m slip rails. A worn
 // barrow trace arcs from the repair shop toward the jetty abutment.
 float wheel=q.x-84.+.049*scour+.06*tooth;
 float track=(1.-smoothstep(.04,.22,abs(abs(wheel)-2.21)))*smoothstep(-54.,-42.,q.y)*(1.-smoothstep(-17.,-12.,q.y));
 float lane=abs(q.y+25.8+.083*(q.x-39.)+1.88*sin(q.x*.143)+1.03*basin+.72*sand);
 float foot=(1.-smoothstep(.76,2.72,lane))*smoothstep(6.,20.,q.x)*(1.-smoothstep(66.,79.,q.x));
 float haul=(1.-smoothstep(.037,.19,abs(lane-.78+.047*tooth)))*smoothstep(40.,53.,q.x)*(1.-smoothstep(69.,74.,q.x));
 vec3 sand52=diffuseColor.rgb;
 sand52*=vec3(1.,.96,.93)+(.48+.18*nearSand)*pocket+.17*tooth+.074*fleck;
 sand52*=mix(vec3(1.),vec3(.74,.62,.52),gravel*.92);
 sand52*=mix(vec3(1.),vec3(.54,.63,.69),swash*.87);
 sand52*=mix(vec3(1.),vec3(.49,.43,.39),ebb*(.27+.63*rim));
 sand52+=vec3(.041,.048,.053)*salt*(.49+sand);
 sand52*=1.+.087*ripple*rim*wash*nearSand;
 sand52*=mix(vec3(1.),vec3(.43,.43,.47),.74*scrub+.23*shingle);
 sand52*=mix(vec3(1.),vec3(.43,.58,.33),moss*max(shingle,scrub));
 sand52*=mix(vec3(1.),vec3(.165,.216,.297),shelter);
 sand52*=1.-.24*foot*(.79+.66*tooth)-(.37*track+.27*haul)*nearSand;
 diffuseColor.rgb=mix(diffuseColor.rgb,sand52,cove);
}
`
