// Positions for this inlet are relative to the surveyed inland point
// 8250,4140. The house itself is 4 m east and 40 m south. Keep this file
// independent of the atlas so the cliff field and shader can both use it.
const {min,max,hypot,abs,sin,cos}=Math
const k=t=>min(1,max(0,t))
function fade(a,b,x){const t=k((x-a)/(b-a));return t*t*(3-2*t)}

// A ribbon along the eastern breakwater links the apron to the low lane.
// Heights are metres above mean water. It ends at the existing hill grade.
export const shoreWay52=[
 [112.36,24.38,1.82],[120.36,25.47,1.98],[124.68,28.81,2.27],
 [126.43,37.81,2.702],[126.62,55.64,3.23],[128.68,71.11,4.25],
 [132.89,80.62,5.73],[141.83,85.82,7.168],[152.27,86.4,7.93]
]
const bankSegments=shoreWay52.slice(1).map(([x,z,y],i)=>{
 const [u,v,h]=shoreWay52[i],dx=x-u,dz=z-v
 return [u,v,h,dx,dz,y-h,1/(dx*dx+dz*dz)]
})
export function quayBend52(x,z){
 let dist=1e6,at=0
 for(const [u,v,h,dx,dz,dh,g] of bankSegments){
  const a=x-u,b=z-v,t=k((a*dx+b*dz)*g),d=(a-t*dx)**2+(b-t*dz)**2
  if(d<dist){at=h+t*dh;dist=d}
 }
 return [Math.sqrt(dist),at]
}
// Called before the road bench is cut. Avoid the legacy landing, stair
// court and the underlying channel. The southern bluff is eroded along
// oblique bedding instead of an even circular mound around the cottage.
export function capeRelief52(u,v,y,r,d,fold){
 if(r>10.7&&r<80&&d>3.917){
  const x=u/r,z=v/r
  const offered=fade(-.79,-.451,z)*fade(-.977,-.433,x)
  const fall=fade(11.32,18.06,r)*(1-fade(48,68,r))
  const flutes=sin(.202*u-.137*v+.87*sin(.153*v))+.642*sin(.063*u+.071*v)+.327*fold
  const ledge=1.07*cos(v*.125-u*.047)+.34*fold
  const top=43.32-r*(.468-.087*z)+flutes*.712
  const shoulder=min(y,top-.673-.648*fade(21,40,r)*ledge)
  const ease=fade(3.917,5.81,d)
  y+=offered*fall*ease*(shoulder-y)
  // Leave two green spurs, each falling into a much steeper fold.
  const step=fade(18,26,r)*(1-fade(43,60,r))*offered*ease
  y+=step*(.655*flutes-1.757*fade(.461,1.92,-flutes))
 }
 if(v>30&&u<57&&r<105&&d>7.6&&y<7){
  // The intertidal beach has an interrupted apron. The two low cuts
  // fill with the existing water plane and remain behind the open sea.
  const tide=fade(7.6,15,d)*fade(33,51,v)*(1-fade(92,104,r))*(1-fade(38,56,u))*(1-fade(3,7,y))
  const strake=sin(.127*u+.064*v+sin(.165*v)*.53)+.54*cos(.194*u+.112*v)+.21*fold
  const channel=fade(-1.21,1.04,-strake+.41*cos(.132*v))
  const wash=fade(58,90,r)
  y+=tide*(.41*strake-(2.9+.62*wash)*channel-.59*wash)
 }
 if(v< -31&&u> -87&&u<68){
  const shoulder=fade(-32,-48,v)*(1-fade(-78,-96,v))*fade(18,35,abs(u+4))*(1-fade(56,78,abs(u)))
  y+=shoulder*(1.65*fold-.815+3.28*sin(.07*u-.038*v))
 }
 return y
}
export function fishLane52(x,z,y){
 if(x<=111||x>=149||z<=21||z>=98)return y
 const [d,h]=quayBend52(x,z)
 const bend=fade(111,116,x)*(1-fade(143,149,x))*fade(21,24.3,z)*(1-fade(89,98,z))
 const w=1-fade(2.18,8.93,d)
 const f=max(fade(121.86,123.58,x),fade(114.04,116.17,x)*(1-fade(29.6,31.47,z)))
 return y+bend*w*f*(h-.036*min(d,2.3)-y)
}
export function openBearing52(u,v){
 if(u>16&&u<76&&abs(v+u*.24)<3.73+.118*u)return true
 return v>9&&v<46&&abs(u-2.14)<4.26+.268*v
}

