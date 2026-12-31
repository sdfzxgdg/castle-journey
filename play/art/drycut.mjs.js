// Broad, bedded sandstone spans the actual incoming dry river. Layers dip
// across the arch and break into separate remnants along the exposed rims.
import {redBanks52} from './pass52-ridges.mjs.js'
import {parcel} from '../atlas.mjs.js'
import {cut,dryLane} from '../ore-topology.mjs.js'
import {random,tau} from '../sculpt.mjs.js'
const {sin,cos,min,max,abs,exp,hypot}=Math
const {angle,a:A,b:B,x:X,z:Z}=cut
const C=cos(angle),S=sin(angle)
const axis=(u,d)=>[A+C*u+S*d,B-S*u+C*d]
const shelf=[0x773f29,0x955234,0xae6642,0xc87c4b,0xd28a51,0xe6b57c,0xe8c799]
export function archOpening(u){
 const t=(u-1.54)/37.189
 return 250.6+47.33*max(0,1-t*t)**.583+2.08*sin(.166*u)+.837*cos(u*.352)
}
// A resistant dipping bed runs into a lower shoulder on the west.
// The notch at the exposed edge and the sheltered side do not mirror
// each other. The last sections are buried in the parent table.
const profile=[
 [-.87,.158,1],[-.77,.053,0],[-.51,.017,1],[-.263,0,1],[.092,.008,1],[.48,.023,2],[.723,.033,2],
 [.863,.086,3],[.917,.191,4],[1.016,.249,2],[.928,.357,2],[.904,.481,3],[.782,.572,1],
 [.836,.626,2],[1.015,.659,4],[1.07,.799,3],[1.021,.904,2],[.963,.932,4],[.844,.972,3],
 [.69,.986,4],[.504,1,4],[.227,.978,4],[-.059,.961,4],[-.233,.975,3],[-.456,.942,4],
 [-.691,.921,3],[-.837,.862,3],[-.899,.805,2],[-.83,.764,1],[-.792,.696,2],
 [-.931,.669,4],[-.984,.568,4],[-.952,.413,2],[-1.017,.335,2],[-.972,.26,2]]
