// Local coordinates from the two existing map pins. The first two legs
// trace the actual ladder at the survey heading, including the turn away
// from the castle. The lantern, pool and tower do not move to fit a road.
export const wicket52=[[4.94,.71],[3.04,3.86],[-9.74,16.72],[-12,20],[-23,25],[-29.4,32],[-31,32]]
export const lane52=[[-94,-34.85],[-94,-36.64],[-43,-36.64],[-17,-29.9],[-11,-15],[.91,-1.25]]
export const bell52=[[-3.67,-4.14],[-15.94,6.97],[-24.76,11.88],[-35,12]]
export const back52=[[-34.99,11.23],[-29.22,11.89],[-5.09,-3.22]]
export const segments52=path=>path.slice(1).map(([u,v],i)=>{
 const [x,z]=path[i],d=Math.hypot(u-x,v-z)
 return [x,z,(u-x)/d,(v-z)/d,d]
})
const marsh=[wicket52,lane52,[[0,0],[-12,20]]].flatMap(segments52)
const hill=[bell52,back52,[[0,0],[-18,10],[-34.13,12]]].flatMap(segments52)
export function westernWalk52(x,z,tide){
 let d=1e6
 for(const [a,b,c,s,l] of tide?marsh:hill){
  const u=x-a,v=z-b,t=Math.max(0,Math.min(l,c*u+s*v))
  d=Math.min(d,(u-c*t)**2+(v-s*t)**2)
 }
 return Math.sqrt(d)
}
// Segment terms are constant at shader build time. No loop or additional
// texture lookups for distant areas or the two water materials.
export function trailTerm52(path){
 const vector=(x,z)=>'vec2('+x.toFixed(5)+','+z.toFixed(5)+')'
 return segments52(path).map(([x,z,c,s,l])=>{
  const aim=vector(c,s)
  return '{ vec2 w52=boots52-'+vector(x,z)+'; w52-='+aim+'*clamp(dot(w52,'+aim+'),0.,'+l.toFixed(3)+');pathSq52=min(pathSq52,dot(w52,w52)); }'
 }).join('\n')
}
