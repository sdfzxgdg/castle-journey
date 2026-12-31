// The two boarded-up walls in studio/bakery.py surround the open entrance.
// Mill the openings between the existing mullions without moving the door,
// its jambs, the stairs, the plants or any of the original contact volumes.
import {cut,workshop} from './port77-workshop.mjs.js'
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI,max}=Math,tau=PI*2
const teal=0x145d60,cream=0xffe4af,oak=0x935131,brass=0xe6ab5b,iron=0x304141
function roll(q,cuts,x,y,z,r,w,h,pattern){
 // Tapered ends, a flatter bottom and several breaks through the crust.
 const S=10,N=10
 let prev
 const pos=(t,a,b=1)=>{
  const m=Math.pow(max(.00001,1-t*t),pattern===1?.37:.51)*b
  return [x-r*m*cos(a),y+h*(sin(a)<0?.37:1)*m*sin(a),z+w*t]
 }
 const tone=[0xd27b32,0xef9d36,0xb75b26][pattern]
 for(let i=0;i<=S;i++){
  const t=2*i/S-1,row=[]
  for(let j=0;j<N;j++){
   const a=j*tau/N
   row.push(q.pt(...pos(t,a),tone,.65+.34*sin(a)+.078*cos(a*3+t*6)))
  }
  if(prev)q.band(prev,row)
  prev=row
 }
 const lanes=pattern===0?3:pattern===1?4:2
 for(let j=0;j<lanes;j++){
  const t=(j-(lanes-1)*.5)*1.46/lanes
  let a=pos(t-.084,.273,1.006)
  for(let i=1;i<=5;i++){
   const b=pos(t-.084+i*.044,.273+i*.4,1.006)
   cuts.beam(a,b,.002+.011*sin((i-1)*PI/5),0xffd38a,4,.002+.011*sin(i*PI/5),false);a=b
  }
 }
}
function display(T,group,mat,original){
 const ok=cut(T,original,(tag,c,i,p)=>{
  if(tag===6&&c===0x4c6561)return true
  if(tag===0&&c===0xf1c98f)return Math.abs(p[i*3]-11.465)<.001||Math.abs(p[i*3]-11.695)<.001
  return tag===4&&c===teal&&(Math.abs(p[i*3]-11.3425)<.001||Math.abs(p[i*3]-11.5415)<.001)
 },n=>n===72)
 if(!ok)return null
 const frame=workshop(T),wares=workshop(T),glass=batch()
 const lime=frame.part(0),paint=frame.part(4),wood=frame.part(1)
 const rack=wares.part(1),bronze=wares.part(3),cloth=wares.part(13),pastry=wares.part(10)
 for(const s of [-1,1]){
  const z=13+s*3.754
  // Keep the original plaster returns and exterior teal panelling. The
  // cavity is 388 mm deep, inside the original wall, clear all the way
  // through at eye level. Trim the three edges visible from the counter.
  for(const [wall,front,side] of [[lime,11.58,false],[paint,11.442,true]]){
   const width=side?3.291:s<0?3.5:3.25
   const mid=side?z:s<0?9.2:16.96,d=side?.199:.23,col=side?teal:0xf1c98f
   const low=side?17.958:17.935,high=side?21.396:21.345
   wall.box(front,(low+18.804)/2,mid,d,18.804-low,width,col)
   wall.box(front,(high+20.957)/2,mid,d,high-20.957,width,col)
   for(const sign of [-1,1]){
    const a=mid+sign*width/2,b=z+sign*1.265
    wall.box(front,19.8805,(a+b)*.5,d,2.153,Math.abs(a-b),col)
   }
  }
  for(const sign of [-1,1]){
   paint.box(11.498,19.88,z+sign*1.27,.439,2.2,.067,cream)
   wood.box(11.712,19.896,z+sign*1.305,.053,2.311,.13,oak)
   paint.box(11.260,19.88,z+sign*1.387,.129,2.276,.092,teal)
  }
  for(let j=-2;j<=2;j++){
   const u=z+.645*j
   wood.box(11.698,19.878,u,.073,2.177,.039,oak)
   paint.box(11.298,19.887,u,.026,2.14,.116,0xe4b97f)
  }
  for(const y of [18.802,20.377,20.961]){
   wood.box(11.702,y,z,.08,.065,2.722,oak)
   paint.box(11.29,y,z,.045,.111,2.59,0xcc975c)
  }
  glass.quad([11.317,18.797,z-1.26],[11.317,18.797,z+1.26],[11.317,20.962,z+1.26],[11.317,20.962,z-1.26],0xbcd8da)
  // A brass rod and two gathered muslin ends. They sit behind the glass
  // and keep the centre clear for a view into the shop, from either side.
  bronze.beam([11.515,20.92,z-1.276],[11.515,20.92,z+1.276],.018,brass,7)
  for(const sign of [-1,1]){
   const uv=(i,j)=>{
    const f=i/14,t=j/8
    return [11.5+.032*cos(f*tau*3.55+.31*t),20.94-.84*t+.016*t*cos(f*tau*3.55),z+sign*(1.221-(1-f)*(.394-.25*sin(t*2.28)))]
   }
   for(let i=0;i<14;i++)for(let j=0;j<8;j++)cloth.quad(uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1),j===7?0xedcd92:0xffe8c2,.92+.14*sin(i*1.63))
  }
  for(let j=0;j<2;j++){
   const level=18.859+j*.497
   rack.box(11.517,level-.039,z,.383,.067,2.535,oak)
   rack.box(11.336,level-.014,z,.031,.055,2.558,0xb87139)
   cloth.box(11.511,level-.003,z,.314,.013,2.419,0xf8e0b0)
   for(const u of [-1,1]){
    const end=z+u*1.142
    bronze.beam([11.687,level-.194,end],[11.355,level-.066,end],.015,brass,6)
    bronze.beam([11.685,level-.194,end],[11.685,level-.066,end],.016,brass,6)
    rack.box(11.514,level+.037,end+u*.058,.346,.081,.026,0xab6230)
   }
   const count=j===0?6:s===1?4:5,slot=2.31/count
   for(let k=0;k<count;k++){
    const shape=j===0?(k+s+3)%3:s>0?1:0,h=.118+(k%2)*.017+.026*j
    roll(pastry,pastry,11.51,level+h*.37,z+slot*(k+.5-count*.5),.125+.014*j,.46*slot,h,shape)
   }
  }
  for(const u of [-1,1]){
   const p=z+u*1.22
   wood.box(11.184,18.553,p,.336,.092,.11,0x703e29)
   wood.beam([11.321,18.273,p],[11.035,18.573,p],.044,0x7e4127,6)
   paint.box(11.327,18.395,p,.067,.378,.104,0x245052)
   const edge=z+u*1.507
   frame.part(11).box(11.339,19.918,edge,.078,.205,.102,iron)
   frame.part(3).beam([11.293,19.911,edge],[11.269,19.911,edge],.039,brass,8)
  }
 }
 const face=new T.Mesh(frame.build(),mat)
 face.name='Port / bakery window returns';face.castShadow=face.receiveShadow=true;group.add(face)
 const stock=new T.Mesh(wares.build(),mat)
 stock.name='Port / bakery display';stock.castShadow=stock.receiveShadow=true;group.add(stock)
 const pane=glass.attach(group,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.165,shininess:62,specular:0xb8c8be,forceSinglePass:true}),'Port / bakery panes')
 return (d)=>{
  // Never cull the structural returns before the original wall.
  face.visible=original.visible;face.castShadow=d<62
  stock.visible=d<76;stock.castShadow=d<31
  pane.visible=d<82
 }
}
// The baked shelf loaves float by 24–28 mm. Seat each loaf and its
// score marks as one body. Keep the shared asset and the shelf itself
// immutable. Reject an unfamiliar export instead of moving its contents.
function seatBread(T,mesh,shelf){
 const g=mesh?.geometry
 if(!g||g.index.count!==(shelf?43320:82284))return
 const {position:p,paint}=g.attributes
 if(p.count!==(shelf?27838:55144))return
 const tag=paint.array,low=new Float32Array(24).fill(99)
 const bin=(x,y)=>shelf?8*Math.floor((y-19.2)/.528)+(x>16.04?4:0)+
  Math.round((x-(x>16.04?16.676:13.479))/.643):x<16?0:x<20?1:2
 const level=k=>shelf?19.2055+.528*Math.floor(k/8):19.249
 let total=0
 for(let i=0;i<p.count;i++)if(tag[4*i+3]===10){
  const y=p.getY(i),k=bin(p.getX(i),y)
  if(!(k>=0&&k<low.length))return
  low[k]=Math.min(low[k],y);total++
 }
 if(total!==(shelf?23164:54388)||low.some((v,i)=>v!==99&&Math.abs(v-level(i))>.031))return
 const local=new T.BufferGeometry(),seated=p.clone()
 for(const [key,attr] of Object.entries(g.attributes))local.setAttribute(key,key==='position'?seated:attr)
 local.setIndex(g.index);local.name=g.name
 for(let i=0;i<p.count;i++)if(tag[4*i+3]===10){
  const y=p.getY(i),k=bin(p.getX(i),y)
  seated.setY(i,y+level(k)-low[k]-.00045)
 }
 local.computeBoundingSphere();mesh.geometry=local
}

