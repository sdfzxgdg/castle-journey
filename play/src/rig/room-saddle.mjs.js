// The vestibule travels as one original section. Form the outer faces
// inside the old shaved boards, keeping the sill, inner walls, sight
// line, mating planes and overall envelope fixed throughout the trip.
export function cladVestibule(H,{box,tube,bolt}){
 const iron=0x374044,rust=0x81432e,copper=0xae7146,brass=0xd1995e,black=0x251e20
 const oak=[0x714637,0x885341,0x93614a,0x694738,0x825039,0x794032]
 function coat(o,kind=5){
  o.userData.faceKind=kind
  o.userData.scuttleCoat=kind===6?-1:kind===11?.25:.88
  return o
 }
 const plate=(...args)=>coat(box(H,...args))
 const stud=(x,y,z,r=.016)=>coat(bolt(H,brass,x,y,z,r),11)
 const boss=(c,z,r0,r1,kind=5)=>coat(tube(H,c,[0,.75,z],[0,.75,z-.013],r0,r1,24),kind)

 // Lift-out barrel cap under the stern seam. Rings, slotted fasteners
 // and two low hinges line up with the pressure lock on the interior.
 box(H,black,0,.748,-.637,2.313,1.544,.021)
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.192
  coat(box(H,oak[(i*5+1)%6],x,.746,-.656,.188,1.498,.017),6)
 }
 for(const x of [-1.097,-.58,.58,1.097]){
  plate(iron,x,.747,-.674,.085,1.524,.033)
  for(const y of [.058,.435,1.056,1.453])stud(x,y,-.691)
 }
 for(const y of [.09,1.398]){
  plate(rust,0,y,-.685,2.311,.138,.032)
  plate(copper,0,y-.031,-.702,2.301,.017,.012)
 }
 boss(black,-.66,.546,.532);boss(iron,-.673,.532,.505)
 boss(copper,-.686,.443,.402,11);boss(black,-.699,.394,.38)
 for(let i=0;i<10;i++)stud(.476*Math.sin(i*.62831853),.75+.476*Math.cos(i*.62831853),-.688,.021)
 for(let j=-3;j<=3;j++){
  const y=.75+j*.084
  plate(j%2?0x735240:0x654231,0,y,-.711,2*Math.sqrt(.1225-(y-.75)**2),.044,.004)
 }
 for(const x of [-.82,.82]){
  plate(0x575954,x,.745,-.669,.344,.764,.012)
  for(const y of [.433,.794,1.048])plate(iron,x,y,-.686,.373,.051,.034)
  for(const s of [-1,1])stud(x+s*.127,.794,-.7,.012)
 }

 // Port shell. The starboard scuttle has its own optical opening,
 // so this side carries the draw tenons and two bronze saddles.
 box(H,black,-1.124,.752,.661,.056,1.519,2.676)
 for(let i=0;i<14;i++){
  const z=.661+(i-6.5)*.191
  coat(box(H,oak[(i*5+3)%6],-1.159,.75,z,.019,1.5,.187),6)
 }
 for(const y of [.077,1.42]){
  plate(iron,-1.175,y,.661,.029,.153,2.676)
  plate(copper,-1.19,y,.661,.009,.026,2.67)
 }
 for(const z of [-.593,.257,1.073,1.902]){
  plate(iron,-1.177,.75,z,.025,1.367,.106)
  for(const y of [.114,.374,1.121,1.41])stud(-1.19,y,z,.01)
 }
 for(const z of [-.171,1.48]){
  for(const s of [-1,1])plate(rust,-1.176,.75,z+s*.115,.018,1.316,.064,0,s*.199)
  for(const y of [.496,.921]){
   plate(iron,-1.182,y,z,.021,.108,.616)
   plate(copper,-1.194,y,z,.009,.052,.288)
  }
 }
 plate(iron,-1.182,.73,.664,.024,.543,.595)
 for(let i=0;i<5;i++)plate(i%2?0x935033:0xa36943,-1.194,.543+i*.092,.664,.009,.032,.493)

 // Folded iron over the existing ceiling boards. Staggered copper
 // seam caps remain below the original slide clearance at y=1.5525.
 box(H,black,0,1.494,.649,2.352,.017,2.841)
 for(let j=0;j<4;j++){
  const z=.649+(j-1.5)*.708
  for(const s of [-1,1]){
   plate([0x674035,0x895040,0x734534,0x583e37][(j+(s>0?1:0))%4],s*.588,1.512,z,1.171,.021,.701)
   for(const x of [.09,1.019])stud(x*s,1.529,z-.275,.02)
  }
 }
 for(let i=-2;i<=2;i++){
  const z=.649+i*.683
  plate(iron,0,1.53,z,2.35,.021,.073)
  plate(copper,0,1.542,z,2.323,.015,.021)
 }
 for(const x of [-1.11,0,1.11])plate(iron,x,1.536,.649,.071,.033,2.84)
}