// Four public reaches, with cross-slopes to the signal light, older hill
// houses and the coast. Use the identical points to reserve the ground
// and paint the metre mesh and the atlas. No floating decal surfaces.
export const alleys52=[
 shoreWay52,
 [[152.27,86.4],[172,83.94],[189,83.19],[212,81.61],[237,77.82],[267,79.56]],
 [[141,54],[169,50],[185,49.08],[211,51.76],[241,48.32],[266,47.73]],
 [[142,16.87],[163,14.6],[192,15.42],[211,13],[242,10.33],[265,13]],
 [[101,-76],[140,-60],[159,-38],[188,-36.84],[226,-34.5],[247,-37.52]],
 [[142,16.87],[141,54],[143.47,77.12],[141.83,85.82]],
 [[159,-38],[164,-7],[163,14.6],[169,50],[172,83.94]],
 [[188,-36.84],[187,-21],[193.44,-20.68],[195,-14],[192,15.42]],
 [[226,-34.5],[223,-6],[211,13],[211,51.76],[212,81.61]],
 [[247,-37.52],[249,-12],[242,10.33],[241,48.32],[237,77.82]]
]
const streets=alleys52.flatMap(v=>v.slice(1).map(([x,z],i)=>{
 const [u,w]=v[i],dx=x-u,dz=z-w
 return [u,w,dx,dz,1/(dx*dx+dz*dz)]
}))
export function laneDist52(x,z){
 let d=1e6
 for(const [u,v,dx,dz,k] of streets){
  const X=x-u,Z=z-v,q=min(1,max(0,(X*dx+Z*dz)*k))
  d=min(d,(X-q*dx)**2+(Z-q*dz)**2)
 }
 return Math.sqrt(d)
}
const f=n=>n.toFixed(5)
export function portGrade52(c,target,tex){
 const routes=alleys52.map((v,i)=>{
  const x=v.map(p=>p[0]),y=v.map(p=>p[1])
  const narrow=[.923,1.081,1.224,1.638,1.234,1.993,1.493,1.877,1.64,2.109][i]
  const lines=v.slice(1).map(([x,z],j)=>{
   const [a,b]=v[j],L=hypot(x-a,z-b)
   return `q52=pn52-vec2(${f(a)},${f(b)});u52=vec2(${f((x-a)/L)},${f((z-b)/L)});
    street52=min(street52,${f(narrow)}*length(q52-u52*clamp(dot(q52,u52),0.,${f(L)})));`
  })
  return `if(pn52.x>${f(min(...x)-13)}&&pn52.x<${f(max(...x)+13)}&&pn52.y>${f(min(...y)-13)}&&pn52.y<${f(max(...y)+13)}){
    ${lines.join('\n    ')}
  }`
 })
 return `if(${c}.x>8334.&&${c}.x<8545.&&${c}.z>4048.&&${c}.z<4266.&&${c}.y>-.34){
  vec2 pn52=${c}.xz-vec2(8250.,4140.);
  vec2 q52,u52;
  float street52=120.;
  ${routes.join('\n  ')}
  float dust52=texture2D(${tex},pn52*.014).r-.48;
  float grit52=texture2D(${tex},pn52*.216).r-.491;
  float wash52=texture2D(${tex},pn52*.00231).r-.47;
  float aa52=max(.016,fwidth(pn52.x)+fwidth(pn52.y));
  float on52=smoothstep(134.,149.,pn52.x+9.7*wash52)*(1.-smoothstep(248.,290.,pn52.x))*smoothstep(-86.,-48.,pn52.y)*(1.-smoothstep(90.,116.,pn52.y));
  float hill52=clamp(.46+wash52*1.1+dust52*.671-.43*grit52,0.,1.);
  vec3 sod52=mix(vec3(.034,.079,.022),vec3(.193,.242,.061),hill52);
  float salt52=texture2D(${tex},pn52*vec2(.0038,.0088)).r-.5;
  float shade52=texture2D(${tex},pn52*vec2(.051,.135)).r-.49;
  float garden52=sin(.842*pn52.y+.103*pn52.x+1.82*sin(.113*pn52.x)+.241*shade52);
  float water52=smoothstep(131.,163.,pn52.x);
  float colour52=smoothstep(.151,.614,.451+.983*wash52+.517*dust52+1.179*salt52);
  sod52*=.811+.487*colour52+.287*shade52+.23*garden52;
  float path52=street52+water52*(.328*sin(.617*pn52.x+.297*pn52.y)+.327*salt52+.331*dust52);
  float curb52=1.-smoothstep(.063,.177+aa52,abs(path52-1.71)+.133*grit52);
  float rut52=1.-smoothstep(.14,.619+aa52,abs(path52-.769)+.193*grit52);
  float lane52=1.-smoothstep(1.052,2.491,path52+.411*grit52+.686*dust52);
  float yard52=1.-smoothstep(1.39,6.14,path52+1.91*dust52-3.263*wash52);
  float dry52=.934+.553*dust52+.372*grit52+.29*wash52+.374*shade52;
  vec3 service52=mix(vec3(.218,.195,.132),vec3(.366,.277,.164),smoothstep(2.,20.,${c}.y))*dry52;
  service52*=1.-.191*rut52-.228*curb52;
  vec3 fore52=mix(${target},sod52,on52*.893);
  fore52=mix(fore52,vec3(.291,.221,.097)*dry52,yard52*.419);
  float extent52=1.-smoothstep(240.,266.,pn52.x+12.6*salt52);
  float pack52=smoothstep(-.183,.108,.163+salt52*.34-wash52*.53+shade52*.44);
  fore52=mix(fore52,service52,lane52*extent52*mix(1.,.54+.449*pack52,water52));
  float lower52=smoothstep(109.9,115.82,pn52.x)+1.-smoothstep(-33.,-17.,pn52.y);
  float wet52=1.-smoothstep(1.11,5.,${c}.y+1.12*dust52);
  fore52=mix(fore52,vec3(.121,.106,.071)*dry52,wet52*.736*(1.-lane52)*smoothstep(124.,147.,pn52.x));
  ${target}=mix(${target},fore52,min(1.,lower52)*smoothstep(-.34,1.12,${c}.y));
 }`
}
