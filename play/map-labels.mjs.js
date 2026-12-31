// Every label stays attached to its true location. Measure in CSS pixels so
// font fallback, touch targets, short windows and magnification stay in sync.
const {abs,min,max}=Math
const preferences=['w','s','n','e','e','e','e','e','e','s','w','n','s','e','w','n','n','s','w','w','w','s','n','n']
const intersects=(a,b,margin)=>abs(a.x-b.x)*2<a.w+b.w+margin*2&&abs(a.y-b.y)*2<a.h+b.h+margin*2
export function nearestMark(entries,x,y,reach){
 let limit=Infinity,nearest=-1
 for(const m of entries){
  const dx=abs(x-m.x),dy=abs(y-m.y),sq=dx*dx+dy*dy
  if(dx<=reach&&dy<=reach&&sq<limit){limit=sq;nearest=m.i}
 }
 return nearest
}
export function arrangeNames(width,height,entries,guards=[]){
 const blocks=entries.map(m=>({x:m.x,y:m.y,w:15,h:15}))
 blocks.push(...guards,{x:.946*width,y:.10*height,w:.07*width,h:.19*height},
             {x:.078*width,y:.948*height,w:.115*width,h:.075*height})
 const labels=new Map(),crowded=width<460,margin=width<540?1.5:4
 const list=entries.map(m=>{
  const {x,y,w,h,i}=m
  const opts=[],order=new Set([preferences[i],'n','s','e','w','ne','sw','nw','se'])
  for(const extra of [0,5,10])for(const side of order){
   const dx=side.includes('e')?1:side.includes('w')?-1:0
   const dy=side.includes('s')?1:side.includes('n')?-1:0
   const offset=(dx&&dy?8:12)+extra
   const q={x:x+dx*(w/2+offset),y:y+dy*(h/2+offset),w,h}
   // Shift along the marker edge if needed. A location must not move to fit.
   if(!dx)q.x=max(w/2+2,min(width-w/2-2,q.x))
   if(!dy)q.y=max(h/2+2,min(height-h/2-2,q.y))
   if(q.x<w/2+1||q.y<h/2+1||q.x>width-w/2-1||q.y>height-h/2-1)continue
   if(blocks.some(b=>intersects(q,b,1.25)))continue
   opts.push(q)
  }
  return {...m,opts}
 })
 // Place anchors with the least choice first. A label is never allowed
 // to hide another port. The destination list remains available at any size.
 list.sort((a,b)=>Number(b.active)-Number(a.active)||Number(b.known)-Number(a.known)||a.opts.length-b.opts.length||a.i-b.i)
 for(const m of list){
  const q=m.opts.find(q=>![...labels.values()].some(r=>intersects(q,r,margin)))
  if(!q||crowded&&!m.active)continue
  labels.set(m.i,q)
 }
 return labels
}