function arch(d,H){
 const rings=126,start=-69,end=78,step=(end-start)/rings
 let previous
 for(let i=0;i<=rings;i++){
  const u=start+i*step
  const y0=archOpening(u)
  const lip=min(u-start,end-u),k=min(1,lip/13.69),shell=k*k*(3-2*k)
  const crown=308.49+.094*u+.00264*u*u+3.913*exp(-(((u+38)/18)**2))
  const wind=.74*cos(.161*u)+.43*cos(.368*u)+.228*sin(.71*u+.592)
  const shear=.63*sin(.119*u)+.47*sin(.274*u+.29*cos(.79*u))
  const w=6.549+.129*abs(u)+.00224*u*u+1.274*wind
  const c=2.34*sin(.108*u+.941)+.64*wind+.71*shear
  const notch=(1-abs(sin(u*.146+.64*cos(u*.193))))**4
  const top=crown+1.78*wind+1.37*shear-1.967*notch
  const ring=[]
  let high=-Infinity,low=Infinity,left=Infinity,right=-Infinity,exposed=false
  for(let j=0;j<profile.length;j++){
   const [f,l,index]=profile[j]
   const bend=.272*u+l*2.011,pocket=(1-abs(sin(bend+.176*sin(.46*u+f))))**3
   const r=sin(l*3.14159),lift=.531*wind+.294*sin(bend+.791*l+.418*f)
   const depth=c+w*(f*(1+.046*shear+.031*lift-.124*pocket-.048*notch)+.087*(l-.438))+.53*lift
   const v=u+r*(.342*cos(.189*u+l*1.91)+.389*shear)
   const [x,z]=axis(v,depth)
   const y=y0+(top-y0)*(l+.045*f*r+.038*shear*r)+l*(.971*lift-.731*f)
   const base=H(x,z),actual=(base-3.716)*(1-shell)+shell*y
   ring.push(d.pt(x,actual,z,shelf[index],.726+.224*l+.113*lift-.158*pocket-.093*notch))
   left=min(left,depth);right=max(right,depth)
   if(actual>base+.053)exposed=true
   high=max(high,actual);low=min(low,actual)
  }
  if(previous){
   d.band(previous.ring,ring)
   // The throat curves most abruptly at the two haunches. Split the
   // clearance there in the direction of the bed and register it at
   // the depth of the swept mesh, rather than a post at the lowest arc.
   if(exposed||previous.exposed){
    const pieces=abs(u)>36?1:abs(u)>16?4:2
    for(let j=0;j<pieces;j++){
     const t=(j+.5)/pieces
     const sample=(a,b)=>(1-t)*a+t*b
     const L=sample(previous.left,left),R=sample(previous.right,right)
     const [x,z]=axis(u-step*(1-t),(L+R)*.5)
     const origin=sample(previous.low,low),cap=sample(previous.high,high)
     parcel(x+X,z+Z,step/pieces+.018,(R-L)*.962,origin+min(.39,.018*(cap-origin)),cap-.109,-angle)
    }
   }
  }
  previous={ring,exposed,left,right,high,low}
 }
}
export function sandstone(d,b,H,solid,mark){
 arch(d,H)
 redBanks52(d,H,solid,mark)
 bars(d,b,H,mark)
}
// Thin broken plates of flood gravel trail off each bar. The buried skirt
// and exposed core both use measured ground. A chip costs 15 faces instead
// of a full ellipsoid, leaving room for a varied, wind-combed silhouette.
const pigment=[0x684331,0x945237,0xaa6643,0xcc8e60,0xde9f6b,0xe0b481,0xe6c494]
function flake(d,H,x,z,a,w,v,r){
 const ca=cos(a),sa=sin(a),rim=[],upper=[]
 const W=w*(.345+.54*r()),h=.356*W,bias=.72+.38*r()
 for(let k=0;k<5;k++){
  const ang=tau*(k+.187*r())/5,p=w*cos(ang),q=W*sin(ang)
  const u=p*ca-q*sa,t=p*sa+q*ca
  rim.push(d.pt(x+u,H(x+u,z+t)-.023,z+t,pigment[v-1],.671))
  const X=x+u*.837+.081*w*ca,Z=z+t*.837+.081*w*sa
  upper.push(d.pt(X,H(X,Z)+h*(.537+.379*sin(ang)),Z,pigment[v],bias))
 }
 d.band(rim,upper)
 const center=d.pt(x,H(x,z)+h,z,pigment[v+1],bias)
 for(let i=0;i<5;i++)d.idx.push(center,upper[(i+1)%5],upper[i])
}
function fennel(b,H,x,z,h,r){
 const y=H(x,z)
 for(let j=0;j<8;j++){
  const a=2.391*j+1.07*r(),s=sin(a),c=cos(a),v=.42+.63*r()
  const d=h*(.151+.232*r())
  const base=[x+d*c*.14,y-.071,z+d*s*.14]
  const joint=[x+d*c+.146*h,y+v*h*.67,z+d*s]
  const tip=[joint[0]+.193*h+.41*c*d,y+v*h,joint[2]+d*.433*s]
  b.beam(base,joint,.022*h,0x746341,4,.012*h,false)
  b.beam(joint,tip,.013*h,0x97723c,4,.006*h,false)
  const ax=[tip[0]+.085*h,y+v*h+.066*h,tip[2]+.061*s*h]
  b.beam(tip,ax,.027*h,j%3?0xcfad65:0xdec17e,4,.006*h)
  for(let k of [-1,1]){
   const u=[joint[0]+(.197*c+.116)*h,joint[1]+.069*h,joint[2]+.149*s*h]
   const p=(t,l)=>[joint[0]+t*(u[0]-joint[0])-l*h*s,joint[1]+t*.069*h+l*h*k,joint[2]+t*(u[2]-joint[2])+l*h*c]
   b.quad(joint,p(.41,-.04*k),p(1.11,k*.016),p(.56,.043*k),k<0?0x6c7242:0x9b975a)
  }
 }
}
function bars(d,b,H,mark){
 const r=random(991051)
 // A side wash throws a gravel fan into the valley at each break
 // in the banks. Long low bars overlap downstream of the narrows.
 // [along channel, distance left of stream, half-length, shoulder,
 //  bend across the channel, turn at the tributary]
 const deposits=[
  [-262,11,37,5.1,5.3,-.076],[-226,-14,31,6.7,-7,.062],
  [-187,8.1,37,3.7,1.6,-.091],[-161,-13,26,6.8,-3.6,.163],
  [-136,12,36,5.6,3.1,-.103],[-115,-8.3,14,2.1,-2.8,.083],
  [-91,13.6,24,3.3,1.9,-.168],[-80,-16.8,17,5.4,-3.7,.438],
  [-64,8,18,4.1,2.9,-.199],[-49,-15.3,22,7.3,-6.6,.214],
  [-39,19,15,6.7,3.3,-.597],[-23,-9,17,3.6,1.8,-.146],
  [-17,5.7,23,2.3,4.8,-.157],[4,-16,18,6.6,-3.9,.486],
  [6,14,22,6.2,-2.1,.014],[18,7,14,2.1,1.8,.113],
  [28,-11,19,4.1,-5.8,.146],[41,9,25,5.8,6.9,.099],
  [63,-11,31,6.8,-3.9,-.421],[72,6.7,18,2.7,3.8,.043],
  [91,18,19,6.7,-4.1,.37],[112,-10,29,5.3,-5.6,-.037],
  [147,11,24,7.4,6.9,.081],[179,-12,33,4.6,4.1,.098],
  [218,16,43,5.9,-3.1,.137],[258,-9,36,7.1,-6.3,-.091]]
 for(const [s,n,L,w,bend,angle] of deposits){
  const tangent=s<0?.49642:.8199
  const dir=tangent+angle,c=cos(dir),v=sin(dir)
  const x=s*cos(tangent)-n*sin(tangent),z=s*sin(tangent)+n*cos(tangent)
  const side=n>0?1:-1,f=2.171*x-.133*z,thick=.055+.081*r()
  mark(x,z,min(L,12),w)
  const q=(k,g)=>{
   const h=k*(1-k),flank=(.18+3.73*h)*(1.283-.738*k)
   const offsets=bend*4*h+.33*sin(12*k+f)+.17*cos(28*k+f)
   const u=(k*2-1)*L,t=offsets+g*side*w*flank
   return [x+u*c-t*v,z+u*v+t*c]
  }
  let prev
  const count=9+Math.ceil(L*.64)
  for(let i=0;i<=count;i++){
   const k=i/count,roll=sin(3.14159*k)**.742,section=[]
   for(const [dist,up,col] of [[-.89,-.079,2],[-.69,.35,2],[-.51,.76,3],
    [-.327,1.19,4],[.19,.841,5],[.79,.45,4],[1.3,-.082,3]]){
    const [u,v]=q(k,dist+.12*(r()-.5))
    const y=H(u,v)+(up<0?up:thick*up*(.64+.654*r())*roll)-.061*(1-roll)
    section.push(d.pt(u,y,v,pigment[col],.621+.37*r()))
   }
   if(prev){
    const begin=d.idx.length
    d.band(prev,section,false)
    // The cross-bank offsets above are mirrored. Keep the same diagonal
    // and foot heights while orienting both fans towards the sunlight.
    if(side>0)for(let j=begin;j<d.idx.length;j+=3){
     const swap=d.idx[j+1];d.idx[j+1]=d.idx[j+2];d.idx[j+2]=swap
    }
   }
   prev=section
  }
  // Fragments at the upstream lip are heavier than those in the tails.
  const countFlakes=29+Math.ceil(.927*L+1.87*w)
  for(let i=0;i<countFlakes;i++){
   const k=r()**1.291,g=(r()-.796)*(.71+1.211*r()),[u,v]=q(k,g)
   const size=.037+(.117+.261*(1-k))*r()**1.749
   flake(d,H,u,v,dir+.87*r(),size,1+Math.floor(5*r()),r)
  }
 }
 // Winnowed corners of the old river. Low gravel replaces a regular
 // line of spaced rocks. Its height stays below a traveller's sole.
 for(const [x,z,a,length,width] of [[3,23,-.71,11,2.7],[-9,33,.386,8,1.6],[11,38,.74,7,2],
  [9,4,.595,14,1.61],[-7,-6,.24,12,2.6],[-15,10,.413,8,1.34],[-28,9,1.017,10,2.73],
  [-49,-26,.615,18,1.98],[-66,-39,.712,13,2.49],[-81,-37,.32,10,1.53],
  [-98,-54,.51,16,2.671],[-117,-57,.243,16,3.1],[-119,-64,.52,12,1.82]]){
  const c=cos(a),s=sin(a)
  for(let i=0;i<47;i++){
   const t=r()**1.427,along=length*(2*t-1),across=width*((r()-r())*(.4+1.117*t)+.54*sin(4.61*t))
   const u=x+along*c-across*s,v=z+along*s+across*c
   const size=.039+(.337-.221*t)*r()**1.864
   flake(d,H,u,v,a+.67*r(),size,1+Math.floor(4*r()),r)
  }
 }
 // Only small colonies can live where the bank traps seeds. Two colonies
 // bracket the kite path at sight distance and leave the launch open.
 for(const [x,z,w,h,n] of [[-10,23.7,4,1,5],[12.7,42,6,.94,6],[-33,37,8,.74,8],[-44.7,8,5,.93,4],
  [-12,-34,11,.54,9],[48,14,7,.61,6],[-114,-26,9,.65,8],[-124,-101,6,.79,7],[23,63,13,.67,7],[91,62,8,.45,5]]){
  for(let j=0;j<n;j++){
   const a=2.416*j,w0=w*(.106+.89*r()),u=x+w0*cos(a),v=z+.516*w0*sin(a)
   if(dryLane(u,v)<15.1||hypot(u,v)<16.3)continue
   fennel(b,H,u,v,h*(.486+.67*r()),r)
   for(let k=0;k<3;k++)flake(d,H,u+1.38*r()-.56,v+r()-.468,.317+r(),.156+.298*r(),1+(4*r()|0),r)
  }
 }
}
