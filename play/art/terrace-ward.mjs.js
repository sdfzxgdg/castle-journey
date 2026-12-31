// Buildings on the harbour hills share one survey. The small lanes
// behind the main street run across the slope, with stepped foundations
// and orchard courts. Preserve the clock square and both market arcades.
import {marketFloor52} from './quarter52-paving.mjs.js'
const {abs,min,max,cos,sin,hypot,round,floor,ceil,PI}=Math
const tau=PI*2
const clamp=x=>min(1,max(0,x))
const key=(x,z)=>floor(x/24)*256+floor(z/24)
function index(points){
 const bucket=new Map()
 for(const a of points){
  const id=key(a[0],a[1])
  if(!bucket.has(id))bucket.set(id,[])
  bucket.get(id).push(a)
 }
 return (x,z,filter)=>{
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
   const list=bucket.get(key(x+24*i,z+24*j))
   if(list&&list.some(filter))return true
  }
  return false
 }
}
export function ward({plots,trees,roads,ground,rand,overlap,sights,within}){
 const inRoad=index(roads),core=plots.slice()
 const civic=(x,z)=>abs(x)<76&&z> -58||z>101&&abs(x)<151||sights.some(([u,v])=>hypot(u-x,v-z)<24)
 const blocked=(x,z,w,d,a)=>plots.some(p=>abs(p.x-x)<24&&abs(p.z-z)<23&&overlap(x,z,w,d,a,p))
 const limits=(x,z,a,w,d)=>{
  const c=cos(a),s=sin(a)
  const ys=[]
  for(const i of [-1,1,0])for(const j of [-1,1]){
   const u=i*w*.5,v=j*d*.5
   ys.push(ground(x+c*u-s*v,z+s*u+c*v))
  }
  return {low:min(...ys),high:max(...ys)}
 }
 function build(x,z,w,d,angle,side,n){
  if(!within(x,z)||civic(x,z)||hypot(x+.15*z,z+39)>324)return false
  if(blocked(x,z,w+.81,d+.286,angle))return false
  const s=sin(angle),c=cos(angle)
  const hits=inRoad(x,z,([u,v,r])=>{
   const dx=u-x,dz=v-z
   const vx=max(0,abs(dx*c+dz*s)-w*.5),vz=max(0,abs(dz*c-dx*s)-d*.5)
   return vx*vx+vz*vz<(r*.647+.55)**2
  })
  if(hits)return false
  const {low,high}=limits(x,z,angle,w,d)
  if(high-low>4.79||low<2.98||high+n*3.45+5.5>142)return false
  const row={x,z,w,d,n,angle,low,high,side,r:rand(),t:rand(),f:rand(),mews:true}
  plots.push(row)
  return true
 }
 // Property boundaries use the frontage normal, not a second city grid.
 const shuffle=core.map(p=>({p,k:rand()})).sort((a,b)=>a.k-b.k)
 for(const {p,k} of shuffle){
  if(p.old||civic(p.x,p.z)||k>.921)continue
  const angle=p.angle+(rand()-.5)*.155,s=sin(angle),c=cos(angle)
  const w=7.4+rand()*5.3,d=5.79+rand()*2.52
  const offset=p.side*((d+p.d)*.5+1.34+rand()*1.35),t=(rand()-.5)*p.w
  const x=p.x+c*t-s*offset,z=p.z+s*t+c*offset
  const n=p.n>2&&rand()<.48?3:rand()>.22?2:1
  if(build(x,z,w,d,angle,-p.side,n))continue
  if(k>.626)continue
  const q=(rand()<.5?1:-1)*((p.w+d)*.5+1.79),j=offset*.52
  build(p.x+c*q-s*j,p.z+s*q+c*j,w,d,angle+PI/2,p.side,n)
 }
 const outside=(x,z,r)=>!plots.some(p=>{
  const dx=x-p.x,dz=z-p.z
  if(abs(dx)>16||abs(dz)>16)return false
  const c=cos(p.angle),s=sin(p.angle)
  return abs(c*dx+s*dz)<p.w*.5+r&&abs(c*dz-s*dx)<p.d*.5+r
 })
 for(let i=trees.length-1;i>=0;i--){
  const [x,z]=trees[i]
  if(!civic(x,z)&&!outside(x,z,1.04))trees.splice(i,1)
 }
 const orchard=[]
 function lime(x,z,h,k,patch){
  if(civic(x,z)||!within(x,z)||ground(x,z)<2.81||!outside(x,z,h*.235+.28))return
  if(inRoad(x,z,([a,b,r])=>(a-x)**2+(b-z)**2<(r*.527)**2))return
  if(trees.some(([u,v])=>(x-u)**2+(z-v)**2<(patch?3.47:4.74)**2))return
  const tree=[x,z,h,k,'ward'];trees.push(tree);orchard.push(tree)
 }
 for(const p of plots){
  if(p.old||hypot(p.x,p.z+43)>346)continue
  const s=sin(p.angle),c=cos(p.angle)
  for(let j=0;j<(p.mews?1:3);j++){
   const u=(j===0?-1:1)*(.5*p.w+1.913+rand()*3.13)
   const v=(j===2?1:-1)*p.side*(.37*p.d+rand()*3.15)
   lime(p.x+c*u-s*v,p.z+s*u+c*v,7.25+4.79*rand(),rand(),false)
  }
 }
 for(let j=0;j<146;j++){
  const x=-301+rand()*613,z=188-rand()*469
  const spacious=!inRoad(x,z,([u,v,r])=>(u-x)**2+(v-z)**2<(r+3)**2)
  if(!spacious)continue
  for(let k=0;k<5;k++){
   const a=k*2.4+.41*rand(),r=2.52*Math.sqrt(k+1)
   lime(x+r*cos(a),z+r*sin(a),7.81+rand()*6.23,rand()*.87,true)
  }
 }
 return orchard
}

