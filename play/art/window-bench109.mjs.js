// Inside face of the sill, right-handed local coordinates facing the view.
// Every exposed approach, including either end, has 29 cm treads.
import {batch} from '../sculpt.mjs.js'
export function bench(x,y,z,angle,width,levels,rise=.15,landing=1.19){
 const c=Math.cos(angle),s=Math.sin(angle),run=.29,depth=landing+(levels-1)*run
 const uv=(a,b)=>[c*(a-x)-s*(b-z),-(s*(a-x)+c*(b-z))]
 function level(a,b){
  if(Math.abs(a-x)>width/2+depth||Math.abs(b-z)>width/2+depth)return 0
  const [u,v]=uv(a,b)
  if(v<0)return 0
  const inset=Math.min(width/2-Math.abs(u),depth-v)
  return Math.max(0,Math.min(levels,1+Math.floor(inset/run)))
 }
 function contact(a,h,b){
  if(h<y-.003||h>y+rise*levels+.003)return null
  const [u,v]=uv(a,b)
  if(v<0||v>depth+run||Math.abs(u)>width/2+run||Math.abs(h-y-rise*level(a,b))>.002)return null
  return {id:'window-tread',rise:0,width:width-2*(levels-1)*run,depth:run}
 }
 function mesh(parent,material,label){
  const b=batch()
  for(let i=0;i<levels;i++){
   const w=width-2*i*run,d=depth-i*run,h=i*rise
   b.box(0,h+rise/2-.015,-d/2,w-.044,rise-.03,d-.042,0x684032)
   const tread=i===levels-1?landing:run,n=Math.ceil(tread/.19)
   for(let j=0;j<n;j++){
    const v=-d+tread*(j+.5)/n
    b.box(0,h+rise-.017,v,w,.034,tread/n,[0xa66b43,0x915739,0xa06540][(i+j)%3])
   }
   for(const dir of [-1,1]){
    if(i<levels-1)b.box((w-run)*.5*dir,h+rise-.017,(-d+run)/2,run-.004,.034,d-run,0x905941)
    const k=dir*(w*.5-.16)
    b.box(k,h+rise*.39,-d+.02,.058,rise*.74,.018,0x423434)
    b.ell(k,h+rise*.39,-d+.008,.016,.016,.009,0xd9a454,6,4)
   }
  }
  const o=b.attach(parent,material,label,true)
  o.position.set(x,y,z);o.rotation.y=angle
  return o
 }
 return {base:y,floor:(a,b)=>y+rise*level(a,b),contact,mesh,top:y+rise*levels}
}

// Ground-floor study and loft share an axis, not a floor. Both platforms
// terminate at the front face of the writing desk below the planter box.
export const farmBenches=[
 bench(-24.88,.103,-55.45,0,2.49,3,.15,.84),
 bench(-24.81,3.472,-54.22,0,2.49,3,.15,.84)
]
