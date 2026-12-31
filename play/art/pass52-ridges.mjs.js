import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
import {aeolian52} from './high52-grit.mjs.js'
import {schist52,faultRibs52} from './ore52-faults.mjs.js'
import {parcel} from '../atlas.mjs.js'
import {dryFaces52,spill52} from './pass52-mesa.mjs.js'
import {pass,dryLane,snowLane} from '../ore-topology.mjs.js'
import {random} from '../sculpt.mjs.js'
const {cos,sin,PI,hypot,min,max,abs,atan2,ceil,floor,sqrt}=Math
const tau=PI*2
const rock=[0x4e5057,0x5b5d68,0x6c727c,0x73797e,0x848580,0x93a0a2,0xafbdca,0xe1ecf1,0xf3f3ed]
const ochre=[0x693924,0x804228,0x994e2e,0xae623d,0xbe7144,0xcd8553,0xde9d67,0xe4ab73,0xeebd82]
// Cross-sections across the grain. Thickness is surveyed behind the toe
// and the rear folds back into the measured uphill slope at every station.
const schist=[
 [0,.021,1],[.077,.004,2],[.262,.079,3],[.287,.154,6],[.317,.141,7],[.362,.184,1],[.69,.266,3],
 [.719,.331,4],[.806,.463,2],[.891,.517,3],[.972,.561,4],[.994,.538,6],[1.028,.548,8],
 [1.04,.618,7],[.948,.823,7],[.819,1.036,4],[0,1.137,1]
]
const slump52=[0,0,.631,-.319,-.147,.027,.062,.421,.158,-.13,-.226,.193,.33,.151,.092,0,0]
const hermite=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
function stations(nodes){
 const out=[]
 for(let j=0;j<nodes.length-1;j++){
  const a=nodes[max(0,j-1)],b=nodes[j],c=nodes[j+1],d=nodes[min(nodes.length-1,j+2)]
  const count=max(3,ceil(hypot(c[0]-b[0],c[1]-b[1])/2.64))
  for(let k=0;k<count;k++){
   const t=k/count
   out.push(b.map((v,l)=>hermite(a[l],v,c[l],d[l],t)))
  }
 }
 out.push(nodes.at(-1))
 return out
}
function ramp(a,b,x){const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
// x/z specify the foot. Angle is the local direction into the ridge,
// decoupled from the turn of the valley to avoid folding its vertices.
function ridge(b,at,mark,nodes,sgn,seed){
 const rowset=stations(nodes)
 const levels=schist,tones=rock
 const site=pass
 let previous,profile,arc=0
 for(let i=0;i<rowset.length;i++){
  const [x,z,w0,H,A]=rowset[i]
  const w=max(3.81,w0),D=cos(A)*sgn,U=sin(A)*sgn,first=i===0,last=i===rowset.length-1
  if(i)arc+=hypot(x-rowset[i-1][0],z-rowset[i-1][1])
  const end=ramp(0,7,min(i,rowset.length-1-i))
  const phase=arc+seed,fold=.71*sin(.194*phase)+.403*sin(.463*phase)+.203*cos(.813*phase)
  const skew=1.4*sin(.121*phase)+1.02*cos(.251*phase)+.52*sin(.451*phase)
  const g=at(x,z),B=at(x+.63*w*D,z+.63*w*U)
  const lift=H*(.276+.724*end)*(1+.183*fold)
  const crown=max(g+lift,g+.41*lift+.379*max(0,B-g))
  const line=[],pos=[]
  const stain=.83+.17*cos(phase*.077)+.101*fold+.091*cos(phase*.934)
  for(let j=0;j<levels.length;j++){
   const [level,K,k]=levels[j],edge=j===0||j===levels.length-1
   const hinge=sin(level*3.11)
   const shear=(.83+level)*fold*2.16
   const crack=.814*sin(.117*phase+.419*j)+.48*sin(.71*j+phase*.226)
   const d=w*K+end*(.58*skew+shear+.55*hinge*crack)
   const a=level*.287*skew+hinge*.233*cos(.457*phase+j)
   const X=x+D*d-U*a,Z=z+U*d+D*a
   const bench=.187*(X-x)-.109*(Z-z)+1.19*sin(.083*phase+level*3)
   const y=edge?min(g-1.7,at(X,Z)-2.317):
    g+(crown-g)*level+.87*bench*level+.176*crack+.329*fold*level
   // The broad survey of the face remains the collision reference.
   // Each cleavage plane rolls into a hollow before reaching the next
   // spur. In the exposed stretches the lower shelf pinches out.
   const t=min(1,level),v=phase+.183*(y-g)
   const knuckle=.476*sin(.202*v)+.369*cos(.087*v-.93)+.152*cos(.616*v)
   const fracture=(1-abs(sin(.248*v+.659*sin(.123*v))))**4
   const erosion=.727*fracture+.258*abs(knuckle)
   const pocket=.51+.485*sin(.061*phase+.814*sin(.121*phase))
   const drape=end*min(1,level*5)*(!edge)
   const plane=.373*knuckle+.14*(.72*cos(.363*v)+.319*sin(.602*v))
   const cinder=(j===3||j===4)?pocket:0
   const slide=slump52[j]*pocket
   const sheer=slump52[j]*abs(knuckle)
   const inset=drape*(.069*w*slide+min(w*.056,1.46)*(.917*erosion-.623*knuckle))
   const cross=drape*min(.66,.033*w)*(.46*plane+.381*sin(.193*phase+.631*j))
   const weatherY=drape*(min(3.37,(crown-g)*.089)*(1.11*hinge*knuckle-.484*erosion*t)+.153*cos(.753*v)+.286*sheer)
   const tone=.631+.176*t+.171*stain+.17*plane-.292*fracture-.117*cinder
   const tint=k>5?(knuckle>.22?0x9a9b98:0x8d9293):tones[min(5,max(2,k))]
   line.push(b.pt(X+D*inset-U*cross,y+weatherY,Z+U*inset+D*cross,tint,tone))
   pos.push([X,y,Z])
  }
  // The two ends taper down and close into a crag, rather than leaving
  // an open ribbon above the path when seen from a low flying angle.
  if(first||last){
   const center=b.pt(x+D*w*.439,(g+crown)*.5,z+U*w*.439,tones[2],stain)
   for(let j=0;j<line.length;j++){
    const k=(j+1)%line.length
    if(first)b.idx.push(center,line[j],line[k]);else b.idx.push(center,line[k],line[j])
   }
  }
  if(previous){
   // Branches can run in either direction; the material is two-sided.
   b.band(previous,line)
   // Match the stepped height envelope on both sides, not a tall box
   // spanning the whole turning bay. Tangential slices meet each other.
   const lo=min(g,profile.g)-1.52,hi=max(crown,profile.top)
   for(const [j,k,lower,higher] of [[1,3,0,.368],[4,7,0,.786],[8,15,0,1.05]]){
    const A=pos[j],B=pos[k],C=profile.pos[j],E=profile.pos[k]
    const ax=(A[0]+C[0])/2,az=(A[2]+C[2])/2,bx=(B[0]+E[0])/2,bz=(B[2]+E[2])/2
    const length=hypot(ax-bx,az-bz)
    if(length<.05)continue
    const width=max(.32,hypot(A[0]-C[0],A[2]-C[2]),hypot(B[0]-E[0],B[2]-E[2]))
    parcel(site.x+(ax+bx)*.5,site.z+(az+bz)*.5,length+.195,width+.379,lo+(hi-lo)*lower,lo+(hi-lo)*higher,atan2(bz-az,bx-ax))
   }
  }
  if(i%4===2)mark(x+D*.117*w,z+U*.117*w,11.27,9.35)
  previous=line;profile={g,top:crown,pos}
 }
}
function chip(b,at,x,z,w,h,a,r,cold){
 const y=at(x,z),C=cos(a),S=sin(a),n=h>1.2?8:5,rim=[]
 const palette=cold?rock:ochre
 const v=floor(1+4*r()),dip=.16+.12*r()
 for(let j=0;j<n;j++){
  const k=tau*j/n+.086*sin(3.61*j)
  const dx=cos(k)*w*(.716+.374*r()),dz=sin(k)*w*(.327+.367*r())
  rim.push([dx*C-dz*S,dx*S+dz*C,.827+.257*r()+dip*sin(k)])
 }
 let prior
 for(const [f,k,m] of cold?[[1.03,0,1],[.95,.376,3],[.663,.85,v],[.701,.951,6],[.39,1.06,7]]:
                             [[1.133,0,1],[1.04,.241,v],[.793,.761,v+1],[.763,.926,5],[.501,1,6]]){
  const q=[]
  for(const [X,Z,g] of rim){
   const u=x+X*f+.167*w*k*C,t=z+Z*f+.167*w*k*S,Y=at(u,t)
   const a=!k?min(y-.126,Y-.149):min(y,Y)+(y+g*h-min(y,Y))*k
   q.push(b.pt(u,a,t,palette[m],.661+.313*k+.079*g))
  }
  if(prior)b.band(prior,q)
  prior=q
 }
 const p=b.pt(x+.21*w*C,y+h*1.058,z+.21*w*S,palette[cold?8:6])
 for(let j=0;j<n;j++)b.idx.push(p,prior[(j+1)%n],prior[j])
}
// Banks fracture along the regional bedding angle into progressively
// smaller fragments toward the trail. The central bit remains rollable.
function aprons(b,at,solid,centers,cold){
 const r=random(cold?108513:136575)
 for(const [x,z,w,d,dir] of centers){
  const C=cos(dir),S=sin(dir)
  for(let i=0;i<42;i++){
   const a=2.399*i,k=sqrt((i+.211)/42),u=x+w*k*cos(a)*C-d*k*sin(a)*S,v=z+w*k*cos(a)*S+d*k*sin(a)*C
   const h=at(u,v),W=(.229+2.763*(1-k)*r())*(cold?1.231:1.079),H=W*(cold?.46+.91*r():.24+.47*r())
   if((cold?snowLane(u,v):dryLane(u,v))<15.7+W||hypot(u,v)<22.3+W)continue
   if(cold&&(abs(u)<35&&v<-19||abs(u)>26&&abs(u)<57&&abs(v)<55&&v<14))continue
   if(!cold&&(u<16&&u> -65&&v> -43&&v<50||u< -93&&u> -126&&v<-39&&v> -72))continue
   if(!cold&&hypot(at(u+1,v)-at(u-1,v),at(u,v+1)-at(u,v-1))>1.06)continue
   if(cold)chip(b,at,u,v,W,H,dir+.751*r(),r,true)
   else spill52(b,at,u,v,W,H,dir+.481*r(),i)
   if(H>.64)solid(u,v,W*.594,h-.57,h+.891*H)
  }
 }
}
export function snowWalls52(b,at,solid,mark){
 faultRibs52(b,pass,at)
 // Passages are cut away at the line of the high rail, its towers and
 // both active snow roads. No hanging stones above the outer bridge.
 ridge(b,at,mark,[
  [-166,-254,34,21,.27],[-132,-224,43,39,.18],[-103,-194,37,51,.15],
  [-92,-174,36,28,.085],[-74,-141,33,26,.15],[-67,-117,22,34,.07],[-55,-91,29,15,.034],
  [-74,-73,32,13,-.013],[-102,-54,34,29,.024],[-93,-28,41,47,.11],
  [-91,-3,38,23,.11],[-76,12,38,19,-.144],[-78,47,32,34,-.262],
  [-55,77,53,46,-.665],[-27,88,43,28,-.891],[-13,127,52,53,-.792],[8,169,36,34,-.589]
 ],-1,25.71)
 ridge(b,at,mark,[
  [69,-243,42,32,.072],[58,-231,35,47,.163],[38,-205,42,37,.113],
  [39,-174,39,31,.113],[55,-151,28,25,.115],[53,-139,27,16,.04],
  [61,-115,19,26,.109],[62,-92,34,28,.036],[84,-67,26,21,.141],
  [92,-47,36,28,-.014],[93,-26,37,36,-.165],[95,-12,29,29,-.274],
  [87,11,21,19,-.297],[103,36,22,23,-.26],[131,64,31,34,-.419],
  [149,106,38,54,-.438],[174,142,47,32,-.453],[226,188,48,51,-.549]
 ],1,83.11)
 aprons(b,at,solid,[[-69,21,17,8,2.54],[-48,74,23,11,.48],[-32,78,17,16,.74],
  [-55,-123,29,16,1.92],[-69,-155,26,8,1.179],[31,-122,31,13,-1.119],
  [56,-72,17,15,.939],[74,-22,21,14,1.38],[72,15,19,12,1.119],[88,57,23,11,.434]],true)
}
export function redBanks52(b,at,solid,mark){
 dryFaces52(b,at,mark)
 aprons(b,at,solid,[[-158,-42,36,9,.716],[-155,-121,32,8,.38],[-92,1,18,16,.274],
  [-67,32,28,10,.971],[-42,55,27,12,.61],[-1,66,27,14,.373],[52,98,24,13,.808],
  [84,127,18,13,.931],[70,-5,32,16,1.019],[37,-54,31,11,.372],[5,-62,27,11,.227],
  [-36,-65,21,11,.198],[89,25,42,21,.816],[119,59,24,14,.717],
  [61,19,18,7,1.416],[85,42,21,10,.713],[149,117,31,14,.715],[-29,62,13,6,.419],
  [51,84,19,11,.827],[-39,-53,14,6,-.218],[-86,6,22,11,.121],[-120,-90,18,7,1.182]],false)
}

export function strata52(noise,cold){
 if(cold)return schist52()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.name='北境風道・風切砂岩'
 mat.customProgramCacheKey=()=>'wadi-ironbeds52'
 mat.onBeforeCompile=s=>{
  const {lime,soil}=charts47()
  s.uniforms.rock47={value:lime}
  s.uniforms.plate47={value:soil}
  s.vertexShader='varying vec3 st47;\n'+s.vertexShader.replace('#include <project_vertex>',
    'st47=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader='varying vec3 st47;uniform sampler2D plate47,rock47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
    ${aeolian52}
    vec3 faceTint=clamp(sqrt(diffuseColor.rgb*vec3(2.417,5.32,11.31)),vec3(.427),vec3(1.32));
    float lipBright=clamp(dot(faceTint,vec3(.373,.461,.166)),.54,1.19);
    diffuseColor.rgb=aeColor*mix(faceTint,vec3(.38+.62*lipBright),.451);
    // Emphasise weathered edges without revealing every triangle.
    vec3 aeFacet=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
    vec3 aeX=cross(dFdy(-vViewPosition),normal),aeY=cross(normal,dFdx(-vViewPosition));
    vec2 aeUV=aeMap+vec2(.618,.94)*aeP.y;
    vec2 aeDX=dFdx(aeUV),aeDY=dFdy(aeUV);
    vec3 aeT=aeDX.x*aeX+aeDY.x*aeY,aeB=aeDX.y*aeX+aeDY.y*aeY;
    float aeScale=inversesqrt(max(1.e-18,max(dot(aeT,aeT),dot(aeB,aeB))));
    float aeBevel=.289+.407*smoothstep(.058,.492,1.-dot(aeFacet,normal));
    normal=normalize(mix(normal,aeFacet,aeBevel)+aeScale*(aeT*aeRelief.x+aeB*aeRelief.y));
   }
  `)
 }
 return mat
}

// The older constant-spacing freight line put a cabin through the west
// crest. The two lines have independent bends and mast rises in metres.
export const mast52=[
 [[-62,-58,21],[-88,-75,26],[-114,-86,25],[-162,-107,32],[-174,-126,34],[-198,-150,25]],
 [[62,-58,25],[106,-79,27],[128,-96,26],[141,-109,26],[166,-148,28],[192,-178,22]]
]