// Inset door, painted joinery and a ring of radial voussoirs. The
// projecting sill ends at street level, not a common storey below ground.
function portal(floor,width,transform,face,seed,stone){
 const z=.099,r=width*.5,h=floor+1.487
 const door=seed>.637?0x305052:seed>.272?0x734333:0x505748
 const path=(a,d=0,plane=z)=>transform((d+r)*cos(a),h+(d+r)*sin(a),plane)
 const place=(a,b,y,u,v,c)=>face([transform(a,y,v),transform(b,y,v),transform(b,u,v),transform(a,u,v)],c)
 place(-r,r,floor-.32,h,.077,door)
 place(-.044,.044,floor-.26,h,.084,0x403831)
 place(-r-.179,-r,floor-.38,h,.153,stone)
 place(r,r+.179,floor-.38,h,.153,stone)
 for(let i=0;i<9;i++){
  const a=PI*i/9,b=a+PI/9,cap=i===4?.259:.174
  face([transform(0,h,.078),path(a,0,.078),path(b,0,.078)],i%3===1?0x203130:0x253437)
  face([path(a,0,.154),path(b,0,.154),path(b,cap,.154),path(a,cap,.154)],i%3?stone:0xcbaf8b)
  face([path(a,0,.154),path(b,0,.154),path(b,0,.077),path(a,0,.077)],0x785943)
 }
 place(-r,r,h-.046,h+.037,.109,0x633e2b)
 place(-r*.74,-r*.44,h-.661,h-.602,.111,0xd4ad5e)
 place(-r-.21,r+.21,floor-.107,floor+.051,.158,0x89785f)
}
export function streetFoot(q,api){
 const {turn,strip,corners,face,box,ground}=api
 const {x,z,w,d,r,t,f,n,y,base,old,side,top,quay,mews}=q
 const cream=r>.32?0xf1d5aa:0xdabb91,stone=t>.585?0xad8d76:t>.273?0xad9f8e:0x978675
 const apron=y+(old?3.105:.254)
 strip(corners(0,base,0,w*.5+.043,d*.5+.043),corners(0,apron,0,w*.5+.043,d*.5+.043),stone,4,w*1.046,d*1.062,17*r,(apron-base)*2.215)
 strip(corners(0,apron-.13,0,w*.5+.09,d*.5+.09),corners(0,apron+.051,0,w*.5+.062,d*.5+.062),cream)
 if(old||quay)return
 const interest=hypot(x,z+39)
 if(interest>341)return
 const at=(u,v)=>{const p=turn(u,0,v);return ground(p[0],p[2])}
 const town=side*(d/2)
 const edge=at(0,town)
 const gallery=n>=3&&t>.45||r>.446&&f>.801
 const lower=at(0,-town)<edge-.4||gallery?-1:1
 const lowV=lower*side,front=d*.5*lowV
 // For staggered lots the public face is the lower wall. One side has
 // a cellar entrance, the uphill wall keeps the original shop front.
 const u=(r-.51)*w*.426,floor=at(u,front+.15*lowV)
 if(floor+.45<top-2.43){
  const transform=(X,Y,Z)=>turn(X+u,Y,front+Z*lowV)
  portal(floor,1.149+.43*f,transform,face,r,cream)
 }
 if(mews||interest<212){
  const flank=f>.52?1:-1,dx=w*.5*flank,j=(r-.5)*d*.46
  const h=at(dx+.11*flank,j)
  if(h<y+1.55&&n>=2)portal(h,1.34,(X,Y,Z)=>turn(dx+flank*Z,Y,j+X),face,f,cream)
 }
 // Warm cement quoins pull the downhill volume down to the stonework.
 if((r>.56||mews)&&interest<229)for(let s of [-1,1]){
  const u=s*(w*.5-.129)
  const h=at(u,front),steps=min(6,ceil((top-h)/1.048))
  for(let j=0;j<steps;j++){
   const P=top-j*1.048
   face([turn(u-.201,P-.77,front+.061*lowV),turn(u+.201,P-.77,front+.061*lowV),turn(u+.201,P-.024,front+.061*lowV),turn(u-.201,P-.024,front+.061*lowV)],cream)
  }
 }
 // A covered timber oriel, not a separate house. Mixed metal roofs,
 // bottom brackets, a real cornice and split glazing on three sides.
 if(!mews&&interest<246&&n>=2&&r<.37&&abs(front)>2&&w>8){
  const mid=(f-.49)*w*.57,z0=front+.517*lowV,z1=front+1.033*lowV,Y=y+3.751
  const walnut=0x684335,paint=t<.52?0x365759:0x834737
  box(mid,Y,z0,3.083,.194,1.172,walnut)
  box(mid,Y+.192,z0,2.794,2.361,1.053,paint)
  box(mid,Y+.34,z0+.051*lowV,2.85,2.017,1.072,0x384349)
  for(let i of [-1.5,-.5,.5,1.5])box(mid+i*.914,Y+.25,z1+.086*lowV,.113,2.191,.138,cream)
  box(mid,Y+1.762,z1+.097*lowV,2.897,.102,.136,cream)
  box(mid,Y+2.44,z0,3.103,.215,1.177,cream)
  const Q=turn(mid,Y+3.41,front)
  const V=corners(mid,Y+2.611,z0,1.634,.707)
  for(let i=0;i<4;i++)face([V[i],V[(i+1)%4],Q],0x426563,2,3.33,1.44,f)
  for(let j of [-1,1]){
   const x=mid+j*.971
   face([turn(x,Y-.83,front),turn(x,Y,front),turn(x,Y,z1)],walnut)
  }
 }
}

