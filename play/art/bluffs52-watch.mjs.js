import {random} from '../sculpt.mjs.js'
const {PI,sin,cos}=Math
const TAU=2*PI
const iron=0x333f3f,moss=0x4a6b5c,slate=0x35454a,limestone=0x9b8f73,ivory=0xe2d4b9,copper=0x956545,elm=0x794b2c
const drum=[[6.42,9.94],[7.46,9.85],[15.94,9.11],[26.57,8.27],[35.63,7.64],[40.78,7.27],[44.32,7.04],[48.92,6.69]]
function radius(h){
 for(let j=1;j<drum.length;j++)if(h<=drum[j][0]){
  const [y,a]=drum[j-1],[v,b]=drum[j]
  return a+(b-a)*(h-y)/(v-y)
 }
 return 6.69
}

// The East Watch remains the tall sector light. A keeper's covered
// threshold faces the cliff path. Its lower edge clears both the old
// first-person doorway and the horizontal sweep of the working lens.
export function keeperStone52(o,Y){
 const b=o.main,t=o.trim,n=o.near,l=o.lit
 const X=60,Z=7,P=(a,h,d,u=0)=>[X+sin(a)*d+cos(a)*u,Y+h,Z+cos(a)*d-sin(a)*u]
 const r=random(331819)
 const toward=-5*PI/12,Q=(u,h,d)=>P(toward,h,d,u)
 // Curved stone cheeks set into the closed panels only.
 for(let j=-24;j<24;j++){
  const a=TAU*j/48,d=a+TAU/48
  const door=j>=-12&&j< -8,sash=j>=-6&&j<6,port=j>=11&&j<=13
  const surround=(h0,h1,u,v,c,k=1)=>{
   b.quad(P(a,h0,u),P(d,h0,u),P(d,h1,v),P(a,h1,v),c,k)
  }
  if(!door){
   surround(-.77,.29,10.756,10.665,j%3===0?0x776953:0x897d68,.871+r()*.273)
   surround(.29,.41,10.723,10.627,0x524537)
   surround(.41,.51,10.667,10.493,0xbaac91)
   if(!sash&&!port){
    for(let k=0;k<7;k++){
     let h=.51+.647*k
     const w=10.39-.062*h+.037
     surround(h,h+.091,w,w+.034,k%2?0xbaab8f:0xcebea0)
     if((j+k)%3===0){
      const angle=a+(k%2?.746:.35)*TAU/48
      n.beam(P(angle,h,w),P(angle,h+.663,w-.043),.018,0xaa9a82,4)
     }
    }
   }
  }
  surround(5.57,5.73,10.316,10.469,0x938369)
  surround(5.73,5.84,10.469,10.478,0x5e503e)
  surround(5.84,6.16,10.478,10.474,0xc9b28e,.89+.203*r())
  if(j%2===0){
   t.beam(P(a,5.033,10.16),P(a,5.77,10.36),.165,0xa3967b,5,.232)
   n.beam(P(a,5.21,10.156),P(a,5.77,10.478),.072,0xf2e1c1,6)
  }
  for(const h of [15.94,26.57,35.63,48.72]){
   const R=radius(h)
   const lip=h>48?.231:.116
   surround(h-.087,h+.044,R+.066,R+lip,h>48?moss:0x806858)
   surround(h+.044,h+.104,R+lip,R+.016,h>48?iron:0xd8b993)
  }
  if(j%2===0){
   t.beam(P(a,49.47,6.967),P(a,52.52,9.63),.164,iron,6,.103)
   t.beam(P(a,50.26,7.371),P(a,52.47,8.48),.113,moss)
   t.beam(P(a,52.66,9.347),P(a,54.49,9.347),.066,copper)
  }
 }
 // Tall narrow windows follow the taper. The casing sits outside the
 // plaster at all levels, avoiding the partly buried upper windows.
 for(let j=0;j<7;j++){
  const h=10.74+5.48*j,angle=((j*3)%7)*TAU/7+.53
  const W=(u,v,k=.131)=>P(angle,h+v,radius(h+v)+k,u)
  t.quad(W(-.752,-1.14),W(.752,-1.14),W(.752,.92),W(-.752,.92),0x253d43)
  for(const v of [-1.19,.919]){
   const k=v<0?.277:.223
   t.beam(W(-.97,v,k),W(.97,v,k),k*.674,v<0?limestone:moss,6)
  }
  for(const u of [-.84,0,.84])t.beam(W(u,-1.17,.249),W(u,1.02,.246),u?.107:.056,moss,6)
  t.beam(W(-.86,.12,.267),W(.86,.12,.267),.073,moss,6)
  for(let i=0;i<8;i++){
   const arc=(k,R,d)=>W(cos(PI*k/8)*R,.92+sin(PI*k/8)*R*.619,d)
   const x=arc(i,.828,.208),y=arc(i+1,.828,.208)
   t.quad(x,y,arc(i+1,1.174,.241),arc(i,1.174,.241),i%3?ivory:limestone)
   t.quad(x,y,W(0,.9,.155),W(0,.86,.155),slate)
  }
 }
 // Cast-iron rainwater pipe and its clips on the leeward side.
 for(const a of [-1.983,.88]){
  let previous
  for(let j=0;j<23;j++){
   const h=6.517+j*1.96,p=P(a,h,radius(h)+.182)
   if(previous)t.beam(previous,p,.093,0x374e49)
   if(j%2===0)t.beam(P(a,h,radius(h)-.097),p,.127,0x8f7050,6)
   previous=p
  }
 }
 const roof=(u,d)=>Q(u,4.663+.86*(1-Math.abs(u)/3.51)-.17*(d-10),d)
 for(const side of [-1,1]){
  b.quad(roof(0,9.47),roof(side*3.578,9.47),roof(side*3.578,12.337),roof(0,12.337),0x315960)
  for(let k=0;k<8;k++){
   const u=side*k*.51
   t.beam(roof(u,9.74),roof(u,12.36),.039,moss,6)
  }
  t.beam(roof(side*3.57,12.33),roof(0,12.33),.151,0xf4e5c5,5)
  t.beam(roof(side*3.57,12.33),roof(side*3.57,9.66),.144,elm)
  t.beam(Q(side*2.94,3.21,9.74),Q(side*2.94,4.368,12.09),.114,elm,6)
  t.beam(Q(side*2.94,3.23,10.011),Q(side*2.94,4.496,10.103),.137,moss)
  for(let j=0;j<11;j++){
   const h=.1+j*.368
   n.beam(Q(side*2.851,h,9.96),Q(side*3.37,h,9.86),.125,j%3?limestone:ivory,4,.124)
  }
 }
 t.beam(roof(0,12.414),roof(0,9.42),.103,0x8b775a)
 t.beam(Q(0,4.94,11.66),Q(0,4.179,11.66),.044,iron)
 t.beam(Q(0,4.438,11.66),Q(0,4.681,11.66),.462,moss,12,.116)
 l.ell(...Q(0,4.307,11.66),.162,.213,.162,0xffd790,10,4)
 o.lot(X+11.067*sin(toward),Z+11.067*cos(toward),6.59,2.57,Y+4.032,Y+5.41,-toward)
}
