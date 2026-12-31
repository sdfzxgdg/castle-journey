// One continuous rain field for distant curtains, near droplets, wildlife,
// sight distance and sound. Coordinates are world metres and game hours.
const {sin,cos,min,max,hypot}=Math
const s=(l,h,n)=>{const u=min(1,max(0,(n-l)/(h-l)));return u*u*(3-2*u)}
export function rainField(x,z,h){
 const front=.51+.26*sin(.892*h-.00063*x+.00021*z-2.8)+.135*sin(.38*h+.00129*z-1.2)+.12*cos(.71*h+.0013*x-.00089*z)
 const band=sin(.0046*x+.0027*z-1.23*h+.67*sin(z*.006+h))*.46+
            sin(.0017*x-.0051*z-.61*h+.4*cos(x*.009))*.33+.21*cos(.0091*x+.0032*z-1.85*h)
 // Cold showers break up on the northern ridge. Keep a dry rain shadow
 // over the dunes. The windward wooded slopes retain more moisture.
 const foothills=1-s(300,1250,hypot(x-6190,z-2890))
 return s(.76,.977,front+.086*band+.017*foothills-.068*foothills*max(0,band))*s(1702,2480,z)
}
export function forecast(x,y,z,h,tour){
 const rain=rainField(x,z,h)*(1-s(450,800,y))
 if(!(tour?.override||tour?.rain))return rain
 const valley=1-s(116,171,hypot(x-3640,z-4668,y-114))
 return rain+(Number(tour.rain)-rain)*valley
}
