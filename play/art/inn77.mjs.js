// Destination-specific finish for the supplied inn. Board widths and bend
// follow the original deck, including its tangent at the gate threshold.
import * as T from '../vendor/three.module.min.js'
import {batch,PI,tau,sin,cos,abs,min,max} from '../sculpt.mjs.js'
import {lampInk} from './lamplight.mjs.js'
const brass=0xb37b40,bronze=0x906039,pewter=0x66504a,iron=0x473535
const oak=0x74412c,seal=0x44242a,red=0x9b3830,pine=0x5a3029,gold=0xe6a15d
const first=26.86,length=39.14
function collar(b,x,y,z,r,h,c,n=12,d=r){
 b.beam([x,y-h*.5,z],[x,y+h*.5,z],r,c,n,d)
}
function washer(b,x,y,z,w,c){
 b.beam([x,y,z],[x,y,z+.023],w,c,7,w*.81)
}
// The strip falls across the path. Never run the grain along the bridge
// or put a continuous highlight across separately worn ends.
export function cedar77(mat,night,deck){
 lampInk(mat,night,'town',deck?'bridge':'inn')
 mat.roughness=deck?.813:.834
 const before=mat.onBeforeCompile,cache=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>cache+'|crosscut77'
 mat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float u77=clamp((L47.z-26.86)/39.14,0.,1.);
    float deck77=.02+7.32*u77*(1.-u77);
    float field77=step(26.86,L47.z);
    float course77=mix((L47.z-15.8485)/.423,u77*90.,field77);
    float da77=clamp(fwidth(course77),.004,.32);
    float strip77=floor(course77);
    float v77=fract(course77);
    float end77=min(v77,1.-v77);
    float joint77=1.-smoothstep(.008,.021+da77*.53,end77);
    float bead77=1.-smoothstep(.004,.016+da77*.34,abs(end77-.03));
    vec3 edge77=cross(dFdx(L47),dFdy(L47));
    float up77=abs(edge77.y)*inversesqrt(max(1.e-15,dot(edge77,edge77)));
    float wood77=smoothstep(.74,.955,up77)*(1.-smoothstep(.033,.094,abs(L47.y-deck77*field77)));
    float arc77=sin(strip77*38.316+1.957);
    float pos77=L47.x-4.;
    float knot77=.031*sin(1.968*pos77+3.07*arc77)+.005*sin(9.4*pos77+strip77);
    vec2 tile77=vec2(v77*.694+arc77*3.38+knot77,.253*pos77+strip77*.354);
    vec4 grain77=texture2D(plate47,tile77);
    float growth77=1.+.28*(grain77.b-.547)+.051*arc77;
    float contact77=smoothstep(1.83,3.56,abs(pos77));
    float bevel77=1.-.52*joint77+.145*bead77;
    float rail77=1.-.29*contact77;
    float lampZ77=abs(mod(L47.z-31.+4.7,9.4)-4.7);
    vec2 near77=vec2(abs(pos77)-3.1,lampZ77);
    float base77=1./(1.+3.34*dot(near77,near77));
    float wet77=clamp(2.1*(grain77.a-.514)+.52,.031,.87);
    vec3 warm77=outgoingLight*vec3(.883,.747,.596)*growth77;
    warm77+=vec3(.341,.117,.031)*base77*(.32+.61*gloss47)*wet77;
    warm77+=vec3(.067,.021,.009)*(1.-field77)*(.75+.21*arc77);
    outgoingLight=mix(outgoingLight,warm77*rail77*bevel77,wood77);
    // The handrail follows the crown of the deck. Uprights are cut across
    // the run, so carry the grain along their height instead.
    float dy115=L47.y-deck77;
    float side115=abs(pos77)-3.51;
    float rail115=field77*step(L47.z,66.)*(1.-smoothstep(.11,.19,abs(side115)))
      *smoothstep(.025,.125,dy115)*(1.-smoothstep(1.28,1.38,dy115));
    float bar115=min(abs(dy115-1.16)-.106,min(abs(dy115-.59)-.071,abs(dy115-.14)-.084));
    float beam115=1.-smoothstep(0.,.023,bar115);
    float across115=mix(L47.z,dy115+up77*side115,beam115);
    float along115=mix(dy115,L47.z,beam115);
    float line115=across115*138.+1.2*sin(2.7*along115+11.*across115)+.45*sin(7.6*along115);
    float streak115=(1.-smoothstep(.65,2.8,fwidth(line115)))*sin(line115);
    float rub115=smoothstep(1.205,1.25,dy115)*(.4+.6*up77);
    outgoingLight*=1.+rail115*(.068*streak115+.13*rub115-.12*(1.-beam115));
    outgoingLight+=vec3(.12,.043,.012)*base77*(rail115*(.6+.4*up77)+.46*wood77*field77)
       *(.2+.8*gloss47);

    #include <opaque_fragment>`)
 }
}
// Lamp legs, outriggers and weather caps use the same stations as evening().
function lampFeet(b,deck,s){
 for(let i=0;i<4;i++){
  const x=4+s*3.1,z=31+i*9.4,y=deck(z)
  b.box(x,y+.134,z,.366,.311,.397,0x4e3334)
  b.box(x,y+.269,z,.398,.068,.428,0x79533b)
  for(const [h,r,d,c]of [[.366,.139,.15,iron],[.443,.159,.036,bronze],[.517,.112,.07,brass],[1.18,.108,.141,bronze],[3.28,.131,.074,bronze],[3.726,.134,.151,iron],[3.896,.149,.069,brass]])
   collar(b,x,y+h,z,r,d,c,8)
  b.beam([x,y+3.286,z],[x+s*.431,y+3.753,z],.055,oak,6,.068)
  b.beam([x,y+.92,z],[x+s*.403,y+.644,z],.061,pine,6,.079)
  b.box(x+s*.175,y+1.192,z,.406,.079,.162,seal)
  for(const dx of [-.116,.116])washer(b,x+dx,y+.149,z+.199,.037,brass)
  washer(b,x,y+3.745,z+.115,.044,gold)
  collar(b,x+s*.5,y+3.691,z,.076,.192,bronze)
  collar(b,x+s*.5,y+2.502,z,.083,.069,brass,8,.116)
 }
}
function parapet(b,deck,s){
 const x=4+s*3.51
 for(let i=0;i<=24;i++){
  if(s<0&&i===11)continue // open landing for the herb cable
  const z=first+i*length/24,y=deck(z)
  if(i%4===0){
   collar(b,x,y+.105,z,.261,.226,seal,12,.239)
   collar(b,x,y+.249,z,.236,.067,bronze)
   collar(b,x,y+1.433,z,.238,.057,brass)
   collar(b,x,y+1.584,z,.236,.081,pewter)
   b.beam([x-s*.178,y+1.122,z],[x-s*.209,y+1.122,z],.094,bronze,8,.079)
  }else{
   for(const h of [.183,1.045]){
    b.box(x,y+h,z,.198,.086,.19,bronze)
    b.beam([x-s*.093,y+h,z],[x-s*.127,y+h,z],.032,brass,6,.023)
   }
  }
 }
}
// Close only the submillimetre cracks below the boards. Their original
// top faces, slope and walking surface remain in service.
function joints(b,deck){
 for(let i=0;i<90;i++){
  const a=first+i*length/90,e=first+(i+1)*length/90,z=(a+e)*.5
  const P=(x,v)=>[x,deck(v)-.028,v]
  b.quad(P(.422,a),P(.422,e),P(7.578,e),P(7.578,a),0x402329)
  for(const q of [-1,1]){
   const x=4+q*(i%2?2.967:2.798)
   collar(b,x,deck(z)+.005,z,.028,.011,0x664331,6)
  }
 }
 for(let j=0;j<26;j++)
  b.box(4,-.017,16.067+.423*j,12.672,.027,.426,0x46252b)
}
function bent(b,x,z,s){
 const post=0x60382d
 for(const [y,r,h,c,d]of [[.087,.643,.134,0x4b4240,.611],[.18,.579,.084,pewter,.559],[.549,.573,.075,bronze,.578],[.625,.579,.031,brass,.573],[.704,.457,.112,0x6b4030,.41],[.814,.394,.029,brass,.397],[5.16,.388,.089,bronze,.389]])
  collar(b,x,y,z,r,h,c,16,d)
 for(let i=0;i<12;i++){
  const a=tau*i/12,pt=(r,h)=>[x+sin(a)*r,h,z+cos(a)*r]
  b.beam(pt(.565,.553),pt(.599,.553),.021,brass,6,.026)
 }
 for(const q of [-1,1]){
  b.box(x+q*.42,5.714,z,.367,.237,.831,oak)
  b.box(x+q*.417,5.864,z,.433,.085,.949,bronze)
  washer(b,x+q*.456,5.699,z+.417,.072,brass)
  b.beam([x,4.93,z],[x+q*.548,5.664,z],.071,post,7,.089)
 }
 const L=x-s*.74
 // The supplied paper globe ends at 4.99. Join the short hanging stem
 // and give the shade an actual rim, cane hoops and a lower drip bead.
 b.box(L,5.817,z,.329,.151,.319,oak)
 collar(b,L,5.636,z,.053,.334,brass,8)
 collar(b,L,4.93,z,.288,.093,bronze,14,.254)
 collar(b,L,3.798,z,.269,.045,brass,14,.277)
 for(let i=-3;i<=3;i++){
  const y=.122*i,w=.426*Math.sqrt(1-(y/.644)**2)
  collar(b,L,4.35+y,z,w,.018,0xb86030,16)
 }
}

