// East watch, local metres from the landing. Preserve the pier-to-light
// triangle. The foot of the ladder is south-east of the landing.
export const entry52=[[3.03,4.21],[-14.8,18.9],[-38,38]]
export const ridge52=[[-38,38],[49.83,9.31],[59.87,13.1]]
export const return52=[[49.83,9.31],[0,0]]
export const keeper52=[[46.7,9.1],[44.7,-4.5],[52.3,-12.4],[65,-16.94],[79.4,-16.1],[93,-19.1],[109,-24.8],[124,-32],[143,-37],[162,-37.3],[177,-30]]
export const post52=[[143,-37],[146,-21],[141,-12],[122,-6.8],[103,4],[88,12.7],[71,19.2],[48.65,19.57],[46.7,9.1]]
export const terrace52=[
 // x,z,width,depth,yaw,wall to eaves,roof lift,joinery,role
 [63,-29.2,14.2,8.72,.077,4.37,3.55,0,'oil'],
 [81.4,-2.67,15.4,9.84,-2.923,6.5,3.12,1,'watch'],
 [85.7,-30.19,17.35,8.47,.225,4.48,2.81,2,'shop'],
 [106.2,-38.5,14.75,9.32,.354,5.84,3.76,3,'attic'],
 [126.5,-46.25,16,10.48,.252,6.23,3.91,1,'inn'],
 [144.8,-48.64,10.65,8.59,.029,4.17,3.63,4,'attic'],
 [162.6,-49.56,15.8,8.48,-.216,4.15,2.55,3,'shed'],
 [104.45,-10.54,12.67,7.43,-2.697,4.25,3.27,4,'net'],
 [125.66,-19.81,17.37,9.45,-2.838,5.02,3.46,0,'hall'],
 [160.87,-22.04,14.47,9.4,2.992,5.76,2.9,2,'watch'],
 [173.3,-8.24,9.83,8.43,-1.791,3.9,2.84,4,'oil']
]
export const plots52=[[71,-49,27,12,.14],[98.51,-59.1,23.7,13,.21],[137.1,-66.8,33,11.2,.107],[122,6.71,18.4,9.83,.165],[156.53,0,15.82,10,-.224]]
export const course52=path=>path.slice(1).map(([u,v],i)=>{
 const [x,z]=path[i],L=Math.hypot(x-u,z-v)
 return [x,z,(u-x)/L,(v-z)/L,L]
})
// The public Q + W and C + W tracks run through the jamb nearer the
// water than the exact centreline; use both when clearing the shoulders.
export const sentry52=[[-37.49,37.58],[50.46,10.77],[59.24,12.96]]
export const home52=[[49.47,10.52],[3.03,4.21]]
const walks=[entry52,ridge52,return52,keeper52,post52,sentry52,home52,[[0,0],[-38,38]],[[0,0],[-270,-300]],[[0,0],[-470,250]]].flatMap(course52)
export function verge52(x,z){
 let d=1e7
 for(const [u,v,c,s,L] of walks){
  const a=x-u,b=z-v,t=Math.max(0,Math.min(L,a*c+b*s))
  d=Math.min(d,(a-c*t)**2+(b-s*t)**2)
 }
 return Math.sqrt(d)
}
export function onLot52(x,z,w=0){
 for(const [u,v,a,b,yaw] of terrace52){
  const X=x-u,Z=z-v,c=Math.cos(yaw),s=Math.sin(yaw)
  if(Math.abs(X*c-Z*s)<a*.5+w&&Math.abs(X*s+Z*c)<b*.5+w)return true
 }
 return false
}
// One straight-line projection per segment, only on the village side of
// the point. The mesh roads and the ground shader use identical bends.
export function worn52(paths,slot){
 const vec=(x,z)=>'vec2('+x.toFixed(5)+','+z.toFixed(5)+')'
 return paths.flatMap(course52).map(([x,z,c,s,d])=>{
  const n=vec(c,s)
  return '{vec2 a=w-'+vec(x,z)+'; a-='+n+'*clamp(dot(a,'+n+'),0.,'+d.toFixed(4)+');'+slot+'=min('+slot+',dot(a,a));}'
 }).join('\n')
}

// Only the cached wildflower tile builder calls this, after the random
// height draw. Keep the tilted gardens and the main track clear of weeds.
export function keeperMown52(x,z){
 if(x<9511||x>9767||z<2727||z>2862)return false
 const u=x-9580,v=z-2810
 if((u-60)**2+(v-7)**2<11.2**2||(u+38)**2+(v-38)**2<2.22**2)return true
 if(verge52(u,v)<(u>53?2.064:1.53))return true
 if(u<46)return false
 if(onLot52(u,v,.626))return true
 for(const [a,b,w,d,t] of plots52){
  const dx=u-a,dz=v-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.abs(dx*c-dz*s)<w*.5+.28&&Math.abs(dx*s+dz*c)<d*.5+.28)return true
 }
 return false
}
