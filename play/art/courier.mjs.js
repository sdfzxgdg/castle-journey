// 1930s linen & spruce civil courier. Local +z is forward, axle is
// at y=-1.28, apron is y=-1.84. Flying and parked ships share the moulds.
import {batch,cos,sin,PI,tau,shade} from '../sculpt.mjs.js'
const spruce=0x915727,chrome=0xc7c2a7,tire=0x242526,hub=0x57483a,coal=0x2d2925,ivory=0xffecc8,glass=0x69949e
export const ribSection=[[.494,0],[.45,.51],[.27,.93],[.14,1],[0,.91],[-.21,.52],[-.285,.355],[-.31,.2],[-.49,.012],[-.31,-.08],[-.08,-.19],[.22,-.237],[.42,-.241],[.486,-.183]]
export function airscrew(b){
 // Keep the axle in its bearing. The pitched blade roots sweep ahead of
 // the full cylinder ring, including the aft edges of their airfoils.
 const diskZ=5.63
 for(const k of [-1,1]){
  let g
  for(const [d,u,f] of [[.08,0,.063],[.51,.012,.124],[1.19,.064,.151],[1.51,.094,.125],[1.62,.122,.053],[1.64,.123,.012]]){
   const q=[]
   for(let n=0;n<10;n++){
    const a=tau*n/10,r=f*cos(a)
    q.push(b.pt(k*(r+u),k*d,diskZ+.042*sin(a)+r*(.82-d*.34),d>=1.51?ivory:spruce))
   }
   if(g)b.band(g,q)
   g=q
  }
 }
 b.beam([0,0,5.22],[0,0,diskZ+.16],.31,0xbd914c,16,.28)
 b.ell(0,0,diskZ+.17,.25,.25,.22,chrome,12,7)
}
export function courier(color=0xf0ca86,parked=false,repair=false,open=false){
 const b=batch(),edge=shade(color,.58),linen=shade(color,1.08)
 // Frame stations retain the straight keel narrowing towards the rudder.
 let previous
 for(const [z,y,w,h] of [[-5.96,.14,.04,.105],[-5.79,.17,.155,.244],[-5.2,.27,.201,.345],[-4,.34,.296,.457],[-2.4,.27,.48,.623],[-1.35,.162,.651,.771],[-.53,.09,.749,.822],[.75,.02,.82,.847],[2.14,0,.796,.852],[3.71,.01,.73,.805],[4.25,0,.762,.812],[4.41,0,.46,.46]]){
  const row=[]
  for(let i=0;i<24;i++){
   const a=tau*i/24,Y=sin(a)
   row.push(b.pt(w*cos(a),y+h*Y,z,i===11||i===23?edge:i===12||i===0?ivory:color,.86+.24*Y))
  }
  if(previous){
   if(open&&z> -2.4&&z<=.75){
    // Keep the longerons but leave the upper six panels open for a pilot.
    const lip=a=>a.slice(9).concat(a.slice(0,4))
    b.band(lip(row),lip(previous),false)
   }else b.band(row,previous)
  }
  previous=row
 }
 // Split canopy and brass arch, long splayed struts and rigging.
 let last
 for(const [z,y,w,h] of (open?[[.07,.68,.56,.49],[.9,.696,.552,.43],[1.44,.66,.387,.134]]:
  [[-1.66,.73,.28,.09],[-1.19,.7,.448,.49],[-.89,.72,.534,.612],[.02,.7,.567,.703],[.9,.696,.552,.63],[1.44,.66,.387,.134]])){
  const row=[]
  for(let j=0;j<13;j++){
   const a=PI*j/12,X=cos(a)*w,Y=y+sin(a)*h
   row.push(b.pt(X,Y,z,j===6?0x9cbac1:glass,.64+.6*sin(a)))
   if(j&&z!==-1.19)b.beam([X,Y,z],[cos(a-PI/12)*w,y+sin(a-PI/12)*h,z],.037,chrome,5,.037,false)
  }
  if(last&&!open)b.band(row,last,false)
  last=row
 }
 b.beam([0,.02,4.24],[0,.02,5.21],.81,repair?coal:edge,20,.78)
 b.beam([0,0,4.22],[0,0,4.32],.85,chrome,20)
 b.beam([0,0,5.12],[0,0,5.25],.818,chrome,20,.785)
 b.beam([0,0,5.261],[0,0,5.32],.724,tire,20,.65)
 for(let i=0;i<9;i++){
  const a=tau*i/9,p=r=>[r*cos(a),r*sin(a),5.34]
  b.beam(p(.18),p(.622),.085,hub,7,.151)
  if(repair)b.beam([.68*cos(a),.68*sin(a),4.53],[.87*cos(a),.87*sin(a),4.76],.144,chrome,8,.192)
 }
 function wing(side,span,z,y,chord,tail=false){
  let previous
  // Rounded wingtip. A folded seam separates ailerons from the fabric.
  // Open flight deck. Carry the inner ribs on the two longerons and
  // cap their ends. A continuous wing through the cockpit hides the yoke.
  const deck=open&&!tail
  for(const f of [deck?.064:0,.13,.29,.46,.56,.73,.749,.756,.82,.9,.945,.974,.993,1]){
   // Tail taper is steeper than the main wing. Keep the last rib
   // positive rather than crossing the upper and lower skins.
   const row=[],w=chord*(1-(tail?.362:.202)*f-(tail?.61:.70)*Math.max(0,(f-.9)*10)**2)
   for(const [a,h] of ribSection){
    const c=f>.74&&f<.82?ivory:a===-.31?edge:linen
    row.push(b.pt(side*span*f,y+f*f*(tail?.16:.58)+w*h*(tail?.057:.088),z-.86*f*f+w*a,c,a===-.31?.86:.99))
   }
   if(previous)side===1?b.band(previous,row):b.band(row,previous)
   if(!previous&&deck){
    const core=b.pt(side*span*f,y,z,edge)
    for(let j=0;j<row.length;j++)b.idx.push(core,row[j],row[(j+1)%row.length])
   }
   if(f===1){
    const tip=b.pt(side*span,y+(tail?.16:.58),z-.86,linen)
    for(let j=0;j<row.length;j++){
     const a=row[j],c=row[(j+1)%row.length]
     if(side===1)b.idx.push(tip,c,a)
     else b.idx.push(tip,a,c)
    }
   }
   previous=row
  }
 }
 for(const s of [-1,1]){
  wing(s,9.24,.66,.944,2.69)
  wing(s,3.37,-4.225,.42,1.62,true)
  for(const z of [-.21,1.56]){
   b.beam([s*.46,-.52,1.1],[s*5.74,1.166,z-.321],.056,chrome,6)
   b.beam([s*.49,.28,z*.73],[s*.93,.931,z],.051,hub,6)
  }
  b.beam([s*1.36,-1.216,1.43],[s*5.75,1.162,1.214],.019,coal,4)
  for(let i=0;i<5;i++)b.beam([s*.75,-.08,2.27+i*.34],[s*.855,-.28,2+i*.34],.085,hub,6)
  // Wheel fairings, tyres, polished hubs and oil dampers.
  const X=s*1.45
  for(const z of [-.66,2.24])b.beam([.48*s,-.39,z],[X,-1.28,1.46],.074,coal,7)
  b.beam([s*.74,.01,1.62],[X,-1.28,1.46],.099,edge,7,.082)
  b.beam([X-.165,-1.28,1.46],[X+.165,-1.28,1.46],.56,tire,24)
  for(const k of [-1,1]){
   b.beam([X+k*.16,-1.28,1.46],[X+k*.183,-1.28,1.46],.322,chrome,17,.287)
   b.beam([X+k*.184,-1.28,1.46],[X+k*.223,-1.28,1.46],.246,color,12,.079)
  }
  b.beam([.52*s,-.54,1.61],[s*.64,-.94,1.51],.068,chrome,7)
  const p=(z,y)=>[s*.068,y,z]
  // Share one edge with the ivory rudder. Overlapping coplanar faces
  // would fight for depth as the chase camera moves.
  b.quad(p(-3.27,.53),p(-4.57,2.41),p(-5.46,2.48),p(-5.41,.45),color)
  b.quad(p(-5.41,.45),p(-5.46,2.48),p(-5.998,2.342),p(-6.17,.36),ivory)
 }
 b.ell(0,2.39,-5.22,.096,.18,.80,color,9,5)
 if(open){
  for(const side of [-1,1]){
   b.beam([0,2.38,-5.14],[side*.51,.69,-1.38],.011,coal,4)
   const rail=[[-2.4,.27,.48,.623],[-1.35,.162,.651,.771],[-.53,.09,.749,.822],[.75,.02,.82,.847]]
   let lip
   for(const [z,y,w,h] of rail){
    const end=[side*w*Math.SQRT1_2,y+h*Math.SQRT1_2,z]
    if(lip){
     b.beam(lip,end,.038,spruce,7)
     b.quad(lip,end,[end[0],.02,end[2]],[lip[0],.02,lip[2]],hub)
    }
    lip=end
   }
  }
  b.box(0,.03,-.83,.84,.062,2.62,coal)
 }else b.beam([0,2.38,-5.14],[0,1.34,-.67],.013,coal,4)
 b.beam([0,.07,-4.49],[0,-1.64,-5.71],.068,hub,6)
 b.beam([-.095,-1.63,-5.76],[.095,-1.63,-5.76],.211,tire,12)
 if(parked&&!repair)airscrew(b)
 return b
}
