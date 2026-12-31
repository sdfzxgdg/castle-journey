// Plot the toe of each remnant, a local bedding height above the basin
// station and the width of the return into the original hill. Jagged
// aprons, the set-back upper table and cross-cutting gullies can overlap;
// none is a rotary extrusion or a cap drawn towards a centre vertex.
import {parcel} from '../atlas.mjs.js'
import {cut} from '../ore-topology.mjs.js'
const {sin,cos,hypot,min,max,abs,ceil,atan2,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
function smooth(t){const k=min(1,max(0,t));return k*k*(3-2*k)}
// [strike towards the parent slope, depth of incision, dip, sections]
// Cross sections are measured from the cut pin in metres. A stony bar
// points upstream at the nearer end of each branch.
const banks=[
 // Beyond the arch: alternating spur and half-buried beds frame a distant
 // opening. Their tops dip westwards with the bend, away from the player.
 [[.51,-.86],.39,-.13,[[-325,-212,28,29],[-283,-188,44,37],[-254,-172,48,44],[-221,-166,40,39],[-208,-155,22,31],[-184,-153,14,17]]],
 [[.24,-.97],.76,.17,[[-210,-157,13,18],[-186,-143,48,47],[-165,-120,52,49],[-144,-116,57,43],[-118,-111,64,44],[-98,-116,57,32],[-76,-122,32,29]]],
 [[.61,-.78],.28,-.21,[[-190,-138,8,19],[-168,-119,18,19],[-151,-109,19,14],[-128,-103,14,21],[-121,-95,11,22],[-106,-94,4,10]]],
 [[-.38,.91],.51,.04,[[-321,-121,14,31],[-277,-104,58,52],[-247,-92,57,37],[-221,-80,37,31],[-187,-71,46,39],[-173,-57,32,42],[-152,-51,11,25]]],
 // The cut web terminates under both ends of the natural bridge.
 [[-.68,.74],.89,.187,[[-168,-37,18,21],[-146,-23,46,33],[-137,-18,53,41],[-124,-19,54,54],[-108,-12,49,52],[-103,4,42,49],[-82,14,28,41],[-62,25,9,17]]],
 [[.39,-.924],.66,.115,[[-103,-131,51,38],[-79,-108,71,53],[-69,-86,63,49],[-55,-76,57,48],[-31,-73,49,41],[-24,-83,27,32],[-8,-91,13,24]]],
 [[.142,-1],.21,-.173,[[-65,-75,10,15],[-49,-65,26,28],[-29,-57,25,33],[-15,-62,9,27],[5,-86,3,17]]],
 // A long, tilted resistant sheet carrying the north-east table.
 // The deep transverse dry fall at x=12 opens onto a sheltered toe.
 [[.457,-.89],.81,.227,[[1,-122,19,21],[9,-97,54,51],[18,-81,56,63],[43,-64,52,68],[61,-62,51,76],[88,-55,67,62],[98,-40,78,61],[109,-31,85,69],[127,-10,74,67],[142,19,58,54],[155,25,32,37]]],
 [[.28,-.96],.34,-.057,[[5,-84,13,21],[21,-67,25,37],[37,-52,31,41],[46,-39,32,46],[63,-38,31,43],[81,-30,24,37],[93,-8,16,32],[117,9,12,21]]],
 // A torn bedding plane in front of the ledge, not a second copy of it.
 [[.871,-.491],.56,-.27,[[68,-38,8,14],[75,-21,28,29],[84,-4,37,32],[83,9,42,30],[88,24,47,36],[111,45,53,41],[128,49,42,27],[131,62,20,27],[139,80,15,16]]],
 [[.774,-.637],.29,.057,[[34,-22,7,12],[48,-14,17,29],[60,-3,21,34],[62,13,16,28],[71,24,9,37],[76,36,5,23]]],
 // A raking eastern skyline seen from the landing site. A tributary
 // cuts between the upper cliff and the last shelf before the saddle.
 [[.721,-.693],.671,.154,[[123,-4,33,39],[133,33,75,64],[147,46,80,66],[155,78,81,61],[153,104,68,68],[169,126,46,41],[182,130,39,39],[203,147,21,33]]],
 [[.804,-.594],.83,-.109,[[187,129,29,26],[222,159,49,51],[238,199,62,62],[266,221,58,41],[277,254,47,37],[306,281,28,35],[320,286,18,24]]],
 // The southern rim falls away over the wind reel and rises again at
 // the next bend. Low, offset shoulders leave a window to the pass.
 [[-.398,.908],.684,.12,[[-123,23,37,43],[-91,28,42,54],[-73,44,36,63],[-66,53,27,51],[-46,59,23,41],[-30,69,13,29],[-12,84,4,24]]],
 [[-.37,.926],.371,-.14,[[-94,18,10,17],[-78,21,21,29],[-64,28,17,30],[-56,42,15,31],[-32,53,11,25],[-26,61,4,11]]],
 [[-.56,.83],.314,.04,[[-8,104,14,13],[22,87,26,46],[37,84,34,49],[46,94,29,44],[65,109,35,46],[68,134,27,47],[85,156,11,27]]],
 [[-.74,.674],.795,.169,[[46,107,13,29],[69,129,47,42],[81,137,54,49],[88,150,62,67],[98,160,64,53],[129,178,58,43],[138,201,63,51],[153,228,42,58],[175,243,18,32]]],
 [[-.65,.761],.39,-.17,[[129,185,16,21],[154,211,29,41],[175,226,33,41],[189,229,35,52],[208,259,28,48],[232,294,18,24]]],
 // The older palaeochannel leaves an inset shoulder behind the reel.
 [[-.294,.956],.32,-.032,[[-44,68,7,13],[-29,61,17,26],[-22,64,16,24],[-15,75,13,21],[-2,86,10,16],[9,85,8,12]]],
 // The dip of the far summit is visible between the two lower flanks.
 [[.061,-.998],.66,.108,[[-84,-131,36,27],[-69,-127,71,32],[-56,-126,88,47],[-40,-119,92,52],[-29,-117,97,57],[-22,-112,94,52],[-16,-114,85,46],[3,-109,78,41],[8,-107,69,39],[17,-128,47,36],[32,-143,37,29]]],
 // A broken scarp leads into the eastward turn. Its far end plunges
 // early, opening a second, more distant slot seen when dismounting.
 [[.779,-.627],.56,.045,[[61,20,13,17],[71,29,27,26],[83,43,29,34],[87,57,31,38],[100,71,47,42],[113,83,49,42],[122,87,42,40],[131,105,34,42],[156,127,23,29],[168,128,20,19]]],
 [[.682,-.731],.46,-.086,[[137,90,28,18],[158,114,47,37],[164,127,42,38],[170,145,47,42],[185,160,41,43],[201,173,34,31],[214,199,18,19]]],
 // Fallen pieces lie on the dip slope of the near shoulder.
 [[-.713,.701],.18,.071,[[16,87,7,12],[39,95,14,21],[53,99,15,27],[61,107,15,24],[68,118,17,23],[71,126,9,17]]]
]
const levels=[
 // relative height, setback, strength of the joint, colour of the matrix
 [0,0,0,0x603f32],[.071,.057,.1,0x996242],[.178,.151,.79,0xb47548],
 [.258,.209,.807,0x7c492f],[.281,.185,.539,0xae663b],[.391,.197,.511,0xc68855],
 [.555,.211,.872,0xb67448],[.627,.241,.813,0x9d5d40],[.654,.238,.692,0x915237],
 [.671,.213,.631,0xb8744d],[.842,.221,.527,0xc48755],[.927,.218,.512,0xc1834e],
 [.941,.257,.446,0x995739],[.973,.254,.367,0xb77a4a],[1,.291,.319,0xc78a56]]
const bench=[[.379,.878],[.49,.937],[.652,.949],[.817,.992],[.964,1.064],[1.111,.921]]
// A short top skin, open on the underside where it is entirely inside
// the terrain. The last two sections return below the shelf on all sides.
function bed(b,at,mark,group,id){
 const [[a,g],erosion,dip,nodes]=group
 const N=hypot(a,g),nx=a/N,nz=g/N
 const phase=1.613*id+1.781
 const samples=[]
 let run=0
 for(let j=1;j<nodes.length;j++){
  const A=nodes[j-1],B=nodes[j],span=hypot(B[0]-A[0],B[1]-A[1])
  const step=abs(A[0])+abs(A[1])>292?5.27:abs(A[0])+abs(A[1])>176?3.83:2.721
  const count=max(2,ceil(span/step))
  for(let k=j===1?0:1;k<=count;k++){
   const t=k===count||!k?k/count:(k+.14*sin(.37*run+k*2.749))/count
   const pt=A.map((p,i)=>mix(p,B[i],t))
   pt.push(run+t*span);samples.push(pt)
  }
  run+=span
 }
 let prior
 for(let i=0;i<samples.length;i++){
  const [x,z,rel,width,s]=samples[i],q=s+phase
  const h=at(x,z),lip=min(s,run-s)
  const end=smooth(lip/min(.183*run,5.39+.05*width))
  const L=width*(.43+.57*end)
  const trough=.51+.375*sin(.127*q+.7*cos(phase))+.069*sin(.47*q+2.19)
  const peel=(1-abs(sin(.153*q+.89*cos(.23*q+.91))))**3
  const notch=.627*sin(.172*q+.41*sin(.26*s))+.341*cos(.417*q+.93)+.16*cos(1.129*q)
  const tilt=.093*sin(.097*s+.186*x-1.35*phase)+.051*cos(.132*s+.12*z)
  const crest=cut.y+rel+.861*notch-erosion*peel*min(3.19,rel*.083)
  const span=max(2.26,crest-h),surface=at(x+nx*.264*L,z+nz*.264*L)
  const expose=end*smooth((crest-max(surface,h)-.537)/6.783)
  const spread=min(1,span/19),row=[],profile=[]
  const P=(x,y,z,c,tone)=>{
   const Y=mix(at(x,z)-2.931,y,expose)
   profile.push([x,Y,z])
   row.push(b.pt(x,Y,z,c,tone))
  }
  for(let k=0;k<levels.length;k++){
   const [r,back,step,tone]=levels[k]
   const joint=q+.082*span*r+2.15*tilt,rad=sin(r*PI)
   const rake=.76*sin(.315*joint)+.44*sin(.769*joint+.937)
   const pore=(1-abs(sin(joint*.254+.612*r)))**4
   const scar=.782*peel+.445*pore
   const talus=back*(.697+.304*erosion)+step*(.38+.62*erosion)*(.063*scar-.046*notch+.021*trough)
   const bevel=.018*r*(.37*rake-.47*notch)
   const shear=min(2.14,span*.062)*rad*tilt*4.31+.213*cos(.363*joint+k)
   const d=L*(talus+bevel)*(.858+.213*spread)
   const X=x+nx*d+nz*shear,Z=z+nz*d-nx*shear
   const v=r+rad*(.073*cos(phase)+.023*cos(.047*s)+.143*tilt+.014*rake)
   const y=!k?min(h,at(X,Z))-2.17:
      mix(h,crest,v)+(.323*notch+.321*cos(.692*joint+.492*k))*spread
   const stain=.757+.217*r+.096*notch-.171*scar+.056*rake
   P(X,y,Z,tone,stain)
  }
  for(const [j,[f,m]] of bench.entries()){
   const d=L*(f+.018*sin(.216*q+.997*j)),r=.671*cos(.271*q+.514*j)
   const X=x+d*nx+nz*r,Z=z+d*nz-nx*r,ground=at(X,Z)
   const slip=dip*(f-.327)*.473*L+tilt*.073*L
   const cap=crest+slip+.407*r+.349*notch-.172*cos(.43*q+.753*j)
   const y=j===bench.length-1?ground-3.71:mix(cap,min(cap,ground-1.81),smooth((f-.726)/.39))
   P(X,y,Z,j<2?0xca905d:0xb57950,m*(.87+.13*trough))
  }
  if(prior){
   b.band(prior.row,row,false)
   // Local prisms along the course of the bedding. Both ends and the
   // talus are measured from that same lip, avoiding hidden cylinders
   // after a notch has cut through the rock.
   for(const [l,r] of [[1,3],[3,7],[7,14],[14,17],[17,20]]){
    const A=profile[l],B=profile[r],C=prior.profile[l],D=prior.profile[r]
    const ax=(A[0]+C[0])*.5,az=(A[2]+C[2])*.5,bx=(B[0]+D[0])*.5,bz=(B[2]+D[2])*.5
    const depth=hypot(ax-bx,az-bz)
    if(depth<.078)continue
    const tx=(bx-ax)/depth,tz=(bz-az)/depth
    const band=max(abs((A[0]-C[0])*tz-(A[2]-C[2])*tx),abs((B[0]-D[0])*tz-(B[2]-D[2])*tx),.321)
    let high=-1e4,low=1e4,exposed=false
    for(let k=l;k<=r;k++){
     for(const [X,y,Z] of [profile[k],prior.profile[k]]){
      const ground=at(X,Z)
      high=max(high,y);low=min(low,ground)
      if(y>ground+.081)exposed=true
     }
    }
    if(!exposed)continue
    parcel(cut.x+(ax+bx)*.5,cut.z+(az+bz)*.5,depth+.273,band+.193,low-1.24,high,atan2(tz,tx))
   }
  }
  if(i%5===3)mark(x,z,7.61,8.97)
  prior={profile,row}
 }
}
// Detached laminae roll once, then come to rest partly buried. The
// exposed joint is a split parallelogram with two clipped corners,
// so a scree fragment keeps the rake of the parent sandstone.
export function spill52(b,at,x,z,w,h,a,seed){
 const C=cos(a),S=sin(a),y=at(x,z)
 const m=sin(x*1.277+z*.36),n=cos(z*.792-x*.345)
 const cut=[[.916,.318],[.497,.596],[-.444,.523],[-.962,.189],[-.78,-.497],[.531,-.58]]
 const tones=[0x864731,0x9a5940,0xb57447,0x754238,0xbe8057]
 let prev
 for(let j=0;j<3;j++){
  const q=[]
  for(let k=0;k<6;k++){
   const [u,v]=cut[k],l=1+.136*sin(1.83*k+2.77*m)+.102*n
   const size=(j===2?.725+.097*n:1)*l
   const p=w*(u*size+j*.073*m),r=w*(v*size*(.878+.208*n)-.071*j)
   const X=x+C*p-S*r,Z=z+S*p+C*r
   const plane=at(X,Z)
   const rise=1-.371*u*m+.205*v*n+.079*sin(1.17*k+.61*n)
   const Y=j?y+rise*h*(j===1?.296+.091*m:.928):min(plane-.137,y-.382*h)
   q.push(b.pt(X,Y,Z,tones[(seed+(k<2?0:1))%5],j===0?.59:j===1?.821:.966+.135*n))
  }
  if(prev)b.band(prev,q)
  prev=q
 }
 const [A,B,C0,D,E,F]=prev
 b.idx.push(A,B,F,F,B,E,B,C0,E,E,C0,D)
}
export function dryFaces52(b,at,mark){
 for(let i=0;i<banks.length;i++)bed(b,at,mark,banks[i],i)
}
