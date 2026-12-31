// Resident-only adjustments to the local head study. Keep both the
// traveller and the commissioned character rigs independent.
import {brightEyes,sculptFace} from './tailoring.mjs.js'
import {shade} from '../sculpt.mjs.js'
const {sin,cos,abs,min,max,PI,exp}=Math,tau=PI*2
const bell=(u,a)=>exp(-u*u/(a*a))
const ramp=(a,b,u)=>{const k=min(1,max(0,(u-a)/(b-a)));return k*k*(3-2*k)}
const profiles=[
 // projected jaw, breadth of cheek, smiling cheek, bridge, corner rise, bias
 [.846,1.072,.0057,.89,.0045, .0002],
 [1.108,.951,.0019,1.31,-.0021,.0031],
 [1.028,1.029,.0038,1.46,-.0006,.0014],
 [1.027,.982,.0027,1.22,-.0016,-.0011],
 [1.021,1.053,.0019,1.09,-.0023,-.0006],
 [.943,1.029,.0041,.942,.0014,-.0017],
 [1.078,.962,.0017,1.02,-.0003,.0011],
 [.924,1.043,.0047,.931,.0019,.0009]
]
export function focusEyes(b,q){
 // Preserve the eye outline and blinking edge. Spend fewer triangles
 // on the sub-millimetre catchlights than on the pupil and sclera.
 brightEyes({...b,ell:(x,y,z,w,h,d,c,n,k,a)=>{
  b.ell(x,y,z,w,h,d,c,w<.004?7:13,w<.004?4:7,a)
 }},q)
}
export function portrait(T,b,q,role){
 const p=profiles[role]
 sculptFace(T,b,{...q,bridge:p[3],blush:role===0?0xdd6e47:role===1?0xcf6753:0xe47c55})
 // Count only skin, brow and mouth. This is captured before hairstyles
 // and spectacles so the latter still fit the original eye pivot.
 return b.idx.reduce((n,j)=>max(n,j+1),0)
}
export function fitProfile(mesh,count,role){
 const [jaw,wide,rise,,smile,asym]=profiles[role]
 const g=mesh.geometry,{position:p,color:c}=g.attributes
 for(let i=0;i<count;i++){
  const x=p.getX(i),h=p.getY(i),z=p.getZ(i),a=abs(x)
  if(h>.141)continue
  const cheek=bell(h-.056,.032)*bell(a-.072,.042)
  const lip=bell(h-.042,.012)*bell(a,.028)*ramp(.104,.112,z)
  const chin=ramp(.082,.005,h)
  const lower=1+(jaw-1)*chin,corner=lip*min(1,a/.02)
  const Y=.061+(h-.061)*lower+corner*(smile+asym*Math.sign(x))
  const X=x*(1+(wide-1)*cheek+.37*(wide-1)*chin+lip*(role===0?.173:role===1?-.135:.014))
  const Z=z+rise*cheek*ramp(.022,.085,z)+chin*(jaw-1)*.013*ramp(.03,.096,z)
  p.setXYZ(i,X,Y,Z)
  const shadow=1-.078*bell(h-.028,.03)*ramp(.111,.018,z)
  c.setXYZ(i,c.getX(i)*shadow,c.getY(i)*shadow,c.getZ(i)*shadow)
 }
 g.computeVertexNormals();g.computeBoundingSphere()
}
export function coiffure(b,{sweep,seam},role,width,hair){
 const bread=role===0,post=role===1,field=role===5,tied=bread||field||role===7
 const short=role===2||role===4||role===6,side=tied?.025:short?.056:.046
 const ash=role===2?0xa6886b:role===6?0x766b63:role===4?0x826256:null
 const lock=shade(hair,1.311),edge=shade(hair,1.584)
 // The cap, goggles and band sit above the hairline, not inside it.
 // A tapered crown prevents rectangular dark cuts in the light brim.
 sweep([[0,.038,-.066,.052,.041],[0,.084,-.047,.116*width,.091],
  [0,.134,-.02,.128*width,.115],[0,.16,-.014,.122*width,.11],
  [0,.183,-.006,.103*width,.079],[0,.213,-.009,.061,.059]],hair,20,2,.972,.033)
 const strandCount=post?14:12
 for(let j=0;j<strandCount;j++){
  const a=1.043+j*(tau-2.086)/(strandCount-1),e=sin(j*2.383+.33*role)
  const u=j/(strandCount-1),fringe=min(u,1-u)<.087
  const fall=side+.015*e+(fringe?-.012:0),curl=(post?-.145:bread?.156:.074)+.067*e
  const tuft=(r,y,w,d,v)=>[width*r*sin(a+v),y,r*cos(a+v)-.008,w*width,d,a+v,.965+.054*e]
  const rows=[tuft(.11,fall,.001,.001,curl),tuft(.125,fall+.022,.016,.01,curl*.55),
   tuft(.13,.111+.014*e,.031,.016,-.028),tuft(.115,.151,.028,.014,-.064),tuft(.096,.173,.015,.011,-.111)]
  const tone=fringe&&ash?shade(ash,.731):j%3===2?lock:hair
  sweep(rows,tone,9,2,.965,.072)
  // A few separate comb lines follow that lock's turn, not vertical stripes.
  if(j%2||fringe){
   const band=rows.slice(1,4).map(([x,y,z,,,v])=>[x+.014*sin(v),y,z+.014*cos(v)])
   seam(band,.0016,ash&&fringe?ash:edge,4)
  }
 }
 // Parting, length and direction of the fringe differ between occupations.
 const fringe=bread?[
  [-.106,.095,-.083,-.055],[-.089,.129,-.059,-.026],[-.061,.152,-.032,.016],
  [.014,.15,.031,.058],[.073,.137,.064,.091],[.103,.105,.086,.074]
 ]:post?[
  [-.096,.114,-.098,-.084],[-.078,.134,-.084,-.066],[-.033,.15,-.062,-.067],
  [.042,.154,-.011,-.037],[.083,.136,.051,.013],[.109,.109,.087,.052]
 ]:[[-.106,.116,-.109,-.082],[-.094,.144,-.075,-.056],[-.033,.157,-.004,.019],
  [.065,.149,.048,.017],[.101,.118,.087,.067]]
 for(const [i,[tip,h,x0,root]] of fringe.entries()){
  const bend=(x,y,w,d,r)=>[x*width,y,r-3.81*x*x,w,d,x*7,.96+.066*sin(i*4.49)]
  sweep([bend(tip,h,.0006,.001,.124),bend(.59*tip+.41*x0,.61*h+.39*.155,.013,.008,.126),
   bend(x0,.154,.025,.012,.123),bend(root,.168,.029,.011,.106),bend(root,.181,.008,.01,.089)],
   i%3===2?lock:hair,9,2,.972,.09)
 }
 if(tied){
  // A twisted knot with a woven tie and two loose ends at the nape.
  const tie=field?0x3e5068:role===7?0xbd7539:0xab3f32
  const Y=bread?.104:.089
  b.ell(.012,Y,-.158,.076,.071,.073,hair,14,8)
  for(let i=0;i<9;i++){
   const a=tau*i/9
   b.ell(.011+.044*sin(a),Y+.034*cos(a),-.177,.03,.028,.048,i%3?hair:lock,9,5,a,.058)
  }
  b.ell(.011,Y+.002,-.166,.081,.016,.077,tie,15,5)
  for(let i of [-1,1]){
   const x=.046+i*.028
   sweep([[x+.017*i,Y-.079,-.199,.014,.002],[x,Y-.044,-.219,.012,.003],[.053,Y,-.226,.01,.006]],tie,7,2,.478)
  }
 }
}
export function linenCap(b,{sweep,topstitch},linen,stitched){
 let last
 const rows=[[.176,.146,.147,.001],[.201,.158,.15,.009],[.226,.169,.164,.017],
  [.251,.172,.165,.017],[.274,.16,.151,.014],[.293,.13,.132,.011],
  [.308,.077,.082,.006],[.314,.035,.038,.002],[.312,.001,.001,0]]
 for(const [y,w,d,k] of rows){
  const row=[]
  for(let j=0;j<60;j++){
   const a=tau*j/60,t=cos(11*a+.614*sin(a*3)-5.27*y),f=min(1,k/.017)
   const fold=.755*t-.211*cos(22*a+.34)+.126*sin(5*a)
   row.push(b.pt((w+k*fold)*sin(a)+.014*f,y+.003*f*sin(5*a),(d+k*fold*.648)*cos(a)-.012,linen,.925+f*(.141*t+.053*sin(a*4))))
  }
  if(last)b.band(row,last)
  last=row
 }
 sweep([[0,.163,-.012,.154,.15],[0,.17,-.012,.157,.153],[0,.195,-.012,.16,.156],[0,.201,-.012,.158,.154]],0xf4d6af,36,1)
 const rim=Array.from({length:26},(_,i)=>{
  const a=(i/25-.5)*3.88
  return [.159*sin(a),.174+.002*cos(a),.156*cos(a)-.012]
 })
 topstitch(rim,stitched,.013,.00126)
}