function panel(b,s){
 const L=4+s*3.65
 for(let j=0;j<4;j++){
  const z=17.349
  b.box(L,1.613+j*.196,z,.54,.021,.024,bronze)
  b.box(L+s*.286,1.613+j*.196,17.06,.025,.021,.541,bronze)
 }
 for(let j=-1;j<=1;j++)b.box(L+.133*j,1.896,17.348,.012,.77,.018,0x733f2b)
 b.box(L,1.452,17.06,.76,.047,.745,brass)
 for(let j=0;j<7;j++){
  const t=j*.71+.55,z=15.953
  const X=4+s*2.944
  b.box(X,t,z,.284,.122,.239,0x633832)
  washer(b,X,t,z+.132,.051,bronze)
 }
}
function transom(b,paper){
 // Recess the paper behind a lattice and five-lobed pinwheel motif. The
 // lowest cap ends above the existing clear opening into the foyer.
 const z=16.232
 b.box(4,4.506,z-.181,5.77,1.675,.15,seal)
 for(let j=-4;j<=4;j++){
  const x=4+j*.598
  paper.box(x,4.491,z-.086,.537,1.193,.062,abs(j)%2?0xb66839:0xd48943)
  for(const q of [-1,1]){
   b.box(x+.286*q,4.5,z,.051,1.312,.169,oak)
   b.box(x+.135*q,4.491,z-.021,.019,1.188,.074,bronze)
  }
  for(let i=0;i<3;i++)b.box(x,4.129+i*.357,z+.014,.56,.033,.069,pine)
 }
 for(const y of [3.757,5.226]){
  b.box(4,y,z,5.968,.195,.342,pine)
  b.box(4,y+.015,z+.181,5.829,.038,.031,brass)
 }
 for(const s of [-1,1]){
  const x=4+s*2.701
  b.box(x,4.562,z+.076,.124,1.624,.191,red)
  b.beam([x,3.854,z+.112],[x-s*.594,4.391,z+.099],.064,pine,6,.078)
  washer(b,x,4.558,z+.15,.074,brass)
  panel(b,s)
 }
 b.beam([4,4.511,z+.023],[4,4.511,z+.136],.581,pine,18,.547)
 b.beam([4,4.511,z+.119],[4,4.511,z+.16],.474,0x7c362a,18,.477)
 for(let j=0;j<5;j++){
  const v=tau*j/5
  const P=(a,w,d)=>[4+w*sin(a),4.511+w*cos(a),z+d]
  b.quad(P(v,.115,.18),P(v+.411,.258,.177),P(v,.436,.184),P(v-.411,.258,.177),gold)
 }
 washer(b,4,4.511,z+.177,.105,brass)
}
// New geometry is local to the room. It is prepared in batches while
// walking up the slope, and released before returning to the tunnel.
export function forecourt77(scene,inn,night){
 const deck=z=>inn.ground(4,z)
 let root=null,building=null
 function* build(){
  const material=lampInk(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),night,'town','inn')
  const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const br=batch(),posts=batch(),light=batch()
  joints(br,deck)
  yield
  for(const s of [-1,1]){
   parapet(br,deck,s);lampFeet(br,deck,s)
   yield
  }
  br.attach(root,material,'紅橋・柱腳與嵌銅')
  for(const s of [-1,1]){
   for(const z of [16.68,20.94,25.63])bent(posts,4+s*4.91,z,s)
   yield
  }
  transom(posts,light)
  posts.attach(root,material,'湯屋・斗拱與透欄',true)
  light.attach(root,paper,'湯屋・欄間燈紙')
 }
 return p=>{
  if(p.z>111){
   if(root){
    root.removeFromParent()
    const materials=new Set()
    for(const part of root.children){part.geometry.dispose();materials.add(part.material)}
    for(const m of materials)m.dispose()
    root=building=null
   }
   return
  }
  if(!root&&p.z<103){
   root=new T.Group();root.name='湯屋・前庭木作'
   root.visible=false;scene.add(root)
   building=build()
  }
  if(!root)return
  if(building){
   do{
    if(building.next().done){building=null;break}
   }while(p.z<86)
  }
  root.visible=!building&&p.z<96&&p.z>8
 }
}