// The blue lane channel encodes normalized distance to each road. The
// alpha layer marks orchard floors. A cellar and a street may share a wall
// but cannot share a repeating surface pattern.
export const cobbles=`
   if(abs(u.x)<639.&&abs(u.y+100.)<511.){
    vec4 road=texture2D(cityMap,(u+vec2(640.,612.))/vec2(1280.,1024.));
    float outer=smoothstep(52.,99.,max(abs(u.x),max(-u.y+8.,u.y-72.)));
    float inland=smoothstep(.75,3.6,earth.y);
    float nearWard=(1.-smoothstep(406.,578.,length((u+vec2(12.,98.))*vec2(.943,1.16))))*outer*inland;
    vec3 lawn=mix(vec3(.072,.118,.032),vec3(.319,.366,.117),smoothstep(.22,.755,.44*d+.38*broad+.18*fine));
    lawn*=.883+.225*texture2D(grain,p*.085).r;
    // Plant the unpaved spaces around the keeper's court. Near the
    // water, pebble fans continue past the promenade rather than ending
    // in the square town texture.
    vec3 dA=dFdx(earth),dB=dFdy(earth);
    vec3 bed=cross(dA,dB);
    float ledge=1.-smoothstep(.646,.939,abs(bed.y)/max(.00001,length(bed)));
    float grove=smoothstep(89.,124.,u.y)*smoothstep(73.,129.,abs(u.x))*(1.-smoothstep(254.,376.,abs(u.x)));
    float green=texture2D(grain,p*.038+d*.016).r;
    float salt=(.41*d+.47*green+.12*fine);
    float softEdge=(1.-smoothstep(.064,.352,road.r))*(.515+.384*broad);
    softEdge=mix(softEdge,.781+.167*broad,grove*smoothstep(2.5,4.7,earth.y));
    lawn*=mix(vec3(.684,.961,.831),vec3(1.041,1.13,.923),smoothstep(.19,.823,salt));
    float garden=max(road.a,softEdge)*nearWard;
    float lane=smoothstep(.17,.571,road.b);
    vec2 pitch=p*vec2(1.49,2.48);
    pitch.x+=.5*mod(floor(pitch.y),2.);
    vec2 mid=fract(pitch)-.5;
    vec2 filt=fwidth(pitch);
    float joints=1.-smoothstep(.026,.063,min(.5-abs(mid.y),.5-abs(mid.x))+.024*(fine-.5));
    float rnd=texture2D(grain,(floor(pitch)+.5)/256.).r;
    float ramp=1.-smoothstep(.219,.935,max(filt.x,filt.y));
    float edge=(1.-smoothstep(.026,.104,abs(road.b-.304)));
    float center=smoothstep(.68,.981,road.b);
    float steps=1.-smoothstep(.234,.39,road.b);
    vec3 limestone=mix(vec3(.112,.118,.107),vec3(.482,.38,.245),.25+.34*d+.24*fine+.16*rnd);
    limestone*=.83+.159*d+.166*center+.168*edge-.173*lane*rain;
    limestone*=1.-ramp*(.37*joints+.104*mid.x+.06*mid.y);
    limestone=mix(limestone,vec3(.264,.241,.196)*(.41+d),smoothstep(.771,1.,steps)*.48);
    diffuseColor.rgb=mix(diffuseColor.rgb,limestone,road.r*inland*(.7+.3*outer));
    diffuseColor.rgb=mix(diffuseColor.rgb,lawn,clamp(garden*(1.-lane),0.,1.));
    float slateRamp=smoothstep(65.,100.,max(abs(u.x),abs(u.y-31.)))*ledge;
    vec3 wall52=mix(vec3(.103,.081,.056),vec3(.473,.389,.254),salt);
    wall52=mix(wall52,lawn,.328*smoothstep(.346,.595,broad+.073*fine));
    diffuseColor.rgb=mix(diffuseColor.rgb,wall52,slateRamp*.95*inland*nearWard);
    ${marketFloor52}
    diffuseColor.rgb*=1.-(.547+.132*nearWard)*road.g;
   }`
