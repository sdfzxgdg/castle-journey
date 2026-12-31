// The clock and the Z-axis swing remain in encounters. All heights here are
// measured from the existing gallery entrance. The hammered bell is hollow.
const {sin,cos,PI,hypot}=Math
const oak=0x784730,end=0x56392c,iron=0x344346,copper=0x577571,gold=0xbd8a46,hemp=0xc59f68
function wheel(b,x,y,z,r,h,n,c){
 const pt=(i,d,w)=>[x+d*cos(i*2*PI/n),y+d*sin(i*2*PI/n),z+w]
 for(let i=0;i<n;i++){
  const j=i+1
  for(const s of [-h,h])b.quad(pt(i,r,s),pt(j,r,s),pt(j,.78*r,s),pt(i,.78*r,s),c)
  b.quad(pt(i,r,-h),pt(j,r,-h),pt(j,r,h),pt(i,r,h),iron)
  b.quad(pt(i,r*.78,-h),pt(j,r*.78,-h),pt(j,r*.78,h),pt(i,r*.78,h),end)
  if(!(i%3))b.beam([x,y,z],pt(i,.81*r,0),.067*r,oak,5,.097*r,false)
 }
}
function bronze(b){
 // The inner skirt returns into the shoulder; the lip has two rolled edges.
 const profile=[[.1,-.62,0x433127],[.91,-.64,0x5f4027],[1.16,-1.83,0x75462b],
  [1.48,-2.54,0x68432c],[1.891,-2.92,0x573727],[2.05,-2.955,0xbc8c4d],[2.1,-2.89,0xf1bc69],
  [2.03,-2.74,0xba8547],[1.91,-2.72,0x765533],[1.86,-2.57,0xb48645],[1.64,-2.34,0xb28342],
  [1.661,-2.27,0xeaaf55],[1.572,-2.23,0x896131],[1.314,-1.54,0xa8793f],[1.247,-.99,0x997540],
  [1.284,-.925,0xe1a950],[1.22,-.86,0x967641],[1.16,-.617,0x96804f],[.904,-.448,0x9f7740],[.167,-.41,gold]]
 let prev
 for(const [r,y,c] of profile){
  const row=[]
  for(let j=0;j<24;j++){
   const a=j*PI/12
   row.push(b.pt(r*cos(a),y,r*sin(a),c,.929+.065*cos(5*a)+.029*sin(7*a)))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
 b.beam([0,-.41,0],[0,-3.27,0],.117,iron,10,.087)
 b.ell(0,-3.173,0,.296,.448,.296,0x39302b,10,6)
 b.box(0,-.121,0,.67,.619,3.81,oak)
 for(const z of [-.7,0,.7])b.box(0,-.367,z,.727,.486,.141,iron)
 b.beam([0,0,-3.63],[0,0,3.63],.165,iron,12)
 wheel(b,0,0,-2.476,1.06,.091,18,copper)
}
export function makeBell77(fixed,b,Y){
 const f=fixed,P=(x,y,z)=>[x,Y+y,12+z]
 const timber=(x,y,z,w,h,d,c=oak)=>f.box(...P(x,y,z),w,h,d,c)
 const bar=(p,q,r,c=oak,n=4,t=r)=>f.beam(P(...p),P(...q),r,c,n,t)
 // The inner ends enter the stone jambs. Two knees under each former
 // transfer the headstock and rain hood loads back into the masonry.
 for(const s of [-1,1]){
  const z=3.224*s
  for(const y of [10.63,15.13,20.31]){
   timber(-34.56,y,z,1.41,.972,1.212,0x847767)
   timber(-34.177,y+.248,z,1.119,.116,1.294,0xa4977d)
  }
  timber(-31.737,15.19,z,6.585,.452,.511)
  bar([-34.57,10.57,z],[-29.55,15.2,z],.312)
  bar([-33.97,12.77,z],[-32.3,15.16,z],.235,end)
  timber(-30,18.353,z,.519,6.572,.531)
  timber(-31.75,20.39,z,6.52,.392,.499)
  bar([-34.677,15.23,z],[-30,19.43,z],.262,end)
  for(const h of [15.51,19.4,20.68,21.21])timber(-30,h,z,.567,.174,.572,iron)
  timber(-30,20,z,.762,.826,.57,iron)
  bar([-30,20,z],[-30,20,3.682*s],.297,iron,12)
  bar([-30,20,3.658*s],[-30,20,3.774*s],.169,gold,10)
  // Sloped copper hood with a dark underside, folded edge and raking trim.
  const q=(x,k,h)=>P(x,23.174-1.589*k+h,s*k*4.146)
  for(const h of [0,-.169])f.quad(q(-35.12,0,h),q(-27.884,0,h),q(-27.884,1,h),q(-35.12,1,h),h?end:copper)
  f.quad(q(-27.884,0,0),q(-27.884,1,0),q(-27.884,1,-.169),q(-27.884,0,-.169),gold)
  timber(-31.534,21.485,s*4.078,7.312,.223,.188,0x354e4b)
  timber(-31.7,21.57,z,6.619,.357,.481)
  for(let i=0;i<8;i++){
   const x=-28.007-.976*i
   f.beam(q(x,0,.02),q(x,1,.02),.043,0x779184,5)
   if(!(i%2))f.beam(q(x,0,-.241),q(x,.971,-.241),.156,oak,4)
  }
  bar([-30,20.331,z],[-30,21.79,s*1.982],.178)
 }
 timber(-31.544,23.175,0,7.385,.211,.235,copper)
 timber(-30,21.761,0,.398,.32,7.631)
 timber(-30,22.323,0,.237,1.29,.237,end)
 // Side sheave suspended over the existing pull. Leave the whole passage
 // open below it. The running line does not pass through the skirt.
 bar([-34.46,10.67,-3.185],[-18.832,6.92,-6.231],.187,end,5,.124)
 bar([-29.881,15.276,-3.354],[-18.831,6.922,-6.232],.105,iron,5,.073)
 bar([-18.807,6.818,-6.337],[-18.807,6.818,-5.811],.091,iron,7)
 wheel(f,-18.807,Y+6.818,6.04,.403,.057,12,gold)
 bar([-29.19,20.667,-2.476],[-18.498,7.081,-5.96],.061,hemp,6)
 bar([-18.498,7.081,-5.96],[-18.4,6.817,-5.96],.056,hemp,6)
 bar([-18.4,6.817,-5.96],[-18.4,1.16,-5.96],.058,0xe0bb85,6)
 f.ell(-18.4,Y+1.115,6.04,.127,.164,.127,gold,8,6)
 bronze(b)
}
