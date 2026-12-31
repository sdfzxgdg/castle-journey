// Small plans for two spaces which have their own coordinate frames.
// World pins never appear here. This is a north-up sketch with a trail,
// not a second navigation solver. All widths and heights are in metres.
const {max,min,abs,hypot,PI}=Math
const TAU=PI*2
const spot=(c,x,z,r,fill,outline)=>{
 c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=fill;c.fill()
 if(outline){c.strokeStyle=outline;c.lineWidth=.78;c.stroke()}
}
function trace(c,path,w,col){
 c.beginPath();c.lineCap=c.lineJoin='round'
 for(const [x,z] of path)c.lineTo(x,z)
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function symbol(c,x,z,k,kind){
 c.save();c.translate(x,z);c.scale(1/k,1/k)
 c.beginPath()
 if(kind==='gate'){
  c.rect(-4,-4,8,8)
  c.moveTo(-2,4);c.lineTo(-2,0);c.lineTo(2,0);c.lineTo(2,4)
 }else if(kind==='point'){
  c.moveTo(0,-5);c.lineTo(3.9,0);c.lineTo(0,5);c.lineTo(-3.9,0);c.closePath()
 }else c.arc(0,0,3.2,0,TAU)
 c.strokeStyle='#142d34';c.lineWidth=2.46;c.stroke()
 c.fillStyle=kind==='point'?'#ffdf88':'#fff2cf'
 if(kind==='gate')c.fill('evenodd');else c.fill()
 c.restore()
}
function chart(zoom,paint){
 const draw=(c,p,k)=>{
  c.save()
  c.beginPath();c.arc(0,0,78,0,TAU);c.clip()
  c.scale(k,k);c.translate(-p.x,-p.z);paint(c,p,k)
  c.restore()
 }
 draw.zoom=zoom
 return draw
}
// Scan-convert the same walkable faces used by the indoor traveller,
// once at garden scale. An arc alone used to make the player appear to
// be standing in open sky beside the path. Keep the gaps and pond lips.
export function turfMask(city,part,y,left,top,w,h,pitch){
 const o=city.group.children.find(o=>parseInt(o.name)===part)
 const width=w*pitch,height=h*pitch,bits=new Uint8Array(width*height)
 if(!o)return {bits,width,height}
 const p=o.geometry.attributes.position,I=o.geometry.index.array
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],d=I[i+2]
  const ya=p.getY(a)-y,yb=p.getY(b)-y,yd=p.getY(d)-y
  if(max(abs(ya),abs(yb),abs(yd))>.36)continue
  const x=p.getX(a),z=p.getZ(a),u=p.getX(b)-x,v=p.getZ(b)-z,f=p.getX(d)-x,g=p.getZ(d)-z
  const D=u*g-v*f
  if(abs(D)<1e-7||hypot((yb-ya)*g-v*(yd-ya),u*(yd-ya)-(yb-ya)*f)>.761*abs(D))continue
  const U=(x-left)*pitch-.5,V=(z-top)*pitch-.5
  const x0=max(0,Math.ceil(U+pitch*min(0,u,f))),x1=min(width-1,Math.floor(U+pitch*max(0,u,f)))
  const z0=max(0,Math.ceil(V+pitch*min(0,v,g))),z1=min(height-1,Math.floor(V+pitch*max(0,v,g)))
  const inv=1/(pitch*D)
  for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
   const A=((k-U)*g-(j-V)*f)*inv,B=(u*(j-V)-v*(k-U))*inv
   if(A>=-1e-5&&B>=-1e-5&&A+B<=1.00001)bits[k+j*width]=1
  }
 }
 return {bits,width,height}
}
function cityLevel(city,part,y,left,top,w,h,pitch){
 let plan
 return (c,p,alt)=>{
  if(abs(alt-y)>12||p.x<left-48||p.x>left+w+48||p.z<top-48||p.z>top+h+48)return
  if(!plan){
   const {bits,width,height}=turfMask(city,part,y,left,top,w,h,pitch)
   plan=document.createElement('canvas');plan.width=width;plan.height=height
   const pen=plan.getContext('2d'),rgba=pen.createImageData(width,height)
   const rim=[168,179,134,255],turf=[73,114,90,255]
   for(let j=0;j<bits.length;j++)if(bits[j]){
    const edge=!bits[j+1]||!bits[j-1]||!bits[j+width]||!bits[j-width]
    rgba.data.set(edge?rim:turf,4*j)
   }
   pen.putImageData(rgba,0,0)
  }
  c.globalAlpha=min(.98,(12-abs(alt-y))*.136)
  c.drawImage(plan,left,top,w,h)
  c.globalAlpha=1
 }
}
// The archived promenade, elevated gardens and stone bridge all carry
// real Y values. Walking onto one of the ramps reveals the connecting
// level. An overhead crossing stays distinct from the floor underfoot.
export function ringPlan(city,keeper,chamber){
 const lawns=[cityLevel(city,32,234,-80,-80,155,158,3),cityLevel(city,37,252,93,-44,69,77,4),cityLevel(city,5,194,-252,-252,504,504,1),
  cityLevel(city,4,139,-320,-320,640,640,1),cityLevel(city,35,76.08,-44,368,88,69,2)]
 const runs=[]
 for(const {path,width,closed} of city.roads){
  for(let j=1;j<path.length;j++){
   const [x,y,z]=path[j-1],[u,v,w]=path[j]
   runs.push({x,y,z,u,v,w,width})
  }
  if(closed&&path.length>3){
   const [x,y,z]=path.at(-1),[u,v,w]=path[0]
   if(hypot(x-u,z-w)<width)runs.push({x,y,z,u,v,w,width})
  }
 }
 const draw=chart(()=>1.86,(c,p,k)=>{
  const h=p.y-1.64,H=78/k
  c.fillStyle='#28545f';c.fillRect(p.x-H,p.z-H,2*H,2*H)
  for(const lawn of lawns)lawn(c,p,h)
  if(abs(h-252)<7){
   for(const [u,v,r] of [[125.2,-10.85,4.68],[126.4,7.25,2.14],[135.62,16.08,1.43]])spot(c,u,v,r,'#408d94','#b9cbad')
  }
  for(const id of [0,1]){
   for(const r of runs){
    if(abs(p.x-r.x)>H+r.width+19||abs(p.z-r.z)>H+r.width+19)continue
    const d=min(abs(r.y-h),abs(r.v-h))
    if(d>10||id!==+(d<3.1))continue
    const road=[[r.x,r.z],[r.u,r.w]]
    trace(c,road,r.width,id?'#779582':'#527879')
   }
  }
  c.beginPath()
  for(const r of runs){
   if(abs(p.x-r.x)>H+18||abs(p.z-r.z)>H+18||min(abs(r.y-h),abs(r.v-h))>4.8)continue
   c.moveTo(r.x,r.z);c.lineTo(r.u,r.w)
  }
  c.lineWidth=1.48/k;c.lineCap='round';c.strokeStyle='#dddbac';c.stroke()
  if(abs(keeper.y-h)<6){
   symbol(c,keeper.x,keeper.z,k,'point')
   if(keeper.lift)symbol(c,keeper.lift[0],keeper.lift[2],k,'gate')
  }
  if(abs(h-76.08)<3)symbol(c,0,404,k,'gate')
  if(abs(chamber.y-h)<7.4){
   trace(c,chamber.path,chamber.width,'#aac0a1')
   const {x,z,r}=chamber
   spot(c,x,z,r,'#719489','#dbd4a8')
   spot(c,x,z,2.43,'#294a51')
   symbol(c,x,z,k,'point')
  }
 })
 draw.runs=runs
 return draw
}
// Walk masks are prepared lazily only with the mini chart enabled.
// Boiler and guest routes overlap on paper at different elevations.
// Keep two inks and retain the red bridge for either floor.
function swatch(x,z,w,h,paint,unit=5){
 const tile=document.createElement('canvas')
 tile.width=w*unit;tile.height=h*unit
 const pen=tile.getContext('2d'),image=pen.createImageData(tile.width,tile.height)
 for(let j=0;j<tile.height;j++)for(let i=0;i<tile.width;i++){
  const col=paint(x+(i+.5)/unit,z+(j+.5)/unit)
  if(col)image.data.set(col,4*(j*tile.width+i))
 }
 pen.putImageData(image,0,0)
 return (c,opacity=1)=>{
  c.globalAlpha=opacity;c.drawImage(tile,x,z,w,h);c.globalAlpha=1
 }
}
export function bathPlan(inn,guest,line,edge,entry,floors){
 const balcony=[]
 const {A,B,boardZ,track,porch,stairAt}=line.plan
 const jade=[116,159,141,255],rust=[191,112,74,255]
 const light=[205,180,131,255],stone=[144,139,108,255]
 let brook,upper,lower,platform,end
 const draw=chart(p=>p.rail&&p.rail.state!=='shore'?.384:p.z<28?3.3:p.z<68?2.69:1.805,(c,p,k)=>{
  const floor=floors?.level?.()||0
  if(floor){
   balcony[floor]??=swatch(-8,-13,24,25,(x,z)=>floors.valid(floor,x,z)?jade:null)
   balcony[floor](c)
   const s=floors.spots[floor]
   trace(c,[[-6.36,-5.58],[-6.36,-9.82]],1.26,'#b3805d')
   symbol(c,s.x,s.z,k,'point');symbol(c,12.218,1.047,k,'point')
   symbol(c,-.84,5.754,k,'gate')
   return
  }
  brook??=swatch(0,edge,8,entry-edge+2,(x,z)=>x>=1.65&&x<=6.35&&z<=entry+1?z>96?stone:light:null)
  upper??=swatch(-9,-12,25,35,(x,z)=>guest.plan.valid(x,z)?jade:null)
  lower??=swatch(-12,-9,41,75,(x,z)=>inn.walkable(x,z)?z>26.86?rust:z<14?stone:light:null)
  platform??=swatch(-48,102,56,8,(x,z)=>stairAt(x,z,false)!=null?light:null)
  end??=swatch(-344,72,30,38,(x,z)=>stairAt(x,z,true)!=null?light:null)
  const down=p.y<.03||p.x>23.2&&p.z<16||p.x>6.5&&p.z>16&&p.z<20
  const {east,west,top}=guest.plan
  if(p.z<117||k<1){
   // The service stair belongs to the lower deck, independent of the
   // entrance choice; never draw it as a shortcut through a bath.
   if(down){upper(c,.12);lower(c)}
   else{
    lower(c,p.z>17.3?.98:.29);upper(c)
    for(const [x,z] of [east,west])spot(c,x,z,1.67,'#458889','#c5cfaa')
    symbol(c,...top,k,'point');if(floors&&p.z<18)symbol(c,-.84,5.754,k,'gate')
   }
   for(const s of inn.stops)if((down||s.z>15)&&s.id!=='treads')symbol(c,s.x,s.z,k,'point')
  }
  if(p.z>23){
   brook(c)
   if(p.z>49){
    trace(c,[[A+22,track],[B-39,track]],max(1.05,2.9/k),'#5f8186')
    c.setLineDash([3/k,2/k])
    trace(c,[[A,boardZ],[A,track],[B,track],[B,boardZ]],max(1.26,1.37/k),'#bbc5ac')
    c.setLineDash([])
    platform(c);end(c)
    for(const x of [A,B])symbol(c,x,boardZ,k,'gate')
    symbol(c,porch,74,k,'point')
   }
  }
 })
 return draw
}