export const cellar=`
   if(panel.z>5.5){
    vec2 t=vec2(cityPos.x+cityPos.z*.927,cityPos.y)*vec2(1.27,2.41);
    t.x+=.5*mod(floor(t.y),2.);
    vec2 f=fract(t);
    float lane=smoothstep(.024,.068,min(min(f.x,1.-f.x),min(f.y,1.-f.y))+.043*(grit-.51));
    float ash=fract(sin(dot(floor(t),vec2(21.351,11.828)))*88.49);
    float fade=1.-smoothstep(.355,.951,max(fwidth(t.x),fwidth(t.y)));
    vec3 mortar=vec3(.124,.096,.076)*(.814+.433*grit);
    vec3 stone=diffuseColor.rgb*(.692+.106*grit+.314*ash+.15*(f.y-.44));
    stone*=mix(vec3(.679,.753,.551),vec3(1.),smoothstep(4.7,7.3,cityPos.y+.29*wash.x));
    diffuseColor.rgb=mix(diffuseColor.rgb*.78,mix(mortar,stone,lane),fade);
   }else if(panel.z>4.5){
    vec2 t=cityPos.xz*vec2(1.84,2.82);
    t.x+=.5*mod(floor(t.y),2.);
    float ash=fract(sin(dot(floor(t),vec2(17.31,11.191)))*479.13);
    vec2 d=abs(fract(t)-.5);
    float joint=smoothstep(.427,.489,max(d.x,d.y));
    float visible=1.-smoothstep(.217,.76,max(fwidth(t.x),fwidth(t.y)));
    float shade=.75+.156*ash+.147*grit;
    diffuseColor.rgb*=shade*(1.-visible*.339*joint-.139*sky52.y);
   }else if(panel.z>3.5){
    vec2 t=panel.xy; t.x+=.5*mod(floor(t.y),2.);
    float mottled=fract(sin(dot(floor(t),vec2(.824,16.813))+key)*874.314);
    vec2 f=fract(t);
    float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
    float stone=smoothstep(.01,.092,d+.047*(grit-.54));
    float cap=1.-smoothstep(.027,.107,d);
    vec3 brick=diffuseColor.rgb*(.725+.259*mottled+.118*grit);
    brick=mix(brick*vec3(.47,.445,.38),brick,.45+stone*.55);
    brick*=1.+cap*(.74-f.y)*.47;
    diffuseColor.rgb=mix(diffuseColor.rgb*.759,brick,keep);
   }else `
