// Three wave-cut levels flank the moving tide. Compute before meshing:
// crests are physical terrain, including when approached from the sea.
const {sin,cos,abs,max,min,exp}=Math
function ramp(a,b,t){const v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
function g(u){return exp(-u*u)}
export function headland(x,z,y){
 if(x<2664||x>4168||z>=2104||z<=285||z>=664&&z<=1560)return y
 const n=z<664
 const d=n?664-z:z-1560
 const fade=ramp(0,37,d)*ramp(n?378:543,n?255:287,d)*ramp(2665,3024,x)*ramp(4165,3804,x)
 if(!fade)return y
 const a=x+(n?-61:0)
 // Channels break across the beds at a different angle to the coast.
 const ribs=a+19.5*sin(.026*d+.006*a)+.25*d
 const ripple=sin(ribs*.078)+.62*sin(.102*ribs+z*.019)+.42*sin(.294*ribs+.11*z)
 const gully=.84*g((ribs-3088)/33)+g((ribs-3288)/42)+.87*g((ribs-3585)/29)+.73*g((ribs-3713)/44)
 const dip=23.3*sin(.0165*a-.003*z)+13.6*cos(.039*ribs)+10.7*ripple
 const run=d-(n?43:52)-gully*71+.77*dip
 const cl=2872+32*sin(.034*z)+54*cos(.018*z)+14.6*sin(.105*z)+12*ripple+(n?53:0)
 const q=x-cl
 const front=min(q*.96,run)
 const strata=4.4*ripple+7*sin(ribs*.04+.011*z)+8.7*cos(ribs*.018-z*.021)
 const lower=ramp(-15,24,front+2.8*ripple)
 const bench=ramp(30,56,min(q,run+3.7*sin(x*.073)))
 const high=ramp(84,127,min(q+19,run+.14*dip))
 const slab=ramp(157,215,min(q+38,run+18*sin(.024*x)))
 const heat=ramp(2680,2922,x)
 const seam=2868+42*cos(.027*z)+17*sin(.053*z)
 const inner=seam+(n?41:0)
 const bar=(x-inner)*.168
 const shore=max(-88,min(3,(q+18)*.64))
 const apron=max(0,bar)*ramp(-8,43,q)
 let base=shore+apron*(.83-.26*gully)+ramp(-4,39,q)*strata*(.23+.43*lower)
 const cap=1-.49*gully
 base+=cap*lower*((n?27:39)+.26*dip)+bench*(n?24:43)*cap+high*(n?32:49)*cap
 base+=slab*(n?32:55)+9*sin(x*.0127+z*.023)*slab
 // Curved gullies and scree at the foot, a long walkable ridge above.
 const tide=y+(base-y)*ramp(0,1,heat+.22)*(1-ramp(n?167:270,n?352:526,d))
 return y+(tide-y)*fade
}