// Five loaves per crock. The centre stays upright and four lean out
// radially, leaving room for their shoulders inside the 268 mm rim.
// The score is cut into the ring surface, so no floating strips of crumb.
function batons(q){
 for(const x of [12.507,23.07])for(let j=0;j<3;j++){
  const z=8.35+j*.624
  for(let k=0;k<5;k++){
   const a=k*PI*.5+j*.486+x,dx=cos(a),dz=sin(a)
   const height=k?.51+.163*sin(1.72*x+j*5.29+k*2.338):.747+.049*sin(j+x)
   const radius=.064+.003*cos(x+j+4.992*k)
   let prev
   const ring=(t,scale,cut=0)=>{
    const row=[]
    for(let n=0;n<8;n++){
     const b=n*PI*.25+.15*j,face=max(0,sin(b))**2
     const crumb=cut*face,rad=radius*scale*(1-.121*crumb)
     const spread=k?.157+.062*t:0
     const X=x+dx*spread+cos(b)*rad,Z=z+dz*spread+sin(b)*rad
     const y=18.894+height*t+.016*cos(b)*sin(t*PI)
     const tint=crumb>.82?0xffdd9b:crumb>.33?0xe79643:t>.91?0xa54e20:k%3?0xcf7428:0xb85b24
     row.push(q.pt(X,y,Z,tint,.75+.22*sin(b)+.085*cos(j+k*3.6)+.111*t))
    }
    if(prev)q.band(prev,row)
    prev=row;return row
   }
   const base=ring(0,.812)
   ring(.098,.943)
   for(const t of [.24,.49,.74]){
    ring(t-.063,1.011);ring(t,1,1);ring(t+.07,1.025)
   }
   ring(.91,.918);ring(.97,.625)
   const tip=ring(1,.171)
   for(let n=1;n<7;n++)q.idx.push(base[0],base[n],base[n+1],tip[0],tip[n+1],tip[n])
  }
 }
}
// Replace the original round buds in place. A single stem forks into
// broad, slightly cupped leaves and a head of five-petalled flowers.
function pots(T,group,mat,light){
 if(!cut(T,light,tag=>tag===8,n=>n===4876))return null
 const kit=workshop(T),q=kit.part(8),soil=kit.part(16),terra=kit.part(2)
 if(cut(T,light,tag=>tag===10,n=>n===1344))batons(kit.part(10))
 for(const side of [-1,1]){
  const x=10.798,z=13.08+side*3.404
  terra.beam([x,17.982,z],[x,18.069,z],.279,0x9c452a,18,.264)
  terra.beam([x,18.109,z],[x,18.163,z],.264,0xd47542,16,.281)
  terra.beam([x,18.604,z],[x,18.633,z],.407,0xe39d60,16,.414)
  soil.beam([x,18.735,z],[x,18.778,z],.423,0x492f21,16,.441)
  for(let j=0;j<23;j++){
   const a=j*2.399+side*.45,r=.224+.143*cos(j*.87),st=[x+r*cos(a),18.77,z+r*sin(a)]
   const R=.38+.106*cos(1.731*j),u=x+R*cos(a),v=z+R*sin(a),y=18.938+.09*sin(j*.77)
   q.beam(st,[u,y,v],.011,0x385927,4,.008,false)
   for(let k=0;k<2;k++){
    const b=a+.33+(k?-.94:.199),size=.215+.052*sin(j+.67*k)
    const leaf=(t,f)=>{
     const width=.146*f*sin(.073+2.989*t)*(.807+.127*cos(t*13.5))
     return [u+cos(b)*size*t-sin(b)*width,y+.086*sin(t*2.86)-t*(k?.179:.063)-Math.abs(width)*.42,v+sin(b)*size*t+cos(b)*width]
    }
    for(let l=0;l<4;l++)for(let d=-1;d<=0;d++)q.quad(leaf(l/4,d),leaf((l+1)/4,d),leaf((l+1)/4,d+1),leaf(l/4,d+1),k?0x2a5424:0x53792e,.73+.092*l+.14*d)
   }
  }
  for(let j=0;j<9;j++){
   const a=j*2.399+side*.31,r=j===0?.03:.293+.082*cos(j*1.37)
   const u=x+r*cos(a),v=z+r*sin(a),y=19.198+.116*sin(j*4.25)+.08*(j===0)
   const stem=[x+r*.59*cos(a),18.738,z+r*.59*sin(a)],c=[u,y,v]
   const color=(j+side)%3?0xda343d:j%2?0xff8973:0xffdab5
   q.beam(stem,c,.012,0x476122,5,.008,false)
   for(let k=0;k<6;k++){
    const b=k*2.399+a,h=k===0?0:.064,centre=[u+h*cos(b),y+(k===0?.098:.061)+.014*sin(k*2.1),v+h*sin(b)]
    q.beam(c,centre,.005,0x78963d,3,.003,false)
    const flower=(angle,R,H)=>{
     const dx=R*cos(angle),dz=R*sin(angle)
     return [centre[0]+dx-sin(b)*.26*H,centre[1]+H-.56*(dx*cos(b)+dz*sin(b)),centre[2]+dz+cos(b)*.26*H]
    }
    for(let t=0;t<5;t++){
     const angle=b+t*tau/5
     q.quad(centre,flower(angle-.65,.04,.029),flower(angle,.061,.019),flower(angle+.65,.043,.034),color,.86+.18*cos(t))
    }
    q.beam(centre,[centre[0],centre[1]+.016,centre[2]],.014,0xfec553,4,.008)
   }
  }
 }
 const stems=new T.Mesh(kit.build(),mat)
 stems.name='Port / entrance geraniums';stems.receiveShadow=true;group.add(stems)
 return d=>{stems.visible=light.visible&&d<80;stems.castShadow=d<20}
}
export function bakery77(T,group,mat){
 seatBread(T,group.getObjectByName('Fixtures/Cabinet'),true)
 seatBread(T,group.getObjectByName('Fixtures/Patisserie'),false)
 const shop=display(T,group,mat,group.getObjectByName('Atelier/Bakery'))
 const flowers=pots(T,group,mat,group.getObjectByName('Fixtures/Lighting'))
 return (x,y,z)=>{
  const d=Math.hypot(x-11.4,y-19.5,z-13)
  shop?.(d);flowers?.(d)
 }
}