export const atelierWindow=`
    float pick=fract(key*4.881);
    vec3 base=diffuseColor.rgb;
    float box=max(q.x/.221,q.y/.318);
    float voussoir=length(vec2(cell.x,max(0.,cell.y-.143)*1.315));
    float curved=max(max(q.x/.226,-cell.y/.335),voussoir/.225);
    float edge=mix(box,curved,step(pick,.368));
    float frame=1.-smoothstep(.89,1.12,edge);
    float pane=1.-smoothstep(.733,.838,edge);
    float lower=1.-smoothstep(.022,.068,abs(cell.y+.306));
    float trim=(1.-smoothstep(.23,.289,q.x))*lower;
    float casing=1.-smoothstep(.011,.03,min(q.x,abs(cell.y-.074)));
    float widePane=1.-smoothstep(.021,.05,abs(q.x-.125));
    vec3 grout=vec3(.89,.777,.595)*(.89+.135*grit);
    vec3 sill=grout*(1.-.67*step(cell.y,-.318));
    float ao=mix(.486,1.,smoothstep(-.37,.061,cell.x+cell.y));
    vec3 glass=mix(vec3(.021,.050,.067),vec3(.065,.158,.181),ran);
    glass+=vec3(.063,.067,.066)*smoothstep(-.113,.169,cell.y+.217*cell.x);
    float curtain=step(.679,ran)*(1.-smoothstep(0.,.017,.114-q.x-.106*cell.y));
    glass=mix(glass,vec3(.418,.319,.204),curtain*.88);
    float lamp=sky52.x*step(.493+.135*pick,ran)*step(.011,panel.y);
    float blinds=casing*.826+widePane*.279;
    totalEmissiveRadiance+=vec3(.981,.466,.156)*lamp*pane*keep*(1.-clamp(blinds*.833,0.,1.));
    glass=mix(glass,grout,nearMix*.696*blinds)*ao;
    vec3 wall=mix(base,grout*.924,frame);
    wall=mix(wall,glass,pane);
    float vane=smoothstep(.202,.237,q.x)*(1.-smoothstep(.32,.36,q.x))*(1.-smoothstep(.247,.283,q.y));
    vec3 louvre=mix(vec3(.043,.128,.117),vec3(.174,.059,.028),step(.65,pick));
    louvre*=.808+.17*nearMix*sin(123.41*cell.y);
    wall=mix(wall,louvre,vane*step(.236,ran));
    wall=mix(wall,sill,trim);
    float seam=.227*(1.-smoothstep(.019,.063,q.y))*(1.-pane);
    wall*=1.-.265*smoothstep(.386,.486,q.y)-seam*.193;
    if(panel.y<.01)wall=base*vec3(.617,.65,.615)*(.819+.16*ran);
    float aging=(.934+.063*wash.x+.061*wash.y+.082*grit);
    diffuseColor.rgb=mix(base*.855,wall,keep)*(.714+.294*smoothstep(.0,1.37,panel.y))*aging;`

